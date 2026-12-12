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

export function extractPersuratanR2Key(fileUrl?: string | null): string | null {
  if (!fileUrl || typeof fileUrl !== "string") return null;
  const withoutQuery = fileUrl.split("?")[0]?.trim();
  if (!withoutQuery) return null;

  let key = withoutQuery
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/api\/persuratan\/file\/download\//i, "")
    .replace(/^\/api\/persuratan\/download\//i, "")
    .replace(/^\/+/, "");

  try {
    key = decodeURIComponent(key);
  } catch {}
  key = key.replace(/%2F/gi, "/").replace(/^\/+/, "");

  if (!key) return null;
  if (!key.startsWith("persuratan/")) {
    key = `persuratan/${key}`;
  }
  return key;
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

export async function handleDeleteSoalKisiArchive(
  request: Request,
  env: Env,
): Promise<Response> {
  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung", 500);
  }

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body", 400);
  }

  const eventId = body?.event_id ? Number(body.event_id) : null;
  const jenisUjian = body?.jenis_ujian ? String(body.jenis_ujian).trim() : "";
  const tahunPelajaran = body?.tahun_pelajaran ? String(body.tahun_pelajaran).trim() : "";

  if (!eventId && (!jenisUjian || !tahunPelajaran)) {
    return errorResponse("Parameter event_id atau jenis_ujian & tahun_pelajaran diperlukan", 400);
  }

  try {
    let query = "";
    const params: any[] = [];

    if (eventId && jenisUjian && tahunPelajaran) {
      query = `
        SELECT id, file_soal_url, file_kisi_url
        FROM soal_kisi_pengiriman
        WHERE event_id = ? OR (event_id IS NULL AND jenis_ujian = ? AND tahun_pelajaran = ?)
      `;
      params.push(eventId, jenisUjian, tahunPelajaran);
    } else if (eventId) {
      query = `
        SELECT id, file_soal_url, file_kisi_url
        FROM soal_kisi_pengiriman
        WHERE event_id = ?
      `;
      params.push(eventId);
    } else {
      query = `
        SELECT id, file_soal_url, file_kisi_url
        FROM soal_kisi_pengiriman
        WHERE jenis_ujian = ? AND tahun_pelajaran = ?
      `;
      params.push(jenisUjian, tahunPelajaran);
    }

    const rowsRes = await env.DB.prepare(query)
      .bind(...params)
      .all<{ id: number; file_soal_url: string | null; file_kisi_url: string | null }>();

    const rows = rowsRes.results || [];
    if (rows.length === 0) {
      return jsonResponse({
        success: true,
        deleted_records: 0,
        deleted_files: 0,
        message: "Tidak ada berkas arsip pada event ujian ini",
      });
    }

    const keysSet = new Set<string>();
    for (const row of rows) {
      const soalKey = extractPersuratanR2Key(row.file_soal_url);
      if (soalKey) keysSet.add(soalKey);
      const kisiKey = extractPersuratanR2Key(row.file_kisi_url);
      if (kisiKey) keysSet.add(kisiKey);
    }

    const keys = Array.from(keysSet);
    const BATCH_SIZE = 500;
    for (let i = 0; i < keys.length; i += BATCH_SIZE) {
      const batch = keys.slice(i, i + BATCH_SIZE);
      if (batch.length > 0) {
        await env.R2.delete(batch);
      }
    }

    if (eventId && jenisUjian && tahunPelajaran) {
      await env.DB.prepare(
        "DELETE FROM soal_kisi_pengiriman WHERE event_id = ? OR (event_id IS NULL AND jenis_ujian = ? AND tahun_pelajaran = ?)"
      )
        .bind(eventId, jenisUjian, tahunPelajaran)
        .run();
    } else if (eventId) {
      await env.DB.prepare("DELETE FROM soal_kisi_pengiriman WHERE event_id = ?")
        .bind(eventId)
        .run();
    } else {
      await env.DB.prepare(
        "DELETE FROM soal_kisi_pengiriman WHERE jenis_ujian = ? AND tahun_pelajaran = ?"
      )
        .bind(jenisUjian, tahunPelajaran)
        .run();
    }

    return jsonResponse({
      success: true,
      deleted_records: rows.length,
      deleted_files: keys.length,
      deleted_keys: keys,
      message: `Berhasil menghapus ${keys.length} berkas R2 (${rows.length} kiriman)`,
    });
  } catch (err: any) {
    return errorResponse(`Gagal menghapus arsip soal & kisi: ${err.message}`, 500);
  }
}
