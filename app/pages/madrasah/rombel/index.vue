<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Top Section: Header & Actions -->
      <UiPageHeader
        title="Data Rombel"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Akademik' },
          { label: 'Data Rombel' },
        ]"
      >
        <template #actions>
          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Academic Year Dropdown -->
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl border theme-border theme-bg-surface text-xs shadow-2xs">
              <span class="theme-text-muted font-medium whitespace-nowrap">Tapel:</span>
              <select
                v-model="selectedTapel"
                class="bg-transparent theme-text font-semibold outline-none cursor-pointer text-xs"
              >
                <option
                  v-for="opt in tapelOptions"
                  :key="opt"
                  :value="opt"
                  class="theme-bg-surface theme-text"
                >
                  {{ opt }}{{ opt === currentTapel ? " (Sekarang)" : "" }}
                </option>
              </select>
            </div>

            <!-- Admin Actions -->
            <template v-if="isAdmin">
              <BaseButton
                v-if="hasPromotedStudents"
                text="Tahun Ajaran Baru"
                variant="secondary"
                :loading="isResetting"
                :disabled="isResetting"
                @click="handleResetPromotions"
              >
                <template #icon>
                  <RefreshCw class="w-4 h-4 shrink-0" />
                </template>
              </BaseButton>

              <BaseButton
                text="Tambah Rombel"
                @click="openCreateModal"
              >
                <template #icon>
                  <Plus class="w-4 h-4 shrink-0" />
                </template>
              </BaseButton>
            </template>
          </div>
        </template>
      </UiPageHeader>

      <!-- Search & Summary Row -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
        <div class="w-full sm:flex-1 max-w-md">
          <Search
            v-model="searchQuery"
            placeholder="Cari nama rombel, tingkat, atau wali kelas..."
            @searchUpdated="(q) => (searchQuery = q)"
          />
        </div>

        <div class="flex items-center gap-2 self-start sm:self-auto text-xs theme-text-muted font-medium">
          <span>Total Rombel: <strong class="theme-text-heading">{{ sortedDataKelas.length }}</strong></span>
          <span>•</span>
          <span>Total Siswa: <strong class="theme-text-heading">{{ totalAllStudents }}</strong></span>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="mt-5">
        <!-- Desktop: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="sortedDataKelas"
            :loading="isLoading"
            :empty-text="searchQuery ? 'Tidak ada rombel yang cocok dengan pencarian' : 'Belum ada data rombel'"
            :empty-subtext="searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : 'Klik tombol Tambah Rombel untuk membuat rombel baru'"
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">{{ index + 1 }}</span>
            </template>

            <!-- Cell Tingkat -->
            <template #cell-tingkat="{ item }">
              <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                Tingkat {{ item.tingkat || "-" }}
              </span>
            </template>

            <!-- Cell Nama Rombel -->
            <template #cell-nama_kelas="{ item }">
              <div class="flex items-center gap-3 py-1">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                  <Building2 class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <button
                    type="button"
                    @click="navigateToDetail(item)"
                    class="font-semibold text-sm theme-text-heading hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer text-left truncate block max-w-xs"
                    :title="item.nama_kelas"
                  >
                    {{ item.nama_kelas || "-" }}
                  </button>
                  <span class="text-xs theme-text-muted font-mono block">
                    ID: {{ item.id_kelas || "-" }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Cell Wali Kelas -->
            <template #cell-wali_kelas="{ item }">
              <div class="flex items-center gap-2">
                <UserCircle class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span class="text-xs font-medium theme-text">
                  {{ getTeacherName(item.wali_kelas) }}
                </span>
              </div>
            </template>

            <!-- Cell Jumlah Siswa -->
            <template #cell-jumlah_siswa="{ item }">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">
                <Users class="w-3.5 h-3.5 theme-text-muted" />
                <span>{{ isLoadingSiswa ? "..." : getStudentCount(item.id_kelas) }} Siswa</span>
              </span>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Siswa di Rombel"
                  @click="navigateToDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit Data Rombel"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Hapus Rombel"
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
            <span class="text-sm theme-text-secondary">Memuat data rombel...</span>
          </div>

          <div
            v-else-if="sortedDataKelas.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <Building2 class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              {{ searchQuery ? "Tidak ada rombel yang cocok dengan pencarian" : "Belum ada data rombel" }}
            </h3>
            <p class="theme-text-muted text-xs max-w-sm mx-auto">
              {{ searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : "Klik tombol Tambah Rombel untuk membuat rombel baru" }}
            </p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="(item, index) in sortedDataKelas"
              :key="item.id_kelas || index"
              class="rounded-xl border theme-border theme-bg-surface p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div class="flex items-start justify-between gap-3 mb-3">
                  <div class="flex items-center gap-3 min-w-0 cursor-pointer" @click="navigateToDetail(item)">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                      <Building2 class="w-5 h-5" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ item.nama_kelas || "-" }}
                      </h3>
                      <p class="text-xs theme-text-muted font-mono truncate mt-0.5">
                        {{ item.id_kelas || "-" }}
                      </p>
                    </div>
                  </div>

                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                    Tkt {{ item.tingkat || "-" }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border theme-border mb-3 text-xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">Wali Kelas:</span>
                    <span class="font-medium theme-text truncate max-w-[170px]">
                      {{ getTeacherName(item.wali_kelas) }}
                    </span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">Jumlah Siswa:</span>
                    <span class="font-semibold text-emerald-600 dark:text-emerald-400">
                      {{ isLoadingSiswa ? "..." : getStudentCount(item.id_kelas) }} Siswa
                    </span>
                  </div>
                </div>
              </div>

              <!-- Mobile Actions -->
              <div class="pt-3 border-t theme-border flex items-center gap-2">
                <BaseButton
                  text="Siswa"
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
                  title="Edit Rombel"
                  @click="openEditModal(item)"
                >
                  <template #icon><PencilIcon class="w-3.5 h-3.5 text-amber-500" /></template>
                </BaseButton>

                <BaseButton
                  v-if="isAdmin"
                  icon-only
                  variant="ghost"
                  size="sm"
                  title="Hapus Rombel"
                  @click="handleDelete(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CRUD Modal -->
      <CrudModal
        :show="showModal"
        :mode="modalMode"
        :title="modalMode === 'create' ? 'Tambah Data Rombel' : 'Edit Data Rombel'"
        :fields="kelasFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Building2,
  Plus,
  RefreshCw,
  Eye,
  Pencil as PencilIcon,
  Trash2,
  UserCircle,
  Users,
  Loader2,
} from "lucide-vue-next";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import Search from "~/components/ui/Search.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { putToApi } from "~/utils/api";
import { dapatkanTahunDanSemester } from "~/utils/dateHelper";

