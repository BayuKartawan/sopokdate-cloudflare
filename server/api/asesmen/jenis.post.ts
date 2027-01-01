import { requireSession } from "../../utils/auth-session";
// server/api/asesmen/jenis.post.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;

  const body = await readBody(event);
  let { guru_id, mapel_id, kelas_id, nama_asesmen, materi, tahun_pelajaran, semester } = body;

  // Jika bukan admin, paksa menggunakan gtk_id dari token
  if (userRole !== "admin") {
    if (!userGtkId) {
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden: Akun Anda tidak terhubung dengan data guru",
      });
    }
    guru_id = userGtkId;
  } else {
    if (!guru_id) {
      throw createError({
        statusCode: 400,
        statusMessage: "Bad Request: Parameter guru_id wajib diisi oleh Admin",
      });
    }
  }

  if (!guru_id || !mapel_id || !kelas_id || !nama_asesmen || !tahun_pelajaran || !semester) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Field guru_id, mapel_id, kelas_id, nama_asesmen, tahun_pelajaran, dan semester diperlukan",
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
  const targetUrl = `${cleanWorkerUrl}/api/asesmen/jenis`;

  try {
    const response = await $fetch(targetUrl, {
      method: "POST",
      body: {
        guru_id: typeof guru_id === "string" ? parseInt(guru_id) : guru_id,
        mapel_id: typeof mapel_id === "string" ? parseInt(mapel_id) : mapel_id,
        kelas_id,
        nama_asesmen,
        materi,
        tahun_pelajaran,
        semester,
      },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": userRole,
        "X-User-Gtk-Id": String(userGtkId || ""),
      },
    });
    return response;
  } catch (error: any) {
    console.error(`Gagal proxy POST jenis asesmen ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: error.statusMessage || `Gagal menambahkan jenis asesmen: ${error.message}`,
    });
  }
});
