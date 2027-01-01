import { jsonResponse, errorResponse, getCurrentAcademicYear } from "../utils";
import type { Env } from "../types";

export function getCurrentSemester(): "Ganjil" | "Genap" {
  const now = new Date();
  const month = now.getMonth() + 1;
  return month >= 7 ? "Ganjil" : "Genap";
}

let _jadwalSchemaChecked = false;
let _tapelSchemaChecked = false;

/**
 * Memastikan tabel pengaturan_tapel memiliki kolom is_active dan semester_aktif.
 */
export async function ensureTapelAktifSchema(env: Env): Promise<void> {
  if (_tapelSchemaChecked) return;

  try {
    const cols = await env.DB.prepare("PRAGMA table_info(pengaturan_tapel)").all();
    const colNames = new Set(
      (cols.results || []).map((r: any) => String(r.name).toLowerCase()),
    );

    if (!colNames.has("is_active")) {
      await env.DB.prepare(
        `ALTER TABLE pengaturan_tapel ADD COLUMN is_active INTEGER NOT NULL DEFAULT 0`,
      ).run();
    }
    if (!colNames.has("semester_aktif")) {
      await env.DB.prepare(
        `ALTER TABLE pengaturan_tapel ADD COLUMN semester_aktif TEXT NOT NULL DEFAULT 'Ganjil'`,
      ).run();
    }

    // Jika belum ada tapel yang aktif namun sudah ada data, aktifkan yang terbaru
    await env.DB.prepare(`
      UPDATE pengaturan_tapel
      SET is_active = 1
      WHERE id = (
        SELECT id FROM pengaturan_tapel ORDER BY tahun_pelajaran DESC LIMIT 1
      )
      AND NOT EXISTS (
        SELECT 1 FROM pengaturan_tapel WHERE is_active = 1
      )
    `).run();

    _tapelSchemaChecked = true;
  } catch (err) {
    console.error("Gagal migrasi skema pengaturan_tapel:", err);
  }
}

/**
 * Memastikan tabel kurikulum, alokasi_jam, jadwal_pelajaran, dan jadwal_slot_disabled
 * sudah memiliki kolom tahun_pelajaran & semester serta UNIQUE constraint per periode.
 * Data lama yang belum memiliki periode otomatis diisi ke periode berjalan.
 */
