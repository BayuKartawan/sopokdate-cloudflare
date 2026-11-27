# Referensi Komponen Sopokdate UI

Dokumen ini berisi contoh implementasi lengkap dan spesifikasi prop untuk komponen utama Sopokdate.

---

## 1. BaseButton (`~/components/ui/BaseButton.vue`)

### Props
- `text?: string`: Teks label tombol
- `to?: RouteLocationRaw | string`: Jika diisi, tombol bertindak sebagai NuxtLink
- `href?: string`: Jika diisi, tombol bertindak sebagai anchor tag `<a>`
- `loading?: boolean`: Menampilkan spinner animasi dan menonaktifkan klik
- `disabled?: boolean`: Menonaktifkan tombol
- `iconOnly?: boolean` (atau `icon-only`): Tombol hanya berisi icon di tengah
- `size?: "sm" | "md"`: Default `"md"` (px-4 py-2 text-sm), `"sm"` (px-3 py-1.5 text-xs)
- `variant?: ButtonVariant`:
  - `"primary"`: Emerald solid (`bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs`)
  - `"secondary"`: Surface bergaris tepi (`border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900`)
  - `"soft"`: Tint hijau lembut (`bg-emerald-500/10 text-emerald-700 dark:text-emerald-300`)
  - `"ghost"`: Transparan (`hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300`)
  - `"danger"`: Merah solid
  - `"danger-soft"`: Tint merah lembut
  - `"warning"`: Amber solid
  - `"warning-soft"`: Tint amber lembut
  - `"info"`: Biru/Sky solid
  - `"info-soft"`: Tint biru lembut
  - `"outline"`: Garis tepi emerald
- `iconColor?: "emerald" | "amber" | "red" | "sky" | "slate" | ""`: Penegasan warna ikon khusus jika diperlukan

### Slots
- `#icon`: Menempatkan icon di sebelah kiri teks (atau di tengah jika `icon-only`)
- `#default`: Kustom konten jika tidak menggunakan prop `text`

### Contoh Penggunaan
```vue
<template>
  <div class="flex items-center gap-2">
    <!-- Tombol Simpan (Primary) -->
    <BaseButton
      text="Simpan Data"
      variant="primary"
      size="sm"
      :loading="isSaving"
      @click="save"
    >
      <template #icon><Save class="w-4 h-4" /></template>
    </BaseButton>

    <!-- Tombol Batal (Secondary) -->
    <BaseButton
      text="Batal"
      variant="secondary"
      size="sm"
      @click="cancel"
    />

    <!-- Tombol Aksi Ikon (Ghost) -->
    <BaseButton
      icon-only
      size="sm"
      variant="ghost"
      title="Edit Data"
      @click="editItem"
    >
      <template #icon><Pencil class="w-4 h-4 text-slate-500" /></template>
    </BaseButton>
  </div>
</template>
```

---

## 2. SearchableSelect (`~/components/ui/SearchableSelect.vue`)

### Props
- `modelValue: string | number | null`: Nilai yang dipilih (`v-model`)
- `options: (string | SelectOption)[]`: Daftar opsi
- `optionLabel?: string`: Key untuk label (jika options adalah object array)
- `optionValue?: string`: Key untuk value (jika options adalah object array)
- `placeholder?: string`: Teks placeholder saat belum ada yang dipilih (default: `"Pilih data..."`)
- `searchPlaceholder?: string`: Teks placeholder pada input pencarian (default: `"Cari..."`)
- `disabled?: boolean`: Menonaktifkan dropdown

### Fitur
- Teleport menu ke `body` dengan `z-9999` (aman dari pembatas `overflow-hidden` di modal atau card).
- Posisi menu otomatis menghitung viewport agar tidak terpotong di bagian bawah layar.
- Dukungan filter pencarian realtime.
- Tanda centang (checkmark) pada opsi yang aktif.

---

## 3. PageHeader (`~/components/ui/PageHeader.vue`)

### Props
- `title: string`: Judul halaman (teks besar tebal)
- `subtitle?: string`: Penjelasan ringkas fungsi halaman
- `breadcrumbs?: Array<{ label: string; to?: string }>`: Navigasi jejak halaman

### Slots
- `#actions`: Wadah tombol-tombol aksi di sisi kanan (atau di bawah judul pada tampilan mobile). Kontainer ini secara otomatis memiliki layout responsif `*:flex-1 *:sm:flex-none`.
