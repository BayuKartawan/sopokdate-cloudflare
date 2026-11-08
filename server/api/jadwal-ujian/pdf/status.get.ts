// server/api/jadwal-ujian/pdf/status.get.ts
import { requireAuth, getWorkerUrl, proxyGet } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  // Validasi Autentikasi (Bisa diakses Admin maupun User)
  const { role, gtkId } = requireAuth(event);

  const query = getQuery(event);
  const eventId = query.event_id;
  const printMode = query.print_mode || "master";
  const subId = query.sub_id || "all";

  if (!eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Parameter 'event_id' diperlukan",
    });
  }

  const workerUrl = getWorkerUrl();
  const targetUrl = `${workerUrl}/api/jadwal-ujian/pdf/status?event_id=${encodeURIComponent(String(eventId))}&print_mode=${encodeURIComponent(String(printMode))}&sub_id=${encodeURIComponent(String(subId))}`;

  return await proxyGet(targetUrl, role, gtkId);
});

