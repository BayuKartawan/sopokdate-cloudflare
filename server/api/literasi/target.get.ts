import { requireSession } from "../../utils/auth-session";
// server/api/literasi/target.get.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;

  const query = getQuery(event);
  const { kelas_id, tapel, semester } = query;

  if (!kelas_id || !tapel || !semester) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter 'kelas_id', 'tapel', dan 'semester' diperlukan",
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
  const targetUrl = `${cleanWorkerUrl}/api/literasi/target?kelas_id=${encodeURIComponent(String(kelas_id))}&tapel=${encodeURIComponent(String(tapel))}&semester=${encodeURIComponent(String(semester))}`;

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
    console.error(`Gagal proxy GET target literasi ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: `Bad Gateway: Gagal mengambil data target literasi: ${error.message}`,
    });
  }
});
