import { requireSession } from "../../utils/auth-session";
// server/api/asesmen/jenis.get.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;

  const query = getQuery(event);
  const mapelId = query.mapel_id as string;
  const kelasId = query.kelas_id as string;
  const tapel = query.tapel as string;
  const semester = query.semester as string;
  let guruId = query.guru_id as string;

  if (!mapelId || !kelasId || !tapel || !semester) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter mapel_id, kelas_id, tapel, dan semester diperlukan",
    });
  }

  // Jika bukan admin, paksa menggunakan gtk_id dari token
  if (userRole !== "admin") {
    if (!userGtkId) {
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden: Akun Anda tidak terhubung dengan data guru",
      });
    }
    guruId = String(userGtkId);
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
  
  const params: Record<string, string> = {
    mapel_id: mapelId,
    kelas_id: kelasId,
    tapel: tapel,
    semester: semester,
  };
  if (guruId) {
    params.guru_id = guruId;
  }
  const qs = new URLSearchParams(params).toString();
  const targetUrl = `${cleanWorkerUrl}/api/asesmen/jenis?${qs}`;

  try {
    const response = await $fetch(targetUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": userRole,
        "X-User-Gtk-Id": String(userGtkId || ""),
      },
    });
    return response;
  } catch (error: any) {
    console.error(`Gagal proxy GET jenis asesmen ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengambil data jenis asesmen: ${error.message}`,
    });
  }
});
