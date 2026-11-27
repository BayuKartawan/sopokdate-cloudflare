<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Top Section: Title & Actions -->
      <div class="flex flex-col gap-4 sm:gap-6 mb-6">
        <UiPageHeader
          title="Data Siswa"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Akademik' },
            { label: 'Data Siswa' },
          ]"
        >
          <template #actions>
            <BaseButton v-if="isAdmin" text="Tambah" title="Tambah data siswa baru" @click="openCreateModal">
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton v-if="isAdmin" text="Upload" title="Upload data siswa dari file Excel" @click="showUploadModal = true">
              <template #icon><FileSpreadsheet class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton
              :text="isExporting ? 'Ekspor...' : 'Ekspor'"
              title="Ekspor data siswa ke file Excel"
              :loading="isExporting"
              :disabled="isExporting || sortedData.length === 0"
              @click="exportToExcel"
            >
              <template #icon><FileSpreadsheet class="w-4 h-4 shrink-0" /></template>
            </BaseButton>

            <PrintButton :options="printOptions" v-model="printFormat" :documentTitle="printDocumentTitle">
              <div class="w-full print:p-0 print:pt-0 p-4 sm:p-8 pt-0 sm:pt-0 mx-auto bg-white text-black">
                <KopSurat class="mb-4" />
                <div class="text-center mb-6">
                  <h1 class="font-bold uppercase text-lg">
                    {{ printFormat === 'sensitif' ? 'Daftar Data Sensitif Siswa' : 'Daftar Data Siswa' }}
                  </h1>
                  <p class="text-sm">Kelas/Rombel: {{ selectedClass }}</p>
                </div>

                <!-- Tabel Data Umum -->
                <table v-if="printFormat === 'umum'" class="w-full table-auto border border-gray-800 mb-4 text-xs">
                  <thead class="bg-gray-100">
                    <tr>
                      <th class="border border-gray-800 px-2 py-1.5 w-8 whitespace-nowrap">No</th>
                      <th class="border border-gray-800 px-2 py-1.5 text-left">Nama</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">NISN</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">NIS Lokal</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">L/P</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">Kelas / Rombel</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!sortedData || sortedData.length === 0">
                      <td colspan="6" class="border border-gray-800 px-2 py-4 text-center text-gray-500">
                        {{ isLoading ? "Memuat data..." : "Tidak ada data siswa tersedia" }}
                      </td>
                    </tr>
                    <tr v-else v-for="(siswa, index) in sortedData" :key="siswa.nisn || index">
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ index + 1 }}</td>
                      <td class="border border-gray-800 px-2 py-1 font-semibold text-left">{{ toTitleCase(siswa.nama) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ siswa.nisn || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ siswa.nis_lokal || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ getJenisKelaminAbbr(siswa.jenis_kelamin) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ getClassName(siswa.kelas) }}</td>
                    </tr>
                  </tbody>
                </table>

                <!-- Tabel Data Sensitif -->
                <table v-else-if="printFormat === 'sensitif'" class="w-full table-auto border border-gray-800 mb-4 text-xs">
                  <thead class="bg-gray-100">
                    <tr>
                      <th class="border border-gray-800 px-2 py-1.5 w-8 whitespace-nowrap">No</th>
                      <th class="border border-gray-800 px-2 py-1.5 text-left">Nama Siswa</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">L/P</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">NISN</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">NIK</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">Tempat Lahir</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">Tgl Lahir</th>
                      <th class="border border-gray-800 px-2 py-1.5 whitespace-nowrap">Umur</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!sortedData || sortedData.length === 0">
                      <td colspan="8" class="border border-gray-800 px-2 py-4 text-center text-gray-500">
                        {{ isLoading ? "Memuat data..." : "Tidak ada data siswa tersedia" }}
                      </td>
                    </tr>
                    <tr v-else v-for="(siswa, index) in sortedData" :key="siswa.nisn || index">
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ index + 1 }}</td>
                      <td class="border border-gray-800 px-2 py-1 font-semibold text-left">{{ toTitleCase(siswa.nama) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ getJenisKelaminAbbr(siswa.jenis_kelamin) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ siswa.nisn || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ siswa.nik || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-left whitespace-nowrap">{{ toTitleCase(siswa.tempat_lahir) || "-" }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-center whitespace-nowrap">{{ formatDateDisplay(siswa.tanggal_lahir || siswa['tanggal lahir']) }}</td>
                      <td class="border border-gray-800 px-2 py-1 text-left whitespace-nowrap">{{ calculateAge(siswa.tanggal_lahir || siswa['tanggal lahir']) }}</td>
                    </tr>
                  </tbody>
                </table>

                <div class="flex justify-between items-end mt-8 text-xs">
                  <div>
                    <p class="italic">Dicetak dari SopokDate pada pukul {{ currentTime }} WITA, tanggal {{ currentDate }}</p>
                  </div>
                  <div class="text-center w-48 flex flex-col items-center">
                    <p class="mb-1">Kepala Madrasah</p>
                    <div class="my-1 bg-white inline-block">
                      <QrcodeVue :value="printQrValue" :size="75" render-as="svg" />
                    </div>
                    <p class="font-bold underline mt-1">{{ kepalaMadrasahName }}</p>
                    <p>NUPTK: {{ kepalaMadrasahNIP }}</p>
                  </div>
                </div>
              </div>
            </PrintButton>
          </template>
        </UiPageHeader>


        <!-- Filter and Search Row -->
        <div class="flex flex-col md:flex-row gap-4 items-center w-full">
          <!-- Search Input -->
          <div class="w-full md:flex-1">
            <Search
              v-model="searchQuery"
              @searchUpdated="handleSearch"
              placeholder="Cari nama, NISN, atau NIS lokal..."
            />
          </div>

          <!-- Class Dropdown Filter -->
          <div class="w-full md:w-64">
            <SearchableSelect
              v-model="selectedClass"
              :options="classOptionsWithAll"
              placeholder="Pilih Kelas..."
              searchPlaceholder="Cari kelas..."
            />
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="mt-5">
        <!-- Desktop: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="visibleData"
            :loading="isLoading"
            :empty-text="searchQuery ? 'Tidak ada data siswa yang cocok dengan pencarian' : 'Belum ada data siswa'"
            :empty-subtext="searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : 'Klik tombol Tambah untuk membuat data siswa baru'"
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
                    :title="toTitleCase(item.nama)"
                  >
                    {{ toTitleCase(item.nama) }}
                  </button>
                  <span v-if="item.nis_lokal || item['nis lokal']" class="text-xs theme-text-muted font-mono block">
                    NIS Lokal: {{ item.nis_lokal || item['nis lokal'] }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Cell NISN / NIK -->
            <template #cell-nisn="{ item }">
              <div class="space-y-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NISN:</span>
                  <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-emerald-700 dark:text-emerald-400 border theme-border">
                    {{ item.nisn || "-" }}
                  </code>
                </div>
                <div v-if="item.nik" class="flex items-center gap-1.5">
                  <span class="text-[10px] theme-text-muted uppercase font-medium">NIK:</span>
                  <span class="text-xs font-mono theme-text-secondary">{{ item.nik }}</span>
                </div>
              </div>
            </template>

            <!-- Cell Kelas -->
            <template #cell-kelas="{ item }">
              <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                {{ getClassName(item.kelas) }}
              </span>
            </template>

            <!-- Cell Jenis Kelamin -->
            <template #cell-jk="{ item }">
              <span
                class="inline-block px-2 py-0.5 rounded text-xs font-semibold"
                :class="
                  getJenisKelaminAbbr(item.jenis_kelamin) === 'L'
                    ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
                    : getJenisKelaminAbbr(item.jenis_kelamin) === 'P'
                      ? 'text-pink-600 dark:text-pink-400 bg-pink-500/10'
                      : 'theme-text-muted bg-slate-500/10'
                "
                :title="item.jenis_kelamin || '-'"
              >
                {{ getJenisKelaminAbbr(item.jenis_kelamin) }}
              </span>
            </template>

            <!-- Cell Tempat Tanggal Lahir -->
            <template #cell-ttl="{ item }">
              <div class="text-xs">
                <span class="theme-text block">{{ toTitleCase(item.tempat_lahir) || "-" }}</span>
                <span class="theme-text-muted block text-[11px]">{{ formatDateDisplay(item.tanggal_lahir || item['tanggal lahir']) }}</span>
              </div>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Detail Siswa"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit Data Siswa"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Hapus Data Siswa"
                  @click="handleDelete(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" /></template>
                </BaseButton>
              </div>
            </template>
          </UiBaseTable>
        </div>

        <!-- Mobile: Cards Grid -->
        <div class="md:hidden">
          <div v-if="isLoading" class="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
            <span class="text-sm theme-text-secondary">Memuat data siswa...</span>
          </div>

          <div
            v-else-if="sortedData.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <GraduationCap class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              {{ searchQuery ? "Tidak ada data siswa yang cocok dengan pencarian" : "Belum ada data siswa" }}
            </h3>
            <p class="theme-text-muted text-xs max-w-sm mx-auto">
              {{ searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : "Coba ubah kata kunci pencarian atau filter kelas" }}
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
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                      <UserCircle class="w-6 h-6" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ toTitleCase(item.nama) }}
                      </h3>
                      <p class="text-xs theme-text-secondary truncate mt-0.5">
                        {{ getClassName(item.kelas) }}
                      </p>
                    </div>
                  </div>

                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0"
                    :class="getJenisKelaminAbbr(item.jenis_kelamin) === 'L' ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10' : 'text-pink-600 dark:text-pink-400 bg-pink-500/10'"
                  >
                    {{ getJenisKelaminAbbr(item.jenis_kelamin) }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border theme-border mb-3 text-xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">NISN:</span>
                    <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-mono text-xs border theme-border">
                      {{ item.nisn || "-" }}
                    </code>
                  </div>
                  <div v-if="item.nis_lokal || item['nis lokal']" class="flex items-center justify-between">
                    <span class="theme-text-muted">NIS Lokal:</span>
                    <span class="font-mono text-xs theme-text">{{ item.nis_lokal || item['nis lokal'] }}</span>
                  </div>
                  <div v-if="item.tempat_lahir || item['tempat lahir']" class="flex items-center justify-between">
                    <span class="theme-text-muted">TTL:</span>
                    <span class="text-xs theme-text truncate max-w-[150px]">
                      {{ toTitleCase(item.tempat_lahir || item['tempat lahir']) }}, {{ formatDateDisplay(item.tanggal_lahir || item['tanggal lahir']) }}
                    </span>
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
                  title="Edit Data Siswa"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  variant="ghost"
                  size="sm"
                  title="Hapus Data Siswa"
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
      <CrudModal :show="showModal" :mode="modalMode" :title="modalMode === 'create' ? 'Tambah Data Siswa' : 'Edit Data Siswa'
        " :fields="siswaFields" :initialData="editingItem" :isSaving="isSaving" @submit="handleFormSubmit"
        @close="showModal = false" />

      <!-- Upload Excel Modal -->
      <UploadExcelModal :show="showUploadModal" :dataSiswa="dataSiswa" :dataKelas="dataKelas"
        @close="showUploadModal = false" @success="fetchSiswaByClass(selectedClass, true)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import {
  Plus,
  FileSpreadsheet,
  Eye,
  Pencil as PencilIcon,
  Trash2,
  UserCircle,
  GraduationCap,
  Loader2,
} from "lucide-vue-next";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import Search from "~/components/ui/Search.vue";
import UploadExcelModal from "~/components/siswa/UploadExcelModal.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import Pagination from "~/components/ui/Pagination.vue";
import QrcodeVue from "qrcode.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { fetchFromApi } from "~/utils/api";
import * as XLSX from "xlsx";

const { Notify, Confirm } = useNotiflix();

const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "w-14" },
  { key: "nama", label: "Nama Siswa", nowrap: true },
  { key: "nisn", label: "NISN / NIK", nowrap: true },
  { key: "kelas", label: "Kelas / Rombel", align: "center", nowrap: true },
  { key: "jk", label: "L/P", align: "center", width: "w-16" },
  { key: "ttl", label: "Tempat, Tanggal Lahir", nowrap: true },
  { key: "actions", label: "Aksi", align: "center", width: "w-36" },
];

