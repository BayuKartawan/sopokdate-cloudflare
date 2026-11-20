<template>
  <div class="space-y-4">
    <!-- Toolbar Filter & Search -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-2.5">
      <div class="w-full sm:w-64">
        <Search
          v-model="searchQuery"
          placeholder="Cari guru, mapel, tingkat..."
        />
      </div>

      <div class="w-full sm:w-48">
        <UiSearchableSelect
          v-model="selectedTingkatFilter"
          :options="tingkatFilterOptions"
          placeholder="Semua Tingkat"
          search-placeholder="Cari tingkat..."
        />
      </div>
    </div>

    <!-- Tabel Berkas Unggahan Minimalist -->
    <BaseTable
      :columns="berkasColumns"
      :items="paginatedKiriman"
      empty-text="Belum ada naskah soal dan kisi-kisi yang diunggah."
    >
      <!-- Cell No -->
      <template #cell-no="{ index }">
        <span class="theme-text-muted">
          {{ (currentPage - 1) * perPage + index + 1 }}
        </span>
      </template>

      <!-- Cell Guru Pengirim -->
      <template #cell-nama_guru="{ value }">
        <span class="font-medium theme-text-heading">
          {{ value }}
        </span>
      </template>

      <!-- Cell Mapel -->
      <template #cell-mata_pelajaran="{ value }">
        <span class="theme-text">
          {{ value }}
        </span>
      </template>

      <!-- Cell Tingkat -->
      <template #cell-tingkat="{ value }">
        <span class="theme-text">
          {{ value }}
        </span>
      </template>

      <!-- Cell Berkas Soal & Kisi -->
      <template #cell-berkas="{ item }">
        <div class="flex items-center justify-center gap-2">
          <a
            v-if="item.file_soal_url"
            :href="item.file_soal_url"
            target="_blank"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-colors"
            title="Buka Naskah Soal"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>Soal</span>
          </a>
          <a
            v-if="item.file_kisi_url"
            :href="item.file_kisi_url"
            target="_blank"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            title="Buka Kisi-Kisi"
          >
            <Table2 class="w-3.5 h-3.5" />
            <span>Kisi</span>
          </a>
        </div>
      </template>

      <!-- Cell Status -->
      <template #cell-status="{ value }">
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
          :class="getStatusBadgeClass(value)"
        >
          <CheckCircle2 v-if="value === 'diterima'" class="w-3.5 h-3.5 shrink-0" />
          <AlertCircle v-else-if="value === 'perlu_revisi'" class="w-3.5 h-3.5 shrink-0" />
          <Clock v-else class="w-3.5 h-3.5 shrink-0" />
          <span>{{ formatStatusLabel(value) }}</span>
        </span>
      </template>

      <!-- Cell Waktu Kirim -->
      <template #cell-created_at="{ value }">
        <span class="theme-text-muted whitespace-nowrap text-xs">
          {{ formatDate(value) }}
        </span>
      </template>

      <!-- Cell Aksi -->
      <template #cell-aksi="{ item }">
        <div class="flex items-center justify-center gap-1">
          <button
            v-if="isAdmin"
            type="button"
            @click="openReviewModal(item)"
            class="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
            title="Verifikasi Naskah"
          >
            <CheckSquare class="w-4 h-4" />
          </button>

          <button
            v-if="canEditItem(item)"
            type="button"
            @click="editItem(item)"
            class="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
            title="Edit Naskah"
          >
            <Pencil class="w-4 h-4" />
          </button>

          <button
            v-if="isAdmin"
            type="button"
            @click="deleteItem(item)"
            class="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
            title="Hapus Naskah"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </template>

      <!-- Footer Pagination Minimalist -->
      <template #footer>
        <div v-if="filteredKiriman.length > perPage" class="p-3.5 border-t theme-border flex justify-between items-center text-xs">
          <span class="theme-text-muted text-xs">
            Menampilkan {{ ((currentPage - 1) * perPage) + 1 }}-{{ Math.min(currentPage * perPage, filteredKiriman.length) }} dari {{ filteredKiriman.length }} data
          </span>
          <Pagination
            :current-page="currentPage"
            :total-pages="Math.ceil(filteredKiriman.length / perPage) || 1"
            @page-changed="currentPage = $event"
          />
        </div>
      </template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  FileText,
  Table2,
  CheckSquare,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-vue-next";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  isAdmin,
  canSendManuscript,
  tingkatOptions,
  searchQuery,
  selectedTingkatFilter,
  filteredKiriman,
  paginatedKiriman,
  currentPage,
  perPage,
  openReviewModal,
  editItem,
  deleteItem,
  canEditItem,
  formatStatusLabel,
  getStatusBadgeClass,
  formatDate,
} = useSoalKisi();

const tingkatFilterOptions = computed(() => [
  { label: "Semua Tingkat", value: "" },
  ...tingkatOptions.map((opt) => ({ label: opt, value: opt })),
]);

// Konfigurasi Kolom BaseTable
const berkasColumns = computed<TableColumn[]>(() => {
  const cols: TableColumn[] = [
    { key: "no", label: "No", width: "w-12", align: "center" },
    { key: "nama_guru", label: "Guru Pengirim" },
    { key: "mata_pelajaran", label: "Mata Pelajaran" },
    { key: "tingkat", label: "Tingkat", width: "w-24", align: "center", nowrap: true },
    { key: "berkas", label: "Berkas Naskah", align: "center", width: "w-36" },
    { key: "status", label: "Status", align: "center", width: "w-36", nowrap: true },
    { key: "created_at", label: "Waktu Unggah", align: "center", width: "w-32", nowrap: true },
  ];
  if (canSendManuscript.value || isAdmin.value) {
    cols.push({ key: "aksi", label: "Aksi", width: "w-24", align: "center", nowrap: true });
  }
  return cols;
});
</script>
