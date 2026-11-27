<!-- app/pages/siswa/mutasi.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Top Section: Title & Actions -->
      <div class="flex flex-col gap-4 sm:gap-6 mb-6">
        <UiPageHeader
          title="Data Mutasi Siswa"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Akademik' },
            { label: 'Data Mutasi' },
          ]"
        >
          <template #actions>
            <BaseButton v-if="isAdmin" text="Tambah" title="Tambah data mutasi baru" @click="openCreateModal">
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton v-if="isAdmin" text="Upload" title="Upload data mutasi dari file Excel" @click="showUploadModal = true">
              <template #icon><FileSpreadsheet class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton
              :text="isExporting ? 'Ekspor...' : 'Ekspor'"
              title="Ekspor data mutasi ke file Excel"
              :loading="isExporting"
              :disabled="isExporting || sortedData.length === 0"
              @click="exportToExcel"
            >
              <template #icon><FileSpreadsheet class="w-4 h-4 shrink-0" /></template>
            </BaseButton>
          </template>
        </UiPageHeader>

        <!-- Stats Widgets -->
        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Total Mutasi</span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-xl sm:text-2xl lg:text-3xl font-bold theme-text-heading">{{ stats.total }}</span>
              <span class="text-xs text-amber-500 font-medium">siswa</span>
            </div>
          </div>
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Pindah Keluar</span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-500">{{ stats.pindah }}</span>
              <span class="text-xs theme-text-muted font-medium">orang</span>
            </div>
          </div>
          <div class="theme-bg-surface border theme-border shadow-xs p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-1.5 col-span-2 lg:col-span-1">
            <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider theme-text-muted leading-tight">Jenis Mutasi Terbanyak</span>
            <div class="flex items-baseline gap-1.5 flex-wrap">
              <span class="text-sm sm:text-base lg:text-lg font-bold text-rose-500 truncate max-w-full">{{ stats.topJenis }}</span>
            </div>
          </div>
        </div>

        <!-- Filter and Search Row -->
        <div class="flex flex-col md:flex-row gap-3 sm:gap-4 items-center w-full">
          <!-- Search Input -->
          <div class="w-full md:flex-1">
            <Search
              @searchUpdated="handleSearch"
              placeholder="Cari nama, NISN, kelas, alasan..."
            />
          </div>

          <!-- Filters Group -->
          <div class="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <!-- Jenis Mutasi Filter -->
            <div class="w-full sm:w-48">
              <SearchableSelect
                v-model="selectedJenis"
                :options="jenisFilterOptions"
                option-label="label"
                option-value="value"
                placeholder="Semua Jenis Mutasi"
                search-placeholder="Cari jenis..."
              />
            </div>

            <!-- Kelas Filter -->
            <div class="w-full sm:w-44">
              <SearchableSelect
                v-model="selectedKelas"
                :options="kelasFilterOptions"
                option-label="label"
                option-value="value"
                placeholder="Semua Kelas"
                search-placeholder="Cari kelas..."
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
            empty-text="Tidak ada data mutasi ditemukan"
            empty-subtext="Coba sesuaikan kata kunci pencarian atau filter pilihan Anda."
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">{{ (currentPage - 1) * ITEMS_PER_PAGE + index + 1 }}</span>
            </template>

            <!-- Cell Nama -->
            <template #cell-nama="{ item }">
              <div class="flex items-center gap-3 py-1">
                <div class="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/20">
                  <LogOut class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <button
                    type="button"
                    @click="navigateToDetail(item)"
                    class="font-semibold text-sm theme-text-heading hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer text-left truncate block max-w-xs"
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
                  <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-orange-700 dark:text-orange-400 border theme-border">
                    {{ item.nisn || "-" }}
                  </code>
                </div>
                <div v-if="item.nis_lokal || item['nis lokal']" class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NIS:</span>
                  <span class="text-xs font-mono theme-text-secondary">{{ item.nis_lokal || item['nis lokal'] }}</span>
                </div>
              </div>
            </template>

            <!-- Cell Kelas -->
            <template #cell-kelas="{ item }">
              <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                {{ item.kelas || "-" }}
              </span>
            </template>

            <!-- Cell Jenis Mutasi -->
            <template #cell-jenis_mutasi="{ item }">
              <span
                class="inline-block px-2.5 py-0.5 rounded-md text-xs font-medium"
                :class="getJenisMutasiBadgeClass(item.jenis_mutasi)"
              >
                {{ item.jenis_mutasi || "Pindah Keluar" }}
              </span>
            </template>

            <!-- Cell Keterangan / Sekolah Tujuan -->
            <template #cell-keterangan_tujuan="{ item }">
              <div class="text-xs space-y-0.5 max-w-xs">
                <p class="theme-text truncate font-medium" :title="item.sekolah_tujuan || item.keterangan || '-'">
                  {{ item.sekolah_tujuan || item.keterangan || "-" }}
                </p>
                <p v-if="item.tanggal_mutasi" class="theme-text-muted text-[11px]">
                  Tgl: {{ formatDateDisplay(item.tanggal_mutasi) }}
                </p>
              </div>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Detail Mutasi"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit Data Mutasi"
                  @click="openEditModal(item)"
                >
                  <template #icon><Pencil class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Kembalikan ke Siswa Aktif"
                  @click="handleKembalikanSiswa(item)"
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
            <Loader2 class="w-8 h-8 text-orange-500 animate-spin" />
            <span class="text-sm theme-text-secondary">Memuat data mutasi...</span>
          </div>

          <div
            v-else-if="sortedData.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <LogOut class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              Tidak ada data mutasi ditemukan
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
                    <div class="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/20">
                      <LogOut class="w-6 h-6" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ toTitleCase(item.nama) }}
                      </h3>
                      <p class="text-xs theme-text-secondary truncate mt-0.5">
                        Kelas {{ item.kelas || '-' }}
                      </p>
                    </div>
                  </div>

                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0"
                    :class="getJenisMutasiBadgeClass(item.jenis_mutasi)"
                  >
                    {{ item.jenis_mutasi || "Mutasi" }}
                  </span>
                </div>

                <div class="space-y-1.5 text-xs border-t theme-border pt-3">
                  <div class="flex justify-between items-center">
                    <span class="theme-text-muted">NISN</span>
                    <span class="font-mono theme-text font-medium">{{ item.nisn || "-" }}</span>
                  </div>
                  <div v-if="item.sekolah_tujuan" class="flex justify-between items-center">
                    <span class="theme-text-muted">Tujuan</span>
                    <span class="font-medium theme-text truncate max-w-[160px]">
                      {{ item.sekolah_tujuan }}
                    </span>
                  </div>
                  <div v-if="item.tanggal_mutasi" class="flex justify-between items-center">
                    <span class="theme-text-muted">Tanggal Mutasi</span>
                    <span class="theme-text-secondary">{{ formatDateDisplay(item.tanggal_mutasi) }}</span>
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
                  <template #icon><Eye class="w-3.5 h-3.5 text-orange-500" /></template>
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
                  title="Kembalikan ke Siswa Aktif"
                  @click="handleKembalikanSiswa(item)"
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
        :title="modalMode === 'create' ? 'Tambah Data Mutasi' : 'Edit Data Mutasi'"
        :fields="mutasiFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />

      <!-- Upload Excel Modal -->
      <UploadExcelModal
        :show="showUploadModal"
        :dataSiswa="dataMutasi"
        targetTable="mutasi_siswa"
        @close="showUploadModal = false"
        @success="refreshData('mutasi_siswa')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import {
  LogOut,
  Plus,
  FileSpreadsheet,
  Eye,
  Pencil,
  RotateCcw,
  Loader2,
} from "lucide-vue-next";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import Search from "~/components/ui/Search.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import Pagination from "~/components/ui/Pagination.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import UploadExcelModal from "~/components/siswa/UploadExcelModal.vue";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import {
  useTableData,
  clearTableSessionCache,
} from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { fetchFromApi, putToApi } from "~/utils/api";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import * as XLSX from "xlsx";

