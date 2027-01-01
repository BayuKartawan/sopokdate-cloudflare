<template>
  <div class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 mb-5 shadow-xs print:hidden">
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <!-- Period Selectors -->
      <div class="flex flex-wrap items-end gap-3">
        <div class="w-40 sm:w-44">
          <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
            Tahun Pelajaran
          </label>
          <SearchableSelect
            :model-value="tahunPelajaran"
            :options="tapelOptions"
            size="sm"
            placeholder="Tahun Pelajaran"
            search-placeholder="Cari tahun..."
            @update:model-value="(val) => emit('update:tahunPelajaran', String(val || ''))"
          />
        </div>

        <div class="w-36 sm:w-40">
          <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
            Semester
          </label>
          <SearchableSelect
            :model-value="semester"
            :options="semesterOptions"
            size="sm"
            placeholder="Semester"
            search-placeholder="Cari semester..."
            @update:model-value="(val) => emit('update:semester', String(val || ''))"
          />
        </div>

        <div class="pb-1">
          <span
            v-if="isCurrentPeriod"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Periode Aktif
          </span>
          <span
            v-else
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
          >
            <Archive class="w-3 h-3" />
            Mode Arsip
          </span>
        </div>
      </div>

      <!-- Clone Button -->
      <div v-if="allowClone && isAdmin" class="flex items-center gap-2">
        <BaseButton
          text="Salin dari Semester Lain"
          variant="secondary"
          size="sm"
          title="Salin data alokasi/jadwal dari semester sebelumnya ke periode ini"
          @click="openCloneModal"
        >
          <template #icon>
            <Copy class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>
      </div>
    </div>

    <!-- Modal Salin Jadwal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showCloneModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          @click.self="showCloneModal = false"
        >
          <div class="w-full max-w-md rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden">
            <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                  <Copy class="w-4 h-4" />
                </div>
                <h3 class="text-sm sm:text-base font-bold theme-text-heading">
                  Salin Data Jadwal
                </h3>
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showCloneModal = false">
                <template #icon>
                  <X class="w-4 h-4 text-slate-500" />
                </template>
              </BaseButton>
            </div>

            <div class="p-5 space-y-4">
              <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                <template v-if="cloneMode === 'kurikulum'">
                  Menyalin <strong>kurikulum (mapel &amp; JP)</strong> ke periode target: <strong>{{ tahunPelajaran }} ({{ semester }})</strong>. Data pada periode sumber tidak akan berubah atau terhapus.
                </template>
                <template v-else>
                  Menyalin ke periode target: <strong>{{ tahunPelajaran }} ({{ semester }})</strong>. Data pada periode sumber tidak akan berubah atau terhapus.
                </template>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold theme-text mb-1.5">Dari Tahun Pelajaran</label>
                  <SearchableSelect
                    v-model="sourceTapel"
                    :options="tapelOptions"
                    size="sm"
                    placeholder="Pilih Tahun"
                    search-placeholder="Cari tahun..."
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold theme-text mb-1.5">Dari Semester</label>
                  <SearchableSelect
                    v-model="sourceSemester"
                    :options="semesterOptions"
                    size="sm"
                    placeholder="Pilih Semester"
                    search-placeholder="Cari semester..."
                  />
                </div>
              </div>

              <label class="flex items-start gap-2.5 text-xs theme-text-secondary cursor-pointer select-none">
                <input
                  v-model="overwriteTarget"
                  type="checkbox"
                  class="mt-0.5 w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                />
                <span>
                  Timpa data periode target jika sudah ada (jika tidak dicentang, hanya slot yang masih kosong yang akan disalin).
                </span>
              </label>
            </div>

            <div class="flex items-center justify-end gap-2 px-5 py-3.5 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <BaseButton
                text="Batal"
                variant="secondary"
                size="sm"
                :disabled="isCloning"
                @click="showCloneModal = false"
              />
              <BaseButton
                :text="isCloning ? 'Menyalin...' : 'Salin Sekarang'"
                variant="primary"
                size="sm"
                :loading="isCloning"
                :disabled="isCloning || (sourceTapel === tahunPelajaran && sourceSemester === semester)"
                @click="executeClone"
              >
                <template #icon>
                  <Copy class="w-3.5 h-3.5" />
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
import { ref, computed, onMounted } from "vue";
import { Archive, Copy, X } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { useMasterData } from "~/composables/data/useMasterData";
import { useNotiflix } from "~/composables/ui/useFeedback";

const props = withDefaults(
  defineProps<{
    tahunPelajaran: string;
    semester: string;
    allowClone?: boolean;
    cloneMode?: "all" | "kurikulum" | "alokasi" | "jadwal";
  }>(),
  {
    allowClone: false,
    cloneMode: "all",
  },
);

const emit = defineEmits<{
  (e: "update:tahunPelajaran", val: string): void;
  (e: "update:semester", val: string): void;
  (e: "cloned"): void;
}>();

const {
  defaultActiveTapel,
  defaultActiveSemester,
  tapelOptions: globalTapelOptions,
} = useAcademicYear();
const { initMasterData } = useMasterData();
const { Notify } = useNotiflix();

const isAdmin = computed(() => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("user-role") === "admin";
});

const isCurrentPeriod = computed(() => {
  return (
    props.tahunPelajaran === defaultActiveTapel.value &&
    props.semester === defaultActiveSemester.value
  );
});

const semesterOptions = [
  { label: "Ganjil", value: "Ganjil" },
  { label: "Genap", value: "Genap" },
];

const tapelOptions = computed(() => {
  const set = new Set<string>(globalTapelOptions.value.map((o) => o.value));
  if (props.tahunPelajaran) set.add(props.tahunPelajaran);

  return Array.from(set)
    .sort((a, b) => b.localeCompare(a))
    .map((tp) => ({ label: tp, value: tp }));
});

const showCloneModal = ref(false);
const isCloning = ref(false);
const sourceTapel = ref("");
const sourceSemester = ref<"Ganjil" | "Genap">("Ganjil");
const overwriteTarget = ref(false);

const openCloneModal = () => {
  // Default ke semester sebelumnya
  if (props.semester === "Genap") {
    sourceTapel.value = props.tahunPelajaran;
    sourceSemester.value = "Ganjil";
  } else {
    const parts = props.tahunPelajaran.split("/").map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0])) {
      sourceTapel.value = `${parts[0] - 1}/${parts[0]}`;
    } else {
      sourceTapel.value = props.tahunPelajaran;
    }
    sourceSemester.value = "Genap";
  }
  overwriteTarget.value = false;
  showCloneModal.value = true;
};

const executeClone = async () => {
  if (!sourceTapel.value || !sourceSemester.value) return;
  if (sourceTapel.value === props.tahunPelajaran && sourceSemester.value === props.semester) {
    Notify?.warning?.("Periode sumber dan target tidak boleh sama");
    return;
  }

  isCloning.value = true;
  try {
    const token = localStorage.getItem("user-token");
    const res = await fetch("/api/jadwal/clone", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        source_tahun_pelajaran: sourceTapel.value,
        source_semester: sourceSemester.value,
        target_tahun_pelajaran: props.tahunPelajaran,
        target_semester: props.semester,
        mode: props.cloneMode,
        overwrite: overwriteTarget.value,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.statusMessage || data.error || "Gagal menyalin data");
    }

    Notify?.success?.(data.message || "Data berhasil disalin!");
    showCloneModal.value = false;
    emit("cloned");
  } catch (err: any) {
    Notify?.failure?.(err.message || "Gagal menyalin data jadwal");
  } finally {
    isCloning.value = false;
  }
};

onMounted(() => {
  initMasterData();
});
</script>
