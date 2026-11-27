<template>
  <div class="min-h-screen">
    <div class="page-layout">

      <div class="flex flex-col gap-4 sm:gap-6">
        <UiPageHeader
          title="Data GTK"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'GTK' },
            { label: 'Data GTK' },
          ]"
        >
          <template #actions>
            <BaseButton
              v-if="isAdmin"
              text="Tambah"
              title="Tambah data GTK baru"
              @click="openCreateModal"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton
              :text="isExporting ? 'Mengekspor...' : 'Export'"
              title="Ekspor data GTK ke file Excel"
              :loading="isExporting"
              :disabled="isExporting || sortedData.length === 0"
              @click="exportToExcel"
            >
              <template #icon><FileSpreadsheet class="w-4 h-4" /></template>
            </BaseButton>

            <PrintButton>
              <div class="p-10 mx-auto bg-white text-black">
                <KopSurat class="mb-4" />
                <div class="text-center mb-4">
                  <h1 class="font-bold uppercase">Data GTK</h1>
                  <p class="text-sm">( Guru dan Tenaga Kependidikan )</p>
                </div>
                <table class="w-full table-auto border border-gray-800 mb-1 text-sm">
                  <thead class="bg-gray-100">
                    <tr>
                      <th class="border border-gray-800 px-2 py-1">No</th>
                      <th class="border border-gray-800 px-2 py-1">Nama</th>
                      <th class="border border-gray-800 px-2 py-1">Tugas</th>
                      <th class="border border-gray-800 px-2 py-1">Jenis Kelamin</th>
                      <th class="border border-gray-800 px-2 py-1">Tempat, Tanggal Lahir</th>
                      <th class="border border-gray-800 px-2 py-1">NUPTK</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!sortedData || sortedData.length === 0">
                      <td colspan="6" class="border border-gray-800 px-2 py-4 text-center text-gray-500">
                        {{ isLoading ? "Memuat data..." : "Tidak ada data guru tersedia" }}
                      </td>
                    </tr>
                    <tr v-else v-for="(guru, index) in sortedData" :key="guru.id || index">
                      <td class="border border-gray-800 px-2 py-1 text-center">{{ index + 1 }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ toTitleCase(guru.title) }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ guru.Tugas }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ guru.JenisKelamin }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ guru.TempatLahir }}, {{ guru.TanggalLahir }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ guru.NUPTK }}</td>
                    </tr>
                  </tbody>
                </table>
                <div>
                  <p class="text-xs italic">
                    dicetak dari SopokDate pada pukul {{ currentTime }} WITA, tanggal {{ currentDate }}
                  </p>
                </div>
                <div class="flex justify-end mt-4">
                  <div class="text-center">
                    <p class="mb-15">Kepala Madrasah</p>
                    <div v-if="kepalaMadrasah">
                      <p class="font-bold">{{ kepalaMadrasah.title }}</p>
                      <p class="text-sm">NUPTK: {{ kepalaMadrasah.NUPTK }}</p>
                    </div>
                    <div v-else>
                      <p class="underline font-semibold">_________________</p>
                      <p>NUPTK: _________________</p>
                    </div>
                  </div>
                </div>
              </div>
            </PrintButton>
          </template>
        </UiPageHeader>

        <!-- Search Row -->
        <div class="w-full">
          <Search
            v-model="searchQuery"
            placeholder="Cari nama, NUPTK, tugas, atau NIP..."
            @searchUpdated="handleSearch"
            class="w-full"
          />
        </div>
      </div>

      <!-- dataGtk Content -->
      <div class="mt-5">
        <!-- Desktop View: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="visibleData"
            :loading="isLoading"
            :empty-text="searchQuery ? 'Tidak ada data GTK yang cocok dengan pencarian' : 'Belum ada data GTK'"
            :empty-subtext="searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : 'Klik tombol Tambah untuk membuat data GTK baru'"
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">{{ (currentPage - 1) * ITEMS_PER_PAGE + index + 1 }}</span>
            </template>

            <!-- Cell Nama -->
            <template #cell-nama="{ item }">
              <div class="flex items-center gap-3 py-1">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                  <UserCircle class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <button
                    type="button"
                    @click="navigateToDetail(item)"
                    class="font-semibold text-sm theme-text-heading hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer text-left truncate block max-w-xs"
                    :title="toTitleCase(item.title)"
                  >
                    {{ toTitleCase(item.title) }}
                  </button>
                  <span v-if="item.NIP" class="text-xs theme-text-muted font-mono block">
                    NIP: {{ item.NIP }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Cell Peg ID / NUPTK -->
            <template #cell-peg_id="{ item }">
              <div class="space-y-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">Peg ID:</span>
                  <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-emerald-700 dark:text-emerald-400 border theme-border">
                    {{ item.PegID || "-" }}
                  </code>
                </div>
                <div v-if="item.NUPTK" class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NUPTK:</span>
                  <span class="text-xs font-mono theme-text-secondary">{{ item.NUPTK }}</span>
                </div>
              </div>
            </template>

            <!-- Cell Tugas / Jabatan -->
            <template #cell-tugas="{ item }">
              <span
                class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                :class="
                  (item.Tugas || '').toLowerCase().includes('kepala madrasah')
                    ? 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25'
                    : (item.Tugas || '').toLowerCase().includes('guru')
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                      : 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25'
                "
              >
                {{ item.Tugas || "Guru" }}
              </span>
            </template>

            <!-- Cell Status Kepegawaian -->
            <template #cell-status="{ item }">
              <span
                class="inline-block px-2.5 py-0.5 rounded-md text-xs font-medium border"
                :class="
                  (item.StatusKepegawaian || '').toLowerCase().includes('pns')
                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
                "
              >
                {{ item.StatusKepegawaian || "Non-PNS" }}
              </span>
            </template>

            <!-- Cell Jenis Kelamin -->
            <template #cell-jk="{ item }">
              <span
                class="inline-block px-2 py-0.5 rounded text-xs font-semibold"
                :class="
                  (item.JenisKelamin || '').toLowerCase().startsWith('l')
                    ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
                    : 'text-pink-600 dark:text-pink-400 bg-pink-500/10'
                "
                :title="item.JenisKelamin || '-'"
              >
                {{ (item.JenisKelamin || '').toLowerCase().startsWith('l') ? 'L' : (item.JenisKelamin || '').toLowerCase().startsWith('p') ? 'P' : '-' }}
              </span>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Detail GTK"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit Data GTK"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Hapus Data GTK"
                  @click="handleDelete(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" /></template>
                </BaseButton>
              </div>
            </template>
          </UiBaseTable>
        </div>

        <!-- Mobile View: Cards Grid -->
        <div class="md:hidden">
          <div v-if="isLoading" class="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
            <span class="text-sm theme-text-secondary">Memuat data GTK...</span>
          </div>

          <div
            v-else-if="sortedData.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <Users class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              {{ searchQuery ? "Tidak ada data GTK yang cocok dengan pencarian" : "Belum ada data GTK" }}
            </h3>
            <p class="theme-text-muted text-xs max-w-sm mx-auto">
              {{ searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : "Klik tombol Tambah untuk membuat data GTK baru" }}
            </p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="(item, index) in visibleData"
              :key="item.id || item.PegID || index"
              class="rounded-xl border theme-border theme-bg-surface p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div class="flex items-start justify-between gap-3 mb-3">
                  <div class="flex items-center gap-3 min-w-0 cursor-pointer" @click="navigateToDetail(item)">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                      <UserCircle class="w-6 h-6" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ toTitleCase(item.title) }}
                      </h3>
                      <p class="text-xs theme-text-secondary truncate mt-0.5">
                        {{ item.Tugas || "Guru" }}
                      </p>
                    </div>
                  </div>

                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0"
                    :class="(item.JenisKelamin || '').toLowerCase().startsWith('l') ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10' : 'text-pink-600 dark:text-pink-400 bg-pink-500/10'"
                  >
                    {{ (item.JenisKelamin || '').toLowerCase().startsWith('l') ? 'L' : 'P' }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border theme-border mb-3 text-xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">Peg ID:</span>
                    <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-mono text-xs border theme-border">
                      {{ item.PegID || "-" }}
                    </code>
                  </div>
                  <div v-if="item.NUPTK" class="flex items-center justify-between">
                    <span class="theme-text-muted">NUPTK:</span>
                    <span class="font-mono text-xs theme-text">{{ item.NUPTK }}</span>
                  </div>
                  <div v-if="item.StatusKepegawaian" class="flex items-center justify-between">
                    <span class="theme-text-muted">Status:</span>
                    <span class="text-xs font-medium theme-text">{{ item.StatusKepegawaian }}</span>
                  </div>
                </div>
              </div>

              <!-- Mobile Actions -->
              <div class="pt-3 border-t theme-border flex items-center gap-2">
                <BaseButton
                  text="Detail"
                  variant="secondary"
                  size="sm"
                  class="flex-1 justify-center"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  variant="ghost"
                  size="sm"
                  title="Edit Data GTK"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  variant="ghost"
                  size="sm"
                  title="Hapus Data GTK"
                  @click="handleDelete(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <Pagination
          :currentPage="currentPage"
          :totalPages="totalPages"
          @pageChanged="handlePageChange"
        />
      </div>

      <!-- CRUD Modal -->
      <CrudModal
        :show="showModal"
        :mode="modalMode"
        :title="modalMode === 'create' ? 'Tambah Data GTK' : 'Edit Data GTK'"
        :fields="gtkFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import {
  Plus,
  FileSpreadsheet,
  UserCircle,
  Eye,
  Pencil as PencilIcon,
  Trash2,
  Users,
  Loader2,
} from "lucide-vue-next";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import Search from "~/components/ui/Search.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import Pagination from "~/components/ui/Pagination.vue";
import * as XLSX from "xlsx";

