<!-- app/pages/jadwal/buat.vue -->
<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout pb-24">
      <!-- Header -->
      <UiPageHeader
        title="Susun Jadwal Pelajaran"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Jadwal' },
          { label: 'Susun Jadwal' },
        ]"
      />

      <!-- Period Selector & Clone -->
      <JadwalPeriodBar
        v-model:tahun-pelajaran="selectedTapel"
        v-model:semester="selectedSemester"
        allow-clone
        clone-mode="all"
        @cloned="reloadPeriodData(true)"
      />

      <!-- Controls -->
      <div
        class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 mb-6 flex flex-wrap items-center gap-4 shadow-xs"
      >
        <div class="flex flex-col gap-1.5 w-full sm:w-72">
          <label class="text-xs font-semibold theme-text-muted"
            >Pilih Rombongan Belajar (Kelas)</label
          >
          <SearchableSelect
            v-model="selectedKelasProxy"
            :options="classOptions"
            placeholder="-- Pilih Kelas --"
            search-placeholder="Cari kelas..."
          />
        </div>

        <!-- Auto Generate Button (Admin Only) -->
        <div
          v-if="selectedKelas && isAdmin"
          class="flex flex-col gap-1.5 w-full sm:w-auto"
        >
          <label class="text-xs font-semibold theme-text-muted opacity-0 sm:block hidden">Aksi</label>
          <BaseButton
            variant="primary"
            text="Auto Generate"
            title="Generate jadwal pelajaran otomatis menggunakan solver AI"
            @click="autoGenerateSchedule"
          >
            <template #icon><Sparkles class="w-4 h-4 text-emerald-200" /></template>
          </BaseButton>
        </div>

        <!-- Toggle Slot Edit Mode Button (Admin Only) -->
        <div
          v-if="selectedKelas && isAdmin"
          class="flex flex-col gap-1.5 w-full sm:w-auto"
        >
          <label class="text-xs font-semibold theme-text-muted opacity-0 sm:block hidden">Mode</label>
          <BaseButton
            :variant="isSlotEditMode ? 'primary' : 'secondary'"
            :text="isSlotEditMode ? 'Mode Atur Batas Aktif' : 'Atur Batas Jam'"
            :title="isSlotEditMode ? 'Klik untuk keluar dari mode atur batas' : 'Klik untuk menonaktifkan/mengaktifkan slot jam pelajaran'"
            @click="toggleSlotEditMode"
          >
            <template #icon>
              <ToggleRight v-if="isSlotEditMode" class="w-4 h-4" />
              <ToggleLeft v-else class="w-4 h-4" />
            </template>
          </BaseButton>
        </div>

        <div
          v-if="selectedKelas"
          class="text-xs theme-text-muted mt-2 sm:mt-0 flex flex-wrap gap-4 items-center sm:ml-auto"
        >
          <!-- Selection tip -->
          <span
            v-if="isSlotEditMode"
            class="text-amber-600 dark:text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-lg animate-pulse"
          >
            Mode Atur Batas Jam — Klik sel untuk toggle aktif / nonaktif
          </span>
          <span
            v-else-if="selectedAllocationForPlacement"
            class="text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/25 px-3 py-1.5 rounded-lg animate-pulse"
          >
            Menempatkan:
            {{ getMapelName(selectedAllocationForPlacement.mapel_id) }} ({{
              getGuruName(selectedAllocationForPlacement.guru_id)
            }})
          </span>
          <span
            v-else
            class="theme-text-muted italic bg-slate-50/70 dark:bg-slate-900/40 border theme-border px-3 py-1.5 rounded-lg"
          >
            Tip: Klik sisa alokasi di kiri untuk mulai menempatkan jadwal.
          </span>

          <div class="flex gap-4">
            <span
              class="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium"
            >
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Terjadwal
            </span>
            <span class="flex items-center gap-1.5 theme-text-muted">
              <span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
              Belum Terisi
            </span>
            <span class="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Nonaktif
            </span>
          </div>
        </div>
      </div>

      <!-- Main Layout -->
      <div v-if="selectedKelas" class="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <!-- Sidebar: Alokasi Jam Terjadwal vs Total -->
        <div class="xl:col-span-1 flex flex-col gap-4">
          <div class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 shadow-xs">
            <h3
              class="font-bold text-sm theme-text-heading mb-4 flex items-center gap-2"
            >
              <BookOpen class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Sisa Alokasi Kelas
            </h3>

            <p
              v-if="currentClassAllocations.length === 0"
              class="theme-text-muted text-xs text-center py-4"
            >
              Belum ada alokasi jam mengajar di kelas ini. Silakan atur di menu
              Alokasi Jam.
            </p>

            <div v-else class="flex flex-col gap-2.5 max-h-[70vh] overflow-y-auto pr-1">
              <div
                v-for="alloc in currentClassAllocations"
                :key="alloc.id"
                class="p-3 rounded-xl border transition-all select-none"
                :class="[
                  selectedAllocationForPlacement?.id === alloc.id
                    ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-950/30 ring-1 ring-emerald-500/50 shadow-xs'
                    : 'theme-bg-subtle border theme-border hover:border-emerald-500/40',
                  getAllocatedCount(alloc.id) >= alloc.jam_mengajar
                    ? 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer',
                ]"
                @click="handleSelectAllocation(alloc)"
              >
                <div
                  class="flex justify-between text-xs font-semibold theme-text-heading mb-1"
                >
                  <span class="truncate pr-1">{{
                    getMapelName(alloc.mapel_id)
                  }}</span>
                  <span class="shrink-0 text-emerald-600 dark:text-emerald-400 font-mono">
                    {{ getAllocatedCount(alloc.id) }} /
                    {{ alloc.jam_mengajar }} JP
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <p class="text-[11px] theme-text-muted truncate mr-2">
                    {{ getGuruName(alloc.guru_id) }}
                  </p>
                  <!-- Active Status Badge -->
                  <span
                    v-if="selectedAllocationForPlacement?.id === alloc.id"
                    class="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0"
                  >
                    Aktif
                  </span>
                </div>
                <!-- Progress Bar -->
                <div
                  class="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2"
                >
                  <div
                    class="h-1.5 rounded-full transition-all duration-300"
                    :class="[
                      getAllocatedCount(alloc.id) >= alloc.jam_mengajar
                        ? 'bg-emerald-500'
                        : getAllocatedCount(alloc.id) > 0
                          ? 'bg-amber-500'
                          : 'bg-slate-300 dark:bg-slate-600',
                    ]"
                    :style="{
                      width: `${Math.min(100, (getAllocatedCount(alloc.id) / alloc.jam_mengajar) * 100)}%`,
                    }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Schedule Grid (Table View) -->
        <div class="xl:col-span-3">
          <div
            class="theme-bg-surface border theme-border rounded-2xl overflow-hidden shadow-xs"
          >
            <div class="overflow-x-auto">
              <table class="w-full border-collapse text-left min-w-180">
                <thead>
                  <tr
                    class="border-b theme-border bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold tracking-wider theme-text-muted uppercase"
                  >
                    <th class="p-3 w-28 text-center border-r theme-border sticky left-0 z-20 bg-slate-50 dark:bg-slate-900">
                      Jam / Hari
                    </th>
                    <th
                      v-for="day in days"
                      :key="day"
                      class="p-3 text-center border-r theme-border min-w-32.5"
                    >
                      {{ day }}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y theme-border">
                  <tr
                    v-for="hour in maxHours"
                    :key="hour"
                    class="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <!-- Hour Label -->
                    <td
                      class="p-3 font-semibold text-xs theme-text-muted bg-slate-50 dark:bg-slate-900 text-center border-r theme-border sticky left-0 z-10"
                    >
                      Jam ke-{{ hour }}
                    </td>

                    <!-- Grid Slots -->
                    <td
                      v-for="day in days"
                      :key="day"
                      class="p-2 border-r theme-border text-center relative group min-h-18"
                      :class="{ 'slot-disabled-bg': isSlotDisabled(day, hour) }"
                    >
                      <!-- Disabled Slot (Non-active cell) -->
                      <div
                        v-if="isSlotDisabled(day, hour)"
                        class="w-full h-full min-h-13 flex flex-col items-center justify-center rounded-lg transition-all"
                        :class="[
                          isSlotEditMode && isAdmin
                            ? 'cursor-pointer hover:opacity-80'
                            : '',
                        ]"
                        @click="isSlotEditMode && isAdmin ? toggleSlotDisabled(day, hour) : null"
                      >
                        <Ban class="w-4 h-4 text-amber-600/70 mb-1" />
                        <span class="text-[9px] text-amber-600/70 font-semibold uppercase tracking-wider">Nonaktif</span>
                      </div>

                      <!-- Slot Edit Mode: Toggle ON (enable/disable) -->
                      <div
                        v-else-if="isSlotEditMode && isAdmin"
                        class="w-full h-full min-h-13 flex items-center justify-center rounded-lg border border-dashed border-amber-500/40 bg-amber-500/5 hover:border-amber-500 hover:bg-amber-500/15 transition-all cursor-pointer p-1.5"
                        @click="toggleSlotDisabled(day, hour)"
                      >
                        <div class="flex flex-col items-center gap-0.5">
                          <template v-if="getScheduleAt(day, hour)">
                            <div class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 leading-tight">{{ getMapelName(getScheduleAt(day, hour).mapel_id) }}</div>
                            <div class="text-[8px] theme-text-muted truncate max-w-25">{{ getGuruName(getScheduleAt(day, hour).guru_id) }}</div>
                            <span class="text-[8px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">Klik nonaktifkan</span>
                          </template>
                          <template v-else>
                            <ToggleLeft class="w-4 h-4 text-amber-500" />
                            <span class="text-[8px] text-amber-600 dark:text-amber-400 font-medium">Klik nonaktifkan</span>
                          </template>
                        </div>
                      </div>

                      <!-- Scheduled Subject -->
                      <div
                        v-else-if="getScheduleAt(day, hour)"
                        class="p-2 bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/25 rounded-lg text-left flex flex-col justify-between h-full group transition-all"
                      >
                        <div>
                          <div
                            class="text-xs font-bold text-emerald-700 dark:text-emerald-400 leading-tight"
                          >
                            {{
                              getMapelName(getScheduleAt(day, hour).mapel_id)
                            }}
                          </div>
                          <div
                            class="text-[10px] theme-text-muted mt-1 line-clamp-1"
                          >
                            {{ getGuruName(getScheduleAt(day, hour).guru_id) }}
                          </div>
                        </div>

                        <!-- Remove Button (Admin Only) -->
                        <div v-if="isAdmin" class="flex justify-end mt-2">
                          <button
                            type="button"
                            @click="handleRemoveSlot(getScheduleAt(day, hour))"
                            class="p-1 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-all text-[9px] font-medium cursor-pointer"
                            title="Keluarkan dari draft"
                          >
                            <Trash2 class="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <!-- Empty Slot Button (Admin Only) -->
                      <div
                        v-else-if="isAdmin"
                        class="w-full h-full min-h-13 flex items-center justify-center rounded-lg border border-dashed transition-all cursor-pointer group"
                        :class="[
                          selectedAllocationForPlacement
                            ? 'border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-500 hover:bg-emerald-500/15'
                            : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500/40 hover:bg-slate-500/5 dark:hover:bg-slate-800/40',
                        ]"
                        @click="handleSlotClick(day, hour)"
                      >
                        <Plus
                          class="w-4 h-4 transition-colors"
                          :class="
                            selectedAllocationForPlacement
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'theme-text-muted group-hover:text-emerald-500'
                          "
                        />
                      </div>

                      <!-- Read-only Empty for Guru -->
                      <div v-else class="text-[10px] theme-text-muted py-3 italic">
                        Kosong
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Prompt select class -->
      <div
        v-else
        class="text-center py-20 theme-bg-surface rounded-2xl border border-dashed theme-border shadow-xs"
      >
        <Calendar
          class="w-16 h-16 mx-auto mb-4 theme-text-muted opacity-40"
          stroke-width="1.5"
        />
        <h3 class="theme-text-heading text-lg font-semibold">
          Silakan Pilih Kelas Terlebih Dahulu
        </h3>
        <p class="theme-text-muted text-sm mt-1">
          Pilih salah satu rombel kelas di atas untuk mulai menyusun jadwal pelajaran.
        </p>
      </div>

      <!-- Floating Save Changes Bar (Admin Only) -->
      <div
        v-if="isAdmin && hasChanges"
        class="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] sm:w-max max-w-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 shadow-2xl animate-fade-in"
      >
        <div class="flex flex-col text-center sm:text-left">
          <span class="text-xs sm:text-sm font-bold theme-text-heading"
            >Perubahan Draft Jadwal</span
          >
          <span class="text-[10px] sm:text-xs theme-text-muted"
            >Ada perubahan jadwal yang belum disimpan ke server.</span
          >
        </div>
        <div class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center">
          <BaseButton
            size="sm"
            variant="secondary"
            text="Batal"
            :disabled="isSavingChanges"
            @click="discardChanges"
          >
            <template #icon><RotateCcw class="w-3.5 h-3.5" /></template>
          </BaseButton>
          <BaseButton
            size="sm"
            variant="primary"
            :text="isSavingChanges ? 'Menyimpan...' : 'Simpan Perubahan'"
            :loading="isSavingChanges"
            :disabled="isSavingChanges"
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
  Calendar,
  BookOpen,
  Plus,
  Trash2,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Ban,
  RotateCcw,
  Save,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { postToApi, deleteFromApi } from "~/utils/api";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import JadwalPeriodBar from "~/components/jadwal/JadwalPeriodBar.vue";

