<!-- app/pages/jadwal/ujian/index.vue -->
<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout pb-24">
      <!-- Header (Hidden on print) -->
      <div class="print:hidden">
        <UiPageHeader
          :title="isAdmin ? 'Kelola & Cetak Jadwal Ujian' : 'Cetak Jadwal Ujian'"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Jadwal', to: '/jadwal/buat' },
            { label: 'Jadwal Ujian' },
          ]"
        >
          <template #leading>
            <div class="w-36 sm:w-44">
              <SearchableSelect
                v-model="selectedTapel"
                :options="tapelOptions"
                placeholder="Tahun Pelajaran"
                search-placeholder="Cari tahun..."
                @change="onTapelChange"
              />
            </div>
          </template>

          <template #actions>
            <!-- Aksi Kontekstual: Tab Agenda (Admin Only) -->
            <BaseButton
              v-if="activeTab === 'agenda' && isAdmin"
              variant="primary"
              text="Tambah Agenda"
              title="Buat agenda ujian baru di Kalender Pendidikan"
              @click="navigateTo('/absensi/kalender?create=ujian')"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>

            <!-- Aksi Kontekstual: Tab Susun Jadwal (Admin Only) -->
            <template v-if="activeTab === 'susun' && isAdmin && selectedEvent">
              <BaseButton
                variant="primary"
                text="Pengaturan & Susun"
                title="Atur pengawas, ruang, dan pembuatan jadwal otomatis"
                @click="openPengaturanModal"
              >
                <template #icon><SlidersHorizontal class="w-4 h-4" /></template>
              </BaseButton>

              <BaseButton
                v-if="selectedKelas"
                variant="secondary"
                text="Salin Jadwal"
                title="Salin jadwal kelas ini ke rombel paralel"
                @click="openCopyModal"
              >
                <template #icon><Copy class="w-4 h-4" /></template>
              </BaseButton>

              <BaseButton
                v-if="selectedKelas"
                variant="ghost"
                text="Reset"
                :title="`Reset seluruh jadwal kelas ${getKelasName(selectedKelas)}`"
                @click="handleResetSchedule"
              >
                <template #icon><RotateCcw class="w-4 h-4 text-rose-500" /></template>
              </BaseButton>
            </template>

            <!-- Pintasan Navigasi Cepat (Selalu Tersedia) -->
            <BaseButton
              variant="secondary"
              text="Administrasi & SK"
              title="Kelola & cetak berkas SK Panitia, SK Pengawas, Tata Tertib, dan Daftar Hadir"
              @click="navigateTo('/jadwal/administrasi')"
            >
              <template #icon><FolderCheck class="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></template>
            </BaseButton>

            <BaseButton
              variant="secondary"
              text="Kirim Soal"
              title="Kelola & pantau pengiriman naskah soal dan kisi-kisi ujian"
              @click="navigateTo('/madrasah/soal-kisi')"
            >
              <template #icon><FileUp class="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></template>
            </BaseButton>
          </template>
        </UiPageHeader>
      </div>

      <!-- Tab Switcher (Hidden on print) -->
      <BaseTabs
        v-model="activeTab"
        :items="tabItems"
        class="mb-6 print:hidden"
      />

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
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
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
  openCopyModal,
  openPengaturanModal,
  loadAllData,
  refreshUserRole,
} = useJadwalUjian();

const tabItems = computed(() => [
  {
    key: "agenda",
    label: "Agenda & Sesi Ujian",
    icon: isAdmin.value ? Calendar : Lock,
    badge: isAdmin.value ? eventList.value.length : "Admin",
    disabled: !isAdmin.value,
    title: isAdmin.value ? "Kelola agenda dan sesi ujian" : "Tab Agenda & Sesi Ujian hanya dapat diakses oleh Admin",
  },
  {
    key: "susun",
    label: "Susun Jadwal Ujian",
    icon: isAdmin.value ? Sparkles : Lock,
    badge: isAdmin.value ? undefined : "Admin",
    disabled: !isAdmin.value,
    title: isAdmin.value ? "Susun dan atur jadwal ujian" : "Tab Susun Jadwal Ujian hanya dapat diakses oleh Admin",
  },
  {
    key: "cetak",
    label: "Cetak Jadwal Ujian",
    icon: Printer,
  },
]);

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
