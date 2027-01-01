import { requireSession } from "../utils/auth-session";
// server/api/absensi.post.ts
// Proxy POST ke Cloudflare Worker D1 untuk menyimpan data absensi siswa


/**
 * Memvalidasi token JWT tiruan di sisi server
 */

export default defineEventHandler(async (event) => {
  // 1. Validasi Token Authorization
  const jwtPayload = requireSession(event);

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

  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;
  const url = `${cleanWorkerUrl}/api/absensi`;

  try {
    // 3. Lakukan request server-to-server ke Cloudflare Worker (POST)
    const response = await $fetch(url, {
      method: "POST",
      body: {
        tanggal: body.tanggal,
        kelas_id: body.kelas_id,
        tahun_pelajaran: body.tahun_pelajaran,
        semester: body.semester,
        data: body.data,
        input_by: body.input_by,
      },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    return response;
  } catch (error: any) {
    console.error(
      `Gagal proxy POST absensi ke Cloudflare Worker (${url}):`,
      error,
    );
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengirim data absensi ke Cloudflare Worker: ${error.message}`,
    });
  }
});
