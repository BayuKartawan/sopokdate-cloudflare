<!-- app/pages/jadwal/alokasi.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout pb-24">
      <!-- Header -->
      <UiPageHeader
        title="Alokasi Jam Mengajar"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Jadwal', to: '/jadwal/buat' },
          { label: 'Alokasi Jam Mengajar' },
        ]"
      />

      <!-- Main Content -->
      <div class="pt-2">
        <!-- Period Selector & Clone -->
        <JadwalPeriodBar
          v-model:tahun-pelajaran="selectedTapel"
          v-model:semester="selectedSemester"
          allow-clone
          clone-mode="alokasi"
          @cloned="reloadPeriodData(true)"
        />

        <p
          v-if="isLoading"
          class="text-center theme-text-muted text-base font-semibold py-12"
        >
          Memuat data alokasi jam mengajar...
        </p>

        <div
          v-else-if="kelasData.length === 0"
          class="text-center py-16 theme-bg-surface rounded-xl border theme-border shadow-xs"
        >
          <Database
            class="w-16 h-16 mx-auto mb-4 theme-text-muted opacity-40"
            stroke-width="1.5"
          />
          <h3 class="theme-text-heading text-lg font-semibold">
            Tidak ada data rombongan belajar (kelas) ditemukan
          </h3>
          <p class="theme-text-muted text-sm mt-1">
            Silakan tambahkan rombel kelas terlebih dahulu sebelum mengatur alokasi jam mengajar.
          </p>
        </div>

        <div
          v-else-if="kurikulumData.length === 0"
          class="text-center py-16 theme-bg-surface rounded-xl border theme-border shadow-xs"
        >
          <Database
            class="w-16 h-16 mx-auto mb-4 theme-text-muted opacity-40"
            stroke-width="1.5"
          />
          <h3 class="theme-text-heading text-lg font-semibold">
            Tidak ada data kurikulum ditemukan
          </h3>
          <p class="theme-text-muted text-sm mt-1">
            Silakan tambahkan data kurikulum mata pelajaran terlebih dahulu.
          </p>
        </div>

        <!-- Table Per Kelas -->
        <div v-else class="flex flex-col gap-6">
          <!-- Class Selection Card -->
          <div class="theme-bg-surface border theme-border rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex-1 max-w-md">
              <label class="block text-xs font-bold theme-text-muted uppercase tracking-wider mb-2">
                Pilih Rombongan Belajar (Kelas)
              </label>
              <SearchableSelect
                v-model="selectedClassId"
                :options="classOptions"
                placeholder="-- Pilih Kelas --"
                search-placeholder="Cari kelas..."
              />
            </div>
            
            <!-- Quick Info Badge/Card -->
            <div v-if="selectedClassObj" class="flex flex-wrap items-center gap-3 sm:gap-4 bg-slate-500/5 dark:bg-slate-900/40 border theme-border px-4 py-2.5 rounded-xl">
              <div>
                <span class="text-[10px] font-bold theme-text-muted uppercase block">Tingkat / Kelas</span>
                <span class="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  Tingkat {{ selectedClassObj.tingkat }} - {{ selectedClassObj.nama_kelas }}
                </span>
              </div>
              <div class="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
              <div>
                <span class="text-[10px] font-bold theme-text-muted uppercase block">Mata Pelajaran</span>
                <span class="text-sm font-semibold theme-text-heading font-mono">
                  {{ subjectsForSelectedClass.length }} Mapel
                </span>
              </div>
              <div class="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
              <div>
                <span class="text-[10px] font-bold theme-text-muted uppercase block">Total Beban</span>
                <span class="text-sm font-semibold text-violet-600 dark:text-violet-400 font-mono">
                  {{ totalClassHours }} JP
                </span>
              </div>
            </div>
          </div>

          <!-- Allocation Content: Dual-View -->
          <div v-if="selectedClassObj">
            <!-- Desktop: UiBaseTable -->
            <div class="hidden md:block">
              <UiBaseTable
                :columns="tableColumns"
                :items="subjectsForSelectedClass"
                :loading="isLoading"
                empty-text="Tidak ada mata pelajaran yang dikonfigurasi"
                :empty-subtext="`Belum ada kurikulum yang disetel untuk tingkat ${selectedClassObj.tingkat}`"
              >
                <!-- Cell No -->
                <template #cell-no="{ index }">
                  <span class="theme-text-muted text-xs font-medium">{{ index + 1 }}</span>
                </template>

                <!-- Cell Subject Name -->
                <template #cell-subjectName="{ item }">
                  <div class="flex items-center gap-3 py-1">
                    <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                      <BookOpen class="w-4 h-4" />
                    </div>
                    <div class="min-w-0">
                      <span class="font-semibold text-sm theme-text-heading block truncate">
                        {{ item.subjectName }}
                      </span>
                      <span v-if="item.kurikulum?.kode_mapel" class="text-[11px] font-mono theme-text-muted block">
                        Kode: {{ item.kurikulum.kode_mapel }}
                      </span>
                    </div>
                  </div>
                </template>

                <!-- Cell Alokasi Waktu -->
                <template #cell-alokasi_jam="{ item }">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 font-mono">
                    {{ item.kurikulum?.alokasi_jam || 0 }} JP
                  </span>
                </template>

                <!-- Cell Guru Pengajar -->
                <template #cell-guru="{ item }">
                  <div class="max-w-md py-1">
                    <SearchableSelect
                      v-if="isAdmin"
                      v-model="localAllocations[`${selectedClassId}_${item.kurikulum?.id}`]"
                      :options="guruOptions"
                      placeholder="-- Pilih Guru Pengajar --"
                      search-placeholder="Cari guru..."
                    />
                    <span
                      v-else
                      class="text-xs font-semibold theme-text-secondary block"
                    >
                      {{ getGuruName(localAllocations[`${selectedClassId}_${item.kurikulum?.id}`]) || "-" }}
                    </span>
                  </div>
                </template>
              </UiBaseTable>
            </div>

            <!-- Mobile: Cards Grid -->
            <div class="md:hidden">
              <div v-if="subjectsForSelectedClass.length === 0" class="text-center py-12 px-4 theme-bg-surface rounded-xl border theme-border shadow-xs">
                <BookOpen class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
                <h4 class="theme-text-heading font-semibold text-sm">Tidak ada mata pelajaran</h4>
                <p class="theme-text-muted text-xs mt-1">
                  Belum ada kurikulum yang disetel untuk tingkat {{ selectedClassObj.tingkat }}
                </p>
              </div>

              <div v-else class="grid grid-cols-1 gap-3">
                <div
                  v-for="(item, idx) in subjectsForSelectedClass"
                  :key="item.subjectName"
                  class="theme-bg-surface border theme-border rounded-xl p-4 shadow-xs flex flex-col gap-3"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                        <BookOpen class="w-4 h-4" />
                      </div>
                      <div class="min-w-0">
                        <span class="text-xs font-semibold theme-text-muted block">#{{ idx + 1 }}</span>
                        <h4 class="font-bold text-sm theme-text-heading truncate">
                          {{ item.subjectName }}
                        </h4>
                      </div>
                    </div>

                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0 font-mono">
                      {{ item.kurikulum?.alokasi_jam || 0 }} JP
                    </span>
                  </div>

                  <div class="border-t theme-border pt-2.5">
                    <label class="block text-[11px] font-semibold theme-text-muted mb-1.5">
                      Guru Pengajar
                    </label>
                    <SearchableSelect
                      v-if="isAdmin"
                      v-model="localAllocations[`${selectedClassId}_${item.kurikulum?.id}`]"
                      :options="guruOptions"
                      placeholder="-- Pilih Guru Pengajar --"
                      search-placeholder="Cari guru..."
                    />
                    <div
                      v-else
                      class="text-xs font-semibold theme-text-secondary bg-slate-500/5 dark:bg-slate-900/40 px-3 py-2 rounded-lg border theme-border"
                    >
                      {{ getGuruName(localAllocations[`${selectedClassId}_${item.kurikulum?.id}`]) || "-" }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Floating Save Changes Bar (Admin Only) -->
      <div
        v-if="isAdmin && hasChanges"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] sm:w-max max-w-2xl bg-zinc-950/95 dark:bg-zinc-900/95 border border-emerald-500/40 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 shadow-2xl animate-fade-in"
      >
        <div class="flex flex-col text-center sm:text-left">
          <span class="text-xs sm:text-sm font-bold text-zinc-100">Perubahan Alokasi Guru</span>
          <span class="text-[10px] sm:text-xs text-zinc-400">Ada alokasi guru pengajar yang belum disimpan.</span>
        </div>
        <div class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center">
          <BaseButton
            size="sm"
            variant="secondary"
            text="Batal"
            :disabled="isSaving"
            @click="discardChanges"
          >
            <template #icon><RotateCcw class="w-3.5 h-3.5" /></template>
          </BaseButton>

          <BaseButton
            size="sm"
            variant="primary"
            :text="isSaving ? 'Menyimpan...' : 'Simpan Perubahan'"
            :loading="isSaving"
            :disabled="isSaving"
            @click="saveChanges"
          >
            <template #icon><Save class="w-3.5 h-3.5" /></template>
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import {
  Database,
  Save,
  RotateCcw,
  BookOpen,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { postToApi, putToApi, deleteFromApi } from "~/utils/api";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import JadwalPeriodBar from "~/components/jadwal/JadwalPeriodBar.vue";

const { Notify } = useNotiflix();
const { activeTapel, activeSemester } = useAcademicYear();

const selectedTapel = ref(activeTapel.value);
const selectedSemester = ref<string>(activeSemester.value);

watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
  if (selectedTapel.value !== newTapel) selectedTapel.value = newTapel;
  if (selectedSemester.value !== newSem) selectedSemester.value = newSem;
});