const router = useRouter();
const {
  cardData: dataSiswa,
  isLoading,
  loadData,
  refreshData,
} = useTableData();
const { cardData: dataKelas, loadData: loadDataKelas } = useTableData();

const fetchSiswaByClass = async (targetClass, force = false) => {
  if (!targetClass || targetClass === "Semua Kelas") {
    await loadData("data_siswa", force);
  } else {
    // Cari objek kelas di dataKelas untuk mendapatkan id_kelas atau nama_kelas pencocokan presisi
    const classObj = Array.isArray(dataKelas.value)
      ? dataKelas.value.find(
          (k) =>
            (k.nama_kelas || "").toLowerCase() === targetClass.toLowerCase() ||
            (k.id_kelas || "").toLowerCase() === targetClass.toLowerCase() ||
            (k.tingkat || "").toLowerCase() === targetClass.toLowerCase()
        )
      : null;

    const valToFilter = classObj ? (classObj.id_kelas || classObj.nama_kelas || targetClass) : targetClass;

    await loadData("data_siswa", force, {
      filter_col: "kelas",
      filter_val: valToFilter,
    });
  }
};

const { isAdmin, isSaving, createItem, updateItem, deleteItem } = useCrud(
  "data_siswa",
  () => fetchSiswaByClass(selectedClass.value, true),
);

