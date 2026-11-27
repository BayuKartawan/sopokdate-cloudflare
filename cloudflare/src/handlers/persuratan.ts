// handlers/persuratan.ts
import { jsonResponse, errorResponse } from "../utils";
import type { Env } from "../types";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function handleUploadPersuratanFile(
  request: Request,
  env: Env,
): Promise<Response> {
  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung", 500);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const kategori = formData.get("kategori") || "umum";

    if (!file) {
      return errorResponse("Tidak ada file yang diunggah", 400);
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return errorResponse(
        `Tipe file "${file.name}" tidak diizinkan (${file.type}). Didukung: JPG, PNG, WEBP, PDF, Word (DOCX/DOC), Excel (XLSX/XLS).`,
        400
      );
    }

    const isSoalKisi = kategori === "soal" || kategori === "kisi";
    const maxLimit = isSoalKisi ? 2 * 1024 * 1024 : MAX_FILE_SIZE;
    if (file.size > maxLimit) {
      const limitText = isSoalKisi ? "2 MB" : "10 MB";
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return errorResponse(`File terlalu besar (${sizeMB} MB). Maksimal ${limitText}.`, 400);
    }

    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const r2Key = `persuratan/${kategori}/${timestamp}_${cleanFileName}`;

    const arrayBuffer = await file.arrayBuffer();

    await env.R2.put(r2Key, arrayBuffer, {
      httpMetadata: { contentType: file.type },
      customMetadata: {
        originalName: file.name,
        kategori: String(kategori),
        uploadedAt: new Date().toISOString(),
      },
    });

    return jsonResponse({
      success: true,
      r2_key: r2Key,
      file_name: file.name,
      file_url: `/api/persuratan/file/download/${encodeURIComponent(r2Key)}`,
      mime_type: file.type,
      file_size: file.size,
    });
  } catch (err: any) {
    return errorResponse(`Gagal upload file persuratan: ${err.message}`, 500);
  }
}

export async function handleDownloadPersuratanFile(
  request: Request,
  env: Env,
  r2Key: string,
): Promise<Response> {
  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung", 500);
  }

  try {
    let cleanKey = r2Key || "";
    if (cleanKey.includes("%")) {
      try {
        cleanKey = decodeURIComponent(cleanKey);
      } catch {}
    }
    cleanKey = cleanKey.replace(/%2F/gi, "/");

    let object = await env.R2.get(cleanKey);
    if (!object && cleanKey !== r2Key) {
      object = await env.R2.get(r2Key);
    }

    if (!object) {
      return errorResponse("File tidak ditemukan di storage", 404);
    }

    const headers = new Headers();
    const contentType = object.httpMetadata?.contentType || "application/octet-stream";
    headers.set("Content-Type", contentType);
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    const originalName = object.customMetadata?.originalName || "berkas";
    if (contentType.startsWith("image/") || contentType === "application/pdf") {
      headers.set("Content-Disposition", `inline; filename="${encodeURIComponent(originalName)}"`);
    } else {
      headers.set("Content-Disposition", `attachment; filename="${encodeURIComponent(originalName)}"`);
    }

    return new Response(object.body, { headers });
  } catch (err: any) {
    return errorResponse(`Gagal download file: ${err.message}`, 500);
  }
}

export async function handleDeletePersuratanFile(
  request: Request,
  env: Env,
  r2Key: string,
): Promise<Response> {
  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung", 500);
  }

  try {
    let cleanKey = decodeURIComponent(r2Key).replace(/%2F/gi, "/");
    await env.R2.delete(cleanKey);
    return jsonResponse({
      success: true,
      message: "File berhasil dihapus dari storage",
    });
  } catch (err: any) {
    return errorResponse(`Gagal menghapus file: ${err.message}`, 500);
  }
}
