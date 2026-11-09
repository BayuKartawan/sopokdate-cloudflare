const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const dbPath = path.resolve(__dirname, '../.wrangler/state/v3/d1/miniflare-D1DatabaseObject/316b746cb6668ee144e0d20e83c4eb83e7e932a2fca66db9d5e58226d4726803.sqlite');

if (!fs.existsSync(dbPath)) {
  console.error('Local SQLite database not found at:', dbPath);
  process.exit(1);
}

const db = new DatabaseSync(dbPath);

const sql = `
-- 1. Agenda / Event Ujian
CREATE TABLE IF NOT EXISTS jadwal_ujian_event (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama_ujian TEXT NOT NULL,
  jenis_ujian TEXT NOT NULL,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  tanggal_mulai TEXT NOT NULL,
  tanggal_selesai TEXT NOT NULL,
  status TEXT DEFAULT 'aktif',
  keterangan TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ujian_event_tapel ON jadwal_ujian_event(tahun_pelajaran, semester);

-- 2. Master Sesi Jam Ujian (Jam Seragam)
CREATE TABLE IF NOT EXISTS jadwal_ujian_sesi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  sesi_ke INTEGER NOT NULL,
  nama_sesi TEXT NOT NULL,
  jam_mulai TEXT NOT NULL,
  jam_selesai TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES jadwal_ujian_event(id) ON DELETE CASCADE,
  UNIQUE(event_id, sesi_ke)
);

-- 3. Detail Item Jadwal Ujian
CREATE TABLE IF NOT EXISTS jadwal_ujian_detail (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  tanggal TEXT NOT NULL,
  hari TEXT NOT NULL,
  sesi_id INTEGER NOT NULL,
  tingkat TEXT,
  kelas_id TEXT,
  mapel_id INTEGER,
  nama_mapel TEXT NOT NULL,
  pengawas_id INTEGER,
  ruang TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES jadwal_ujian_event(id) ON DELETE CASCADE,
  FOREIGN KEY (sesi_id) REFERENCES jadwal_ujian_sesi(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (pengawas_id) REFERENCES data_gtk(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_ujian_detail_event ON jadwal_ujian_detail(event_id);
CREATE INDEX IF NOT EXISTS idx_ujian_detail_tgl ON jadwal_ujian_detail(tanggal);
CREATE INDEX IF NOT EXISTS idx_ujian_detail_kelas ON jadwal_ujian_detail(kelas_id);

-- 4. Hak Akses Menu
INSERT OR IGNORE INTO menu_akses_role (role, menu_key, is_allowed)
SELECT 'guru', '/jadwal/ujian', 1
WHERE NOT EXISTS (SELECT 1 FROM menu_akses_role WHERE role = 'guru' AND menu_key = '/jadwal/ujian');

INSERT OR IGNORE INTO menu_akses_role (role, menu_key, is_allowed)
SELECT 'kepala_madrasah', '/jadwal/ujian', 1
WHERE NOT EXISTS (SELECT 1 FROM menu_akses_role WHERE role = 'kepala_madrasah' AND menu_key = '/jadwal/ujian');

-- 5. Sample Agenda Ujian Awal
INSERT OR IGNORE INTO jadwal_ujian_event (id, nama_ujian, jenis_ujian, tahun_pelajaran, semester, tanggal_mulai, tanggal_selesai, status)
VALUES (1, 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil', 'asas_ganjil', '2026/2027', 'Ganjil', '2026-12-07', '2026-12-12', 'aktif');

INSERT OR IGNORE INTO jadwal_ujian_sesi (id, event_id, sesi_ke, nama_sesi, jam_mulai, jam_selesai)
VALUES (1, 1, 1, 'Sesi 1', '07:30', '09:00'),
       (2, 1, 2, 'Sesi 2', '09:30', '11:00');

`;

db.exec(sql);

try {
  db.exec("ALTER TABLE data_madrasah ADD COLUMN website TEXT;");
  console.log('✅ Added column website to data_madrasah');
} catch (e) {
  // Column already exists
}

console.log('✅ Local D1 SQLite updated with jadwal_ujian tables and menu permissions successfully!');