// Core DB datasets
const {
  cardData: alokasiData,
  isLoading: isAlokasiLoading,
  loadData: loadAlokasi,
  refreshData: refreshAlokasi,
} = useTableData();
const {
  cardData: kelasData,
  isLoading: isKelasLoading,
  loadData: loadKelas,
} = useTableData();
const {
  cardData: kurikulumData,
  isLoading: isKurikulumLoading,
  loadData: loadKurikulum,
} = useTableData();
const {
  cardData: gtkData,
  isLoading: isGtkLoading,
  loadData: loadGtk,
} = useTableData();

// Combined loading state
const isLoading = computed(
  () =>
    isAlokasiLoading.value ||
    isKelasLoading.value ||
    isKurikulumLoading.value ||
    isGtkLoading.value,
);

// Admin validation
const { isAdmin } = useCrud("alokasi_jam");

// Saving state
const isSaving = ref(false);

// Local state for allocations matrix
const localAllocations = ref<Record<string, any>>({});
const initialAllocationsJson = ref("{}");

// Table Column Definitions for Desktop UiBaseTable
const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "50px" },
  { key: "subjectName", label: "Mata Pelajaran" },
  { key: "alokasi_jam", label: "Alokasi Waktu", align: "center", width: "130px" },
  { key: "guru", label: "Guru Pengajar" },
];

