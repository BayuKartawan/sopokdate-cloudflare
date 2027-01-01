// server/api/data-proxy.post.ts
// Proxy POST ke Cloudflare Worker D1

import { invalidateCache } from "../utils/cache";
import { requireSession } from "../utils/auth-session";

export default defineEventHandler(async (event) => {
  // 1. Validasi Session Cookie (HttpOnly HS256 JWT)
  requireSession(event);

  // 2. Ambil Body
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

  // Bersihkan trailing slash pada URL Worker agar tidak menghasilkan double slash
  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;

  // URL endpoint POST di Worker
  let url: string;
  if (body.type === "surat") {
    url = `${cleanWorkerUrl}/api/surat`;
  } else {
    url = `${cleanWorkerUrl}/api/data`;
  }

  try {
    // 3. Lakukan request server-to-server ke Cloudflare Worker (POST)
    const fetchBody =
      body.type === "surat"
        ? {
            surat_type: body.surat_type,
            template_path: body.template_path,
            template_type: body.template_type,
            description: body.description,
            placeholders: body.placeholders,
          }
        : {
            table: body.table,
            data: body.data,
          };

    const response = await $fetch(url, {
      method: "POST",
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
    console.error(`Gagal proxy POST ke Cloudflare Worker (${url}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengirim data ke Cloudflare Worker: ${error.message}`,
    });
  }
});