const router = useRouter();

const {
  cardData: dataKelas,
  isLoading,
  loadData: loadDataKelas,
  refreshData: refreshDataKelas,
} = useTableData();

const { cardData: dataGtk, loadData: loadDataGtk } = useTableData();
const {
  cardData: dataSiswa,
  isLoading: isLoadingSiswa,
  loadData: loadDataSiswa,
} = useTableData();

const { isAdmin, isSaving, createItem, updateItem, deleteItem } = useCrud(
  "data_kelas",
  () => refreshDataKelas("data_kelas"),
);
const { Notify, Confirm } = useNotiflix();

const searchQuery = ref("");

const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "w-14" },
  { key: "tingkat", label: "Tingkat", align: "center", width: "w-24" },
  { key: "nama_kelas", label: "Nama Rombel", nowrap: true },
  { key: "wali_kelas", label: "Wali Kelas", nowrap: true },
  { key: "jumlah_siswa", label: "Jumlah Siswa", align: "center", width: "w-32" },
  { key: "actions", label: "Aksi", align: "center", width: "w-32" },
];

const sortedDataKelas = computed(() => {
  let list = Array.isArray(dataKelas.value) ? [...dataKelas.value] : [];
  const query = searchQuery.value.toLowerCase().trim();
  if (query) {
    list = list.filter((k) => {
      const name = (k.nama_kelas || "").toLowerCase();
      const tkt = String(k.tingkat || "").toLowerCase();
      const teacher = getTeacherName(k.wali_kelas).toLowerCase();
      return name.includes(query) || tkt.includes(query) || teacher.includes(query);
    });
  }
  return list.sort((a, b) => {
    const levelA = Number(a.tingkat) || 0;
    const levelB = Number(b.tingkat) || 0;
    if (levelA !== levelB) return levelA - levelB;
    return (a.nama_kelas || "").localeCompare(b.nama_kelas || "");
  });
});

const totalAllStudents = computed(() => {
  if (!Array.isArray(dataSiswa.value)) return 0;
  return dataSiswa.value.length;
});

// Academic Year State
const selectedTapel = ref("");
const currentTapel = ref("");
const { cardData: dataRiwayat, loadData: loadDataRiwayat } = useTableData();

const tapelOptions = computed(() => {
  const years = new Set<string>();
  if (currentTapel.value) {
    years.add(currentTapel.value);
  } else {
    const todayStr = new Date().toISOString().substring(0, 10);
    const currentInfo = dapatkanTahunDanSemester(todayStr);
    years.add(currentInfo.tahunPelajaran);
  }
  if (Array.isArray(dataRiwayat.value)) {
    dataRiwayat.value.forEach((r) => {
      if (r.tahun_pelajaran) years.add(r.tahun_pelajaran);
    });
  }
  return Array.from(years).sort((a, b) => a.localeCompare(b));
});

// CRUD Modal state
const showModal = ref(false);
const modalMode = ref<"create" | "edit">("create");
const editingItem = ref<Record<string, any>>({});

