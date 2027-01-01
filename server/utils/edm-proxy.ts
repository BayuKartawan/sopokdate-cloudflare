// server/utils/edm-proxy.ts
// Shared helper for EDM proxy endpoints
import { sendWebResponse } from "h3";
import { getSessionFromEvent, verifySessionJWT } from "./auth-session";

export function validateMockJWT(token: string): boolean {
  return verifySessionJWT(token) !== null;
}

export function decodeMockJWT(token: string): any {
  return verifySessionJWT(token);
}

/**
 * Validate HttpOnly session cookie (or signed Bearer/query token) and return payload.
 * Throws createError on failure.
 */
export function requireAuth(event: any): { token: string; payload: any; role: string; gtkId: string | null } {
  let payload = getSessionFromEvent(event);
  let token = "";

  if (!payload) {
    const query = getQuery(event);
    if (query.token && typeof query.token === "string") {
      payload = verifySessionJWT(query.token);
      token = query.token;
    }
  }

  if (!payload) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized: Sesi tidak valid atau telah kedaluwarsa",
    });
  }

  const role = payload?.role || "guru";
  const gtkId = payload?.gtk_id ? String(payload.gtk_id) : null;

  return { token, payload, role, gtkId };
}

/**
 * Get clean worker URL from runtime config
 */
export function getWorkerUrl(): string {
  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;
  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server Error: Konfigurasi API Worker tidak ditemukan",
    });
  }
  return workerUrl.endsWith("/") ? workerUrl.slice(0, -1) : workerUrl;
}

/**
 * Proxy a GET request to Cloudflare Worker
 */
export async function proxyGet(
  targetUrl: string,
  role: string,
  gtkId: string | null,
): Promise<any> {
  const config = useRuntimeConfig();
  try {
    return await $fetch(targetUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": role,
        "X-User-Gtk-Id": gtkId || "",
      },
    });
  } catch (error: any) {
    console.error(`Gagal proxy GET ke Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: ${error.message}`,
    });
  }
}

/**
 * Proxy a POST/PUT/DELETE request to Cloudflare Worker
 */
export async function proxyMutation(
  targetUrl: string,
  method: "POST" | "PUT" | "DELETE",
  role: string,
  gtkId: string | null,
  body?: any,
): Promise<any> {
  const config = useRuntimeConfig();
  try {
    return await $fetch(targetUrl, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": role,
        "X-User-Gtk-Id": gtkId || "",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error: any) {
    console.error(`Gagal proxy ${method} ke Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: ${error.message}`,
    });
  }
}

/**
 * Proxy a FormData POST request to Cloudflare Worker
 */
export async function proxyFormData(
  targetUrl: string,
  event: any,
  role: string,
  gtkId: string | null,
): Promise<any> {
  const config = useRuntimeConfig();
  const rawBody = await readRawBody(event, false);
  const contentType = getHeader(event, "content-type") || "";

  try {
    return await $fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": contentType,
        Authorization: `Bearer ${config.apiWorkerToken}`,
        "X-User-Role": role,
        "X-User-Gtk-Id": gtkId || "",
      },
      body: rawBody,
    });
  } catch (error: any) {
    console.error(`Gagal proxy FormData ke Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: ${error.message}`,
    });
  }
}

/**
 * Proxy a stream/binary GET request (file download) from Cloudflare Worker
 */
export async function proxyStream(
  targetUrl: string,
  event: any,
  customFilename?: string
): Promise<any> {
  const config = useRuntimeConfig();
  try {
    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      throw createError({
        statusCode: response.status,
        statusMessage: errText,
      });
    }

    if (customFilename) {
      const newHeaders = new Headers(response.headers);
      newHeaders.set(
        "Content-Disposition",
        `attachment; filename="${encodeURIComponent(customFilename)}"; filename*=UTF-8''${encodeURIComponent(customFilename)}`
      );
      const newResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
      return await sendWebResponse(event, newResponse);
    }

    return await sendWebResponse(event, response);
  } catch (error: any) {
    console.error(`Gagal proxy stream ke Worker (${targetUrl}):`, error);
    throw createError({
      statusCode: error.statusCode || 502,
      statusMessage: error.statusMessage || `Bad Gateway: ${error.message}`,
    });
  }
}