const { Notify, Confirm } = useNotiflix();
const { activeTapel, activeSemester } = useAcademicYear();

const selectedTapel = ref(activeTapel.value);
const selectedSemester = ref<string>(activeSemester.value);

watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
  if (selectedTapel.value !== newTapel) selectedTapel.value = newTapel;
  if (selectedSemester.value !== newSem) selectedSemester.value = newSem;
});

// Core DB data
const { cardData: kelasData, loadData: loadKelas } = useTableData();
const { cardData: alokasiData, loadData: loadAlokasi } = useTableData();
const { cardData: kurikulumData, loadData: loadKurikulum } = useTableData();
const { cardData: gtkData, loadData: loadGtk } = useTableData();
const {
  cardData: jadwalData,
  loadData: loadJadwal,
  refreshData: refreshJadwal,
} = useTableData();

const { isAdmin } = useCrud("jadwal_pelajaran");

// Selection states
const selectedKelas = ref("");
const selectedAllocationForPlacement = ref<any>(null);

// Dropdown options
const classOptions = computed(() => {
  return (kelasData.value || []).map((k: any) => ({
    value: k.id_kelas,
    label: k.nama_kelas || k.id_kelas,
  }));
});

// Proxy for SearchableSelect to retain confirmation dialog when unsaved changes exist
const selectedKelasProxy = computed({
  get: () => selectedKelas.value,
  set: (val: string) => onClassSelectChange(val),
});

