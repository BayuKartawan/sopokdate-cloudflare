// server/api/jadwal-ujian/pdf/generate.post.ts
import { requireAuth, getWorkerUrl, proxyMutation } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  // 1. Validasi Autentikasi & Role
  const { role, gtkId } = requireAuth(event);

  if (role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden: Hanya admin yang berhak men-generate PDF jadwal ujian",
    });
  }

  // 2. Baca Body
  const body = await readBody(event);
  if (!body || !body.eventId || !body.html) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter 'eventId' dan 'html' wajib disertakan",
    });
  }

  // 3. Proxy ke Cloudflare Worker
  const workerUrl = getWorkerUrl();
  const targetUrl = `${workerUrl}/api/jadwal-ujian/pdf/generate`;

  return await proxyMutation(targetUrl, "POST", role, gtkId, body);
});