const router = useRouter();
const { currentAcademicYear } = useAcademicYear();

const {
  cardData: dataMutasi,
  isLoading,
  loadData,
  refreshData,
} = useTableData();

const { isAdmin, isSaving, createItem, updateItem } = useCrud(
  "mutasi_siswa",
  () => refreshData("mutasi_siswa"),
);
const { Notify, Confirm } = useNotiflix();

// Modal states
const showModal = ref(false);
const showUploadModal = ref(false);
const modalMode = ref("create");
const editingItem = ref<Record<string, any>>({});

// Pagination state
const currentPage = ref(1);
const ITEMS_PER_PAGE = 12;

// Table columns for desktop UiBaseTable
const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "50px" },
  { key: "nama", label: "Nama Siswa" },
  { key: "nisn", label: "NISN / NIS Lokal" },
  { key: "kelas", label: "Kelas", align: "center", width: "90px" },
  { key: "jenis_mutasi", label: "Jenis Mutasi", align: "center", width: "150px" },
  { key: "keterangan_tujuan", label: "Sekolah Tujuan & Tanggal" },
  { key: "actions", label: "Aksi", align: "center", width: "130px" },
];

const mutasiFields = [
  { key: "nama", label: "Nama Lengkap", required: true },
  { key: "nisn", label: "NISN" },
  { key: "nis_lokal", label: "NIS Lokal" },
  { key: "nik", label: "NIK" },
  { key: "no_kk", label: "Nomor KK" },
  { key: "tempat_lahir", label: "Tempat Lahir" },
  { key: "tanggal_lahir", label: "Tanggal Lahir", type: "date" },
  { key: "kelas", label: "Tingkat Kelas" },
  { key: "tahun_ajaran", label: "Tahun Ajaran Mutasi" },
  {
    key: "jenis_kelamin",
    label: "Jenis Kelamin",
    type: "select",
    options: ["Laki-laki", "Perempuan"],
  },
  { key: "alamat", label: "Alamat", type: "textarea" },
  { key: "no_hp", label: "No Telepon / WhatsApp" },
  { key: "no_kip", label: "Nomor KIP/PIP" },
  { key: "nama_ayah_kandung", label: "Nama Ayah Kandung" },
  { key: "nama_ibu_kandung", label: "Nama Ibu Kandung" },
  { key: "nama_wali", label: "Nama Wali" },
  {
    key: "jenis_mutasi",
    label: "Jenis Mutasi",
    type: "select",
    options: ["Pindah Keluar", "Dikeluarkan", "Mengundurkan Diri", "Meninggal Dunia"],
  },
  { key: "sekolah_tujuan", label: "Sekolah Tujuan" },
  { key: "tanggal_mutasi", label: "Tanggal Mutasi", type: "date" },
  { key: "keterangan", label: "Keterangan", type: "textarea" },
];

