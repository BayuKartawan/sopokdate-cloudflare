-- Tambah kolom kode_verifikasi pada tabel surat_keluar untuk menyimpan kode QR TTD Elektronik
ALTER TABLE surat_keluar ADD COLUMN kode_verifikasi TEXT;

CREATE INDEX IF NOT EXISTS idx_surat_keluar_kode_verif ON surat_keluar(kode_verifikasi);