// Draft management states
const dbSchedules = ref<any[]>([]);
const localSchedules = ref<any[]>([]);
const isSavingChanges = ref(false);

// Slot disabled management states
const isSlotEditMode = ref(false);
const disabledSlots = ref<Set<string>>(new Set());
const dbDisabledSlots = ref<Set<string>>(new Set());
const { cardData: disabledSlotsData, loadData: loadDisabledSlots } = useTableData();

// Constant configurations
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const maxHours = 8;

const toggleSlotEditMode = () => {
  isSlotEditMode.value = !isSlotEditMode.value;
  if (isSlotEditMode.value) {
    selectedAllocationForPlacement.value = null;
  }
};

const loadClassSchedules = (kelasId: string) => {
  if (!kelasId) {
    dbSchedules.value = [];
    localSchedules.value = [];
    dbDisabledSlots.value = new Set();
    disabledSlots.value = new Set();
    return;
  }
  const filtered = (jadwalData.value || []).filter(
    (sch: any) => sch.kelas_id === kelasId,
  );
  dbSchedules.value = JSON.parse(JSON.stringify(filtered));
  localSchedules.value = JSON.parse(JSON.stringify(filtered));

  const disabledFiltered = (disabledSlotsData.value || []).filter(
    (slot: any) => slot.kelas_id === kelasId,
  );
  const dbSet = new Set<string>(disabledFiltered.map((s: any) => `${s.hari}_${s.jam_ke}`));
  dbDisabledSlots.value = new Set(dbSet);
  disabledSlots.value = new Set(dbSet);
};

