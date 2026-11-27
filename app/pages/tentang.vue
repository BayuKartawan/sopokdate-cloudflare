<template>
  <div class="page-layout pb-28 lg:pb-12 space-y-6 sm:space-y-8">
    <!-- Header Halaman -->
    <PageHeader
      title="Tentang Aplikasi"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Tentang Aplikasi' },
      ]"
    />

    <div class="w-full space-y-6 sm:space-y-8">
      <!-- 1. Hero Card: Identitas & Visi Aplikasi -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xs">
        <div class="flex flex-col md:flex-row items-start gap-6 sm:gap-8">
          <!-- Logo Sopokdate -->
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex items-center justify-center shrink-0 shadow-xs">
            <LogoSopokdate class="w-full h-full text-slate-800 dark:text-slate-100" />
          </div>

          <!-- Info Pokok -->
          <div class="grow space-y-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight theme-text-heading">
                {{ appName }}
              </h1>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Cloudflare Edition
              </span>
            </div>

            <p class="text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400">
              Sistem Informasi Manajemen Madrasah Modern Terintegrasi
            </p>

            <p class="text-sm theme-text-secondary leading-relaxed max-w-4xl">
              <span class="font-bold theme-text-heading">Sopokdate</span> merupakan platform manajemen terpadu yang dirancang khusus untuk memenuhi kebutuhan tata kelola operasional madrasah secara menyeluruh. Mulai dari administrasi akademik GTK dan siswa, presensi digital, penjadwalan ujian otomatis bebas bentrok, repositori naskah soal asesmen, instrumen evaluasi diri (EDM), hingga pembukuan persuratan digital—seluruhnya terangkum dalam satu ekosistem komputasi awan yang responsif, aman, dan efisien berbasis infrastruktur Cloudflare Edge.
            </p>

            <!-- Highlights Bar -->
            <div class="pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col">
                <span class="text-xs font-medium theme-text-muted">Modul Terpadu</span>
                <span class="text-sm sm:text-base font-bold theme-text-heading">6 Modul Inti</span>
              </div>
              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col">
                <span class="text-xs font-medium theme-text-muted">Penjadwalan</span>
                <span class="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">Bebas Bentrok</span>
              </div>
              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col">
                <span class="text-xs font-medium theme-text-muted">Infrastruktur</span>
                <span class="text-sm sm:text-base font-bold theme-text-heading">Cloudflare D1</span>
              </div>
              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col">
                <span class="text-xs font-medium theme-text-muted">Hak Akses</span>
                <span class="text-sm sm:text-base font-bold theme-text-heading">Multi-Peran</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Modul & Kemampuan Utama -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xs space-y-6">
        <div class="flex items-center gap-3 border-b theme-border pb-4">
          <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-base sm:text-lg font-bold tracking-tight theme-text-heading">
              Modul & Kemampuan Utama
            </h2>
            <p class="text-xs sm:text-sm theme-text-secondary">
              Fitur terpadu untuk mendukung tata kelola harian dan jangka panjang madrasah.
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <!-- Modul Akademik -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <GraduationCap class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Akademik & Siswa
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Manajemen data pendidik dan tenaga kependidikan (GTK), buku induk siswa, rombongan belajar, mutasi masuk/keluar, dan penelusuran rekam jejak alumni secara komprehensif.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Buku Induk</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Data GTK</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Alumni & Mutasi</span>
            </div>
          </div>

          <!-- Modul Jadwal & Ujian -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Calendar class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Jadwal & Penjadwalan Ujian
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Penyusunan jadwal otomatis berakurasi tinggi yang bebas bentrok jadwal guru dan ruangan, pemetaan beban jam kurikulum, serta pembagian sesi dan penugasan pengawas ujian.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Bebas Bentrok</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Distribusi Jam</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Sesi & Pengawas</span>
            </div>
          </div>

          <!-- Modul Kirim Soal & Kisi -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <FileUp class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Pustaka & Naskah Soal
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Kanal digital pengumpulan naskah soal dan kisi-kisi asesmen dari para guru mata pelajaran, pelacakan status kelengkapan secara real-time, serta verifikasi kelayakan oleh panitia.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Kirim Naskah</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Kisi-kisi</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Verifikasi Panitia</span>
            </div>
          </div>

          <!-- Modul Presensi & Kalender -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <CalendarCheck class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Presensi & Kalender
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Presensi harian siswa dengan rekapitulasi otomatis (Hadir, Sakit, Izin, Alpa), penandaan kalender kegiatan akademik, pencatatan libur resmi, dan cetak laporan presensi periodik.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Presensi Siswa</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Agenda Madrasah</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Rekapitulasi Bulanan</span>
            </div>
          </div>

          <!-- Modul Persuratan -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Mails class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Persuratan Digital
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Pencatatan surat masuk dan surat keluar berpenomoran otomatis standar madrasah, pengarsipan berkas pindaian (PDF/Word), serta pencatatan lembar disposisi pimpinan.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Nomor Otomatis</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Arsip Pindaian</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Lembar Disposisi</span>
            </div>
          </div>

          <!-- Modul EDM & BOS -->
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-500/30 transition-all group">
            <div class="space-y-2.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <ClipboardCheck class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                EDM & Administrasi BOS
              </h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Instrumen Evaluasi Diri Madrasah (EDM) 5 budaya mutu dengan perhitungan skor otomatis, pencetakan kuitansi BOS resmi, serta penatausahaan nota penerimaan honorarium.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t theme-border flex flex-wrap gap-1.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">5 Budaya Mutu</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Kuitansi BOS</span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">Nota Honor</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Keunggulan Arsitektur Sistem -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xs space-y-6">
        <div class="flex items-center gap-3 border-b theme-border pb-4">
          <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-base sm:text-lg font-bold tracking-tight theme-text-heading">
              Keunggulan & Kualitas Sistem
            </h2>
            <p class="text-xs sm:text-sm theme-text-secondary">
              Standar arsitektur perangkat lunak modern untuk keandalan dan kenyamanan pengguna.
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex gap-4 items-start">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Zap class="w-5 h-5" />
            </div>
            <div class="space-y-1.5">
              <h3 class="font-bold text-sm sm:text-base theme-text-heading">Performa Edge Instan</h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Ditenagai Cloudflare Workers dan D1 SQL dengan replikasi edge global, menghasilkan waktu muat data super cepat tanpa beban pemeliharaan server lokal.
              </p>
            </div>
          </div>

          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex gap-4 items-start">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 class="w-5 h-5" />
            </div>
            <div class="space-y-1.5">
              <h3 class="font-bold text-sm sm:text-base theme-text-heading">Keamanan & Privasi Data</h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Perlindungan autentikasi JWT terenkripsi dengan pembatasan hak akses ketat antara peran Admin, Kepala Madrasah, dan Guru untuk integritas seluruh arsip.
              </p>
            </div>
          </div>

          <div class="p-5 rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/40 flex gap-4 items-start">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Smartphone class="w-5 h-5" />
            </div>
            <div class="space-y-1.5">
              <h3 class="font-bold text-sm sm:text-base theme-text-heading">Responsif & Siap PWA</h3>
              <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
                Antarmuka minimalis ramah pengguna yang nyaman diakses pada smartphone, tablet, maupun desktop, serta dapat diinstal langsung sebagai Web App.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Dua Kolom: Pengembang & Fondasi Teknologi -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Kolom Kiri: Pengembang & Hak Cipta -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6">
          <div class="space-y-5">
            <div class="flex items-center gap-2.5 border-b theme-border pb-3">
              <Code2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 class="text-base sm:text-lg font-bold tracking-tight theme-text-heading">
                Pengembang & Hak Cipta
              </h2>
            </div>

            <!-- Profile Box -->
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border theme-border bg-slate-50/80 dark:bg-slate-900/40">
              <div class="flex items-center gap-3.5">
                <div class="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/25 font-bold text-base shadow-xs">
                  BK
                </div>
                <div>
                  <span class="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 mb-1">
                    Inisiator & Full-Stack Developer
                  </span>
                  <h3 class="text-base font-bold theme-text-heading">Bayu Kartawan</h3>
                  <p class="text-xs theme-text-secondary mt-0.5 leading-snug">
                    Didedikasikan untuk kemajuan transformasi digital madrasah modern.
                  </p>
                </div>
              </div>

              <a
                href="https://www.instagram.com/blim.bink/"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white transition-all shadow-xs shrink-0 cursor-pointer"
              >
                <Instagram class="w-3.5 h-3.5" />
                <span>@blim.bink</span>
              </a>
            </div>

            <p class="text-xs sm:text-sm theme-text-secondary leading-relaxed">
              Pengembangan platform Sopokdate difokuskan pada penyelesaian kendala nyata di madrasah: memangkas waktu kerja administrasi guru dan operator, menihilkan potensi jadwal bentrok, serta mendigitalisasi dokumen penting agar aman dan mudah diakses kapan saja.
            </p>
          </div>

          <div class="pt-4 border-t theme-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs theme-text-secondary">
            <p>© 2024–{{ currentYear }} {{ appName }}. Hak cipta dilindungi undang-undang.</p>
            <span class="font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Operasional Aktif
            </span>
          </div>
        </div>

        <!-- Kolom Kanan: Fondasi Teknologi -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6">
          <div class="space-y-5">
            <div class="flex items-center gap-2.5 border-b theme-border pb-3">
              <Layers class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 class="text-base sm:text-lg font-bold tracking-tight theme-text-heading">
                Fondasi Teknologi
              </h2>
            </div>

            <div class="grid grid-cols-2 gap-3 sm:gap-3.5">
              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">Nuxt 3</span>
                  <span class="text-xs font-semibold theme-text-heading">Universal Framework</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Vue 3 SSR & reaktivitas modern</p>
              </div>

              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">Cloudflare D1</span>
                  <span class="text-xs font-semibold theme-text-heading">Edge SQL Database</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Serverless SQLite terdistribusi global</p>
              </div>

              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">Tailwind CSS v4</span>
                  <span class="text-xs font-semibold theme-text-heading">Modern Styling</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Desain utilitas adaptif & responsif</p>
              </div>

              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">Cloudflare Workers</span>
                  <span class="text-xs font-semibold theme-text-heading">Edge Compute</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Eksekusi API serverless tanpa cold-start</p>
              </div>

              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">Lucide Icons</span>
                  <span class="text-xs font-semibold theme-text-heading">Clean Iconography</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Ikon visual tajam dan seragam</p>
              </div>

              <div class="p-3.5 rounded-xl border theme-border bg-slate-50/80 dark:bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <span class="block font-bold text-sm text-emerald-600 dark:text-emerald-400">SheetJS & PDF</span>
                  <span class="text-xs font-semibold theme-text-heading">Export & Cetak</span>
                </div>
                <p class="text-[11px] theme-text-secondary mt-1">Otomasi cetak dokumen & ekspor data</p>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t theme-border flex items-center justify-between text-xs theme-text-secondary">
            <span>Arsitektur Serverless Global Edge</span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              Low-Latency CDN
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  Code2,
  Instagram,
  Sparkles,
  GraduationCap,
  Calendar,
  FileUp,
  CalendarCheck,
  Mails,
  ClipboardCheck,
  Layers,
  ShieldCheck,
  Zap,
  Smartphone,
  CheckCircle2,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import LogoSopokdate from "~/assets/logo-sopokdate.vue";

definePageMeta({
  requiresAuth: true,
});

useHead({
  title: "Tentang Aplikasi - Sopokdate",
  meta: [
    {
      name: "description",
      content: "Informasi sistem, pengembang, dan fitur ekosistem aplikasi Sopokdate",
    },
  ],
});

const config = useRuntimeConfig();
const appName = computed(() => config.public.appName || "Sopokdate");
const currentYear = new Date().getFullYear();
</script>
