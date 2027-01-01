# Rencana Teknis: Sentralisasi Tahun Pelajaran, Semester & Versioning Kurikulum

## 1. Tujuan & Keputusan Arsitektur

- **Tujuan:**
  1. Menghilangkan duplikasi pemilihan Tahun Pelajaran (Tapel) & Semester yang tersebar di banyak halaman dengan 1 titik kontrol periode aktif yang konsisten.
  2. Memisahkan data **kurikulum** (nama mapel, kode mapel, alokasi JP mingguan) per **`tahun_pelajaran` + `semester`** agar perubahan kurikulum di semester baru **tidak mengubah ataupun menghapus** data kurikulum, alokasi jam, jadwal pelajaran, maupun asesmen semester sebelumnya.
- **Keputusan Desain:**
  1. **Tidak sebelum login** — pengguna langsung masuk ke **periode aktif** agar alur kerja harian (absensi, lihat jadwal) tetap cepat tanpa gesekan.
  2. **Pendekatan Hybrid (Bertahap)** — menyediakan *single source of truth* periode aktif global (`useAcademicYear` + *Period Switcher* di Sidebar/Header + pengaturan periode aktif default di database), sambil mempertahankan filter lokal di halaman yang memang butuh membandingkan/memilih periode berbeda (mis. rekap, cetak, *Salin Data*).
  3. **Kurikulum ikut skema `tahun_pelajaran` + `semester`** — mengikuti pola yang sudah dipakai `alokasi_jam`, `jadwal_pelajaran`, dan `jadwal_slot_disabled` di `cloudflare/src/handlers/jadwal.ts`.

---

## 2. Kondisi Saat Ini (Temuan Codebase)

- **State & kalkulasi periode:**
  - `app/composables/utils/useAcademicYear.ts` hanya menghitung `currentAcademicYear` dan `currentSemester` dari tanggal perangkat (`new Date()`, bulan ≥ 7 → `Ganjil`, selain itu → `Genap`). Belum ada state reaktif global ataupun override dari database/admin.
- **Database (`cloudflare/db/schema.sql`):**
  - `pengaturan_tapel` hanya memiliki `id`, `tahun_pelajaran`, `hari_libur_mingguan` (belum ada `is_active` dan `semester_aktif`).
  - `alokasi_jam`, `jadwal_pelajaran`, dan `jadwal_slot_disabled` sudah memiliki `tahun_pelajaran` & `semester` (dikelola di `ensureJadwalPeriodSchema` pada `cloudflare/src/handlers/jadwal.ts`).
  - `kurikulum` dan `emis_mapel_gtk` **belum** memiliki `tahun_pelajaran` & `semester`.
  - `alokasi_jam`, `jadwal_pelajaran`, dan `jenis_asesmen` memiliki `FOREIGN KEY (mapel_id) REFERENCES kurikulum(id) ON DELETE CASCADE`.
- **Clone API (`server/api/jadwal/clone.post.ts` & `cloudflare/src/handlers/jadwal.ts`):**
  - Sudah ada endpoint `POST /api/jadwal/clone` dengan `mode: "all" | "alokasi" | "jadwal"` dan cache invalidation untuk `alokasi_jam`, `jadwal_pelajaran`, `jadwal_slot_disabled`.
- **Master Data Global:**
  - `app/composables/data/useMasterData.ts` sudah memuat `pengaturan_tapel` ke state Nuxt `useState("master-pengaturan-tapel")` sekali per sesi SPA.
- **Dampak Sebaran:**
  - Terdapat ~64 file (`app/` & `server/`) yang merujuk ke `tahun_ajaran`/`tahun_pelajaran`/`semester`.

---

## 3. Arsitektur Target

