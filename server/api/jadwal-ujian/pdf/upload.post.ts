// server/api/jadwal-ujian/pdf/upload.post.ts
import { requireAuth, getWorkerUrl, proxyFormData } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  // 1. Validasi Autentikasi & Role: Hanya admin
  const { role, gtkId } = requireAuth(event);

  if (role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden: Hanya admin yang berhak menyimpan PDF jadwal ujian",
    });
  }

  // 2. Proxy FormData ke Cloudflare Worker
  const workerUrl = getWorkerUrl();
  const targetUrl = `${workerUrl}/api/jadwal-ujian/pdf/upload`;

  return await proxyFormData(targetUrl, event, role, gtkId);
});

