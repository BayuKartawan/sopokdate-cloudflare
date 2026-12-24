<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
    <!-- Header -->
    <PageHeader
      title="Pengisian EDM"
      subtitle="Evaluasi Diri Madrasah berbasis indikator budaya mutu madrasah"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'EDM' },
        { label: 'Pengisian' },
      ]"
    >
      <template #actions>
        <BaseButton v-if="juknisUrl" text="Lihat Juknis" variant="secondary" size="sm" @click="showJuknisModal = true">
          <template #icon>
            <BookOpen class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>
      </template>
    </PageHeader>

    <!-- Loading -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 rounded-2xl border theme-border theme-bg-surface">
      <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2.5" />
      <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">Memuat data pengisian EDM...</p>
    </div>

    <template v-else>
      <!-- No Bagian -->
      <div
        v-if="!myBagian && !isAdmin"
        class="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border theme-border theme-bg-surface"
      >
        <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
          <UsersRound class="w-7 h-7" />
        </div>
        <h2 class="text-base font-bold text-slate-900 dark:text-white mb-1">
          Anda Belum Masuk Bagian EDM
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
          Hubungi admin madrasah untuk pembagian tim evaluator pada tahun anggaran {{ activeTahun?.tahun || '' }}.
        </p>
      </div>

      <template v-else>
        <!-- Bagian Anda Card -->
        <div
          v-if="myBagian"
          class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-6 shadow-xs space-y-5"
        >
          <!-- Header: Badge Kode & Judul Bagian -->
          <div class="flex items-start gap-3.5 sm:gap-4">
            <span
              class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-base sm:text-lg font-extrabold text-white flex items-center justify-center shrink-0 shadow-xs"
              :class="bagianColor(getBagianCode(myBagian))"
            >
              {{ getBagianCode(myBagian) }}
            </span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  Tim Bagian Anda
                </span>
                <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                  {{ getBagianFullName(getBagianCode(myBagian)) }}
                </h2>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {{ myBagian.anggota?.length || 0 }} anggota tim · {{ myIndikatorCount }} indikator evaluasi
              </p>
            </div>
          </div>

          <!-- Anggota List -->
          <div class="p-3.5 sm:p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border theme-border">
            <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Anggota Tim Penilai
            </p>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="a in myBagian.anggota"
                :key="a.gtk_id"
                class="text-xs px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 font-medium transition-colors border"
                :class="a.gtk_id === myGtkId
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-bold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 theme-border'"
              >
                <span>{{ a.nama_lengkap }}</span>
                <span v-if="a.gtk_id === myGtkId" class="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-600 text-white font-bold">
                  Anda
                </span>
              </span>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-700 dark:text-slate-300">Progres Pengisian Instrumen</span>
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {{ myProgress }}%
              </span>
            </div>
            <div class="w-full h-2 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <div
                class="h-2 rounded-full bg-emerald-500 transition-all duration-500"
                :style="{ width: myProgress + '%' }"
              ></div>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">
              {{ myAnsweredCount }} dari {{ myIndikatorCount }} pertanyaan telah dijawab oleh tim bagian Anda
            </p>
          </div>

          <!-- Action Button -->
          <div class="pt-2">
            <BaseButton
              :to="`/edm/isi/${getBagianCode(myBagian)}`"
              :text="myAnsweredCount > 0 ? 'Lanjutkan Pengisian Bagian' : 'Mulai Pengisian Bagian'"
              variant="primary"
              size="md"
              class="w-full sm:w-auto"
            >
              <template #icon>
                <PenLine class="w-4 h-4" />
              </template>
            </BaseButton>
          </div>
        </div>

        <!-- Admin: Pilih bagian untuk diisi/preview -->
        <div v-if="isAdmin" class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-6 shadow-xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b theme-border">
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">
                Seluruh Bagian Evaluasi (Akses Administrator)
              </h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Buka instrumen untuk meninjau atau membantu pengisian skor seluruh bagian
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <NuxtLink
              v-for="b in EDM_BAGIAN_LIST"
              :key="b.code"
              :to="`/edm/isi/${b.code}`"
              class="flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-surface hover:border-emerald-500/40 hover:shadow-sm transition-all group cursor-pointer"
            >
              <span
                class="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0 group-hover:scale-105 transition-transform mt-0.5 shadow-2xs"
                :class="bagianColor(b.code)"
              >
                {{ b.code }}
              </span>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                  {{ b.name }}
                </p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {{ indikatorCount[b.code] || 0 }} indikator penilaian
                </p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </template>
    </template>

    <!-- Modal Juknis EDM (PDF) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showJuknisModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs"
          @click.self="showJuknisModal = false"
        >
          <div
            class="w-full max-w-4xl rounded-2xl border theme-border theme-bg-surface shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Header Modal -->
            <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <BookOpen class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    Petunjuk Teknis (Juknis) EDM
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {{ juknisFileName || 'Juknis EDM.pdf' }}
                    {{ activeTahun?.tahun ? `· TA ${activeTahun.tahun}` : '' }}
                  </p>
                </div>
              </div>
              <BaseButton
                icon-only
                size="sm"
                variant="ghost"
                title="Tutup"
                @click="showJuknisModal = false"
              >
                <template #icon>
                  <X class="w-4 h-4 text-slate-400" />
                </template>
              </BaseButton>
            </div>

            <!-- Content PDF Preview -->
            <div class="flex-1 overflow-auto p-3 sm:p-5 bg-slate-100/80 dark:bg-slate-950/60">
              <iframe
                v-if="juknisUrl"
                :src="juknisUrl"
                :title="juknisFileName || 'Juknis EDM'"
                class="w-full h-[65vh] rounded-xl border theme-border bg-white"
              ></iframe>
              <div
                v-else
                class="p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400"
              >
                Belum ada file PDF petunjuk teknis untuk tahun anggaran ini.
              </div>
            </div>

            <!-- Footer Modal -->
            <div class="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <BaseButton
                v-if="juknisUrl"
                :href="juknisUrl"
                target="_blank"
                variant="soft"
                size="sm"
                text="Buka di Tab Baru / Unduh"
              >
                <template #icon><ExternalLink class="w-3.5 h-3.5" /></template>
              </BaseButton>
              <span v-else></span>
              <BaseButton text="Tutup" variant="secondary" size="md" @click="showJuknisModal = false" />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useEdm, EDM_BAGIAN_LIST } from "~/composables/edm/useEdm";
