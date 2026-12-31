<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <PageHeader
        title="Penerimaan Honor BOS"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'BOS', to: '/bos/kuitansi' },
          { label: 'Penerimaan Honor' },
        ]"
      >
        <template #actions>
          <BaseButton
            variant="outline"
            text="Reset Data"
            title="Reset formulir ke data awal"
            @click="handleReset"
          />
          <BaseButton
            variant="solid"
            text="Cetak Landscape"
            title="Cetak dokumen dalam format landscape"
            @click="handlePrint"
          >
            <template #icon><Printer class="w-4 h-4" /></template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Sub-Navigation Tabs (Kwitansi, Nota Belanja & Penerimaan Honor) -->
      <div class="flex items-center justify-between gap-3 overflow-x-auto pb-1">
        <div class="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-800 shrink-0">
          <NuxtLink
            to="/bos/kuitansi"
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <Receipt class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Kwitansi</span>
          </NuxtLink>
          <NuxtLink
            to="/bos/nota"
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <StickyNote class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Nota Belanja</span>
          </NuxtLink>
          <NuxtLink
            to="/bos/penerimaan-honor"
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
          >
            <Banknote class="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            <span>Penerimaan Honor</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Formulir Data Penerimaan -->
      <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div class="flex items-center gap-2.5">
            <span class="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Banknote class="w-4 h-4" />
            </span>
            <span class="font-bold text-sm text-slate-900 dark:text-white">Formulir Data Penerimaan Honor</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">Format Cetak A4 Landscape</span>
        </div>
        <div class="p-6 space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <!-- Row 1: Jenis Honor (2 cols on desktop) -->
            <div class="sm:col-span-2 lg:col-span-2">
              <label :class="labelClass">Jenis Honor</label>
              <SearchableSelect
                v-model="form.jenisHonor"
                :options="jenisHonorOptions"
                placeholder="Pilih Jenis Honor"
                @change="onJenisHonorChange"
              />
              <!-- Input Manual Jika Pilih LAINNYA -->
              <div v-if="form.jenisHonor === 'LAINNYA (INPUT MANUAL)'" class="mt-2.5">
                <input
                  v-model="form.customJenisHonor"
                  type="text"
                  placeholder="Masukkan Jenis Honor Manual..."
                  :class="inputClass"
                />
              </div>
            </div>

            <div>
              <label :class="labelClass">Bulan Mulai</label>
              <SearchableSelect
                v-model="form.bulanMulai"
                :options="bulanOptions"
                placeholder="Pilih Bulan"
              />
            </div>

            <div>
              <label :class="labelClass">Bulan Selesai</label>
              <SearchableSelect
                v-model="form.bulanSelesai"
                :options="bulanOptions"
                placeholder="Pilih Bulan"
              />
            </div>

            <div>
              <label :class="labelClass">Tanggal Cetak</label>
              <input
                v-model="form.tanggal"
                type="date"
                :min="dateRange.min"
                :max="dateRange.max"
                :class="inputClass"
              />
            </div>

            <div>
              <label :class="labelClass">Tinggi Baris Dokumen</label>
              <SearchableSelect
                v-model="form.tinggiBaris"
                :options="tinggiBarisOptions"
                placeholder="Pilih Tinggi"
              />
            </div>
          </div>

          <!-- Daftar Penerima Section -->
          <div class="space-y-3 pt-2">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>Daftar Penerima Honor</span>
                <span
                  v-if="canAddRecipient"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                >
                  {{ form.penerimaList.length }} Orang
                </span>
              </h3>
              <div class="flex items-center gap-2">
                <BaseButton
                  v-if="canAddRecipient"
                  text="Tambah Semua GTK"
                  size="sm"
                  variant="outline"
                  title="Tambah seluruh GTK terdaftar sebagai penerima"
                  @click="addAllGtk"
                >
                  <template #icon><Users class="w-3.5 h-3.5 text-blue-500" /></template>
                </BaseButton>
                <BaseButton
                  v-if="canAddRecipient"
                  text="Tambah Penerima"
                  size="sm"
                  variant="outline"
                  title="Tambah satu baris penerima baru"
                  @click="addPenerima"
                >
                  <template #icon><Plus class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </div>
            </div>

            <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="text-left text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
                    <th class="py-3 pl-3 w-12">No</th>
                    <th class="py-3 px-2">Nama Penerima</th>
                    <th v-if="isHonorGuru" class="py-3 px-2 w-24 text-center">
                      Jam/Bln
                    </th>
                    <th class="py-3 px-2 w-44">Satuan (Rp)</th>
                    <th class="py-3 px-2 w-36">Total</th>
                    <th v-if="canAddRecipient" class="py-3 pr-3 w-12 text-right"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                  <tr
                    v-for="(p, idx) in form.penerimaList"
                    :key="idx"
                    class="group hover:bg-slate-50/60 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td class="py-2.5 pl-3 text-xs font-semibold text-slate-400 dark:text-slate-500">
                      {{ idx + 1 }}
                    </td>
                    <td class="py-2 px-2">
                      <SearchableSelect
                        v-model="p.nama"
                        :options="sortedGtkDataNames"
                        placeholder="Pilih Penerima"
                        search-placeholder="Cari nama GTK..."
                        @change="(val) => onGtkChangeName(val, idx)"
                      />
                    </td>
                    <td v-if="isHonorGuru" class="py-2 px-2">
                      <input
                        v-model.number="p.jamPerBulan"
                        type="number"
                        :class="inputClass"
                        class="py-1.5! text-xs! h-9! text-center font-mono"
                      />
                    </td>
                    <td class="py-2 px-2">
                      <input
                        v-model="p.satuanStr"
                        type="text"
                        placeholder="0"
                        :class="inputClass"
                        class="py-1.5! text-xs! h-9! font-mono"
                        @input="(e) => formatSatuan(e, idx)"
                      />
                    </td>
                    <td class="py-2 px-2">
                      <div class="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                        Rp {{ formatUang(calcPenerimaan(p)) }}
                      </div>
                    </td>
                    <td v-if="canAddRecipient" class="py-2 pr-3 text-right">
                      <BaseButton
                        v-if="form.penerimaList.length > 1"
                        icon-only
                        size="sm"
                        variant="ghost"
                        class="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Hapus penerima ini"
                        @click="removePenerima(idx)"
                      >
                        <template #icon><Trash2 class="w-3.5 h-3.5" /></template>
                      </BaseButton>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-4 border-t theme-border">
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Keseluruhan: <span class="font-bold text-slate-900 dark:text-white font-mono text-sm">Rp {{ formatUang(totalSemua) }}</span>
            </div>
            <div class="flex items-center gap-3 justify-end">
              <BaseButton variant="outline" text="Reset Data" title="Reset form ke data awal" @click="handleReset" />
              <BaseButton variant="solid" text="Cetak Landscape" title="Cetak dokumen dalam format landscape" @click="handlePrint">
                <template #icon><Printer class="w-4 h-4" /></template>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- Live Desk Preview -->
      <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div class="flex items-center gap-2">
            <span class="font-bold text-sm text-slate-900 dark:text-white">Live Desk Preview</span>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            A4 Landscape
          </span>
        </div>

        <!-- Mobile scroll hint -->
        <div class="flex items-center gap-1.5 px-4 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100/70 dark:bg-slate-800/60 border-b theme-border sm:hidden">
          <svg class="w-3.5 h-3.5 shrink-0 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          Geser ke kanan untuk melihat dokumen penuh
        </div>

        <div class="preview-scroll-area bg-slate-200/70 dark:bg-slate-950/70 backdrop-blur-xs" style="-webkit-overflow-scrolling: touch;">
          <div id="print-area" ref="printArea" class="bg-white text-black shadow-2xl print-page rounded-xs">
            <!-- Judul Atas -->
            <div class="honor-title">
              <div>
                PENERIMAAN HONOR DANA BOS TAHUN ANGGARAN {{ tahunAnggaran }}
              </div>
              <div>
                TAHUN PELAJARAN {{ tahunPelajaran }}
              </div>
            </div>

            <!-- Info Box (2 Columns) -->
            <div class="honor-info-grid">
              <div class="honor-info-col">
                <div class="honor-info-row">
                  <div class="honor-info-label">Nama Madrasah</div>
                  <div class="honor-info-value">: {{ form.namaMadrasah }}</div>
                </div>
                <div class="honor-info-row">
                  <div class="honor-info-label">Kecamatan</div>
                  <div class="honor-info-value">: {{ form.kecamatan }}</div>
                </div>
                <div class="honor-info-row">
                  <div class="honor-info-label">Kabupaten/Kota</div>
                  <div class="honor-info-value">: {{ form.kabupaten }}</div>
                </div>
              </div>
              <div class="honor-info-col">
                <div class="honor-info-row">
                  <div class="honor-info-label">Jenis Honor</div>
                  <div class="honor-info-value">
                    :
                    {{
                      form.jenisHonor === "LAINNYA (INPUT MANUAL)"
                        ? form.customJenisHonor || "HONOR ..."
                        : form.jenisHonor
                    }}
                  </div>
                </div>
                <div class="honor-info-row">
                  <div class="honor-info-label">Periode Bulan</div>
                  <div class="honor-info-value">: {{ periodeBulanText }}</div>
                </div>
              </div>
            </div>

            <!-- Tabel Data (Unified Template) -->
            <table class="print-table">
              <thead>
                <tr>
                  <th class="col-no">No</th>
                  <th :class="isHonorGuru ? 'col-nama-guru' : 'cell-text'">
                    Nama Lengkap
                  </th>
                  <th :class="isHonorGuru ? 'col-jabatan-guru' : 'cell-text'">
                    Jabatan
                  </th>
                  <th v-if="isHonorGuru" class="col-jam">
                    Jum. Jam/Bln
                  </th>
                  <th class="col-vol">Volume</th>
                  <th class="col-satuan">Satuan</th>
                  <th class="col-total">Jumlah Penerimaan</th>
                  <th class="col-ttd">Tanda Tangan</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(p, idx) in form.penerimaList"
                  :key="idx"
                  :class="(idx + 1) % 2 === 0 ? 'row-even' : ''"
                >
                  <td class="cell-center">
                    {{ idx + 1 }}
                  </td>
                  <td class="cell-text">{{ p.nama }}</td>
                  <td class="cell-text">{{ p.jabatan }}</td>
                  <td v-if="isHonorGuru" class="cell-center">
                    {{ p.jamPerBulan }}
                  </td>
                  <td class="cell-center">
                    {{ volume }}
                  </td>
                  <td class="cell-money">
                    <div class="money-flex">
                      <span>Rp</span>
                      <span>{{ formatUang(parseNum(p.satuanStr)) }}</span>
                    </div>
                  </td>
                  <td class="cell-money-bold">
                    <div class="money-flex">
                      <span>Rp</span>
                      <span>{{ formatUang(calcPenerimaan(p)) }}</span>
                    </div>
                  </td>
                  <td
                    class="sig-cell"
                    :style="{ height: rowHeightPx + 'px' }"
                  >
                    <div v-if="(idx + 1) % 2 !== 0" class="sig-num-odd">
                      {{ idx + 1 }}.
                    </div>
                    <div v-else class="sig-num-even">
                      {{ idx + 1 }}.
                    </div>
                  </td>
                </tr>
                <!-- Row Jumlah -->
                <tr class="row-total">
                  <td colspan="3" class="cell-center-pad">
                    Jumlah
                  </td>
                  <td v-if="isHonorGuru" class="cell-center">
                    {{ totalJam }}
                  </td>
                  <td class="cell-center">
                    {{ totalVolume }}
                  </td>
                  <td class="cell-money">
                    <div class="money-flex">
                      <span>Rp</span>
                      <span>{{ totalSatuanStr }}</span>
                    </div>
                  </td>
                  <td class="cell-money">
                    <div class="money-flex">
                      <span>Rp</span>
                      <span>{{ formatUang(totalSemua) }}</span>
                    </div>
                  </td>
                  <td class="sig-cell-last"></td>
                </tr>
              </tbody>
            </table>

            <!-- TTD -->
            <div class="honor-signatures">
              <!-- Kepala Madrasah -->
              <div class="honor-sig-box">
                <div>Mengetahui,</div>
                <div>Kepala Madrasah</div>
                <div class="honor-sig-space"></div>
                <div class="honor-sig-name">
                  {{ formatNameWithDegree(form.namaKamad) }}
                </div>
              </div>

              <!-- Bendahara -->
              <div class="honor-sig-box">
                <div>{{ form.tempat }}, {{ formatTanggal(form.tanggal) }}</div>
                <div class="honor-sig-role">Bendahara</div>
                <div class="honor-sig-space"></div>
                <div class="honor-sig-name">
                  {{ formatNameWithDegree(form.namaBendahara) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { Users, Plus, Trash2, Printer, Receipt, StickyNote, Banknote } from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useBosHonor } from "~/composables/utils/useBosHonor";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PageHeader from "~/components/ui/PageHeader.vue";

interface Penerima {
  nama: string;
  jabatan: string;
  jamPerBulan: number;
  satuanStr: string;
}

interface HonorForm {
  namaMadrasah: string;
  kecamatan: string;
  kabupaten: string;
  jenisHonor: string;
  customJenisHonor: string;
  bulanMulai: string;
  bulanSelesai: string;
  penerimaList: Penerima[];
  namaKamad: string;
  namaBendahara: string;
  tempat: string;
  tanggal: string;
  tinggiBaris: string;
}

const { cardData: gtkData, loadData } = useTableData();
const { jenisHonorOptions, bulanList } = useBosHonor();

const bulanOptions = computed<string[]>(() => bulanList.map((b: string) => b.toUpperCase()));
const tinggiBarisOptions: Array<{ label: string; value: string }> = [
  { label: "Kecil", value: "kecil" },
  { label: "Default", value: "default" },
  { label: "Besar", value: "besar" },
];
const now = new Date();

const labelClass = computed<string>(() => "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5");
const inputClass = computed<string>(() => "w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500");

const calculateSafeLastDay = (monthName: string, year: number): string => {
  const monthIdx = bulanList.findIndex((b: string) => b.toUpperCase() === monthName);
  if (monthIdx === -1) return "";

  // Gunakan 12:00 siang untuk menghindari masalah pergeseran tanggal saat manipulasi
  const date = new Date(year, monthIdx + 1, 0, 12, 0, 0);
  if (date.getDay() === 0) {
    // Jika hari Minggu (0)
    date.setDate(date.getDate() - 1); // Maka gunakan hari sebelumnya (Sabtu)
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getDefaultForm = (): HonorForm => ({
  namaMadrasah: "MI NW PENYENGGIR",
  kecamatan: "SIKUR",
  kabupaten: "LOMBOK TIMUR",
  jenisHonor: "HONOR OPERATOR MADRASAH",
  customJenisHonor: "",
  bulanMulai: "JULI",
  bulanSelesai: "OKTOBER",
  penerimaList: [
    {
      nama: "Bayu Kartawa, S.Kom.",
      jabatan: "Operator Madrasah",
      jamPerBulan: 1,
      satuanStr: "1.500.000",
    },
  ],
  namaKamad: "Abdul Halim, S.Pd.I",
  namaBendahara: "Erpahardiana, S.Pd",
  tempat: "Penyenggir",
  tanggal: calculateSafeLastDay("OKTOBER", new Date().getFullYear()),
  tinggiBaris: "default",
});

const form = ref<HonorForm>(getDefaultForm());

const isHonorGuru = computed<boolean>(
  () => form.value.jenisHonor === "HONOR GURU MADRASAH",
);

const canAddRecipient = computed<boolean>(() => {
  const singleTypes: string[] = [
    "HONOR OPERATOR MADRASAH",
    "HONOR BENDAHARA MADRASAH",
    "HONOR KEPALA MADRASAH",
  ];
  return !singleTypes.includes(form.value.jenisHonor);
});

const rowHeightPx = computed<number>(() => {
  if (form.value.tinggiBaris === "kecil") return 32;
  if (form.value.tinggiBaris === "besar") return 56;
  return 42;
});

// Fungsi Otomatis Tahun
const tahunAnggaran = computed<number>(() => {
  if (!form.value.tanggal) return now.getFullYear();
  return new Date(form.value.tanggal).getFullYear();
});

const tahunPelajaran = computed<string>(() => {
  if (!form.value.tanggal)
    return `${now.getFullYear()}/${now.getFullYear() + 1}`;
  const d = new Date(form.value.tanggal);
  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1-12

  return month >= 7 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
});

const periodeBulanText = computed<string>(() => {
  if (form.value.bulanMulai === form.value.bulanSelesai) {
    return `${form.value.bulanMulai} ${tahunAnggaran.value}`;
  }
  return `${form.value.bulanMulai} - ${form.value.bulanSelesai} ${tahunAnggaran.value}`;
});

const dateRange = computed<{ min: string; max: string }>(() => {
  const year = tahunAnggaran.value;
  const startIdx = bulanList.findIndex(
    (b: string) => b.toUpperCase() === form.value.bulanMulai,
  );
  const endIdx = bulanList.findIndex(
    (b: string) => b.toUpperCase() === form.value.bulanSelesai,
  );

  if (startIdx === -1 || endIdx === -1) return { min: "", max: "" };

  const min = `${year}-${String(startIdx + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, endIdx + 1, 0).getDate();
  const max = `${year}-${String(endIdx + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  return { min, max };
});

// Logika Volume Otomatis
const volume = computed<number>(() => {
  const startIdx = bulanList.findIndex(
    (b: string) => b.toUpperCase() === form.value.bulanMulai,
  );
  const endIdx = bulanList.findIndex(
    (b: string) => b.toUpperCase() === form.value.bulanSelesai,
  );
  if (startIdx === -1 || endIdx === -1) return 1;
  return Math.max(1, endIdx - startIdx + 1);
});

// Watcher untuk validasi rentang bulan
watch(
  () => form.value.bulanMulai,
  (newMulai: string) => {
    const startIdx = bulanList.findIndex((b: string) => b.toUpperCase() === newMulai);
    const endIdx = bulanList.findIndex(
      (b: string) => b.toUpperCase() === form.value.bulanSelesai,
    );

    if (startIdx > endIdx) {
      form.value.bulanSelesai = newMulai;
    }
    // Gunakan tahun dari tanggal sekarang atau tahun ini
    const yr = form.value.tanggal
      ? new Date(form.value.tanggal).getFullYear()
      : now.getFullYear();
    form.value.tanggal = calculateSafeLastDay(form.value.bulanSelesai, yr);
  },
);

watch(
  () => form.value.bulanSelesai,
  (newSelesai: string) => {
    const startIdx = bulanList.findIndex(
      (b: string) => b.toUpperCase() === form.value.bulanMulai,
    );
    const endIdx = bulanList.findIndex((b: string) => b.toUpperCase() === newSelesai);

    if (endIdx < startIdx) {
      form.value.bulanMulai = newSelesai;
    }
    const yr = form.value.tanggal
      ? new Date(form.value.tanggal).getFullYear()
      : now.getFullYear();
    form.value.tanggal = calculateSafeLastDay(newSelesai, yr);
  },
);

// Watcher untuk clamping tanggal cetak ke dalam range periode
watch(
  () => [form.value.bulanMulai, form.value.bulanSelesai, tahunAnggaran.value],
  () => {
    if (!form.value.tanggal) return;

    const current = new Date(form.value.tanggal).getTime();
    const min = new Date(dateRange.value.min).getTime();
    const max = new Date(dateRange.value.max).getTime();

    if (current < min) form.value.tanggal = dateRange.value.min;
    if (current > max) form.value.tanggal = dateRange.value.max;
  },
  { immediate: true },
);

const printArea = ref<HTMLElement | null>(null);

const sortedGtkData = computed<any[]>(() => {
  if (!gtkData.value) return [];
  return [...gtkData.value].sort((a, b) =>
    (a.title || "").localeCompare(b.title || ""),
  );
});

const sortedGtkDataNames = computed<string[]>(() => {
  return sortedGtkData.value.map((gtk: any) => formatTitle(gtk.title));
});

const onGtkChangeName = (val: any, index: number): void => {
  const selectedName = typeof val === "string" ? val : String(val?.label || val?.value || val || "");
  const selected = sortedGtkData.value.find(
    (g: any) => formatTitle(g.title) === selectedName,
  );
  if (selected) {
    form.value.penerimaList[index].jabatan = selected.Tugas || "Guru";
  }
};

const onJenisHonorChange = (): void => {
  const currentJenis = form.value.jenisHonor;
  // Reset seluruh form ke default
  form.value = getDefaultForm();
  // Kembalikan jenis honor yang baru dipilih
  form.value.jenisHonor = currentJenis;

  if (currentJenis === "HONOR KEPALA MADRASAH") {
    form.value.penerimaList = [
      {
        nama: form.value.namaKamad,
        jabatan: "Kepala Madrasah",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis === "HONOR BENDAHARA MADRASAH") {
    form.value.penerimaList = [
      {
        nama: form.value.namaBendahara,
        jabatan: "Bendahara",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis === "HONOR GURU MADRASAH") {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Guru Kelas",
        jamPerBulan: 24,
        satuanStr: "30.000",
      },
    ];
  } else if (currentJenis === "HONOR EKSTRAKULIKULER PRAMUKA") {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Pembina Pramuka",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis === "HONOR EKSTRAKULIKULER TAHFIDZ") {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Pembina Tahfidz",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis.includes("PANITIA")) {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Panitia",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis.includes("PENGAWAS")) {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Pengawas",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis.includes("PENYUSUN")) {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Penyusun",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  } else if (currentJenis === "LAINNYA (INPUT MANUAL)") {
    form.value.penerimaList = [
      {
        nama: "",
        jabatan: "Penerima",
        jamPerBulan: 1,
        satuanStr: "0",
      },
    ];
  }
};

const addPenerima = (): void => {
  form.value.penerimaList.push({
    nama: "",
    jabatan: isHonorGuru.value ? "Guru Kelas" : "",
    jamPerBulan: isHonorGuru.value ? 24 : 1,
    satuanStr: "0",
  });
};

const addAllGtk = (): void => {
  const nominal = prompt("Masukkan nominal satuan (Rp) untuk semua GTK:", "0");
  if (nominal === null) return;

  let val = nominal.replace(/\D/g, "");
  if (val) val = parseInt(val, 10).toLocaleString("id-ID");
  else val = "0";

  form.value.penerimaList = sortedGtkData.value.map((gtk: any) => ({
    nama: formatTitle(gtk.title),
    jabatan: gtk.Tugas || (isHonorGuru.value ? "Guru Kelas" : ""),
    jamPerBulan: isHonorGuru.value ? 24 : 1,
    satuanStr: val,
  }));
};

const removePenerima = (index: number): void => {
  form.value.penerimaList.splice(index, 1);
};

const handleReset = (): void => {
  onJenisHonorChange();
};

const parseNum = (str?: string | number | null): number => {
  const raw = String(str || "").replace(/\D/g, "");
  return raw ? parseInt(raw, 10) : 0;
};

const calcPenerimaan = (p: Penerima): number => {
  if (!p) return 0;
  return parseNum(p.satuanStr) * (p.jamPerBulan || 1) * volume.value;
};

const totalJam = computed<number>(() =>
  form.value.penerimaList.reduce((acc, p) => acc + (p.jamPerBulan || 0), 0),
);
const totalVolume = computed<number>(
  () => volume.value * form.value.penerimaList.length,
);
const totalSatuan = computed<number>(() =>
  form.value.penerimaList.reduce((acc, p) => acc + parseNum(p.satuanStr), 0),
);
const totalSemua = computed<number>(() =>
  form.value.penerimaList.reduce((acc, p) => acc + calcPenerimaan(p), 0),
);

const totalSatuanStr = computed<string>(() => {
  if (form.value.penerimaList.length === 1)
    return formatUang(parseNum(form.value.penerimaList[0].satuanStr));
  return formatUang(totalSatuan.value);
});

const formatSatuan = (e: Event, index: number): void => {
  let val = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  if (val) val = parseInt(val, 10).toLocaleString("id-ID");
  form.value.penerimaList[index].satuanStr = val;
};

function formatTitle(title?: string): string {
  if (!title) return "";
  return title.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatNameWithDegree(fullName?: string): string {
  if (!fullName) return "";
  const parts = fullName.split(",");
  const name = parts[0].trim().toUpperCase();
  if (parts.length > 1) {
    const degrees = parts
      .slice(1)
      .map((d) => {
        return d
          .trim()
          .split(".")
          .map((word) => {
            if (!word) return "";
            return word.charAt(0).toUpperCase() + word.slice(1);
          })
          .join(".");
      })
      .join(", ");
    return `${name}, ${degrees}`;
  }
  return name;
}

onMounted(() => {
  loadData("DataGtk");
});

const formatUang = (num: number): string => {
  // Format menjadi 1.500.000,00
  return num.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatTanggal = (d?: string): string => {
  if (!d) return "............................";
  const dt = new Date(d);
  return `${dt.getDate()} ${bulanList[dt.getMonth()]} ${dt.getFullYear()}`;
};

const handlePrint = (): void => {
  if (!printArea.value) return;
  const w = window.open("", "_blank");
  if (!w) return;

  const judulHonor =
    form.value.jenisHonor === "LAINNYA (INPUT MANUAL)"
      ? form.value.customJenisHonor || "HONOR"
      : form.value.jenisHonor;

  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Penerimaan Honor - ${judulHonor}</title>
  <base href="${window.location.origin}/">
  <style>
    @page {
      size: A4 landscape;
      margin: 10mm 16mm 10mm 15mm;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11pt;
      color: #000;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-page {
      width: 100%;
      background: #fff;
      color: #000;
    }
    .honor-title {
      text-align: center;
      margin-bottom: 2rem;
    }
    .honor-title div {
      font-weight: bold;
      font-size: 11pt;
    }
    .honor-info-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 2.5rem;
      font-size: 11pt;
      margin-bottom: 1rem;
      line-height: 1.25;
    }
    .honor-info-col {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .honor-info-row {
      display: flex;
    }
    .honor-info-label {
      width: 9rem;
      font-weight: 600;
      text-transform: uppercase;
      flex-shrink: 0;
    }
    .honor-info-value {
      flex: 1;
    }
    table.print-table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
      font-size: 11pt;
    }
    table.print-table th,
    table.print-table td {
      border: 1px solid #000;
    }
    table.print-table th {
      padding: 0.5rem 0.25rem;
      text-align: center;
      font-weight: bold;
      background-color: #f3f4f6;
    }
    table.print-table td {
      height: ${rowHeightPx.value}px;
    }
    .col-no { width: 2rem; }
    .col-nama-guru { width: 14rem; }
    .col-jabatan-guru { width: 7rem; }
    .col-jam { width: 4rem; }
    .col-vol { width: 4rem; }
    .col-satuan { width: 8rem; }
    .col-total { width: 8rem; }
    .col-ttd { width: 10rem; }
    .row-even {
      background-color: #f9fafb;
    }
    .row-total {
      font-weight: bold;
      background-color: #f3f4f6;
    }
    .cell-center {
      padding: 0.5rem 0.25rem;
      text-align: center;
    }
    .cell-center-pad {
      padding: 0.5rem;
      text-align: center;
    }
    .cell-text {
      padding: 0.5rem;
    }
    .cell-money {
      padding: 0.5rem;
    }
    .cell-money-bold {
      padding: 0.5rem;
      font-weight: 600;
    }
    .money-flex {
      display: flex;
      justify-content: space-between;
    }
    .sig-cell {
      padding: 0.5rem;
      font-size: 11pt;
      vertical-align: top;
      position: relative;
      border-top: none !important;
      border-bottom: none !important;
    }
    .sig-num-odd {
      position: absolute;
      left: 4px;
      top: 4px;
    }
    .sig-num-even {
      position: absolute;
      left: 50%;
      top: 4px;
    }
    .sig-cell-last {
      padding: 0.5rem;
      background-color: #fff;
      border-top: none !important;
      border-bottom: 1px solid #000 !important;
    }
    .honor-signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 2rem;
      font-size: 11pt;
    }
    .honor-sig-box {
      width: 30%;
    }
    .honor-sig-role {
      margin-top: 0.25rem;
    }
    .honor-sig-space {
      height: 70px;
    }
    .honor-sig-name {
      font-weight: bold;
      display: inline-block;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <div class="print-page">${printArea.value.innerHTML}</div>
</body>
</html>`);
  w.document.close();
  w.focus();
  setTimeout(() => {
    w.print();
    w.close();
  }, 400);
};
</script>

<style scoped>
/* Preview size A4 landscape inside the web view */
.print-page {
  width: 297mm;
  min-height: 210mm;
  padding: 10mm 15mm;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 11pt;
  box-sizing: border-box;
  overflow: hidden;
  flex-shrink: 0;
  background: #fff;
  color: #000;
}

.honor-title {
  text-align: center;
  margin-bottom: 2rem;
}

.honor-title div {
  font-weight: bold;
  font-size: 11pt;
}

.honor-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 2.5rem;
  font-size: 11pt;
  margin-bottom: 1rem;
  line-height: 1.25;
}

.honor-info-col {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.honor-info-row {
  display: flex;
}

.honor-info-label {
  width: 9rem;
  font-weight: 600;
  text-transform: uppercase;
  flex-shrink: 0;
}

.honor-info-value {
  flex: 1;
}

table.print-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 11pt;
}

table.print-table th,
table.print-table td {
  border: 1px solid #000;
}

table.print-table th {
  padding: 0.5rem 0.25rem;
  text-align: center;
  font-weight: bold;
  background-color: #f3f4f6;
}

.col-no { width: 2rem; }
.col-nama-guru { width: 14rem; }
.col-jabatan-guru { width: 7rem; }
.col-jam { width: 4rem; }
.col-vol { width: 4rem; }
.col-satuan { width: 8rem; }
.col-total { width: 8rem; }
.col-ttd { width: 10rem; }

.row-even {
  background-color: #f9fafb;
}

.row-total {
  font-weight: bold;
  background-color: #f3f4f6;
}

.cell-center {
  padding: 0.5rem 0.25rem;
  text-align: center;
}

.cell-center-pad {
  padding: 0.5rem;
  text-align: center;
}

.cell-text {
  padding: 0.5rem;
}

.cell-money {
  padding: 0.5rem;
}

.cell-money-bold {
  padding: 0.5rem;
  font-weight: 600;
}

.money-flex {
  display: flex;
  justify-content: space-between;
}

/* Menghilangkan garis horizontal untuk kolom tanda tangan */
.sig-cell {
  padding: 0.5rem;
  font-size: 11pt;
  vertical-align: top;
  position: relative;
  border-top: none !important;
  border-bottom: none !important;
}

.sig-num-odd {
  position: absolute;
  left: 4px;
  top: 4px;
}

.sig-num-even {
  position: absolute;
  left: 50%;
  top: 4px;
}

.sig-cell-last {
  padding: 0.5rem;
  background-color: #fff;
  border-top: none !important;
  border-bottom: 1px solid #000 !important;
}

.honor-signatures {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
  font-size: 11pt;
}

.honor-sig-box {
  width: 30%;
}

.honor-sig-role {
  margin-top: 0.25rem;
}

.honor-sig-space {
  height: 70px;
}

.honor-sig-name {
  font-weight: bold;
  display: inline-block;
}

/* Scroll container preview */
.preview-scroll-area {
  display: flex;
  justify-content: center;
  padding: 2rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

@media (max-width: 639px) {
  .preview-scroll-area {
    justify-content: flex-start;
    padding: 1rem;
    /* Ruang di kanan agar tidak mentok */
    padding-right: 0;
  }

  .preview-scroll-area::after {
    content: '';
    display: block;
    min-width: 1rem;
    flex-shrink: 0;
  }
}
</style>
