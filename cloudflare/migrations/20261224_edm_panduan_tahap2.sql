-- Migration: Panduan Bukti Fisik EDM Tahap 2
-- 1. Tambah kolom bukti_no pada edm_bukti_file untuk tag file ke nomor poin bukti
-- 2. Tambah tabel edm_template_override untuk kelola tautan template/contoh per tahun anggaran

ALTER TABLE edm_bukti_file ADD COLUMN bukti_no INTEGER;

CREATE TABLE IF NOT EXISTS edm_template_override (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_anggaran_id INTEGER NOT NULL,
  kode_soal TEXT NOT NULL,
  bukti_no INTEGER NOT NULL,
  template_url TEXT,
  contoh_url TEXT,
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (tahun_anggaran_id) REFERENCES edm_tahun_anggaran(id) ON DELETE CASCADE,
  UNIQUE(tahun_anggaran_id, kode_soal, bukti_no)
);

CREATE INDEX IF NOT EXISTS idx_edm_template_override_tahun
  ON edm_template_override(tahun_anggaran_id);
