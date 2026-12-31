// server/api/data-proxy.get.ts
// Proxy ke Cloudflare Worker D1

import { apiCache, CACHE_EXPIRATION_MS } from "../utils/cache";

/**
 * Memvalidasi token JWT tiruan di sisi server
 * @param token Token JWT yang akan divalidasi
 * @returns boolean true jika valid
 */
function validateMockJWT(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    // Decode payload bagian kedua dari base64
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payloadRaw = Buffer.from(base64, "base64").toString("utf-8");
    const payload = JSON.parse(payloadRaw);

    // Periksa apakah token kedaluwarsa
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch (e) {
    console.error("Gagal validasi mock JWT di server:", e);
    return false;
  }
}

/**
 * Decode token JWT tiruan untuk mendapatkan payload (role, gtk_id, dll)
 */
function decodeMockJWT(token: string): any {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payloadRaw = Buffer.from(base64, "base64").toString("utf-8");
    return JSON.parse(payloadRaw);
  } catch {
    return null;
  }
}

export default defineEventHandler(async (event) => {
  // 1. Validasi Token Authorization
  const authHeader = getHeader(event, "authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized: Token tidak ditemukan atau format salah",
    });
  }

  const token = authHeader.substring(7);
  if (!validateMockJWT(token)) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized: Sesi tidak valid atau telah kedaluwarsa",
    });
  }

  // 2. Ambil Query Parameter
  const query = getQuery(event);
  const type = query.type as string;
  const table = query.table as string;

  const config = useRuntimeConfig();
  const workerUrl = config.apiWorkerUrl as string;

  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Server Error: Konfigurasi API Worker tidak ditemukan di server",
    });
  }

  // Bersihkan trailing slash pada URL Worker agar tidak menghasilkan double slash
  const cleanWorkerUrl = workerUrl.endsWith("/")
    ? workerUrl.slice(0, -1)
    : workerUrl;

  // Bangun URL ke Cloudflare Worker
  let url = "";

  if (type === "utama") {
    // Endpoint data utama → Worker /api/data
    const searchParams = new URLSearchParams();
    if (table) {
      searchParams.append("table", table);
    }
    if (query.filter_col) {
      searchParams.append("filter_col", query.filter_col as string);
    }
    if (query.filter_val) {
      searchParams.append("filter_val", query.filter_val as string);
    }
    if (query.tahun_pelajaran) {
      searchParams.append("tahun_pelajaran", query.tahun_pelajaran as string);
    }
    if (query.semester) {
      searchParams.append("semester", query.semester as string);
    }
    if (query.fields) {
      searchParams.append("fields", query.fields as string);
    }
    if (query.status) {
      searchParams.append("status", query.status as string);
    }

    // Jika role guru dan tabel Akun (akun_gtk), filter hanya akun miliknya
    // Untuk data_gtk: jika fields === "light" (data referensi GTK untuk jadwal, ujian, absensi), jangan filter agar semua guru terbaca
    const jwtPayload = decodeMockJWT(token);
    if (jwtPayload && jwtPayload.role === "guru" && jwtPayload.gtk_id) {
      const lowerTable = (table || "").toLowerCase();
      const isAkun =
        lowerTable.startsWith("akun") ||
        lowerTable.includes("akungtk") ||
        lowerTable.includes("akun_gtk");
      const isDataGtk = lowerTable === "datagtk" || lowerTable === "data_gtk";
      const isSoalKisi = lowerTable.includes("soal_kisi_pengiriman") || lowerTable.includes("soalkisipengiriman");

      if (isAkun) {
        searchParams.append("gtk_id", String(jwtPayload.gtk_id));
      } else if (isDataGtk && query.fields !== "light" && query.all !== "true") {
        searchParams.append("gtk_id", String(jwtPayload.gtk_id));
      } else if (isSoalKisi && query.all !== "true") {
        searchParams.append("gtk_id", String(jwtPayload.gtk_id));
      }
    }

    const qs = searchParams.toString();
    url = `${cleanWorkerUrl}/api/data${qs ? "?" + qs : ""}`;
  } else if (type === "surat") {
    // Endpoint surat → Worker /api/surat atau /api/surat/all
    const isAll = query.all === "true";
    url = isAll ? `${cleanWorkerUrl}/api/surat/all` : `${cleanWorkerUrl}/api/surat`;
  } else {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Parameter type tidak valid",
    });
  }

  if (!workerUrl) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Server Error: Konfigurasi API Worker tidak ditemukan di server",
    });
  }

  // Cek apakah request meminta bypass cache (force refresh)
  const cacheControlHeader = (getHeader(event, "cache-control") || "").toLowerCase();
  const isSuratRequest = type === "surat";
  const nocache =
    isSuratRequest ||
    query.nocache === "true" ||
    cacheControlHeader.includes("no-cache") ||
    cacheControlHeader.includes("no-store");

  // Konfigurasi surat selalu diambil fresh agar perubahan di menu Kelola Template langsung tampil di Generator Surat
  if (isSuratRequest) {
    setHeader(event, "Cache-Control", "no-store, no-cache, must-revalidate");
    setHeader(event, "Pragma", "no-cache");
  }

  // Cek cache server jika diaktifkan di konfigurasi dan tidak di-bypass
  if (config.enableServerCache && !nocache) {
    const cached = apiCache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRATION_MS) {
      return cached.data;
    }
  }

  try {
    // 3. Lakukan request server-to-server ke Cloudflare Worker
    const response = await $fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiWorkerToken}`,
      },
    });

    // Simpan hasil fetch ke cache server jika diaktifkan (kecuali surat)
    if (config.enableServerCache && !isSuratRequest) {
      apiCache.set(url, {
        data: response,
        timestamp: Date.now(),
      });
    }

    return response;
  } catch (error: any) {
    console.error(`Gagal proxy ke Cloudflare Worker (${url}):`, error);
    throw createError({
      statusCode: 502,
      statusMessage: `Bad Gateway: Gagal mengambil data dari Cloudflare Worker: ${error.message}`,
    });
  }
});
