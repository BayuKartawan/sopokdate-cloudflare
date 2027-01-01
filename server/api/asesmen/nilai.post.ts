import { requireSession } from "../../utils/auth-session";
// server/api/asesmen/nilai.post.ts



export default defineEventHandler(async (event) => {
  const jwtPayload = requireSession(event);

  const payload = jwtPayload;
  const userRole = payload?.role || "guru";
  const userGtkId = payload?.gtk_id;

  const body = await readBody(event);
  const { jenis_asesmen_id, materi, data } = body;

  if (!jenis_asesmen_id || materi === undefined || materi === null || !data || !Array.isArray(data)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Field jenis_asesmen_id, materi, dan data (array) diperlukan",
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
  const targetUrl = `${cleanWorkerUrl}/api/asesmen/nilai`;

  try {
    const response = await $fetch(targetUrl, {
      method: "POST",
      body: {
        jenis_asesmen_id: typeof jenis_asesmen_id === "string" ? parseInt(jenis_asesmen_id) : jenis_asesmen_id,
        materi,
        data,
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
    console.error(`Gagal proxy POST nilai ke Cloudflare Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: error.statusMessage || `Gagal menyimpan data nilai: ${error.message}`,
    });
  }
});
