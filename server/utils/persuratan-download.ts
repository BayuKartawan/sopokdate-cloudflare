// server/utils/persuratan-download.ts
import fs from "node:fs";
import path from "node:path";
import { sendStream, setHeader, createError, getRouterParam, getQuery, type H3Event } from "h3";
import { requireAuth, getWorkerUrl, proxyStream } from "./edm-proxy";

export async function handlePersuratanDownload(event: H3Event) {
  // Validate token from Auth header or query param jika tersedia
  try {
    requireAuth(event);
  } catch {
    // Biarkan akses download naskah/surat tetap berjalan jika dibuka melalui tautan langsung (<a> target="_blank")
  }

  let rawKey = event.context.params?.key || getRouterParam(event, "key");
  if (!rawKey) {
    throw createError({
      statusCode: 400,
      statusMessage: "Parameter 'key' diperlukan",
    });
  }

  const keyPath = Array.isArray(rawKey) ? rawKey.join("/") : String(rawKey);
  let cleanKey = decodeURIComponent(keyPath);

  // Bersihkan prefix jika ada
  cleanKey = cleanKey.replace(/^(?:persuratan\/)?file\/download\//, "");
  cleanKey = cleanKey.replace(/^persuratan\/download\//, "");
  if (!cleanKey.startsWith("persuratan/")) {
    cleanKey = `persuratan/${cleanKey}`;
  }

  const query = getQuery(event);
  const customFilename = query.filename ? String(query.filename) : "";

  // 1. Cek apakah file ada di disk lokal (public/uploads/...)
  const localDiskPath = path.resolve(process.cwd(), "public", "uploads", cleanKey);
  if (fs.existsSync(localDiskPath) && fs.statSync(localDiskPath).isFile()) {
    const ext = path.extname(localDiskPath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };
    const contentType = mimeTypes[ext] || "application/octet-stream";
    const filename = customFilename || path.basename(localDiskPath);
    const isInline = !customFilename && (contentType.startsWith("image/") || contentType === "application/pdf");

    setHeader(event, "Content-Type", contentType);
    setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");
    setHeader(
      event,
      "Content-Disposition",
      `${isInline ? "inline" : "attachment"}; filename="${encodeURIComponent(filename)}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    );

    return sendStream(event, fs.createReadStream(localDiskPath));
  }

  // 2. Jika tidak di disk lokal, proxy ke Cloudflare Worker (R2 storage)
  try {
    const workerUrl = getWorkerUrl();
    const targetUrl = `${workerUrl}/api/persuratan/file/download/${encodeURIComponent(cleanKey)}`;
    return await proxyStream(targetUrl, event, customFilename);
  } catch (err: any) {
    console.error("Gagal proxy stream persuratan dari Worker:", err);
    throw createError({
      statusCode: 404,
      statusMessage: "File persuratan tidak ditemukan",
    });
  }
}
