<template>
  <Teleport to="body">
    <div
      v-if="showPengaturanModal"
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showPengaturanModal = false"
    >
      <div
        class="theme-bg-surface border theme-border rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[92vh] sm:max-h-[88vh] flex flex-col overflow-hidden shadow-2xl transition-all"
      >
        <!-- Modal Header -->
        <div class="px-4 sm:px-5 py-3 sm:py-3.5 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <SlidersHorizontal class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-sm theme-text-heading truncate">
                Pengaturan & Pembuatan Jadwal
              </h3>
              <p class="text-[11px] theme-text-muted truncate">
                Atur logika pengawas, ruang, dan susunan otomatis
              </p>
            </div>
          </div>
          <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showPengaturanModal = false">
            <template #icon><X class="w-4 h-4 text-slate-500" /></template>
          </BaseButton>
        </div>

        <!-- Modal Body (Compact & Responsive) -->
        <div class="p-4 sm:p-5 overflow-y-auto space-y-4 custom-scrollbar text-xs">
          <!-- Compact Info Agenda Pill -->
          <div
            v-if="selectedEvent"
            class="px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border theme-border flex flex-wrap items-center justify-between gap-2"
          >
            <div class="flex items-center gap-2 truncate">
              <span class="font-bold theme-text-heading truncate">{{ selectedEvent.nama_ujian }}</span>
              <span class="theme-text-muted">•</span>
              <span class="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">{{ selectedEvent.tahun_pelajaran }}</span>
            </div>
            <div class="text-[11px] theme-text-muted flex items-center gap-2">
              <span>{{ examDateList.length }} Hari</span>
              <span>•</span>
              <span>{{ currentEventSesiList.length }} Sesi/Hari</span>
            </div>
          </div>

          <!-- 1. Opsi Pengawas Ujian -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="font-semibold theme-text flex items-center gap-1.5">
                <Users class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Aturan Pengawas Ujian</span>
              </label>
              <span class="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                Jadwal Reguler & Alokasi
              </span>
            </div>

            <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-900/60 border theme-border rounded-xl">
              <button
                type="button"
                @click="scheduleSettings.opsiPengawas = 'guru_pengampu'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiPengawas === 'guru_pengampu'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Guru Pengampu
              </button>
              <button
                type="button"
                @click="scheduleSettings.opsiPengawas = 'bukan_guru_pengampu'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiPengawas === 'bukan_guru_pengampu'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Pengawas Silang
              </button>
              <button
                type="button"
                @click="scheduleSettings.opsiPengawas = 'tanpa_pengawas'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiPengawas === 'tanpa_pengawas'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Tanpa Pengawas
              </button>
            </div>

            <p class="text-[11px] theme-text-muted px-1 leading-relaxed">
              <span v-if="scheduleSettings.opsiPengawas === 'guru_pengampu'">
                Otomatis mengisi guru pengampu mata pelajaran yang mengajar di kelas ini (diambil dari jadwal pelajaran reguler & alokasi jam).
              </span>
              <span v-else-if="scheduleSettings.opsiPengawas === 'bukan_guru_pengampu'">
                Pengawas silang / netral dari guru lain yang tidak mengajar mapel ini di kelas terkait (beban mengawas dibagi merata).
              </span>
              <span v-else>
                Slot pengawas dikosongkan terlebih dahulu untuk diatur manual per sesi slot.
              </span>
            </p>

            <!-- Toggle Fallback Pengawas Pengganti -->
            <div
              v-if="scheduleSettings.opsiPengawas === 'guru_pengampu'"
              class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border theme-border mt-1"
            >
              <div class="space-y-0.5 pr-2">
                <div class="text-[11px] font-semibold theme-text flex items-center gap-1.5">
                  <Sparkles class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Pengawas Cadangan (Anti-Kosong)</span>
                </div>
                <div class="text-[10px] theme-text-muted leading-snug">
                  Jika guru mapel bentrok atau mencapai batas ruang di sesi ini, otomatis tugaskan guru lain yang sedang luang agar slot tidak kosong.
                </div>
              </div>
              <button
                type="button"
                @click="scheduleSettings.fallbackPengawasNetral = !(scheduleSettings.fallbackPengawasNetral !== false)"
                class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
                :class="scheduleSettings.fallbackPengawasNetral !== false ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'"
              >
                <span
                  class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out"
                  :class="scheduleSettings.fallbackPengawasNetral !== false ? 'translate-x-4' : 'translate-x-0'"
                />
              </button>
            </div>
          </div>

          <!-- 2. Batas Ruang Ganda (Anti-Bentrok Sesi Sama) -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="font-semibold theme-text flex items-center gap-1.5">
                <ShieldCheck class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Batas Ruang Ganda Pengawas</span>
              </label>
              <span class="text-[10px] theme-text-muted">Sesi yang Sama</span>
            </div>

            <div class="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-900/60 border theme-border rounded-xl">
              <button
                type="button"
                @click="scheduleSettings.maxGandaNgawas = 1"
                class="py-2 px-1 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.maxGandaNgawas === 1
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                1 Ruang
              </button>
              <button
                type="button"
                @click="scheduleSettings.maxGandaNgawas = 2"
                class="py-2 px-1 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.maxGandaNgawas === 2
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Maks. 2
              </button>
              <button
                type="button"
                @click="scheduleSettings.maxGandaNgawas = 3"
                class="py-2 px-1 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.maxGandaNgawas === 3
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Maks. 3
              </button>
              <button
                type="button"
                @click="scheduleSettings.maxGandaNgawas = 99"
                class="py-2 px-1 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.maxGandaNgawas === 99
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Bebas
              </button>
            </div>

            <p class="text-[11px] theme-text-muted px-1 leading-relaxed">
              <span v-if="scheduleSettings.maxGandaNgawas === 1">
                1 guru hanya boleh mengawasi <strong>1 ruang</strong> per sesi jam (anti-bentrok / jadwal tunggal).
              </span>
              <span v-else-if="scheduleSettings.maxGandaNgawas === 2">
                1 guru dapat ditugaskan mengawasi hingga <strong>maksimal 2 ruang</strong> pada sesi jam yang sama.
              </span>
              <span v-else-if="scheduleSettings.maxGandaNgawas === 3">
                1 guru dapat ditugaskan mengawasi hingga <strong>maksimal 3 ruang</strong> pada sesi jam yang sama.
              </span>
              <span v-else>
                Tidak ada batasan ganda ruang ngawas pada sesi jam yang sama.
              </span>
            </p>
          </div>

          <!-- 3. Opsi Ruang Ujian -->
          <div class="space-y-1.5">
            <label class="font-semibold theme-text flex items-center gap-1.5">
              <DoorOpen class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Penetapan Ruang Ujian</span>
            </label>

            <div class="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-900/60 border theme-border rounded-xl">
              <button
                type="button"
                @click="scheduleSettings.opsiRuang = 'ruang_kelas'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiRuang === 'ruang_kelas'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Ruang Kelas
              </button>
              <button
                type="button"
                @click="scheduleSettings.opsiRuang = 'nomor_berurutan'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiRuang === 'nomor_berurutan'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Nomor Urut
              </button>
              <button
                type="button"
                @click="scheduleSettings.opsiRuang = 'kosong'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.opsiRuang === 'kosong'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Kosongkan
              </button>
            </div>

            <p class="text-[11px] theme-text-muted px-1 leading-relaxed">
              <span v-if="scheduleSettings.opsiRuang === 'ruang_kelas'">
                Sesuai nama rombel/kelas (Contoh: <em>Ruang Kelas 1 A</em>).
              </span>
              <span v-else-if="scheduleSettings.opsiRuang === 'nomor_berurutan'">
                Penomoran berurutan per kelas (Contoh: <em>Ruang 01, Ruang 02</em>, dst.).
              </span>
              <span v-else>
                Kolom ruang dikosongkan terlebih dahulu untuk diisi manual.
              </span>
            </p>
          </div>

          <!-- 4. Penyaringan Hari Libur Kalender -->
          <div class="space-y-1.5 pt-2 border-t theme-border">
            <div class="flex items-center justify-between">
              <label class="font-semibold theme-text flex items-center gap-1.5">
                <CalendarOff class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Penyaringan Hari Libur</span>
              </label>
              <span class="text-[10px] theme-text-muted">Kalender Pendidikan</span>
            </div>

            <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-900/60 border theme-border rounded-xl">
              <button
                type="button"
                @click="scheduleSettings.lewatiHariLibur = true"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.lewatiHariLibur !== false
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Ya (Lewati Libur)
              </button>
              <button
                type="button"
                @click="scheduleSettings.lewatiHariLibur = false"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs cursor-pointer border"
                :class="[
                  scheduleSettings.lewatiHariLibur === false
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Tidak (Semua Hari)
              </button>
            </div>

            <p class="text-[11px] theme-text-muted px-1 leading-relaxed">
              <span v-if="scheduleSettings.lewatiHariLibur !== false">
                Otomatis melewati agenda libur di kalender & libur mingguan tanpa membuat slot ujian.
              </span>
              <span v-else>
                Semua tanggal dalam rentang ujian akan dibuatkan slot sesi (termasuk hari libur).
              </span>
            </p>
          </div>

          <!-- 5. Cakupan & Opsi Pembuatan -->
          <div class="space-y-2 pt-2 border-t theme-border">
            <label class="font-semibold theme-text flex items-center gap-1.5">
              <Sparkles class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Target Pembuatan Jadwal</span>
            </label>

            <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900/60 border theme-border rounded-xl">
              <button
                type="button"
                @click="scheduleSettings.scopeGenerate = 'kelas_aktif'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs truncate cursor-pointer border"
                :class="[
                  scheduleSettings.scopeGenerate === 'kelas_aktif'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                {{ getKelasName(selectedKelas) || 'Kelas Aktif' }}
              </button>
              <button
                type="button"
                @click="scheduleSettings.scopeGenerate = 'semua_kelas'"
                class="py-2 px-2 rounded-lg text-center font-medium transition-all text-[11px] sm:text-xs truncate cursor-pointer border"
                :class="[
                  scheduleSettings.scopeGenerate === 'semua_kelas'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold border-emerald-500/30 shadow-xs'
                    : 'border-transparent theme-text-muted hover:theme-text'
                ]"
              >
                Semua Kelas ({{ kelasList.length }})
              </button>
            </div>

            <label class="flex items-center gap-2 text-[11px] theme-text-muted pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                v-model="scheduleSettings.overwriteExisting"
                class="accent-emerald-500 w-3.5 h-3.5 rounded"
              />
              <span>Timpa jadwal yang sudah ada (reset jadwal kelas sebelum menyusun)</span>
            </label>
          </div>
        </div>

        <!-- Modal Footer (Responsive Mobile & Desktop) -->
        <div class="p-3 sm:p-4 border-t theme-border flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
          <BaseButton text="Batal" variant="secondary" size="sm" @click="showPengaturanModal = false" />

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <!-- Action 1: Terapkan Pengawas & Ruang Saja -->
            <BaseButton
              text="Terapkan Pengawas & Ruang"
              variant="soft"
              size="sm"
              title="Terapkan aturan pengawas dan ruang ke jadwal mapel yang sudah ada"
              @click="terapkanPengawasDanRuang"
            >
              <template #icon><Users class="w-3.5 h-3.5 shrink-0" /></template>
            </BaseButton>

            <!-- Action 2: Buat Jadwal Otomatis Lengkap -->
            <BaseButton
              text="Buat Jadwal Otomatis"
              variant="primary"
              size="sm"
              @click="generateJadwalOtomatis"
            >
              <template #icon><Sparkles class="w-3.5 h-3.5 shrink-0" /></template>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {
  SlidersHorizontal,
  Users,
  ShieldCheck,
  DoorOpen,
  CalendarOff,
  Sparkles,
  X,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  showPengaturanModal,
  selectedEvent,
  selectedKelas,
  kelasList,
  examDateList,
  currentEventSesiList,
  scheduleSettings,
  getKelasName,
  generateJadwalOtomatis,
  terapkanPengawasDanRuang,
} = useJadwalUjian();
</script>