watch(
  jadwalData,
  () => {
    if (selectedKelas.value && !hasChanges.value) {
      loadClassSchedules(selectedKelas.value);
    }
  },
  { deep: true },
);

const hasDisabledSlotChanges = computed(() => {
  if (dbDisabledSlots.value.size !== disabledSlots.value.size) return true;
  for (const key of disabledSlots.value) {
    if (!dbDisabledSlots.value.has(key)) return true;
  }
  return false;
});

const hasChanges = computed(() => {
  if (hasDisabledSlotChanges.value) return true;
  if (dbSchedules.value.length !== localSchedules.value.length) return true;

  const dbKeys = dbSchedules.value
    .map((s) => `${s.kelas_id}_${s.hari}_${s.jam_ke}_${s.alokasi_id}`)
    .sort();
  const localKeys = localSchedules.value
    .map((s) => `${s.kelas_id}_${s.hari}_${s.jam_ke}_${s.alokasi_id}`)
    .sort();

  return JSON.stringify(dbKeys) !== JSON.stringify(localKeys);
});

const isSlotDisabled = (day: string, hour: number) => {
  return disabledSlots.value.has(`${day}_${hour}`);
};

const toggleSlotDisabled = (day: string, hour: number) => {
  const key = `${day}_${hour}`;
  const newSet = new Set(disabledSlots.value);

  if (newSet.has(key)) {
    newSet.delete(key);
    disabledSlots.value = newSet;
    Notify?.info?.(`Sel ${day} jam ke-${hour} diaktifkan kembali.`);
  } else {
    const existingSchedule = getScheduleAt(day, hour);
    if (existingSchedule) {
      Confirm?.show(
        'Jadwal Akan Dihapus',
        `Sel ini berisi jadwal ${getMapelName(existingSchedule.mapel_id)}. Menonaktifkan sel ini akan menghapus jadwal tersebut dari draft. Lanjutkan?`,
        'Ya, Nonaktifkan',
        'Batal',
        () => {
          localSchedules.value = localSchedules.value.filter((s) => s.id !== existingSchedule.id);
          const newSetInner = new Set(disabledSlots.value);
          newSetInner.add(key);
          disabledSlots.value = newSetInner;
          Notify?.warning?.(`Sel ${day} jam ke-${hour} dinonaktifkan. Jadwal dihapus dari draft.`);
        },
        () => {},
      );
      return;
    }

    newSet.add(key);
    disabledSlots.value = newSet;
    Notify?.warning?.(`Sel ${day} jam ke-${hour} dinonaktifkan.`);
  }
};