import type { BagianGuru, EdmInstrumen } from "~/composables/edm/useEdm";
import { UsersRound, BookOpen, PenLine, X, Loader2, ExternalLink } from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";

const {
  isLoading, listTahun, selectedTahunId, activeTahun,
  fetchTahunAnggaran, fetchBagian, fetchInstrumen, fetchIndikator, fetchJawaban,
  getJuknisDownloadUrl,
} = useEdm();

const showJuknisModal = ref<boolean>(false);

const isAdmin = computed<boolean>(() => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("user-role") === "admin";
});

const myGtkId = computed<number | null>(() => {
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem("user-gtk-id");
  return id ? parseInt(id) : null;
});

const bagianList = ref<BagianGuru[]>([]);
const indikatorCount = ref<Record<string, number>>({});
const myAnsweredCount = ref<number>(0);
const juknisUrl = ref<string>("");
const juknisFileName = ref<string>("");

const getBagianCode = (b: BagianGuru): string => {
  return b?.nama_bagian || b?.nama_kelompok || "A";
};

const getBagianFullName = (code: string): string => {
  const meta = EDM_BAGIAN_LIST.find((m) => m.code === code);
  return meta ? meta.name : `Bagian ${code}`;
};

const myBagian = computed<BagianGuru | null>(() => {
  if (!myGtkId.value) return null;
  return bagianList.value.find((b) =>
    b.anggota?.some((a) => a.gtk_id === myGtkId.value)
  ) || null;
});

const myIndikatorCount = computed<number>(() => {
  if (!myBagian.value) return 0;
  return indikatorCount.value[getBagianCode(myBagian.value)] || 0;
});

const myProgress = computed<number>(() => {
  if (myIndikatorCount.value === 0) return 0;
  return Math.round((myAnsweredCount.value / myIndikatorCount.value) * 100);
});

const bagianColor = (name: string): string => {
  const c: Record<string, string> = {
    A: "bg-blue-600",
    B: "bg-emerald-600",
    C: "bg-amber-600",
    D: "bg-violet-600",
    E: "bg-rose-600",
  };
  return c[name] || "bg-slate-600";
};

onMounted(async () => {
  await fetchTahunAnggaran();
  if (!selectedTahunId.value) return;

  const tahunId = selectedTahunId.value;
  const currentTahun = listTahun.value.find((t) => t.id === tahunId);
  if (currentTahun?.juknis_r2_key) {
    juknisUrl.value = getJuknisDownloadUrl(currentTahun.juknis_r2_key);
    juknisFileName.value = currentTahun.juknis_file_name || "Juknis EDM.pdf";
  } else {
    juknisUrl.value = "";
    juknisFileName.value = "";
  }

  bagianList.value = await fetchBagian(tahunId);

  const counts: Record<string, number> = {};
  fetchInstrumen().forEach((item: EdmInstrumen) => {
    const code = item.kategori || "A";
    counts[code] = (counts[code] || 0) + 1;
  });
  indikatorCount.value = counts;

  // Count group answered (synced across all group members)
  if (myBagian.value) {
    const code = getBagianCode(myBagian.value);
    const bagianId = myBagian.value.id;
    const jawaban = await fetchJawaban(tahunId, code, bagianId);
    myAnsweredCount.value = jawaban.filter((j: { skor?: number | null }) => j.skor !== null && j.skor !== undefined).length;
  }
});
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