const openCreateModal = () => {
  modalMode.value = "create";
  editingItem.value = {
    tahun_ajaran: currentAcademicYear.value || "",
    jenis_mutasi: "Pindah Keluar",
    jenis_kelamin: "Laki-laki",
  };
  showModal.value = true;
};

const openEditModal = (item: any) => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    nama: item.nama || "",
    nisn: item.nisn || "",
    nis_lokal: item.nis_lokal || item["nis lokal"] || "",
    nik: item.nik || "",
    no_kk: item.no_kk || "",
    tempat_lahir: item.tempat_lahir || "",
    tanggal_lahir: item.tanggal_lahir || "",
    kelas: item.kelas || "",
    tahun_ajaran: item.tahun_ajaran || "",
    jenis_kelamin: item.jenis_kelamin || "Laki-laki",
    alamat: item.alamat || "",
    no_hp: item.no_hp || "",
    no_kip: item.no_kip || "",
    nama_ayah_kandung: item.nama_ayah_kandung || "",
    nama_ibu_kandung: item.nama_ibu_kandung || "",
    nama_wali: item.nama_wali || "",
    jenis_mutasi: item.jenis_mutasi || "Pindah Keluar",
    sekolah_tujuan: item.sekolah_tujuan || "",
    tanggal_mutasi: item.tanggal_mutasi || "",
    keterangan: item.keterangan || "",
  };
  showModal.value = true;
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