const onClassSelectChange = (newKelas: string) => {
  if (hasChanges.value) {
    Confirm?.show(
      "Perubahan Belum Disimpan",
      "Anda memiliki perubahan jadwal yang belum disimpan di kelas ini. Apakah Anda yakin ingin berpindah kelas dan membuang perubahan tersebut?",
      "Ya, Pindah & Buang",
      "Batal",
      () => {
        selectedAllocationForPlacement.value = null;
        isSlotEditMode.value = false;
        selectedKelas.value = newKelas;
        loadClassSchedules(newKelas);
      },
      () => {},
    );
  } else {
    selectedAllocationForPlacement.value = null;
    isSlotEditMode.value = false;
    selectedKelas.value = newKelas;
    loadClassSchedules(newKelas);
  }
};

const currentClassAllocations = computed(() => {
  if (!selectedKelas.value) return [];
  return (alokasiData.value || []).filter(
    (alloc: any) => alloc.kelas_id === selectedKelas.value,
  );
});

const getAllocatedCount = (allocId: any) => {
  return localSchedules.value.filter(
    (sch) => sch.alokasi_id === Number(allocId),
  ).length;
};

const getScheduleAt = (day: string, hour: number) => {
  return localSchedules.value.find(
    (sch) => sch.hari === day && Number(sch.jam_ke) === hour,
  );
};

const getMapelName = (id: any) => {
  const mapel = (kurikulumData.value || []).find((m: any) => m.id === Number(id));
  return mapel ? mapel.nama_mapel : `Mapel ID: ${id}`;
};

const getGuruName = (id: any) => {
  const guru = (gtkData.value || []).find((g: any) => g.id === Number(id));
  return guru ? guru.nama_lengkap : `Guru ID: ${id}`;
};

const handleSelectAllocation = (alloc: any) => {
  if (!isAdmin.value) return;

  if (getAllocatedCount(alloc.id) >= alloc.jam_mengajar) {
    Notify?.warning?.(
      `Alokasi jam pelajaran untuk ${getMapelName(alloc.mapel_id)} sudah terpenuhi.`,
    );
    return;
  }

  if (selectedAllocationForPlacement.value?.id === alloc.id) {
    selectedAllocationForPlacement.value = null;
  } else {
    selectedAllocationForPlacement.value = alloc;
  }
};

