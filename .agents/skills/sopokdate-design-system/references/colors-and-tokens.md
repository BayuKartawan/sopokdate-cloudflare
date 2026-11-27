# Token Warna & Aturan Kontras Sopokdate

Dokumen ini mendokumentasikan CSS Variables dan padanan utility classes Tailwind CSS yang digunakan pada `app/assets/css/main.css`.

---

## 1. CSS Custom Properties

| Token | Mode Terang | Mode Gelap | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#f1f5f9` (Slate-100) | `#0b0f17` (Midnight) | Latar belakang kanvas aplikasi (`theme-bg`) |
| `--bg-surface` | `#ffffff` (Pure White) | `#131b2a` (Deep Slate) | Permukaan kartu, modal, header panel (`theme-bg-surface`) |
| `--bg-secondary` | `#e2e8f0` (Slate-200) | `#1e293b` (Slate-800) | Well, latar tombol nonaktif, inset panel |
| `--border-primary` | `#cbd5e1` (Slate-300) | `#334155` (Slate-700) | Garis batas kartu, modal, pemisah section (`theme-border`) |
| `--border-subtle` | `#e2e8f0` (Slate-200) | `#1e293b` (Slate-800) | Garis pemisah baris tabel yang sangat tipis |
| `--text-primary` | `#0f172a` (Slate-900) | `#f8fafc` (Slate-50) | Teks utama (`theme-text`, `theme-text-heading`) |
| `--text-secondary` | `#475569` (Slate-600) | `#94a3b8` (Slate-400) | Teks pendukung, deskripsi, paragraf |
| `--text-muted` | `#64748b` (Slate-500) | `#64748b` (Slate-500) | Teks placeholder, waktu, keterangan kecil |

---

## 2. Kenapa Mode Terang Sebelumnya Terasa Cepat Jenuh?

Pada versi lama, warna canvas (`--bg-primary`) dan warna kartu (`--bg-surface`) menggunakan warna putih atau abu-abu pucat yang hampir identik (`#f8fafc` vs `#ffffff`), dengan garis border yang sangat tipis (`#e2e8f0`). Akibatnya:
1. Mata manusia tidak dapat membedakan batas fisik antara halaman dasar dan kartu konten.
2. Semua elemen tampak menyatu datar tanpa kedalaman visual (flat blur).
3. Active tab dan inactive tab memiliki kontras warna yang terlalu tipis.

**Solusi yang Diterapkan**:
1. Menurunkan nilai canvas ke `#f1f5f9` (Slate-100) dan menaikkan kontras border ke `#cbd5e1` (Slate-300). Kartu putih sekarang "mengapung" dengan jelas di atas latar kanvas.
2. Active tabs pada `<BaseTabs>` diberikan warna emerald solid `#059669` dengan teks putih, sehingga status aktif seketika terbaca oleh mata tanpa keraguan.
3. Kontrol dropdown dan button memiliki tepi tajam dengan hover state tactile (`active:scale-[0.98]`).
