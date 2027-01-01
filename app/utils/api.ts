// utils/api.ts
import { clearTableSessionCache } from "~/composables/data/useTableData";

export interface JWTPayload {
  exp?: number;
  [key: string]: any;
}

/**
 * Fungsi untuk handle auto-logout jika server mengembalikan 401
 */
const handleUnauthorized = (): void => {
  const sessionKeys = [
    "user-token",
    "user-data",
    "user-role",
    "user-displayName",
    "user-gtk-id",
    "user-id",
    "sessionExpiry",
    "user-menu-akses",
  ];
  sessionKeys.forEach((k) => localStorage.removeItem(k));
  window.location.href = "/login";
};

const ensureResponseOk = async (
  response: Response,
  fallbackMessage: string,
): Promise<Response> => {
  if (response.status === 401) {
    handleUnauthorized();
    throw new Error("Session expired. Please login again.");
  }
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.statusMessage || errData.error || fallbackMessage);
  }
  return response;
};

/**
 * Fungsi fetch untuk API utama melalui proxy lokal Nuxt (cookie HttpOnly otomatis terkirim)
 */
export const fetchFromApi = async (
  table?: string,
  force: boolean = false,
  signal: AbortSignal | null = null,
  queryParams: Record<string, any> = {},
): Promise<any> => {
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

  const response = await fetch(url, {
    method: "GET",
    credentials: "same-origin",
    signal,
    headers: force ? { "Cache-Control": "no-cache" } : undefined,
  });

  await ensureResponseOk(
    response,
    `Failed to fetch data ${table ? "for table " + table : ""} from backend proxy`,
  );
  return response.json();
};

/**
 * Fungsi fetch untuk API surat melalui proxy lokal Nuxt
 */
export const fetchFromSuratApi = async (
  force: boolean = false,
  signal: AbortSignal | null = null,
): Promise<any> => {
  const url = `/api/data-proxy?type=surat${force ? `&nocache=true&_t=${Date.now()}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
    headers: {
      "Cache-Control": "no-cache",
    },
  });

  await ensureResponseOk(response, "Failed to fetch surat data from backend proxy");
  return response.json();
};

/**
 * Fungsi fetch untuk mengambil SEMUA template surat (aktif & nonaktif) melalui proxy lokal Nuxt
 */
export const fetchFromSuratApiAll = async (
  force: boolean = false,
  signal: AbortSignal | null = null,
): Promise<any> => {
  const url = `/api/data-proxy?type=surat&all=true${force ? `&nocache=true&_t=${Date.now()}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
    headers: {
      "Cache-Control": "no-cache",
    },
  });

  await ensureResponseOk(response, "Failed to fetch all surat data from backend proxy");
  return response.json();
};

/**
 * Fungsi untuk menambahkan template surat baru beserta placeholders nya
 */
export const postSuratTemplate = async (data: any): Promise<any> => {
  const response = await fetch("/api/data-proxy", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "surat",
      ...data,
    }),
  });

  await ensureResponseOk(response, "Failed to add template surat");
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
  const response = await fetch("/api/data-proxy", {
    method: "PUT",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "surat",
      surat_type: suratType,
      ...data,
    }),
  });

  await ensureResponseOk(response, "Failed to update template surat");
  clearTableSessionCache("surat");
  return response.json();
};

/**
 * Fungsi untuk menghapus template surat beserta placeholders nya
 */
export const deleteSuratTemplate = async (suratType: string): Promise<any> => {
  const response = await fetch("/api/data-proxy", {
    method: "DELETE",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "surat",
      surat_type: suratType,
    }),
  });

  await ensureResponseOk(response, "Failed to delete template surat");
  clearTableSessionCache("surat");
  return response.json();
};

/**
 * Fungsi untuk login (deprecated, handled via useAuth)
 */
export const loginApi = async (
  _email?: string,
  _password?: string,
): Promise<never> => {
  throw new Error(
    "loginApi is deprecated. Authentication is handled via useAuth composable.",
  );
};

/**
 * Helper untuk fetch dengan authentication (generic via HttpOnly cookie)
 */
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {},
): Promise<Response> => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    credentials: "same-origin",
    headers,
  });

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
  const response = await fetch("/api/data-proxy", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "utama",
      table,
      data,
    }),
  });

  await ensureResponseOk(response, `Failed to send data to table ${table}`);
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
  const response = await fetch("/api/data-proxy", {
    method: "PUT",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ table, id, data }),
  });

  await ensureResponseOk(response, `Failed to update data in table ${table}`);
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
  const response = await fetch("/api/data-proxy", {
    method: "DELETE",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ table, id }),
  });

  await ensureResponseOk(response, `Failed to delete data from table ${table}`);
  clearTableSessionCache(table);
  return response.json();
};

/**
 * Upload file berkas surat (gambar atau PDF) ke storage R2 / disk lokal
 */
export const uploadPersuratanFile = async (
  file: File,
  kategori: "masuk" | "keluar" | "soal" | "kisi" | "template-surat" = "masuk",
): Promise<{
  file_url: string;
  file_name: string;
  r2_key: string;
  mime_type?: string;
  file_size?: number;
}> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kategori", kategori);

  const response = await fetch("/api/persuratan/upload", {
    method: "POST",
    credentials: "same-origin",
    body: formData,
  });

  await ensureResponseOk(response, "Gagal mengunggah file");
  return response.json();
};