```text
┌────────────────────────────────────────────────────────────────┐
│ DB: pengaturan_tapel                                           │
│ + is_active (0/1)                                              │
│ + semester_aktif ('Ganjil' | 'Genap')                          │
└───────────────────────────┬────────────────────────────────────┘
                            │ (di-load via useMasterData)
                            ▼
┌────────────────────────────────────────────────────────────────┐
│ Composable Global: useAcademicYear.ts                          │
│ - systemAcademicYear / systemSemester  (fallback dari tanggal) │
│ - defaultActiveTapel / defaultActiveSemester (dari DB aktif)   │
│ - activeTapel / activeSemester (useState + localStorage)       │
│ - isArchiveMode (computed: active !== defaultActive)           │
│ - setActivePeriod(tapel, semester)                             │
│ - resetToDefaultPeriod()                                       │
└──────────────┬────────────────────────────────┬────────────────┘
               │                                │
               ▼                                ▼
┌──────────────────────────────┐   ┌─────────────────────────────┐
│ UI Global: PeriodSwitcher    │   │ Halaman / Komponen Modul    │
│ di Sidebar.vue / Header      │   │ - default value dari global │
│ - Indikator Aktif / Arsip    │   │ - sync saat switcher berubah│
│ - Reset ke Periode Aktif     │   │ - termasuk kurikulum.vue    │
└──────────────────────────────┘   └─────────────────────────────┘
```

### Relasi Data Kurikulum per Periode

```text
kurikulum (tahun_pelajaran, semester, nama_mapel, kode_mapel, alokasi_jam, tingkat)
   ▲
   ├── alokasi_jam (tahun_pelajaran, semester, mapel_id → kurikulum.id periode yg sama)
   ├── jadwal_pelajaran (tahun_pelajaran, semester, mapel_id → kurikulum.id periode yg sama)
   └── jenis_asesmen (tahun_pelajaran, semester, mapel_id → kurikulum.id periode yg sama)
```

> Catatan: `emis_mapel_gtk` bisa tetap master global (karena berupa acuan regulasi) atau opsional ikut diberi `tahun_pelajaran` jika regulasi JP EMIS sering berubah antar tahun.

### Aturan Prioritas Nilai Periode
1. **Override pilihan sesi user** (`localStorage`: `selected-tapel`, `selected-semester`) — agar user yang sedang membuka arsip tidak kehilangan konteks saat pindah menu.
2. **Periode aktif resmi madrasah** dari DB (`pengaturan_tapel` dengan `is_active = 1`).
3. **Fallback tanggal sistem** (`new Date()`, bulan ≥ 7 → `Ganjil`).

---

## 4. Rencana Implementasi Bertahap

### Fase 1 — Database & Backend (`pengaturan_tapel` + `kurikulum`)

#### 1A. Periode Aktif pada `pengaturan_tapel`
- Buat migrasi di `cloudflare/migrations/` (mis. `20270101_pengaturan_tapel_aktif.sql`):
  - Tambah kolom `is_active INTEGER NOT NULL DEFAULT 0`.
  - Tambah kolom `semester_aktif TEXT NOT NULL DEFAULT 'Ganjil'`.
  - Set 1 baris tapel terbaru menjadi `is_active = 1` jika belum ada yang aktif.
- Tambah endpoint/handler khusus role `admin` untuk menetapkan periode aktif secara atomik (set semua `is_active = 0`, lalu set target `is_active = 1` & `semester_aktif`) + invalidasi cache `pengaturan_tapel`.

#### 1B. Versioning `kurikulum` per `tahun_pelajaran` + `semester`
- Buat migrasi di `cloudflare/migrations/` (mis. `20270101_kurikulum_periode.sql`) & perbarui `ensureJadwalPeriodSchema` di `cloudflare/src/handlers/jadwal.ts`:
  - Tambah kolom `tahun_pelajaran TEXT NOT NULL DEFAULT ''` dan `semester TEXT NOT NULL DEFAULT ''` pada tabel `kurikulum`.
  - **Backfill data lama:** isi seluruh baris `kurikulum` yang kosong ke periode berjalan (atau periode aktif saat migrasi) agar cocok dengan data `alokasi_jam`/`jadwal_pelajaran` yang sudah ada.
  - Tambah index: `CREATE INDEX IF NOT EXISTS idx_kurikulum_periode ON kurikulum(tahun_pelajaran, semester)`.
  - Tambah constraint unik per periode (opsional via rebuild / validasi aplikasi): `(tahun_pelajaran, semester, nama_mapel, tingkat)`.
- Perbarui `cloudflare/db/schema.sql` agar environment baru langsung memakai skema ini.

