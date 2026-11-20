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

            <UiBaseButton
              text="Kirim & Progres Soal"
              title="Kelola & pantau pengiriman naskah soal dan kisi-kisi ujian"
              @click="navigateTo('/madrasah/soal-kisi')"
            >
              <template #icon><FileUp class="w-4 h-4 text-emerald-500" /></template>
            </UiBaseButton>

            <UiBaseButton
              text="Administrasi & SK"
              title="Cetak SK Panitia, SK Pengawas, Tata Tertib, dan Daftar Hadir"
              @click="navigateTo('/jadwal/administrasi')"
            >
              <template #icon><FolderCheck class="w-4 h-4 text-emerald-500" /></template>
            </UiBaseButton>
          </template>
        </PageHeader>
      </div>

      <!-- Tab Switcher (Hidden on print) -->
      <div
        class="flex overflow-x-auto whitespace-nowrap border-b border-zinc-800 mb-6 print:hidden scrollbar-hide"
      >
        <button
          type="button"
          @click="handleTabClick('agenda')"
          :disabled="!isAdmin"
          :title="isAdmin ? 'Kelola agenda dan sesi ujian' : 'Tab Agenda & Sesi Ujian hanya dapat diakses oleh Admin'"
          :class="[
            activeTab === 'agenda' && isAdmin
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-transparent text-zinc-400 font-medium',
            !isAdmin
              ? 'opacity-50 cursor-not-allowed text-zinc-500 hover:text-zinc-500'
              : 'hover:text-zinc-200',
          ]"
          class="flex items-center gap-2 px-5 py-3 border-b-2 text-sm transition-colors shrink-0"
        >
          <Calendar v-if="isAdmin" class="w-4 h-4" />
          <Lock v-else class="w-3.5 h-3.5 text-zinc-500" />
          <span>Agenda & Sesi Ujian</span>
          <span
            v-if="isAdmin"
            class="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-zinc-800 text-zinc-400"
          >
            {{ eventList.length }}
          </span>
          <span
            v-else
            class="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/60 font-normal"
          >
            Admin
          </span>
        </button>

        <button
          type="button"
          @click="handleTabClick('susun')"
          :disabled="!isAdmin"
          :title="isAdmin ? 'Susun dan atur jadwal ujian' : 'Tab Susun Jadwal Ujian hanya dapat diakses oleh Admin'"
          :class="[
            activeTab === 'susun' && isAdmin
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-transparent text-zinc-400 font-medium',
            !isAdmin
              ? 'opacity-50 cursor-not-allowed text-zinc-500 hover:text-zinc-500'
              : 'hover:text-zinc-200',
          ]"
          class="flex items-center gap-2 px-5 py-3 border-b-2 text-sm transition-colors shrink-0"
        >
          <Sparkles v-if="isAdmin" class="w-4 h-4" />
          <Lock v-else class="w-3.5 h-3.5 text-zinc-500" />
          <span>Susun Jadwal Ujian</span>
          <span
            v-if="!isAdmin"
            class="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/60 font-normal"
          >
            Admin
          </span>
        </button>

        <button
          type="button"
          @click="handleTabClick('cetak')"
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
      <template v-if="!isAdmin || activeTab === 'cetak'">
        <JadwalUjianCetakTab />
      </template>
      <template v-else>
        <JadwalUjianAgendaTab v-if="activeTab === 'agenda'" />
        <JadwalUjianSusunTab v-else-if="activeTab === 'susun'" />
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
import {
  Calendar,
  Sparkles,
  Printer,
  Lock,
  Plus,
  Copy,
  SlidersHorizontal,
  RotateCcw,
  FileUp,
  FolderCheck,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import UiBaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const { Notify } = useNotiflix();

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
  refreshUserRole,
} = useJadwalUjian();

const handleTabClick = (tab: "agenda" | "susun" | "cetak") => {
  if (tab !== "cetak" && !isAdmin.value) {
    Notify.warning(
      `Tab ${tab === "agenda" ? "Agenda & Sesi Ujian" : "Susun Jadwal Ujian"} hanya dapat diakses oleh Administrator.`
    );
    return;
  }
  activeTab.value = tab;
};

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
  if (refreshUserRole) {
    refreshUserRole();
  }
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