// CRUD Modal state
const showModal = ref(false);
const modalMode = ref("create");
const showUploadModal = ref(false);
const editingItem = ref({});

// Field configuration for Siswa CRUD form
const siswaFields = [
  { key: "nama", label: "Nama", required: true },
  { key: "nisn", label: "NISN" },
  { key: "nis_lokal", label: "NIS Lokal" },
  { key: "nik", label: "NIK" },
  { key: "no_kk", label: "No KK" },
  { key: "tempat_lahir", label: "Tempat Lahir" },
  { key: "tanggal_lahir", label: "Tanggal Lahir", type: "date" },
  { key: "kelas", label: "Kelas" },
  {
    key: "jenis_kelamin",
    label: "Jenis Kelamin",
    type: "select",
    options: ["Laki-Laki", "Perempuan"],
  },
  { key: "alamat", label: "Alamat", type: "textarea" },
  { key: "no_hp", label: "No HP" },
  { key: "no_kip", label: "No KIP" },
  { key: "nama_ayah_kandung", label: "Nama Ayah Kandung" },
  { key: "nama_ibu_kandung", label: "Nama Ibu Kandung" },
  { key: "nama_wali", label: "Nama Wali" },
  { key: "nik_wali", label: "NIK Wali" },
];

const openCreateModal = () => {
  modalMode.value = "create";
  editingItem.value = {};
  showModal.value = true;
};

