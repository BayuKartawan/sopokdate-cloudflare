// handlers/auth.ts
import { jsonResponse, errorResponse, generateRandomPassword } from "../utils";
import {
  hashPassword,
  verifyPassword,
  hashToken,
  generateOpaqueToken,
} from "../crypto";
import type { Env } from "../types";

const MAX_USERNAME_LEN = 128;
const MAX_PASSWORD_LEN = 256;
const SESSION_TTL_HOURS = 24;
const LOCKOUT_MAX_FAILED = 5;
const LOCKOUT_WINDOW_MINUTES = 15;

let authSchemaEnsured = false;

async function ensureAuthSecuritySchema(env: Env): Promise<void> {
  if (authSchemaEnsured) return;
  try {
    await env.DB.batch([
      env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS user_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TEXT NOT NULL,
          last_seen_at TEXT,
          ip_address TEXT,
          user_agent TEXT,
          revoked_at TEXT,
          created_at TEXT DEFAULT (datetime('now')),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `),
      env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS user_qr_tokens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          label TEXT,
          is_active INTEGER NOT NULL DEFAULT 1,
          last_used_at TEXT,
          revoked_at TEXT,
          created_at TEXT DEFAULT (datetime('now')),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `),
      env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS auth_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT,
          user_id INTEGER,
          method TEXT NOT NULL DEFAULT 'password',
          status TEXT NOT NULL,
          ip_address TEXT,
          user_agent TEXT,
          created_at TEXT DEFAULT (datetime('now'))
        )
      `),
      env.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_user_sessions_token_hash ON user_sessions(token_hash)",
      ),
      env.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id)",
      ),
      env.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_user_qr_tokens_token_hash ON user_qr_tokens(token_hash)",
      ),
      env.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_auth_logs_username_created ON auth_logs(username, created_at)",
      ),
    ]);
    authSchemaEnsured = true;
  } catch (err) {
    console.error("[auth] Failed to ensure auth security schema:", err);
  }
}

function getClientMeta(request: Request): { ip: string; ua: string } {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Client-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "";
  const ua = (request.headers.get("User-Agent") || "").slice(0, 255);
  return { ip, ua };
}

async function logAuthAttempt(
  env: Env,
  params: {
    username: string | null;
    userId: number | null;
    method: "password" | "qr";
    status: "success" | "failed" | "locked" | "turnstile_failed";
    ip: string;
    ua: string;
  },
): Promise<void> {
  try {
    await env.DB.prepare(
      `INSERT INTO auth_logs (username, user_id, method, status, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        params.username,
        params.userId,
        params.method,
        params.status,
        params.ip || null,
        params.ua || null,
      )
      .run();
  } catch (err) {
    console.error("[auth] Failed to write auth_logs:", err);
  }
}

