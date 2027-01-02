-- ============================================================================
-- SopokDate D1 Database Schema
-- ============================================================================

-- Tabel GTK (Guru & Tenaga Kependidikan)
CREATE TABLE IF NOT EXISTS data_gtk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama_lengkap TEXT,
  nik TEXT,
  no_kk TEXT,
  nuptk TEXT,
  peg_id TEXT,
  npk TEXT,
  nrg TEXT,
  pendidikan_terakhir TEXT,
  jurusan TEXT,
  jenis_kelamin TEXT,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  no_hp TEXT,
  email TEXT,
  tugas TEXT,
  no_rekening TEXT,
  status_kepegawaian TEXT,
  nip TEXT,
  mata_pelajaran TEXT,
  wali_kelas TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Siswa
CREATE TABLE IF NOT EXISTS data_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT,
  nisn TEXT,
  nis_lokal TEXT,
  nik TEXT,
  no_kk TEXT,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  kelas TEXT,
  jenis_kelamin TEXT,
  alamat TEXT,
  no_hp TEXT,
  no_kip TEXT,
  nama_ayah_kandung TEXT,
  nama_ibu_kandung TEXT,
  nama_wali TEXT,
  nik_wali TEXT,
  status_promosi TEXT DEFAULT 'Belum',
  status TEXT DEFAULT 'aktif', -- 'aktif', 'alumni', 'mutasi'
  foto TEXT,
  thn_lulus TEXT,
  menjutkan_ke TEXT,
  jenis_mutasi TEXT,
  sekolah_tujuan TEXT,
  tanggal_mutasi TEXT,
  tahun_ajaran TEXT,
  keterangan TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Kelas
CREATE TABLE IF NOT EXISTS data_kelas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_kelas TEXT UNIQUE,
  nama_kelas TEXT,
  tingkat TEXT,
  wali_kelas INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (wali_kelas) REFERENCES data_gtk(id) ON DELETE SET NULL
);

-- Tabel Sertifikat
CREATE TABLE IF NOT EXISTS sertifikat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT,
  nomor TEXT,
  nama_lengkap TEXT,
  nisn TEXT,
  kelas TEXT,
  juara TEXT,
  wali_kelas TEXT,
  date TEXT,
  verifikasi TEXT,
  semester TEXT,
  tahun_pelajaran TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Data Madrasah
CREATE TABLE IF NOT EXISTS data_madrasah (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  madrasah TEXT,
  nsm TEXT,
  npsn TEXT,
  siap_id TEXT,
  nomor_akreditasi TEXT,
  akreditasi TEXT,
  no_hp_kamad TEXT,
  website TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);


-- Tabel Operator
CREATE TABLE IF NOT EXISTS operator (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT,
  role TEXT,
  username TEXT,
  password TEXT,
  link TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Akun GTK (Terpadu relasi dengan aplikasi & data_gtk)
CREATE TABLE IF NOT EXISTS akun_gtk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gtk_id INTEGER,
  aplikasi_id INTEGER NOT NULL,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (gtk_id) REFERENCES data_gtk(id) ON DELETE SET NULL,
  FOREIGN KEY (aplikasi_id) REFERENCES aplikasi(id) ON DELETE CASCADE
);

-- Tabel Berkas
CREATE TABLE IF NOT EXISTS berkas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  link TEXT,
  keterangan TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Aplikasi
CREATE TABLE IF NOT EXISTS aplikasi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  link TEXT,
  keterangan TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Template Path (untuk surat)
CREATE TABLE IF NOT EXISTS template_path (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surat_type TEXT UNIQUE NOT NULL,
  template_path TEXT,
  template_type TEXT,
  description TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Placeholders (untuk surat)
CREATE TABLE IF NOT EXISTS placeholders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surat_type TEXT NOT NULL,
  key TEXT NOT NULL,
  label TEXT,
  type TEXT DEFAULT 'text',
  options TEXT,
  default_value TEXT,
  is_required INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (surat_type) REFERENCES template_path(surat_type) ON DELETE CASCADE,
  UNIQUE(surat_type, key)
);

-- Tabel Rekap (dinamis - untuk menyimpan data rekap apapun)
CREATE TABLE IF NOT EXISTS rekap (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  data TEXT NOT NULL,  -- JSON string berisi satu baris data rekap
  created_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Users (akun login individual guru & admin)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'guru',
  display_name TEXT,
  gtk_id INTEGER,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (gtk_id) REFERENCES data_gtk(id) ON DELETE SET NULL
);

