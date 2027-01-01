import { requireSession } from "../../utils/auth-session";
// server/api/literasi/kelas-guru.get.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;

  const query = getQuery(event);
  let guruId = query.guru_id as string;

  // Jika bukan admin dan bukan kepala_madrasah, gunakan gtk_id dari token
  if (userRole !== "admin" && userRole !== "kepala_madrasah") {
    if (!userGtkId) {
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden: Akun Anda tidak terhubung dengan data guru (GTK ID kosong)",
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
  let targetUrl = `${cleanWorkerUrl}/api/literasi/kelas-guru`;
  if (guruId) {
    targetUrl += `?guru_id=${encodeURIComponent(guruId)}`;
  }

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
    console.error(`Gagal proxy GET kelas-guru literasi ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: `Bad Gateway: Gagal mengambil data kelas literasi: ${error.message}`,
    });
  }
});
