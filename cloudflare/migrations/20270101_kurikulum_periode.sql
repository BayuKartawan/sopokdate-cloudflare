-- Migrasi: Pisahkan kurikulum per tahun_pelajaran & semester
-- Agar perubahan nama mapel / JP mingguan di semester baru tidak mengubah arsip semester lalu.

ALTER TABLE kurikulum ADD COLUMN tahun_pelajaran TEXT NOT NULL DEFAULT '';
ALTER TABLE kurikulum ADD COLUMN semester TEXT NOT NULL DEFAULT '';

-- Backfill aman: cocokkan periode kurikulum lama dengan alokasi_jam / jadwal_pelajaran yang merujuknya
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
    ''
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
    ''
  )
WHERE tahun_pelajaran IS NULL OR tahun_pelajaran = '' OR semester IS NULL OR semester = '';

CREATE INDEX IF NOT EXISTS idx_kurikulum_periode ON kurikulum(tahun_pelajaran, semester);
