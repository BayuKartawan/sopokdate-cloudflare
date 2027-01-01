// handlers/data.ts
import { VALID_TABLES } from "../config";
import {
  jsonResponse,
  errorResponse,
  cleanName,
  toSnakeCase,
  getCurrentAcademicYear,
  getNextAcademicYear,
} from "../utils";
import type { Env } from "../types";
import { extractPersuratanR2Key } from "./persuratan";
import { ensureJadwalPeriodSchema, ensureTapelAktifSchema, getCurrentSemester } from "./jadwal";

// Legacy table name to D1 snake_case table name mapping
const TABLE_MAPPING: Record<string, string> = {
  datagtk: "data_gtk",
  datasiswa: "data_siswa",
  bukuinduk: "buku_induk",
  "buku-induk": "buku_induk",
  buku_induk: "buku_induk",
  datakelas: "data_kelas",
  sertifikat: "sertifikat",
  datamadrasah: "data_madrasah",
  akungtk: "akun_gtk",
  "akun-gtk": "akun_gtk",
  dataakungtk: "akun_gtk",
  operator: "operator",
  berkas: "berkas",
  aplikasi: "aplikasi",
  pengumuman: "pengumuman",
  kalenderpendidikan: "kalender_pendidikan",
  pengaturantapel: "pengaturan_tapel",
  kurikulum: "kurikulum",
  alokasijam: "alokasi_jam",
  jadwalpelajaran: "jadwal_pelajaran",
  alumni: "alumni",
  riwayatkelassiswa: "riwayat_kelas_siswa",
  mutasisiswa: "mutasi_siswa",
  emismapelgtk: "emis_mapel_gtk",
  absensisiswa: "absensi_siswa",
  literasisiswa: "literasi_siswa",
  targetliterasisiswa: "target_literasi_siswa",
  targetliterasi: "target_literasi_siswa",
  jadwalujianevent: "jadwal_ujian_event",
  jadwalujiansesi: "jadwal_ujian_sesi",
  jadwalujiandetail: "jadwal_ujian_detail",
  "jadwal-ujian-event": "jadwal_ujian_event",
  "jadwal-ujian-sesi": "jadwal_ujian_sesi",
  "jadwal-ujian-detail": "jadwal_ujian_detail",
  suratmasuk: "surat_masuk",
  "surat-masuk": "surat_masuk",
  suratkeluar: "surat_keluar",
  "surat-keluar": "surat_keluar",
  soalkisisetting: "soal_kisi_setting",
  "soal-kisi-setting": "soal_kisi_setting",
  soalkisipengiriman: "soal_kisi_pengiriman",
  "soal-kisi-pengiriman": "soal_kisi_pengiriman",
};

// Helper to validate table name to prevent SQL injection on table identifiers
function getValidatedTable(table?: string | null): string | null {
  if (!table) return null;
  const cleanInput = table.trim().toLowerCase();

  // 1. Try explicit legacy lookup
  if (TABLE_MAPPING[cleanInput]) {
    return TABLE_MAPPING[cleanInput];
  }

  // 2. Try direct case-insensitive match in VALID_TABLES
  const directMatch = VALID_TABLES.find((t) => t.toLowerCase() === cleanInput);
  if (directMatch) return directMatch;

  // 3. Try converting PascalCase/camelCase to snake_case
  const converted = toSnakeCase(table);
  const convertedMatch = VALID_TABLES.find(
    (t) => t.toLowerCase() === converted,
  );
  return convertedMatch || null;
}

// Helper to detect exam category from calendar event description & semester
function detectJenisUjian(keterangan: string, semester: string): string {
  const text = (keterangan || "").toLowerCase();
  const isGanjil = semester.toLowerCase().includes("ganjil") || text.includes("ganjil") || text.includes("gasal") || text.includes("semester 1");
  const isGenap = semester.toLowerCase().includes("genap") || text.includes("genap") || text.includes("semester 2");

  if (text.includes("asas") || text.includes("akhir semester") || text.includes("sumatif akhir")) {
    return isGenap ? "asas_genap" : "asas_ganjil";
  }
  if (text.includes("asts") || text.includes("tengah semester") || text.includes("sumatif tengah") || text.includes("pts") || text.includes("uts")) {
    return isGenap ? "asts_genap" : "asts_ganjil";
  }
  if (text.includes("madrasah") || text.includes("um") || text.includes("us") || text.includes("sekolah")) {
    return "ujian_madrasah";
  }
  if (text.includes("try out") || text.includes("tryout")) {
    return "try_out";
  }
  if (isGenap) return "asas_genap";
  if (isGanjil) return "asas_ganjil";
  return "lainnya";
}

