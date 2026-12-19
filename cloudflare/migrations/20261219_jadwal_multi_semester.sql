-- ============================================================================
-- Migrasi D1: Jadwal Reguler Multi-Semester & Arsip Periode
-- Tanggal : 2026-12-19
-- Deskripsi:
--   1. Menambahkan kolom tahun_pelajaran & semester pada alokasi_jam
--   2. Rebuild jadwal_pelajaran dengan tahun_pelajaran, semester, & UNIQUE per periode
--   3. Rebuild jadwal_slot_disabled dengan tahun_pelajaran, semester, & UNIQUE per periode
--   4. Mengisi (backfill) data lama dengan periode berjalan: 2026/2027 - Ganjil
--      (Sesuaikan nilai '2026/2027' dan 'Ganjil' di bawah jika periode aktif berbeda)
--
-- Cara menjalankan ke D1 remote (dari folder cloudflare/):
--   pnpm db:migrate
--   atau: npx wrangler d1 execute sopokdate-db --remote --file=./migrations/20261219_jadwal_multi_semester.sql
--
-- Catatan:
--   - File ini hanya perlu dijalankan SATU KALI pada database yang masih memakai skema lama.
--   - Jika kolom tahun_pelajaran / semester sudah ada di alokasi_jam, lewati bagian 1 (ALTER TABLE).
-- ============================================================================

PRAGMA foreign_keys = OFF;

-- ----------------------------------------------------------------------------
-- 1. Tabel alokasi_jam
-- ----------------------------------------------------------------------------
ALTER TABLE alokasi_jam ADD COLUMN tahun_pelajaran TEXT NOT NULL DEFAULT '';
ALTER TABLE alokasi_jam ADD COLUMN semester TEXT NOT NULL DEFAULT '';

UPDATE alokasi_jam
SET tahun_pelajaran = '2026/2027'
WHERE tahun_pelajaran IS NULL OR tahun_pelajaran = '';

UPDATE alokasi_jam
SET semester = 'Ganjil'
WHERE semester IS NULL OR semester = '';

CREATE INDEX IF NOT EXISTS idx_alokasi_periode
  ON alokasi_jam(tahun_pelajaran, semester);

-- ----------------------------------------------------------------------------
-- 2. Tabel jadwal_pelajaran (rebuild untuk mengubah UNIQUE constraint per periode)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS jadwal_pelajaran_new;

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
);

INSERT OR IGNORE INTO jadwal_pelajaran_new (
  id, tahun_pelajaran, semester, alokasi_id, kelas_id, guru_id, mapel_id, hari, jam_ke, created_at, updated_at
)
SELECT
  id, '2026/2027', 'Ganjil', alokasi_id, kelas_id, guru_id, mapel_id, hari, jam_ke, created_at, updated_at
FROM jadwal_pelajaran;

DROP TABLE jadwal_pelajaran;
ALTER TABLE jadwal_pelajaran_new RENAME TO jadwal_pelajaran;

CREATE INDEX IF NOT EXISTS idx_jadwal_kelas_hari
  ON jadwal_pelajaran(kelas_id, hari);
CREATE INDEX IF NOT EXISTS idx_jadwal_guru_hari
  ON jadwal_pelajaran(guru_id, hari);
CREATE INDEX IF NOT EXISTS idx_jadwal_periode
  ON jadwal_pelajaran(tahun_pelajaran, semester);

-- ----------------------------------------------------------------------------
-- 3. Tabel jadwal_slot_disabled (rebuild untuk mengubah UNIQUE constraint per periode)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS jadwal_slot_disabled_new;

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
);

INSERT OR IGNORE INTO jadwal_slot_disabled_new (
  id, tahun_pelajaran, semester, kelas_id, hari, jam_ke, created_at
)
SELECT
  id, '2026/2027', 'Ganjil', kelas_id, hari, jam_ke, created_at
FROM jadwal_slot_disabled;

DROP TABLE jadwal_slot_disabled;
ALTER TABLE jadwal_slot_disabled_new RENAME TO jadwal_slot_disabled;

CREATE INDEX IF NOT EXISTS idx_slot_disabled_kelas
  ON jadwal_slot_disabled(kelas_id);

PRAGMA foreign_keys = ON;