#### 1C. Penyesuaian Clone API (`cloudflare/src/handlers/jadwal.ts` & `server/api/jadwal/clone.post.ts`)
- Tambah `mode: "kurikulum"` pada `POST /api/jadwal/clone` (serta dukung otomatis saat `mode: "all"`).
- **Kritis — Remapping `mapel_id` saat clone lintas periode:**
  - Ketika menyalin `kurikulum` dari periode sumber → target, simpan peta `mapelIdMap: Map<old_kurikulum_id, new_kurikulum_id>` (dicocokkan berdasarkan `nama_mapel` + `tingkat`, atau baris yang baru di-insert).
  - Ketika menyalin `alokasi_jam` dan `jadwal_pelajaran` ke periode target, **gunakan `new_mapel_id` dari `mapelIdMap`** (bukan `old_mapel_id`) agar `FOREIGN KEY (mapel_id)` dan perubahan/penghapusan kurikulum di periode baru benar-benar terisolasi dari semester kemarin.
  - Jika user menjalankan `mode: "alokasi"` atau `mode: "jadwal"` sementara `kurikulum` di periode target masih kosong, otomatis salin/cocokkan `kurikulum` terlebih dahulu atau kembalikan pesan yang jelas agar user menyalin kurikulum dulu.
- Tambahkan `invalidateCache("kurikulum")` di `server/api/jadwal/clone.post.ts`.

### Fase 2 — Global State (`useAcademicYear.ts` & `useMasterData.ts`)
- Perluas `app/composables/utils/useAcademicYear.ts` (**backward compatible**):
  - Pertahankan export lama: `currentAcademicYear`, `currentSemester`.
  - Tambah state Nuxt `useState`:
    - `activeTapel`, `activeSemester`
    - `defaultActiveTapel`, `defaultActiveSemester` (dibaca dari `pengaturanTapel` di `useMasterData`, fallback ke tanggal sistem)
    - `tapelOptions` (gabungan `pengaturanTapel` + tahun berjalan ± 1, urut terbaru)
    - `isArchiveMode` (`computed`)
    - `setActivePeriod(tapel, semester)` & `resetToDefaultPeriod()`
  - Persistensi ringan ke `localStorage` (dengan guard `import.meta.client`).
- Pastikan `app/composables/data/useMasterData.ts` menyinkronkan nilai default saat `pengaturanTapel` selesai dimuat/di-refresh.

### Fase 3 — UI Global (`PeriodSwitcher`) & Halaman Pengaturan Admin
- Buat komponen `app/components/layout/PeriodSwitcher.vue` (mengikuti token `sopokdate-design-system`):
  - **Expanded (Sidebar Desktop):** kartu ringkas Tapel + Semester aktif, badge `Aktif` / `Arsip`, popover pemindah periode.
  - **Collapsed (Sidebar Desktop):** tombol ikon kalender dengan tooltip periode aktif.
  - **Mobile:** tampilkan juga di `app/components/layout/MobileMenuModal.vue`.
- Pasang `PeriodSwitcher` di `app/components/layout/Sidebar.vue`.
- Tambah pengaturan periode aktif khusus Admin (pilih salah satu):
  - **Opsi A (Ringan):** section/tab **"Tahun Pelajaran & Periode Aktif"** di `app/pages/madrasah/data.vue`.
  - **Opsi B (Terpisah):** halaman baru `app/pages/madrasah/tahun-pelajaran.vue` (mengelola daftar tapel, `is_active`, `semester_aktif`, dan menautkan `hari_libur_mingguan` dari `app/pages/absensi/kalender.vue`).

### Fase 4 — Integrasi `kurikulum.vue` & Modul Lainnya

#### Prioritas 1 — Kurikulum & Modul Jadwal
1. **`app/pages/jadwal/kurikulum.vue`:**
   - Pasang `JadwalPeriodBar` dengan `clone-mode="kurikulum"` dan `:allow-clone="true"` (atau sinkron langsung dengan `activeTapel` & `activeSemester`).
   - Filter fetch data `kurikulum` berdasarkan `tahun_pelajaran` dan `semester` yang dipilih (server-side filter jika didukung API proxy, atau pastikan `useTableData` / query param diteruskan ke worker).
   - Saat **Tambah / Edit / Sync EMIS / Upload Excel / Simpan (`saveChanges`)**, sertakan `tahun_pelajaran` dan `semester` aktif pada setiap payload `POST`/`PUT`.
   - Saat **Hapus (`toDelete`)**, batasi pengecekan `dbRecords` hanya pada baris `kurikulum` periode aktif agar tidak pernah menyentuh baris semester lain.
   - Beri guard/konfirmasi jika `hasChanges === true` saat user mencoba mengganti periode.
   - Jika sedang **Mode Arsip** (`isArchiveMode` atau periode ≠ periode aktif), tampilkan banner info yang jelas (opsional: nonaktifkan tombol edit/hapus atau beri peringatan ekstra sebelum simpan).
