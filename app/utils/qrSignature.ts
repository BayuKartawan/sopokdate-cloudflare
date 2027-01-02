// app/utils/qrSignature.ts
import QRCode from "qrcode";

/**
 * PNG transparan 1x1 px (digunakan saat user tidak mencentang TTD Elektronik,
 * sehingga area tanda tangan di file DOCX tetap bersih untuk TTD basah).
 */
export const TRANSPARENT_1X1_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export const TRANSPARENT_1X1_PNG_DATA_URL = `data:image/png;base64,${TRANSPARENT_1X1_PNG_BASE64}`;

/**
 * Ukuran default QR code di dalam dokumen DOCX (dalam pixel Word ~96 DPI).
 * 76px ≈ 2.0 cm × 2.0 cm.
 */
export const QR_DOCX_SIZE_PX = 76;

/**
 * Resolusi PNG sumber agar tajam saat dicetak (±760 DPI pada ukuran 2×2 cm).
 */
export const QR_PNG_RESOLUTION_PX = 600;

/**
 * Membuat kode verifikasi unik pendek yang mudah dibaca, misalnya: VRF-7K3M9Q2X
 */
export function generateVerificationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Tanpa 0/O/1/I agar tidak membingungkan
  const length = 8;
  const randomBytes = new Uint8Array(length);

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < length; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[randomBytes[i]! % chars.length];
  }
  return `VRF-${code}`;
}

/**
 * Mencari nomor surat secara otomatis dari formData (jika ada field yang cocok).
 */
function extractNomorSurat(formData: Record<string, any>): string {
  for (const [key, value] of Object.entries(formData)) {
    const k = key.toLowerCase();
    if (
      (k.includes("no_surat") ||
        k.includes("nomor_surat") ||
        k.includes("nosurat") ||
        k === "nomor" ||
        k === "no") &&
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
    ) {
      return String(value).trim();
    }
  }
  return "";
}

export interface QrSignaturePayloadOptions {
  jenisSurat?: string;
  nomorSurat?: string;
  verificationCode?: string;
  formData?: Record<string, any>;
  /**
   * Opsional untuk upgrade masa depan ketika sudah memiliki domain resmi:
   * jika diisi, payload QR berubah menjadi URL verifikasi.
   */
  verificationBaseUrl?: string;
}

/**
 * Menyusun isi teks QR Code TTD Elektronik yang ringkas agar matriks QR
 * tetap renggang, tajam, dan mudah discan meski dicetak kecil (±2×2 cm).
 */
export function buildQrSignaturePayload(options: QrSignaturePayloadOptions): string {
  const code = options.verificationCode || generateVerificationCode();

  // Siap upgrade ke URL verifikasi saat domain resmi tersedia
  if (options.verificationBaseUrl) {
    const base = options.verificationBaseUrl.replace(/\/+$/, "");
    return `${base}/${encodeURIComponent(code)}`;
  }

  const nomor =
    options.nomorSurat?.trim() ||
    (options.formData ? extractNomorSurat(options.formData) : "");

  const lines: string[] = ["TTE Kep. Madrasah"];
  if (nomor) {
    lines.push(`No: ${nomor}`);
  } else if (options.jenisSurat?.trim()) {
    // Fallback singkat jika surat tidak memiliki field nomor surat
    const shortJenis = options.jenisSurat.trim().slice(0, 32);
    lines.push(shortJenis);
  }
  lines.push(`Kode: ${code}`);

  return lines.join("\n");
}

/**
 * Mengubah base64 PNG menjadi Uint8Array / ArrayBuffer yang dibutuhkan docxtemplater-image-module-free.
 */
export function base64ToUint8Array(base64: string): Uint8Array {
  const cleanBase64 = base64.replace(/^data:image\/\w+;base64,/, "");
  const binary = atob(cleanBase64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generate gambar QR Code PNG resolusi tinggi (600×600 px) sebagai Data URL string.
 * Disimpan sebagai string (bukan ArrayBuffer) karena docxtemplater-image-module-free
 * memperlakukan tagValue bertipe object sebagai { rId, sizePixel }.
 */
export async function generateQrPngDataUrl(content: string): Promise<string> {
  return await QRCode.toDataURL(content, {
    type: "image/png",
    width: QR_PNG_RESOLUTION_PX,
    margin: 1,
    errorCorrectionLevel: "M",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}

/**
 * Mengubah base64 / data URL PNG menjadi ArrayBuffer.
 */
export function base64ToArrayBuffer(base64OrDataUrl: string): ArrayBuffer {
  const bytes = base64ToUint8Array(base64OrDataUrl);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

/**
 * Generate gambar QR Code PNG resolusi tinggi (600×600 px) sebagai ArrayBuffer.
 */
export async function generateQrPngBuffer(content: string): Promise<ArrayBuffer> {
  const dataUrl = await generateQrPngDataUrl(content);
  return base64ToArrayBuffer(dataUrl);
}

/**
 * Menghasilkan PNG transparan 1×1 px sebagai ArrayBuffer (untuk tag {%qr} yang tidak dicentang).
 */
export function getTransparentPngBuffer(): ArrayBuffer {
  const bytes = base64ToUint8Array(TRANSPARENT_1X1_PNG_BASE64);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
