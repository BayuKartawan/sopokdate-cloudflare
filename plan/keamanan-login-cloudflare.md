# Rencana Teknis: Penguatan Keamanan Login, Autentikasi & Proteksi Cloudflare

## 1. Tujuan & Keputusan Arsitektur

- **Tujuan:**
  1. Menutup celah keamanan kritis pada alur autentikasi saat ini (mock JWT tanpa signature, password plaintext, QR login berisi kredensial plaintext, dan file QR publik).
  2. Menerapkan praktik terbaik keamanan web modern pada [login.vue](file:///d:/0%20BAYU%20DEV/sopokdate_cloudflare/app/pages/login.vue), proxy Nuxt (`server/api/auth-proxy.post.ts`), dan Cloudflare Worker (`cloudflare/src/handlers/auth.ts`).
  3. Memanfaatkan lapisan keamanan bawaan ekosistem **Cloudflare** (Turnstile, WAF Rate Limiting, Security Headers, `CF-Connecting-IP`, dan pembatasan akses Worker).
- **Keputusan Desain:**
  1. **Session & Signature Server-Side** — token/session **hanya** dibuat dan diverifikasi di server (Cloudflare Worker + D1), bukan di client-side.
  2. **Cookie `HttpOnly` sebagai Media Sesi Utama** — menghindari penyimpanan token rahasia di `localStorage` yang rentan dicuri lewat XSS.
  3. **QR Login Berbasis Opaque Token yang Bisa Dicabut (Revocable)** — QR code tidak lagi menyimpan `username` dan `password` plaintext.
  4. **Migrasi Bertahap & Backward-Compatible** — mendukung transisi mulus hash password lama ke format ter-hash saat login berhasil agar tidak memutus akses user yang sudah ada.

---

## 2. Kondisi Saat Ini (Temuan Codebase)

| Area | Lokasi File | Temuan | Tingkat |
| --- | --- | --- | --- |
| Token & Otorisasi | `app/composables/auth/useAuth.ts` (L10–25) | `signMockJWT` membuat JWT tiruan di **client-side** dengan `.mocksignature`. | **Kritis** |
| Verifikasi Token | `server/api/auth-proxy.post.ts` (L273–290) | `validateMockJWT` hanya mengecek `parts.length === 3` dan `exp`, **tidak memverifikasi signature**. Siapa pun dapat memalsukan `role: "admin"`. | **Kritis** |
| Sliding Session | `app/middleware/auth.global.ts` (L23–35) | Client menulis ulang `exp` di `localStorage` secara sepihak tanpa otorisasi server. | **Kritis** |
| Penyimpanan Password | `cloudflare/src/handlers/auth.ts` (L50) | Perbandingan password *plaintext* (`user.password !== password`). | **Kritis** |
| Kebocoran Password di API | `cloudflare/src/handlers/auth.ts` (L177, L309–319) | `handleGetUsers` dan `handleGetProfile` mengembalikan kolom `password` ke frontend. | **Kritis** |
| QR / Barcode Login | `app/pages/login.vue` (L302–347) | `handleScanSuccess` mem-parse `username/email` + `password` plaintext langsung dari isi QR Code. | **Kritis** |
| File QR Publik | `public/qr-admin.png`, `public/qr-guru.png` | Berada di folder `public/`, sehingga dapat diakses bebas melalui URL tanpa autentikasi. | **Kritis** |
| Brute-Force Protection | `cloudflare/src/index.ts` (L111–114) | Endpoint `POST /api/auth/login` terbuka publik tanpa rate limiting, lockout per akun, maupun CAPTCHA/Turnstile. | **Kritis** |
| Penyimpanan Token | `app/composables/auth/useAuth.ts` (L89–125) | Token dan profil sesi disimpan di `localStorage` (rentan terhadap XSS). | **Tinggi** |
| CORS Worker | `cloudflare/src/index.ts` (L98–107) | Menggunakan `origin: "*"` pada semua route API. | **Tinggi** |
| Kebocoran Error DB | `cloudflare/src/handlers/auth.ts` (L84) | Mengembalikan `err.message` database D1 secara langsung ke client. | **Sedang** |
| Validasi Redirect | `app/middleware/auth.global.ts` (L58) | Mengirim `query: { redirect: to.fullPath }` — wajib divalidasi jika nanti dipakai pasca-login (cegah *Open Redirect*). | **Sedang** |
| UX & Input Form | `app/pages/login.vue` (L30–65, L118–125) | Belum ada `maxlength` input, tombol QR belum `disabled` saat `isLoading`, belum ada widget Turnstile. | **Rendah** |

---

## 3. Arsitektur Target

```text
Browser (login.vue + Cloudflare Turnstile Widget)
   │  POST /api/auth-proxy { action: "login", username, password, turnstileToken }
   ▼
Cloudflare Edge (WAF Rate Limiting + Bot Fight + Security Headers + HSTS)
   │
   ▼
Nuxt Server Proxy (server/api/auth-proxy.post.ts)
   │  1. Verifikasi Turnstile token ke challenges.cloudflare.com/turnstile/v0/siteverify
   │  2. Teruskan IP asli (CF-Connecting-IP) & User-Agent
   │  3. Terima session token asli dari Worker
   │  4. Set Cookie: HttpOnly; Secure; SameSite=Lax; Path=/
   ▼
Cloudflare Worker API (Hono + D1)
   │  - Origin terbatas / Service Binding (workers.dev dimatikan di prod)
   │  - Cek rate limit & account lockout (tabel auth_logs / auth_attempts)
   │  - Verifikasi password hash (PBKDF2 + salt unik + constant-time compare)
   │  - Buat opaque session token -> simpan SHA-256 hash ke tabel user_sessions
   │  - Login QR: verifikasi SHA-256 hash token terhadap tabel user_qr_tokens
   └  - Log semua percobaan login ke tabel auth_logs
```

---

## 4. Rencana Implementasi Bertahap

### Fase 1 — Password Hashing, Session Server-Side & Cookie `HttpOnly` (Kritis)

#### 1A. Skema Database D1 (`cloudflare/migrations/`)
- Buat migrasi baru (mis. `20270102_auth_security.sql`):
  - Tabel **`user_sessions`**:
    - `id` (INTEGER PK AUTOINCREMENT)
    - `user_id` (INTEGER NOT NULL, FK → `users(id)` ON DELETE CASCADE)
    - `token_hash` (TEXT NOT NULL UNIQUE — SHA-256 hex dari session token)
    - `expires_at` (TEXT NOT NULL)
    - `last_seen_at` (TEXT)
    - `ip_address` (TEXT)
    - `user_agent` (TEXT)
    - `revoked_at` (TEXT NULL)
    - `created_at` (TEXT DEFAULT `datetime('now')`)
  - Tabel **`user_qr_tokens`**:
    - `id` (INTEGER PK AUTOINCREMENT)
    - `user_id` (INTEGER NOT NULL, FK → `users(id)` ON DELETE CASCADE)
    - `token_hash` (TEXT NOT NULL UNIQUE)
    - `label` (TEXT — mis. `"Kartu ID 2027"`)
    - `is_active` (INTEGER NOT NULL DEFAULT 1)
    - `last_used_at` (TEXT)
    - `revoked_at` (TEXT NULL)
    - `created_at` (TEXT DEFAULT `datetime('now')`)
  - Tabel **`auth_logs`**:
    - `id` (INTEGER PK AUTOINCREMENT)
    - `username` (TEXT)
    - `user_id` (INTEGER NULL)
    - `method` (TEXT NOT NULL — `'password' | 'qr'`)
    - `status` (TEXT NOT NULL — `'success' | 'failed' | 'locked' | 'turnstile_failed'`)
    - `ip_address` (TEXT)
    - `user_agent` (TEXT)
    - `created_at` (TEXT DEFAULT `datetime('now')`)
  - Index pada `user_sessions(token_hash)`, `user_qr_tokens(token_hash)`, dan `auth_logs(username, created_at)`.
- Perbarui `cloudflare/db/schema.sql` agar environment baru langsung memakai skema ini.

#### 1B. Password Hashing (`cloudflare/src/utils/crypto.ts` atau `utils.ts`)
- Implementasi helper berbasis **Web Crypto API** (tanpa dependency eksternal berat):
  - `hashPassword(plain: string): Promise<string>` — PBKDF2-SHA256, salt acak 16 byte, iterasi tinggi (mis. `100_000`), output format `pbkdf2$100000$<salt_b64>$<hash_b64>`.
  - `verifyPassword(plain: string, stored: string): Promise<boolean>` — perbandingan *constant-time*.
  - `hashToken(token: string): Promise<string>` — SHA-256 hex untuk `user_sessions` dan `user_qr_tokens`.
- Strategi migrasi halus:
  - Saat login di `handleAuthLogin`, jika format `user.password` belum diawali `pbkdf2$`, cocokkan sementara lalu **langsung re-hash dan update ke D1** saat login berhasil.
  - Setelah semua akun termigrasi (atau via script migrasi admin), hapus jalur fallback plaintext.
- Hapus kolom `password` dari response `handleGetUsers` dan `handleGetProfile`.
- Pastikan `handleUpdateUser` dan `handleSeedGuru` selalu memanggil `hashPassword()` sebelum menyimpan ke D1.

#### 1C. Session Token Asli & Cookie `HttpOnly`
- Worker (`cloudflare/src/handlers/auth.ts`):
  - Tambah endpoint:
    - `POST /api/auth/login` → verifikasi password, buat session token (`crypto.getRandomValues` 32 byte base64url), simpan `token_hash` ke `user_sessions` dengan masa berlaku wajar (mis. **24 jam** / *idle timeout* 8 jam), kembalikan `{ success, sessionToken, expiresAt, user }`.
    - `POST /api/auth/session` → validasi `token_hash` di `user_sessions` (belum expired & belum revoked), kembalikan user + role terbaru dari DB.
    - `POST /api/auth/logout` → set `revoked_at = datetime('now')` di `user_sessions`.
  - Hapus pesan error DB mentah (`err.message`) dari response; log dengan `console.error`.
  - Batasi panjang input `username` (maks. 128) & `password` (maks. 256).
- Nuxt Proxy (`server/api/auth-proxy.post.ts`):
  - Ganti `validateMockJWT` / `decodeMockJWT` dengan validasi session ke Worker (`/api/auth/session`).
  - Saat login sukses: simpan token di cookie **`HttpOnly`, `Secure` (prod), `SameSite=Lax`, `Path=/`** via `setCookie(event, "sopokdate_session", sessionToken, { ... })`.
  - Saat logout: panggil Worker revoke session + `deleteCookie(event, "sopokdate_session")`.
  - Jangan kembalikan `sessionToken` ke client JS (cukup objek `user` non-sensitif).
- Frontend (`app/composables/auth/useAuth.ts` & `app/middleware/auth.global.ts`):
  - Hapus `signMockJWT`, `user-token`, dan logika rewrite `exp` di client.
  - Simpan metadata tampilan non-sensitif di state Nuxt / `useState` (atau sinkron via `/api/auth-proxy` `action: "get-session"`).
  - Validasi query `?redirect=` pasca-login: hanya izinkan path internal (diawali `/` dan **bukan** `//`).

---

### Fase 2 — Cloudflare Turnstile & Proteksi Brute-Force

#### 2A. Cloudflare Turnstile
- Tambahkan env var:
  - `NUXT_PUBLIC_TURNSTILE_SITE_KEY` (public)
  - `NUXT_TURNSTILE_SECRET_KEY` (server-only di `runtimeConfig`)
- Di `app/pages/login.vue`:
  - Render widget **Cloudflare Turnstile** di dalam `<form id="loginForm">` (support tema light/dark).
  - Kirim `turnstileToken` bersama request login.
  - Reset widget Turnstile setiap kali login gagal atau modal QR ditutup.
  - Disable tombol submit/QR saat `isLoading` (atau saat token Turnstile belum tersedia di mode produksi).
- Di `server/api/auth-proxy.post.ts`:
  - Verifikasi `turnstileToken` ke `https://challenges.cloudflare.com/turnstile/v0/siteverify` dengan `secret`, `response`, dan `remoteip`.
  - Tolak login dengan `403` jika verifikasi gagal dan catat status `turnstile_failed`.

#### 2B. Lockout per Akun & Audit Log di D1
- Di `cloudflare/src/handlers/auth.ts`:
  - Baca header `CF-Connecting-IP` (diteruskan dari proxy) dan `User-Agent`.
  - Sebelum verifikasi password, hitung percobaan gagal di `auth_logs` untuk `username` dalam **15 menit terakhir**.
  - Jika gagal ≥ **5 kali**, kembalikan `429 Too Many Requests` (`status: 'locked'`) dengan pesan ramah (tanpa membocorkan apakah username ada atau tidak).
  - Catat setiap percobaan (`success` / `failed` / `locked`) ke `auth_logs`.

---

### Fase 3 — Migrasi QR / Barcode Login yang Aman

- **Pembersihan segera:**
  - Hapus `public/qr-admin.png` dan `public/qr-guru.png` dari repo/public folder.
  - Ganti password akun yang sebelumnya tertanam di kedua file QR tersebut.
- **Alur QR baru (`user_qr_tokens`):**
  - Admin dapat membuat/mencabut QR Token per user dari halaman manajemen akun (token acak 32 byte, di DB hanya disimpan SHA-256 hash-nya).
  - Format isi QR cukup string token (mis. `sqt_<random_base64url>`), **tanpa** username ataupun password.
  - Di `app/pages/login.vue` (`handleScanSuccess`):
    - Hapus parsing JSON / delimiter `|`, `:`, `;`, `,` untuk `password`.
    - Kirim token QR ke `POST /api/auth-proxy` (`action: "login-qr"`, disertai `turnstileToken` bila diaktifkan).
    - Jika format tidak valid atau token sudah dicabut/nonaktif, tampilkan pesan generik.
  - Tambahkan `:disabled="isLoading"` pada tombol **Scan Barcode / QR**.

---

### Fase 4 — Hardening Konfigurasi Cloudflare & HTTP Headers

1. **CORS Worker (`cloudflare/src/index.ts`):**
   - Ganti `origin: "*"` menjadi daftar domain resmi aplikasi (dibaca dari env var `ALLOWED_ORIGINS`), atau hapus kebutuhan browser-to-worker CORS jika seluruh traffic melewati Nuxt server proxy / Service Binding.
2. **Nonaktifkan `workers.dev` di Production:**
   - Pada `cloudflare/wrangler.toml` / Dashboard Cloudflare, pastikan Worker API hanya diakses melalui custom domain internal atau Service Binding agar tidak melewati WAF Nuxt.
3. **Cloudflare WAF Rate Limiting Rules (Dashboard):**
   - Tambah rule pada `POST /api/auth-proxy` (dan `/api/auth/login` jika masih publik): mis. maks. **10 request / menit per IP**, aksi *Managed Challenge* atau *Block* 10 menit.
4. **Security Headers (via Cloudflare Transform Rules atau `routeRules` di `nuxt.config.ts`):**
   - `Content-Security-Policy` (izinkan `https://challenges.cloudflare.com`, Google Fonts, dan akses kamera/blob untuk `html5-qrcode`).
   - `X-Frame-Options: DENY` (dan `frame-ancestors 'none'` di CSP).
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(self), microphone=(), geolocation=()`
   - Aktifkan **Always Use HTTPS** & **HSTS** di Dashboard Cloudflare SSL/TLS.
5. **Penyempurnaan Kecil di `app/pages/login.vue`:**
   - Tambah `maxlength="128"` pada input `email` dan `maxlength="256"` pada input `password`.
   - Opsional: indikator peringatan **Caps Lock** aktif pada input password.
   - Opsional (lanjutan): pertimbangkan **Passkeys / WebAuthn** khusus akun `admin` dan `kepala_madrasah`.

---

## 5. Yang Perlu Diperhatikan (Risiko & Mitigasi)

| Risiko | Mitigasi |
| --- | --- |
| User lama gagal login setelah aktivasi PBKDF2 | Gunakan transisi re-hash otomatis saat login pertama berhasil; siapkan tombol reset password di admin bila perlu. |
| Token Turnstile gagal di environment lokal (`localhost`) | Gunakan dummy test keys resmi Cloudflare Turnstile (`1x00000000000000000000AA`) untuk dev lokal. |
| Cookie `Secure` tidak terkirim di `http://localhost` | Set `secure: !import.meta.dev` pada opsi `setCookie` di `server/api/auth-proxy.post.ts`. |
| CSP memblokir kamera `html5-qrcode` atau font | Uji halaman `/login` dengan browser DevTools Console terbuka sebelum memindah CSP dari `Report-Only` ke *enforce*. |
| Kartu QR lama langsung tidak berfungsi | Koordinasikan pencetakan ulang kartu QR baru bersamaan dengan rilis Fase 3. |

---

## 6. Checklist Progres & Verifikasi

- [x] **Fase 1 — Password Hashing, Session Server-Side & Cookie `HttpOnly`**
  - [x] Migrasi D1 (`user_sessions`, `user_qr_tokens`, `auth_logs`) + update `cloudflare/db/schema.sql`.
  - [x] Implementasi `hashPassword`, `verifyPassword`, `hashToken` berbasis Web Crypto API di Worker (`cloudflare/src/crypto.ts`).
  - [x] Re-hash otomatis password lama saat login + hapus field `password` dari response `get-users` & `get-profile`.
  - [x] Endpoint `/api/auth/login`, `/api/auth/session`, `/api/auth/logout` berbasis `user_sessions`.
  - [x] Cookie `HttpOnly` & HS256 JWT (`server/utils/auth-session.ts`) di `server/api/auth-proxy.post.ts` & seluruh route proxy `server/api/*`, hapus `signMockJWT` / `validateMockJWT`.
  - [x] Hapus rewrite `exp` di `app/middleware/auth.global.ts` & validasi query `?redirect=` (`isSafeInternalRedirect`).
- [x] **Fase 2 — Cloudflare Turnstile & Proteksi Brute-Force**
  - [x] Tambahkan widget Turnstile di `app/pages/login.vue` + verifikasi server-side di `auth-proxy.post.ts` (aktif otomatis saat env var diset).
  - [x] Rate limit / lockout per `username` di D1 (`≥ 5` gagal / 15 menit → `429`) + pencatatan `auth_logs` dengan `CF-Connecting-IP`.
- [x] **Fase 3 — Migrasi QR / Barcode Login**
  - [x] Hapus `public/qr-admin.png` dan `public/qr-guru.png` (⚠️ rotasi password akun terkait secara manual bila pernah ter-deploy).
  - [x] Endpoint generate/revoke QR token untuk admin (`/api/auth/qr-tokens`) + endpoint `login-qr` di Worker & proxy.
  - [x] Update `handleScanSuccess` di `app/pages/login.vue` agar hanya mengirim opaque token (`sqt_...`).
- [x] **Fase 4 — Hardening Cloudflare & Headers**
  - [x] Perketat CORS di `cloudflare/src/index.ts` via `ALLOWED_ORIGINS` (⚠️ matikan `workers.dev` di Dashboard Cloudflare saat production).
  - [ ] Pasang WAF Rate Limiting rule di Dashboard Cloudflare (manual — 1 rule, window 10 detik, berbasis Client IP).
  - [x] Terapkan security headers di `nuxt.config.ts` `routeRules` (CSP, HSTS, X-Frame-Options, Permissions-Policy, Referrer-Policy).
  - [x] Tambah `maxlength`, `:disabled="isLoading"` pada tombol QR, indikator Caps Lock, dan reset Turnstile di `app/pages/login.vue`.

### Uji Verifikasi Akhir
- [x] `pnpm --dir cloudflare exec tsc --noEmit` lulus (exit code `0`).
- [x] `pnpm exec nuxt build` lulus setelah update terakhir (exit code `0`).
- [x] Request ke `auth-proxy` dengan token palsu / `.mocksignature` ditolak (`401`).
- [ ] Respons `get-users` dan `get-profile` tidak lagi mengandung field `password`.
- [x] Tidak ada token sesi yang tersimpan di `localStorage` (hanya cookie `HttpOnly`).
- [x] 5 kali percobaan login gagal berturut-turut memicu status `429` / terkunci sementara dan tercatat di `auth_logs`.
- [x] Login tanpa token Turnstile valid ditolak (`403`) saat Turnstile aktif.
- [x] QR Code lama (format `username|password`) ditolak, sedangkan QR token baru berhasil login dan gagal segera setelah di-revoke.
- [x] `https://<domain>/qr-admin.png` dan `/qr-guru.png` mengembalikan `404`.
