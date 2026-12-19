<template>
  <div class="space-y-4">
    <!-- Action Bar -->
    <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
      <div class="w-full sm:w-80">
        <Search
          v-model="searchQuery"
          placeholder="Cari nama, kelas, atau nomor surat..."
          @searchUpdated="handleSearch"
        />
      </div>
      <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
        <BaseButton
          text="Segarkan Data"
          variant="secondary"
          size="sm"
          title="Muat ulang data rekap sertifikat"
          :loading="isLoading"
          @click="refreshDataList"
        >
          <template #icon>
            <RefreshCw class="w-4 h-4" />
          </template>
        </BaseButton>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center py-16 rounded-2xl border theme-border theme-bg-surface">
      <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2.5" />
      <p class="text-sm font-medium text-slate-600 dark:text-slate-300">Memuat data rekap sertifikat...</p>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="filteredData.length === 0"
      class="text-center rounded-2xl border theme-border theme-bg-surface py-14 px-4"
    >
      <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
        <FileX class="w-6 h-6" />
      </div>
      <p class="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-200">
        Tidak ada data rekap sertifikat yang ditemukan
      </p>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
        Data riwayat cetak akan otomatis tersimpan di sini setelah Anda mencetak dan mengirim data sertifikat juara kelas.
      </p>
    </div>

    <!-- Table Card -->
    <div v-else class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
      <!-- Mobile scroll hint -->
      <div class="block lg:hidden text-[11px] text-slate-400 dark:text-slate-500 text-center py-1.5 bg-slate-50/50 dark:bg-slate-900/30 border-b theme-border select-none">
        ← Geser horizontal untuk melihat seluruh kolom →
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full text-xs sm:text-sm">
          <thead class="bg-slate-50/70 dark:bg-slate-900/40 border-b theme-border text-slate-600 dark:text-slate-300">
            <tr>
              <th class="py-3 px-4 text-left font-semibold w-12">No</th>
              <th class="py-3 px-4 text-left font-semibold">No Surat</th>
              <th class="py-3 px-4 text-left font-semibold">Nama Siswa</th>
              <th class="py-3 px-4 text-left font-semibold">NISN</th>
              <th class="py-3 px-4 text-center font-semibold">Kelas</th>
              <th class="py-3 px-4 text-center font-semibold">Prestasi</th>
              <th class="py-3 px-4 text-left font-semibold">Wali Kelas</th>
              <th class="py-3 px-4 text-left font-semibold">Tanggal</th>
              <th class="py-3 px-4 text-left font-semibold">Semester / TP</th>
              <th class="py-3 px-4 text-center font-semibold w-40">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y theme-border">
            <tr
              v-for="(item, index) in paginatedData"
              :key="index"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 text-slate-500 dark:text-slate-400">{{ startNumber + index }}</td>
              <td class="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 text-xs">{{ item.nomor }}</td>
              <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">{{ item.nama_lengkap }}</td>
              <td class="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono text-xs">{{ item.nisn || item.nis || "-" }}</td>
              <td class="py-3 px-4 text-center text-slate-700 dark:text-slate-300 font-medium">{{ item.kelas }}</td>
              <td class="py-3 px-4 text-center">
                <span class="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  Juara {{ item.juara }}
                </span>
              </td>
              <td class="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs">{{ item.wali_kelas || "-" }}</td>
              <td class="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs">{{ formatTanggalIndo(item.date) }}</td>
              <td class="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs leading-tight">
                Sem. {{ item.semester }}<br />
                TP. {{ item.tahun_pelajaran }}
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center gap-1">
                  <BaseButton
                    text="Cetak"
                    variant="soft"
                    size="sm"
                    title="Cetak ulang sertifikat ini"
                    @click="printItem(item)"
                  >
                    <template #icon>
                      <Printer class="w-3.5 h-3.5" />
                    </template>
                  </BaseButton>
                  <BaseButton
                    icon-only
                    size="sm"
                    variant="ghost"
                    title="Edit sertifikat"
                    @click="openEditModal(item)"
                  >
                    <template #icon>
                      <Pencil class="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                    </template>
                  </BaseButton>
                  <BaseButton
                    icon-only
                    size="sm"
                    variant="ghost"
                    title="Hapus sertifikat"
                    :disabled="isDeleting"
                    @click="handleDelete(item)"
                  >
                    <template #icon>
                      <Trash2 class="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                    </template>
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="p-4 border-t theme-border bg-slate-50/50 dark:bg-slate-900/20">
        <Pagination :currentPage="currentPage" :totalPages="totalPages" @pageChanged="handlePageChange" />
      </div>
    </div>

    <!-- Edit Modal -->
    <CrudModal
      :show="showModal"
      mode="edit"
      title="Edit Data Sertifikat"
      :fields="sertifikatFields"
      :initialData="editingItem"
      :isSaving="isSaving"
      @submit="handleFormSubmit"
      @close="showModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Printer, RefreshCw, Loader2, FileX, Pencil, Trash2 } from "lucide-vue-next";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { formatTanggalIndo } from "~/utils/date";

