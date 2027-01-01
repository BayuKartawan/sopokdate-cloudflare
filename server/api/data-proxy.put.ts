// server/api/data-proxy.put.ts
// Proxy PUT ke Cloudflare Worker D1 (update data)

import { invalidateCache } from "../utils/cache";
import { requireAdmin } from "../utils/auth-session";

export default defineEventHandler(async (event) => {
  // 1. Validasi Session Cookie & role admin
  requireAdmin(event);

  // 3. Ambil Body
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
    const fetchBody =
      body.type === "surat"
        ? {
            surat_type: body.new_surat_type,
            template_path: body.template_path,
            template_type: body.template_type,
            description: body.description,
            is_active: body.is_active,
            placeholders: body.placeholders,
          }
        : {
            table: body.table,
            id: body.id,
            data: body.data,
          };

    const response = await $fetch(url, {
      method: "PUT",
      body: fetchBody,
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
    console.error(`Gagal proxy PUT ke Cloudflare Worker (${url}):`, error);
    throw createError({
      statusCode: error?.response?.status || 502,
      statusMessage: `Bad Gateway: Gagal mengupdate data di Cloudflare Worker: ${error.message}`,
    });
  }
});
