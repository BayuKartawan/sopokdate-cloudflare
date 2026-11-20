<template>
  <div class="space-y-5">
    <!-- Banner Informasi Ujian & Filter Tabel (Minimalist & Sejajar) -->
    <div class="p-4 sm:p-5 rounded-xl border theme-border-subtle theme-bg shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      <!-- Teks Info Ujian Pilihan -->
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-sm sm:text-base font-bold theme-text-heading">
            {{ activeExamEvent?.nama_ujian || settingData.jenis_ujian || 'Ujian Madrasah' }}
          </h2>
          <span
            class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0"
            :class="settingData.is_active ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-500'"
          >
            <span class="w-1.5 h-1.5 rounded-full" :class="settingData.is_active ? 'bg-emerald-500' : 'bg-rose-500'"></span>
            {{ settingData.is_active ? 'Buka' : 'Tutup' }}
          </span>
        </div>
        <p class="text-xs theme-text-muted mt-1 flex items-center gap-2 flex-wrap">
          <span>TP. {{ activeExamEvent?.tahun_pelajaran || settingData.tahun_pelajaran }} ({{ activeExamEvent?.semester || settingData.semester }})</span>
          <span v-if="settingData.deadline" class="text-zinc-300 dark:text-zinc-600">•</span>
          <span v-if="settingData.deadline">
            Batas Waktu: <strong class="text-amber-600 dark:text-amber-400 font-medium">{{ formatDate(settingData.deadline) }}</strong>
          </span>
        </p>
      </div>

      <!-- Filter Tabel & Tombol Unggah Sejajar -->
      <div class="flex items-center gap-2 flex-wrap w-full xl:w-auto">
        <!-- Filter Status -->
        <div class="w-full sm:w-36">
          <UiSearchableSelect
            v-model="progressStatusFilter"
            :options="statusFilterOptions"
            placeholder="Semua Status"
            search-placeholder="Cari status..."
          />
        </div>

        <!-- Filter Tingkat -->
        <div class="w-full sm:w-36">
          <UiSearchableSelect
            v-model="progressTingkatFilter"
            :options="tingkatFilterOptions"
            placeholder="Semua Tingkat"
            search-placeholder="Cari tingkat..."
          />
        </div>

        <!-- Search -->
        <div class="w-full sm:w-52">
          <Search
            v-model="progressSearchQuery"
            placeholder="Cari mapel / guru..."
          />
        </div>

        <!-- Tombol Aksi Unggah Sejajar Filter -->
        <div v-if="canSendManuscript && settingData.is_active" class="w-full sm:w-auto shrink-0">
          <button
            type="button"
            @click="openPengirimanModal()"
            class="w-full sm:w-auto px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>Unggah Naskah</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Section Khusus Guru: Tugas Mapel yang Diampu (Hanya tampil untuk Guru) -->
    <div
      v-if="canSendManuscript && isGuru && myAssignedProgressList.length > 0"
      class="p-4 rounded-xl border theme-border-subtle theme-bg-secondary space-y-3"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Sparkles class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 class="text-xs font-bold uppercase tracking-wider theme-text-heading">
            Mata Pelajaran yang Anda Ampu ({{ myAssignedProgressList.length }} Mapel)
          </h3>
        </div>
        <span class="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          {{ myAssignedSubmittedCount }}/{{ myAssignedProgressList.length }} Terunggah
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <div
          v-for="item in myAssignedProgressList"
          :key="item.key"
          class="p-3 rounded-lg border theme-border-subtle theme-bg flex items-center justify-between gap-3 shadow-2xs"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 theme-text">
                {{ formatTingkatLabel(item.tingkat) }}
              </span>
              <span
                class="text-[10px] px-1.5 py-0.5 rounded font-medium"
                :class="item.is_submitted ? getStatusBadgeClass(item.kiriman?.status) : 'bg-rose-500/10 text-rose-500'"
              >
                {{ item.is_submitted ? formatStatusLabel(item.kiriman?.status) : 'Belum Unggah' }}
              </span>
            </div>
            <h4 class="font-semibold text-xs theme-text-heading mt-1 truncate">
              {{ item.nama_mapel }}
            </h4>
          </div>

          <button
            type="button"
            @click="openPengirimanModal(item)"
            class="px-2.5 py-1.5 rounded-md text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
            :class="item.is_submitted
              ? 'border theme-border-subtle hover:theme-bg-secondary theme-text'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'"
          >
            {{ item.is_submitted ? 'Ubah' : 'Unggah' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Tabel Progres Seluruh Mapel Ujian (Murni & Bersih) -->
    <BaseTable
      :columns="progressColumns"
      :items="paginatedProgressList"
      empty-text="Tidak ada mata pelajaran yang cocok dengan filter."
    >
      <!-- Cell No -->
      <template #cell-no="{ index }">
        <span class="theme-text-muted">
          {{ (progressCurrentPage - 1) * perPage + index + 1 }}
        </span>
      </template>

      <!-- Cell Tingkat -->
      <template #cell-tingkat="{ item }">
        <span class="theme-text">
          {{ formatTingkatLabel(item.tingkat) }}
        </span>
      </template>

      <!-- Cell Mapel -->
      <template #cell-nama_mapel="{ value }">
        <span class="font-medium theme-text-heading">
          {{ value }}
        </span>
      </template>

      <!-- Cell Guru Pengampu -->
      <template #cell-guru_pengampu="{ value }">
        <span :class="value ? 'theme-text' : 'theme-text-muted italic'">
          {{ value || 'Belum Ditentukan' }}
        </span>
      </template>

      <!-- Cell Soal -->
      <template #cell-soal="{ item }">
        <a
          v-if="item.kiriman?.file_soal_url"
          :href="item.kiriman.file_soal_url"
          target="_blank"
          class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 hover:scale-105 transition-all shadow-2xs"
          title="Buka Berkas Soal"
        >
          <FileText class="w-4 h-4" />
        </a>
        <span v-else class="text-sm theme-text-muted font-medium select-none">-</span>
      </template>

      <!-- Cell Kisi -->
      <template #cell-kisi="{ item }">
        <a
          v-if="item.kiriman?.file_kisi_url"
          :href="item.kiriman.file_kisi_url"
          target="_blank"
          class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 hover:scale-105 transition-all shadow-2xs"
          title="Buka Berkas Kisi-Kisi"
        >
          <Table2 class="w-4 h-4" />
        </a>
        <span v-else class="text-sm theme-text-muted font-medium select-none">-</span>
      </template>

      <!-- Cell Status -->
      <template #cell-status="{ item }">
        <!-- Disetujui -->
        <span
          v-if="item.is_submitted && item.kiriman?.status === 'diterima'"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        >
          <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
          <span>Disetujui</span>
        </span>
        <!-- Perlu Revisi -->
        <span
          v-else-if="item.is_submitted && item.kiriman?.status === 'perlu_revisi'"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400"
        >
          <AlertCircle class="w-3.5 h-3.5 shrink-0" />
          <span>Revisi</span>
        </span>
        <!-- Menunggu Review -->
        <span
          v-else-if="item.is_submitted"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400"
        >
          <Clock class="w-3.5 h-3.5 shrink-0" />
          <span>Menunggu</span>
        </span>
        <!-- Belum Unggah -->
        <span
          v-else
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-500 dark:text-zinc-400"
        >
          <Minus class="w-3.5 h-3.5 shrink-0" />
          <span>Belum</span>
        </span>
      </template>

      <!-- Cell Aksi -->
      <template #cell-aksi="{ item }">
        <div class="flex items-center justify-center gap-1.5">
          <button
            v-if="canSendManuscript"
            type="button"
            @click="openPengirimanModal(item)"
            class="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
            :title="item.is_submitted ? 'Ubah Naskah' : 'Unggah Naskah'"
          >
            <Upload v-if="!item.is_submitted" class="w-4 h-4" />
            <FileUp v-else class="w-4 h-4" />
          </button>
          <button
            v-if="item.is_submitted && isAdmin"
            type="button"
            @click="openReviewModal(item.kiriman)"
            class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
            title="Verifikasi Naskah (Admin)"
          >
            <Pencil class="w-4 h-4" />
          </button>
        </div>
      </template>

      <!-- Footer Pagination Minimalist -->
      <template #footer>
        <div v-if="filteredProgressList.length > perPage" class="p-3.5 border-t theme-border flex justify-between items-center text-xs">
          <span class="theme-text-muted text-xs">
            Menampilkan {{ ((progressCurrentPage - 1) * perPage) + 1 }}-{{ Math.min(progressCurrentPage * perPage, filteredProgressList.length) }} dari {{ filteredProgressList.length }} data
          </span>
          <Pagination
            :current-page="progressCurrentPage"
            :total-pages="Math.ceil(filteredProgressList.length / perPage) || 1"
            @page-changed="progressCurrentPage = $event"
          />
        </div>
      </template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  Upload,
  Sparkles,
  FileText,
  Table2,
  FileUp,
  Pencil,
  Minus,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-vue-next";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  isAdmin,
  isGuru,
  canSendManuscript,
  settingData,
  activeExamEvent,
  uniqueTingkatInExam,
  progressList,
  filteredProgressList,
  paginatedProgressList,
  progressSearchQuery,
  progressStatusFilter,
  progressTingkatFilter,
  progressCurrentPage,
  myAssignedProgressList,
  myAssignedSubmittedCount,
  perPage,
  openPengirimanModal,
  openReviewModal,
  formatTingkatLabel,
  formatStatusLabel,
  getStatusBadgeClass,
  formatDate,
} = useSoalKisi();

const statusFilterOptions = [
  { label: "Semua Status", value: "" },
  { label: "Belum Unggah", value: "belum_kirim" },
  { label: "Sudah Unggah", value: "sudah_kirim" },
  { label: "Menunggu Review", value: "terkirim" },
  { label: "Disetujui", value: "diterima" },
  { label: "Perlu Revisi", value: "perlu_revisi" },
];

const tingkatFilterOptions = computed(() => [
  { label: "Semua Tingkat", value: "" },
  ...uniqueTingkatInExam.value.map((t: any) => ({
    label: formatTingkatLabel(t),
    value: t,
  })),
]);

// Konfigurasi Kolom BaseTable
const progressColumns = computed<TableColumn[]>(() => {
  const cols: TableColumn[] = [
    { key: "no", label: "No", width: "w-12", align: "center" },
    { key: "tingkat", label: "Tingkat", width: "w-24", align: "center", nowrap: true },
    { key: "nama_mapel", label: "Mata Pelajaran" },
    { key: "guru_pengampu", label: "Guru Pengampu" },
    { key: "soal", label: "Soal", width: "w-20", align: "center" },
    { key: "kisi", label: "Kisi", width: "w-20", align: "center" },
    { key: "status", label: "Status", width: "w-36", align: "center", nowrap: true },
  ];
  if (canSendManuscript.value || isAdmin.value) {
    cols.push({ key: "aksi", label: "Aksi", width: "w-24", align: "center", nowrap: true });
  }
  return cols;
});
</script>
