<template>
  <div class="page-layout">
    <PageHeader
      title="Surat Keluar"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Persuratan' },
        { label: 'Surat Keluar' },
      ]"
    >
      <template #actions>
        <!-- Tombol Ekspor Excel -->
        <BaseButton
          :text="isExporting ? 'Mengekspor...' : 'Ekspor Excel'"
          title="Ekspor seluruh data surat keluar ke Excel"
          :loading="isExporting"
          :disabled="isExporting || filteredData.length === 0"
          @click="exportToExcel"
        >
          <template #icon>
            <FileSpreadsheet class="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>

        <!-- Tombol Cetak Rekap -->
        <PrintButton documentTitle="Buku Agenda Surat Keluar">
          <div class="w-full print:p-0 print:pt-0 p-4 sm:p-8 pt-0 sm:pt-0 mx-auto bg-white text-black">
            <KopSurat class="mb-4" />
            <div class="text-center mb-6">
              <h1 class="font-bold uppercase text-base sm:text-lg tracking-wide">
                BUKU AGENDA SURAT KELUAR
              </h1>
              <p class="text-xs text-gray-600 mt-1">
                Dicetak pada tanggal: {{ currentFormattedDate }}
              </p>
            </div>

            <!-- Tabel Cetak Resmi -->
            <table class="w-full table-auto border border-black mb-6 text-xs border-collapse">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-black px-2 py-1.5 w-10 text-center">No</th>
                  <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Tgl Kirim</th>
                  <th class="border border-black px-2 py-1.5 text-left">Nomor Surat</th>
                  <th class="border border-black px-2 py-1.5 text-left">Tujuan / Penerima</th>
                  <th class="border border-black px-2 py-1.5 text-left">Perihal</th>
                  <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Tgl Surat</th>
                  <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Berkas</th>
                  <th class="border border-black px-2 py-1.5 text-left">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredData.length === 0">
                  <td colspan="8" class="border border-black px-2 py-4 text-center text-gray-500 italic">
                    Tidak ada data surat keluar
                  </td>
                </tr>
                <tr v-else v-for="(item, index) in filteredData" :key="item.id || index">
                  <td class="border border-black px-2 py-1 text-center">{{ index + 1 }}</td>
                  <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ formatDate(item.tanggal_kirim) }}</td>
                  <td class="border border-black px-2 py-1 font-medium">{{ item.nomor_surat }}</td>
                  <td class="border border-black px-2 py-1">{{ item.tujuan }}</td>
                  <td class="border border-black px-2 py-1">{{ item.perihal }}</td>
                  <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ formatDate(item.tanggal_surat) }}</td>
                  <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ item.file_url ? 'Ada' : '-' }}</td>
                  <td class="border border-black px-2 py-1">{{ item.keterangan || '-' }}</td>
                </tr>
              </tbody>
            </table>

            <!-- Blok Tanda Tangan -->
            <div class="flex justify-between items-end mt-10 text-xs">
              <div class="text-left text-gray-600">
                <p class="italic">SopokDate - Pengelola Surat Madrasah</p>
                <p class="text-[10px]">Total data: {{ filteredData.length }} surat keluar</p>
              </div>
              <div class="text-center w-52 flex flex-col items-center">
                <p class="mb-1">Mengetahui,</p>
                <p class="font-medium mb-12">Kepala Madrasah</p>
                <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
                <p>NUPTK/NIP: {{ kepalaMadrasahNIP }}</p>
              </div>
            </div>
          </div>
        </PrintButton>

        <!-- Tombol Tambah Surat Keluar -->
        <BaseButton v-if="isAdmin" text="Tambah Surat Keluar" @click="openCreateModal">
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </BaseButton>
      </template>
    </PageHeader>

    <!-- Stat Cards Ringkasan -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="rounded-xl border p-4 theme-bg theme-border flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
          <Send class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs theme-text-muted">Total Surat Keluar</div>
          <div class="text-xl font-bold theme-text-heading">{{ cardData.length || 0 }}</div>
        </div>
      </div>
      <div class="rounded-xl border p-4 theme-bg theme-border flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <CalendarDays class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs theme-text-muted">Surat Bulan Ini</div>
          <div class="text-xl font-bold theme-text-heading">{{ suratBulanIniCount }}</div>
        </div>
      </div>
      <div class="rounded-xl border p-4 theme-bg theme-border flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
          <Paperclip class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs theme-text-muted">Dengan Berkas Digital</div>
          <div class="text-xl font-bold theme-text-heading">{{ suratDenganBerkasCount }}</div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredData.length === 0 && !searchQuery" class="text-center py-20">
      <Send class="w-16 h-16 mx-auto mb-4 theme-text-faint" stroke-width="1.5" />
      <p class="theme-text-muted text-sm">Belum ada data surat keluar</p>
      <div v-if="isAdmin" class="mt-4">
        <BaseButton text="Tambah Surat Keluar Pertama" @click="openCreateModal" />
      </div>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Search & Filter -->
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <div class="flex-1">
          <Search v-model="searchQuery" placeholder="Cari nomor surat, tujuan, perihal..." />
        </div>
      </div>

      <!-- Table -->
      <BaseTable
        :columns="tableColumns"
        :items="paginatedData"
        :loading="isLoading"
        :empty-text="searchQuery ? `Tidak ada surat keluar yang cocok dengan &quot;${searchQuery}&quot;` : 'Belum ada data surat keluar'"
      >
        <template #cell-no="{ index }">
          <span class="theme-text-muted">{{ (currentPage - 1) * perPage + index + 1 }}</span>
        </template>

        <template #cell-tanggal_kirim="{ value }">
          <span class="whitespace-nowrap">{{ formatDate(value) }}</span>
        </template>

        <template #cell-tanggal_surat="{ value }">
          <span class="whitespace-nowrap">{{ formatDate(value) }}</span>
        </template>

        <template #cell-perihal="{ value }">
          <span :title="value">{{ value }}</span>
        </template>

        <template #cell-berkas="{ item }">
          <a
            v-if="item.file_url"
            :href="item.file_url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            :title="item.file_name || 'Lihat Berkas'"
          >
            <component :is="isPdf(item.file_name || item.file_url) ? FileText : ImageIcon" class="w-3.5 h-3.5" />
            <span>{{ isPdf(item.file_name || item.file_url) ? 'PDF' : 'Gambar' }}</span>
            <ExternalLink class="w-3 h-3 opacity-70" />
          </a>
          <span v-else class="text-xs theme-text-muted">-</span>
        </template>

        <template #cell-keterangan="{ value }">
          <span :title="value || '-'">{{ value || '-' }}</span>
        </template>

        <template #cell-aksi="{ item }">
          <div class="flex items-center justify-center gap-1">
            <button
              @click="openEditModal(item)"
              class="p-1.5 rounded-lg hover:bg-amber-500/10 text-amber-500 transition-colors cursor-pointer"
              title="Edit Surat Keluar"
            >
              <Pencil class="w-4 h-4" />
            </button>
            <button
              @click="handleDelete(item)"
              class="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
              title="Hapus Surat Keluar"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </template>
      </BaseTable>

      <!-- Pagination -->
      <Pagination
        v-if="filteredData.length > perPage"
        :current-page="currentPage"
        :total-pages="Math.ceil(filteredData.length / perPage) || 1"
        @page-changed="currentPage = $event"
        class="mt-4"
      />
    </div>

    <!-- CRUD Modal with File Upload Slot -->
    <CrudModal
      :show="showModal"
      :mode="modalMode"
      :fields="modalFields"
      :initial-data="editData"
      :title="modalMode === 'create' ? 'Tambah Surat Keluar' : 'Edit Surat Keluar'"
      :is-saving="isSaving"
      @close="showModal = false"
      @submit="handleSubmit"
    >
      <!-- Custom File Upload Field Slot -->
      <template #field-file_url="{ formData }">
        <div class="space-y-2">
          <!-- Hidden Native File Input -->
          <input
            type="file"
            ref="fileInputRef"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            class="hidden"
            @change="handleFileChange($event, formData)"
          />

          <!-- Uploading State -->
          <div
            v-if="isUploadingFile"
            class="flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
          >
            <div class="animate-spin rounded-full h-5 w-5 border-2 border-emerald-600 border-t-transparent"></div>
            <span class="text-xs font-medium">Sedang mengunggah berkas ke penyimpanan...</span>
          </div>

          <!-- Existing File Preview Card -->
          <div
            v-else-if="formData.file_url"
            class="flex items-center justify-between p-3 rounded-xl border theme-border theme-bg-secondary"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <component :is="isPdf(formData.file_name || formData.file_url) ? FileText : ImageIcon" class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold theme-text truncate max-w-xs sm:max-w-sm">
                  {{ formData.file_name || 'Berkas Lampiran' }}
                </p>
                <a
                  :href="formData.file_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                >
                  Buka / Preview Berkas <ExternalLink class="w-3 h-3" />
                </a>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0 ml-2">
              <button
                type="button"
                @click="triggerFileInput"
                class="px-2 py-1 text-xs font-medium rounded-md border theme-border hover:theme-bg text-zinc-600 dark:text-zinc-300 transition-colors"
                title="Ganti Berkas"
              >
                Ganti
              </button>
              <button
                type="button"
                @click="removeFile(formData)"
                class="p-1 rounded-md text-red-500 hover:bg-red-500/10 transition-colors"
                title="Hapus Berkas"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Dropzone Pick File -->
          <div
            v-else
            @click="triggerFileInput"
            class="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed theme-border hover:border-emerald-500 hover:bg-emerald-500/5 transition-all cursor-pointer select-none text-center"
          >
            <div class="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex items-center justify-center mb-1.5">
              <Upload class="w-4 h-4" />
            </div>
            <p class="text-xs font-medium theme-text">
              Klik untuk memilih berkas surat (Gambar / PDF)
            </p>
            <p class="text-[11px] theme-text-muted mt-0.5">
              Maksimal 10 MB (JPG, PNG, WEBP, PDF)
            </p>
          </div>
        </div>
      </template>
    </CrudModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Send,
  Plus,
  Pencil,
  Trash2,
  FileSpreadsheet,
  CalendarDays,
  Paperclip,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Upload,
  X,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { uploadPersuratanFile, fetchFromApi } from "~/utils/api";
