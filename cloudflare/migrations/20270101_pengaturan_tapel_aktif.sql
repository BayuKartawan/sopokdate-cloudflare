-- Migrasi: Tambah penanda periode aktif pada pengaturan_tapel
-- Menambahkan kolom is_active dan semester_aktif untuk kontrol periode global madrasah.

ALTER TABLE pengaturan_tapel ADD COLUMN is_active INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pengaturan_tapel ADD COLUMN semester_aktif TEXT NOT NULL DEFAULT 'Ganjil';

-- Jika belum ada tapel yang aktif, aktifkan baris dengan tahun_pelajaran terbaru
UPDATE pengaturan_tapel
SET is_active = 1
WHERE id = (
  SELECT id FROM pengaturan_tapel ORDER BY tahun_pelajaran DESC LIMIT 1
)
AND NOT EXISTS (
  SELECT 1 FROM pengaturan_tapel WHERE is_active = 1
);
