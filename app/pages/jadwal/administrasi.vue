<!-- app/pages/jadwal/administrasi.vue -->
<template>
  <div class="min-h-screen print:min-h-0 print:p-0 print:m-0">
    <div class="page-layout pb-24 print:p-0 print:m-0 print:max-w-none print:w-full print:block">
      <!-- PageHeader (Hidden on print) -->
      <div class="print:hidden">
        <UiPageHeader
          title="Administrasi Ujian"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Jadwal', to: '/jadwal/buat' },
            { label: 'Jadwal Ujian', to: '/jadwal/ujian' },
            { label: 'Administrasi Ujian' },
          ]"
        >
          <template #actions>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
              <div class="w-full sm:w-40">
                <SearchableSelect
                  v-model="selectedTapel"
                  :options="tapelOptions"
                  placeholder="Tahun Pelajaran"
                  search-placeholder="Cari tahun..."
                  @change="onTapelChange"
                />
              </div>
              <div class="w-full sm:w-72">
                <SearchableSelect
                  v-model="selectedEventId"
                  :options="eventOptions"
                  placeholder="Pilih Agenda Ujian"
                  search-placeholder="Cari agenda ujian..."
                  @change="onEventChange"
                />
              </div>
            </div>
          </template>
        </UiPageHeader>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col justify-center items-center py-20 gap-3">
        <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
        <p class="text-xs font-medium theme-text-muted">Memuat data administrasi ujian...</p>
      </div>

      <template v-else>
        <!-- Empty State: Belum Ada Agenda -->
        <div
          v-if="!selectedEvent"
          class="text-center py-16 theme-bg-surface rounded-2xl border border-dashed theme-border p-8 space-y-4 print:hidden shadow-xs"
        >
          <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <CalendarX2 class="w-7 h-7" />
          </div>
          <div class="space-y-1">
            <h3 class="theme-text-heading font-bold text-base">Belum Ada Agenda Ujian yang Dipilih</h3>
            <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
              Silakan pilih Agenda Ujian pada dropdown di atas untuk mengelola berkas administrasi, atau buat agenda baru di menu
              <NuxtLink to="/jadwal/ujian" class="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold">Jadwal Ujian</NuxtLink>.
            </p>
          </div>
        </div>

        <!-- Tab Switcher dengan BaseTabs -->
        <div v-if="selectedEvent" class="mb-6 print:hidden">
          <BaseTabs
            v-model="activeDocTab"
            :items="tabList"
            variant="pills"
            full-width
          />
        </div>

        <!-- Tab Contents -->
        <template v-if="selectedEvent">
          <AdministrasiUjianSkPanitia v-if="activeDocTab === 'sk_panitia'" />
          <AdministrasiUjianSkPengawas v-else-if="activeDocTab === 'sk_pengawas'" />
          <AdministrasiUjianTataTertib v-else-if="activeDocTab === 'tata_tertib'" />
          <AdministrasiUjianDaftarHadir v-else-if="activeDocTab === 'daftar_hadir'" />
        </template>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, markRaw, onMounted } from "vue";
import {
  CalendarX2,
  FileSignature,
  ShieldCheck,
  ScrollText,
  ClipboardList,
  Loader2,
} from "lucide-vue-next";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  isLoading,
  selectedTapel,
  tapelOptions,
  onTapelChange,
  selectedEventId,
  selectedEvent,
  eventOptions,
  onEventChange,
  loadAllData,
  refreshUserRole,
} = useJadwalUjian();

// Tab state untuk dokumen administrasi
const activeDocTab = ref<"sk_panitia" | "sk_pengawas" | "tata_tertib" | "daftar_hadir">("sk_panitia");

const tabList = [
  { key: "sk_panitia" as const, label: "SK Panitia", icon: markRaw(FileSignature) },
  { key: "sk_pengawas" as const, label: "SK Pengawas", icon: markRaw(ShieldCheck) },
  { key: "tata_tertib" as const, label: "Tata Tertib", icon: markRaw(ScrollText) },
  { key: "daftar_hadir" as const, label: "Daftar Hadir", icon: markRaw(ClipboardList) },
];

onMounted(() => {
  refreshUserRole();
  loadAllData(true);
});
</script>

<style>
/* Pastikan font dokumen di layar dan cetak konsisten menggunakan Arial */
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}

.preview-scroll-wrapper {
  -webkit-overflow-scrolling: touch;
}

@media print {
  @page {
    size: A4 portrait;
    margin: 12mm 15mm 15mm 15mm;
  }

  html,
  body {
    background: #ffffff !important;
    color: #000000 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
  }

  #__nuxt,
  .page-layout,
  .preview-scroll-wrapper,
  #print-area,
  #print-area * {
    visibility: visible !important;
  }

  .preview-scroll-wrapper {
    overflow: visible !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
  }

  #print-area,
  body #print-area {
    position: static !important;
    left: auto !important;
    top: auto !important;
    min-width: 0 !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    box-shadow: none !important;
    border: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    color: #000000 !important;
    display: block !important;
    font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
  }

  .print-page-sheet {
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    min-height: 0 !important;
    height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
    border: none !important;
    border-radius: 0 !important;
    display: block !important;
    background: #ffffff !important;
  }

  .print-break-before {
    break-before: page !important;
    page-break-before: always !important;
  }

  .print-break-after,
  .print-break-page {
    break-after: page !important;
    page-break-after: always !important;
  }

  .print-break-after:last-child,
  .print-break-page:last-child {
    break-after: auto !important;
    page-break-after: auto !important;
  }

  #print-area * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
  }

  #print-area table {
    border-collapse: collapse !important;
    width: 100% !important;
  }

  #print-area tr {
    page-break-inside: avoid;
    break-inside: avoid;
    page-break-after: auto;
  }

  .print-avoid-break,
  .berita-acara-block {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  #print-area thead {
    display: table-header-group;
  }

  .print-break-page {
    page-break-after: always !important;
    break-after: page !important;
  }

  .print-break-page:last-child {
    page-break-after: auto !important;
    break-after: auto !important;
  }
}
</style>
