<template>
  <div class="page-layout space-y-6">
    <!-- Header Halaman -->
    <PageHeader
      title="Tentang Aplikasi"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Tentang Aplikasi' },
      ]"
    />

    <div class="w-full space-y-6">
      <!-- 1. Hero Card: Identitas Aplikasi -->
      <div class="rounded-2xl border theme-border theme-bg p-5 sm:p-7 shadow-xs">
        <div class="flex flex-col sm:flex-row items-start gap-5">
          <!-- Logo -->
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-500/10 border theme-border-subtle p-3 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
            <LogoSopokdate class="w-full h-full text-slate-800 dark:text-slate-100" />
          </div>

          <!-- Info Pokok -->
          <div class="grow space-y-2">
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight theme-text-heading">
                {{ appName }}
              </h1>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono">
                v2.7.0
              </span>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border theme-border-subtle">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Cloudflare Edition
              </span>
            </div>

            <p class="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Sistem Informasi Manajemen Madrasah Modern Terintegrasi
            </p>

            <p class="text-xs sm:text-sm theme-text-muted leading-relaxed max-w-4xl">
              Sopokdate merupakan platform komprehensif yang dirancang untuk mempermudah tata kelola data akademik, presensi siswa dan guru, penjadwalan ujian otomatis bebas bentrok, pengarsipan berkas naskah soal, evaluasi diri madrasah (EDM), hingga administrasi persuratan dalam satu ekosistem digital yang cepat, responsif, dan aman berbasis infrastruktur Cloudflare.
            </p>
          </div>
        </div>
      </div>

      <!-- 2. Modul & Fitur Unggulan -->
      <div class="rounded-2xl border theme-border theme-bg p-5 sm:p-6 shadow-xs space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Sparkles class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 class="text-xs font-bold uppercase tracking-wider theme-text-heading">
              Modul & Kemampuan Utama
            </h2>
          </div>
          <span class="text-[11px] theme-text-muted font-mono">6 Modul Inti</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <!-- Modul Akademik -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">Akademik & Siswa</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Pengelolaan profil guru tendik, basis data siswa terpadu, buku induk, rombongan belajar, mutasi masuk/keluar, dan penelusuran data alumni.
              </p>
            </div>
          </div>

          <!-- Modul Jadwal & Ujian -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Calendar class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">Jadwal & Penjadwalan Ujian</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Pemetaan struktur kurikulum, alokasi jam mengajar, penyusunan jadwal otomatis bebas bentrok, serta distribusi sesi & pengawas ujian.
              </p>
            </div>
          </div>

          <!-- Modul Kirim Soal & Kisi -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <FileUp class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">Pustaka & Naskah Soal</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Kanal terpadu pengiriman berkas soal dan kisi-kisi oleh guru mata pelajaran, pelacakan progres kelengkapan, dan verifikasi persetujuan admin.
              </p>
            </div>
          </div>

          <!-- Modul Presensi & Kalender -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <CalendarCheck class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">Presensi & Kalender</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Presensi digital siswa, agenda asesmen, pemantauan agenda libur resmi madrasah, dan pencetakan rekapitulasi kehadiran berkala.
              </p>
            </div>
          </div>

          <!-- Modul Persuratan -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Mails class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">Persuratan Digital</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Pencatatan surat masuk dan surat keluar berpenomoran otomatis, upload berkas pindaian (PDF/Word), dan tracking status disposisi.
              </p>
            </div>
          </div>

          <!-- Modul EDM & BOS -->
          <div class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary flex gap-3.5 items-start">
            <div class="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ClipboardCheck class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-xs sm:text-sm theme-text-heading mb-1">EDM & Administrasi BOS</h3>
              <p class="theme-text-muted text-[11px] leading-relaxed">
                Instrumen Evaluasi Diri Madrasah (EDM) 5 budaya mutu, rekapitulasi skor, pencetakan kuitansi BOS, dan nota penerimaan honorarium.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Dua Kolom: Pengembang & Fondasi Teknologi -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Kolom Kiri: Pengembang & Hak Cipta -->
        <div class="rounded-2xl border theme-border theme-bg p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-4">
              <Code2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 class="text-xs font-bold uppercase tracking-wider theme-text-heading">
                Pengembang & Hak Cipta
              </h2>
            </div>

            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border theme-border-subtle theme-bg-secondary">
              <div class="flex items-center gap-3.5">
                <div class="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border theme-border-subtle font-bold text-sm">
                  BK
                </div>
                <div>
                  <p class="text-[11px] theme-text-muted">Inisiator & Pengembang</p>
                  <h3 class="text-sm font-bold theme-text-heading">Bayu Kartawan</h3>
                  <p class="text-[11px] theme-text-muted">
                    Dibuat untuk kemajuan tata kelola teknologi madrasah modern.
                  </p>
                </div>
              </div>

              <a
                href="https://www.instagram.com/blim.bink/"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs shrink-0"
              >
                <Instagram class="w-3.5 h-3.5" />
                <span>@blim.bink</span>
              </a>
            </div>
          </div>

          <div class="mt-4 pt-3.5 border-t theme-border-subtle flex flex-col sm:flex-row items-center justify-between gap-2 text-xs theme-text-muted">
            <p>© 2024-{{ currentYear }} {{ appName }}. Hak cipta dilindungi undang-undang.</p>
            <p class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Madrasah Digital Andal</p>
          </div>
        </div>

        <!-- Kolom Kanan: Fondasi Teknologi -->
        <div class="rounded-2xl border theme-border theme-bg p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-4">
              <Layers class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 class="text-xs font-bold uppercase tracking-wider theme-text-heading">
                Fondasi Teknologi
              </h2>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="p-3 rounded-xl border theme-border-subtle theme-bg-secondary">
                <span class="block font-bold theme-text-heading text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">Nuxt 3</span>
                <span class="text-[10px] theme-text-muted">Vue 3 Framework</span>
              </div>
              <div class="p-3 rounded-xl border theme-border-subtle theme-bg-secondary">
                <span class="block font-bold theme-text-heading text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">Cloudflare D1</span>
                <span class="text-[10px] theme-text-muted">Edge SQL Database</span>
              </div>
              <div class="p-3 rounded-xl border theme-border-subtle theme-bg-secondary">
                <span class="block font-bold theme-text-heading text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">Tailwind CSS v4</span>
                <span class="text-[10px] theme-text-muted">Modern Utility CSS</span>
              </div>
              <div class="p-3 rounded-xl border theme-border-subtle theme-bg-secondary">
                <span class="block font-bold theme-text-heading text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">Lucide Icons</span>
                <span class="text-[10px] theme-text-muted">Clean Vector Icons</span>
              </div>
            </div>
          </div>

          <div class="mt-4 pt-3.5 border-t theme-border-subtle flex items-center justify-between text-xs theme-text-muted">
            <span>Arsitektur Serverless</span>
            <span class="font-mono text-[11px]">Global Edge CDN</span>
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
