---
name: sopokdate-design-system
description: >-
  Design system, UI/UX principles, component guidelines, color tokens, and typography standards
  for Sopokdate Nuxt 3 application. Use whenever designing, refactoring, building, or styling
  pages, components, buttons, dropdowns, headers, tabs, or modals in Sopokdate.
---

# Sopokdate Design System & UI/UX Principles

Panduan standar desain UI/UX untuk aplikasi **Sopokdate** (Nuxt 3 + Tailwind CSS v4). Gunakan pedoman ini dalam setiap pembuatan atau refactoring halaman dan komponen agar estetika aplikasi selalu konsisten, nyaman dipandang lama (*tidak cepat jenuh*), memiliki kontras yang seimbang antara mode terang/gelap, serta minimalis dan berorientasi pada kemudahan pengguna.

---

## 1. Prinsip Utama Desain (Core Design Philosophy)

1. **Simpel, Bersih, & Minimalis (Spacious & Clean)**:
   - Hindari dekorasi berlebihan seperti glow efek saturated, gradient warna-warni yang mencolok, atau shadow tebal yang membebani mata.
   - Berikan *whitespace* (jarak antar elemen) yang cukup: ruang bernapas membuat data administrasi sekolah mudah dicerna.
2. **Kontras & Kedalaman Fisik (No Washed-Out Light Mode)**:
   - **Mode Terang**: Canvas dasar menggunakan Slate-100 (`#f1f5f9` / `--bg-primary`), sedangkan kartu/kontainer menggunakan putih bersih (`#ffffff` / `--bg-surface`) dengan border tegas Slate-300 (`#cbd5e1` / `--border-primary`). Ini mencegah tampilan terlihat datar atau cepat menjemukan.
   - **Mode Gelap**: Canvas dasar Midnight Slate (`#0b0f17`), surface kartu (`#131b2a`), dan border Slate-700/800 (`#334155`).
   - Gunakan surface sekunder yang halus (`bg-slate-50/70 dark:bg-slate-900/40`) pada bilah filter, header tabel/modal, dan card insets.
3. **Standardisasi Komponen UI**:
   - **DILARANG** menggunakan tag native `<button>` atau `<select>` secara mentah di halaman atau modal. Selalu gunakan komponen **`<BaseButton>`** dan **`<SearchableSelect>`**.
   - Gunakan **`<PageHeader>`** untuk judul halaman, dan **`<BaseTabs>`** untuk navigasi tab.
4. **Mobile First & Header Efisien**:
   - Header halaman tidak boleh memakan terlalu banyak ruang vertikal di layar ponsel. Jangan gunakan ikon raksasa atau teks deskripsi yang terlalu panjang di header mobile.
5. **Isolasi Standar Cetak (Print Styles)**:
   - Typography web modern (`Plus Jakarta Sans`) hanya untuk tampilan layar.
   - Format cetak formal/legal (rapor, surat dinas, berita acara, lembar absensi cetak) **wajib mempertahankan font legal standar** (`Arial, "Helvetica Neue", Helvetica, sans-serif !important`).

---

## 2. Tipografi (Typography)

| Konteks | Font Family | Keterangan |
| :--- | :--- | :--- |
| **Aplikasi Web (Default)** | `'Plus Jakarta Sans', sans-serif` | Modern, ramah mata, elegan dengan fitur angka tabular (`cv02, cv03, cv04, cv11`) |
| **Monospace / Kode / Jam** | `ui-monospace, SFMono-Regular, Menlo, monospace` | Jam ke, kode referensi, token |
| **Media Cetak / Dokumen Formal** | `Arial, 'Helvetica Neue', Helvetica, sans-serif !important` | Khusus `@media print` agar memenuhi kaidah administrasi madrasah |

---

## 3. Palet Warna & Semantic Tokens

- **Aksen Utama (Emerald)**:
  - Solid CTA: `bg-emerald-600 hover:bg-emerald-500 text-white`
  - Tint Badge / Background: `bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20`