// Sort classes naturally by grade (tingkat) and then by name
const sortedClasses = computed(() => {
  return [...(kelasData.value || [])].sort((a: any, b: any) => {
    const levelA = Number(a.tingkat) || 0;
    const levelB = Number(b.tingkat) || 0;
    if (levelA !== levelB) return levelA - levelB;
    const nameA = a.nama_kelas || a.id_kelas || "";
    const nameB = b.nama_kelas || b.id_kelas || "";
    return nameA.localeCompare(nameB, undefined, { numeric: true });
  });
});

// Extract unique subject names from curriculum, sorted alphabetically
const uniqueSubjects = computed(() => {
  const subjects = new Set<string>();
  if (kurikulumData.value) {
    kurikulumData.value.forEach((m: any) => {
      if (m.nama_mapel) subjects.add(m.nama_mapel);
    });
  }
  return Array.from(subjects).sort((a, b) => a.localeCompare(b));
});

// Map of currently allocated hours per teacher to display (JP) in dropdown
const teacherJpMap = computed(() => {
  const map: Record<number, number> = {};
  if (Array.isArray(alokasiData.value)) {
    alokasiData.value.forEach((item: any) => {
      if (item.guru_id) {
        const gId = Number(item.guru_id);
        map[gId] = (map[gId] || 0) + (Number(item.jam_mengajar) || 0);
      }
    });
  }
  return map;
});

