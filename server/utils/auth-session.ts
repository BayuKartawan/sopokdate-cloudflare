// server/utils/auth-session.ts
// Utilitas autentikasi server-side terpusat:
// - HS256 signed JWT (crypto.createHmac + timingSafeEqual)
// - Cookie HttpOnly, Secure (prod), SameSite=Lax
// - Verifikasi Cloudflare Turnstile
// - Helper getClientIp

import crypto from "node:crypto";
import type { H3Event } from "h3";
import {
  getCookie,
  setCookie,
  deleteCookie,
  getHeader,
  createError,
} from "h3";

export const SESSION_COOKIE_NAME = "sopokdate_session";
export const SESSION_MAX_AGE_SEC = 24 * 60 * 60; // 24 jam

export interface SessionPayload {
  sub: string;
  role: string;
  name?: string;
  gtk_id?: number | null;
  user_id?: number | null;
  sid?: string; // raw sessionToken untuk revoke di Worker saat logout (tidak terekspos ke JS karena HttpOnly)
  iat?: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf-8") : input;
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  return Buffer.from(base64, "base64").toString("utf-8");
}

function getSigningSecret(): string {
  const config = useRuntimeConfig();
  const explicit = (config as any).sessionSecret as string | undefined;
  const fallback = (config as any).apiWorkerToken as string | undefined;
  const secret = explicit || fallback;
  if (!secret) {
    throw createError({
      statusCode: 500,
      statusMessage: "Server Error: Konfigurasi session secret tidak ditemukan",
    });
  }
  return secret;
}

/**
 * Menandatangani JWT HS256 dengan secret server-side.
 */
export function signSessionJWT(
  payload: Omit<SessionPayload, "iat" | "exp">,
  ttlSec: number = SESSION_MAX_AGE_SEC,
): string {
  const secret = getSigningSecret();
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SessionPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSec,
  };

  const headerB64 = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${headerB64}.${payloadB64}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest();
  const sigB64 = base64UrlEncode(signature);

  return `${data}.${sigB64}`;
}

/**
 * Memverifikasi signature HS256 (constant-time) dan masa berlaku `exp`.
 * Token unsigned / `.mocksignature` selalu ditolak.
 */
export function verifySessionJWT(token: string): SessionPayload | null {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, sigB64] = parts;
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const header = JSON.parse(base64UrlDecode(headerB64));
    if (header?.alg !== "HS256") return null;

    const secret = getSigningSecret();
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest();
    const expectedB64 = base64UrlEncode(expectedSig);

    const a = Buffer.from(sigB64, "utf-8");
    const b = Buffer.from(expectedB64, "utf-8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(
  event: H3Event,
  jwt: string,
  maxAgeSec: number = SESSION_MAX_AGE_SEC,
): void {
  setCookie(event, SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSec,
  });
}

export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: "lax",
    path: "/",
  });
}

/**
 * Mengambil session valid dari cookie HttpOnly (utama).
 * Juga menerima Authorization Bearer hanya bila signature HS256-nya valid.
 */
export function getSessionFromEvent(event: H3Event): SessionPayload | null {
  const cookieToken = getCookie(event, SESSION_COOKIE_NAME);
  if (cookieToken) {
    const verified = verifySessionJWT(cookieToken);
    if (verified) return verified;
  }

  const authHeader = getHeader(event, "authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.substring(7).trim();
    const verified = verifySessionJWT(bearer);
    if (verified) return verified;
  }

  return null;
}

export function requireSession(event: H3Event): SessionPayload {
  const session = getSessionFromEvent(event);
  if (!session) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized: Sesi tidak valid atau telah kedaluwarsa",
    });
  }
  return session;
}

export function requireAdmin(event: H3Event): SessionPayload {
  const session = requireSession(event);
  if (session.role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden: Hanya admin yang bisa mengakses fitur ini",
    });
  }
  return session;
}

export function getClientIp(event: H3Event): string {
  const cfIp = getHeader(event, "cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = getHeader(event, "x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return event.node.req.socket?.remoteAddress || "";
}

/**
 * Verifikasi token Cloudflare Turnstile ke API resmi Cloudflare.
 * Jika secret key belum dikonfigurasi, mengembalikan true (opt-in agar dev tetap jalan).
 */
export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp: string,
): Promise<boolean> {
  const config = useRuntimeConfig();
  const secretKey = (config as any).turnstileSecretKey as string | undefined;

  if (!secretKey) {
    return true;
  }

  if (!token || typeof token !== "string") {
    return false;
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token);
    if (
      remoteIp &&
      remoteIp !== "127.0.0.1" &&
      remoteIp !== "::1" &&
      remoteIp !== "::ffff:127.0.0.1"
    ) {
      formData.append("remoteip", remoteIp);
    }

    const res = await $fetch<{ success: boolean; "error-codes"?: string[] }>(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData.toString(),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    if (res?.success !== true) {
      console.warn("[auth] Turnstile siteverify rejected:", res);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[auth] Turnstile verification error:", err);
    return false;
  }
}
