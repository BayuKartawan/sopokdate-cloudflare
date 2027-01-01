// server/api/data-proxy.delete.ts
// Proxy DELETE ke Cloudflare Worker D1 (hapus data)

import { invalidateCache } from "../utils/cache";
import { requireAdmin } from "../utils/auth-session";

export default defineEventHandler(async (event) => {
  // 1. Validasi Session Cookie & role admin
  requireAdmin(event);

  // 3. Ambil Body (DELETE with body)
  const body = await readBody(event);

  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;

  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Server Error: Konfigurasi API Worker tidak ditemukan di server",
    });
  }

  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;
  
  let url: string;
  if (body.type === "surat" && body.surat_type) {
    url = `${cleanWorkerUrl}/api/surat/${encodeURIComponent(body.surat_type)}`;
  } else {
    url = `${cleanWorkerUrl}/api/data`;
  }

  try {
    const response = await $fetch(url, {
      method: "DELETE",
      body: body.type === "surat" ? undefined : {
        table: body.table,
        id: body.id,
      },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    // Invalidate server cache untuk tabel ini
    if (body.table) {
      invalidateCache(body.table);
    }
    if (body.type === "surat") {
      invalidateCache("surat");
    }

    return response;
  } catch (error: any) {
    console.error(`Gagal proxy DELETE ke Cloudflare Worker (${url}):`, error);
    throw createError({
      statusCode: error?.response?.status || 502,
      statusMessage: `Bad Gateway: Gagal menghapus data di Cloudflare Worker: ${error.message}`,
    });
  }
});
