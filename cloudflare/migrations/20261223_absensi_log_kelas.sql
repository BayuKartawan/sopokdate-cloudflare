-- ============================================================================
-- Migrasi D1: Tabel Ringkasan absensi_log_kelas untuk Optimasi Rows Read
-- Tanggal : 2026-12-23
-- Deskripsi:
--   1. Membuat tabel absensi_log_kelas (1 baris per tahun_pelajaran, semester,
--      kelas_id, tanggal) menggunakan WITHOUT ROWID agar sangat hemat rows read.
--   2. Menambahkan index untuk query daftar tanggal absensi terkirim per kelas.
--   3. Menambahkan SQLite TRIGGER (INSERT, UPDATE, DELETE) agar absensi_log_kelas
--      selalu sinkron otomatis dari semua jalur tulis/hapus ke absensi_siswa.
--   4. Mengisi (backfill) data historis dari tabel absensi_siswa.
--
-- Cara menjalankan ke D1 remote (dari folder cloudflare/):
--   npx wrangler d1 execute sopokdate-db --remote --file=./migrations/20261223_absensi_log_kelas.sql
--
-- Cara menjalankan ke D1 lokal (dari folder cloudflare/):
--   npx wrangler d1 execute sopokdate-db --local --file=./migrations/20261223_absensi_log_kelas.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tabel Ringkasan Harian per Kelas
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS absensi_log_kelas (
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  PRIMARY KEY (tahun_pelajaran, semester, kelas_id, tanggal)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_absensi_log_kelas_tapel_tgl
  ON absensi_log_kelas(kelas_id, tahun_pelajaran, tanggal);

-- ----------------------------------------------------------------------------
-- 2. Trigger Sinkronisasi Otomatis dari absensi_siswa -> absensi_log_kelas
-- ----------------------------------------------------------------------------
CREATE TRIGGER IF NOT EXISTS trg_absensi_log_after_insert
AFTER INSERT ON absensi_siswa
BEGIN
  INSERT OR IGNORE INTO absensi_log_kelas (tahun_pelajaran, semester, kelas_id, tanggal)
  VALUES (NEW.tahun_pelajaran, NEW.semester, NEW.kelas_id, NEW.tanggal);
END;

CREATE TRIGGER IF NOT EXISTS trg_absensi_log_after_update
AFTER UPDATE OF tahun_pelajaran, semester, kelas_id, tanggal ON absensi_siswa
WHEN (
  OLD.tahun_pelajaran != NEW.tahun_pelajaran
  OR OLD.semester != NEW.semester
  OR OLD.kelas_id != NEW.kelas_id
  OR OLD.tanggal != NEW.tanggal
)
BEGIN
  INSERT OR IGNORE INTO absensi_log_kelas (tahun_pelajaran, semester, kelas_id, tanggal)
  VALUES (NEW.tahun_pelajaran, NEW.semester, NEW.kelas_id, NEW.tanggal);
  DELETE FROM absensi_log_kelas
  WHERE tahun_pelajaran = OLD.tahun_pelajaran
    AND semester = OLD.semester
    AND kelas_id = OLD.kelas_id
    AND tanggal = OLD.tanggal
    AND NOT EXISTS (
      SELECT 1 FROM absensi_siswa
      WHERE tahun_pelajaran = OLD.tahun_pelajaran
        AND semester = OLD.semester
        AND kelas_id = OLD.kelas_id
        AND tanggal = OLD.tanggal
    );
END;

CREATE TRIGGER IF NOT EXISTS trg_absensi_log_after_delete
AFTER DELETE ON absensi_siswa
BEGIN
  DELETE FROM absensi_log_kelas
  WHERE tahun_pelajaran = OLD.tahun_pelajaran
    AND semester = OLD.semester
    AND kelas_id = OLD.kelas_id
    AND tanggal = OLD.tanggal
    AND NOT EXISTS (
      SELECT 1 FROM absensi_siswa
      WHERE tahun_pelajaran = OLD.tahun_pelajaran
        AND semester = OLD.semester
        AND kelas_id = OLD.kelas_id
        AND tanggal = OLD.tanggal
    );
END;

-- ----------------------------------------------------------------------------
-- 3. Backfill Data Historis (aman dijalankan ulang karena INSERT OR IGNORE)
-- ----------------------------------------------------------------------------
INSERT OR IGNORE INTO absensi_log_kelas (tahun_pelajaran, semester, kelas_id, tanggal)
SELECT DISTINCT tahun_pelajaran, semester, kelas_id, tanggal
FROM absensi_siswa;