interface SertifikatItem {
  id?: string | number;
  _id?: string | number;
  nama_lengkap?: string;
  nisn?: string | number;
  nis?: string | number;
  juara?: string;
  kelas?: string;
  date?: string;
  nomor?: string;
  wali_kelas?: string;
  verifikasi?: string;
  semester?: string | number;
  tahun_pelajaran?: string;
  [key: string]: unknown;
}

const router = useRouter();
const { cardData, isLoading, loadData, refreshData } = useTableData();

const searchQuery = ref<string>("");
const currentPage = ref<number>(1);
const pageSize = 10;

const showModal = ref<boolean>(false);
const editingItem = ref<Record<string, any>>({});

const { isSaving, isDeleting, updateItem, deleteItem } = useCrud(
  "Sertifikat",
  () => refreshData("Sertifikat"),
);

const sertifikatFields = [
  { key: "nomor", label: "No Surat" },
  { key: "nama_lengkap", label: "Nama Siswa", required: true },
  { key: "nisn", label: "NISN" },
  { key: "kelas", label: "Kelas" },
  {
    key: "juara",
    label: "Juara ke-",
    type: "select",
    options: ["1", "2", "3"],
  },
  { key: "wali_kelas", label: "Wali Kelas" },
  { key: "date", label: "Tanggal" },
  {
    key: "semester",
    label: "Semester",
    type: "select",
    options: ["1", "2", "Ganjil", "Genap"],
  },
  { key: "tahun_pelajaran", label: "Tahun Pelajaran" },
];

const openEditModal = (item: SertifikatItem): void => {
  const id = item.id ?? item._id;
  if (!id) return;
  editingItem.value = {
    _id: id,
    nomor: item.nomor || "",
    nama_lengkap: item.nama_lengkap || "",
    nisn: String(item.nisn || item.nis || ""),
    kelas: item.kelas || "",
    juara: String(item.juara || ""),
    wali_kelas: item.wali_kelas || "",
    date: item.date || "",
    semester: String(item.semester || ""),
    tahun_pelajaran: item.tahun_pelajaran || "",
  };
  showModal.value = true;
};

const handleFormSubmit = async (formData: Record<string, any>): Promise<void> => {
  const id = editingItem.value._id;
  if (!id) return;
  const success = await updateItem(id, formData);
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: SertifikatItem): void => {
  const id = item.id ?? item._id;
  if (!id) return;
  deleteItem(id, `sertifikat ${item.nama_lengkap || "ini"}`);
};

const handleSearch = (query: string): void => {
  searchQuery.value = query;
  currentPage.value = 1;
};

const handlePageChange = (page: number): void => {
  currentPage.value = page;
};

const refreshDataList = (): void => {
  refreshData("Sertifikat");
};

const filteredData = computed<SertifikatItem[]>(() => {
  const data = cardData.value as SertifikatItem[] | null;
  if (!data || !Array.isArray(data)) return [];

  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return data;

  return data.filter((item) => {
    const nama = String(item.nama_lengkap || "").toLowerCase();
    const nomor = String(item.nomor || "").toLowerCase();
    const kelas = String(item.kelas || "").toLowerCase();
    const nisn = String(item.nisn || item.nis || "").toLowerCase();
    const wali = String(item.wali_kelas || "").toLowerCase();

    return (
      nama.includes(query) ||
      nomor.includes(query) ||
      kelas.includes(query) ||
      nisn.includes(query) ||
      wali.includes(query)
    );
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredData.value.length / pageSize) || 1;
});

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredData.value.slice(start, start + pageSize);
});

const startNumber = computed(() => {
  return (currentPage.value - 1) * pageSize + 1;
});

const printItem = (item: SertifikatItem): void => {
  router.push({
    path: "/dokumen/cetak",
    query: {
      type: "juaraKelas",
      nama_lengkap: item.nama_lengkap,
      nisn: String(item.nisn || item.nis || ""),
      kelas: item.kelas,
      juara: item.juara,
      wali_kelas: item.wali_kelas,
      date: item.date,
      nomor: item.nomor,
      verifikasi: item.verifikasi,
    },
  });
};

onMounted(() => {
  loadData("Sertifikat");
});
</script>
