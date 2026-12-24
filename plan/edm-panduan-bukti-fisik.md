# Rencana: Panduan, Template & Contoh Bukti Fisik EDM

**Tanggal:** 2026-12-23
**Status:** Tahap 1 & Tahap 2 Selesai (Migrasi D1 perlu dijalankan saat deploy)
**Area Terkait:** `app/pages/edm/`, `app/utils/edm-instrumen.ts`, `public/templates/edm/`, `server/api/edm/`

---

## Latar Belakang Masalah

Pada halaman pengisian EDM (`app/pages/edm/isi/[bagian].vue`), guru sering bingung mengenai bukti fisik yang harus diunggah karena:
1. `bukti_yang_diminta` hanya ditampilkan sebagai daftar teks statis dari `app/utils/edm-instrumen.ts` dengan istilah formal Kemenag.
2. Area unggah berupa satu *drop zone* umum (`0/10 file`) tanpa pemetaan ke nomor poin bukti fisik.
3. Tidak ada tombol **Unduh Template** atau **Lihat Contoh** per indikator (yang tersedia hanya modal Juknis global per tahun anggaran).
4. Cukup mengunggah 1 file sudah membuka pilihan Tingkat 1–4, sehingga guru bingung apakah poin bukti lain wajib atau opsional.
5. Beberapa teks instrumen menyebut format di luar dukungan sistem (misalnya *video kegiatan* pada A.4, sementara input hanya menerima `.jpg,.jpeg,.png,.webp,.pdf` maks 2 MB).

---

## Prinsip Solusi: Pisahkan Bukti Menjadi 3 Kategori

Tidak semua bukti fisik perlu dibuatkan template. Kelompokkan setiap poin bukti ke dalam:
- **Dokumen yang dibuat guru/madrasah → Template (`.docx`/`.xlsx`)**
  - Contoh: Rekap kehadiran sholat berjamaah/tadarus (A.1), Jurnal guru/kelas (A.1, A.2), Program & Laporan Supervisi (A.3), Daftar pelanggaran tata tertib, Daftar hadir kegiatan, Notulen/resume rapat.
- **Dokumen resmi/arsip yang sudah ada → Contoh Visual / Screenshot (`.jpg`/`.pdf`)**
  - Contoh: SK Tim Supervisi (A.3), Piagam/sertifikat lomba (A.4), MoU eksternal (A.4), Data EMIS.
- **Bukti aktivitas → Panduan Singkat & Contoh Foto**
  - Contoh: Foto kegiatan ekstrakurikuler (A.4), dokumentasi pelaksanaan.

---

## Tahapan Implementasi

### Tahap 1 — Cepat & Minim Risiko (0 Perubahan Database)

**Tujuan:** Menghilangkan kebingungan guru langsung di halaman pengisian EDM tanpa mengubah skema D1 atau endpoint API.

- [x] **1.1 Perluas struktur data di `app/utils/edm-instrumen.ts`**
  - Tambahkan tipe opsional `EdmBuktiItem` pada `EdmInstrumen` (field `bukti_items?: EdmBuktiItem[]`):
    ```ts
    export interface EdmBuktiItem {
      no: number;
      judul: string;
      penjelasan?: string;           // Bahasa awam yang mudah dipahami guru
      wajib: boolean;                // Badge "Wajib" vs "Pendukung"
      tipe: 'template' | 'contoh' | 'panduan';
      template_url?: string;         // e.g. '/templates/edm/rekap-ibadah.xlsx'
      contoh_url?: string;           // e.g. '/templates/edm/contoh/sk-supervisi.pdf'
    }
    ```
  - Tetap pertahankan field `bukti` agar *backward-compatible*.
  - Isi `bukti_items` dan catatan bahasa awam untuk seluruh 26 indikator (Bagian A–E).

- [x] **1.2 Siapkan file template & contoh di `public/templates/edm/`**
  - Mengikuti konvensi folder `public/templates/` yang sudah ada (mis. `sk-tpm.docx`).
  - Simpan template dokumen rekap/jurnal/laporan (`.docx`/`.xlsx`) di `public/templates/edm/`.
  - Simpan contoh gambar/PDF 1 halaman di `public/templates/edm/contoh/`.

- [x] **1.3 Perbarui tampilan daftar bukti di `app/pages/edm/isi/[bagian].vue`**
  - Ubah blok `Detail berkas-berkas yang harus diunggah` menjadi daftar kartu/baris terstruktur per poin.
  - Tampilkan:
    - Nomor poin & judul ringkas + penjelasan bahasa awam.
    - Badge **`Wajib`** atau **`Pendukung`**.
    - Tombol **`Unduh Template`** (jika `template_url` ada).
    - Tombol **`Lihat Contoh`** (modal pratinjau gambar/PDF jika `contoh_url` ada).
  - Tambahkan catatan jelas tentang format file yang diterima (`JPG, PNG, WEBP, PDF · maks 2 MB`) dan panduan jika bukti berupa video (unggah foto/tangkapan layar atau PDF berisi tautan video).

---

### Tahap 2 — Peningkatan Alur & Pengelolaan (Lanjutan)

**Tujuan:** Mempermudah verifikasi oleh tim evaluator/kepala madrasah dan pengelolaan template tiap tahun anggaran.

- [x] **2.1 Pemetaan/tag file unggahan ke nomor poin bukti**
  - Izinkan guru memilih nomor poin bukti saat/setelah mengunggah file (mis. *“Poin 1: Rekap Kehadiran”*).
  - Checklist poin bukti tercentang otomatis saat ada file terunggah untuk poin tersebut.
- [x] **2.2 Kelola template & contoh dari `app/pages/edm/pengaturan.vue`**
  - Admin dapat memperbarui tautan template/contoh (mis. URL Google Drive atau file R2) per tahun anggaran tanpa perlu redeploy kode.

---

### Tahap 3 — Integrasi Data Sistem (Opsional)

- [ ] **3.1 Tarik data otomatis dari modul Sopokdate**
  - Untuk bukti yang datanya sudah tersedia di sistem (mis. rekap kehadiran guru/siswa atau jurnal), tambahkan aksi *“Ambil dari Data Sistem”* agar guru tidak perlu menyusun rekap manual dari nol.

---

## Checklist Verifikasi (Saat Eksekusi Tahap 1)

- [x] Semua 26 indikator (A–E) memiliki penjelasan bahasa awam yang akurat dan status `wajib`/`pendukung`.
- [x] Setiap tautan `template_url` dan `contoh_url` dapat dibuka/diunduh tanpa 404.
- [x] Modal `Lihat Contoh` berfungsi baik untuk gambar maupun PDF di layar mobile & desktop.
- [x] Tampilan mengikuti standar `sopokdate-design-system` (light & dark mode).
- [x] Alur upload, simpan draf, dan pemilihan tingkat di `app/pages/edm/isi/[bagian].vue` tidak mengalami regresi.