const navigateToDetail = (item: any) => {
  const targetId = item.nis_lokal || item["nis lokal"] || item.id || item._id || item.nisn;
  if (targetId) {
    router.push(`/akademik/mutasi/detail/${targetId}`);
  }
};

const handleKembalikanSiswa = (item: any) => {
  const id = item.id || item._id;

  Confirm?.show(
    "Kembalikan Siswa Aktif",
    `Apakah Anda yakin ingin mengembalikan ${toTitleCase(item.nama)} ke daftar siswa aktif? Data akan dipindahkan kembali ke daftar siswa aktif.`,
    "Ya, Kembalikan",
    "Batal",
    async () => {
      try {
        let targetClassId = item.kelas || "";
        try {
          const classes = await fetchFromApi("data_kelas");
          if (Array.isArray(classes)) {
            const matchClass = classes.find(
              (c: any) =>
                String(c.tingkat).toUpperCase() === String(item.kelas || "").toUpperCase() ||
                String(c.id_kelas).toUpperCase() === String(item.kelas || "").toUpperCase(),
            );
            if (matchClass && matchClass.id_kelas) {
              targetClassId = matchClass.id_kelas;
            }
          }
        } catch (e) {
          console.warn("Gagal memuat data_kelas untuk pemetaan tingkat:", e);
        }

        await putToApi("data_siswa", id, {
          status: "aktif",
          kelas: targetClassId,
        });

        Notify?.success?.(`${toTitleCase(item.nama)} berhasil dikembalikan ke daftar siswa aktif.`);
        clearTableSessionCache("data_siswa");
        clearTableSessionCache("mutasi_siswa");
        await refreshData("mutasi_siswa");
      } catch (err) {
        console.error("Gagal mengembalikan siswa:", err);
        Notify?.failure?.("Gagal mengembalikan siswa ke daftar aktif.");
      }
    },
  );
};

const selectedJenis = ref("Semua Jenis");
const selectedKelas = ref("Semua Kelas");
const searchQuery = ref("");
const isExporting = ref(false);