-- Tabel Sesi Login (Revocable Server-Side Sessions)
CREATE TABLE IF NOT EXISTS user_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT,
  ip_address TEXT,
  user_agent TEXT,
  revoked_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Token QR Login (Revocable Opaque Tokens)
CREATE TABLE IF NOT EXISTS user_qr_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  label TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_used_at TEXT,
  revoked_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Audit Log Login & Brute-Force Lockout
CREATE TABLE IF NOT EXISTS auth_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  user_id INTEGER,
  method TEXT NOT NULL DEFAULT 'password',
  status TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_token_hash ON user_sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_qr_tokens_token_hash ON user_qr_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_user_qr_tokens_user_id ON user_qr_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_auth_logs_username_created ON auth_logs(username, created_at);

-- ============================================================================
-- Indexes untuk performa query
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_siswa_kelas ON data_siswa(kelas);
CREATE INDEX IF NOT EXISTS idx_siswa_nisn ON data_siswa(nisn);
CREATE INDEX IF NOT EXISTS idx_siswa_status ON data_siswa(status);
CREATE INDEX IF NOT EXISTS idx_siswa_status_kelas ON data_siswa(status, kelas);
CREATE INDEX IF NOT EXISTS idx_siswa_nis_lokal ON data_siswa(nis_lokal);
CREATE INDEX IF NOT EXISTS idx_siswa_thn_lulus ON data_siswa(thn_lulus);
CREATE INDEX IF NOT EXISTS idx_siswa_tgl_mutasi ON data_siswa(tanggal_mutasi);
CREATE INDEX IF NOT EXISTS idx_gtk_nuptk ON data_gtk(nuptk);
CREATE INDEX IF NOT EXISTS idx_gtk_email ON data_gtk(email);
CREATE INDEX IF NOT EXISTS idx_placeholders_surat ON placeholders(surat_type);
CREATE INDEX IF NOT EXISTS idx_placeholders_sort ON placeholders(surat_type, sort_order);
CREATE INDEX IF NOT EXISTS idx_template_path_active ON template_path(is_active);
CREATE INDEX IF NOT EXISTS idx_rekap_table ON rekap(table_name);
CREATE INDEX IF NOT EXISTS idx_sertifikat_nisn ON sertifikat(nisn);
CREATE INDEX IF NOT EXISTS idx_akun_gtk_aplikasi ON akun_gtk(aplikasi_id);
CREATE INDEX IF NOT EXISTS idx_akun_gtk_gtk ON akun_gtk(gtk_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_gtk_id ON users(gtk_id);

-- Tabel Pengumuman & Informasi Terbaru
CREATE TABLE IF NOT EXISTS pengumuman (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  date TEXT NOT NULL,
  tag TEXT NOT NULL,
  tag_color TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pengumuman_created ON pengumuman(created_at);

-- ============================================================================
-- Tabel Absensi Siswa
-- ============================================================================
CREATE TABLE IF NOT EXISTS absensi_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal TEXT NOT NULL,          -- Format: YYYY-MM-DD
  siswa_id INTEGER NOT NULL,      -- Referensi ke data_siswa(id)
  kelas_id TEXT NOT NULL,         -- Referensi ke data_kelas(id_kelas)
  status TEXT NOT NULL,           -- H (Hadir), S (Sakit), I (Izin), A (Alpa)
  keterangan TEXT,                -- Keterangan tambahan (misal: "Demam", "Acara Keluarga")
  tahun_pelajaran TEXT NOT NULL,  -- Otomatis, contoh: "2025/2026"
  semester TEXT NOT NULL,         -- Otomatis: "Ganjil" atau "Genap"
  input_by INTEGER,               -- Referensi ke users(id) / Guru yang menginputkan
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (siswa_id) REFERENCES data_siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (input_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE(tanggal, siswa_id)
);

CREATE INDEX IF NOT EXISTS idx_absensi_tapel_semester ON absensi_siswa(tahun_pelajaran, semester);
CREATE INDEX IF NOT EXISTS idx_absensi_tanggal_kelas ON absensi_siswa(tanggal, kelas_id);
CREATE INDEX IF NOT EXISTS idx_absensi_siswa_id ON absensi_siswa(siswa_id);
CREATE INDEX IF NOT EXISTS idx_absensi_tapel_sem_siswa_status ON absensi_siswa(tahun_pelajaran, semester, siswa_id, status);
CREATE INDEX IF NOT EXISTS idx_absensi_tapel_tgl_siswa_status ON absensi_siswa(tahun_pelajaran, tanggal, siswa_id, status);
CREATE INDEX IF NOT EXISTS idx_absensi_kelas_tapel_sem_siswa ON absensi_siswa(kelas_id, tahun_pelajaran, semester, siswa_id, status);
CREATE INDEX IF NOT EXISTS idx_absensi_kelas_tapel_tgl_siswa ON absensi_siswa(kelas_id, tahun_pelajaran, tanggal, siswa_id, status);
CREATE INDEX IF NOT EXISTS idx_absensi_rekap_status ON absensi_siswa(tahun_pelajaran, semester, kelas_id, tanggal);

-- Tabel Ringkasan Harian Absensi per Kelas (optimasi rows read rekap-status & submitted-dates)
CREATE TABLE IF NOT EXISTS absensi_log_kelas (
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  PRIMARY KEY (tahun_pelajaran, semester, kelas_id, tanggal)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_absensi_log_kelas_tapel_tgl
  ON absensi_log_kelas(kelas_id, tahun_pelajaran, tanggal);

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

-- ============================================================================
-- Tabel Kalender Pendidikan
-- ============================================================================
CREATE TABLE IF NOT EXISTS kalender_pendidikan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal_mulai TEXT NOT NULL,       -- Format: YYYY-MM-DD
  tanggal_selesai TEXT NOT NULL,     -- Format: YYYY-MM-DD
  keterangan TEXT NOT NULL,          -- Deskripsi hari libur atau kegiatan
  tipe TEXT NOT NULL DEFAULT 'libur', -- tipe: 'libur' (Libur Sekolah/Nasional), 'kegiatan' (Kegiatan Madrasah)
  tahun_pelajaran TEXT NOT NULL,     -- Format: "2025/2026"
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_kalender_tanggal ON kalender_pendidikan(tanggal_mulai);
CREATE INDEX IF NOT EXISTS idx_kalender_tapel ON kalender_pendidikan(tahun_pelajaran);

-- ============================================================================
-- Tabel Pengaturan Tahun Pelajaran (Tapel)
-- ============================================================================
CREATE TABLE IF NOT EXISTS pengaturan_tapel (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_pelajaran TEXT UNIQUE NOT NULL, -- Format: "2025/2026"
  hari_libur_mingguan INTEGER NOT NULL DEFAULT 0, -- 0 = Minggu, 5 = Jumat, etc.
  is_active INTEGER NOT NULL DEFAULT 0, -- 1 = Periode aktif resmi madrasah
  semester_aktif TEXT NOT NULL DEFAULT 'Ganjil', -- 'Ganjil' atau 'Genap'
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================================================
-- Tabel Jadwal & Kurikulum
-- ============================================================================

-- Tabel Kurikulum (Mata Pelajaran & Batasan Jam per Minggu per Periode)
CREATE TABLE IF NOT EXISTS kurikulum (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_pelajaran TEXT NOT NULL DEFAULT '',
  semester TEXT NOT NULL DEFAULT '',
  nama_mapel TEXT NOT NULL,
  kode_mapel TEXT,
  alokasi_jam INTEGER NOT NULL, -- Batasan jam per minggu
  tingkat TEXT, -- Tingkat kelas (e.g. "VI", "7", dll)
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_kurikulum_periode ON kurikulum(tahun_pelajaran, semester);

-- Tabel Alokasi Jam (Guru mengajar Mapel di Kelas tertentu per Periode)
CREATE TABLE IF NOT EXISTS alokasi_jam (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_pelajaran TEXT NOT NULL DEFAULT '',
  semester TEXT NOT NULL DEFAULT '',
  kelas_id TEXT NOT NULL,          -- Referensi ke data_kelas(id_kelas)
  mapel_id INTEGER NOT NULL,       -- Referensi ke kurikulum(id)
  guru_id INTEGER NOT NULL,        -- Referensi ke data_gtk(id)
  jam_mengajar INTEGER NOT NULL,   -- Alokasi jam per minggu
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (mapel_id) REFERENCES kurikulum(id) ON DELETE CASCADE,
  FOREIGN KEY (guru_id) REFERENCES data_gtk(id) ON DELETE CASCADE
);

-- Tabel Jadwal Pelajaran (Slot Waktu Jadwal per Periode)
CREATE TABLE IF NOT EXISTS jadwal_pelajaran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_pelajaran TEXT NOT NULL DEFAULT '',
  semester TEXT NOT NULL DEFAULT '',
  alokasi_id INTEGER NOT NULL,     -- Referensi ke alokasi_jam(id)
  kelas_id TEXT NOT NULL,          -- Denormalisasi untuk performa & query
  guru_id INTEGER NOT NULL,        -- Denormalisasi untuk pencegahan tabrakan guru
  mapel_id INTEGER NOT NULL,       -- Denormalisasi untuk performa
  hari TEXT NOT NULL,              -- "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
  jam_ke INTEGER NOT NULL,         -- Periode jam ke (1, 2, 3, dst)
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (alokasi_id) REFERENCES alokasi_jam(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (guru_id) REFERENCES data_gtk(id) ON DELETE CASCADE,
  FOREIGN KEY (mapel_id) REFERENCES kurikulum(id) ON DELETE CASCADE,
  UNIQUE(tahun_pelajaran, semester, kelas_id, hari, jam_ke),  -- Tabrakan Kelas per periode
  UNIQUE(tahun_pelajaran, semester, guru_id, hari, jam_ke)    -- Tabrakan Guru per periode
);

CREATE INDEX IF NOT EXISTS idx_alokasi_kelas ON alokasi_jam(kelas_id);
CREATE INDEX IF NOT EXISTS idx_alokasi_guru ON alokasi_jam(guru_id);
CREATE INDEX IF NOT EXISTS idx_alokasi_periode ON alokasi_jam(tahun_pelajaran, semester);
CREATE INDEX IF NOT EXISTS idx_jadwal_kelas_hari ON jadwal_pelajaran(kelas_id, hari);
CREATE INDEX IF NOT EXISTS idx_jadwal_guru_hari ON jadwal_pelajaran(guru_id, hari);
CREATE INDEX IF NOT EXISTS idx_jadwal_periode ON jadwal_pelajaran(tahun_pelajaran, semester);

-- Tabel Jadwal Slot Disabled (Sel yang dinonaktifkan per kelas per Periode)
CREATE TABLE IF NOT EXISTS jadwal_slot_disabled (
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

CREATE INDEX IF NOT EXISTS idx_slot_disabled_kelas ON jadwal_slot_disabled(kelas_id);

-- ============================================================================
-- Tabel Alumni
-- ============================================================================
CREATE TABLE IF NOT EXISTS alumni (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT,
  foto TEXT,
  nis_lokal TEXT,
  nisn TEXT,
  nik TEXT,
  no_kk TEXT,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  jenis_kelamin TEXT,
  status TEXT,
  thn_lulus TEXT,
  menjutkan_ke TEXT,
  alamat TEXT,
  no_hp TEXT,
  no_kip TEXT,
  nama_ayah_kandung TEXT,
  nama_ibu_kandung TEXT,
  nama_wali TEXT,
  nik_wali TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_alumni_nisn ON alumni(nisn);

-- ============================================================================
-- Tabel Mutasi Siswa (Siswa yang keluar / pindah / dikeluarkan)
-- ============================================================================
CREATE TABLE IF NOT EXISTS mutasi_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT,
  nisn TEXT,
  nis_lokal TEXT,
  nik TEXT,
  no_kk TEXT,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  kelas TEXT,                     -- Tingkat kelas saat mutasi (e.g. '1', '2', 'VI')
  jenis_kelamin TEXT,
  alamat TEXT,
  no_hp TEXT,
  no_kip TEXT,
  nama_ayah_kandung TEXT,
  nama_ibu_kandung TEXT,
  nama_wali TEXT,
  nik_wali TEXT,
  jenis_mutasi TEXT DEFAULT 'Pindah Keluar', -- Pindah Keluar, Dikeluarkan, Mengundurkan Diri, Meninggal Dunia
  sekolah_tujuan TEXT,            -- Sekolah tujuan pindah (jika ada)
  tanggal_mutasi TEXT,            -- Tanggal mutasi keluar
  tahun_ajaran TEXT,              -- Tahun ajaran mutasi (e.g. '2025/2026')
  keterangan TEXT,                -- Keterangan tambahan
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mutasi_nisn ON mutasi_siswa(nisn);
CREATE INDEX IF NOT EXISTS idx_mutasi_kelas ON mutasi_siswa(kelas);
CREATE INDEX IF NOT EXISTS idx_mutasi_tgl ON mutasi_siswa(tanggal_mutasi);

-- ============================================================================
-- Tabel Riwayat Kelas Siswa (Roster Tahunan)
-- ============================================================================
CREATE TABLE IF NOT EXISTS riwayat_kelas_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL,
  kelas_id TEXT NOT NULL,
  tahun_pelajaran TEXT NOT NULL, -- Format: "2025/2026"
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (siswa_id) REFERENCES data_siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  UNIQUE(siswa_id, tahun_pelajaran)
);

CREATE INDEX IF NOT EXISTS idx_riwayat_siswa_tapel ON riwayat_kelas_siswa(siswa_id, tahun_pelajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tapel ON riwayat_kelas_siswa(kelas_id, tahun_pelajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tapel_siswa ON riwayat_kelas_siswa(kelas_id, tahun_pelajaran, siswa_id);
CREATE INDEX IF NOT EXISTS idx_riwayat_tapel_siswa ON riwayat_kelas_siswa(tahun_pelajaran, siswa_id, kelas_id);

-- Migrasi Awal: Isi riwayat kelas untuk siswa yang sudah ada ke tahun pelajaran 2025/2026
INSERT OR IGNORE INTO riwayat_kelas_siswa (siswa_id, kelas_id, tahun_pelajaran)
SELECT id, kelas, '2025/2026'
FROM data_siswa
WHERE kelas IS NOT NULL AND kelas != '' AND kelas != '-'
  AND kelas IN (SELECT id_kelas FROM data_kelas);

-- ============================================================================
-- Tabel Pengelola Akses Menu
-- ============================================================================

-- Akses menu per ROLE (default untuk semua user di role tersebut)
CREATE TABLE IF NOT EXISTS menu_akses_role (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,               -- 'guru', 'kepala_madrasah'
  menu_key TEXT NOT NULL,           -- Path menu, misal '/akademik/siswa'
  is_allowed INTEGER DEFAULT 1,    -- 1 = boleh akses, 0 = tidak
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE(role, menu_key)
);

-- Akses menu per USER (override untuk guru individu)
CREATE TABLE IF NOT EXISTS menu_akses_user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,         -- Referensi ke users(id)
  menu_key TEXT NOT NULL,           -- Path menu, misal '/akademik/siswa'
  is_allowed INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, menu_key)
);

CREATE INDEX IF NOT EXISTS idx_menu_akses_role ON menu_akses_role(role);
CREATE INDEX IF NOT EXISTS idx_menu_akses_user_id ON menu_akses_user(user_id);

-- ============================================================================
-- Tabel Mapel EMIS-GTK (Referensi)
-- ============================================================================
CREATE TABLE IF NOT EXISTS emis_mapel_gtk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama_mapel TEXT NOT NULL,
  kode_mapel TEXT,
  alokasi_jam INTEGER NOT NULL, -- JP referensi
  tingkat TEXT,                  -- Tingkat kelas (e.g. "VI", "7", etc.)
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================================================
-- Tabel Asesmen Siswa
-- ============================================================================

-- Jenis/Kategori Asesmen (Harian, UTS, UAS, atau custom per guru per mapel per kelas) beserta materi
CREATE TABLE IF NOT EXISTS jenis_asesmen (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guru_id INTEGER NOT NULL,
  mapel_id INTEGER NOT NULL,
  kelas_id TEXT NOT NULL,
  nama_asesmen TEXT NOT NULL,
  materi TEXT,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (guru_id) REFERENCES data_gtk(id) ON DELETE CASCADE,
  FOREIGN KEY (mapel_id) REFERENCES kurikulum(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  UNIQUE(guru_id, mapel_id, kelas_id, nama_asesmen, tahun_pelajaran, semester)
);

CREATE INDEX IF NOT EXISTS idx_jenis_asesmen_guru ON jenis_asesmen(guru_id);
CREATE INDEX IF NOT EXISTS idx_jenis_asesmen_mapel_kelas ON jenis_asesmen(mapel_id, kelas_id);
CREATE INDEX IF NOT EXISTS idx_jenis_asesmen_tapel ON jenis_asesmen(tahun_pelajaran, semester);

-- Nilai Individual Siswa per Jenis Asesmen
CREATE TABLE IF NOT EXISTS nilai_asesmen (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jenis_asesmen_id INTEGER NOT NULL,
  siswa_id INTEGER NOT NULL,
  nilai REAL,
  catatan TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (jenis_asesmen_id) REFERENCES jenis_asesmen(id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES data_siswa(id) ON DELETE CASCADE,
  UNIQUE(jenis_asesmen_id, siswa_id)
);

CREATE INDEX IF NOT EXISTS idx_nilai_asesmen_jenis ON nilai_asesmen(jenis_asesmen_id);
CREATE INDEX IF NOT EXISTS idx_nilai_asesmen_siswa ON nilai_asesmen(siswa_id);

-- ============================================================================
-- Tabel EDM (Evaluasi Diri Madrasah)
-- ============================================================================

-- Tabel Tahun Anggaran EDM
CREATE TABLE IF NOT EXISTS edm_tahun_anggaran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun INTEGER UNIQUE NOT NULL,
  is_active INTEGER DEFAULT 0,
  juknis_r2_key TEXT,
  juknis_file_name TEXT,
  juknis_file_size INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tabel Bagian Guru EDM (A–E)
CREATE TABLE IF NOT EXISTS edm_bagian (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tahun_anggaran_id INTEGER NOT NULL,
  nama_bagian TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (tahun_anggaran_id) REFERENCES edm_tahun_anggaran(id) ON DELETE CASCADE,
  UNIQUE(tahun_anggaran_id, nama_bagian)
);

-- Tabel Anggota Bagian EDM
CREATE TABLE IF NOT EXISTS edm_anggota_bagian (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bagian_id INTEGER NOT NULL,
  gtk_id INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (bagian_id) REFERENCES edm_bagian(id) ON DELETE CASCADE,
  FOREIGN KEY (gtk_id) REFERENCES data_gtk(id) ON DELETE CASCADE,
  UNIQUE(bagian_id, gtk_id)
);

-- Tabel Jawaban/Isian EDM (Per-Bagian: Semua guru dalam 1 bagian berbagi & ter-sync jawaban)
CREATE TABLE IF NOT EXISTS edm_jawaban (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode_soal TEXT NOT NULL,               -- "A.1", "B.2", dst (referensi ke edm-instrumen.ts)
  bagian_id INTEGER NOT NULL,
  gtk_id INTEGER,                        -- Guru yang terakhir mengisi/memperbarui
  skor INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (bagian_id) REFERENCES edm_bagian(id) ON DELETE CASCADE,
  FOREIGN KEY (gtk_id) REFERENCES data_gtk(id) ON DELETE SET NULL,
  UNIQUE(kode_soal, bagian_id)
);

CREATE INDEX IF NOT EXISTS idx_edm_jawaban_kode_soal ON edm_jawaban(kode_soal);
CREATE INDEX IF NOT EXISTS idx_edm_jawaban_gtk ON edm_jawaban(gtk_id);
CREATE INDEX IF NOT EXISTS idx_edm_jawaban_bagian ON edm_jawaban(bagian_id);

-- Tabel Bukti File EDM (disimpan di R2)
CREATE TABLE IF NOT EXISTS edm_bukti_file (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode_soal TEXT NOT NULL,               -- "A.1", "B.2", dst (referensi ke edm-instrumen.ts)
  bagian_id INTEGER NOT NULL,
  bukti_no INTEGER,                      -- Opsional: nomor poin bukti (1, 2, 3, dst)
  r2_key TEXT NOT NULL UNIQUE,           -- Key di R2 bucket
  original_name TEXT NOT NULL,           -- Nama asli file
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,            -- Ukuran dalam bytes
  uploaded_by INTEGER,                   -- gtk_id yang upload
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (bagian_id) REFERENCES edm_bagian(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES data_gtk(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_edm_bukti_soal ON edm_bukti_file(kode_soal, bagian_id);

-- Tabel Override Template & Contoh Bukti Fisik EDM per Tahun Anggaran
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

CREATE INDEX IF NOT EXISTS idx_edm_template_override_tahun ON edm_template_override(tahun_anggaran_id);

-- ============================================================================
-- Tabel Literasi Siswa (Data & Level Saat Ini)
-- ============================================================================
CREATE TABLE IF NOT EXISTS literasi_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL,
  kelas_id TEXT NOT NULL,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'Intervensi Khusus',
  -- Level: 'Intervensi Khusus', 'Dasar', 'Cakap', 'Mahir'
  sub_level TEXT,
  -- Sub-level untuk Intervensi Khusus: 'Pemula', 'Huruf', 'Kata', 'Paragraf', 'Cerita'
  input_by INTEGER,
  updater_name TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (siswa_id) REFERENCES data_siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (input_by) REFERENCES data_gtk(id) ON DELETE SET NULL,
  UNIQUE(siswa_id, tahun_pelajaran, semester)
);

CREATE INDEX IF NOT EXISTS idx_literasi_siswa_kelas ON literasi_siswa(kelas_id, tahun_pelajaran, semester);
CREATE INDEX IF NOT EXISTS idx_literasi_siswa_siswa ON literasi_siswa(siswa_id);

-- ============================================================================
-- Tabel Target Literasi Siswa
-- ============================================================================
CREATE TABLE IF NOT EXISTS target_literasi_siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL,
  kelas_id TEXT NOT NULL,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  target_level TEXT NOT NULL,
  target_sub_level TEXT,
  is_custom INTEGER DEFAULT 0,
  -- 0 = otomatis (1 level di atas data), 1 = custom
  input_by INTEGER,
  updater_name TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (siswa_id) REFERENCES data_siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kelas_id) REFERENCES data_kelas(id_kelas) ON DELETE CASCADE,
  FOREIGN KEY (input_by) REFERENCES data_gtk(id) ON DELETE SET NULL,
  UNIQUE(siswa_id, tahun_pelajaran, semester)
);

CREATE INDEX IF NOT EXISTS idx_target_literasi_kelas ON target_literasi_siswa(kelas_id, tahun_pelajaran, semester);
CREATE INDEX IF NOT EXISTS idx_target_literasi_siswa ON target_literasi_siswa(siswa_id);

-- ============================================================================
-- Indexes Optimasi Rekap Absensi & Riwayat Kelas
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_absensi_submitted_dates ON absensi_siswa(kelas_id, tahun_pelajaran, tanggal);
CREATE INDEX IF NOT EXISTS idx_absensi_rekap_kelas ON absensi_siswa(kelas_id, tahun_pelajaran, semester, status);
CREATE INDEX IF NOT EXISTS idx_absensi_peringkat ON absensi_siswa(tahun_pelajaran, semester, status, siswa_id);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tapel ON riwayat_kelas_siswa(kelas_id, tahun_pelajaran, siswa_id);

-- ============================================================================
-- Tabel Jadwal Ujian
-- ============================================================================

-- 1. Agenda / Event Ujian (ASAS, ASTS, UM, Try Out, dll)
CREATE TABLE IF NOT EXISTS jadwal_ujian_event (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama_ujian TEXT NOT NULL,          -- Misal: "Asesmen Sumatif Akhir Semester (ASAS) Ganjil"
  jenis_ujian TEXT NOT NULL,         -- 'asas_ganjil', 'asas_genap', 'asts_ganjil', 'asts_genap', 'ujian_madrasah', 'try_out', 'lainnya'
  tahun_pelajaran TEXT NOT NULL,     -- Format: "2025/2026"
  semester TEXT NOT NULL,            -- "Ganjil" atau "Genap"
  tanggal_mulai TEXT NOT NULL,       -- "YYYY-MM-DD"
  tanggal_selesai TEXT NOT NULL,     -- "YYYY-MM-DD"
  status TEXT DEFAULT 'aktif',       -- 'draft', 'aktif', 'arsip'
  keterangan TEXT,
  kalender_id INTEGER,              -- Referensi opsional ke kalender_pendidikan(id)
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ujian_event_tapel ON jadwal_ujian_event(tahun_pelajaran, semester);

-- 2. Master Sesi Jam Ujian (Jam Seragam)
CREATE TABLE IF NOT EXISTS jadwal_ujian_sesi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  sesi_ke INTEGER NOT NULL,          -- 1, 2, 3
  nama_sesi TEXT NOT NULL,          -- "Sesi 1", "Sesi 2"
  jam_mulai TEXT NOT NULL,          -- "07:30"
  jam_selesai TEXT NOT NULL,        -- "09:00"
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES jadwal_ujian_event(id) ON DELETE CASCADE,
  UNIQUE(event_id, sesi_ke)
);

-- 3. Detail Item Jadwal Ujian (Plotting Mapel per Hari/Sesi/Kelas)
CREATE TABLE IF NOT EXISTS jadwal_ujian_detail (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  tanggal TEXT NOT NULL,            -- "YYYY-MM-DD"
  hari TEXT NOT NULL,               -- "Senin", "Selasa", dst.
  sesi_id INTEGER NOT NULL,         -- Referensi ke jadwal_ujian_sesi(id)
  tingkat TEXT,                     -- "VII", "VIII", "IX" atau "1", "2", dst.
  kelas_id TEXT,                    -- Referensi ke data_kelas(id_kelas)
  mapel_id INTEGER,                 -- Referensi ke kurikulum(id)
  nama_mapel TEXT NOT NULL,         -- Denormalisasi / nama mapel
  pengawas_id INTEGER,              -- Referensi opsional ke data_gtk(id)
  ruang TEXT,                       -- Opsional: "Ruang 01", "Lab"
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

-- 4. Arsip Dokumen PDF Resmi Jadwal Ujian (Disimpan di Cloudflare R2)
CREATE TABLE IF NOT EXISTS jadwal_ujian_pdf (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  print_mode TEXT NOT NULL,
  sub_id TEXT DEFAULT 'all',
  r2_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER DEFAULT 0,
  generated_by TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES jadwal_ujian_event(id) ON DELETE CASCADE,
  UNIQUE(event_id, print_mode, sub_id)
);

CREATE INDEX IF NOT EXISTS idx_ujian_pdf_lookup ON jadwal_ujian_pdf(event_id, print_mode, sub_id);

-- ============================================================================
-- Persuratan (Surat Masuk & Surat Keluar)
-- ============================================================================
CREATE TABLE IF NOT EXISTS surat_masuk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal_terima TEXT NOT NULL,
  nomor_surat TEXT NOT NULL,
  pengirim TEXT NOT NULL,
  perihal TEXT NOT NULL,
  tanggal_surat TEXT,
  keterangan TEXT,
  file_url TEXT,
  file_name TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_surat_masuk_tanggal ON surat_masuk(tanggal_terima);
CREATE INDEX IF NOT EXISTS idx_surat_masuk_nomor ON surat_masuk(nomor_surat);

CREATE TABLE IF NOT EXISTS surat_keluar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal_kirim TEXT NOT NULL,
  nomor_surat TEXT NOT NULL,
  tujuan TEXT NOT NULL,
  perihal TEXT NOT NULL,
  tanggal_surat TEXT,
  kode_verifikasi TEXT,
  keterangan TEXT,
  file_url TEXT,
  file_name TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_surat_keluar_tanggal ON surat_keluar(tanggal_kirim);
CREATE INDEX IF NOT EXISTS idx_surat_keluar_nomor ON surat_keluar(nomor_surat);
CREATE INDEX IF NOT EXISTS idx_surat_keluar_kode_verif ON surat_keluar(kode_verifikasi);

-- ============================================================================
-- Pengiriman Soal & Kisi-Kisi Ujian
-- ============================================================================
CREATE TABLE IF NOT EXISTS soal_kisi_setting (
  id INTEGER PRIMARY KEY DEFAULT 1,
  event_id INTEGER,
  is_active INTEGER NOT NULL DEFAULT 0,
  jenis_ujian TEXT NOT NULL DEFAULT 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil',
  tahun_pelajaran TEXT NOT NULL DEFAULT '2025/2026',
  semester TEXT NOT NULL DEFAULT 'Ganjil',
  deadline TEXT,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO soal_kisi_setting (id, is_active, jenis_ujian, tahun_pelajaran, semester, deadline)
VALUES (
  1,
  1,
  'Asesmen Sumatif Akhir Semester (ASAS) Ganjil',
  '2025/2026',
  'Ganjil',
  '2026-12-05'
);

CREATE TABLE IF NOT EXISTS soal_kisi_pengiriman (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER,
  gtk_id INTEGER,
  nama_guru TEXT NOT NULL,
  jenis_ujian TEXT NOT NULL,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL,
  mata_pelajaran TEXT NOT NULL,
  tingkat TEXT NOT NULL,
  file_soal_url TEXT,
  file_soal_name TEXT,
  file_kisi_url TEXT,
  file_kisi_name TEXT,
  status TEXT DEFAULT 'terkirim',
  catatan_admin TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_soal_kisi_event ON soal_kisi_pengiriman(event_id);

CREATE INDEX IF NOT EXISTS idx_soal_kisi_gtk ON soal_kisi_pengiriman(gtk_id);
CREATE INDEX IF NOT EXISTS idx_soal_kisi_ujian ON soal_kisi_pengiriman(jenis_ujian, tahun_pelajaran);
CREATE INDEX IF NOT EXISTS idx_soal_kisi_mapel ON soal_kisi_pengiriman(mata_pelajaran, tingkat);



