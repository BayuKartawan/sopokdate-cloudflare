// cloudflare/src/crypto.ts
// Helper kriptografi berbasis Web Crypto API untuk Cloudflare Workers

const PBKDF2_PREFIX = "pbkdf2";
const PBKDF2_ITERATIONS = 100_000;
const SALT_LENGTH = 16;
const KEY_LENGTH = 32;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toBase64Url(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function isPasswordHashed(stored?: string | null): boolean {
  return typeof stored === "string" && stored.startsWith(`${PBKDF2_PREFIX}$`);
}

/**
 * Hash password menggunakan PBKDF2-SHA256 dengan salt acak unik per user.
 * Format: pbkdf2$<iterations>$<salt_b64>$<hash_b64>
 */
export async function hashPassword(
  plain: string,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(plain),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations,
    },
    keyMaterial,
    KEY_LENGTH * 8,
  );
  const hashBytes = new Uint8Array(bits);
  return `${PBKDF2_PREFIX}$${iterations}$${toBase64(salt)}$${toBase64(hashBytes)}`;
}

/**
 * Verifikasi password dengan perbandingan constant-time.
 * Jika stored masih plaintext (belum ter-hash), kembalikan needsRehash = true bila cocok.
 */
export async function verifyPassword(
  plain: string,
  stored: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!stored) return { valid: false, needsRehash: false };

  if (!isPasswordHashed(stored)) {
    const enc = new TextEncoder();
    const valid = constantTimeEqual(enc.encode(plain), enc.encode(stored));
    return { valid, needsRehash: valid };
  }

  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== PBKDF2_PREFIX) {
    return { valid: false, needsRehash: false };
  }

  const iterations = parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations < 10_000) {
    return { valid: false, needsRehash: false };
  }

  try {
    const salt = fromBase64(parts[2]);
    const expectedHash = fromBase64(parts[3]);
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(plain),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt,
        iterations,
      },
      keyMaterial,
      expectedHash.length * 8,
    );
    const derived = new Uint8Array(bits);
    const valid = constantTimeEqual(derived, expectedHash);
    return { valid, needsRehash: false };
  } catch {
    return { valid: false, needsRehash: false };
  }
}

/**
 * Hash token acak (session token / QR token) menggunakan SHA-256 hex.
 */
export async function hashToken(token: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(token));
  return toHex(new Uint8Array(digest));
}

/**
 * Membuat opaque token acak 32 byte dalam format base64url.
 */
export function generateOpaqueToken(prefix: string = ""): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return `${prefix}${toBase64Url(bytes)}`;
}
