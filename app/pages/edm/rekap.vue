<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
    <!-- Header -->
    <PageHeader
      title="Rekapitulasi EDM"
      subtitle="Ringkasan evaluasi, skor capaian budaya mutu, dan rekap poin per indikator madrasah"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'EDM' },
        { label: 'Rekapitulasi' },
      ]"
    />

    <!-- Loading -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 rounded-2xl border theme-border theme-bg-surface">
      <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2.5" />
      <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">Memuat data rekapitulasi EDM...</p>
    </div>

    <template v-else-if="rekapData">
      <!-- Overall Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-1">
          <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Instrumen Penilaian</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {{ rekapData.overall?.total_indikator || 26 }}
          </p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Tersebar di 5 Kategori Budaya Mutu (A–E)</p>
        </div>

        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-1">
          <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Tahun Anggaran Aktif</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {{ activeTahunVal }}
          </p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Evaluasi Diri Madrasah Berjalan</p>
        </div>

        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-1">
          <div class="flex items-center justify-between gap-2">
            <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">SKPM Tingkat Madrasah</p>
            <span
              class="text-[11px] font-bold px-2 py-0.5 rounded-full border"
              :class="kategoriMutuClass(rekapData.overall?.kategori_mutu)"
            >
              {{ rekapData.overall?.kategori_mutu || 'Belum Dinilai' }}
            </span>
          </div>
          <p class="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {{ formatSkpm(rekapData.overall?.skpm_madrasah ?? rekapData.overall?.persentase_skor_keseluruhan ?? 0) }}
          </p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 font-mono">SKPM = (∑ SKPM Aspek) / 5</p>
        </div>
      </div>

      <!-- Ringkasan Poin Per Bagian -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Ringkasan Poin Per Bagian
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Klik pada bagian untuk memfilter rincian indikator di bawah
            </p>
          </div>
          <button
            v-if="selectedBagianFilter"
            type="button"
            @click="selectedBagianFilter = ''"
            class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Tampilkan Semua Bagian
          </button>
        </div>

        <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
          <!-- Mobile Card View (< sm) -->
          <div class="block sm:hidden divide-y theme-border">
            <div
              v-for="b in getBagianSummaryList(rekapData)"
              :key="'mob-' + (b.id || b.nama_bagian)"
              class="p-4 transition-colors cursor-pointer"
              :class="selectedBagianFilter === getBagianCode(b) ? 'bg-emerald-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'"
              @click="selectedBagianFilter = selectedBagianFilter === getBagianCode(b) ? '' : getBagianCode(b)"
            >
              <!-- Section Top Bar: Badge & SKPM -->
              <div class="flex items-center justify-between gap-2 mb-2">
                <span
                  class="inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs shrink-0"
                  :class="bagianColor(getBagianCode(b))"
                >
                  Aspek {{ getBagianCode(b) }}
                </span>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span
                    class="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                    :class="kategoriMutuClass(b.kategori_mutu)"
                  >
                    {{ b.kategori_mutu || 'Belum Dinilai' }}
                  </span>
                  <span class="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                    {{ formatSkpm(b.skpm ?? b.persentase_skor ?? 0) }}
                  </span>
                </div>
              </div>

              <!-- Section Title (Full Width) -->
              <p class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed mb-3">
                {{ getBagianFullName(getBagianCode(b)) }}
              </p>

              <!-- Stats Breakdown Grid -->
              <div class="grid grid-cols-4 gap-2 text-center text-xs rounded-xl p-2.5 bg-slate-50/70 dark:bg-slate-900/40 border theme-border">
                <div>
                  <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">Terisi</p>
                  <p class="font-semibold text-slate-700 dark:text-slate-200 mt-0.5 font-mono">
                    {{ b.jumlah_jawaban || 0 }}/{{ b.jumlah_indikator || 0 }}
                  </p>
                </div>
                <div>
                  <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">Bobot</p>
                  <p class="font-semibold text-slate-700 dark:text-slate-200 mt-0.5 font-mono">
                    {{ b.total_bobot || 0 }}
                  </p>
                </div>
                <div>
                  <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">SPT</p>
                  <p class="font-semibold text-amber-600 dark:text-amber-400 mt-0.5 font-mono">
                    {{ b.spt ?? b.total_poin_didapat ?? 0 }}
                  </p>
                </div>
                <div>
                  <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400">STM</p>
                  <p class="font-semibold text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {{ b.stm ?? b.total_poin_maksimal ?? 0 }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Desktop / Tablet Table View (>= sm) -->
          <div class="hidden sm:block overflow-x-auto">
            <table class="w-full text-xs sm:text-sm min-w-160">
              <thead class="bg-slate-50/70 dark:bg-slate-900/40 border-b theme-border text-slate-600 dark:text-slate-300">
                <tr>
                  <th class="text-left px-4 py-3 font-semibold">Aspek Budaya Mutu</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">Terisi</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">Bobot</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">SPT</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">STM</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">SKPM Aspek</th>
                  <th class="text-center px-4 py-3 font-semibold whitespace-nowrap">Kategori</th>
                </tr>
              </thead>
              <tbody class="divide-y theme-border">
                <tr
                  v-for="b in getBagianSummaryList(rekapData)"
                  :key="b.id || b.nama_bagian"
                  class="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer"
                  :class="selectedBagianFilter === getBagianCode(b) ? 'bg-emerald-500/10' : ''"
                  @click="selectedBagianFilter = selectedBagianFilter === getBagianCode(b) ? '' : getBagianCode(b)"
                >
                  <td class="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-100">
                    <div class="flex items-start gap-2.5">
                      <span
                        class="inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-xs font-bold text-white shrink-0 mt-0.5 shadow-2xs"
                        :class="bagianColor(getBagianCode(b))"
                      >
                        Aspek {{ getBagianCode(b) }}
                      </span>
                      <span class="leading-snug font-bold">{{ getBagianFullName(getBagianCode(b)) }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3.5 text-center whitespace-nowrap text-slate-700 dark:text-slate-300 font-mono">
                    {{ b.jumlah_jawaban || 0 }} / {{ b.jumlah_indikator || 0 }}
                  </td>
                  <td class="px-4 py-3.5 text-center whitespace-nowrap text-slate-700 dark:text-slate-300 font-mono">
                    {{ b.total_bobot || 0 }}
                  </td>
                  <td class="px-4 py-3.5 text-center font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap font-mono">
                    {{ b.spt ?? b.total_poin_didapat ?? 0 }}
                  </td>
                  <td class="px-4 py-3.5 text-center whitespace-nowrap text-slate-500 dark:text-slate-400 font-mono">
                    {{ b.stm ?? b.total_poin_maksimal ?? 0 }}
                  </td>
                  <td class="px-4 py-3.5 text-center font-extrabold text-emerald-600 dark:text-emerald-400 text-sm sm:text-base whitespace-nowrap font-mono">
                    {{ formatSkpm(b.skpm ?? b.persentase_skor ?? 0) }}
                  </td>
                  <td class="px-4 py-3.5 text-center whitespace-nowrap">
                    <span
                      class="inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full border"
                      :class="kategoriMutuClass(b.kategori_mutu)"
                    >
                      {{ b.kategori_mutu || 'Belum Dinilai' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Per Indikator Detail Table -->
      <div class="space-y-3">
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          Detail Jawaban Per Instrumen
          <span v-if="selectedBagianFilter" class="text-sm font-normal text-slate-500 dark:text-slate-400">
            — Bagian {{ selectedBagianFilter }}: {{ getBagianFullName(selectedBagianFilter) }}
          </span>
        </h2>

        <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
          <div class="overflow-x-auto">
            <table class="w-full text-xs sm:text-sm">
              <thead class="bg-slate-50/70 dark:bg-slate-900/40 border-b theme-border text-slate-600 dark:text-slate-300">
                <tr>
                  <th class="text-left px-4 py-3 font-semibold w-24">Kode</th>
                  <th class="text-left px-4 py-3 font-semibold min-w-70">Pertanyaan Instrumen</th>
                  <th class="text-center px-4 py-3 font-semibold w-20">Bobot</th>
                  <th class="text-center px-4 py-3 font-semibold w-32">Skor (1–4)</th>
                  <th class="text-center px-4 py-3 font-semibold w-20">SPT</th>
                </tr>
              </thead>
              <tbody class="divide-y theme-border">
                <tr
                  v-for="ind in filteredIndikator"
                  :key="ind.kode_soal || ind.id"
                  class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td class="px-4 py-3 font-mono text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    <span
                      class="inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-xs font-bold text-white mr-1.5 shadow-2xs"
                      :class="bagianColor(getBagianCode(ind))"
                    >
                      {{ ind.kode_soal || ind.nomor_urut }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {{ ind.pertanyaan }}
                  </td>
                  <td class="px-4 py-3 text-center font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {{ ind.bobot ?? '-' }}
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span
                      v-if="ind.rata_rata_skor"
                      class="font-bold text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono"
                    >
                      Tingkat {{ ind.rata_rata_skor }}
                    </span>
                    <span v-else class="text-slate-400 dark:text-slate-500 text-xs">-</span>
                  </td>
                  <td class="px-4 py-3 text-center font-mono text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400">
                    {{ ind.spt ?? '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <!-- Empty State -->
    <div
      v-else
      class="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border theme-border theme-bg-surface"
    >
      <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
        <BarChart3 class="w-7 h-7" />
      </div>
      <p class="text-base font-bold text-slate-900 dark:text-white mb-1">Belum Ada Data Rekapitulasi</p>
      <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        Pilih tahun anggaran aktif pada menu EDM untuk melihat laporan capaian mutu.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useEdm, EDM_BAGIAN_LIST } from "~/composables/edm/useEdm";
import { BarChart3, Loader2 } from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";

interface RekapBagian {
  id?: number;
  nama_bagian?: string;
  nama_kelompok?: string;
  bagian_target?: string;
  kelompok_target?: string;
  jumlah_indikator?: number;
  jumlah_jawaban?: number;
  total_bobot?: number;
  stm?: number;
  spt?: number;
  skpm?: number;
  kategori_mutu?: string;
  total_poin_didapat?: number;
  total_poin_maksimal?: number;
  persentase_skor?: number;
}

interface RekapIndikator {
  id?: number;
  kode_soal?: string;
  nomor_urut?: number;
  pertanyaan: string;
  nama_bagian?: string;
  nama_kelompok?: string;
  bagian_target?: string;
  kelompok_target?: string;
  bobot?: number;
  spt?: number | null;
  rata_rata_skor?: number | null;
}

interface RekapData {
  overall?: {
    total_indikator?: number;
    stm_total?: number;
    spt_total?: number;
    skpm_madrasah?: number;
    kategori_mutu?: string;
    persentase_skor_keseluruhan?: number;
  };
  bagian?: RekapBagian[];
  kelompok?: RekapBagian[];
  per_indikator?: RekapIndikator[];
}

const {
  isLoading, listTahun, selectedTahunId, selectedTahunLabel, activeTahun,
  fetchTahunAnggaran, fetchRekap,
} = useEdm();

const rekapData = ref<RekapData | null>(null);
const selectedBagianFilter = ref<string>("");

const activeTahunVal = computed<number>(() => {
  const t = listTahun.value.find((item) => item.id === selectedTahunId.value);
  return t ? t.tahun : (activeTahun.value?.tahun || new Date().getFullYear());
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

const formatSkpm = (val: number): string => {
  return Number(val || 0).toFixed(1).replace(".", ",");
};

const kategoriMutuClass = (kategori?: string): string => {
  switch (kategori) {
    case "Sangat Baik":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    case "Baik":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
    case "Cukup":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
    case "Kurang":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
  }
};

const getBagianCode = (b: RekapBagian | RekapIndikator): string => {
  return b?.nama_bagian || b?.nama_kelompok || (b as RekapIndikator)?.bagian_target || (b as RekapIndikator)?.kelompok_target || "A";
};

const getBagianFullName = (code: string): string => {
  const meta = EDM_BAGIAN_LIST.find((m) => m.code === code);
  return meta ? (meta.title || meta.name.replace(/^Bagian\s+[A-Z]:\s*/i, "")) : "";
};

const getBagianSummaryList = (data: RekapData): RekapBagian[] => {
  return data?.bagian || data?.kelompok || [];
};

const filteredIndikator = computed<RekapIndikator[]>(() => {
  if (!rekapData.value?.per_indikator) return [];
  if (!selectedBagianFilter.value) return rekapData.value.per_indikator;
  return rekapData.value.per_indikator.filter(
    (ind) => getBagianCode(ind) === selectedBagianFilter.value
  );
});

const loadData = async (): Promise<void> => {
  if (!selectedTahunId.value) return;
  rekapData.value = await fetchRekap(selectedTahunId.value);
};

onMounted(async () => {
  await fetchTahunAnggaran();
  if (selectedTahunId.value) {
    await loadData();
  }
});
</script>
