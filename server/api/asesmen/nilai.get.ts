import { requireSession } from "../../utils/auth-session";
// server/api/asesmen/nilai.get.ts


export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const query = getQuery(event);
  const jenisAsesmenId = query.jenis_asesmen_id as string;

  if (!jenisAsesmenId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter jenis_asesmen_id diperlukan",
    });
  }

  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;
  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server Error: Konfigurasi API Worker tidak ditemukan",
    });
  }

  const cleanWorkerUrl = workerUrl.endsWith("/") ? workerUrl.slice(0, -1) : workerUrl;
  const targetUrl = `${cleanWorkerUrl}/api/asesmen/nilai?jenis_asesmen_id=${encodeURIComponent(jenisAsesmenId)}`;

  try {
    const response = await $fetch(targetUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });
    return response;
  } catch (error: any) {
    console.error(`Gagal proxy GET nilai ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengambil data nilai: ${error.message}`,
    });
  }
});