// Format teachers list as dropdown options with total allocated hours
const guruOptions = computed(() => {
  return (gtkData.value || [])
    .map((g: any) => {
      const gId = Number(g.id);
      const jp = teacherJpMap.value[gId] || 0;
      return {
        value: gId,
        label: jp > 0 ? `${g.nama_lengkap} (${jp} JP)` : g.nama_lengkap,
      };
    })
    .sort((a: any, b: any) => a.label.localeCompare(b.label));
});

// Lookup mapping helper for cells matching subject and class tingkat
const getKurikulumForCell = (subjectName: string, classObj: any) => {
  if (!kurikulumData.value || !classObj) return null;
  return kurikulumData.value.find(
    (m: any) =>
      m.nama_mapel === subjectName &&
      String(m.tingkat) === String(classObj.tingkat),
  );
};

// Selection for class layout
const selectedClassId = ref<string | null>(null);

const selectedClassObj = computed(() => {
  return sortedClasses.value.find((c: any) => c.id_kelas === selectedClassId.value);
});

const classOptions = computed(() => {
  return sortedClasses.value.map((c: any) => ({
    value: c.id_kelas,
    label: c.nama_kelas || c.id_kelas,
  }));
});

const subjectsForSelectedClass = computed(() => {
  if (!selectedClassObj.value) return [];
  return uniqueSubjects.value
    .map((subjectName) => {
      const kurikulum = getKurikulumForCell(subjectName, selectedClassObj.value);
      return {
        subjectName,
        kurikulum,
      };
    })
    .filter((item) => item.kurikulum !== null);
});

// Total allocated hours for selected class
const totalClassHours = computed(() => {
  return subjectsForSelectedClass.value.reduce(
    (sum, item) => sum + (Number(item.kurikulum?.alokasi_jam) || 0),
    0,
  );
});

// Watch sortedClasses to auto-select the first class on load
watch(
  sortedClasses,
  (newClasses) => {
    if (newClasses && newClasses.length > 0 && !selectedClassId.value) {
      selectedClassId.value = newClasses[0].id_kelas;
    }
  },
  { immediate: true },
);

// Get teacher name by ID
const getGuruName = (id: any) => {
  if (!id) return "";
  const guru = (gtkData.value || []).find((g: any) => Number(g.id) === Number(id));
  return guru ? guru.nama_lengkap : `Guru ID: ${id}`;
};

// Sync local matrix state from database snapshot
const loadLocalState = () => {
  const state: Record<string, any> = {};
  if (alokasiData.value) {
    alokasiData.value.forEach((item: any) => {
      const key = `${item.kelas_id}_${item.mapel_id}`;
      state[key] = item.guru_id ? Number(item.guru_id) : "";
    });
  }
  localAllocations.value = state;
  initialAllocationsJson.value = JSON.stringify(state);
};