const handleSlotClick = (day: string, hour: number) => {
  if (!isAdmin.value) return;

  if (isSlotDisabled(day, hour)) {
    Notify?.warning?.('Sel ini telah dinonaktifkan. Aktifkan terlebih dahulu melalui mode "Atur Batas Jam".');
    return;
  }

  if (!selectedAllocationForPlacement.value) {
    Notify?.warning?.(
      "Pilih mata pelajaran & guru terlebih dahulu pada panel Sisa Alokasi di sebelah kiri.",
    );
    return;
  }

  const allocation = selectedAllocationForPlacement.value;

  const teacherConflict =
    (jadwalData.value || [])
      .filter((sch: any) => sch.kelas_id !== selectedKelas.value)
      .find(
        (sch: any) =>
          sch.hari === day &&
          Number(sch.jam_ke) === hour &&
          Number(sch.guru_id) === Number(allocation.guru_id),
      ) ||
    localSchedules.value.find(
      (sch) =>
        sch.hari === day &&
        Number(sch.jam_ke) === hour &&
        Number(sch.guru_id) === Number(allocation.guru_id),
    );

  if (teacherConflict) {
    Notify?.failure?.(
      `Tabrakan Guru! ${getGuruName(allocation.guru_id)} sudah mengajar di kelas ${teacherConflict.kelas_id} pada hari ${day} jam ke-${hour}.`,
    );
    return;
  }

  const currentCount = getAllocatedCount(allocation.id);
  if (currentCount >= allocation.jam_mengajar) {
    Notify?.failure?.(
      `Batas jam pelajaran untuk ${getMapelName(allocation.mapel_id)} di kelas ini sudah terpenuhi.`,
    );
    selectedAllocationForPlacement.value = null;
    return;
  }

  const newSlot = {
    id: `temp_${Date.now()}_${Math.random()}`,
    alokasi_id: Number(allocation.id),
    kelas_id: selectedKelas.value,
    guru_id: Number(allocation.guru_id),
    mapel_id: Number(allocation.mapel_id),
    hari: day,
    jam_ke: Number(hour),
  };

  localSchedules.value.push(newSlot);

  if (currentCount + 1 >= allocation.jam_mengajar) {
    selectedAllocationForPlacement.value = null;
    Notify?.success?.(
      `Jadwal ditambahkan ke draft. Alokasi untuk ${getMapelName(allocation.mapel_id)} telah terpenuhi!`,
    );
  } else {
    Notify?.success?.(
      `Jadwal ${getMapelName(allocation.mapel_id)} ditambahkan ke draft.`,
    );
  }
};

const handleRemoveSlot = (slot: any) => {
  if (!isAdmin.value) return;
  localSchedules.value = localSchedules.value.filter((s) => s.id !== slot.id);
  Notify?.info?.(`Jadwal ${getMapelName(slot.mapel_id)} dikeluarkan dari draft.`);
};

