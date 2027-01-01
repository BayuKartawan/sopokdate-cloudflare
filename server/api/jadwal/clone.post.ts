// server/api/jadwal/clone.post.ts
import { invalidateCache } from "../../utils/cache";
import { requireAdmin } from "../../utils/auth-session";

export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;
  const apiToken = config.apiWorkerToken as string;

  if (!workerUrl || !apiToken) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server Error: Konfigurasi API Worker tidak ditemukan",
    });
  }

  const cleanWorkerUrl = workerUrl.endsWith("/") ? workerUrl.slice(0, -1) : workerUrl;
  const body = await readBody(event);

  const response = await $fetch(`${cleanWorkerUrl}/api/jadwal/clone`, {
    method: "POST",
    body,
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
  });

  invalidateCache("kurikulum");
  invalidateCache("alokasi_jam");
  invalidateCache("jadwal_pelajaran");
  invalidateCache("jadwal_slot_disabled");

  return response;
});
