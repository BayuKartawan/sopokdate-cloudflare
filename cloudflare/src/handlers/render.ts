import puppeteer from "@cloudflare/puppeteer";
import type { Context } from "hono";
import type { Env } from "../types";
import { jsonResponse, errorResponse } from "../utils";

export const handleScreenshotHtml = async (c: Context<{ Bindings: Env }>) => {
  const env = c.env;

  if (!env.MYBROWSER) {
    return errorResponse("Cloudflare Browser Rendering (MYBROWSER) belum terhubung", 500);
  }

  try {
    const body = await c.req.json();
    const { html, width = 800, quality = 90 } = body;

    if (!html || typeof html !== "string") {
      return errorResponse("Parameter 'html' harus berupa string HTML yang valid", 400);
    }

    // 1. Coba Cloudflare Browser Quick Actions API jika tersedia
    if (typeof (env.MYBROWSER as any).quickAction === "function") {
      try {
        return await (env.MYBROWSER as any).quickAction("screenshot", {
          viewport: {
            width: Number(width) || 850,
            height: 1000,
          },
          screenshotOptions: {
            type: "jpeg",
            quality: Math.min(100, Math.max(10, Number(quality) || 92)),
          },
          html,
        });
      } catch (qaErr) {
        console.warn("quickAction gagal, mencoba Puppeteer launch:", qaErr);
      }
    }

    // 2. Puppeteer launch fallback
    const browser = await puppeteer.launch(env.MYBROWSER);
    const page = await browser.newPage();

    await page.setViewport({
      width: Number(width) || 850,
      height: 1000,
      deviceScaleFactor: 2,
    });

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    const screenshot = (await page.screenshot({
      type: "jpeg",
      quality: Math.min(100, Math.max(10, Number(quality) || 92)),
      fullPage: true,
    })) as Uint8Array;

    await browser.close();

    return new Response(screenshot, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error: any) {
    console.error("Gagal generate screenshot via Cloudflare Browser Rendering:", error);
    return errorResponse(`Gagal generate screenshot: ${error.message || "Unknown error"}`, 500);
  }
};

/**
 * Generate PDF dari template cetak jadwal ujian via Cloudflare Compute Browser Run
 * Konsep: Hanya Admin yang dapat generate, tersimpan otomatis di Cloudflare R2
 */
export const handleGenerateJadwalUjianPdf = async (c: Context<{ Bindings: Env }>) => {
  const env = c.env;

  // 1. Role validation: Hanya role 'admin' yang berhak men-generate PDF
  const role = c.req.header("X-User-Role");
  if (role !== "admin") {
    return errorResponse("Akses ditolak: Hanya admin yang memiliki izin untuk generate PDF jadwal ujian", 403);
  }

  if (!env.MYBROWSER) {
    return errorResponse(
      "Cloudflare Browser Rendering (MYBROWSER) tidak aktif di mode lokal offline. Untuk menjalankan fitur ini saat development, jalankan 'pnpm dev:remote' (atau 'npx wrangler dev --remote') karena headless Chromium Cloudflare berjalan di cloud, bukan di emulator lokal.",
      500
    );
  }

  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung di runtime worker", 500);
  }

  try {
    const body = await c.req.json();
    const { eventId, printMode = "master", subId = "all", html, landscape = false, fileName } = body;

    if (!eventId) {
      return errorResponse("Parameter 'eventId' wajib disertakan", 400);
    }

    if (!html || typeof html !== "string") {
      return errorResponse("Parameter 'html' harus berupa string template HTML yang valid", 400);
    }

    // 2. Launch Puppeteer via Cloudflare Browser Rendering (Compute Browser Run)
    const browser = await puppeteer.launch(env.MYBROWSER);
    const page = await browser.newPage();

    await page.setViewport({
      width: landscape ? 1122 : 794,
      height: landscape ? 794 : 1122,
      deviceScaleFactor: 2,
    });

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    const pdfBuffer = (await page.pdf({
      format: "A4",
      landscape: Boolean(landscape),
      printBackground: true,
      margin: {
        top: "10mm",
        bottom: "10mm",
        left: "10mm",
        right: "10mm",
      },
    })) as Uint8Array;

    await browser.close();

    // 3. Simpan PDF ke Cloudflare R2
    const safeSub = subId && subId !== "all" ? `_${subId}` : "";
    const r2Key = `jadwal-ujian/event_${eventId}/${printMode}${safeSub}.pdf`;
    const actualFileName = fileName || `Jadwal_Ujian_${printMode}.pdf`;
    const fileSize = pdfBuffer.byteLength || (pdfBuffer as any).length || 0;
    const generatedBy = c.req.header("X-User-Name") || "Admin";

    await env.R2.put(r2Key, pdfBuffer, {
      httpMetadata: {
        contentType: "application/pdf",
      },
      customMetadata: {
        eventId: String(eventId),
        printMode: String(printMode),
        subId: String(subId || "all"),
        fileName: actualFileName,
        generatedBy,
        updatedAt: new Date().toISOString(),
      },
    });

    // 4. Catat/Update Metadata di D1 Database
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS jadwal_ujian_pdf (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL,
        print_mode TEXT NOT NULL,
        sub_id TEXT DEFAULT 'all',
        r2_key TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER DEFAULT 0,
        generated_by TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        UNIQUE(event_id, print_mode, sub_id)
      );
    `).run();

    await env.DB.prepare(`
      INSERT INTO jadwal_ujian_pdf (event_id, print_mode, sub_id, r2_key, file_name, file_size, generated_by, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, datetime('now'))
      ON CONFLICT(event_id, print_mode, sub_id) DO UPDATE SET
        r2_key = excluded.r2_key,
        file_name = excluded.file_name,
        file_size = excluded.file_size,
        generated_by = excluded.generated_by,
        updated_at = datetime('now');
    `).bind(
      Number(eventId),
      String(printMode),
      String(subId || "all"),
      r2Key,
      actualFileName,
      fileSize,
      generatedBy,
    ).run();

    return jsonResponse({
      success: true,
      message: "PDF jadwal ujian berhasil digenerate via Cloudflare Browser Run dan tersimpan di R2",
      data: {
        eventId,
        printMode,
        subId,
        r2_key: r2Key,
        file_name: actualFileName,
        file_size: fileSize,
        updated_at: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Gagal generate PDF via Cloudflare Browser Rendering:", error);
    return errorResponse(`Gagal generate PDF: ${error.message || "Unknown error"}`, 500);
  }
};

/**
 * Upload & simpan PDF hasil render client-side ke Cloudflare R2 & D1
 * (Hemat 100% kuota Cloudflare Browser Rendering & support penuh di wrangler dev lokal!)
 */
export const handleUploadJadwalUjianPdf = async (c: Context<{ Bindings: Env }>) => {
  const env = c.env;

  const role = c.req.header("X-User-Role");
  if (role !== "admin") {
    return errorResponse("Akses ditolak: Hanya admin yang memiliki izin untuk menyimpan PDF jadwal ujian", 403);
  }

  if (!env.R2) {
    return errorResponse("Cloudflare R2 Storage belum terhubung di runtime worker", 500);
  }

  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File | null;
    const eventId = formData.get("eventId");
    const printMode = formData.get("printMode") || "master";
    const subId = formData.get("subId") || "all";
    const fileName = formData.get("fileName") || `Jadwal_Ujian_${printMode}_${subId}.pdf`;

    if (!file || !eventId) {
      return errorResponse("File PDF dan eventId wajib disertakan", 400);
    }

    const safeSub = subId && subId !== "all" ? `_${subId}` : "";
    const storageKey = `jadwal-ujian/event_${eventId}/${printMode}${safeSub}.pdf`;
    const arrayBuffer = await file.arrayBuffer();

    await env.R2.put(storageKey, arrayBuffer, {
      httpMetadata: {
        contentType: "application/pdf",
      },
      customMetadata: {
        eventId: String(eventId),
        printMode: String(printMode),
        subId: String(subId),
        fileName: String(fileName),
        generatedAt: new Date().toISOString(),
        generatedBy: "admin (client-rendered)",
      },
    });

    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS jadwal_ujian_pdf (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL,
        print_mode TEXT NOT NULL,
        sub_id TEXT DEFAULT 'all',
        r2_key TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER DEFAULT 0,
        generated_by TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        UNIQUE(event_id, print_mode, sub_id)
      );
    `).run();

    await env.DB.prepare(`
      INSERT INTO jadwal_ujian_pdf (
        event_id, print_mode, sub_id, r2_key, file_name, file_size, generated_by, updated_at
      ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, datetime('now'))
      ON CONFLICT(event_id, print_mode, sub_id) DO UPDATE SET
        r2_key = excluded.r2_key,
        file_name = excluded.file_name,
        file_size = excluded.file_size,
        generated_by = excluded.generated_by,
        updated_at = datetime('now')
    `).bind(
      Number(eventId),
      String(printMode),
      String(subId),
      storageKey,
      String(fileName),
      file.size || arrayBuffer.byteLength,
      "admin"
    ).run();

    return jsonResponse({
      success: true,
      message: "PDF jadwal ujian berhasil disimpan ke Cloudflare R2",
      data: {
        eventId,
        printMode,
        subId,
        r2_key: storageKey,
        file_name: fileName,
        file_size: file.size || arrayBuffer.byteLength,
        updated_at: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Gagal upload PDF ke R2:", error);
    return errorResponse(`Gagal upload PDF: ${error.message || "Unknown error"}`, 500);
  }
};

/**
 * Cek status arsip PDF di D1 / R2 (Bisa diakses Admin maupun User)
 */
export const handleGetJadwalUjianPdfStatus = async (c: Context<{ Bindings: Env }>) => {
  const env = c.env;
  const eventId = c.req.query("event_id");
  const printMode = c.req.query("print_mode") || "master";
  const subId = c.req.query("sub_id") || "all";

  if (!eventId) {
    return errorResponse("Parameter 'event_id' wajib disertakan", 400);
  }

  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS jadwal_ujian_pdf (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL,
        print_mode TEXT NOT NULL,
        sub_id TEXT DEFAULT 'all',
        r2_key TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER DEFAULT 0,
        generated_by TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        UNIQUE(event_id, print_mode, sub_id)
      );
    `).run();

    const record = await env.DB.prepare(`
      SELECT * FROM jadwal_ujian_pdf
      WHERE event_id = ?1 AND print_mode = ?2 AND sub_id = ?3
      LIMIT 1
    `).bind(Number(eventId), String(printMode), String(subId)).first();

    return jsonResponse({
      exists: Boolean(record),
      data: record || null,
    });
  } catch (error: any) {
    console.error("Gagal mengambil status PDF jadwal ujian:", error);
    return errorResponse(`Gagal cek status PDF: ${error.message}`, 500);
  }
};

/**
 * Download / Preview PDF langsung dari Cloudflare R2 (Bisa diakses Admin maupun User)
 */
export const handleDownloadJadwalUjianPdf = async (c: Context<{ Bindings: Env }>) => {
  const env = c.env;
  const r2KeyRaw = c.req.path.replace("/api/jadwal-ujian/pdf/download/", "");

  if (!r2KeyRaw) {
    return errorResponse("Key file PDF tidak ditemukan", 400);
  }

  try {
    let cleanKey = decodeURIComponent(r2KeyRaw);
    cleanKey = cleanKey.replace(/%2F/gi, "/");

    let object = await env.R2.get(cleanKey);
    if (!object && cleanKey !== r2KeyRaw) {
      object = await env.R2.get(r2KeyRaw);
    }

    if (!object) {
      return errorResponse("File PDF tidak ditemukan di storage Cloudflare R2", 404);
    }

    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    const fileName = object.customMetadata?.fileName || "Jadwal_Ujian.pdf";
    headers.set("Content-Disposition", `inline; filename="${encodeURIComponent(fileName)}"`);
    headers.set("Cache-Control", "no-cache");

    return new Response(object.body, { headers });
  } catch (error: any) {
    console.error("Gagal membaca file PDF dari R2:", error);
    return errorResponse(`Gagal unduh file PDF: ${error.message}`, 500);
  }
};