// Auto generate schedule using backtracking solver with block constraints
const autoGenerateSchedule = () => {
  if (!selectedKelas.value) return;
  if (!isAdmin.value) return;

  if (currentClassAllocations.value.length === 0) {
    Notify?.warning?.(
      "Belum ada alokasi jam mengajar di kelas ini. Silakan atur di menu Alokasi Jam terlebih dahulu.",
    );
    return;
  }

  const blocksToSchedule: any[] = [];

  currentClassAllocations.value.forEach((alloc: any) => {
    let jp = Number(alloc.jam_mengajar);
    const alokasiId = Number(alloc.id);
    const guruId = Number(alloc.guru_id);
    const mapelId = Number(alloc.mapel_id);

    if (jp >= 4) {
      blocksToSchedule.push({
        alokasi_id: alokasiId,
        guru_id: guruId,
        mapel_id: mapelId,
        size: 4,
        type: "morning_block",
      });
      jp -= 4;
    }

    while (jp >= 2) {
      blocksToSchedule.push({
        alokasi_id: alokasiId,
        guru_id: guruId,
        mapel_id: mapelId,
        size: 2,
        type: "double_block",
      });
      jp -= 2;
    }

    if (jp === 1) {
      blocksToSchedule.push({
        alokasi_id: alokasiId,
        guru_id: guruId,
        mapel_id: mapelId,
        size: 1,
        type: "single_block",
      });
    }
  });

  blocksToSchedule.sort((a, b) => b.size - a.size);

  const grid: Record<string, any> = {};
  days.forEach((day) => {
    for (let hour = 1; hour <= maxHours; hour++) {
      if (isSlotDisabled(day, hour)) {
        grid[`${day}_${hour}`] = 'DISABLED';
      } else {
        grid[`${day}_${hour}`] = null;
      }
    }
  });

  const isTeacherConflictingExternally = (day: string, hour: number, guruId: number) => {
    return (jadwalData.value || [])
      .filter((sch: any) => sch.kelas_id !== selectedKelas.value)
      .some(
        (sch: any) =>
          sch.hari === day &&
          Number(sch.jam_ke) === hour &&
          Number(sch.guru_id) === guruId,
      );
  };

  let iterations = 0;
  const MAX_ITERATIONS = 50000;
  let searchLimitExceeded = false;

  const solve = (blockIndex: number): boolean => {
    iterations++;
    if (iterations > MAX_ITERATIONS) {
      searchLimitExceeded = true;
      return false;
    }

    if (blockIndex >= blocksToSchedule.length) {
      return true;
    }

    const block = blocksToSchedule[blockIndex];

    const candidates: { day: string; startHour: number }[] = [];
    if (block.size === 4) {
      days.forEach((day) => {
        candidates.push({ day, startHour: 1 });
      });
    } else if (block.size === 2) {
      days.forEach((day) => {
        candidates.push({ day, startHour: 1 });
        candidates.push({ day, startHour: 3 });
        candidates.push({ day, startHour: 5 });
        candidates.push({ day, startHour: 7 });
        candidates.push({ day, startHour: 2 });
        candidates.push({ day, startHour: 4 });
        candidates.push({ day, startHour: 6 });
      });
    } else {
      days.forEach((day) => {
        for (let h = 1; h <= maxHours; h++) {
          candidates.push({ day, startHour: h });
        }
      });
    }

    for (let c = 0; c < candidates.length; c++) {
      const { day, startHour } = candidates[c];

      let free = true;
      for (let h = 0; h < block.size; h++) {
        const hour = startHour + h;
        if (grid[`${day}_${hour}`] !== null) {
          free = false;
          break;
        }
      }
      if (!free) continue;

      let conflict = false;
      for (let h = 0; h < block.size; h++) {
        const hour = startHour + h;
        if (isTeacherConflictingExternally(day, hour, block.guru_id)) {
          conflict = true;
          break;
        }
      }
      if (conflict) continue;

      let currentHoursOnDay = 0;
      for (let h = 1; h <= maxHours; h++) {
        const cell = grid[`${day}_${h}`];
        if (cell && cell !== 'DISABLED' && cell.mapel_id === block.mapel_id) {
          currentHoursOnDay++;
        }
      }

      const maxAllowedDailyHours = iterations < (MAX_ITERATIONS / 2) ? 2 : 4;
      if (block.size < 4 && currentHoursOnDay + block.size > maxAllowedDailyHours) {
        continue;
      }

      for (let h = 0; h < block.size; h++) {
        const hour = startHour + h;
        grid[`${day}_${hour}`] = block;
      }

      if (solve(blockIndex + 1)) return true;

      for (let h = 0; h < block.size; h++) {
        const hour = startHour + h;
        grid[`${day}_${hour}`] = null;
      }
    }

    return false;
  };

  const success = solve(0);

  if (success) {
    const newSchedules: any[] = [];
    Object.keys(grid).forEach((key) => {
      const item = grid[key];
      if (item && item !== 'DISABLED') {
        const [day, hourStr] = key.split("_");
        const hour = Number(hourStr);
        newSchedules.push({
          id: `temp_${Date.now()}_${Math.random()}`,
          alokasi_id: item.alokasi_id,
          kelas_id: selectedKelas.value,
          guru_id: item.guru_id,
          mapel_id: item.mapel_id,
          hari: day,
          jam_ke: hour,
        });
      }
    });

    localSchedules.value = newSchedules;
    Notify?.success?.("Jadwal berhasil digenerate secara otomatis ke draft!");
  } else {
    if (searchLimitExceeded) {
      Notify?.failure?.(
        "Gagal mengenerate jadwal. Batas pencarian terlampaui (terlalu banyak tabrakan jadwal atau batasan terlalu ketat). Silakan atur manual atau kurangi batasan.",
      );
    } else {
      Notify?.failure?.(
        "Gagal mengenerate jadwal secara otomatis. Terjadi tabrakan jadwal guru yang tidak dapat dihindari.",
      );
    }
  }
};

const discardChanges = () => {
  localSchedules.value = JSON.parse(JSON.stringify(dbSchedules.value));
  disabledSlots.value = new Set(dbDisabledSlots.value);
  selectedAllocationForPlacement.value = null;
  isSlotEditMode.value = false;
  Notify?.info?.("Perubahan draft dibatalkan.");
};

