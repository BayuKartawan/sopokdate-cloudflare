<!-- app/pages/siswa/alumni.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Top Section: Title & Actions -->
      <div class="flex flex-col gap-4 sm:gap-6 mb-6">
        <UiPageHeader
          title="Data Alumni"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Akademik' },
            { label: 'Data Alumni' },
          ]"
        >
          <template #actions>
            <BaseButton v-if="isAdmin" text="Tambah" title="Tambah data alumni baru" @click="openCreateModal">
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton v-if="isAdmin" text="Upload" title="Upload data alumni dari file Excel" @click="showUploadModal = true">
              <template #icon><FileSpreadsheet class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton
              :text="isExporting ? 'Ekspor...' : 'Ekspor'"
              title="Ekspor data alumni ke file Excel"
              :loading="isExporting"
              :disabled="isExporting || sortedData.length === 0"
              @click="exportToExcel"
            >
              <template #icon><FileSpreadsheet class="w-4 h-4 shrink-0" /></template>
            </BaseButton>

            <PrintButton>
              <div class="p-10 mx-auto bg-white text-black">
                <KopSurat class="mb-4" />
                <div class="text-center mb-6">
                  <h1 class="font-bold uppercase text-lg">Daftar Data Alumni</h1>
                  <p class="text-sm">Tahun Lulus: {{ selectedYear }} | Studi Lanjut: {{ selectedDestination }}</p>
                </div>
                <table class="w-full table-auto border border-gray-800 mb-4 text-xs">
                  <thead class="bg-gray-100">
                    <tr>
                      <th class="border border-gray-800 px-2 py-1.5 w-8">No</th>
                      <th class="border border-gray-800 px-2 py-1.5">Nama Lengkap</th>
                      <th class="border border-gray-800 px-2 py-1.5 w-24">NISN</th>
                      <th class="border border-gray-800 px-2 py-1.5 w-20">Tahun Lulus</th>
                      <th class="border border-gray-800 px-2 py-1.5 w-24">Melanjutkan Ke</th>
                      <th class="border border-gray-800 px-2 py-1.5">Alamat</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!sortedData || sortedData.length === 0">
                      <td colspan="6" class="border border-gray-800 px-2 py-4 text-center text-gray-500">
                        {{ isLoading ? "Memuat data..." : "Tidak ada data alumni tersedia" }}
                      </td>
                    </tr>
                    <tr v-else v-for="(alumni, index) in sortedData" :key="alumni.id || index">
                      <td class="border border-gray-800 px-2 py-1 text-center">{{ index + 1 }}</td>
                      <td class="border border-gray-800 px-2 py-1 font-semibold">{{ toTitleCase(alumni.nama) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center font-mono">{{ alumni.nisn || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center">{{ alumni.thn_lulus || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center">{{ alumni.menjutkan_ke || "Tidak Melanjutkan" }}</td>
                      <td class="border border-gray-800 px-2 py-1">{{ alumni.alamat || "-" }}</td>
                    </tr>
                  </tbody>
                </table>
                <div class="flex justify-between items-end mt-8 text-xs">
                  <div>
                    <p class="italic">Dicetak dari SopokDate pada pukul {{ currentTime }} WITA, tanggal {{ currentDate }}</p>
                  </div>
                  <div class="text-center w-48">
                    <p class="mb-16">Kepala Madrasah</p>
                    <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
                    <p>NIP: {{ kepalaMadrasahNIP }}</p>
                  </div>
                </div>
              </div>
            </PrintButton>
          </template>
        </UiPageHeader>

        <!-- Stats Widgets -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Total Alumni</span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-xl sm:text-2xl lg:text-3xl font-bold theme-text-heading">{{ stats.total }}</span>
              <span class="text-xs text-indigo-500 font-medium">orang</span>
            </div>
          </div>
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Melanjutkan Studi</span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-xl sm:text-2xl lg:text-3xl font-bold text-emerald-500">{{ stats.continuing }}</span>
              <span class="text-xs theme-text-muted font-medium">({{ stats.continuingPercent }}%)</span>
            </div>
          </div>
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Tahun Lulus Terbanyak</span>
            <div class="flex items-baseline gap-1.5 flex-wrap">
              <span class="text-xl sm:text-2xl lg:text-3xl font-bold text-violet-500">{{ stats.topYear }}</span>
              <span class="text-[10px] sm:text-xs theme-text-muted font-medium">({{ stats.topYearCount }} org)</span>
            </div>
          </div>
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Tujuan Terpopuler</span>
            <div class="flex items-end">
              <span class="text-sm sm:text-base lg:text-lg font-bold text-amber-500 truncate max-w-full leading-snug" :title="stats.topDestination">
                {{ stats.topDestination }}
              </span>
            </div>
          </div>
        </div>

        <!-- Filter and Search Row -->
        <div class="flex flex-col md:flex-row gap-3 sm:gap-4 items-center w-full">
          <!-- Search Input -->
          <div class="w-full md:flex-1">
            <Search @searchUpdated="handleSearch" placeholder="Cari nama alumni, NISN, alamat..." />
          </div>

          <!-- Filters Group -->
          <div class="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <!-- Year Filter -->
            <div class="w-full sm:w-48">
              <SearchableSelect
                v-model="selectedYear"
                :options="yearFilterOptions"
                option-label="label"
                option-value="value"
                placeholder="Semua Tahun Lulus"
                search-placeholder="Cari tahun..."
              />
            </div>

            <!-- Destination Filter -->
            <div class="w-full sm:w-56">
              <SearchableSelect
                v-model="selectedDestination"
                :options="destinationFilterOptions"
                option-label="label"
                option-value="value"
                placeholder="Semua Studi Lanjut"
                search-placeholder="Cari tujuan..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area: Dual-View -->
      <div class="pt-2">
        <!-- Desktop: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="visibleData"
            :loading="isLoading"
            empty-text="Tidak ada data alumni ditemukan"
            empty-subtext="Coba sesuaikan kata kunci pencarian atau filter pilihan Anda."
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">{{ (currentPage - 1) * ITEMS_PER_PAGE + index + 1 }}</span>
            </template>

            <!-- Cell Nama -->
            <template #cell-nama="{ item }">
              <div class="flex items-center gap-3 py-1">
                <div class="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                  <GraduationCap class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <button
                    type="button"
                    @click="navigateToDetail(item)"
                    class="font-semibold text-sm theme-text-heading hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer text-left truncate block max-w-xs"
                    :title="toTitleCase(item.nama)"
                  >
                    {{ toTitleCase(item.nama) }}
                  </button>
                  <span v-if="item.jenis_kelamin" class="text-xs theme-text-muted block">
                    {{ item.jenis_kelamin }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Cell NISN / NIS -->
            <template #cell-nisn="{ item }">
              <div class="space-y-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NISN:</span>
                  <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-indigo-700 dark:text-indigo-400 border theme-border">
                    {{ item.nisn || "-" }}
                  </code>
                </div>
                <div v-if="item.nis_lokal" class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NIS:</span>
                  <span class="text-xs font-mono theme-text-secondary">{{ item.nis_lokal }}</span>
                </div>
              </div>
            </template>

            <!-- Cell Tahun Lulus -->
            <template #cell-thn_lulus="{ item }">
              <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-700 dark:text-violet-400 border border-violet-500/25">
                {{ item.thn_lulus || "-" }}
              </span>
            </template>

            <!-- Cell Melanjutkan Ke -->
            <template #cell-menjutkan_ke="{ item }">
              <span
                class="inline-block px-2.5 py-0.5 rounded-md text-xs font-medium"
                :class="item.menjutkan_ke && !item.menjutkan_ke.toLowerCase().includes('tidak')
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                  : 'bg-zinc-500/10 theme-text-muted border border-zinc-500/20'"
              >
                {{ item.menjutkan_ke || "Tidak Melanjutkan" }}
              </span>
            </template>

            <!-- Cell Alamat / Kontak -->
            <template #cell-alamat="{ item }">
              <div class="text-xs space-y-0.5 max-w-xs">
                <p class="theme-text truncate" :title="item.alamat || '-'">{{ item.alamat || "-" }}</p>
                <p v-if="item.no_hp" class="theme-text-muted font-mono text-[11px]">{{ item.no_hp }}</p>
              </div>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Detail Alumni"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit Data Alumni"
                  @click="openEditModal(item)"
                >
                  <template #icon><Pencil class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Kembalikan Menjadi Siswa Aktif"
                  @click="handleDelete(item)"
                >
                  <template #icon><RotateCcw class="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" /></template>
                </BaseButton>
              </div>
            </template>
          </UiBaseTable>
        </div>

        <!-- Mobile: Cards Grid -->
        <div class="md:hidden">
          <div v-if="isLoading" class="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 class="w-8 h-8 text-indigo-500 animate-spin" />
            <span class="text-sm theme-text-secondary">Memuat data alumni...</span>
          </div>

          <div
            v-else-if="sortedData.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <GraduationCap class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              Tidak ada data alumni ditemukan
            </h3>
            <p class="theme-text-muted text-xs max-w-sm mx-auto">
              Coba sesuaikan kata kunci pencarian atau filter pilihan Anda.
            </p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="(item, index) in visibleData"
              :key="item.id || item.nisn || index"
              class="rounded-xl border theme-border theme-bg-surface p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div class="flex items-start justify-between gap-3 mb-3">
                  <div class="flex items-center gap-3 min-w-0 cursor-pointer" @click="navigateToDetail(item)">
                    <div class="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                      <GraduationCap class="w-6 h-6" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ toTitleCase(item.nama) }}
                      </h3>
                      <p class="text-xs theme-text-secondary truncate mt-0.5">
                        Lulus Tahun {{ item.thn_lulus || '-' }}
                      </p>
                    </div>
                  </div>

                  <span
                    v-if="item.jenis_kelamin"
                    class="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0"
                    :class="item.jenis_kelamin === 'Laki-laki' ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10' : 'text-pink-600 dark:text-pink-400 bg-pink-500/10'"
                  >
                    {{ item.jenis_kelamin === 'Laki-laki' ? 'L' : 'P' }}
                  </span>
                </div>

                <div class="space-y-1.5 text-xs border-t theme-border pt-3">
                  <div class="flex justify-between items-center">
                    <span class="theme-text-muted">NISN</span>
                    <span class="font-mono theme-text font-medium">{{ item.nisn || "-" }}</span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="theme-text-muted">Studi Lanjut</span>
                    <span class="font-medium text-emerald-600 dark:text-emerald-400 truncate max-w-[160px]">
                      {{ item.menjutkan_ke || "Tidak Melanjutkan" }}
                    </span>
                  </div>
                  <div v-if="item.alamat" class="flex justify-between items-start gap-2">
                    <span class="theme-text-muted shrink-0">Alamat</span>
                    <span class="theme-text-secondary text-right truncate">{{ item.alamat }}</span>
                  </div>
                </div>
              </div>

              <!-- Card Action Buttons -->
              <div class="flex items-center justify-end gap-1.5 border-t theme-border pt-3 mt-3">
                <BaseButton
                  size="sm"
                  variant="secondary"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-indigo-500" /></template>
                  Detail
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  size="sm"
                  variant="secondary"
                  @click="openEditModal(item)"
                >
                  <template #icon><Pencil class="w-3.5 h-3.5 text-amber-500" /></template>
                  Edit
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="danger"
                  title="Kembalikan Menjadi Siswa Aktif"
                  @click="handleDelete(item)"
                >
                  <template #icon><RotateCcw class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="mt-6" v-if="totalPages > 1">
          <Pagination
            :currentPage="currentPage"
            :totalPages="totalPages"
            @pageChanged="handlePageChange"
          />
        </div>
      </div>

      <!-- CRUD Modal -->
      <CrudModal
        :show="showModal"
        :mode="modalMode"
        :title="modalMode === 'create' ? 'Tambah Data Alumni' : 'Edit Data Alumni'"
        :fields="alumniFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />

      <!-- Upload Excel Modal -->
      <UploadExcelModal
        :show="showUploadModal"
        :dataSiswa="dataAlumni"
        targetTable="alumni"
        @close="showUploadModal = false"
        @success="refreshData('alumni')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import {
  Plus,
  FileSpreadsheet,
  Eye,
  Pencil,
  RotateCcw,
  GraduationCap,
  Loader2,
} from "lucide-vue-next";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import Search from "~/components/ui/Search.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import UploadExcelModal from "~/components/siswa/UploadExcelModal.vue";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import Pagination from "~/components/ui/Pagination.vue";
import {
  useTableData,
  clearTableSessionCache,
} from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { fetchFromApi, putToApi } from "~/utils/api";
import * as XLSX from "xlsx";

const router = useRouter();
const {
  cardData: dataAlumni,
  isLoading,
  loadData,
  refreshData,
} = useTableData();

const { isAdmin, isSaving, createItem, updateItem } = useCrud(
  "alumni",
  () => refreshData("alumni"),
);
const { Notify, Confirm } = useNotiflix();

// CRUD Modal state
const showModal = ref(false);
const showUploadModal = ref(false);
const modalMode = ref("create");
const editingItem = ref<Record<string, any>>({});

// Pagination state
const currentPage = ref(1);
const ITEMS_PER_PAGE = 12;

// Table Column Definitions for Desktop UiBaseTable
const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "50px" },
  { key: "nama", label: "Nama Alumni" },
  { key: "nisn", label: "NISN / NIS Lokal" },
  { key: "thn_lulus", label: "Tahun Lulus", align: "center", width: "120px" },
  { key: "menjutkan_ke", label: "Studi Lanjut" },
  { key: "alamat", label: "Alamat / Kontak" },
  { key: "actions", label: "Aksi", align: "center", width: "130px" },
];

// Field configuration for Alumni CRUD form
const alumniFields = [
  { key: "nama", label: "Nama Lengkap", required: true },
  { key: "foto", label: "Tautan Foto (URL)" },
  { key: "nis_lokal", label: "NIS Lokal" },
  { key: "nisn", label: "NISN" },
  { key: "nik", label: "NIK" },
  { key: "no_kk", label: "Nomor KK" },
  { key: "tempat_lahir", label: "Tempat Lahir" },
  { key: "tanggal_lahir", label: "Tanggal Lahir", type: "text" },
  {
    key: "jenis_kelamin",
    label: "Jenis Kelamin",
    type: "select",
    options: ["Laki-laki", "Perempuan"],
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: ["Lulus", "Berhenti", "Pindah"],
  },
  { key: "thn_lulus", label: "Tahun Lulus", required: true },
  { key: "menjutkan_ke", label: "Melanjutkan Ke (Studi Lanjut)" },
  { key: "alamat", label: "Alamat", type: "textarea" },
  { key: "no_hp", label: "No Telepon / WhatsApp" },
  { key: "no_kip", label: "Nomor KIP/PIP" },
  { key: "nama_ayah_kandung", label: "Nama Ayah Kandung" },
  { key: "nama_ibu_kandung", label: "Nama Ibu Kandung" },
  { key: "nama_wali", label: "Nama Wali" },
];

const openCreateModal = () => {
  modalMode.value = "create";
  editingItem.value = {};
  showModal.value = true;
};

const openEditModal = (item: any) => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    nama: item.nama || "",
    foto: item.foto || "",
    nis_lokal: item.nis_lokal || "",
    nisn: item.nisn || "",
    nik: item.nik || "",
    no_kk: item.no_kk || "",
    tempat_lahir: item.tempat_lahir || "",
    tanggal_lahir: item.tanggal_lahir || "",
    jenis_kelamin: item.jenis_kelamin || "Laki-laki",
    status: item.status || "Lulus",
    thn_lulus: item.thn_lulus || "",
    menjutkan_ke: item.menjutkan_ke || "",
    alamat: item.alamat || "",
    no_hp: item.no_hp || "",
    no_kip: item.no_kip || "",
    nama_ayah_kandung: item.nama_ayah_kandung || "",
    nama_ibu_kandung: item.nama_ibu_kandung || "",
    nama_wali: item.nama_wali || "",
  };
  showModal.value = true;
};

