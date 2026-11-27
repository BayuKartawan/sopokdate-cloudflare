// server/api/persuratan/upload.post.ts
import { requireAuth, getWorkerUrl, proxyFormData } from "../../utils/edm-proxy";
import fs from "node:fs";
import path from "node:path";

export default defineEventHandler(async (event) => {
  const { role, gtkId: tokenGtkId } = requireAuth(event);

  try {
    const workerUrl = getWorkerUrl();
    const targetUrl = `${workerUrl}/api/persuratan/file/upload`;
    return await proxyFormData(targetUrl, event, role, tokenGtkId);
  } catch (workerErr: any) {
    console.warn("Proxy ke Worker gagal, mencoba penyimpanan file lokal fallback:", workerErr.message);

    // Fallback: Mode lokal simpan ke disk (public/uploads/persuratan)
    try {
      const form = await readMultipartFormData(event);
      if (!form || form.length === 0) {
        throw createError({
          statusCode: 400,
          statusMessage: "Tidak ada file yang diunggah",
        });
      }

      const fileItem = form.find((item) => item.name === "file");
      if (!fileItem || !fileItem.data || !fileItem.filename) {
        throw createError({
          statusCode: 400,
          statusMessage: "Field 'file' tidak valid atau kosong",
        });
      }

      const kategoriItem = form.find((item) => item.name === "kategori");
      const kategori = kategoriItem?.data ? kategoriItem.data.toString("utf-8") : "umum";

      // Batasan ukuran file: 2MB untuk naskah soal dan kisi-kisi, 10MB untuk lainnya
      const isSoalKisi = kategori === "soal" || kategori === "kisi";
      const maxLimit = isSoalKisi ? 2 * 1024 * 1024 : 10 * 1024 * 1024;
      if (fileItem.data.length > maxLimit) {
        const limitText = isSoalKisi ? "2MB" : "10MB";
        throw createError({
          statusCode: 400,
          statusMessage: `Ukuran file melebihi batas maksimal ${limitText}`,
        });
      }

      const uploadsDir = path.resolve(process.cwd(), "public", "uploads", "persuratan", kategori);
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const timestamp = Date.now();
      const cleanFileName = fileItem.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storedFileName = `${timestamp}_${cleanFileName}`;
      const filePath = path.join(uploadsDir, storedFileName);

      fs.writeFileSync(filePath, fileItem.data);

      const r2Key = `persuratan/${kategori}/${storedFileName}`;
      const fileUrl = `/api/persuratan/download/${encodeURIComponent(r2Key)}`;

      return {
        success: true,
        r2_key: r2Key,
        file_name: fileItem.filename,
        file_url: fileUrl,
        mime_type: fileItem.type || "application/octet-stream",
        file_size: fileItem.data.length,
        is_local_disk: true,
      };
    } catch (localErr: any) {
      console.error("Gagal simpan lokal:", localErr);
      throw createError({
        statusCode: 500,
        statusMessage: `Gagal mengunggah file: ${localErr.message || workerErr.message}`,
      });
    }
  }
});