const saveChanges = async () => {
  if (!selectedKelas.value) return;
  isSavingChanges.value = true;

  try {
    const deletes: any[] = [];
    dbSchedules.value.forEach((db: any) => {
      const local = localSchedules.value.find(
        (l: any) => l.hari === db.hari && Number(l.jam_ke) === Number(db.jam_ke),
      );

      if (!local || Number(local.alokasi_id) !== Number(db.alokasi_id)) {
        deletes.push(db);
      }
    });

    const inserts: any[] = [];
    localSchedules.value.forEach((local: any) => {
      if (String(local.id).startsWith("temp_")) {
        const hasDbEquivalent = dbSchedules.value.some(
          (db: any) =>
            db.hari === local.hari &&
            Number(db.jam_ke) === Number(local.jam_ke) &&
            Number(db.alokasi_id) === Number(local.alokasi_id),
        );
        if (!hasDbEquivalent) {
          inserts.push(local);
        }
      }
    });

    const disabledSlotDeletes: any[] = [];
    const disabledSlotInserts: any[] = [];

    if (hasDisabledSlotChanges.value) {
      const dbSlotRecords = (disabledSlotsData.value || []).filter(
        (s: any) => s.kelas_id === selectedKelas.value,
      );
      for (const record of dbSlotRecords) {
        const key = `${record.hari}_${record.jam_ke}`;
        if (!disabledSlots.value.has(key)) {
          disabledSlotDeletes.push(record);
        }
      }

      for (const key of disabledSlots.value) {
        if (!dbDisabledSlots.value.has(key)) {
          const [hari, jamKe] = key.split("_");
          disabledSlotInserts.push({
            tahun_pelajaran: selectedTapel.value,
            semester: selectedSemester.value,
            kelas_id: selectedKelas.value,
            hari,
            jam_ke: Number(jamKe),
          });
        }
      }
    }

    for (const item of deletes) {
      await deleteFromApi("jadwal_pelajaran", item.id);
    }

    for (const item of inserts) {
      await postToApi("jadwal_pelajaran", {
        tahun_pelajaran: selectedTapel.value,
        semester: selectedSemester.value,
        alokasi_id: Number(item.alokasi_id),
        kelas_id: item.kelas_id,
        guru_id: Number(item.guru_id),
        mapel_id: Number(item.mapel_id),
        hari: item.hari,
        jam_ke: Number(item.jam_ke),
      });
    }

    for (const item of disabledSlotDeletes) {
      await deleteFromApi("jadwal_slot_disabled", item.id);
    }

    for (const item of disabledSlotInserts) {
      await postToApi("jadwal_slot_disabled", item);
    }

    Notify?.success?.("Semua perubahan jadwal berhasil disimpan ke database!");

    await Promise.all([
      refreshJadwal("jadwal_pelajaran", {
        tahun_pelajaran: selectedTapel.value,
        semester: selectedSemester.value,
      }),
      loadDisabledSlots("jadwal_slot_disabled", true, {
        tahun_pelajaran: selectedTapel.value,
        semester: selectedSemester.value,
      }),
    ]);

    isSlotEditMode.value = false;
    loadClassSchedules(selectedKelas.value);
  } catch (err) {
    console.error("Gagal menyimpan perubahan jadwal:", err);
    Notify?.failure?.("Gagal menyimpan beberapa perubahan. Silakan coba kembali.");
  } finally {
    isSavingChanges.value = false;
  }
};

const reloadPeriodData = async (force: boolean = false) => {
  const params = {
    tahun_pelajaran: selectedTapel.value,
    semester: selectedSemester.value,
  };
  await Promise.all([
    loadKurikulum("kurikulum", force, params),
    loadAlokasi("alokasi_jam", force, params),
    loadJadwal("jadwal_pelajaran", force, params),
    loadDisabledSlots("jadwal_slot_disabled", force, params),
  ]);
  if (selectedKelas.value) {
    loadClassSchedules(selectedKelas.value);
  }
};

watch([selectedTapel, selectedSemester], () => {
  selectedAllocationForPlacement.value = null;
  reloadPeriodData(false);
});

onMounted(() => {
  loadKelas("data_kelas");
  loadGtk("data_gtk");
  reloadPeriodData(false);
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

.slot-disabled-bg {
  background: repeating-linear-gradient(
    -45deg,
    rgba(245, 158, 11, 0.05),
    rgba(245, 158, 11, 0.05) 4px,
    rgba(245, 158, 11, 0.1) 4px,
    rgba(245, 158, 11, 0.1) 8px
  );
}
</style>
