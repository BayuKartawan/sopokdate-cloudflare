import { requireSession } from "../../utils/auth-session";
// server/api/literasi/target.post.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;
  const userName = payload?.name || payload?.displayName || payload?.sub || (userRole === "admin" ? "Administrator" : "Guru");

  const body = await readBody(event);
  const { kelas_id, tahun_pelajaran, semester, data } = body;

  if (!kelas_id || !tahun_pelajaran || !semester || !data || !Array.isArray(data)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Field kelas_id, tahun_pelajaran, semester, dan data (array) diperlukan",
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
  const targetUrl = `${cleanWorkerUrl}/api/literasi/target`;

  try {
    const response = await $fetch(targetUrl, {
      method: "POST",
      body: {
        kelas_id,
        tahun_pelajaran,
        semester,
        data,
      },
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": userRole,
        "X-User-Gtk-Id": String(userGtkId || ""),
        "X-User-Name": String(userName),
      },
    });
    return response;
  } catch (error: any) {
    console.error(`Gagal proxy POST target literasi ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: error.statusMessage || `Gagal menyimpan target literasi: ${error.message}`,
    });
  }
});