const navigateToDetail = (item: any) => {
  const targetId = item.nis_lokal || item.id || item._id || item.nisn;
  if (targetId) {
    router.push(`/akademik/alumni/detail/${targetId}`);
  }
};

const handleFormSubmit = async (formData: any) => {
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

const handleDelete = (item: any) => {
  const id = item.id || item._id;

  Confirm?.show(
    "Kembalikan Alumni Menjadi Siswa Aktif",
    `Apakah Anda yakin ingin membatalkan status kelulusan ${toTitleCase(item.nama)}? Siswa ini akan dipindahkan kembali ke Kelas 6 aktif dan dihapus dari data Alumni.`,
    "Ya, Kembalikan",
    "Batal",
    async () => {
      try {
        const classes = await fetchFromApi("data_kelas");
        let targetClassId = "VI-A";

        if (Array.isArray(classes)) {
          const level6Class = classes.find(
            (c: any) =>
              String(c.tingkat) === "6" ||
              String(c.tingkat).toUpperCase() === "VI",
          );
          if (level6Class && level6Class.id_kelas) {
            targetClassId = level6Class.id_kelas;
          }
        }

        await putToApi("data_siswa", id, {
          status: "aktif",
          kelas: targetClassId,
          thn_lulus: "",
          menjutkan_ke: "",
        });

        Notify?.success?.(
          `Berhasil mengembalikan ${toTitleCase(item.nama)} ke kelas ${targetClassId}.`,
        );

        await refreshData("alumni");
        clearTableSessionCache("data_siswa");
      } catch (err) {
        console.error("Gagal memproses pengembalian alumni:", err);
        Notify?.failure?.("Gagal mengembalikan data alumni ke siswa aktif.");
      }
    },
  );
};

const kepalaMadrasah = ref<any>(null);
const selectedYear = ref("Semua Tahun");
const selectedDestination = ref("Semua Tujuan");
const searchQuery = ref("");
const isExporting = ref(false);

const currentDate = ref("");
const currentTime = ref("");

const updateDateTime = () => {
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

const toTitleCase = (str: any) => {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const parseIndonesianDate = (dateStr: any) => {
  if (!dateStr) return null;
  let s = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return new Date(s);
  }
  const monthsMap: Record<string, string> = {
    jan: 'Jan', januari: 'Jan',
    feb: 'Feb', peb: 'Feb', februari: 'Feb', pebruari: 'Feb',
    mar: 'Mar', maret: 'Mar',
    apr: 'Apr', april: 'Apr',
    mei: 'May',
    jun: 'Jun', juni: 'Jun',
    jul: 'Jul', juli: 'Jul',
    agt: 'Aug', agu: 'Aug', agustus: 'Aug',
    sep: 'Sep', september: 'Sep',
    okt: 'Oct', oktober: 'Oct',
    nov: 'Nov', nop: 'Nov', november: 'Nov', nopember: 'Nov',
    des: 'Dec', desember: 'Dec'
  };
  for (const [indo, eng] of Object.entries(monthsMap)) {
    const regex = new RegExp(`\\b${indo}\\b`, 'i');
    if (regex.test(s)) {
      s = s.replace(regex, eng);
      break;
    }
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

const calculateAge = (birthDateString: any) => {
  if (!birthDateString) return "-";
  if (typeof birthDateString === "string" && birthDateString.includes("Tahun")) {
    return birthDateString;
  }
  const birthDate = parseIndonesianDate(birthDateString);
  if (!birthDate) return "-";
  
  const today = new Date();
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();
  
  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  
  if (months < 0) {
    years--;
    months += 12;
  }
  
  return `${years} Tahun, ${months} Bulan, ${days} Hari`;
};

// Generate options for filtering years dynamically
const yearOptions = computed(() => {
  if (!Array.isArray(dataAlumni.value)) return [];
  const years = dataAlumni.value
    .map((k: any) => k.thn_lulus)
    .filter((y: any) => y && String(y).trim() !== "");
  return [...new Set(years)].sort((a: any, b: any) => Number(b) - Number(a));
});

// Generate options for filtering continuing destination dynamically
const destinationOptions = computed(() => {
  if (!Array.isArray(dataAlumni.value)) return [];
  const dests = dataAlumni.value
    .map((k: any) => k.menjutkan_ke)
    .filter(
      (d: any) =>
        d &&
        String(d).trim() !== "" &&
        String(d).toLowerCase() !== "tidak melanjutkan",
    );

  const uniqueDests = [...new Set(dests)].sort();
  return [...uniqueDests, "Tidak Melanjutkan"];
});

const yearFilterOptions = computed(() => {
  return [
    { label: "Semua Tahun Lulus", value: "Semua Tahun" },
    ...yearOptions.value.map((y: any) => ({ label: `Lulus ${y}`, value: y })),
  ];
});

const destinationFilterOptions = computed(() => {
  return [
    { label: "Semua Studi Lanjut", value: "Semua Tujuan" },
    ...destinationOptions.value.map((d: any) => ({ label: d, value: d })),
  ];
});

const loadKepalaMadrasah = async () => {
  try {
    const storedGtk = localStorage.getItem("data_gtk");
    if (storedGtk) {
      const parsed = JSON.parse(storedGtk);
      if (Array.isArray(parsed)) {
        const kamad = parsed.find(
          (guru: any) =>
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

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value
    ? toTitleCase(kepalaMadrasah.value.nama_lengkap)
    : "_________________";
});

const kepalaMadrasahNIP = computed(() => {
  return kepalaMadrasah.value
    ? kepalaMadrasah.value.nip || kepalaMadrasah.value.nuptk || "-"
    : "_________________";
});

// Filtering logic
const filteredData = computed(() => {
  if (!Array.isArray(dataAlumni.value)) return [];
  return dataAlumni.value.filter((item: any) => {
    const matchYear =
      selectedYear.value === "Semua Tahun" ||
      String(item.thn_lulus).trim() === String(selectedYear.value).trim();

    let matchDest = false;
    if (selectedDestination.value === "Semua Tujuan") {
      matchDest = true;
    } else if (selectedDestination.value === "Tidak Melanjutkan") {
      matchDest =
        !item.menjutkan_ke ||
        String(item.menjutkan_ke).toLowerCase().includes("tidak");
    } else {
      matchDest =
        String(item.menjutkan_ke).trim().toLowerCase() ===
        String(selectedDestination.value).trim().toLowerCase();
    }

    const term = searchQuery.value.toLowerCase().trim();
    if (!term) return matchYear && matchDest;

    const nameMatch = (item.nama || "").toLowerCase().includes(term);
    const nisnMatch = String(item.nisn || "")
      .toLowerCase()
      .includes(term);
    const nisLokalMatch = String(item.nis_lokal || "")
      .toLowerCase()
      .includes(term);
    const addressMatch = (item.alamat || "").toLowerCase().includes(term);

    return (
      matchYear &&
      matchDest &&
      (nameMatch || nisnMatch || nisLokalMatch || addressMatch)
    );
  });
});

// Sorting alphabetically
const sortedData = computed(() => {
  return [...filteredData.value].sort((a: any, b: any) =>
    (a.nama || "").localeCompare(b.nama || ""),
  );
});

const totalPages = computed(() => {
  return Math.ceil(sortedData.value.length / ITEMS_PER_PAGE);
});

const visibleData = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  return sortedData.value.slice(start, end);
});

const handlePageChange = (page: number) => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

watch([searchQuery, selectedYear, selectedDestination], () => {
  currentPage.value = 1;
});

// Statistics Computation
const stats = computed(() => {
  const list = Array.isArray(dataAlumni.value) ? dataAlumni.value : [];
  const total = list.length;

  const continuingList = list.filter(
    (item: any) =>
      item.menjutkan_ke &&
      !String(item.menjutkan_ke).toLowerCase().includes("tidak"),
  );
  const continuing = continuingList.length;
  const continuingPercent =
    total > 0 ? Math.round((continuing / total) * 100) : 0;

  const yearCounts: Record<string, number> = {};
  list.forEach((item: any) => {
    if (item.thn_lulus) {
      yearCounts[item.thn_lulus] = (yearCounts[item.thn_lulus] || 0) + 1;
    }
  });
  let topYear = "-";
  let topYearCount = 0;
  for (const [y, count] of Object.entries(yearCounts)) {
    if (count > topYearCount) {
      topYear = y;
      topYearCount = count;
    }
  }

  const destCounts: Record<string, number> = {};
  continuingList.forEach((item: any) => {
    if (item.menjutkan_ke) {
      const cleanDest = String(item.menjutkan_ke).trim().toUpperCase();
      destCounts[cleanDest] = (destCounts[cleanDest] || 0) + 1;
    }
  });
  let topDestination = "-";
  let topDestCount = 0;
  for (const [d, count] of Object.entries(destCounts)) {
    if (count > topDestCount) {
      topDestination = d;
      topDestCount = count;
    }
  }

  return {
    total,
    continuing,
    continuingPercent,
    topYear,
    topYearCount,
    topDestination,
  };
});

const handleSearch = (query: string) => {
  searchQuery.value = query;
};

// Export to Excel function using xlsx
const exportToExcel = async () => {
  if (sortedData.value.length === 0) {
    Notify?.warning?.("Tidak ada data untuk diekspor");
    return;
  }

  try {
    isExporting.value = true;

    const exportData = sortedData.value.map((item: any, index: number) => ({
      No: index + 1,
      "Nama Lengkap": item.nama || "",
      NISN: item.nisn || "",
      "NIS Lokal": item.nis_lokal || "",
      NIK: item.nik || "",
      "No KK": item.no_kk || "",
      "Tempat Lahir": item.tempat_lahir || "",
      "Tanggal Lahir": item.tanggal_lahir || "",
      Umur: calculateAge(item.tanggal_lahir),
      "Jenis Kelamin": item.jenis_kelamin || "",
      Status: item.status || "",
      "Tahun Lulus": item.thn_lulus || "",
      "Melanjutkan Ke": item.menjutkan_ke || "Tidak Melanjutkan",
      Alamat: item.alamat || "",
      "No Telepon": item.no_hp || "",
      "No KIP/PIP": item.no_kip || "",
      "Nama Ayah Kandung": item.nama_ayah_kandung || "",
      "Nama Ibu Kandung": item.nama_ibu_kandung || "",
      "Nama Wali": item.nama_wali || "",
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    const colWidths = [
      { wch: 5 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 20 },
      { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 8 }, { wch: 15 },
      { wch: 10 }, { wch: 12 }, { wch: 18 }, { wch: 30 }, { wch: 15 },
      { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 20 },
    ];
    ws["!cols"] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, "Data Alumni");

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const filename = `Data_Alumni_${selectedYear.value.replace(/[^a-zA-Z0-9]/g, "_")}_${dateStr}.xlsx`;

    XLSX.writeFile(wb, filename);

    Notify?.success?.(`Data alumni berhasil diekspor ke file: ${filename}`);
  } catch (err) {
    console.error(err);
    Notify?.failure?.("Terjadi kesalahan saat mengekspor data");
  } finally {
    isExporting.value = false;
  }
};

let timeInterval: any = null;

onMounted(() => {
  loadData("alumni");
  loadKepalaMadrasah();
  updateDateTime();
  timeInterval = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>
