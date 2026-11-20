// config.ts
// ---------------------------------------------------------------------------
// CORS Headers
// ---------------------------------------------------------------------------
export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// ---------------------------------------------------------------------------
// Daftar nama tabel D1 yang valid (untuk validasi request di backend)
// ---------------------------------------------------------------------------
export const VALID_TABLES: string[] = [
  "data_gtk",
  "data_siswa",
  "buku_induk",
  "data_kelas",
  "sertifikat",
  "data_madrasah",
  "akun_gtk",
  "operator",
  "berkas",
  "aplikasi",
  "pengumuman",
  "kalender_pendidikan",
  "pengaturan_tapel",
  "kurikulum",
  "alokasi_jam",
  "jadwal_pelajaran",
  "jadwal_slot_disabled",
  "alumni",
  "riwayat_kelas_siswa",
  "mutasi_siswa",
  "menu_akses_role",
  "menu_akses_user",
  "emis_mapel_gtk",
  "template_path",
  "placeholders",
  "jenis_asesmen",
  "nilai_asesmen",
  "absensi_siswa",
  "edm_tahun_anggaran",
  "edm_kelompok",
  "edm_anggota_kelompok",
  "edm_indikator",
  "edm_jawaban",
  "literasi_siswa",
  "target_literasi_siswa",
  "jadwal_ujian_event",
  "jadwal_ujian_sesi",
  "jadwal_ujian_detail",
  "surat_masuk",
  "surat_keluar",
  "soal_kisi_setting",
  "soal_kisi_pengiriman",
];