- **Peringatan / Perhatian (Amber)**:
  - Warning CTA / Missing: `bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20`
- **Bahaya / Hapus (Rose / Red)**:
  - Danger CTA: `bg-red-600 hover:bg-red-500 text-white`
  - Soft Danger: `bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20`
- **Netral / Permukaan (Surface Tokens)**:
  - Canvas Body: `theme-bg` (`--bg-primary`: `#f1f5f9` / `#0b0f17`)
  - Kartu & Modal: `theme-bg-surface` (`#ffffff` / `#131b2a`)
  - Border: `theme-border` (`#cbd5e1` / `#334155`)
  - Sub-surface (Filter/Inset/Header Modal): `bg-slate-50/70 dark:bg-slate-900/40`

---

## 4. Panduan Komponen Wajib (Mandatory Components)

### 4.1 BaseButton (`~/components/ui/BaseButton.vue`)
Selalu gunakan `<BaseButton>` untuk semua interaksi tombol.

```html
<!-- Primary CTA -->
<BaseButton text="Simpan Data" variant="primary" size="md" @click="handleSave">
  <template #icon><Save class="w-4 h-4" /></template>
</BaseButton>

<!-- Secondary / Batal / Tutup -->
<BaseButton text="Batal" variant="secondary" size="sm" @click="handleClose" />

<!-- Soft Action (misal Cetak, Refresh) -->
<BaseButton text="Cetak" variant="soft" size="sm" @click="handlePrint">
  <template #icon><Printer class="w-4 h-4" /></template>
</BaseButton>

<!-- Icon Only (Aksi Tabel, Header Close, Edit, Hapus) -->
<BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="handleClose">
  <template #icon><X class="w-4 h-4 text-slate-500" /></template>
</BaseButton>
```

**Varian yang Didukung**:
- `primary`: Aksi utama warna hijau emerald solid.
- `secondary`: Tombol netral bergaris tepi tegas (`bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700`).
- `soft`: Warna emerald lembut dengan latar tint transparan.
- `ghost`: Transparan dengan efek hover halus (cocok untuk tombol ikon dan header modal).
- `danger`, `danger-soft`, `warning`, `warning-soft`, `info`, `info-soft`.

### 4.2 SearchableSelect (`~/components/ui/SearchableSelect.vue`)
Selalu gunakan `<SearchableSelect>` untuk semua dropdown pilihan.

```html
<!-- Dropdown dengan opsi dinamis -->
<SearchableSelect
  v-model="selectedClass"
  :options="classOptions"
  placeholder="-- Pilih Kelas --"
  search-placeholder="Cari kelas..."
/>

<!-- Dropdown dengan custom key label & value -->
<SearchableSelect
  v-model="selectedGuruId"
  :options="dataGuruList"
  option-label="nama_lengkap"
  option-value="id"
  placeholder="-- Pilih Guru --"
  search-placeholder="Cari nama guru..."
/>
```

**Aturan Opsi**:
- Jangan pernah memasukkan class CSS atau kode mentah tanpa label manusia.
- Format opsi yang direkomendasikan: `[{ label: 'Nama Jelas', value: 'val' }]` atau array string `['Opsi 1', 'Opsi 2']`.
- Menu dropdown otomatis ter-teleport ke `body` dengan `z-9999` dan posisi fixed dinamis, aman dari clipping overflow modal atau tabel.

### 4.3 Search Input (`~/components/ui/Search.vue`)
Gunakan `<Search>` untuk semua bilah pencarian filter tabel dan halaman agar serasi dengan `<SearchableSelect>` dan `<BaseButton>`.

```html
<Search
  v-model="searchQuery"
  placeholder="Cari data guru atau santri..."
  @searchUpdated="handleSearch"
/>
```