import { exportStyledExcel } from "~/utils/excelExport";
import { useNotiflix } from "~/composables/ui/useFeedback";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";

definePageMeta({ requiresAuth: true });
useHead({
  title: "Surat Keluar - Sopokdate",
  meta: [{ name: "description", content: "Pengelolaan surat keluar madrasah" }],
});

const TABLE_NAME = "surat_keluar";

const { Notify } = useNotiflix();
const { cardData, isLoading, loadData } = useTableData();
const { isSaving, isAdmin, createItem, updateItem, deleteItem } = useCrud(
  TABLE_NAME,
  () => loadData(TABLE_NAME, true)
);

// --- Search & Pagination ---
const searchQuery = ref("");
const currentPage = ref(1);
const perPage = 15;
const isExporting = ref(false);

// --- Table Columns ---
const tableColumns = computed<TableColumn[]>(() => {
  const cols: TableColumn[] = [
    { key: "no", label: "No", width: "w-12", align: "left" },
    { key: "tanggal_kirim", label: "Tgl Kirim", nowrap: true },
    { key: "nomor_surat", label: "No. Surat", cellClass: "font-medium" },
    { key: "tujuan", label: "Tujuan / Penerima" },
    { key: "perihal", label: "Perihal", cellClass: "max-w-xs truncate" },
    { key: "tanggal_surat", label: "Tgl Surat", nowrap: true },
    { key: "berkas", label: "Berkas", align: "center", nowrap: true },
    { key: "keterangan", label: "Keterangan", cellClass: "max-w-xs truncate theme-text-muted" },
  ];
  if (isAdmin.value) {
    cols.push({ key: "aksi", label: "Aksi", align: "center", width: "w-24" });
  }
  return cols;
});