export async function ensureJadwalPeriodSchema(env: Env): Promise<void> {
  if (_jadwalSchemaChecked) return;

  const defaultTapel = getCurrentAcademicYear();
  const defaultSem = getCurrentSemester();

  try {
    // 0. Cek kurikulum
    const kurikulumCols = await env.DB.prepare("PRAGMA table_info(kurikulum)").all();
    const kurikulumColNames = new Set(
      (kurikulumCols.results || []).map((r: any) => String(r.name).toLowerCase()),
    );
    if (!kurikulumColNames.has("tahun_pelajaran")) {
      await env.DB.prepare(
        `ALTER TABLE kurikulum ADD COLUMN tahun_pelajaran TEXT NOT NULL DEFAULT ''`,
      ).run();
    }
    if (!kurikulumColNames.has("semester")) {
      await env.DB.prepare(
        `ALTER TABLE kurikulum ADD COLUMN semester TEXT NOT NULL DEFAULT ''`,
      ).run();
    }
    await env.DB.prepare(`
      UPDATE kurikulum
      SET
        tahun_pelajaran = COALESCE(
          NULLIF(tahun_pelajaran, ''),
          (
            SELECT aj.tahun_pelajaran FROM alokasi_jam aj
            WHERE aj.mapel_id = kurikulum.id AND aj.tahun_pelajaran IS NOT NULL AND aj.tahun_pelajaran != ''
            ORDER BY aj.tahun_pelajaran ASC, aj.semester ASC
            LIMIT 1
          ),
          (
            SELECT jp.tahun_pelajaran FROM jadwal_pelajaran jp
            WHERE jp.mapel_id = kurikulum.id AND jp.tahun_pelajaran IS NOT NULL AND jp.tahun_pelajaran != ''
            ORDER BY jp.tahun_pelajaran ASC, jp.semester ASC
            LIMIT 1
          ),
          ?
        ),
        semester = COALESCE(
          NULLIF(semester, ''),
          (
            SELECT aj.semester FROM alokasi_jam aj
            WHERE aj.mapel_id = kurikulum.id AND aj.semester IS NOT NULL AND aj.semester != ''
            ORDER BY aj.tahun_pelajaran ASC, aj.semester ASC
            LIMIT 1
          ),
          (
            SELECT jp.semester FROM jadwal_pelajaran jp
            WHERE jp.mapel_id = kurikulum.id AND jp.semester IS NOT NULL AND jp.semester != ''
            ORDER BY jp.tahun_pelajaran ASC, jp.semester ASC
            LIMIT 1
          ),
          ?
        )
      WHERE tahun_pelajaran IS NULL OR tahun_pelajaran = '' OR semester IS NULL OR semester = ''
    `)
      .bind(defaultTapel, defaultSem)
      .run();
    await env.DB.prepare(
      `CREATE INDEX IF NOT EXISTS idx_kurikulum_periode ON kurikulum(tahun_pelajaran, semester)`,
    ).run();

    // 1. Cek alokasi_jam
    const alokasiCols = await env.DB.prepare("PRAGMA table_info(alokasi_jam)").all();
    const alokasiColNames = new Set(
      (alokasiCols.results || []).map((r: any) => String(r.name).toLowerCase()),
    );
    if (!alokasiColNames.has("tahun_pelajaran")) {
      await env.DB.prepare(
        `ALTER TABLE alokasi_jam ADD COLUMN tahun_pelajaran TEXT NOT NULL DEFAULT ''`,
      ).run();
    }
    if (!alokasiColNames.has("semester")) {
      await env.DB.prepare(
        `ALTER TABLE alokasi_jam ADD COLUMN semester TEXT NOT NULL DEFAULT ''`,
      ).run();
    }
    await env.DB.prepare(
      `UPDATE alokasi_jam SET tahun_pelajaran = ? WHERE tahun_pelajaran IS NULL OR tahun_pelajaran = ''`,
    )
      .bind(defaultTapel)
      .run();
    await env.DB.prepare(
      `UPDATE alokasi_jam SET semester = ? WHERE semester IS NULL OR semester = ''`,
    )
      .bind(defaultSem)
      .run();
    await env.DB.prepare(
      `CREATE INDEX IF NOT EXISTS idx_alokasi_periode ON alokasi_jam(tahun_pelajaran, semester)`,
    ).run();

    // 2. Cek jadwal_pelajaran (butuh rebuild jika UNIQUE belum per periode)
    const jadwalMaster = await env.DB.prepare(
      `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'jadwal_pelajaran'`,
    ).first<{ sql: string }>();
    const jadwalSql = (jadwalMaster?.sql || "").toLowerCase();
    const hasScopedUnique =
      jadwalSql.includes("tahun_pelajaran") &&
      jadwalSql.includes("semester") &&
      jadwalSql.includes("unique(tahun_pelajaran, semester, kelas_id, hari, jam_ke)");

    if (!hasScopedUnique) {
      const jadwalCols = await env.DB.prepare("PRAGMA table_info(jadwal_pelajaran)").all();
      const jadwalColNames = new Set(
        (jadwalCols.results || []).map((r: any) => String(r.name).toLowerCase()),
      );
      const hasTapel = jadwalColNames.has("tahun_pelajaran");
      const hasSem = jadwalColNames.has("semester");

      await env.DB.prepare("PRAGMA foreign_keys = OFF").run();
      try {
        await env.DB.prepare("DROP TABLE IF EXISTS jadwal_pelajaran_new").run();
        await env.DB.prepare(`
          CREATE TABLE jadwal_pelajaran_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tahun_pelajaran TEXT NOT NULL DEFAULT '',
            semester TEXT NOT NULL DEFAULT '',
            alokasi_id INTEGER NOT NULL,
            kelas_id TEXT NOT NULL,
            guru_id INTEGER NOT NULL,
            mapel_id INTEGER NOT NULL,
            hari TEXT NOT NULL,
            jam_ke INTEGER NOT NULL,
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (alokasi_id) REFERENCES alokasi_jam(id) ON DELETE CASCADE,
            FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
            FOREIGN KEY (guru_id) REFERENCES data_gtk(id) ON DELETE CASCADE,
            FOREIGN KEY (mapel_id) REFERENCES kurikulum(id) ON DELETE CASCADE,
            UNIQUE(tahun_pelajaran, semester, kelas_id, hari, jam_ke),
            UNIQUE(tahun_pelajaran, semester, guru_id, hari, jam_ke)
          )
        `).run();

        const tapelExpr = hasTapel
          ? `CASE WHEN tahun_pelajaran IS NULL OR tahun_pelajaran = '' THEN ? ELSE tahun_pelajaran END`
          : `?`;
        const semExpr = hasSem
          ? `CASE WHEN semester IS NULL OR semester = '' THEN ? ELSE semester END`
          : `?`;

        await env.DB.prepare(`
          INSERT OR IGNORE INTO jadwal_pelajaran_new (
            id, tahun_pelajaran, semester, alokasi_id, kelas_id, guru_id, mapel_id, hari, jam_ke, created_at, updated_at
          )
          SELECT
            id, ${tapelExpr}, ${semExpr}, alokasi_id, kelas_id, guru_id, mapel_id, hari, jam_ke, created_at, updated_at
          FROM jadwal_pelajaran
        `)
          .bind(defaultTapel, defaultSem)
          .run();

        await env.DB.prepare("DROP TABLE jadwal_pelajaran").run();
        await env.DB.prepare("ALTER TABLE jadwal_pelajaran_new RENAME TO jadwal_pelajaran").run();
        await env.DB.prepare(
          `CREATE INDEX IF NOT EXISTS idx_jadwal_kelas_hari ON jadwal_pelajaran(kelas_id, hari)`,
        ).run();
        await env.DB.prepare(
          `CREATE INDEX IF NOT EXISTS idx_jadwal_guru_hari ON jadwal_pelajaran(guru_id, hari)`,
        ).run();
        await env.DB.prepare(
          `CREATE INDEX IF NOT EXISTS idx_jadwal_periode ON jadwal_pelajaran(tahun_pelajaran, semester)`,
        ).run();
      } finally {
        await env.DB.prepare("PRAGMA foreign_keys = ON").run();
      }
    }

    // 3. Cek jadwal_slot_disabled
    const disabledMaster = await env.DB.prepare(
      `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'jadwal_slot_disabled'`,
    ).first<{ sql: string }>();
    const disabledSql = (disabledMaster?.sql || "").toLowerCase();
    const disabledHasScoped =
      disabledSql.includes("tahun_pelajaran") &&
      disabledSql.includes("semester") &&
      disabledSql.includes("unique(tahun_pelajaran, semester, kelas_id, hari, jam_ke)");

    if (!disabledHasScoped) {
      const disabledCols = await env.DB.prepare("PRAGMA table_info(jadwal_slot_disabled)").all();
      const disabledColNames = new Set(
        (disabledCols.results || []).map((r: any) => String(r.name).toLowerCase()),
      );
      const hasTapel = disabledColNames.has("tahun_pelajaran");
      const hasSem = disabledColNames.has("semester");

      await env.DB.prepare("PRAGMA foreign_keys = OFF").run();
      try {
        await env.DB.prepare("DROP TABLE IF EXISTS jadwal_slot_disabled_new").run();
        await env.DB.prepare(`
          CREATE TABLE jadwal_slot_disabled_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tahun_pelajaran TEXT NOT NULL DEFAULT '',
            semester TEXT NOT NULL DEFAULT '',
            kelas_id TEXT NOT NULL,
            hari TEXT NOT NULL,
            jam_ke INTEGER NOT NULL,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
            UNIQUE(tahun_pelajaran, semester, kelas_id, hari, jam_ke)
          )
        `).run();

        const tapelExpr = hasTapel
          ? `CASE WHEN tahun_pelajaran IS NULL OR tahun_pelajaran = '' THEN ? ELSE tahun_pelajaran END`
          : `?`;
        const semExpr = hasSem
          ? `CASE WHEN semester IS NULL OR semester = '' THEN ? ELSE semester END`
          : `?`;

        await env.DB.prepare(`
          INSERT OR IGNORE INTO jadwal_slot_disabled_new (
            id, tahun_pelajaran, semester, kelas_id, hari, jam_ke, created_at
          )
          SELECT
            id, ${tapelExpr}, ${semExpr}, kelas_id, hari, jam_ke, created_at
          FROM jadwal_slot_disabled
        `)
          .bind(defaultTapel, defaultSem)
          .run();

        await env.DB.prepare("DROP TABLE jadwal_slot_disabled").run();
        await env.DB.prepare("ALTER TABLE jadwal_slot_disabled_new RENAME TO jadwal_slot_disabled").run();
        await env.DB.prepare(
          `CREATE INDEX IF NOT EXISTS idx_slot_disabled_kelas ON jadwal_slot_disabled(kelas_id)`,
        ).run();
      } finally {
        await env.DB.prepare("PRAGMA foreign_keys = ON").run();
      }
    }

    _jadwalSchemaChecked = true;
  } catch (err) {
    console.error("Gagal migrasi skema multi-semester jadwal:", err);
  }
}

