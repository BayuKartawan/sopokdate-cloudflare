// server/api/jadwal/clone.post.ts
import { invalidateCache } from "../../utils/cache";

function decodeMockJWT(token: string): any {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payloadRaw = Buffer.from(base64, "base64").toString("utf-8");
    const payload = JSON.parse(payloadRaw);
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, "authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  const jwtPayload = decodeMockJWT(authHeader.substring(7));
  if (!jwtPayload || jwtPayload.role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden: Hanya admin yang dapat menyalin jadwal",
    });
  }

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