// --- File Upload State ---
const fileInputRef = ref<HTMLInputElement | null>(null);
const isUploadingFile = ref(false);

// --- Kepala Madrasah for Print ---
const kepalaMadrasah = ref<any>(null);

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value?.nama_lengkap || "_________________________";
});

const kepalaMadrasahNIP = computed(() => {
  return kepalaMadrasah.value?.nip || kepalaMadrasah.value?.nuptk || "-";
});

const currentFormattedDate = computed(() => {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

// --- Filtering & Sorting ---
const filteredData = computed(() => {
  if (!Array.isArray(cardData.value)) return [];
  if (!searchQuery.value) return cardData.value;
  const q = searchQuery.value.toLowerCase();
  return cardData.value.filter((item: any) =>
    [item.nomor_surat, item.tujuan, item.perihal, item.keterangan]
      .filter(Boolean)
      .some((val: string) => String(val).toLowerCase().includes(q))
  );
});

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  return filteredData.value.slice(start, start + perPage);
});

// --- Stats Ringkasan ---
const suratBulanIniCount = computed(() => {
  if (!Array.isArray(cardData.value)) return 0;
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return cardData.value.filter((item: any) => {
    return item.tanggal_kirim && String(item.tanggal_kirim).startsWith(currentYearMonth);
  }).length;
});

const suratDenganBerkasCount = computed(() => {
  if (!Array.isArray(cardData.value)) return 0;
  return cardData.value.filter((item: any) => Boolean(item.file_url)).length;
});

// --- Modal Config ---
const showModal = ref(false);
const modalMode = ref<"create" | "edit">("create");
const editData = ref<any>({});