const openEditModal = (item) => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    nama: item.nama || "",
    nisn: item.nisn || "",
    nis_lokal: item.nis_lokal || "",
    nik: item.nik || "",
    no_kk: item.no_kk || "",
    tempat_lahir: item.tempat_lahir || "",
    tanggal_lahir: item.tanggal_lahir || "",
    kelas: item.kelas || "",
    jenis_kelamin: item.jenis_kelamin || "",
    alamat: item.alamat || "",
    no_hp: item.no_hp || "",
    no_kip: item.no_kip || "",
    nama_ayah_kandung: item.nama_ayah_kandung || "",
    nama_ibu_kandung: item.nama_ibu_kandung || "",
    nama_wali: item.nama_wali || "",
    nik_wali: item.nik_wali || item["nik wali"] || "",
  };
  showModal.value = true;
};

const handleFormSubmit = async (formData) => {
  const inputNis = String(formData.nis_lokal || "").trim();
  if (inputNis && Array.isArray(dataSiswa.value)) {
    const existing = dataSiswa.value.find((item) => {
      const itemNis = String(item.nis_lokal || item["nis lokal"] || "").trim();
      if (!itemNis) return false;
      if (itemNis !== inputNis) return false;
      if (modalMode.value === "edit") {
        const editingId = String(editingItem.value._id || editingItem.value.id || "");
        const itemId = String(item.id || item._id || "");
        if (editingId && itemId && editingId === itemId) return false;
      }
      return true;
    });

    if (existing) {
      Notify?.failure?.(
        `NIS Lokal '${inputNis}' sudah terdaftar atas nama '${existing.nama}'. Harap gunakan NIS Lokal yang lain.`,
      );
      return;
    }
  }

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

const handleDelete = (item: any): void => {
  const id = item.id || item._id;
  if (!id) return;
  const name = toTitleCase(item.nama);
  Confirm.show(
    "Hapus Data Siswa",
    `Apakah Anda yakin ingin menghapus data siswa "${name}"? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      await deleteItem(id, name);
      Notify.success(`Data siswa "${name}" berhasil dihapus`);
    },
    () => {},
  );
};

// Map kelas ID to its details
const kelasMap = computed(() => {
  const map = {};
  if (Array.isArray(dataKelas.value)) {
    dataKelas.value.forEach((k) => {
      if (k.id_kelas) {
        map[k.id_kelas] = k;
      }
    });
  }
  return map;
});

const getClassName = (classId) => {
  if (!classId) return "-";
  const classInfo = kelasMap.value[classId];
  return classInfo ? classInfo.nama_kelas : classId;
};

const kepalaMadrasah = ref(null);
const selectedClass = ref("Semua Kelas");
const searchQuery = ref("");
const currentPage = ref(1);
const ITEMS_PER_PAGE = 12;
const isExporting = ref(false);

// State for Print format & options
const printFormat = ref("umum");
const printOptions = [
  { label: "Cetak Data Umum", value: "umum", description: "Nama, NISN, NIS Lokal, L/P, Kelas" },
  { label: "Cetak Data Sensitif", value: "sensitif", description: "Nama, L/P, NISN, NIK, Tempat & Tgl Lahir, Umur" },
];

const printQrValue = computed(() => {
  const docType = printFormat.value === "sensitif" ? "Daftar Data Sensitif Siswa" : "Daftar Data Siswa";
  const total = sortedData.value ? sortedData.value.length : 0;
  return `Dokumen: ${docType}\nKelas/Rombel: ${selectedClass.value}\nJumlah Siswa: ${total}\nKepala Madrasah: ${kepalaMadrasahName.value}\nNIP/NUPTK: ${kepalaMadrasahNIP.value}\nTanggal Cetak: ${currentDate.value} ${currentTime.value} WITA`;
});

const printDocumentTitle = computed(() => {
  const type = printFormat.value === "sensitif" ? "Data_Sensitif_Siswa" : "Data_Siswa";
  const classClean = (selectedClass.value || "Semua_Kelas").replace(/[^a-zA-Z0-9]/g, "_");
  const dateClean = (currentDate.value || "").replace(/\//g, "-");
  return `${type}_${classClean}_${dateClean}`;
});

// State for Print timestamp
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

const toTitleCase = (str) => {
  if (!str) return "";
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

const getJenisKelaminAbbr = (jk) => {
  if (!jk) return "-";
  const upper = jk.toUpperCase();
  if (upper.startsWith("L")) return "L";
  if (upper.startsWith("P")) return "P";
  return jk;
};

const parseIndonesianDate = (dateStr) => {
  if (!dateStr) return null;
  let s = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return new Date(s);
  }
  const monthsMap = {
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

const calculateAge = (birthDateString) => {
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

const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "-";
  const d = parseIndonesianDate(dateStr);
  if (!d) return String(dateStr);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

// Generate options for filtering classes dynamically using Nama Kelas
const classOptions = computed(() => {
  if (!Array.isArray(dataKelas.value)) return [];
  return dataKelas.value
    .map((k) => k.nama_kelas)
    .filter((name) => name && String(name).trim() !== "")
    .sort();
});

// Options dengan "Semua Kelas" di awal untuk SearchableSelect
const classOptionsWithAll = computed(() => {
  return ["Semua Kelas", ...classOptions.value];
});

// Dynamic Kepala Madrasah from GTK data (local storage cache lookup or highly optimized filtered fetch)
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

    // Fetch only the Kepala Madrasah row (highly optimized!)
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

// Filtering logic: Backend menyaring berdasarkan kelas (SQL Worker D1), Frontend menyaring berdasarkan searchQuery input
const filteredData = computed(() => {
  if (!Array.isArray(dataSiswa.value)) return [];

  const term = searchQuery.value.toLowerCase().trim();
  if (!term) return dataSiswa.value;

  return dataSiswa.value.filter((item) => {
    const nameMatch = (item.nama || "").toLowerCase().includes(term);
    const nisnMatch = String(item.nisn || "")
      .toLowerCase()
      .includes(term);
    const nisLokalMatch = String(item.nis_lokal || "")
      .toLowerCase()
      .includes(term);

    return nameMatch || nisnMatch || nisLokalMatch;
  });
});

// Sorting alphabetically
const sortedData = computed(() => {
  return [...filteredData.value].sort((a, b) =>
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

const handlePageChange = (page) => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Fetch data siswa filtered per kelas saat dropdown kelas berubah
watch(selectedClass, (newClass) => {
  currentPage.value = 1;
  fetchSiswaByClass(newClass);
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

const handleSearch = (query) => {
  searchQuery.value = query;
};

const navigateToDetail = (item: any): void => {
  const idParam =
    item?.nis_lokal && item.nis_lokal !== "-" && String(item.nis_lokal).trim() !== ""
      ? item.nis_lokal
      : item?.["nis lokal"] && item["nis lokal"] !== "-" && String(item["nis lokal"]).trim() !== ""
        ? item["nis lokal"]
        : item?.nisn && item.nisn !== "-" && String(item.nisn).trim() !== ""
          ? item.nisn
          : item?.id || item?._id;
  if (idParam) {
    router.push(`/akademik/siswa/detail/${idParam}`);
  }
};

// Export to Excel function using xlsx
const exportToExcel = async (): Promise<void> => {
  if (sortedData.value.length === 0) {
    Notify.warning("Tidak ada data untuk diekspor");
    return;
  }

  try {
    isExporting.value = true;

    // Mapping fields to user friendly headers
    const exportData = sortedData.value.map((item, index) => ({
      No: index + 1,
      Nama: item.nama || "",
      NISN: item.nisn || "",
      "NIS Lokal": item.nis_lokal || "",
      NIK: item.nik || "",
      "No KK": item.no_kk || "",
      "Tempat Lahir": item.tempat_lahir || "",
      "Tanggal Lahir": item.tanggal_lahir || "",
      "Tingkat - Rombel": getClassName(item.kelas),
      Umur: calculateAge(item.tanggal_lahir || item["tanggal lahir"]),
      "Jenis Kelamin": item.jenis_kelamin || "",
      Alamat: item.alamat || "",
      "No Telepon": item.no_hp || "",
      "No KIP": item.no_kip || "",
      "Nama Ayah Kandung": item.nama_ayah_kandung || "",
      "Nama Ibu Kandung": item.nama_ibu_kandung || "",
      "Nama Wali": item.nama_wali || "",
      "NIK Wali": item.nik_wali || item["nik wali"] || "",
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Set Column Widths
    const colWidths = [
      { wch: 5 }, // No
      { wch: 25 }, // Nama
      { wch: 15 }, // NISN
      { wch: 15 }, // NIS Lokal
      { wch: 20 }, // NIK
      { wch: 20 }, // No KK
      { wch: 15 }, // Tempat Lahir
      { wch: 15 }, // Tanggal Lahir
      { wch: 18 }, // Tingkat - Rombel
      { wch: 8 }, // Umur
      { wch: 15 }, // Jenis Kelamin
      { wch: 30 }, // Alamat
      { wch: 15 }, // No Telepon
      { wch: 15 }, // No KIP
      { wch: 20 }, // Nama Ayah Kandung
      { wch: 20 }, // Nama Ibu Kandung
      { wch: 20 }, // Nama Wali
      { wch: 20 }, // NIK Wali
    ];
    ws["!cols"] = colWidths;

    // Apply header style (emerald-600 background color)
    const headerRange = [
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
    ];
    headerRange.forEach((cell) => {
      if (ws[cell]) {
        ws[cell].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "059669" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    });

    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const filename = `Data_Siswa_${selectedClass.value.replace(/[^a-zA-Z0-9]/g, "_")}_${dateStr}.xlsx`;

    XLSX.writeFile(wb, filename);

    Notify.success(`Data berhasil diekspor ke file: ${filename}`);
  } catch (err) {
    console.error(err);
    Notify.failure("Terjadi kesalahan saat mengekspor data");
  } finally {
    isExporting.value = false;
  }
};

let timeInterval = null;

onMounted(async () => {
  await loadDataKelas("data_kelas");
  // Defaultkan pilihan kelas ke kelas pertama (misal "Kelas 1" / "1") agar tidak me-load seluruh siswa
  if (classOptions.value.length > 0 && selectedClass.value === "Semua Kelas") {
    selectedClass.value = classOptions.value[0];
  } else {
    await fetchSiswaByClass(selectedClass.value);
  }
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
