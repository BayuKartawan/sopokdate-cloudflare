import { requireSession } from "../../utils/auth-session";
// server/api/absensi/rekap-status.get.ts
// Proxy GET ke Cloudflare Worker D1 untuk mengambil data rekap status pengiriman absensi per kelas


/**
 * Memvalidasi token JWT tiruan di sisi server
 */

export default defineEventHandler(async (event) => {
  // 1. Validasi Token Authorization
  const jwtPayload = requireSession(event);

  // 2. Ambil Query Parameter
  const query = getQuery(event);
  const tahunPelajaran = query.tahun_pelajaran as string;
  const semester = query.semester as string;

  if (!tahunPelajaran || !semester) {
    throw createError({
      statusCode: 400,
      statusMessage:
        "Bad Request: Parameter tahun_pelajaran dan semester diperlukan",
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

  const params: Record<string, string> = {
    tahun_pelajaran: tahunPelajaran,
    semester: semester,
  };

  const qs = new URLSearchParams(params).toString();
  const url = `${cleanWorkerUrl}/api/absensi/rekap-status?${qs}`;

  try {
    const response = await $fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    setHeader(
      event,
      "Cache-Control",
      "private, max-age=60, stale-while-revalidate=300",
    );

    return response;
  } catch (error: any) {
    console.error(
      `Gagal proxy GET rekap status absensi ke Cloudflare Worker (${url}):`,
      error,
    );
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengambil data rekap status absensi dari Cloudflare Worker: ${error.message}`,
    });
  }
});