async function isAccountLocked(env: Env, username: string): Promise<boolean> {
  try {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) as cnt FROM auth_logs
       WHERE username = ?
         AND status = 'failed'
         AND created_at >= datetime('now', ?)`,
    )
      .bind(username, `-${LOCKOUT_WINDOW_MINUTES} minutes`)
      .first<{ cnt: number }>();
    return (row?.cnt || 0) >= LOCKOUT_MAX_FAILED;
  } catch (err) {
    console.error("[auth] Lockout check failed:", err);
    return false;
  }
}

async function createSession(
  env: Env,
  userId: number,
  ip: string,
  ua: string,
): Promise<{ sessionToken: string; expiresAt: string }> {
  const sessionToken = generateOpaqueToken("ss_");
  const tokenHash = await hashToken(sessionToken);
  const expiresAtDate = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  const expiresAt = expiresAtDate.toISOString();

  await env.DB.prepare(
    `INSERT INTO user_sessions (user_id, token_hash, expires_at, last_seen_at, ip_address, user_agent)
     VALUES (?, ?, ?, datetime('now'), ?, ?)`,
  )
    .bind(userId, tokenHash, expiresAt, ip || null, ua || null)
    .run();

  return { sessionToken, expiresAt };
}

// ---------------------------------------------------------------------------
// POST /api/auth/login — Login dengan username & password dari tabel users
// ---------------------------------------------------------------------------
export async function handleAuthLogin(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const rawUsername = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!rawUsername || !password) {
    return errorResponse("Username dan password diperlukan");
  }

  if (rawUsername.length > MAX_USERNAME_LEN || password.length > MAX_PASSWORD_LEN) {
    return errorResponse("Panjang input melebihi batas yang diizinkan", 400);
  }

  const { ip, ua } = getClientMeta(request);

  try {
    // Cek brute-force lockout per username (15 menit terakhir)
    if (await isAccountLocked(env, rawUsername)) {
      await logAuthAttempt(env, {
        username: rawUsername,
        userId: null,
        method: "password",
        status: "locked",
        ip,
        ua,
      });
      return errorResponse(
        `Terlalu banyak percobaan login gagal. Silakan coba lagi dalam ${LOCKOUT_WINDOW_MINUTES} menit.`,
        429,
      );
    }

    const user = await env.DB.prepare(
      "SELECT id, username, password, role, display_name, gtk_id, is_active FROM users WHERE username = ?",
    )
      .bind(rawUsername)
      .first<{
        id: number;
        username: string;
        password?: string;
        role: string;
        display_name: string;
        gtk_id: number | null;
        is_active: number;
      }>();

    if (!user) {
      await logAuthAttempt(env, {
        username: rawUsername,
        userId: null,
        method: "password",
        status: "failed",
        ip,
        ua,
      });
      return errorResponse("Username atau password salah", 401);
    }

    if (!user.is_active) {
      await logAuthAttempt(env, {
        username: rawUsername,
        userId: user.id,
        method: "password",
        status: "failed",
        ip,
        ua,
      });
      return errorResponse("Akun tidak aktif. Hubungi admin.", 403);
    }

    const { valid, needsRehash } = await verifyPassword(password, user.password || "");
    if (!valid) {
      await logAuthAttempt(env, {
        username: rawUsername,
        userId: user.id,
        method: "password",
        status: "failed",
        ip,
        ua,
      });
      return errorResponse("Username atau password salah", 401);
    }

    // Re-hash otomatis bila password di DB masih plaintext
    if (needsRehash) {
      try {
        const hashed = await hashPassword(password);
        await env.DB.prepare(
          "UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?",
        )
          .bind(hashed, user.id)
          .run();
      } catch (rehashErr) {
        console.error("[auth] Failed to rehash password:", rehashErr);
      }
    }

    let resolvedGtkId = user.gtk_id;
    if (!resolvedGtkId && (user.role === "guru" || user.role === "kepala_madrasah")) {
      const gtkMatch = await env.DB.prepare(
        "SELECT id, nama_lengkap FROM data_gtk WHERE peg_id = ? OR LOWER(TRIM(nama_lengkap)) = LOWER(TRIM(?)) LIMIT 1",
      )
        .bind(user.username, user.display_name || user.username)
        .first<{ id: number; nama_lengkap: string }>();

      if (gtkMatch) {
        resolvedGtkId = gtkMatch.id;
        try {
          await env.DB.prepare("UPDATE users SET gtk_id = ? WHERE id = ?")
            .bind(resolvedGtkId, user.id)
            .run();
        } catch {
          // Ignore error on background update
        }
      }
    }

    const { sessionToken, expiresAt } = await createSession(env, user.id, ip, ua);

    await logAuthAttempt(env, {
      username: user.username,
      userId: user.id,
      method: "password",
      status: "success",
      ip,
      ua,
    });

    return jsonResponse({
      success: true,
      sessionToken,
      expiresAt,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        display_name: user.display_name,
        gtk_id: resolvedGtkId,
      },
    });
  } catch (err: any) {
    console.error("[auth] Login error:", err);
    return errorResponse("Terjadi kesalahan pada server autentikasi", 500);
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/login-qr — Login menggunakan opaque QR token (revocable)
// ---------------------------------------------------------------------------
export async function handleAuthLoginQr(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const qrToken = typeof body?.qrToken === "string" ? body.qrToken.trim() : "";
  if (!qrToken || !qrToken.startsWith("sqt_") || qrToken.length > 200) {
    return errorResponse("Format kode QR tidak valid", 400);
  }

  const { ip, ua } = getClientMeta(request);

  try {
    const tokenHash = await hashToken(qrToken);
    const row = await env.DB.prepare(
      `SELECT t.id as token_id, t.user_id, t.is_active, t.revoked_at,
              u.id, u.username, u.role, u.display_name, u.gtk_id, u.is_active as user_active
       FROM user_qr_tokens t
       JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = ? LIMIT 1`,
    )
      .bind(tokenHash)
      .first<{
        token_id: number;
        user_id: number;
        is_active: number;
        revoked_at: string | null;
        id: number;
        username: string;
        role: string;
        display_name: string;
        gtk_id: number | null;
        user_active: number;
      }>();

    if (!row || !row.is_active || row.revoked_at) {
      await logAuthAttempt(env, {
        username: null,
        userId: null,
        method: "qr",
        status: "failed",
        ip,
        ua,
      });
      return errorResponse("Kode QR tidak valid atau sudah dicabut", 401);
    }

    if (!row.user_active) {
      await logAuthAttempt(env, {
        username: row.username,
        userId: row.id,
        method: "qr",
        status: "failed",
        ip,
        ua,
      });
      return errorResponse("Akun tidak aktif. Hubungi admin.", 403);
    }

    await env.DB.prepare(
      "UPDATE user_qr_tokens SET last_used_at = datetime('now') WHERE id = ?",
    )
      .bind(row.token_id)
      .run();

    const { sessionToken, expiresAt } = await createSession(env, row.id, ip, ua);

    await logAuthAttempt(env, {
      username: row.username,
      userId: row.id,
      method: "qr",
      status: "success",
      ip,
      ua,
    });

    return jsonResponse({
      success: true,
      sessionToken,
      expiresAt,
      user: {
        id: row.id,
        username: row.username,
        role: row.role,
        display_name: row.display_name,
        gtk_id: row.gtk_id,
      },
    });
  } catch (err: any) {
    console.error("[auth] QR login error:", err);
    return errorResponse("Terjadi kesalahan pada server autentikasi", 500);
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/session — Validasi session token aktif (opsional / refresh)
// ---------------------------------------------------------------------------
export async function handleAuthSession(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const sessionToken =
    typeof body?.sessionToken === "string" ? body.sessionToken.trim() : "";
  if (!sessionToken) {
    return errorResponse("Session token diperlukan", 401);
  }

  try {
    const tokenHash = await hashToken(sessionToken);
    const session = await env.DB.prepare(
      `SELECT s.id, s.expires_at, s.revoked_at, s.last_seen_at,
              u.id as user_id, u.username, u.role, u.display_name, u.gtk_id, u.is_active
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? LIMIT 1`,
    )
      .bind(tokenHash)
      .first<{
        id: number;
        expires_at: string;
        revoked_at: string | null;
        last_seen_at: string | null;
        user_id: number;
        username: string;
        role: string;
        display_name: string;
        gtk_id: number | null;
        is_active: number;
      }>();

    if (!session || session.revoked_at || !session.is_active) {
      return errorResponse("Sesi tidak valid atau telah dicabut", 401);
    }

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      return errorResponse("Sesi telah kedaluwarsa", 401);
    }

    // Throttled update last_seen_at (> 30 menit) untuk menghemat write D1
    const lastSeenMs = session.last_seen_at ? new Date(session.last_seen_at).getTime() : 0;
    if (!lastSeenMs || Date.now() - lastSeenMs > 30 * 60 * 1000) {
      await env.DB.prepare(
        "UPDATE user_sessions SET last_seen_at = datetime('now') WHERE id = ?",
      )
        .bind(session.id)
        .run();
    }

    return jsonResponse({
      success: true,
      user: {
        id: session.user_id,
        username: session.username,
        role: session.role,
        display_name: session.display_name,
        gtk_id: session.gtk_id,
      },
      expiresAt: session.expires_at,
    });
  } catch (err: any) {
    console.error("[auth] Session validation error:", err);
    return errorResponse("Terjadi kesalahan pada server autentikasi", 500);
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/logout — Cabut session token di database
// ---------------------------------------------------------------------------
export async function handleAuthLogout(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    // Allow empty body
  }

  const sessionToken =
    typeof body?.sessionToken === "string" ? body.sessionToken.trim() : "";

  if (sessionToken) {
    try {
      const tokenHash = await hashToken(sessionToken);
      await env.DB.prepare(
        "UPDATE user_sessions SET revoked_at = datetime('now') WHERE token_hash = ?",
      )
        .bind(tokenHash)
        .run();
    } catch (err) {
      console.error("[auth] Logout revoke error:", err);
    }
  }

  return jsonResponse({ success: true, message: "Logout berhasil" });
}

// ---------------------------------------------------------------------------
// POST /api/auth/qr-tokens — Buat opaque QR token baru untuk user (admin only)
// ---------------------------------------------------------------------------
export async function handleCreateQrToken(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const userId = Number(body?.user_id);
  const label =
    typeof body?.label === "string" ? body.label.trim().slice(0, 100) : "Kartu ID";

  if (!Number.isInteger(userId) || userId <= 0) {
    return errorResponse("user_id tidak valid", 400);
  }

  try {
    const user = await env.DB.prepare("SELECT id, username FROM users WHERE id = ?")
      .bind(userId)
      .first<{ id: number; username: string }>();
    if (!user) {
      return errorResponse("User tidak ditemukan", 404);
    }

    const rawToken = generateOpaqueToken("sqt_");
    const tokenHash = await hashToken(rawToken);

    const res = await env.DB.prepare(
      `INSERT INTO user_qr_tokens (user_id, token_hash, label, is_active)
       VALUES (?, ?, ?, 1)`,
    )
      .bind(userId, tokenHash, label)
      .run();

    // Token mentah HANYA dikembalikan sekali saat pembuatan untuk dicetak ke QR
    return jsonResponse({
      success: true,
      id: res.meta?.last_row_id,
      user_id: userId,
      label,
      qrToken: rawToken,
    });
  } catch (err: any) {
    console.error("[auth] Create QR token error:", err);
    return errorResponse("Gagal membuat token QR", 500);
  }
}

// ---------------------------------------------------------------------------
// GET /api/auth/qr-tokens — Daftar QR token aktif (tanpa hash/token mentah)
// ---------------------------------------------------------------------------
export async function handleListQrTokens(
  request: Request,
  env: Env,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  const url = new URL(request.url);
  const userIdParam = url.searchParams.get("user_id");

  try {
    let result;
    if (userIdParam) {
      result = await env.DB.prepare(
        `SELECT id, user_id, label, is_active, last_used_at, revoked_at, created_at
         FROM user_qr_tokens WHERE user_id = ? ORDER BY created_at DESC`,
      )
        .bind(parseInt(userIdParam, 10))
        .all();
    } else {
      result = await env.DB.prepare(
        `SELECT t.id, t.user_id, t.label, t.is_active, t.last_used_at, t.revoked_at, t.created_at,
                u.username, u.display_name, u.role
         FROM user_qr_tokens t
         JOIN users u ON u.id = t.user_id
         ORDER BY t.created_at DESC`,
      ).all();
    }

    return jsonResponse({ success: true, tokens: result.results || [] });
  } catch (err: any) {
    console.error("[auth] List QR tokens error:", err);
    return errorResponse("Gagal memuat daftar token QR", 500);
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/auth/qr-tokens/:id — Cabut QR token (admin only)
// ---------------------------------------------------------------------------
export async function handleRevokeQrToken(
  env: Env,
  tokenId: string,
): Promise<Response> {
  await ensureAuthSecuritySchema(env);

  const id = parseInt(tokenId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return errorResponse("ID token tidak valid", 400);
  }

  try {
    await env.DB.prepare(
      "UPDATE user_qr_tokens SET is_active = 0, revoked_at = datetime('now') WHERE id = ?",
    )
      .bind(id)
      .run();

    return jsonResponse({ success: true, message: "Token QR berhasil dicabut" });
  } catch (err: any) {
    console.error("[auth] Revoke QR token error:", err);
    return errorResponse("Gagal mencabut token QR", 500);
  }
}

// ---------------------------------------------------------------------------
// POST /api/auth/seed-guru — Buat akun guru otomatis dari data_gtk
// ---------------------------------------------------------------------------
export async function handleSeedGuru(env: Env): Promise<Response> {
  try {
    const gtkRows = await env.DB.prepare(
      "SELECT id, nama_lengkap, peg_id, tugas FROM data_gtk WHERE peg_id IS NOT NULL AND peg_id != ''",
    ).all<{
      id: number;
      nama_lengkap: string | null;
      peg_id: string;
      tugas: string | null;
    }>();

    if (!gtkRows.results || gtkRows.results.length === 0) {
      return jsonResponse({
        success: true,
        message: "Tidak ada data GTK dengan Peg ID",
        created: 0,
      });
    }

    let created = 0;
    let skipped = 0;
    const createdAccounts: Array<{
      username: string;
      password: string;
      display_name: string | null;
      gtk_id: number;
    }> = [];

    for (const gtk of gtkRows.results) {
      const existing = await env.DB.prepare(
        "SELECT id FROM users WHERE gtk_id = ?",
      )
        .bind(gtk.id)
        .first<{ id: number }>();

      if (existing) {
        skipped++;
        continue;
      }

      const usernameExists = await env.DB.prepare(
        "SELECT id FROM users WHERE username = ?",
      )
        .bind(gtk.peg_id)
        .first<{ id: number }>();

      if (usernameExists) {
        skipped++;
        continue;
      }

      const plainPassword = generateRandomPassword(10);
      const hashedPassword = await hashPassword(plainPassword);
      const tugasLower = (gtk.tugas || "").toLowerCase();
      const role =
        tugasLower.includes("kepala madrasah") || tugasLower.includes("kamad")
          ? "kepala_madrasah"
          : "guru";

      await env.DB.prepare(
        "INSERT INTO users (username, password, role, display_name, gtk_id) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(
          gtk.peg_id,
          hashedPassword,
          role,
          gtk.nama_lengkap || gtk.peg_id,
          gtk.id,
        )
        .run();

      createdAccounts.push({
        username: gtk.peg_id,
        password: plainPassword,
        display_name: gtk.nama_lengkap,
        gtk_id: gtk.id,
      });
      created++;
    }

    return jsonResponse({
      success: true,
      message: `Berhasil membuat ${created} akun guru, ${skipped} dilewati (sudah ada)`,
      created,
      skipped,
      accounts: createdAccounts,
    });
  } catch (err: any) {
    console.error("[auth] Seed guru error:", err);
    return errorResponse("Gagal membuat akun guru", 500);
  }
}

// ---------------------------------------------------------------------------
// GET /api/auth/users — Daftar semua akun (admin only, TANPA kolom password)
// ---------------------------------------------------------------------------
export async function handleGetUsers(env: Env): Promise<Response> {
  try {
    const users = await env.DB.prepare(
      `SELECT u.id, u.username, u.role, u.display_name, u.gtk_id, u.is_active, u.created_at,
              g.nama_lengkap as gtk_nama, g.peg_id as gtk_peg_id, g.nuptk as gtk_nuptk
       FROM users u
       LEFT JOIN data_gtk g ON u.gtk_id = g.id
       ORDER BY u.role ASC, u.display_name ASC`,
    ).all<{
      id: number;
      username: string;
      role: string;
      display_name: string;
      gtk_id: number | null;
      is_active: number;
      created_at: string;
      gtk_nama: string | null;
      gtk_peg_id: string | null;
      gtk_nuptk: string | null;
    }>();

    return jsonResponse(users.results);
  } catch (err: any) {
    console.error("[auth] Get users error:", err);
    return errorResponse("Gagal memuat daftar pengguna", 500);
  }
}

// ---------------------------------------------------------------------------
// PUT /api/auth/users/:id — Update akun user (password selalu di-hash)
// ---------------------------------------------------------------------------
export async function handleUpdateUser(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const updates: string[] = [];
  const params: any[] = [];

  if (body.password !== undefined) {
    if (typeof body.password !== "string" || body.password.length === 0) {
      return errorResponse("Password tidak boleh kosong", 400);
    }
    if (body.password.length > MAX_PASSWORD_LEN) {
      return errorResponse("Password terlalu panjang", 400);
    }
    const hashed = await hashPassword(body.password);
    updates.push("password = ?");
    params.push(hashed);
  }

  if (body.is_active !== undefined) {
    updates.push("is_active = ?");
    params.push(body.is_active ? 1 : 0);
  }

  if (body.display_name !== undefined) {
    updates.push("display_name = ?");
    params.push(body.display_name);
  }

  if (body.role !== undefined) {
    const allowedRoles = ["admin", "guru", "kepala_madrasah"];
    if (allowedRoles.includes(body.role)) {
      updates.push("role = ?");
      params.push(body.role);
    } else {
      return errorResponse(
        "Role tidak valid. Pilihan: admin, guru, kepala_madrasah",
        400,
      );
    }
  }

  if (updates.length === 0) {
    return errorResponse("Tidak ada field yang diupdate");
  }

  updates.push("updated_at = datetime('now')");

  try {
    const query = `UPDATE users SET ${updates.join(", ")} WHERE id = ?`;
    params.push(parseInt(userId, 10));

    await env.DB.prepare(query)
      .bind(...params)
      .run();

    // Jika password diubah atau akun dinonaktifkan, cabut semua sesi aktif
    if (body.password !== undefined || body.is_active === false || body.is_active === 0) {
      await ensureAuthSecuritySchema(env);
      await env.DB.prepare(
        "UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL",
      )
        .bind(parseInt(userId, 10))
        .run();
    }

    return jsonResponse({
      success: true,
      message: "Akun berhasil diupdate",
    });
  } catch (err: any) {
    console.error("[auth] Update user error:", err);
    return errorResponse("Gagal mengupdate akun", 500);
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/auth/users/:id — Hapus akun user (admin only)
// ---------------------------------------------------------------------------
export async function handleDeleteUser(
  env: Env,
  userId: string,
): Promise<Response> {
  try {
    await env.DB.prepare("DELETE FROM users WHERE id = ?")
      .bind(parseInt(userId, 10))
      .run();

    return jsonResponse({
      success: true,
      message: "Akun berhasil dihapus",
    });
  } catch (err: any) {
    console.error("[auth] Delete user error:", err);
    return errorResponse("Gagal menghapus akun", 500);
  }
}

// ---------------------------------------------------------------------------
// GET /api/auth/profile — Profil user & GTK (TANPA kolom password)
// ---------------------------------------------------------------------------
export async function handleGetProfile(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);
  const userId = url.searchParams.get("user_id");
  const username = url.searchParams.get("username");
  const gtkId = url.searchParams.get("gtk_id");

  if (!userId && !username && !gtkId) {
    return errorResponse("Parameter user_id, username, atau gtk_id diperlukan", 400);
  }

  try {
    let user: any = null;
    if (userId) {
      user = await env.DB.prepare(
        `SELECT id, username, role, display_name, gtk_id, is_active, created_at
         FROM users WHERE id = ? LIMIT 1`,
      )
        .bind(parseInt(userId, 10))
        .first();
    } else if (username) {
      user = await env.DB.prepare(
        `SELECT id, username, role, display_name, gtk_id, is_active, created_at
         FROM users WHERE username = ? LIMIT 1`,
      )
        .bind(username)
        .first();
    } else if (gtkId) {
      user = await env.DB.prepare(
        `SELECT id, username, role, display_name, gtk_id, is_active, created_at
         FROM users WHERE gtk_id = ? LIMIT 1`,
      )
        .bind(parseInt(gtkId, 10))
        .first();
    }

    let gtk: any = null;
    const targetGtkId = user?.gtk_id || (gtkId ? parseInt(gtkId, 10) : null);
    if (targetGtkId) {
      gtk = await env.DB.prepare(`SELECT * FROM data_gtk WHERE id = ? LIMIT 1`)
        .bind(targetGtkId)
        .first();
    }

    return jsonResponse({
      success: true,
      user: user || null,
      gtk: gtk || null,
    });
  } catch (err: any) {
    console.error("[auth] Get profile error:", err);
    return errorResponse("Gagal memuat profil pengguna", 500);
  }
}