/**
 * PUT /api/pengaturan-tapel/aktif
 * Menetapkan tahun pelajaran & semester aktif resmi madrasah secara atomik.
 */
export async function handleSetActiveTapel(request: Request, env: Env): Promise<Response> {
  await ensureTapelAktifSchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body", 400);
  }

  const tahunPelajaran = String(body?.tahun_pelajaran || "").trim();
  const semesterAktif = String(body?.semester_aktif || "").trim();

  if (!tahunPelajaran || !/^\d{4}\/\d{4}$/.test(tahunPelajaran)) {
    return errorResponse("Format tahun_pelajaran harus YYYY/YYYY (contoh: 2026/2027)", 400);
  }
  if (semesterAktif !== "Ganjil" && semesterAktif !== "Genap") {
    return errorResponse("semester_aktif harus 'Ganjil' atau 'Genap'", 400);
  }

  try {
    const existing = await env.DB.prepare(
      `SELECT id FROM pengaturan_tapel WHERE tahun_pelajaran = ?`,
    )
      .bind(tahunPelajaran)
      .first<{ id: number }>();

    const statements = [
      env.DB.prepare(`UPDATE pengaturan_tapel SET is_active = 0, updated_at = datetime('now')`),
    ];

    if (existing) {
      statements.push(
        env.DB.prepare(
          `UPDATE pengaturan_tapel
           SET is_active = 1, semester_aktif = ?, updated_at = datetime('now')
           WHERE id = ?`,
        ).bind(semesterAktif, existing.id),
      );
    } else {
      statements.push(
        env.DB.prepare(
          `INSERT INTO pengaturan_tapel (tahun_pelajaran, hari_libur_mingguan, is_active, semester_aktif)
           VALUES (?, 0, 1, ?)`,
        ).bind(tahunPelajaran, semesterAktif),
      );
    }

    await env.DB.batch(statements);

    return jsonResponse({
      success: true,
      message: `Periode aktif berhasil diubah ke ${tahunPelajaran} (${semesterAktif})`,
      tahun_pelajaran: tahunPelajaran,
      semester_aktif: semesterAktif,
    });
  } catch (err: any) {
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}

