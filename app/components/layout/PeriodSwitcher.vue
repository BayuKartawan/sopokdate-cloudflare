<template>
  <div>
    <!-- Mode Collapsed (Sidebar Desktop Icon Only) -->
    <div v-if="collapsed" class="flex justify-center">
      <BaseButton
        icon-only
        size="sm"
        :variant="isArchiveMode ? 'warning-soft' : 'soft'"
        :title="`Periode: ${activeTapel} (${activeSemester})${isArchiveMode ? ' — Mode Arsip' : ' — Aktif'}`"
        aria-label="Pilih Tahun Pelajaran dan Semester"
        @click="openModal"
      >
        <template #icon>
          <Archive v-if="isArchiveMode" class="w-4 h-4" />
          <CalendarRange v-else class="w-4 h-4" />
        </template>
      </BaseButton>
    </div>

    <!-- Mode Expanded (Sidebar Desktop & Mobile Menu) -->
    <div
      v-else
      role="button"
      tabindex="0"
      @click="openModal"
      @keydown.enter.prevent="openModal"
      @keydown.space.prevent="openModal"
      :class="[
        'w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-200 cursor-pointer select-none',
        isArchiveMode
          ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/50'
          : 'bg-slate-50/70 dark:bg-slate-900/40 theme-border hover:border-emerald-500/40',
      ]"
      :title="`Klik untuk mengganti periode (${activeTapel} - ${activeSemester})`"
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <div
            :class="[
              'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border',
              isArchiveMode
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
            ]"
          >
            <Archive v-if="isArchiveMode" class="w-3.5 h-3.5" />
            <CalendarRange v-else class="w-3.5 h-3.5" />
          </div>
          <div class="min-w-0">
            <div class="text-xs font-bold theme-text-heading font-mono leading-tight truncate">
              {{ activeTapel }}
            </div>
            <div class="text-[11px] theme-text-muted leading-tight flex items-center gap-1.5 mt-0.5">
              <span>{{ activeSemester }}</span>
              <span>•</span>
              <span
                :class="
                  isArchiveMode
                    ? 'text-amber-700 dark:text-amber-400 font-semibold'
                    : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                "
              >
                {{ isArchiveMode ? 'Arsip' : 'Aktif' }}
              </span>
            </div>
          </div>
        </div>
        <ChevronsUpDown class="w-3.5 h-3.5 theme-text-muted shrink-0" />
      </div>
    </div>

    <!-- Modal Pemilih Periode -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showModal"
          class="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60"
          @click.self="showModal = false"
        >
          <div class="w-full max-w-sm rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden">
            <!-- Header -->
            <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                  <CalendarRange class="w-4 h-4" />
                </div>
                <div>
                  <h3 class="text-sm font-bold theme-text-heading leading-tight">
                    Periode Akademik
                  </h3>
                  <p class="text-[11px] theme-text-muted leading-tight mt-0.5">
                    Berlaku untuk sesi Anda saat ini
                  </p>
                </div>
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showModal = false">
                <template #icon>
                  <X class="w-4 h-4 text-slate-500" />
                </template>
              </BaseButton>
            </div>

            <!-- Body -->
            <div class="p-5 space-y-4">
              <div
                v-if="isArchiveMode"
                class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2"
              >
                <Archive class="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Anda sedang membuka <strong>Mode Arsip</strong>. Periode aktif resmi madrasah adalah
                  <strong>{{ defaultActiveTapel }} ({{ defaultActiveSemester }})</strong>.
                </span>
              </div>
              <div
                v-else
                class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2"
              >
                <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Periode aktif resmi madrasah saat ini:
                  <strong>{{ defaultActiveTapel }} ({{ defaultActiveSemester }})</strong>.
                </span>
              </div>

              <div class="space-y-3">
                <div>
                  <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
                    Tahun Pelajaran
                  </label>
                  <SearchableSelect
                    v-model="draftTapel"
                    :options="tapelOptions"
                    size="sm"
                    placeholder="Pilih Tahun Pelajaran"
                    search-placeholder="Cari tahun..."
                  />
                </div>

                <div>
                  <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
                    Semester
                  </label>
                  <SearchableSelect
                    v-model="draftSemester"
                    :options="semesterOptions"
                    size="sm"
                    placeholder="Pilih Semester"
                    search-placeholder="Cari semester..."
                  />
                </div>
              </div>

              <div v-if="isArchiveMode" class="pt-1">
                <BaseButton
                  text="Kembali ke Periode Aktif"
                  variant="soft"
                  size="sm"
                  class="w-full justify-center"
                  @click="handleReset"
                >
                  <template #icon>
                    <RotateCcw class="w-3.5 h-3.5" />
                  </template>
                </BaseButton>
              </div>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-end gap-2 px-5 py-3.5 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <BaseButton text="Batal" variant="secondary" size="sm" @click="showModal = false" />
              <BaseButton text="Terapkan" variant="primary" size="sm" @click="handleApply">
                <template #icon>
                  <Check class="w-3.5 h-3.5" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  Archive,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  RotateCcw,
  X,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { useMasterData } from "~/composables/data/useMasterData";

withDefaults(
  defineProps<{
    collapsed?: boolean;
  }>(),
  {
    collapsed: false,
  },
);

const {
  activeTapel,
  activeSemester,
  defaultActiveTapel,
  defaultActiveSemester,
  isArchiveMode,
  tapelOptions,
  setActivePeriod,
  resetToDefaultPeriod,
} = useAcademicYear();

const { initMasterData } = useMasterData();

const semesterOptions = [
  { label: "Ganjil", value: "Ganjil" },
  { label: "Genap", value: "Genap" },
];

const showModal = ref(false);
const draftTapel = ref("");
const draftSemester = ref("Ganjil");

const openModal = () => {
  draftTapel.value = activeTapel.value;
  draftSemester.value = activeSemester.value;
  showModal.value = true;
};

const handleApply = () => {
  if (!draftTapel.value || !draftSemester.value) return;
  setActivePeriod(draftTapel.value, draftSemester.value);
  showModal.value = false;
};

const handleReset = () => {
  resetToDefaultPeriod();
  draftTapel.value = activeTapel.value;
  draftSemester.value = activeSemester.value;
  showModal.value = false;
};

onMounted(() => {
  initMasterData();
});
</script>
