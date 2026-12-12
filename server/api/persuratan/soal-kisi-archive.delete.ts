// server/api/persuratan/soal-kisi-archive.delete.ts
import fs from "node:fs";
import path from "node:path";
import { requireAuth, getWorkerUrl } from "../../utils/edm-proxy";
import { invalidateCache } from "../../utils/cache";

function extractR2Key(fileUrl?: string | null): string | null {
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

function deleteLocalUploadFiles(keys: string[]) {
  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  for (const key of keys) {
    try {
      const targetPath = path.resolve(uploadsRoot, key);
      if (!targetPath.startsWith(uploadsRoot + path.sep)) continue;
      if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
        fs.unlinkSync(targetPath);
      }
    } catch {
      // Abaikan error disk lokal agar proses penghapusan utama tetap berjalan
    }
  }
}

export default defineEventHandler(async (event) => {
  const { role } = requireAuth(event);
  if (role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden: Hanya admin yang bisa menghapus berkas arsip soal & kisi-kisi",
    });
  }

  const body = await readBody(event).catch(() => ({}));
  const eventId = body?.event_id ? Number(body.event_id) : null;
  const jenisUjian = body?.jenis_ujian ? String(body.jenis_ujian).trim() : "";
  const tahunPelajaran = body?.tahun_pelajaran ? String(body.tahun_pelajaran).trim() : "";

  if (!eventId && (!jenisUjian || !tahunPelajaran)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Parameter event_id atau jenis_ujian & tahun_pelajaran diperlukan",
    });
  }

  const config = useRuntimeConfig();
  const workerUrl = getWorkerUrl();
  const apiToken = config.apiWorkerToken as string;

  try {
    const batchRes = await fetch(`${workerUrl}/api/persuratan/soal-kisi/archive`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({
        event_id: eventId,
        jenis_ujian: jenisUjian,
        tahun_pelajaran: tahunPelajaran,
      }),
    });

    if (batchRes.ok) {
      const data: any = await batchRes.json();
      if (Array.isArray(data?.deleted_keys)) {
        deleteLocalUploadFiles(data.deleted_keys);
      }
      invalidateCache("soal_kisi_pengiriman");
      return data;
    }

    // Fallback jika endpoint batch belum ter-deploy di Worker remote (404)
    if (batchRes.status !== 404) {
      const errText = await batchRes.text().catch(() => "");
      throw createError({
        statusCode: batchRes.status || 502,
        statusMessage: errText || "Gagal menghapus arsip soal & kisi-kisi di Worker",
      });
    }

    const allRows = await $fetch<any[]>(`${workerUrl}/api/data?table=soal_kisi_pengiriman`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
    });

    const matchedRows = (Array.isArray(allRows) ? allRows : []).filter((row: any) => {
      if (row?.event_id && eventId) {
        return Number(row.event_id) === eventId;
      }
      return (
        String(row?.jenis_ujian || "").trim() === jenisUjian &&
        String(row?.tahun_pelajaran || "").trim() === tahunPelajaran
      );
    });

    const keysSet = new Set<string>();
    for (const row of matchedRows) {
      const soalKey = extractR2Key(row.file_soal_url);
      if (soalKey) keysSet.add(soalKey);
      const kisiKey = extractR2Key(row.file_kisi_url);
      if (kisiKey) keysSet.add(kisiKey);
    }

    const keys = Array.from(keysSet);
    deleteLocalUploadFiles(keys);

    const BATCH_SIZE = 5;
    for (let i = 0; i < keys.length; i += BATCH_SIZE) {
      const batch = keys.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map((key) =>
          $fetch(`${workerUrl}/api/persuratan/file/${encodeURIComponent(key)}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${apiToken}`,
            },
          }).catch(() => null),
        ),
      );
    }

    for (let i = 0; i < matchedRows.length; i += BATCH_SIZE) {
      const batch = matchedRows.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map((row) =>
          $fetch(`${workerUrl}/api/data`, {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiToken}`,
            },
            body: { table: "soal_kisi_pengiriman", id: row.id },
          }),
        ),
      );
    }

    invalidateCache("soal_kisi_pengiriman");

    return {
      success: true,
      deleted_records: matchedRows.length,
      deleted_files: keys.length,
      message: `Berhasil menghapus ${keys.length} berkas R2 (${matchedRows.length} kiriman)`,
    };
  } catch (err: any) {
    if (err.statusCode) throw err;
    console.error("Gagal menghapus arsip soal & kisi:", err);
    throw createError({
      statusCode: 502,
      statusMessage: err?.message || "Gagal menghapus berkas arsip soal & kisi-kisi",
    });
  }
});