/**
 * POST /api/jadwal/clone
 * Menyalin kurikulum, alokasi_jam, jadwal_pelajaran, dan jadwal_slot_disabled dari periode sumber ke periode target.
 * Melakukan remapping mapel_id agar periode baru tidak bergantung pada baris kurikulum periode lama.
 */
export async function handleCloneJadwal(request: Request, env: Env): Promise<Response> {
  await ensureJadwalPeriodSchema(env);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body", 400);
  }

  const sourceTapel = String(body?.source_tahun_pelajaran || "").trim();
  const sourceSem = String(body?.source_semester || "").trim();
  const targetTapel = String(body?.target_tahun_pelajaran || "").trim();
  const targetSem = String(body?.target_semester || "").trim();
  const mode = String(body?.mode || "all"); // "all" | "kurikulum" | "alokasi" | "jadwal"
  const overwrite = Boolean(body?.overwrite);

  if (!sourceTapel || !sourceSem || !targetTapel || !targetSem) {
    return errorResponse("Periode sumber dan target (tahun_pelajaran & semester) wajib diisi", 400);
  }

  if (sourceTapel === targetTapel && sourceSem === targetSem) {
    return errorResponse("Periode sumber dan target tidak boleh sama", 400);
  }

  const makeMapelKey = (nama: any, tingkat: any) =>
    `${String(nama || "").trim().toLowerCase()}__${String(tingkat || "").trim().toLowerCase()}`;

  try {
    if (overwrite) {
      if (mode === "all" || mode === "jadwal") {
        await env.DB.prepare(
          `DELETE FROM jadwal_pelajaran WHERE tahun_pelajaran = ? AND semester = ?`,
        )
          .bind(targetTapel, targetSem)
          .run();
        await env.DB.prepare(
          `DELETE FROM jadwal_slot_disabled WHERE tahun_pelajaran = ? AND semester = ?`,
        )
          .bind(targetTapel, targetSem)
          .run();
      }
      if (mode === "all" || mode === "alokasi") {
        await env.DB.prepare(
          `DELETE FROM alokasi_jam WHERE tahun_pelajaran = ? AND semester = ?`,
        )
          .bind(targetTapel, targetSem)
          .run();
      }
      if (mode === "all" || mode === "kurikulum") {
        // Hapus alokasi/jadwal target dulu jika overwrite kurikulum agar tidak menyisakan orphan
        if (mode === "kurikulum") {
          await env.DB.prepare(
            `DELETE FROM jadwal_pelajaran WHERE tahun_pelajaran = ? AND semester = ?`,
          )
            .bind(targetTapel, targetSem)
            .run();
          await env.DB.prepare(
            `DELETE FROM alokasi_jam WHERE tahun_pelajaran = ? AND semester = ?`,
          )
            .bind(targetTapel, targetSem)
            .run();
        }
        await env.DB.prepare(
          `DELETE FROM kurikulum WHERE tahun_pelajaran = ? AND semester = ?`,
        )
          .bind(targetTapel, targetSem)
          .run();
      }
    }

    // 0. Sinkronkan & petakan kurikulum (old_mapel_id -> new_mapel_id)
    const sourceKurikulumRes = await env.DB.prepare(
      `SELECT * FROM kurikulum WHERE tahun_pelajaran = ? AND semester = ?`,
    )
      .bind(sourceTapel, sourceSem)
      .all<any>();
    const sourceKurikulumList = sourceKurikulumRes.results || [];

    const targetKurikulumRes = await env.DB.prepare(
      `SELECT * FROM kurikulum WHERE tahun_pelajaran = ? AND semester = ?`,
    )
      .bind(targetTapel, targetSem)
      .all<any>();
    const targetKurikulumMap = new Map<string, number>();
    for (const row of targetKurikulumRes.results || []) {
      targetKurikulumMap.set(makeMapelKey(row.nama_mapel, row.tingkat), Number(row.id));
    }

    const mapelIdMap = new Map<number, number>();
    let copiedKurikulum = 0;

    for (const srcK of sourceKurikulumList) {
      const kKey = makeMapelKey(srcK.nama_mapel, srcK.tingkat);
      let targetMapelId = targetKurikulumMap.get(kKey);

      if (!targetMapelId) {
        const insK = await env.DB.prepare(
          `INSERT INTO kurikulum (tahun_pelajaran, semester, nama_mapel, kode_mapel, alokasi_jam, tingkat)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
          .bind(
            targetTapel,
            targetSem,
            srcK.nama_mapel,
            srcK.kode_mapel || "",
            Number(srcK.alokasi_jam || 0),
            srcK.tingkat || "",
          )
          .run();
        targetMapelId = Number(insK.meta?.last_row_id);
        targetKurikulumMap.set(kKey, targetMapelId);
        copiedKurikulum++;
      }

      mapelIdMap.set(Number(srcK.id), targetMapelId);
    }

    if (mode === "kurikulum") {
      if (sourceKurikulumList.length === 0) {
        return errorResponse(
          `Tidak ada data kurikulum pada periode ${sourceTapel} (${sourceSem})`,
          404,
        );
      }

      return jsonResponse({
        success: true,
        message: `Berhasil menyalin kurikulum dari ${sourceTapel} (${sourceSem}) ke ${targetTapel} (${targetSem})`,
        copied_kurikulum: copiedKurikulum,
        copied_alokasi: 0,
        copied_jadwal: 0,
        copied_disabled: 0,
      });
    }

    // 1. Ambil alokasi sumber dan target
    const sourceAlokasiRes = await env.DB.prepare(
      `SELECT * FROM alokasi_jam WHERE tahun_pelajaran = ? AND semester = ?`,
    )
      .bind(sourceTapel, sourceSem)
      .all<any>();
    const sourceAlokasiList = sourceAlokasiRes.results || [];

    if (sourceAlokasiList.length === 0) {
      return errorResponse(
        `Tidak ada data alokasi/jadwal pada periode ${sourceTapel} (${sourceSem})`,
        404,
      );
    }

    const targetAlokasiRes = await env.DB.prepare(
      `SELECT * FROM alokasi_jam WHERE tahun_pelajaran = ? AND semester = ?`,
    )
      .bind(targetTapel, targetSem)
      .all<any>();
    const targetAlokasiMap = new Map<string, number>();
    for (const row of targetAlokasiRes.results || []) {
      targetAlokasiMap.set(`${row.kelas_id}_${row.mapel_id}_${row.guru_id}`, Number(row.id));
    }

    const alokasiIdMap = new Map<number, number>();
    let copiedAlokasi = 0;

    for (const src of sourceAlokasiList) {
      const mappedMapelId = mapelIdMap.get(Number(src.mapel_id)) || Number(src.mapel_id);
      const key = `${src.kelas_id}_${mappedMapelId}_${src.guru_id}`;
      let targetId = targetAlokasiMap.get(key);

      if (!targetId) {
        const ins = await env.DB.prepare(
          `INSERT INTO alokasi_jam (tahun_pelajaran, semester, kelas_id, mapel_id, guru_id, jam_mengajar)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
          .bind(
            targetTapel,
            targetSem,
            src.kelas_id,
            mappedMapelId,
            Number(src.guru_id),
            Number(src.jam_mengajar),
          )
          .run();
        targetId = Number(ins.meta?.last_row_id);
        targetAlokasiMap.set(key, targetId);
        copiedAlokasi++;
      }

      alokasiIdMap.set(Number(src.id), targetId);
    }

    let copiedJadwal = 0;
    let copiedDisabled = 0;

    if (mode === "all" || mode === "jadwal") {
      const sourceJadwalRes = await env.DB.prepare(
        `SELECT * FROM jadwal_pelajaran WHERE tahun_pelajaran = ? AND semester = ?`,
      )
        .bind(sourceTapel, sourceSem)
        .all<any>();

      for (const sch of sourceJadwalRes.results || []) {
        const mappedMapelId = mapelIdMap.get(Number(sch.mapel_id)) || Number(sch.mapel_id);
        const mappedAlokasiId =
          alokasiIdMap.get(Number(sch.alokasi_id)) ||
          targetAlokasiMap.get(`${sch.kelas_id}_${mappedMapelId}_${sch.guru_id}`);
        if (!mappedAlokasiId) continue;

        const res = await env.DB.prepare(
          `INSERT OR IGNORE INTO jadwal_pelajaran
           (tahun_pelajaran, semester, alokasi_id, kelas_id, guru_id, mapel_id, hari, jam_ke)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
          .bind(
            targetTapel,
            targetSem,
            mappedAlokasiId,
            sch.kelas_id,
            Number(sch.guru_id),
            mappedMapelId,
            sch.hari,
            Number(sch.jam_ke),
          )
          .run();
        if (res.meta?.changes && res.meta.changes > 0) {
          copiedJadwal++;
        }
      }

      const sourceDisabledRes = await env.DB.prepare(
        `SELECT * FROM jadwal_slot_disabled WHERE tahun_pelajaran = ? AND semester = ?`,
      )
        .bind(sourceTapel, sourceSem)
        .all<any>();

      for (const slot of sourceDisabledRes.results || []) {
        const res = await env.DB.prepare(
          `INSERT OR IGNORE INTO jadwal_slot_disabled
           (tahun_pelajaran, semester, kelas_id, hari, jam_ke)
           VALUES (?, ?, ?, ?, ?)`,
        )
          .bind(targetTapel, targetSem, slot.kelas_id, slot.hari, Number(slot.jam_ke))
          .run();
        if (res.meta?.changes && res.meta.changes > 0) {
          copiedDisabled++;
        }
      }
    }

    return jsonResponse({
      success: true,
      message: `Berhasil menyalin data dari ${sourceTapel} (${sourceSem}) ke ${targetTapel} (${targetSem})`,
      copied_kurikulum: copiedKurikulum,
      copied_alokasi: copiedAlokasi,
      copied_jadwal: copiedJadwal,
      copied_disabled: copiedDisabled,
    });
  } catch (err: any) {
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}
