-- Migration: Ganti kolom teks juknis pada edm_tahun_anggaran menjadi metadata file PDF di Cloudflare R2

ALTER TABLE edm_tahun_anggaran ADD COLUMN juknis_r2_key TEXT;
ALTER TABLE edm_tahun_anggaran ADD COLUMN juknis_file_name TEXT;
ALTER TABLE edm_tahun_anggaran ADD COLUMN juknis_file_size INTEGER;
ALTER TABLE edm_tahun_anggaran DROP COLUMN juknis;
