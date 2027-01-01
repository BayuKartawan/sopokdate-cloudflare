import { requireSession } from "../../utils/auth-session";
// server/api/render/screenshot.post.ts
// Proxy POST ke Cloudflare Worker Browser Rendering untuk generate screenshot JPEG

import { Buffer } from "buffer";


export default defineEventHandler(async (event) => {
  // 1. Validasi Token Authorization
  const jwtPayload = requireSession(event);

  // 2. Baca Body
  const body = await readBody(event);
  if (!body || !body.html) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter 'html' diperlukan",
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

  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;

  const url = `${cleanWorkerUrl}/api/render/screenshot`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
      body: JSON.stringify({
        html: body.html,
        width: body.width || 850,
        quality: body.quality || 92,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Worker returned status ${response.status}: ${errText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    setHeader(event, "Content-Type", "image/jpeg");
    setHeader(event, "Cache-Control", "no-cache");
    return Buffer.from(arrayBuffer);
  } catch (error: any) {
    console.error(`Gagal proxy POST screenshot ke Cloudflare Worker (${url}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal generate screenshot via Cloudflare Browser Rendering: ${error.message}`,
    });
  }
});