// Detect if anything has been edited in matrix
const hasChanges = computed(() => {
  return (
    JSON.stringify(localAllocations.value) !== initialAllocationsJson.value
  );
});

// Populate matrix on initial load or updates
watch(
  alokasiData,
  (newData) => {
    if (newData && !hasChanges.value) {
      loadLocalState();
    }
  },
  { deep: true, immediate: true },
);

// Reset changes back to database values
const discardChanges = () => {
  loadLocalState();
  Notify?.info?.("Perubahan alokasi jam mengajar dibatalkan.");
};

// Batch save allocations
const saveChanges = async () => {
  isSaving.value = true;

  const toCreate: any[] = [];
  const toUpdate: any[] = [];
  const toDelete: any[] = [];

  // Build lookup mapping of existing database entries
  const dbLookup: Record<string, any> = {};
  (alokasiData.value || []).forEach((item: any) => {
    dbLookup[`${item.kelas_id}_${item.mapel_id}`] = item;
  });

  // Check all possible cells (curriculum entries per class)
  uniqueSubjects.value.forEach((subjectName) => {
    sortedClasses.value.forEach((classObj: any) => {
      const m = getKurikulumForCell(subjectName, classObj);
      if (!m) return;

      const key = `${classObj.id_kelas}_${m.id}`;
      const selectedGuruId = localAllocations.value[key];
      const dbRecord = dbLookup[key];

      if (selectedGuruId) {
        const guruIdNum = Number(selectedGuruId);
        if (!dbRecord) {
          toCreate.push({
            tahun_pelajaran: selectedTapel.value,
            semester: selectedSemester.value,
            kelas_id: classObj.id_kelas,
            mapel_id: Number(m.id),
            guru_id: guruIdNum,
            jam_mengajar: Number(m.alokasi_jam),
          });
        } else if (Number(dbRecord.guru_id) !== guruIdNum) {
          toUpdate.push({
            id: dbRecord.id,
            data: {
              tahun_pelajaran: selectedTapel.value,
              semester: selectedSemester.value,
              kelas_id: classObj.id_kelas,
              mapel_id: Number(m.id),
              guru_id: guruIdNum,
              jam_mengajar: Number(m.alokasi_jam),
            },
          });
        }
      } else {
        if (dbRecord) {
          toDelete.push(dbRecord.id);
        }
      }
    });
  });

  try {
    const deletePromises = toDelete.map((id) =>
      deleteFromApi("alokasi_jam", id),
    );
    const updatePromises = toUpdate.map((item) =>
      putToApi("alokasi_jam", item.id, item.data),
    );
    const createPromises = toCreate.map((data) =>
      postToApi("alokasi_jam", data),
    );

    await Promise.all([
      ...deletePromises,
      ...updatePromises,
      ...createPromises,
    ]);

    Notify?.success?.("Semua alokasi jam mengajar berhasil disimpan!");
    await refreshAlokasi("alokasi_jam", {
      tahun_pelajaran: selectedTapel.value,
      semester: selectedSemester.value,
    });
    loadLocalState();
  } catch (err) {
    console.error("Gagal menyimpan alokasi jam:", err);
    Notify?.failure?.("Gagal menyimpan beberapa alokasi. Silakan coba kembali.");
  } finally {
    isSaving.value = false;
  }
};

const reloadPeriodData = async (force: boolean = false) => {
  const params = {
    tahun_pelajaran: selectedTapel.value,
    semester: selectedSemester.value,
  };
  await Promise.all([
    loadAlokasi("alokasi_jam", force, params),
    loadKurikulum("kurikulum", force, params),
  ]);
  loadLocalState();
};

watch([selectedTapel, selectedSemester], () => {
  reloadPeriodData(false);
});

onMounted(() => {
  reloadPeriodData(false);
  loadKelas("data_kelas");
  loadGtk("data_gtk");
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, 1.5rem);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}
</style>
