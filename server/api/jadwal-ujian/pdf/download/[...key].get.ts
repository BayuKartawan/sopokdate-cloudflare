// server/api/jadwal-ujian/pdf/download/[...key].get.ts
import { requireAuth, getWorkerUrl, proxyStream } from "../../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  // Validasi Autentikasi (Bisa diakses Admin maupun User)
  requireAuth(event);

  let rawKey = event.context.params?.key || getRouterParam(event, "key");
  if (!rawKey) {
    throw createError({
      statusCode: 400,
      statusMessage: "Parameter 'key' diperlukan",
    });
  }

  const keyPath = Array.isArray(rawKey) ? rawKey.join("/") : String(rawKey);

  const workerUrl = getWorkerUrl();
  const targetUrl = `${workerUrl}/api/jadwal-ujian/pdf/download/${keyPath}`;

  return await proxyStream(targetUrl, event);
});

