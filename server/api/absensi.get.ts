import { requireSession } from "../utils/auth-session";
// server/api/absensi.get.ts
// Proxy GET ke Cloudflare Worker D1 untuk mengambil data absensi siswa


/**
 * Memvalidasi token JWT tiruan di sisi server
 */

export default defineEventHandler(async (event) => {
  // 1. Validasi Token Authorization
  const jwtPayload = requireSession(event);

  // 2. Ambil Query Parameter
  const query = getQuery(event);
  const tanggal = query.tanggal as string;
  const kelasId = query.kelas_id as string;

  if (!tanggal || !kelasId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter tanggal dan kelas_id diperlukan",
    });
  }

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
  const url = `${cleanWorkerUrl}/api/absensi?tanggal=${encodeURIComponent(tanggal)}&kelas_id=${encodeURIComponent(kelasId)}`;

  try {
    const response = await $fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    return response;
  } catch (error: any) {
    console.error(
      `Gagal proxy GET absensi ke Cloudflare Worker (${url}):`,
      error,
    );
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengambil data absensi dari Cloudflare Worker: ${error.message}`,
    });
  }
});