interface GtkItem {
  id?: string | number;
  _id?: string | number;
  title: string;
  NIK?: string;
  NoKK?: string;
  NoRek?: string;
  NUPTK?: string;
  PegID?: string | number;
  NPK?: string;
  NRG?: string;
  PendTerakhir?: string;
  Jurusan?: string;
  StatusKepegawaian?: string;
  NIP?: string;
  JenisKelamin?: string;
  TempatLahir?: string;
  TanggalLahir?: string;
  NomorHp?: string;
  Email?: string;
  Tugas?: string;
  MataPelajaran?: string;
  WaliKelas?: string;
  [key: string]: any;
}

interface GtkFormField {
  key: string;
  label: string;
  required?: boolean;
  type?: string;
  options?: string[];
}

const router = useRouter();
const { cardData, isLoading, loadData, refreshData } = useTableData();
const { isAdmin, isSaving, createItem, updateItem, deleteItem } = useCrud(
  "DataGtk",
  () => refreshData("DataGtk"),
);
const { Notify, Confirm } = useNotiflix();

const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "w-14" },
  { key: "nama", label: "Nama GTK & Gelar", nowrap: true },
  { key: "peg_id", label: "Peg ID / NUPTK", nowrap: true },
  { key: "tugas", label: "Tugas / Jabatan", nowrap: true },
  { key: "status", label: "Status Kepegawaian", nowrap: true },
  { key: "jk", label: "L/P", align: "center", width: "w-20" },
  { key: "actions", label: "Aksi", align: "center", width: "w-36" },
];

