// server/api/auth-proxy.post.ts
// Proxy ke Cloudflare Worker untuk auth (login, QR login, session, logout & user management)
import {
  signSessionJWT,
  setSessionCookie,
  clearSessionCookie,
  getSessionFromEvent,
  requireSession,
  requireAdmin,
  verifyTurnstileToken,
  getClientIp,
} from "../utils/auth-session";

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {};
  const { action, ...payload } = body;

  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;
  const apiToken = config.apiWorkerToken as string;

  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Server Error: Konfigurasi API Worker tidak ditemukan di server",
    });
  }

  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;

  const clientIp = getClientIp(event);
  const userAgent = getHeader(event, "user-agent") || "";

  try {
    // Action: get-session — kembalikan user dari HttpOnly cookie terverifikasi (0 read D1)
    if (action === "get-session") {
      const session = getSessionFromEvent(event);
      if (!session) {
        return { success: false, user: null };
      }
      return {
        success: true,
        user: {
          id: session.user_id || null,
          username: session.sub,
          role: session.role,
          display_name: session.name || session.sub,
          gtk_id: session.gtk_id || null,
        },
        expiresAt: session.exp,
      };
    }

    // Action: logout — cabut session di Worker & hapus HttpOnly cookie
    if (action === "logout") {
      const session = getSessionFromEvent(event);
      if (session?.sid && apiToken) {
        try {
          await $fetch(`${cleanWorkerUrl}/api/auth/logout`, {
            method: "POST",
            body: { sessionToken: session.sid },
            headers: {
              Authorization: `Bearer ${apiToken}`,
              "Content-Type": "application/json",
            },
          });
        } catch (err) {
          console.error("[auth-proxy] Failed to revoke worker session:", err);
        }
      }
      clearSessionCookie(event);
      return { success: true };
    }

    // Action: login — verifikasi Turnstile + kredensial ke Worker, lalu set HttpOnly cookie
    if (action === "login") {
      const isHuman = await verifyTurnstileToken(payload.turnstileToken, clientIp);
      if (!isHuman) {
        throw createError({
          statusCode: 403,
          statusMessage: "Verifikasi keamanan (Turnstile) gagal. Silakan coba lagi.",
        });
      }

      const response: any = await $fetch(`${cleanWorkerUrl}/api/auth/login`, {
        method: "POST",
        body: {
          username: payload.username,
          password: payload.password,
        },
        headers: {
          "Content-Type": "application/json",
          "X-Client-IP": clientIp,
          "User-Agent": userAgent,
        },
      });

      if (response?.success && response?.user) {
        const user = response.user;
        const jwt = signSessionJWT({
          sub: user.username,
          role: user.role || "guru",
          name: user.display_name || user.username,
          gtk_id: user.gtk_id || null,
          user_id: user.id || null,
          sid: response.sessionToken,
        });
        setSessionCookie(event, jwt);

        // Jangan ekspos sessionToken mentah ke client JS
        return {
          success: true,
          user,
          expiresAt: response.expiresAt,
        };
      }

      return response;
    }

    // Action: login-qr — login menggunakan opaque QR token revocable
    if (action === "login-qr") {
      if (!apiToken) {
        throw createError({
          statusCode: 500,
          statusMessage: "Server Error: API Worker Token tidak ditemukan",
        });
      }

      const isHuman = await verifyTurnstileToken(payload.turnstileToken, clientIp);
      if (!isHuman) {
        throw createError({
          statusCode: 403,
          statusMessage: "Verifikasi keamanan (Turnstile) gagal. Silakan coba lagi.",
        });
      }

      const response: any = await $fetch(`${cleanWorkerUrl}/api/auth/login-qr`, {
        method: "POST",
        body: {
          qrToken: payload.qrToken,
        },
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
          "X-Client-IP": clientIp,
          "User-Agent": userAgent,
        },
      });

      if (response?.success && response?.user) {
        const user = response.user;
        const jwt = signSessionJWT({
          sub: user.username,
          role: user.role || "guru",
          name: user.display_name || user.username,
          gtk_id: user.gtk_id || null,
          user_id: user.id || null,
          sid: response.sessionToken,
        });
        setSessionCookie(event, jwt);

        return {
          success: true,
          user,
          expiresAt: response.expiresAt,
        };
      }

      return response;
    }

    // Semua action lain memerlukan API Key & session terverifikasi
    if (!apiToken) {
      throw createError({
        statusCode: 500,
        statusMessage: "Server Error: API Worker Token tidak ditemukan",
      });
    }

    const nonAdminActions = ["get-my-menu-akses", "get-my-profile"];
    const session = nonAdminActions.includes(action)
      ? requireSession(event)
      : requireAdmin(event);

    // Action: get-my-profile
    if (action === "get-my-profile") {
      const response = await $fetch(`${cleanWorkerUrl}/api/auth/profile`, {
        method: "GET",
        query: {
          user_id: session.user_id,
          username: session.sub,
          gtk_id: session.gtk_id,
        },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: get-my-menu-akses
    if (action === "get-my-menu-akses") {
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/my`, {
        method: "GET",
        query: {
          user_id: session.user_id,
          role: session.role,
        },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: create-qr-token
    if (action === "create-qr-token") {
      const response = await $fetch(`${cleanWorkerUrl}/api/auth/qr-tokens`, {
        method: "POST",
        body: {
          user_id: payload.userId,
          label: payload.label,
        },
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
      });
      return response;
    }

    // Action: list-qr-tokens
    if (action === "list-qr-tokens") {
      const response = await $fetch(`${cleanWorkerUrl}/api/auth/qr-tokens`, {
        method: "GET",
        query: payload.userId ? { user_id: payload.userId } : undefined,
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: revoke-qr-token
    if (action === "revoke-qr-token") {
      if (!payload.tokenId) {
        throw createError({
          statusCode: 400,
          statusMessage: "tokenId diperlukan",
        });
      }
      const response = await $fetch(
        `${cleanWorkerUrl}/api/auth/qr-tokens/${payload.tokenId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      return response;
    }

    // Action: seed-guru
    if (action === "seed-guru") {
      const response = await $fetch(`${cleanWorkerUrl}/api/auth/seed-guru`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
      });
      return response;
    }

    // Action: get-users
    if (action === "get-users") {
      const response = await $fetch(`${cleanWorkerUrl}/api/auth/users`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: update-user
    if (action === "update-user") {
      const { userId, ...updateData } = payload;
      if (!userId) {
        throw createError({
          statusCode: 400,
          statusMessage: "userId diperlukan",
        });
      }

      const response = await $fetch(
        `${cleanWorkerUrl}/api/auth/users/${userId}`,
        {
          method: "PUT",
          body: updateData,
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
        },
      );
      return response;
    }

    // Action: delete-user
    if (action === "delete-user") {
      const { userId } = payload;
      if (!userId) {
        throw createError({
          statusCode: 400,
          statusMessage: "userId diperlukan",
        });
      }

      const response = await $fetch(
        `${cleanWorkerUrl}/api/auth/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      return response;
    }

    // Action: get-menu-akses-role
    if (action === "get-menu-akses-role") {
      const { role } = payload;
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/role`, {
        method: "GET",
        query: { role },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: save-menu-akses-role
    if (action === "save-menu-akses-role") {
      const { role, items } = payload;
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/role`, {
        method: "PUT",
        body: { role, items },
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
      });
      return response;
    }

    // Action: get-menu-akses-user
    if (action === "get-menu-akses-user") {
      const { userId } = payload;
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/user`, {
        method: "GET",
        query: { user_id: userId },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    // Action: save-menu-akses-user
    if (action === "save-menu-akses-user") {
      const { userId, items } = payload;
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/user`, {
        method: "PUT",
        body: { user_id: userId, items },
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
      });
      return response;
    }

    // Action: reset-menu-akses-user
    if (action === "reset-menu-akses-user") {
      const { userId } = payload;
      const response = await $fetch(`${cleanWorkerUrl}/api/menu-akses/user`, {
        method: "DELETE",
        query: { user_id: userId },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      return response;
    }

    throw createError({
      statusCode: 400,
      statusMessage: `Action tidak valid: ${action}`,
    });
  } catch (error: any) {
    if (error.statusCode) {
      throw error;
    }

    const statusCode = error?.response?.status || error?.status || 502;
    const errorData = error?.response?._data || error?.data;
    const errorMessage =
      statusCode === 429
        ? errorData?.error ||
          "Terlalu banyak percobaan login gagal. Silakan coba lagi dalam 15 menit."
        : errorData?.error || error.message || "Gagal berkomunikasi dengan server";

    throw createError({
      statusCode,
      statusMessage: errorMessage,
    });
  }
});