// Teacher map (supports lookup by both ID and old Peg ID/PegID for compatibility)
const teacherMap = computed(() => {
  const map: Record<string, any> = {};
  if (Array.isArray(dataGtk.value)) {
    dataGtk.value.forEach((t) => {
      if (t.id) map[t.id] = t;
      if (t.peg_id) map[t.peg_id] = t;
      if (t.PegID) map[t.PegID] = t;
    });
  }
  return map;
});

const getTeacherName = (pegId?: any): string => {
  if (!pegId) return "Belum Ditentukan";
  const teacher = teacherMap.value[pegId];
  return teacher ? (teacher.title || teacher.nama_lengkap) : pegId;
};

const getStudentCount = (classId?: string): number => {
  if (!Array.isArray(dataSiswa.value)) return 0;
  return dataSiswa.value.filter((s) => s.kelas === classId).length;
};

// Teacher options for CRUD form (submits GTK ID as value)
const teacherOptions = computed(() => {
  if (!Array.isArray(dataGtk.value)) return [];
  return dataGtk.value
    .filter((t) => t.id && (t.title || t.nama_lengkap))
    .map((t) => ({ value: t.id, label: t.title || t.nama_lengkap }))
    .sort((a, b) => a.label.localeCompare(b.label));
});

const kelasFields = computed(() => [
  {
    key: "id_kelas",
    label: "ID Rombel",
    required: modalMode.value === "edit",
    disabled: true,
    placeholder: modalMode.value === "create" ? "Otomatis dibuat oleh sistem" : "",
  },
  { key: "nama_kelas", label: "Nama Rombel", required: true },
  {
    key: "tingkat",
    label: "Tingkat",
    type: "select",
    required: true,
    options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
  },
  {
    key: "wali_kelas",
    label: "Wali Kelas",
    type: "select",
    options: teacherOptions.value,
  },
]);

const navigateToDetail = (item: any): void => {
  if (item?.id_kelas) {
    router.push(`/akademik/rombel/${item.id_kelas}`);
  }
};

const openCreateModal = (): void => {
  modalMode.value = "create";
  editingItem.value = {};
  showModal.value = true;
};

const openEditModal = (item: any): void => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    id_kelas: item.id_kelas,
    nama_kelas: item.nama_kelas,
    tingkat: String(item.tingkat || ""),
    wali_kelas: item.wali_kelas || "",
  };
  showModal.value = true;
};

const handleDelete = (item: any): void => {
  const id = item.id || item._id;
  if (!id) return;
  const name = item.nama_kelas || item.id_kelas;
  Confirm?.show(
    "Hapus Data Rombel",
    `Apakah Anda yakin ingin menghapus rombel "${name}"? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      await deleteItem(id, name);
      Notify?.success?.(`Rombel "${name}" berhasil dihapus`);
    },
    () => {},
  );
};

const handleFormSubmit = async (formData: any): Promise<void> => {
  if (modalMode.value === "create") {
    const cleanTingkat = String(formData.tingkat || "").trim();
    const cleanNama = String(formData.nama_kelas || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-");
    const generatedId = `kls_${cleanTingkat}_${cleanNama}`;

    const isDuplicate = dataKelas.value.some((k: any) => k.id_kelas === generatedId);
    if (isDuplicate) {
      Notify?.failure?.(
        `Rombel dengan Tingkat ${cleanTingkat} dan Nama ${formData.nama_kelas} sudah terdaftar.`,
      );
      return;
    }

    formData.id_kelas = generatedId;
    const success = await createItem(formData);
    if (success) showModal.value = false;
  } else {
    const id = editingItem.value._id;
    const success = await updateItem(id, formData);
    if (success) showModal.value = false;
  }
};

// Admin Reset Promotion
const hasPromotedStudents = computed(() => {
  if (!Array.isArray(dataSiswa.value)) return false;
  return dataSiswa.value.some((s) => s.status_promosi === "Sudah");
});

const isResetting = ref(false);
const handleResetPromotions = (): void => {
  Confirm?.show(
    "Mulai Tahun Ajaran Baru",
    "Apakah Anda yakin ingin memulai tahun ajaran baru? Semua status kenaikan kelas siswa akan disetel ulang (reset).",
    "Ya, Mulai",
    "Batal",
    async () => {
      isResetting.value = true;
      try {
        await putToApi("data_siswa", "reset_promosi", {});
        Notify?.success?.("Berhasil mereset status kenaikan kelas seluruh siswa.");
        await loadDataSiswa("data_siswa");
      } catch (err) {
        Notify?.failure?.("Gagal mereset status kenaikan kelas.");
        console.error(err);
      } finally {
        isResetting.value = false;
      }
    },
  );
};

onMounted(() => {
  const todayStr = new Date().toISOString().substring(0, 10);
  const currentInfo = dapatkanTahunDanSemester(todayStr);
  currentTapel.value = currentInfo.tahunPelajaran;
  selectedTapel.value = currentInfo.tahunPelajaran;

  loadDataKelas("data_kelas");
  loadDataGtk("data_gtk");
  loadDataSiswa("data_siswa");
  loadDataRiwayat("riwayat_kelas_siswa");
});
</script>