const toTitleCase = (str: any) => {
  if (!str) return "";
  return String(str).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

const getJenisMutasiBadgeClass = (jenis?: string) => {
  const j = (jenis || "").toLowerCase();
  if (j.includes("pindah")) {
    return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25";
  } else if (j.includes("keluar") || j.includes("mengundurkan")) {
    return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25";
  } else if (j.includes("meninggal")) {
    return "bg-zinc-500/10 text-zinc-700 dark:text-zinc-400 border border-zinc-500/25";
  }
  return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-500/25";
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

const formatDateDisplay = (dateStr: any) => {
  if (!dateStr) return "-";
  const date = parseIndonesianDate(dateStr);
  if (!date) return dateStr;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

// Dynamic filter options
const jenisOptions = computed(() => {
  if (!Array.isArray(dataMutasi.value)) return [];
  const all = dataMutasi.value.map((k: any) => k.jenis_mutasi).filter((j: any) => j && j.trim() !== "");
  return [...new Set(all)].sort();
});

const kelasOptions = computed(() => {
  if (!Array.isArray(dataMutasi.value)) return [];
  const all = dataMutasi.value.map((k: any) => k.kelas).filter((k: any) => k && k.trim() !== "");
  return [...new Set(all)].sort();
});

const jenisFilterOptions = computed(() => [
  { label: "Semua Jenis Mutasi", value: "Semua Jenis" },
  ...jenisOptions.value.map((j: any) => ({ label: j, value: j })),
]);

const kelasFilterOptions = computed(() => [
  { label: "Semua Kelas", value: "Semua Kelas" },
  ...kelasOptions.value.map((k: any) => ({ label: k, value: k })),
]);

// Filtering
const filteredData = computed(() => {
  if (!Array.isArray(dataMutasi.value)) return [];
  return dataMutasi.value.filter((item: any) => {
    const matchJenis = selectedJenis.value === "Semua Jenis" || item.jenis_mutasi === selectedJenis.value;
    const matchKelas = selectedKelas.value === "Semua Kelas" || item.kelas === selectedKelas.value;
    const term = searchQuery.value.toLowerCase().trim();
    if (!term) return matchJenis && matchKelas;

    const nameMatch = (item.nama || "").toLowerCase().includes(term);
    const nisnMatch = String(item.nisn || "").toLowerCase().includes(term);
    const nisLokalMatch = String(item.nis_lokal || item["nis lokal"] || "").toLowerCase().includes(term);
    const kelasMatch = (item.kelas || "").toLowerCase().includes(term);
    const tujuanMatch = (item.sekolah_tujuan || "").toLowerCase().includes(term);
    const ketMatch = (item.keterangan || "").toLowerCase().includes(term);

    return matchJenis && matchKelas && (nameMatch || nisnMatch || nisLokalMatch || kelasMatch || tujuanMatch || ketMatch);
  });
});

const sortedData = computed(() =>
  [...filteredData.value].sort((a: any, b: any) =>
    (b.tanggal_mutasi || "").localeCompare(a.tanggal_mutasi || ""),
  ),
);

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

watch([searchQuery, selectedJenis, selectedKelas], () => {
  currentPage.value = 1;
});

const stats = computed(() => {
  const list = Array.isArray(dataMutasi.value) ? dataMutasi.value : [];
  const total = list.length;
  const pindah = list.filter((i: any) => (i.jenis_mutasi || "").toLowerCase().includes("pindah")).length;

  const jenisCounts: Record<string, number> = {};
  list.forEach((i: any) => {
    if (i.jenis_mutasi) {
      jenisCounts[i.jenis_mutasi] = (jenisCounts[i.jenis_mutasi] || 0) + 1;
    }
  });
  let topJenis = "-";
  let topCount = 0;
  for (const [j, count] of Object.entries(jenisCounts)) {
    if (count > topCount) { topJenis = j; topCount = count; }
  }

  return { total, pindah, topJenis };
});

const handleSearch = (query: string) => {
  searchQuery.value = query;
};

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
      "NIS Lokal": item.nis_lokal || item["nis lokal"] || "",
      NIK: item.nik || "",
      "Tingkat Kelas": item.kelas || "",
      "Tahun Ajaran Mutasi": item.tahun_ajaran || "",
      "Jenis Kelamin": item.jenis_kelamin || "",
      "Jenis Mutasi": item.jenis_mutasi || "",
      "Tanggal Mutasi": item.tanggal_mutasi || "",
      "Sekolah Tujuan": item.sekolah_tujuan || "",
      Keterangan: item.keterangan || "",
      Alamat: item.alamat || "",
      "No Telepon": item.no_hp || "",
      "Nama Ayah Kandung": item.nama_ayah_kandung || "",
      "Nama Ibu Kandung": item.nama_ibu_kandung || "",
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);
    ws["!cols"] = [
      { wch: 5 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 20 },
      { wch: 15 }, { wch: 15 }, { wch: 18 }, { wch: 15 }, { wch: 20 },
      { wch: 25 }, { wch: 30 }, { wch: 15 }, { wch: 20 }, { wch: 20 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, "Data Mutasi Siswa");

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const filename = `Data_Mutasi_Siswa_${dateStr}.xlsx`;
    XLSX.writeFile(wb, filename);
    Notify?.success?.(`Data mutasi berhasil diekspor ke file: ${filename}`);
  } catch (err) {
    console.error(err);
    Notify?.failure?.("Terjadi kesalahan saat mengekspor data.");
  } finally {
    isExporting.value = false;
  }
};

onMounted(() => {
  loadData("mutasi_siswa");
});
</script>
