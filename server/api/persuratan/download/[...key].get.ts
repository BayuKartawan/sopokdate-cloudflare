// server/api/persuratan/download/[...key].get.ts
import { requireAuth, getWorkerUrl, proxyStream } from "../../../utils/edm-proxy";
import fs from "node:fs";
import path from "node:path";
import { sendStream, setHeader } from "h3";

export default defineEventHandler(async (event) => {
  // Validate token from Auth header or query param
  requireAuth(event);

  let rawKey = event.context.params?.key || getRouterParam(event, "key");
  if (!rawKey) {
    throw createError({
      statusCode: 400,
      statusMessage: "Parameter 'key' diperlukan",
    });
  }

  const keyPath = Array.isArray(rawKey) ? rawKey.join("/") : String(rawKey);
  const cleanKey = decodeURIComponent(keyPath);

  // 1. Cek apakah file ada di disk lokal (public/uploads/...)
  const localDiskPath = path.resolve(process.cwd(), "public", "uploads", cleanKey);
  if (fs.existsSync(localDiskPath)) {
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
    setHeader(event, "Content-Type", contentType);
    setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");
    setHeader(event, "Content-Disposition", `inline; filename="${path.basename(localDiskPath)}"`);

    return sendStream(event, fs.createReadStream(localDiskPath));
  }

  // 2. Jika tidak di disk lokal, proxy ke Cloudflare Worker (R2 storage)
  try {
    const workerUrl = getWorkerUrl();
    const targetUrl = `${workerUrl}/api/persuratan/file/download/${encodeURIComponent(cleanKey)}`;
    return await proxyStream(targetUrl, event);
  } catch (err: any) {
    console.error("Gagal proxy stream persuratan dari Worker:", err);
    throw createError({
      statusCode: 404,
      statusMessage: "File persuratan tidak ditemukan",
    });
  }
});