const searchQuery = ref<string>("");
const currentPage = ref<number>(1);
const ITEMS_PER_PAGE = 12;
const isExporting = ref<boolean>(false);

// CRUD Modal state
const showModal = ref<boolean>(false);
const modalMode = ref<"create" | "edit">("create");
const editingItem = ref<Record<string, any>>({});

// Field configuration for GTK CRUD form
const gtkFields: GtkFormField[] = [
  { key: "Nama Lengkap", label: "Nama Lengkap", required: true },
  { key: "NIK", label: "NIK" },
  { key: "No KK", label: "No KK" },
  { key: "NUPTK", label: "NUPTK" },
  { key: "Peg ID", label: "Peg ID" },
  { key: "NPK", label: "NPK" },
  { key: "NRG", label: "NRG" },
  { key: "Pendidikan Terakhir", label: "Pendidikan Terakhir" },
  { key: "Jurusan", label: "Jurusan" },
  {
    key: "Jenis Kelamin",
    label: "Jenis Kelamin",
    type: "select",
    options: ["Laki-Laki", "Perempuan"],
  },
  { key: "Tempat Lahir", label: "Tempat Lahir" },
  { key: "Tanggal Lahir", label: "Tanggal Lahir", type: "date" },
  { key: "No HP", label: "No HP" },
  { key: "Email", label: "Email", type: "email" },
  { key: "Tugas", label: "Tugas" },
  { key: "No Rekening", label: "No Rekening" },
  { key: "Status Kepegawaian", label: "Status Kepegawaian" },
  { key: "NIP", label: "NIP" },
  { key: "Mata Pelajaran", label: "Mata Pelajaran" },
  { key: "Wali Kelas", label: "Wali Kelas" },
];

