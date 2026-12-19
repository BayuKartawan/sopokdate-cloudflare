import { jsonResponse, errorResponse, getCurrentAcademicYear } from "../utils";
import type { Env } from "../types";

export function getCurrentSemester(): "Ganjil" | "Genap" {
  const now = new Date();
  const month = now.getMonth() + 1;
  return month >= 7 ? "Ganjil" : "Genap";
}

let _jadwalSchemaChecked = false;

/**
 * Memastikan tabel alokasi_jam, jadwal_pelajaran, dan jadwal_slot_disabled
 * sudah memiliki kolom tahun_pelajaran & semester serta UNIQUE constraint per periode.
 * Data lama yang belum memiliki periode otomatis diisi ke periode berjalan.
 */
export async function ensureJadwalPeriodSchema(env: Env): Promise<void> {
  if (_jadwalSchemaChecked) return;

  const defaultTapel = getCurrentAcademicYear();
  const defaultSem = getCurrentSemester();

  try {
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
 * POST /api/jadwal/clone
 * Menyalin alokasi_jam, jadwal_pelajaran, dan jadwal_slot_disabled dari periode sumber ke periode target.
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
  const mode = String(body?.mode || "all"); // "all" | "alokasi" | "jadwal"
  const overwrite = Boolean(body?.overwrite);

  if (!sourceTapel || !sourceSem || !targetTapel || !targetSem) {
    return errorResponse("Periode sumber dan target (tahun_pelajaran & semester) wajib diisi", 400);
  }

  if (sourceTapel === targetTapel && sourceSem === targetSem) {
    return errorResponse("Periode sumber dan target tidak boleh sama", 400);
  }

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
      const key = `${src.kelas_id}_${src.mapel_id}_${src.guru_id}`;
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
            Number(src.mapel_id),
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
        const mappedAlokasiId =
          alokasiIdMap.get(Number(sch.alokasi_id)) ||
          targetAlokasiMap.get(`${sch.kelas_id}_${sch.mapel_id}_${sch.guru_id}`);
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
            Number(sch.mapel_id),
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
      copied_alokasi: copiedAlokasi,
      copied_jadwal: copiedJadwal,
      copied_disabled: copiedDisabled,
    });
  } catch (err: any) {
    return errorResponse(`Database error: ${err.message}`, 500);
  }
}
