-- ============================================================================
-- Migrasi D1: Tambah kolom role pada tabel operator (Akun Madrasah)
-- Tanggal : 2026-12-23
-- Deskripsi:
--   Menambahkan kolom role (Operator, Kamad, Bendahara) agar beberapa akun
--   madrasah pada aplikasi yang sama dapat dibedakan perannya.
--
-- Cara menjalankan ke D1 remote (dari folder cloudflare/):
--   npx wrangler d1 execute sopokdate-db --remote --file=./migrations/20261223_operator_role.sql
--
-- Cara menjalankan ke D1 lokal (dari folder cloudflare/):
--   npx wrangler d1 execute sopokdate-db --local --file=./migrations/20261223_operator_role.sql
-- ============================================================================

ALTER TABLE operator ADD COLUMN role TEXT;
