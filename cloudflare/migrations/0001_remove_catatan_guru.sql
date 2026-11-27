-- Migration: Hapus kolom catatan_guru dari soal_kisi_pengiriman & keterangan dari soal_kisi_setting
-- Eksekusi lokal: npx wrangler d1 execute sopokdate-db --file=migrations/0001_remove_catatan_guru.sql --local
-- Eksekusi remote: npx wrangler d1 execute sopokdate-db --file=migrations/0001_remove_catatan_guru.sql --remote (atau npx wrangler d1 migrations apply sopokdate-db --remote)

ALTER TABLE soal_kisi_pengiriman DROP COLUMN catatan_guru;
ALTER TABLE soal_kisi_setting DROP COLUMN keterangan;