const modalFields = [
  { key: "tanggal_kirim", label: "Tanggal Kirim", type: "date", required: true },
  { key: "nomor_surat", label: "Nomor Surat", type: "text", required: true },
  { key: "tujuan", label: "Tujuan / Penerima", type: "text", required: true },
  { key: "perihal", label: "Perihal", type: "text", required: true, fullWidth: true },
  { key: "tanggal_surat", label: "Tanggal Surat", type: "date", required: true },
  { key: "file_url", label: "Berkas Lampiran (Gambar / PDF)", type: "file", fullWidth: true },
  { key: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
];

const openCreateModal = () => {
  modalMode.value = "create";
  editData.value = {
    tanggal_kirim: new Date().toISOString().slice(0, 10),
    tanggal_surat: new Date().toISOString().slice(0, 10),
  };
  showModal.value = true;
};

const openEditModal = (item: any) => {
  modalMode.value = "edit";
  editData.value = { ...item };
  showModal.value = true;
};

// --- File Handling ---
const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleFileChange = async (event: Event, targetForm: any) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  isUploadingFile.value = true;
  try {
    const res = await uploadPersuratanFile(file, "keluar");
    targetForm.file_url = res.file_url;
    targetForm.file_name = res.file_name;
    Notify?.success?.("Berkas berhasil diunggah");
  } catch (err: any) {
    console.error("Upload error:", err);
    Notify?.failure?.(err.message || "Gagal mengunggah berkas");
  } finally {
    isUploadingFile.value = false;
    input.value = "";
  }
};

const removeFile = (targetForm: any) => {
  targetForm.file_url = "";
  targetForm.file_name = "";
};

const isPdf = (pathOrName?: string) => {
  if (!pathOrName) return false;
  return String(pathOrName).toLowerCase().includes(".pdf");
};

// --- Submit & Delete ---
const handleSubmit = async (formData: any) => {
  let success = false;
  if (modalMode.value === "create") {
    success = await createItem(formData);
  } else {
    success = await updateItem(editData.value.id, formData);
  }
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: any) => {
  deleteItem(item.id, `surat keluar nomor "${item.nomor_surat}"`);
};

// --- Export Excel ---
const exportToExcel = () => {
  if (filteredData.value.length === 0) return;
  isExporting.value = true;

  try {
    const exportRows = filteredData.value.map((item, index) => ({
      No: index + 1,
      "Tanggal Kirim": formatDate(item.tanggal_kirim),
      "Nomor Surat": item.nomor_surat,
      Tujuan: item.tujuan,
      Perihal: item.perihal,
      "Tanggal Surat": formatDate(item.tanggal_surat),
      Keterangan: item.keterangan || "-",
      "Status Berkas": item.file_url ? "Ada Berkas" : "Tidak Ada",
    }));

    const dateStr = new Date().toISOString().slice(0, 10);
    exportStyledExcel({
      data: exportRows,
      sheetName: "Surat Keluar",
      filename: `Buku_Agenda_Surat_Keluar_${dateStr}.xlsx`,
      cols: [
        { wch: 6 },
        { wch: 16 },
        { wch: 25 },
        { wch: 30 },
        { wch: 35 },
        { wch: 16 },
        { wch: 25 },
        { wch: 15 },
      ],
    });

    Notify?.success?.("Data surat keluar berhasil diekspor ke Excel");
  } catch (err: any) {
    console.error("Gagal ekspor Excel:", err);
    Notify?.failure?.("Gagal mengekspor data ke Excel");
  } finally {
    isExporting.value = false;
  }
};

// --- Helpers ---
const formatDate = (dateStr: string): string => {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const loadKepalaMadrasah = async () => {
  try {
    const storedGtk = localStorage.getItem("data_gtk");
    if (storedGtk) {
      const parsed = JSON.parse(storedGtk);
      if (Array.isArray(parsed)) {
        const kamad = parsed.find(
          (guru) =>
            guru.tugas && guru.tugas.toLowerCase().includes("kepala madrasah"),
        );
        if (kamad) {
          kepalaMadrasah.value = kamad;
          return;
        }
      }
    }

    const response = await fetchFromApi("data_gtk", false, null, {
      filter_col: "tugas",
      filter_val: "Kepala Madrasah",
    });
    if (Array.isArray(response) && response.length > 0) {
      kepalaMadrasah.value = response[0];
    }
  } catch (err) {
    console.error("Gagal memuat data Kepala Madrasah:", err);
  }
};

// --- Init ---
onMounted(() => {
  loadData(TABLE_NAME);
  loadKepalaMadrasah();
});
</script>