**Karakteristik**:
- Radius sudut menggunakan `rounded-xl` (12px), konsisten dengan `<SearchableSelect>` dan `<BaseButton>`.
- Warna border `border-slate-300 dark:border-slate-700` dengan efek hover dan ring fokus `focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20`.
- Tinggi `py-2` dan teks `text-xs sm:text-sm` sejajar sempurna saat diletakkan bersebelahan dengan dropdown atau tombol aksi.
- Dilengkapi ikon kaca pembesar di sisi kiri dan tombol reset silang (`<X>`) otomatis di sisi kanan saat input terisi.

### 4.4 PageHeader (`~/components/ui/PageHeader.vue`)
Gunakan untuk header di setiap halaman aplikasi.

```html
<PageHeader
  title="Jadwal Pelajaran"
  subtitle="Kelola dan pantau distribusi jam mengajar madrasah"
  :breadcrumbs="[
    { label: 'Beranda', to: '/' },
    { label: 'Jadwal', to: '/jadwal' },
    { label: 'Pelajaran' }
  ]"
>
  <template #actions>
    <BaseButton text="Tambah Jadwal" variant="primary" size="sm" @click="openModal">
      <template #icon><Plus class="w-4 h-4" /></template>
    </BaseButton>
  </template>
</PageHeader>
```

**Karakteristik**:
- Ringkas, bersih, tanpa ikon raksasa di mobile.
- Kontainer slot aksi otomatis responsif (`*:flex-1 *:sm:flex-none`).

### 4.4 BaseTabs (`~/components/ui/BaseTabs.vue`)
Gunakan untuk navigasi tab antar section atau kategori.

```html
<BaseTabs
  v-model="activeTab"
  :tabs="[
    { key: 'jadwal', label: 'Jadwal Mengajar' },
    { key: 'rekap', label: 'Rekap Mingguan' }
  ]"
  variant="pills"
/>
```

**Karakteristik**:
- Varian default `"pills"` memiliki kontras tinggi: tab aktif berlatar Emerald-600 teks putih berbayang halus; tab non-aktif berwarna Slate-600 dengan hover lembut.
- Varian `"underline"` dilengkapi double visual cue (latar tint emerald + border bawah).

### 4.5 Modals (`CrudModal.vue` & Custom Modals)
- Selalu gunakan wrapper `<Teleport to="body">` dan transisi `name="modal-fade"`.
- Backdrop: `bg-black/60` atau `bg-black/75`.
- Kartu modal: `rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden max-h-[90vh]`.
- Header & Footer: Beri surface sekunder `bg-slate-50/70 dark:bg-slate-900/40` dan garis pembatas `border-b theme-border` / `border-t theme-border`.
- Tombol tutup di header: `<BaseButton icon-only size="sm" variant="ghost">`.
- Tombol footer: Batal menggunakan `variant="secondary"`, Simpan/Kirim menggunakan `variant="primary"`.
- Input & Textarea: Berikan radius `rounded-xl`, border `border-slate-300 dark:border-slate-700`, dan fokus ring `focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500`.

---

## 5. Layout & Spacing Standar

1. **Halaman**:
   - Container: `page-layout px-4 sm:px-6 space-y-6 pt-6`
2. **Kartu (Cards)**:
   - Outer: `rounded-2xl border theme-border theme-bg-surface p-4 sm:p-6 shadow-xs`
   - Interaksi hover (bila dapat diklik): `hover:border-emerald-500/40 hover:shadow-md transition-all duration-200 active:scale-[0.99] cursor-pointer`
3. **Grid**:
   - Standard 2-kolom: `grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5`
   - Standard 3-kolom: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5`

---

## 6. Verifikasi & Pemeriksaan Kualitas UI

Setiap kali menyelesaikan perubahan tampilan:
1. Pastikan tidak ada elemen `<button>` atau `<select>` mentah yang tertinggal.
2. Uji kontras warna di mode terang dan mode gelap (pastikan kartu tidak menyatu datar dengan background).
3. Jalankan `npx nuxt prepare` untuk memverifikasi resolusi komponen dan bebas error TypeScript.