2. **`app/components/jadwal/JadwalPeriodBar.vue`:**
   - Gunakan `activeTapel` & `activeSemester` sebagai default.
   - Perbarui prop `cloneMode?: "all" | "kurikulum" | "alokasi" | "jadwal"`.
3. **`app/pages/jadwal/alokasi.vue`, `buat.vue`, `cetak.vue`:**
   - Pastikan query `kurikulum` di masing-masing halaman **juga difilter** sesuai `tahun_pelajaran` dan `semester` yang dipilih (agar nama mapel & JP referensi sesuai kurikulum periode tersebut).

#### Prioritas 2 — Modul Absensi & Kalender
- `app/pages/absensi/siswa.vue`
- `app/pages/absensi/rekap.vue`
- `app/pages/absensi/asesmen.vue` (pastikan daftar mapel/kurikulum juga ikut periode aktif)
- `app/pages/absensi/kalender.vue`

#### Prioritas 3 — Modul Literasi, Rombel & Jadwal Ujian
- `app/pages/literasi/data.vue`, `target.vue`, `rekap.vue`
- `app/pages/madrasah/rombel/index.vue`, `app/pages/madrasah/rombel/[id].vue`
- `app/composables/jadwal/useJadwalUjian.ts`

#### Prioritas 4 — Dokumen & Cetak
- `app/components/jadwal/SkPembagianTugas.vue`
- `app/pages/doc/cetak.vue`
- `app/components/document/*`

---

## 5. Yang Sengaja Tidak Dipaksa Ikut Global

- **Modal "Salin dari Semester Lain"** di `JadwalPeriodBar.vue` — tetap punya selector sumber lokal.
- **EDM (`edm_tahun_anggaran`)** — berbasis **tahun anggaran (kalender)**, bukan tahun pelajaran.
- **Data Alumni & Mutasi Siswa** — filter histori berbasis tahun lulus/tanggal mutasi.
- **Arsip Soal/Kisi & Sertifikat lama** — tetap boleh punya filter lokal opsional agar admin mudah mencari arsip tanpa mengubah periode aktif sesi.

---

## 6. Risiko & Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| `alokasi_jam` / `jadwal_pelajaran` periode baru masih menunjuk `mapel_id` milik semester kemarin | Terapkan remapping `old_mapel_id → new_mapel_id` di `POST /api/jadwal/clone` saat menyalin lintas periode. |
| Menghapus mapel di kurikulum semester baru ikut memengaruhi data semester lama | Dengan pemisahan baris per `(tahun_pelajaran, semester)` + filter `dbRecords` per periode di `kurikulum.vue`, operasi DELETE hanya menyentuh `id` periode aktif. |
| Perubahan periode global membuang draft edit yang belum disimpan di `kurikulum.vue` / `alokasi.vue` | Beri guard `hasChanges` / `isDirty` sebelum mengganti periode. |
| Query `alokasi.vue` / `buat.vue` / `asesmen.vue` menampilkan mapel ganda dari semua semester | Pastikan semua fetch `kurikulum` di halaman-halaman tersebut wajib menyertakan filter `tahun_pelajaran` & `semester`. |
| Dua tab browser menampilkan periode berbeda karena `localStorage` | Gunakan default DB sebagai patokan utama; sinkronisasi via event `storage` bila diperlukan. |
| `pengaturan_tapel` kosong atau belum ada `is_active = 1` | Fallback otomatis ke kalkulasi tanggal (`new Date()`). |

---

## 7. Checklist Progres & Verifikasi

### Progres Fase
- [x] **Fase 1 — Database & Backend**
  - [x] Migrasi D1 `20270101_pengaturan_tapel_aktif.sql` & `20270101_kurikulum_periode.sql` + update `cloudflare/db/schema.sql`.
  - [x] Auto-migrate `ensureTapelAktifSchema` & perluasan `ensureJadwalPeriodSchema` untuk `kurikulum`.
  - [x] Endpoint `PUT /api/pengaturan-tapel/aktif` (worker + Nitro proxy admin-only + cache invalidation).
  - [x] `POST /api/jadwal/clone` mendukung `mode: "kurikulum"` dan remapping `mapel_id` + `invalidateCache("kurikulum")`.
  - [x] `kurikulum` dimasukkan ke `JADWAL_PERIOD_TABLES` pada `cloudflare/src/handlers/data.ts`.
  - [x] `tsc --noEmit` pada `cloudflare/` lulus (exit code `0`).
