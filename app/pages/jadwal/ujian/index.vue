<template>
  <div class="min-h-screen">
    <div class="page-layout pb-24">
      <!-- Header (Hidden on print) -->
      <div class="print:hidden">
        <PageHeader
          :title="isAdmin ? 'Kelola & Cetak Jadwal Ujian' : 'Cetak Jadwal Ujian'"
          :breadcrumbs="[
            { label: 'Jadwal', to: isAdmin ? '/jadwal/buat' : '/jadwal/cetak' },
            { label: 'Jadwal Ujian' },
          ]"
        >
          <template #leading>
            <div class="w-40 sm:w-44">
              <UiSearchableSelect
                v-model="selectedTapel"
                :options="tapelOptions"
                placeholder="Tahun Pelajaran"
                search-placeholder="Cari tahun..."
                @change="onTapelChange"
              />
            </div>
          </template>

          <template #actions>
            <UiBaseButton
              v-if="activeTab === 'agenda' && isAdmin"
              text="Tambah Agenda Ujian"
              title="Buat agenda ujian baru di Kalender Pendidikan"
              @click="navigateTo('/absensi/kalender?create=ujian')"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </UiBaseButton>

            <UiBaseButton
              v-if="activeTab === 'susun' && isAdmin && selectedEvent"
              text="Pengaturan & Susun Jadwal"
              title="Atur pengawas, ruang, dan pembuatan jadwal otomatis"
              @click="openPengaturanModal"
            >
              <template #icon><SlidersHorizontal class="w-4 h-4" /></template>
            </UiBaseButton>

            <UiBaseButton
              v-if="activeTab === 'susun' && isAdmin && selectedEvent && selectedKelas"
              text="Salin ke Kelas Lain"
              title="Salin jadwal kelas ini ke rombel paralel"
              @click="openCopyModal"
            >
              <template #icon><Copy class="w-4 h-4" /></template>
            </UiBaseButton>

            <UiBaseButton
              v-if="activeTab === 'susun' && isAdmin && selectedEvent"
              text="Reset Jadwal"
              :title="selectedKelas ? `Reset seluruh jadwal kelas ${getKelasName(selectedKelas)}` : 'Pilih kelas terlebih dahulu untuk mereset jadwal'"
              :disabled="!selectedKelas"
              @click="handleResetSchedule"
            >
              <template #icon><RotateCcw class="w-4 h-4" /></template>
            </UiBaseButton>
          </template>
        </PageHeader>
      </div>

      <!-- Tab Switcher (Hidden on print & Admin only) -->
      <div
        v-if="isAdmin"
        class="flex overflow-x-auto whitespace-nowrap border-b border-zinc-800 mb-6 print:hidden scrollbar-hide"
      >
        <button
          @click="activeTab = 'agenda'"
          :class="[
            activeTab === 'agenda'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-transparent text-zinc-400 hover:text-zinc-200 font-medium',
          ]"
          class="flex items-center gap-2 px-5 py-3 border-b-2 text-sm transition-colors shrink-0"
        >
          <Calendar class="w-4 h-4" />
          <span>Agenda & Sesi Ujian</span>
          <span class="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-zinc-800 text-zinc-400">
            {{ eventList.length }}
          </span>
        </button>

        <button
          @click="activeTab = 'susun'"
          :class="[
            activeTab === 'susun'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-transparent text-zinc-400 hover:text-zinc-200 font-medium',
          ]"
          class="flex items-center gap-2 px-5 py-3 border-b-2 text-sm transition-colors shrink-0"
        >
          <Sparkles class="w-4 h-4" />
          <span>Susun Jadwal Ujian</span>
        </button>

        <button
          @click="activeTab = 'cetak'"
          :class="[
            activeTab === 'cetak'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-transparent text-zinc-400 hover:text-zinc-200 font-medium',
          ]"
          class="flex items-center gap-2 px-5 py-3 border-b-2 text-sm transition-colors shrink-0"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak Jadwal Ujian</span>
        </button>
      </div>

      <!-- Tab Contents -->
      <template v-if="!isAdmin">
        <JadwalUjianCetakTab />
      </template>
      <template v-else>
        <JadwalUjianAgendaTab v-if="activeTab === 'agenda'" />
        <JadwalUjianSusunTab v-else-if="activeTab === 'susun'" />
        <JadwalUjianCetakTab v-else-if="activeTab === 'cetak'" />
      </template>
    </div>

    <!-- Modals (Admin Only) -->
    <template v-if="isAdmin">
      <JadwalUjianEventModal />
      <JadwalUjianSesiModal />
      <JadwalUjianCopyModal />
      <JadwalUjianPengawasModal />
      <JadwalUjianPengaturanJadwalModal />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { Calendar, Sparkles, Plus, Copy, SlidersHorizontal, RotateCcw } from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import UiBaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  activeTab,
  isAdmin,
  printMode,
  selectedTapel,
  tapelOptions,
  onTapelChange,
  selectedEvent,
  selectedKelas,
  eventList,
  getKelasName,
  handleResetSchedule,
  openAddEventModal,
  openCopyModal,
  openPengaturanModal,
  loadAllData,
} = useJadwalUjian();

useHead({
  style: [
    {
      id: "print-orientation-style",
      children: computed(
        () => `
        @media print {
          @page {
            size: ${printMode.value === "master" ? "landscape" : "portrait"};
            margin: 10mm;
          }
        }
      `,
      ),
    },
  ],
});

onMounted(() => {
  if (!isAdmin.value) {
    activeTab.value = "cetak";
  }
  loadAllData(true);
});
</script>

<style>
@media print {
  @page {
    size: auto;
    margin: 10mm;
  }

  html,
  body {
    background: #ffffff !important;
    color: #000000 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  table {
    page-break-inside: auto;
  }

  tr {
    page-break-inside: avoid;
    page-break-after: auto;
  }

  thead {
    display: table-header-group;
  }

  tfoot {
    display: table-footer-group;
  }

  .proctor-page-break,
  .print-break-page {
    page-break-after: always;
    break-after: page;
  }

  .proctor-page-break:last-child,
  .print-break-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
}
</style>