const openCreateModal = (): void => {
  modalMode.value = "create";
  editingItem.value = {};
  showModal.value = true;
};

const openEditModal = (item: GtkItem): void => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    "Nama Lengkap": item.title || "",
    NIK: item.NIK || "",
    "No KK": item.NoKK || "",
    NUPTK: item.NUPTK || "",
    "Peg ID": item.PegID || "",
    NPK: item.NPK || "",
    NRG: item.NRG || "",
    "Pendidikan Terakhir": item.PendTerakhir || "",
    Jurusan: item.Jurusan || "",
    "Jenis Kelamin": item.JenisKelamin || "",
    "Tempat Lahir": item.TempatLahir || "",
    "Tanggal Lahir": item.TanggalLahir || "",
    "No HP": item.NomorHp || "",
    Email: item.Email || "",
    Tugas: item.Tugas || "",
    "No Rekening": item.NoRek || "",
    "Status Kepegawaian": item.StatusKepegawaian || "",
    NIP: item.NIP || "",
    "Mata Pelajaran": item.MataPelajaran || "",
    "Wali Kelas": item.WaliKelas || "",
  };
  showModal.value = true;
};

const handleFormSubmit = async (formData: any): Promise<void> => {
  let success = false;
  if (modalMode.value === "create") {
    success = await createItem(formData);
  } else {
    const id = editingItem.value._id;
    success = await updateItem(id, formData);
  }
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: GtkItem): void => {
  const id = item.id || item._id;
  if (!id) return;
  const name = toTitleCase(item.title);
  Confirm.show(
    "Hapus Data GTK",
    `Apakah Anda yakin ingin menghapus data "${name}"? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      await deleteItem(id, name);
      Notify.success(`Data GTK "${name}" berhasil dihapus`);
    },
    () => {},
  );
};

// State untuk tanggal dan waktu print
const currentDate = ref<string>("");
const currentTime = ref<string>("");

const updateDateTime = (): void => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  currentDate.value = `${day}/${month}/${year}`;

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  currentTime.value = `${hours}:${minutes}:${seconds}`;
};

const toTitleCase = (str?: string): string => {
  if (!str) return "";
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

const navigateToDetail = (item: any): void => {
  const pegId =
    item?.PegID && item.PegID !== "-" && String(item.PegID).trim() !== ""
      ? item.PegID
      : item?.id || item?._id;
  if (pegId) {
    router.push(`/akademik/gtk/detail/${pegId}`);
  }
};

const kepalaMadrasah = computed<GtkItem | null>(() => {
  if (!sortedData.value || sortedData.value.length === 0) {
    return null;
  }
  return cardData.value.find((guru: GtkItem) => {
    return guru.Tugas && guru.Tugas.toLowerCase().includes("kepala madrasah");
  }) || null;
});

// Data yang sudah difilter dan diurutkan (logika ini tetap di komponen karena bersifat presentasional)
const sortedData = computed<GtkItem[]>(() => {
  return (cardData.value || [])
    .filter((item: GtkItem) =>
      item.title?.toLowerCase().includes(searchQuery.value.toLowerCase()),
    )
    .sort((a: GtkItem, b: GtkItem) => a.title?.localeCompare(b.title));
});

const totalPages = computed<number>(() => {
  return Math.ceil(sortedData.value.length / ITEMS_PER_PAGE);
});

const visibleData = computed<GtkItem[]>(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  return sortedData.value.slice(start, end);
});

const handlePageChange = (page: number): void => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Reset page when search query changes
watch(searchQuery, () => {
  currentPage.value = 1;
});

const handleSearch = (query: string): void => {
  searchQuery.value = query;
};

// Fungsi untuk export ke Excel
const exportToExcel = async (): Promise<void> => {
  if (sortedData.value.length === 0) {
    Notify.warning("Tidak ada data untuk diekspor");
    return;
  }

  try {
    isExporting.value = true;

    // Siapkan data untuk export
    const exportData = sortedData.value.map((item, index) => ({
      No: index + 1,
      Nama: item.title || "",
      NIK: item.NIK || "",
      "No KK": item.NoKK || "",
      "No Rekening": item.NoRek || "",
      NUPTK: item.NUPTK || "",
      "Peg ID": item.PegID || "",
      NPK: item.NPK || "",
      NRG: item.NRG || "",
      "Pendidikan Terakhir": item.PendTerakhir || "",
      Jurusan: item.Jurusan || "",
      "Setatus Kepegawaian": item.StatusKepegawaian || "",
      NIP: item.NIP || "",
      "Jenis Kelamin": item.JenisKelamin || "",
      "Tempat Lahir": item.TempatLahir || "",
      TanggalLahir: item.TanggalLahir || "",
      "Nomor Hp": item.NomorHp || "",
      Email: item.Email || "",
      Tugas: item.Tugas || "",
      "Mata Pelajaran": item.MataPelajaran || "",
      "Wali Kelas": item.WaliKelas || "",
    }));

    // Buat workbook dan worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Set lebar kolom
    const colWidths = [
      { wch: 5 }, // No
      { wch: 25 }, // Nama
      { wch: 20 }, // NIP
      { wch: 20 }, // NUPTK
      { wch: 20 }, // Tempat Lahir
      { wch: 15 }, // Tanggal Lahir
      { wch: 15 }, // Jenis Kelamin
      { wch: 20 }, // Status Kepegawaian
      { wch: 15 }, // Jenis PTK
      { wch: 15 }, // Status Keaktifan
      { wch: 20 }, // Tugas Tambahan
      { wch: 25 }, // Mapel yang Diajar
      { wch: 30 }, // Sekolah Induk
      { wch: 20 }, // SK CPNS
      { wch: 15 }, // TMT CPNS
      { wch: 25 }, // SK Pengangkatan
      { wch: 20 }, // TMT Pengangkatan
      { wch: 25 }, // Lembaga Pengangkat
      { wch: 20 }, // Pangkat Golongan
      { wch: 15 }, // Sumber Gaji
      { wch: 20 }, // Kartu Pegawai
      { wch: 15 }, // Karpeg
      { wch: 10 }, // Tahun
    ];
    ws["!cols"] = colWidths;

    // Style header
    const headerCells = [
      "A1",
      "B1",
      "C1",
      "D1",
      "E1",
      "F1",
      "G1",
      "H1",
      "I1",
      "J1",
      "K1",
      "L1",
      "M1",
      "N1",
      "O1",
      "P1",
      "Q1",
      "R1",
      "S1",
      "T1",
      "U1",
      "V1",
      "W1",
    ];
    headerCells.forEach((cell) => {
      if (ws[cell]) {
        ws[cell].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "059669" } }, // emerald-600
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } },
          },
        };
      }
    });

    // Tambahkan worksheet ke workbook
    XLSX.utils.book_append_sheet(wb, ws, "Data GTK");

    // Generate filename dengan tanggal
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 19).replace(/[:.]/g, "-");
    const filename = `Data_GTK_${dateStr}.xlsx`;

    // Export file
    XLSX.writeFile(wb, filename);

    // Show success message
    Notify.success(`Data berhasil diekspor ke file: ${filename}`);
  } catch {
    Notify.failure("Terjadi kesalahan saat mengekspor data");
  } finally {
    isExporting.value = false;
  }
};

let timeInterval: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  // Panggil loadData saat komponen pertama kali dimuat
  loadData("DataGtk");

  updateDateTime();
  timeInterval = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>
