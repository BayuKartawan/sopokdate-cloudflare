<template>
  <div class="min-h-screen print:min-h-0 print:p-0 print:m-0">
    <div class="page-layout pb-24 print:p-0 print:m-0 print:max-w-none print:w-full print:block">
      <!-- Header (Hidden on print) -->
      <div class="print:hidden">
        <PageHeader
          title="Administrasi Ujian"
          :breadcrumbs="[
            { label: 'Jadwal', to: '/jadwal/buat' },
            { label: 'Administrasi Ujian' },
          ]"
        >
          <template #actions>
            <div class="w-full sm:w-40">
              <UiSearchableSelect
                v-model="selectedTapel"
                :options="tapelOptions"
                placeholder="Tahun Pelajaran"
                search-placeholder="Cari tahun..."
                @change="onTapelChange"
              />
            </div>
            <div class="w-full sm:w-80">
              <UiSearchableSelect
                v-model="selectedEventId"
                :options="eventOptions"
                placeholder="Pilih Jenis / Agenda Ujian"
                search-placeholder="Cari jenis ujian / agenda..."
                @change="onEventChange"
              />
            </div>
          </template>
        </PageHeader>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>

      <template v-else>
        <!-- Empty State: Belum Ada Agenda -->
        <div
          v-if="!selectedEvent"
          class="text-center py-16 theme-bg-secondary rounded-xl border border-dashed theme-border p-6 space-y-3 print:hidden"
        >
          <CalendarX2 class="w-12 h-12 mx-auto theme-text-muted" />
          <p class="theme-text-heading font-semibold text-sm">Belum Ada Agenda Ujian</p>
          <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
            Silakan buat Agenda Ujian terlebih dahulu di halaman
            <NuxtLink to="/jadwal/ujian" class="text-emerald-500 hover:underline font-semibold">Jadwal Ujian</NuxtLink>
            untuk mulai mencetak dokumen administrasi.
          </p>
        </div>

        <!-- Tab Switcher (Hidden on print) -->
        <div
          v-if="selectedEvent"
          class="flex overflow-x-auto whitespace-nowrap border-b theme-border mb-6 print:hidden scrollbar-hide -mx-2 px-2 sm:mx-0 sm:px-0"
        >
          <button
            v-for="tab in tabList"
            :key="tab.key"
            type="button"
            @click="activeDocTab = tab.key"
            :class="[
              activeDocTab === tab.key
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent theme-text-muted hover:theme-text font-medium',
            ]"
            class="flex items-center gap-2 px-4 sm:px-5 py-3 border-b-2 text-xs sm:text-sm transition-colors shrink-0"
          >
            <component :is="tab.icon" class="w-4 h-4" />
            <span>{{ tab.label }}</span>
          </button>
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
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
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

  /* Pastikan struktur flow dokumen cetak tampak normal dan tidak terpotong */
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

  /* Paginasi Pemisah Halaman Dokumen */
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
