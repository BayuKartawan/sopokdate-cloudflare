// utils/api.ts
import { clearTableSessionCache } from "~/composables/data/useTableData";

export interface JWTPayload {
  exp?: number;
  [key: string]: any;
}

/**
 * Fungsi untuk mendapatkan JWT token dari localStorage
 * @returns {string|null}
 */
const getAuthToken = (): string | null => {
  return localStorage.getItem("user-token");
};

/**
 * Fungsi untuk decode JWT token
 * @param {string} token
 * @returns {JWTPayload|null}
 */
const decodeJWT = (token: string): JWTPayload | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as JWTPayload;

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }

    return payload;
  } catch {
    return null;
  }
};

/**
 * Fungsi untuk handle auto-logout jika token expired
 */
const handleUnauthorized = (): void => {
  const sessionKeys = [
    "user-token",
    "user-data",
    "user-role",
    "user-displayName",
    "sessionExpiry",
  ];
  sessionKeys.forEach((k) => localStorage.removeItem(k));
  window.location.href = "/login";
};

/**
 * Fungsi fetch untuk API utama melalui proxy lokal Nuxt
 */
export const fetchFromApi = async (
  table?: string,
  force: boolean = false,
  signal: AbortSignal | null = null,
  queryParams: Record<string, any> = {},
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  // Validate token di client-side
  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  let url = table
    ? `/api/data-proxy?type=utama&table=${encodeURIComponent(table)}`
    : `/api/data-proxy?type=utama`;

  if (force) {
    url += "&nocache=true";
  }

  for (const [key, val] of Object.entries(queryParams)) {
    if (val !== undefined && val !== null) {
      url += `&${encodeURIComponent(key)}=${encodeURIComponent(val)}`;
    }
  }

  // Fetch ke proxy lokal Nuxt dengan menyertakan token JWT
  const response = await fetch(url, {
    method: "GET",
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(force ? { "Cache-Control": "no-cache" } : {}),
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch data ${table ? "for table " + table : ""} from backend proxy`,
    );
  }

  return response.json();
};

/**
 * Fungsi fetch untuk API surat melalui proxy lokal Nuxt
 */
export const fetchFromSuratApi = async (
  force: boolean = false,
  signal: AbortSignal | null = null,
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  // Validate token di client-side
  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = `/api/data-proxy?type=surat${force ? `&nocache=true&_t=${Date.now()}` : ""}`;

  // Fetch ke proxy lokal Nuxt dengan menyertakan token JWT
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      "Cache-Control": "no-cache",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch surat data from backend proxy");
  }

  return response.json();
};

/**
 * Fungsi fetch untuk mengambil SEMUA template surat (aktif & nonaktif) melalui proxy lokal Nuxt
 */
export const fetchFromSuratApiAll = async (
  force: boolean = false,
  signal: AbortSignal | null = null,
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  // Validate token di client-side
  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = `/api/data-proxy?type=surat&all=true${force ? `&nocache=true&_t=${Date.now()}` : ""}`;

  // Fetch ke proxy lokal Nuxt dengan menyertakan token JWT
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      "Cache-Control": "no-cache",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch all surat data from backend proxy");
  }

  return response.json();
};

/**
 * Fungsi untuk menambahkan template surat baru beserta placeholders nya
 */
export const postSuratTemplate = async (data: any): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: "surat",
      ...data
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || "Failed to add template surat");
  }

  clearTableSessionCache("surat");
  return response.json();
};

/**
 * Fungsi untuk memperbarui template surat beserta placeholders nya
 */
export const putSuratTemplate = async (
  suratType: string,
  data: any,
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: "surat",
      surat_type: suratType,
      ...data
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.statusMessage || errData.error || "Failed to update template surat");
  }

  clearTableSessionCache("surat");
  return response.json();
};

/**
 * Fungsi untuk menghapus template surat beserta placeholders nya
 */
export const deleteSuratTemplate = async (suratType: string): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: "surat",
      surat_type: suratType
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.statusMessage || errData.error || "Failed to delete template surat");
  }

  clearTableSessionCache("surat");
  return response.json();
};


/**
 * Fungsi untuk login (deprecated, handled locally now)
 */
export const loginApi = async (
  email?: string,
  password?: string,
): Promise<never> => {
  throw new Error(
    "loginApi is deprecated. Authentication is now handled locally.",
  );
};

/**
 * Helper untuk fetch dengan authentication (generic)
 * @param {string} url - Full URL untuk fetch
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {},
): Promise<Response> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  // Validate token
  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 401
  if (response.status === 401) {
    handleUnauthorized();
    throw new Error("Session expired. Please login again.");
  }

  return response;
};

/**
 * Fungsi untuk mengirim data ke API utama melalui proxy lokal Nuxt (POST)
 */
export const postToApi = async (table: string, data: any): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  // Validate token di client-side
  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: "utama",
      table,
      data,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to send data to table ${table}`);
  }

  clearTableSessionCache(table);

  return response.json();
};

/**
 * Fungsi untuk mengupdate data di API utama melalui proxy lokal Nuxt (PUT)
 */
export const putToApi = async (
  table: string,
  id: string | number,
  data: any,
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ table, id, data }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      errData.statusMessage || `Failed to update data in table ${table}`,
    );
  }

  clearTableSessionCache(table);

  return response.json();
};

/**
 * Fungsi untuk menghapus data di API utama melalui proxy lokal Nuxt (DELETE)
 */
export const deleteFromApi = async (
  table: string,
  id: string | number,
): Promise<any> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const url = "/api/data-proxy";

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ table, id }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      errData.statusMessage || `Failed to delete data from table ${table}`,
    );
  }

  clearTableSessionCache(table);

  return response.json();
};

/**
 * Upload file berkas surat (gambar atau PDF) ke storage R2 / disk lokal
 */
export const uploadPersuratanFile = async (
  file: File,
  kategori: "masuk" | "keluar" | "soal" | "kisi" | "template-surat" = "masuk",
): Promise<{ file_url: string; file_name: string; r2_key: string; mime_type?: string; file_size?: number }> => {
  const token = getAuthToken();

  if (!token) {
    handleUnauthorized();
    throw new Error("No authentication token found");
  }

  const payload = decodeJWT(token);
  if (!payload) {
    handleUnauthorized();
    throw new Error("Token expired or invalid");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("kategori", kategori);

  const response = await fetch("/api/persuratan/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.statusMessage || errData.message || "Gagal mengunggah file");
  }

  return response.json();
};