// ---------------------------------------------------------------------------
// Handler: GET /api/data — Ambil data dari tabel
// ---------------------------------------------------------------------------
export async function handleGetData(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);
  const tableParam = url.searchParams.get("table");

  if (!tableParam) {
    return jsonResponse({
      error: "Parameter 'table' is required",
      availableTables: VALID_TABLES,
    });
  }

  const d1Table = getValidatedTable(tableParam);
  if (!d1Table) {
    return errorResponse(`Table not found: ${tableParam}`, 404);
  }

  const filterCol = url.searchParams.get("filter_col");
  const filterVal = url.searchParams.get("filter_val");
  const gtkId = url.searchParams.get("gtk_id");
  const tapelParam = url.searchParams.get("tahun_pelajaran");
  const semesterParam = url.searchParams.get("semester");

  const JADWAL_PERIOD_TABLES = [
    "kurikulum",
    "alokasi_jam",
    "jadwal_pelajaran",
    "jadwal_slot_disabled",
  ];
  if (JADWAL_PERIOD_TABLES.includes(d1Table)) {
    await ensureJadwalPeriodSchema(env);
  }
  if (d1Table === "pengaturan_tapel") {
    await ensureTapelAktifSchema(env);
  }

  let query = "";
  const params: any[] = [];
  const conditions: string[] = [];
  let applyJsFilter = false;

  const fieldsParam = url.searchParams.get("fields");

  if (d1Table === "data_siswa" || d1Table === "buku_induk") {
    let tapel = url.searchParams.get("tahun_pelajaran");
    if (!tapel) {
      tapel = getCurrentAcademicYear();
    }
    query = `
      SELECT s.*, s.kelas AS kelas_db, COALESCE(r.kelas_id, s.kelas, '') AS kelas 
      FROM data_siswa s
      LEFT JOIN riwayat_kelas_siswa r ON s.id = r.siswa_id AND r.tahun_pelajaran = ?
      LEFT JOIN data_kelas k ON (
        LOWER(s.kelas) = LOWER(k.id_kelas) OR 
        LOWER(s.kelas) = LOWER(k.nama_kelas) OR 
        LOWER(r.kelas_id) = LOWER(k.id_kelas) OR 
        LOWER(r.kelas_id) = LOWER(k.nama_kelas)
      )
    `;
    params.push(tapel);

    const statusParam = url.searchParams.get("status")?.toLowerCase()?.trim();
    if (d1Table === "buku_induk" || statusParam === "all") {
      // Tidak ada filter status, ambil seluruh data siswa (aktif, alumni, mutasi)
    } else if (statusParam) {
      conditions.push("LOWER(COALESCE(s.status, 'aktif')) = ?");
      params.push(statusParam);
    } else {
      // Default: Siswa aktif saja demi keamanan modul absensi, rombel, dll
      conditions.push("(LOWER(COALESCE(s.status, 'aktif')) = 'aktif')");
    }
  } else if (d1Table === "alumni") {
    query = `SELECT * FROM data_siswa`;
    conditions.push("LOWER(COALESCE(status, '')) = 'alumni'");
  } else if (d1Table === "mutasi_siswa") {
    query = `SELECT * FROM data_siswa`;
    conditions.push("LOWER(COALESCE(status, '')) = 'mutasi'");
  } else if (d1Table === "data_gtk" && fieldsParam === "light") {
    query = `SELECT id, nama_lengkap, peg_id, nuptk, nip, wali_kelas, tugas, jenis_kelamin FROM data_gtk`;
  } else if (d1Table === "akun_gtk") {
    query = `
      SELECT 
        ag.id,
        ag.gtk_id,
        COALESCE(g.nama_lengkap, '') AS nama,
        ag.aplikasi_id,
        COALESCE(a.title, '') AS nama_aplikasi,
        COALESCE(a.link, '') AS link_aplikasi,
        ag.username,
        ag.password,
        ag.created_at,
        ag.updated_at
      FROM akun_gtk ag 
      LEFT JOIN aplikasi a ON ag.aplikasi_id = a.id 
      LEFT JOIN data_gtk g ON ag.gtk_id = g.id
    `;
  } else if (d1Table === "data_madrasah") {
    try {
      await env.DB.prepare("ALTER TABLE data_madrasah ADD COLUMN website TEXT").run();
    } catch {
      // Abaikan jika kolom sudah ada
    }
    query = `SELECT * FROM data_madrasah`;
  } else {
    query = `SELECT * FROM ${d1Table}`;
  }

  // Filter by gtk_id (untuk guru melihat data sendiri, kecuali jika meminta fields=light untuk referensi jadwal/absensi)
  if (gtkId) {
    if (d1Table === "data_gtk" && fieldsParam !== "light") {
      conditions.push("id = ?");
      params.push(parseInt(gtkId));
    } else if (d1Table === "akun_gtk") {
      conditions.push("ag.gtk_id = ?");
      params.push(parseInt(gtkId));
    } else if (d1Table === "soal_kisi_pengiriman") {
      conditions.push("gtk_id = ?");
      params.push(parseInt(gtkId));
    }
  }

  if (filterCol && filterVal) {
    // Dengan skema terpadu D1, filterCol langsung dicocokkan sebagai kolom database asli (dikonversi ke snake_case demi backward compatibility)
    const snakeFilterCol = toSnakeCase(filterCol);
    if (d1Table === "data_siswa" && snakeFilterCol === "kelas") {
      const cleanVal = filterVal.trim().toLowerCase();

      conditions.push(
        "(LOWER(COALESCE(r.kelas_id, '')) = ? OR LOWER(COALESCE(s.kelas, '')) = ? OR LOWER(COALESCE(k.nama_kelas, '')) = ? OR LOWER(COALESCE(k.id_kelas, '')) = ? OR LOWER(COALESCE(k.tingkat, '')) = ?)"
      );

      params.push(cleanVal, cleanVal, cleanVal, cleanVal, cleanVal);
    } else {
      conditions.push(`LOWER(${snakeFilterCol}) LIKE ?`);
      params.push(`%${filterVal.toLowerCase()}%`);
    }
  }

  if (JADWAL_PERIOD_TABLES.includes(d1Table)) {
    if (tapelParam) {
      conditions.push("tahun_pelajaran = ?");
      params.push(tapelParam);
    }
    if (semesterParam) {
      conditions.push("semester = ?");
      params.push(semesterParam);
    }
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  try {
    const result = await env.DB.prepare(query)
      .bind(...params)
      .all<any>();
    let rows = result.results;

    if (applyJsFilter && gtkId) {
      const gtkRecord = await env.DB.prepare(
        "SELECT nama_lengkap FROM data_gtk WHERE id = ?",
      )
        .bind(parseInt(gtkId))
        .first<{ nama_lengkap: string }>();
      if (gtkRecord && gtkRecord.nama_lengkap) {
        const targetCleaned = cleanName(gtkRecord.nama_lengkap);
        rows = rows.filter((row: any) => cleanName(row.nama) === targetCleaned);
      } else {
        rows = [];
      }
    }

    // Mengembalikan data hasil query secara langsung
    return jsonResponse(rows);
  } catch (err: any) {
    console.error(`Database error in handleGetData on table ${d1Table}:`, err);
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}

async function checkDuplicateNisLokal(
  env: Env,
  nisLokal: string,
  excludeTable?: string,
  excludeId?: string | number,
): Promise<{ isDuplicate: boolean; message?: string }> {
  const cleanNis = String(nisLokal || "").trim();
  if (!cleanNis) return { isDuplicate: false };

  let querySiswa = "SELECT id, nama, status FROM data_siswa WHERE TRIM(nis_lokal) = ?";
  const paramsSiswa: any[] = [cleanNis];
  if (excludeId) {
    querySiswa += " AND id != ?";
    paramsSiswa.push(typeof excludeId === "string" ? parseInt(excludeId) : excludeId);
  }
  const existingSiswa = await env.DB.prepare(querySiswa)
    .bind(...paramsSiswa)
    .first<{ id: number; nama: string; status: string }>();

  if (existingSiswa) {
    const statusLabel =
      existingSiswa.status === "alumni"
        ? "alumni"
        : existingSiswa.status === "mutasi"
        ? "data mutasi"
        : "siswa aktif";
    return {
      isDuplicate: true,
      message: `NIS Lokal '${cleanNis}' sudah terdaftar pada ${statusLabel}: ${existingSiswa.nama}`,
    };
  }

  return { isDuplicate: false };
}

// ---------------------------------------------------------------------------
// Handler: POST /api/data — Insert data baru
// ---------------------------------------------------------------------------
export async function handlePostData(
  request: Request,
  env: Env,
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const { table, data } = body as {
    table?: string;
    data?: Record<string, any>;
  };

  if (!table) {
    return errorResponse("Parameter 'table' is required");
  }

  if (!data || typeof data !== "object") {
    return errorResponse("Parameter 'data' is required and must be an object");
  }

  const d1Table = getValidatedTable(table);
  if (!d1Table) {
    return errorResponse(`Table not found: ${table}`, 404);
  }

  try {
    // Ambil info skema tabel untuk mencegah error kolom tidak ada di database
    let validColumns: Set<string> | null = null;
    try {
      const tableInfo = await env.DB.prepare(`PRAGMA table_info(${d1Table})`).all();
      if (tableInfo?.results && Array.isArray(tableInfo.results)) {
        validColumns = new Set(tableInfo.results.map((r: any) => String(r.name).toLowerCase()));
      }
    } catch {
      // Fallback jika PRAGMA gagal
    }

    // Auto-migrate: pastikan kolom website ada di data_madrasah
    if (d1Table === "data_madrasah" && validColumns && !validColumns.has("website")) {
      try {
        await env.DB.prepare("ALTER TABLE data_madrasah ADD COLUMN website TEXT").run();
        validColumns.add("website");
      } catch {
        // Abaikan jika sudah ada
      }
    }

    // Auto-migrate & pastikan kolom periode ada untuk tabel kurikulum & jadwal reguler
    if (["kurikulum", "alokasi_jam", "jadwal_pelajaran", "jadwal_slot_disabled"].includes(d1Table)) {
      await ensureJadwalPeriodSchema(env);
      validColumns?.add("tahun_pelajaran");
      validColumns?.add("semester");
    }
    if (d1Table === "pengaturan_tapel") {
      await ensureTapelAktifSchema(env);
      validColumns?.add("is_active");
      validColumns?.add("semester_aktif");
    }

    const cleanedData: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      const snakeKey = toSnakeCase(key);
      if (snakeKey === "id" || snakeKey === "_id") {
        continue;
      }
      // Mapping alias jika ada field 'description' tapi kolom di db adalah 'keterangan'
      let targetCol = snakeKey;
      if (snakeKey === "description" && validColumns && !validColumns.has("description") && validColumns.has("keterangan")) {
        targetCol = "keterangan";
      }
      if ((snakeKey === "link_web" || snakeKey === "link_website") && validColumns && !validColumns.has(snakeKey) && validColumns.has("website")) {
        targetCol = "website";
      }
      if (validColumns && !validColumns.has(targetCol)) {
        continue;
      }
      cleanedData[targetCol] = value;
    }

    if (d1Table === "akun_gtk" && cleanedData["gtk_id"] && !cleanedData["nama"]) {
      const gtkRow = await env.DB.prepare("SELECT nama_lengkap FROM data_gtk WHERE id = ?")
        .bind(parseInt(cleanedData["gtk_id"]))
        .first<{ nama_lengkap: string }>();
      if (gtkRow?.nama_lengkap) {
        cleanedData["nama"] = gtkRow.nama_lengkap;
      }
    }

    if (d1Table === "akun_gtk") {
      delete cleanedData["nama"];
      if (cleanedData["aplikasi_id"] && isNaN(Number(cleanedData["aplikasi_id"]))) {
        const appRow = await env.DB.prepare("SELECT id FROM aplikasi WHERE title = ?")
          .bind(cleanedData["aplikasi_id"])
          .first<{ id: number }>();
        if (appRow?.id) {
          cleanedData["aplikasi_id"] = appRow.id;
        }
      }
    }

    let targetTable = d1Table;
    if (d1Table === "alumni") {
      targetTable = "data_siswa";
      cleanedData["status"] = "alumni";
    } else if (d1Table === "mutasi_siswa") {
      targetTable = "data_siswa";
      cleanedData["status"] = "mutasi";
    } else if (d1Table === "data_siswa" && !cleanedData["status"]) {
      cleanedData["status"] = "aktif";
    }

    if (["kurikulum", "alokasi_jam", "jadwal_pelajaran", "jadwal_slot_disabled"].includes(d1Table)) {
      if (!cleanedData["tahun_pelajaran"]) {
        cleanedData["tahun_pelajaran"] = getCurrentAcademicYear();
      }
      if (!cleanedData["semester"]) {
        cleanedData["semester"] = getCurrentSemester();
      }
    }

    if (["data_siswa", "alumni", "mutasi_siswa"].includes(d1Table)) {
      const nisLokal = cleanedData["nis_lokal"] || cleanedData["nis lokal"] || cleanedData["nis"];
      if (nisLokal) {
        const dupCheck = await checkDuplicateNisLokal(env, String(nisLokal));
        if (dupCheck.isDuplicate) {
          return errorResponse(dupCheck.message || "NIS Lokal sudah terdaftar", 400);
        }
      }
    }

    const insertCols = Object.keys(cleanedData).filter((k) => k !== "id");
    const insertVals = insertCols.map((col) => {
      const value = cleanedData[col];
      if (value === null || value === undefined || (col.endsWith("_id") && value === "")) {
        return null;
      }
      return typeof value === "number" ? value : String(value);
    });
    const placeholders = insertCols.map(() => "?");

    if (insertCols.length === 0) {
      return errorResponse("No columns found in data");
    }

    const query = `INSERT INTO ${targetTable} (${insertCols.join(", ")}) VALUES (${placeholders.join(", ")})`;
    const runResult = await env.DB.prepare(query)
      .bind(...insertVals)
      .run();
    const insertedId = runResult.meta?.last_row_id;

    if (targetTable === "data_siswa" && cleanedData["status"] === "aktif" && cleanedData["kelas"]) {
      const lastRow = await env.DB.prepare(
        "SELECT id FROM data_siswa ORDER BY id DESC LIMIT 1",
      ).first<{ id: number }>();
      if (lastRow) {
        const tapel = getCurrentAcademicYear();
        await env.DB.prepare(
          `INSERT OR REPLACE INTO riwayat_kelas_siswa (siswa_id, kelas_id, tahun_pelajaran, updated_at) 
           VALUES (?, ?, ?, datetime('now'))`,
        )
          .bind(lastRow.id, cleanedData["kelas"], tapel)
          .run();
      }
    }

    // Sync kalender_pendidikan to jadwal_ujian_event
    if (d1Table === "kalender_pendidikan" && cleanedData["tipe"] === "ujian" && insertedId) {
      const tglMulai = cleanedData["tanggal_mulai"] || "";
      const tglSelesai = cleanedData["tanggal_selesai"] || tglMulai;
      const tapel = cleanedData["tahun_pelajaran"] || getCurrentAcademicYear();
      const month = tglMulai ? parseInt(tglMulai.split("-")[1], 10) : 7;
      const semester = (month >= 7 && month <= 12) ? "Ganjil" : "Genap";
      const ket = cleanedData["keterangan"] || "Ujian / Asesmen";
      const jenisUjian = detectJenisUjian(ket, semester);

      const evtRes = await env.DB.prepare(
        `INSERT INTO jadwal_ujian_event (
          nama_ujian, jenis_ujian, tahun_pelajaran, semester, tanggal_mulai, tanggal_selesai, status, kalender_id, keterangan
        ) VALUES (?, ?, ?, ?, ?, ?, 'aktif', ?, ?)`
      )
        .bind(ket, jenisUjian, tapel, semester, tglMulai, tglSelesai, insertedId, "Sinkronisasi Otomatis dari Kalender Pendidikan")
        .run();

      const newEventId = evtRes.meta?.last_row_id;
      if (newEventId) {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO jadwal_ujian_sesi (event_id, sesi_ke, nama_sesi, jam_mulai, jam_selesai) VALUES (?, 1, 'Sesi 1', '07:30', '09:00')`
        ).bind(newEventId).run();
        await env.DB.prepare(
          `INSERT OR IGNORE INTO jadwal_ujian_sesi (event_id, sesi_ke, nama_sesi, jam_mulai, jam_selesai) VALUES (?, 2, 'Sesi 2', '09:30', '11:00')`
        ).bind(newEventId).run();
      }
    }

    return jsonResponse({
      success: true,
      message: `Data successfully added to ${d1Table}`,
      id: insertedId,
    });
  } catch (err: any) {
    console.error(`Database error in handlePostData on table ${d1Table}:`, err);
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}

// ---------------------------------------------------------------------------
// Handler: PUT /api/data — Update data berdasarkan ID
// ---------------------------------------------------------------------------
export async function handlePutData(
  request: Request,
  env: Env,
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const { table, id, data } = body as {
    table?: string;
    id?: string | number;
    data?: Record<string, any>;
  };

  if (!table) {
    return errorResponse("Parameter 'table' is required");
  }
  if (!id) {
    return errorResponse("Parameter 'id' is required");
  }
  if (!data || typeof data !== "object") {
    return errorResponse("Parameter 'data' is required and must be an object");
  }

  const d1Table = getValidatedTable(table);
  if (!d1Table) {
    return errorResponse(`Table not found: ${table}`, 404);
  }

  // Special handle for resetting promotion status for all students
  if (d1Table === "data_siswa" && id === "reset_promosi") {
    try {
      await env.DB.prepare(
        "UPDATE data_siswa SET status_promosi = 'Belum'",
      ).run();
      return jsonResponse({
        success: true,
        message: "Status promosi seluruh siswa berhasil direset",
      });
    } catch (err: any) {
      return errorResponse(`Database error: ${err.message}`, 500);
    }
  }

  try {
    // Ambil info skema tabel untuk mencegah error kolom tidak ada di database
    let validColumns: Set<string> | null = null;
    try {
      const tableInfo = await env.DB.prepare(`PRAGMA table_info(${d1Table})`).all();
      if (tableInfo?.results && Array.isArray(tableInfo.results)) {
        validColumns = new Set(tableInfo.results.map((r: any) => String(r.name).toLowerCase()));
      }
    } catch {
      // Fallback jika PRAGMA gagal
    }

    // Auto-migrate: pastikan kolom website ada di data_madrasah
    if (d1Table === "data_madrasah" && validColumns && !validColumns.has("website")) {
      try {
        await env.DB.prepare("ALTER TABLE data_madrasah ADD COLUMN website TEXT").run();
        validColumns.add("website");
      } catch {
        // Abaikan jika sudah ada
      }
    }

    // Auto-migrate & pastikan kolom periode ada untuk tabel kurikulum & jadwal reguler
    if (["kurikulum", "alokasi_jam", "jadwal_pelajaran", "jadwal_slot_disabled"].includes(d1Table)) {
      await ensureJadwalPeriodSchema(env);
      validColumns?.add("tahun_pelajaran");
      validColumns?.add("semester");
    }
    if (d1Table === "pengaturan_tapel") {
      await ensureTapelAktifSchema(env);
      validColumns?.add("is_active");
      validColumns?.add("semester_aktif");
    }

    const setClauses: string[] = [];
    const params: any[] = [];
    const updates: Record<string, any> = {};

    const TABLES_WITHOUT_UPDATED_AT = [
      "rekap",
      "jadwal_slot_disabled",
      "edm_bagian",
      "edm_anggota_bagian",
      "edm_bukti_file",
    ];

    for (const [key, value] of Object.entries(data)) {
      const snakeKey = toSnakeCase(key);
      if (snakeKey === "id" || snakeKey === "_id") {
        continue;
      }
      if (d1Table === "akun_gtk" && snakeKey === "nama") {
        continue;
      }

      // Mapping alias jika ada field 'description' tapi kolom di db adalah 'keterangan'
      let targetCol = snakeKey;
      if (snakeKey === "description" && validColumns && !validColumns.has("description") && validColumns.has("keterangan")) {
        targetCol = "keterangan";
      }
      if ((snakeKey === "link_web" || snakeKey === "link_website") && validColumns && !validColumns.has(snakeKey) && validColumns.has("website")) {
        targetCol = "website";
      }

      // Abaikan kolom yang tidak ada di skema tabel database
      if (validColumns && !validColumns.has(targetCol)) {
        continue;
      }

      setClauses.push(`${targetCol} = ?`);
      if (value === null || value === undefined || (targetCol.endsWith("_id") && value === "")) {
        params.push(null);
      } else {
        params.push(typeof value === "number" ? value : String(value));
      }
      updates[targetCol] = value;
    }

    if (d1Table === "akun_gtk" && updates["aplikasi_id"] && isNaN(Number(updates["aplikasi_id"]))) {
      const appRow = await env.DB.prepare("SELECT id FROM aplikasi WHERE title = ?")
        .bind(updates["aplikasi_id"])
        .first<{ id: number }>();
      if (appRow?.id) {
        const appIdx = setClauses.findIndex((c) => c.startsWith("aplikasi_id ="));
        if (appIdx !== -1) {
          params[appIdx] = String(appRow.id);
        }
      }
    }

    if (d1Table === "soal_kisi_pengiriman" && env.R2) {
      const rowId = typeof id === "string" ? parseInt(id, 10) : id;
      const row = await env.DB.prepare(
        "SELECT file_soal_url, file_kisi_url FROM soal_kisi_pengiriman WHERE id = ?"
      )
        .bind(rowId)
        .first<{ file_soal_url: string | null; file_kisi_url: string | null }>();

      if (row) {
        const keysToDelete = [
          extractPersuratanR2Key(row.file_soal_url),
          extractPersuratanR2Key(row.file_kisi_url),
        ].filter((k): k is string => Boolean(k));
        if (keysToDelete.length > 0) {
          try {
            await env.R2.delete(keysToDelete);
          } catch {
            // Abaikan error R2 agar penghapusan record tetap lanjut
          }
        }
      }
    }

    let targetTable = d1Table;
    if (d1Table === "alumni" || d1Table === "mutasi_siswa") {
      targetTable = "data_siswa";
    }

    if (["data_siswa", "alumni", "mutasi_siswa"].includes(d1Table)) {
      const nisLokal = updates["nis_lokal"] || updates["nis lokal"] || updates["nis"];
      if (nisLokal) {
        const dupCheck = await checkDuplicateNisLokal(env, String(nisLokal), targetTable, id);
        if (dupCheck.isDuplicate) {
          return errorResponse(dupCheck.message || "NIS Lokal sudah terdaftar", 400);
        }
      }
    }

    if (setClauses.length === 0) {
      return errorResponse("No columns to update found in data");
    }

    if (!TABLES_WITHOUT_UPDATED_AT.includes(targetTable)) {
      setClauses.push("updated_at = datetime('now')");
    }
    params.push(typeof id === "string" ? parseInt(id) : id);

    const query = `UPDATE ${targetTable} SET ${setClauses.join(", ")} WHERE id = ?`;
    await env.DB.prepare(query)
      .bind(...params)
      .run();

    // Mirror to riwayat_kelas_siswa
    if (targetTable === "data_siswa") {
      const updates: Record<string, any> = {};
      for (const [key, val] of Object.entries(data)) {
        updates[toSnakeCase(key)] = val;
      }

      const studentId = typeof id === "string" ? parseInt(id) : id;
      const statusPromosi = updates["status_promosi"];

      // Jika membatalkan promosi / kenaikan kelas
      if (statusPromosi === "Belum") {
        const nextTapel = getNextAcademicYear(getCurrentAcademicYear());
        await env.DB.prepare(
          "DELETE FROM riwayat_kelas_siswa WHERE siswa_id = ? AND tahun_pelajaran = ?",
        )
          .bind(studentId, nextTapel)
          .run();
      }

      if (updates["kelas"] !== undefined) {
        const newClass = updates["kelas"];

        let tapel = getCurrentAcademicYear();
        if (statusPromosi === "Sudah") {
          tapel = getNextAcademicYear(tapel);
        }

        if (newClass === "" || newClass === "-") {
          await env.DB.prepare(
            "DELETE FROM riwayat_kelas_siswa WHERE siswa_id = ? AND tahun_pelajaran = ?",
          )
            .bind(studentId, tapel)
            .run();
        } else {
          await env.DB.prepare(
            `INSERT OR REPLACE INTO riwayat_kelas_siswa (siswa_id, kelas_id, tahun_pelajaran, updated_at) 
             VALUES (?, ?, ?, datetime('now'))`,
          )
            .bind(studentId, newClass, tapel)
            .run();
        }
      }
    }

    // Sync kurikulum alokasi_jam to alokasi_jam table
    if (d1Table === "kurikulum") {
      const updates: Record<string, any> = {};
      for (const [key, val] of Object.entries(data)) {
        updates[toSnakeCase(key)] = val;
      }
      if (updates["alokasi_jam"] !== undefined) {
        const mapelId = typeof id === "string" ? parseInt(id) : id;
        await env.DB.prepare(
          "UPDATE alokasi_jam SET jam_mengajar = ? WHERE mapel_id = ?"
        )
          .bind(Number(updates["alokasi_jam"]), mapelId)
          .run();
      }
    }

    // Sync kalender_pendidikan to jadwal_ujian_event
    if (d1Table === "kalender_pendidikan") {
      const kalId = typeof id === "string" ? parseInt(id, 10) : id;
      const kalRow = await env.DB.prepare("SELECT * FROM kalender_pendidikan WHERE id = ?").bind(kalId).first<any>();
      if (kalRow) {
        const existingEvent = await env.DB.prepare("SELECT id FROM jadwal_ujian_event WHERE kalender_id = ?").bind(kalId).first<any>();
        if (kalRow.tipe === "ujian") {
          const tglMulai = kalRow.tanggal_mulai || "";
          const tglSelesai = kalRow.tanggal_selesai || tglMulai;
          const tapel = kalRow.tahun_pelajaran || getCurrentAcademicYear();
          const month = tglMulai ? parseInt(tglMulai.split("-")[1], 10) : 7;
          const semester = (month >= 7 && month <= 12) ? "Ganjil" : "Genap";
          const ket = kalRow.keterangan || "Ujian / Asesmen";
          const jenisUjian = detectJenisUjian(ket, semester);

          if (existingEvent?.id) {
            await env.DB.prepare(
              `UPDATE jadwal_ujian_event SET
                nama_ujian = ?,
                jenis_ujian = ?,
                tahun_pelajaran = ?,
                semester = ?,
                tanggal_mulai = ?,
                tanggal_selesai = ?,
                updated_at = datetime('now')
               WHERE id = ?`
            ).bind(ket, jenisUjian, tapel, semester, tglMulai, tglSelesai, existingEvent.id).run();
          } else {
            const newEvtRes = await env.DB.prepare(
              `INSERT INTO jadwal_ujian_event (
                nama_ujian, jenis_ujian, tahun_pelajaran, semester, tanggal_mulai, tanggal_selesai, status, kalender_id, keterangan
              ) VALUES (?, ?, ?, ?, ?, ?, 'aktif', ?, ?)`
            ).bind(ket, jenisUjian, tapel, semester, tglMulai, tglSelesai, kalId, "Sinkronisasi Otomatis dari Kalender Pendidikan").run();

            const newEventId = newEvtRes.meta?.last_row_id;
            if (newEventId) {
              await env.DB.prepare(
                `INSERT OR IGNORE INTO jadwal_ujian_sesi (event_id, sesi_ke, nama_sesi, jam_mulai, jam_selesai) VALUES (?, 1, 'Sesi 1', '07:30', '09:00')`
              ).bind(newEventId).run();
              await env.DB.prepare(
                `INSERT OR IGNORE INTO jadwal_ujian_sesi (event_id, sesi_ke, nama_sesi, jam_mulai, jam_selesai) VALUES (?, 2, 'Sesi 2', '09:30', '11:00')`
              ).bind(newEventId).run();
            }
          }
        } else if (existingEvent?.id) {
          // Changed away from 'ujian' -> delete linked exam event
          await env.DB.prepare("DELETE FROM jadwal_ujian_event WHERE id = ?").bind(existingEvent.id).run();
        }
      }
    }

    // Sync jadwal_ujian_event to kalender_pendidikan
    if (d1Table === "jadwal_ujian_event") {
      const evtId = typeof id === "string" ? parseInt(id, 10) : id;
      const evtRow = await env.DB.prepare("SELECT * FROM jadwal_ujian_event WHERE id = ?").bind(evtId).first<any>();
      if (evtRow && evtRow.kalender_id) {
        await env.DB.prepare(
          `UPDATE kalender_pendidikan SET
            keterangan = ?,
            tanggal_mulai = ?,
            tanggal_selesai = ?,
            tahun_pelajaran = ?,
            updated_at = datetime('now')
           WHERE id = ?`
        ).bind(evtRow.nama_ujian, evtRow.tanggal_mulai, evtRow.tanggal_selesai, evtRow.tahun_pelajaran, evtRow.kalender_id).run();
      }
    }

    return jsonResponse({
      success: true,
      message: `Data successfully updated in ${d1Table}`,
    });
  } catch (err: any) {
    console.error(`Database error in handlePutData on table ${d1Table}:`, err);
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}

// ---------------------------------------------------------------------------
// Handler: DELETE /api/data — Hapus data berdasarkan ID
// ---------------------------------------------------------------------------
export async function handleDeleteData(
  request: Request,
  env: Env,
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const { table, id } = body as { table?: string; id?: string | number };

  if (!table) {
    return errorResponse("Parameter 'table' is required");
  }
  if (!id) {
    return errorResponse("Parameter 'id' is required");
  }

  const d1Table = getValidatedTable(table);
  if (!d1Table) {
    return errorResponse(`Table not found: ${table}`, 404);
  }

  try {
    // Cascading delete / clean-up logic if deleting a class (rombel)
    if (d1Table === "data_kelas") {
      const classRecord = await env.DB.prepare(
        "SELECT id_kelas FROM data_kelas WHERE id = ?"
      )
        .bind(typeof id === "string" ? parseInt(id) : id)
        .first<{ id_kelas: string }>();
      
      if (classRecord && classRecord.id_kelas) {
        const id_kelas = classRecord.id_kelas;
        
        // 1. Clear 'kelas' in data_siswa
        await env.DB.prepare(
          "UPDATE data_siswa SET kelas = '', updated_at = datetime('now') WHERE kelas = ?"
        )
          .bind(id_kelas)
          .run();

        // 2. Delete history records in riwayat_kelas_siswa
        await env.DB.prepare(
          "DELETE FROM riwayat_kelas_siswa WHERE kelas_id = ?"
        )
          .bind(id_kelas)
          .run();
      }
    }

    // Clean-up kalender_pendidikan <-> jadwal_ujian_event
    if (d1Table === "kalender_pendidikan") {
      const kalId = typeof id === "string" ? parseInt(id, 10) : id;
      
      // Get the kalender record before deletion to also match by attributes if kalender_id was null
      const kalRow = await env.DB.prepare("SELECT * FROM kalender_pendidikan WHERE id = ?").bind(kalId).first<any>();

      const eventIdsToDelete = new Set<number>();

      // Find all linked exam events by kalender_id
      const linkedEvents = await env.DB.prepare(
        "SELECT id FROM jadwal_ujian_event WHERE kalender_id = ?"
      )
        .bind(kalId)
        .all<{ id: number }>();

      (linkedEvents?.results || []).forEach((row: any) => {
        if (row.id) eventIdsToDelete.add(row.id);
      });

      // Also match by name & date range if it was an exam
      if (kalRow && kalRow.tipe === "ujian") {
        const matchingByName = await env.DB.prepare(
          "SELECT id FROM jadwal_ujian_event WHERE (nama_ujian = ? OR tanggal_mulai = ?) AND tahun_pelajaran = ?"
        )
          .bind(kalRow.keterangan, kalRow.tanggal_mulai, kalRow.tahun_pelajaran)
          .all<{ id: number }>();

        (matchingByName?.results || []).forEach((row: any) => {
          if (row.id) eventIdsToDelete.add(row.id);
        });
      }

      for (const evtId of eventIdsToDelete) {
        // 1. Delete all exam detail plotting (mapel, pengawas, ruang)
        await env.DB.prepare("DELETE FROM jadwal_ujian_detail WHERE event_id = ?").bind(evtId).run();
        // 2. Delete uniform sessions
        await env.DB.prepare("DELETE FROM jadwal_ujian_sesi WHERE event_id = ?").bind(evtId).run();
        // 3. Delete the exam event itself
        await env.DB.prepare("DELETE FROM jadwal_ujian_event WHERE id = ?").bind(evtId).run();
      }
    }

    if (d1Table === "jadwal_ujian_event") {
      const evtId = typeof id === "string" ? parseInt(id, 10) : id;
      // 1. Delete all exam detail plotting
      await env.DB.prepare("DELETE FROM jadwal_ujian_detail WHERE event_id = ?").bind(evtId).run();
      // 2. Delete uniform sessions
      await env.DB.prepare("DELETE FROM jadwal_ujian_sesi WHERE event_id = ?").bind(evtId).run();

      const evtRow = await env.DB.prepare("SELECT kalender_id FROM jadwal_ujian_event WHERE id = ?").bind(evtId).first<any>();
      if (evtRow && evtRow.kalender_id) {
        await env.DB.prepare("DELETE FROM kalender_pendidikan WHERE id = ?").bind(evtRow.kalender_id).run();
      }
    }

    if (d1Table === "soal_kisi_pengiriman" && env.R2) {
      const rowId = typeof id === "string" ? parseInt(id, 10) : id;
      const row = await env.DB.prepare(
        "SELECT file_soal_url, file_kisi_url FROM soal_kisi_pengiriman WHERE id = ?"
      )
        .bind(rowId)
        .first<{ file_soal_url: string | null; file_kisi_url: string | null }>();

      if (row) {
        const keysToDelete = [
          extractPersuratanR2Key(row.file_soal_url),
          extractPersuratanR2Key(row.file_kisi_url),
        ].filter((k): k is string => Boolean(k));
        if (keysToDelete.length > 0) {
          try {
            await env.R2.delete(keysToDelete);
          } catch {
            // Abaikan error R2 agar penghapusan record tetap lanjut
          }
        }
      }
    }

    let targetTable = d1Table;
    if (d1Table === "alumni" || d1Table === "mutasi_siswa") {
      targetTable = "data_siswa";
    }

    await env.DB.prepare(`DELETE FROM ${targetTable} WHERE id = ?`)
      .bind(typeof id === "string" ? parseInt(id) : id)
      .run();

    return jsonResponse({
      success: true,
      message: `Data successfully deleted from ${d1Table}`,
    });
  } catch (err: any) {
    console.error(`Database error in handleDeleteData on table ${d1Table}:`, err);
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}