- [x] **Fase 2 — Global State**
  - [x] Perluasan `app/composables/utils/useAcademicYear.ts` (`activeTapel`, `activeSemester`, `defaultActiveTapel`, `defaultActiveSemester`, `isArchiveMode`, `tapelOptions`, `syncPeriodFromMaster`, `setActivePeriod`, `resetToDefaultPeriod`) dengan kompatibilitas mundur.
  - [x] Sinkronisasi `app/composables/data/useMasterData.ts` saat `pengaturan_tapel` dimuat/di-refresh.
- [x] **Fase 3 — UI Global & Pengaturan Admin (Opsi A: `madrasah/data.vue`)**
  - [x] Buat `app/components/layout/PeriodSwitcher.vue` dan pasang di `Sidebar.vue` (+ mobile).
  - [x] Tambah section/tab **"Tahun Pelajaran & Periode Aktif"** di `app/pages/madrasah/data.vue`.
- [x] **Fase 4 — Integrasi Modul**
  - [x] Prioritas 1: `kurikulum.vue`, `JadwalPeriodBar.vue`, `alokasi.vue`, `buat.vue`, `cetak.vue`.
  - [x] Prioritas 2: `absensi/rekap.vue`, `asesmen.vue`, `kalender.vue` (`absensi/siswa.vue` tetap otomatis dari tanggal input absensi).
  - [x] Prioritas 3: `literasi/*`, `madrasah/rombel/*`, `useJadwalUjian.ts`.
  - [x] Prioritas 4: `SkPembagianTugas.vue`, `doc/cetak.vue`, `CoverAbsenGuruMapel.vue`, `CoverAbsenSiswa.vue`, `SertifikatJuaraKelas.vue`.

### Verifikasi Akhir
- [x] Build & typecheck berjalan tanpa error:
  - [x] `pnpm --dir cloudflare exec tsc --noEmit` lulus (exit code `0`).
  - [x] `pnpm exec nuxt build` lulus (exit code `0`, `.output/server/chunks/routes/api/pengaturan-tapel/aktif.put.mjs` & `clone.post.mjs` ter-build).
  - [x] `pnpm --dir cloudflare exec wrangler d1 migrations list sopokdate-db --local` mendeteksi kedua migrasi baru (`20270101_kurikulum_periode.sql` & `20270101_pengaturan_tapel_aktif.sql`).
  - [x] Perbaikan bug ditemukan saat verifikasi: `refreshData()` di `app/composables/data/useTableData.ts` kini meneruskan `queryParams` dan mengembalikan `Promise` agar refresh setelah simpan di `kurikulum.vue`, `alokasi.vue`, dan `buat.vue` tetap terfilter per periode.
- [ x ] Uji manual / runtime (memerlukan apply migrasi & sesi browser):
  - [ ] Terapkan migrasi D1 `pengaturan_tapel` & `kurikulum` di lokal & staging (atau lewat auto-migrate worker pada request pertama) dan pastikan data lama utuh & ter-backfill.
  - [ ] Admin dapat menetapkan periode aktif (`tahun_pelajaran` + `semester_aktif`) di `Madrasah → Data Madrasah` dan tersimpan di DB.
  - [ ] Di `kurikulum.vue`, menambah/mengubah JP/menghapus mapel pada **Semester Genap** tidak mengubah ataupun menghapus data **Semester Ganjil**.
  - [ ] Fitur **"Salin dari Semester Lain"** di `kurikulum.vue` dan `JadwalPeriodBar.vue` berhasil menyalin kurikulum serta me-remap `mapel_id` pada `alokasi_jam` & `jadwal_pelajaran`.
  - [ ] `alokasi.vue`, `buat.vue`, `cetak.vue`, dan `asesmen.vue` hanya menampilkan mapel dari kurikulum periode yang sedang dipilih (tidak dobel antar semester).
  - [ ] Mengganti periode dari `PeriodSwitcher` memunculkan indikator **Mode Arsip** dan tombol **"Kembali ke Periode Aktif"** berfungsi.
