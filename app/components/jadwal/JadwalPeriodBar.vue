<template>
  <div v-if="shouldRender" class="mb-5 print:hidden">
    <div
      :class="[
        'flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-xs',
        !isCurrentPeriod
          ? 'bg-amber-500/10 border-amber-500/25'
          : 'theme-bg-surface theme-border',
      ]"
    >
      <!-- Indikator Mode Arsip (hanya tampil saat bukan periode aktif) -->
      <div v-if="!isCurrentPeriod" class="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
        <Archive class="w-4 h-4 shrink-0" />
        <span>
          <strong>Mode Arsip</strong> — Menampilkan data periode
          <strong class="font-mono">{{ tahunPelajaran }} ({{ semester }})</strong>.
          Ubah periode melalui menu di sidebar.
        </span>
      </div>
      <div v-else class="text-xs theme-text-muted">
        Menampilkan periode aktif
        <strong class="theme-text font-mono">{{ tahunPelajaran }} ({{ semester }})</strong>
      </div>

      <!-- Clone Button -->
      <div v-if="allowClone && isAdmin" class="flex items-center gap-2 ml-auto">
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

const shouldRender = computed(() => {
  return !isCurrentPeriod.value || (props.allowClone && isAdmin.value);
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
    const res = await fetch("/api/jadwal/clone", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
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
