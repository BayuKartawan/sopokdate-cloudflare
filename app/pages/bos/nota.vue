<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <PageHeader
        title="Nota Belanja BOS"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'BOS', to: '/bos/kuitansi' },
          { label: 'Nota Belanja' },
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
            text="Cetak Nota"
            title="Cetak nota belanja format A5"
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
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
          >
            <StickyNote class="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Nota Belanja</span>
          </NuxtLink>
          <NuxtLink
            to="/bos/penerimaan-honor"
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <Banknote class="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            <span>Penerimaan Honor</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Formulir Konfigurasi Nota -->
      <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div class="flex items-center gap-2.5">
            <span class="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <StickyNote class="w-4 h-4" />
            </span>
            <span class="font-bold text-sm text-slate-900 dark:text-white">Formulir Konfigurasi Nota</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">Format Cetak A5</span>
        </div>
        <div class="p-6 space-y-6">
          <!-- Grid Header Config -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Informasi Toko -->
            <div class="space-y-4">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Store class="w-3.5 h-3.5 text-slate-400" />
                Informasi Toko / Penyedia
              </h3>
              <div class="space-y-3.5">
                <div>
                  <label :class="labelClass">Nama Toko / Judul Utama</label>
                  <input
                    v-model="form.headerTitle"
                    type="text"
                    :class="inputClass"
                    placeholder="Contoh: UD. Hanif Photo"
                  />
                </div>
                <div>
                  <label :class="labelClass">Deskripsi / Layanan 1</label>
                  <input
                    v-model="form.headerSub1"
                    type="text"
                    :class="inputClass"
                    placeholder="Contoh: Photo, Cetak Photo, Photo copy, ATK,"
                  />
                </div>
                <div>
                  <label :class="labelClass">Deskripsi / Layanan 2</label>
                  <input
                    v-model="form.headerSub2"
                    type="text"
                    :class="inputClass"
                    placeholder="Contoh: Laminating, Pulsa Semua operator"
                  />
                </div>
                <div>
                  <label :class="labelClass">Alamat Toko</label>
                  <input
                    v-model="form.alamat"
                    type="text"
                    :class="inputClass"
                    placeholder="Contoh: Jl Raya Sikur-Sakra"
                  />
                </div>
              </div>
            </div>

            <!-- Informasi Pelanggan & Tanggal -->
            <div class="space-y-4">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCheck class="w-3.5 h-3.5 text-slate-400" />
                Informasi Pelanggan & Tanggal
              </h3>
              <div class="space-y-3.5">
                <div>
                  <label :class="labelClass">Tanggal Nota</label>
                  <input v-model="form.tanggal" type="date" :class="inputClass" />
                </div>
                <div>
                  <label :class="labelClass">Tuan / Toko (Nama Pelanggan)</label>
                  <input
                    v-model="form.tuanToko"
                    type="text"
                    :class="inputClass"
                    placeholder="Nama penerima / madrasah pembeli"
                  />
                </div>
                <div>
                  <label :class="labelClass">Nama Pengirim (Hormat Kami)</label>
                  <input
                    v-model="form.namaPengirim"
                    type="text"
                    :class="inputClass"
                    placeholder="Nama pihak toko yang bertanda tangan"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr class="border-slate-200 dark:border-slate-800" />

          <!-- Detail Barang -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Daftar Barang / Jasa
              </h3>
              <BaseButton
                text="Tambah Baris"
                size="sm"
                variant="outline"
                title="Tambah baris barang baru"
                @click="addItem"
              >
                <template #icon><Plus class="w-3.5 h-3.5" /></template>
              </BaseButton>
            </div>

            <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table class="w-full border-collapse text-left">
                <thead>
                  <tr class="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
                    <th class="py-3 w-12 text-center">No</th>
                    <th class="py-3 w-28 px-2">Banyak</th>
                    <th class="py-3 px-2">Nama Barang / Uraian</th>
                    <th class="py-3 w-40 px-2">Harga Satuan (Rp)</th>
                    <th class="py-3 w-40 px-2">Jumlah (Rp)</th>
                    <th class="py-3 w-12 text-right pr-3"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                  <tr v-if="form.items.length === 0">
                    <td colspan="6" class="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
                      Belum ada data barang. Klik "Tambah Baris" di atas untuk mulai mengisi.
                    </td>
                  </tr>
                  <tr
                    v-for="(item, idx) in form.items"
                    :key="idx"
                    class="group hover:bg-slate-50/60 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td class="py-2.5 text-center text-xs font-semibold text-slate-400 dark:text-slate-500">
                      {{ idx + 1 }}
                    </td>
                    <td class="py-2 px-2">
                      <input
                        v-model="item.banyak"
                        type="text"
                        :class="inputClass"
                        class="py-1.5! text-xs! text-center font-mono"
                        placeholder="1"
                      />
                    </td>
                    <td class="py-2 px-2">
                      <input
                        v-model="item.namaBarang"
                        type="text"
                        :class="inputClass"
                        class="py-1.5! text-xs!"
                        placeholder="Nama barang..."
                      />
                    </td>
                    <td class="py-2 px-2">
                      <input
                        v-model="item.hargaStr"
                        type="text"
                        :class="inputClass"
                        class="py-1.5! text-xs! font-mono"
                        placeholder="0"
                        @input="formatHargaInput($event, idx)"
                      />
                    </td>
                    <td class="py-2 px-2">
                      <div class="text-xs font-bold text-slate-800 dark:text-slate-200 py-1.5 font-mono">
                        Rp {{ formatUang(calcJumlah(item)) }}
                      </div>
                    </td>
                    <td class="py-2 text-right pr-3">
                      <BaseButton
                        v-if="form.items.length > 1"
                        icon-only
                        size="sm"
                        variant="ghost"
                        class="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Hapus baris ini"
                        @click="removeItem(idx)"
                      >
                        <template #icon><Trash2 class="w-3.5 h-3.5" /></template>
                      </BaseButton>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="flex items-center justify-between pt-4 border-t theme-border">
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total: <span class="font-bold text-slate-900 dark:text-white font-mono text-sm">Rp {{ formatUangTanpaDesimal(totalSemua) }}</span>
            </div>
            <div class="flex items-center gap-3">
              <BaseButton variant="outline" text="Reset Data" title="Reset form ke data awal" @click="handleReset" />
              <BaseButton variant="solid" text="Cetak Nota" title="Cetak nota belanja ini" @click="handlePrint">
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
            A5 Portrait (Cocok dengan Cetakan)
          </span>
        </div>

        <!-- Preview Desk Container -->
        <div class="p-4 sm:p-8 flex justify-center overflow-x-auto bg-slate-200/70 dark:bg-slate-950/70 backdrop-blur-xs">
          <div ref="printArea" class="bg-white text-black shadow-2xl print-container rounded-xs">
            <!-- Header Nota Box -->
            <div class="nota-header-box">
              <!-- Left Info (Toko) -->
              <div class="nota-header-left">
                <div class="nota-title">{{ form.headerTitle || "" }}</div>
                <div class="nota-subtitle">{{ form.headerSub1 || "" }}</div>
                <div class="nota-subtitle">{{ form.headerSub2 || "" }}</div>
              </div>

              <!-- Vertical Divider -->
              <div class="nota-divider"></div>

              <!-- Right Info (Pelanggan & Tanggal) -->
              <div class="nota-header-right">
                <div class="info-row">
                  <span class="info-label">TANGGAL</span>
                  <span class="info-dots">:</span>
                  <span class="info-value">{{ formatTanggal(form.tanggal) }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Tuan/Toko</span>
                  <span class="info-dots">:</span>
                  <span class="info-value">{{ form.tuanToko || "" }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Alamat</span>
                  <span class="info-dots">:</span>
                  <span class="info-value">{{ form.alamat }}</span>
                </div>
              </div>
            </div>

            <!-- Space below header box -->
            <div class="h-2"></div>

            <!-- Items Table -->
            <table class="w-full nota-table">
              <thead>
                <tr class="table-header-row">
                  <th class="col-banyak">BANYAK</th>
                  <th class="col-nama">NAMA BARANG</th>
                  <th class="col-harga">HARGA</th>
                  <th class="col-jumlah">JUMLAH</th>
                </tr>
              </thead>
              <tbody>
                <!-- Rendered items + pad to 10 rows -->
                <tr v-for="(item, idx) in paddedItems" :key="idx" class="item-row">
                  <td class="col-banyak">
                    {{ item.banyak || "" }}
                  </td>
                  <td class="col-nama">
                    {{ item.namaBarang || "" }}
                  </td>
                  <td class="col-harga">
                    {{
                      item.hargaStr
                        ? formatUangTanpaDesimal(parseNum(item.hargaStr))
                        : ""
                    }}
                  </td>
                  <td class="col-jumlah">
                    {{
                      item.banyak || item.namaBarang
                        ? formatUangTanpaDesimal(calcJumlah(item))
                        : ""
                    }}
                  </td>
                </tr>

                <!-- Grand Total Row -->
                <tr class="total-row">
                  <td colspan="3" class="total-label">JUMLAH</td>
                  <td class="total-value">
                    {{ formatUangTanpaDesimal(totalSemua) }}
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Footer Area -->
            <div class="nota-footer">
              <!-- Container pembungkus Hormat Kami (dengan border rounded) -->
              <div class="stamp-box">
                <!-- Hormat Kami -->
                <div class="stamp-hormat-kami">Hormat Kami,</div>

                <!-- Signature Area with spacing -->
                <div class="signature-space"></div>

                <!-- Sender Name / Company Name at bottom -->
                <div class="stamp-bottom-normal">
                  {{ form.namaPengirim || "..........................." }}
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
import { ref, computed } from "vue";
import { Plus, Trash2, Printer, Receipt, StickyNote, Banknote, Store, UserCheck } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import PageHeader from "~/components/ui/PageHeader.vue";

interface NotaItem {
  banyak: string;
  namaBarang: string;
  hargaStr: string;
}

interface NotaForm {
  headerTitle: string;
  headerSub1: string;
  headerSub2: string;
  alamat: string;
  tanggal: string;
  tuanToko: string;
  namaPengirim: string;
  items: NotaItem[];
}

const labelClass = computed<string>(() => "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5");
const inputClass = computed<string>(() => "w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500");

const now = new Date();

const getDefaultForm = (): NotaForm => ({
  headerTitle: "UD. Hanif Photo",
  headerSub1: "Photo, Cetak Photo, Photo copy , ATK,",
  headerSub2: "Laminating, Pulsa Semua operator",
  alamat: "Jl Raya Sikur-Sakra",
  tanggal: now.toISOString().split("T")[0],
  tuanToko: "",
  namaPengirim: "",
  items: [
    { banyak: "5", namaBarang: "Cetak Foto 3x4 Doff", hargaStr: "3.000" },
    { banyak: "2", namaBarang: "Cetak Foto 4x6 Glossy", hargaStr: "5.000" },
    { banyak: "10", namaBarang: "Jasa Fotocopy Laporan BOS", hargaStr: "500" },
  ],
});

const form = ref<NotaForm>(getDefaultForm());
const printArea = ref<HTMLElement | null>(null);

const addItem = (): void => {
  form.value.items.push({ banyak: "", namaBarang: "", hargaStr: "" });
};

const removeItem = (idx: number): void => {
  form.value.items.splice(idx, 1);
};

const handleReset = (): void => {
  form.value.tanggal = "";
  form.value.tuanToko = "";
  form.value.namaPengirim = "";
  form.value.items = [];
};

const parseNum = (str?: string | number | null): number => {
  if (!str) return 0;
  const raw = String(str).replace(/\D/g, "");
  return raw ? parseInt(raw, 10) : 0;
};

const parseBanyak = (str?: string | number | null): number => {
  if (!str) return 0;
  const clean = String(str).replace(",", ".");
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

const calcJumlah = (item: NotaItem): number => {
  const q = parseBanyak(item.banyak);
  const p = parseNum(item.hargaStr);
  return Math.round(q * p);
};

const formatHargaInput = (e: Event, index: number): void => {
  let val = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  if (val) {
    val = parseInt(val, 10).toLocaleString("id-ID");
  }
  form.value.items[index].hargaStr = val;
};

const totalSemua = computed<number>(() => {
  return form.value.items.reduce((acc, item) => acc + calcJumlah(item), 0);
});

// Pad items to at least 10 rows
const paddedItems = computed<NotaItem[]>(() => {
  const currentItems = [...form.value.items];
  const minRows = 10;
  if (currentItems.length < minRows) {
    const padCount = minRows - currentItems.length;
    for (let i = 0; i < padCount; i++) {
      currentItems.push({ banyak: "", namaBarang: "", hargaStr: "" });
    }
  }
  return currentItems;
});

const formatUang = (num?: number | null): string => {
  if (num === undefined || num === null) return "0,00";
  return num.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatUangTanpaDesimal = (num?: number | null): string => {
  if (num === undefined || num === null) return "0";
  return num.toLocaleString("id-ID");
};

const formatTanggal = (d: string): string => {
  if (!d) return "...........................";
  const bulanList: string[] = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "...........................";
  return `${dt.getDate()} ${bulanList[dt.getMonth()]} ${dt.getFullYear()}`;
};

const handlePrint = (): void => {
  if (!printArea.value) return;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Nota - ${form.value.headerTitle || "UD. Hanif Photo"}</title>
      <style>
        @page {
          size: A5 portrait;
          margin: 6mm 8mm;
        }
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 9.5pt;
          line-height: 1.35;
          color: #000;
          background: #fff;
          padding: 5px;
        }
        .print-container {
          width: 100%;
          background: white;
        }
        .nota-header-box {
          border: 1px solid #000;
          border-radius: 6px;
          padding: 10px;
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .nota-header-left {
          width: 55%;
          padding-right: 8px;
        }
        .nota-header-right {
          width: 43%;
          padding-left: 12px;
        }
        .nota-divider {
          border-left: 1px solid #000;
        }
        .nota-title {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 13pt;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #000;
          min-height: 18px;
        }
        .nota-subtitle {
          font-size: 8pt;
          color: #333;
          font-weight: 500;
          margin-top: 2px;
          min-height: 12px;
        }
        .info-row {
          display: flex;
          margin-bottom: 3px;
          align-items: flex-end;
        }
        .info-label {
          width: 75px;
          flex-shrink: 0;
          font-weight: 600;
        }
        .info-dots {
          margin-right: 4px;
        }
        .info-value {
          flex-grow: 1;
          border-bottom: 1px dotted #666;
          min-height: 15px;
          font-weight: bold;
        }
        .h-2 { height: 8px; }
        
        /* Table Styles */
        .nota-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 5px;
        }
        .nota-table th, .nota-table td {
          border: 1px solid #000;
          padding: 5px 8px;
          height: 28px;
          vertical-align: middle;
        }
        .nota-table th {
          font-weight: bold;
          text-align: center;
          background-color: #f9fafb !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          font-size: 9pt;
        }
        .table-header-row {
          background-color: #f9fafb;
        }
        .col-banyak { width: 12%; text-align: center; font-weight: 600; }
        .col-nama { width: 53%; text-align: left; }
        .col-harga { width: 18%; text-align: right; font-family: monospace; }
        .col-jumlah { width: 17%; text-align: right; font-family: monospace; font-weight: 600; }
        
        .total-row {
          background-color: #f9fafb;
        }
        .total-label {
          text-align: center;
          font-weight: bold;
          letter-spacing: 2px;
          font-size: 9.5pt;
        }
        .total-value {
          text-align: right;
          font-family: monospace;
          font-weight: 800;
          font-size: 11pt;
        }
        
        /* Footer & Stamp Box Styles */
        .nota-footer {
          margin-top: 15px;
          display: flex;
          justify-content: flex-end;
        }
        .stamp-box {
          width: 220px;
          border-radius: 8px;
          padding: 10px;
          text-align: center;
          position: relative;
          background: transparent;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 110px;
          box-sizing: border-box;
          border: 1px solid #000;
        }
        .stamp-hormat-kami {
          font-size: 9pt;
          font-weight: 600;
          color: #000;
        }
        .signature-space {
          height: 50px;
        }
        .stamp-bottom-normal {
          font-size: 9.5pt;
          font-weight: bold;
          text-decoration: underline;
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
      </style>
    </head>
    <body>
      <div class="print-container">
        ${printArea.value.innerHTML}
      </div>
    </body>
    </html>
  `);
  w.document.close();
  w.focus();
  setTimeout(() => {
    w.print();
    w.close();
  }, 500);
};
</script>

<style scoped>
/* Screen Preview Styling */
.print-container {
  width: 148mm;
  min-height: 210mm;
  padding: 10mm;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 9.5pt;
  line-height: 1.35;
  box-sizing: border-box;
  color: #000;
  border-radius: 4px;
}

.nota-header-box {
  border: 1px solid #000;
  border-radius: 6px;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.nota-header-left {
  width: 55%;
  padding-right: 8px;
}

.nota-header-right {
  width: 43%;
  padding-left: 12px;
}

.nota-divider {
  border-left: 1px solid #000;
}

.nota-title {
  font-family: Arial, Helvetica, sans-serif;
  font-size: 13pt;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #000;
  min-height: 18px;
}

.nota-subtitle {
  font-size: 8pt;
  color: #333;
  font-weight: 500;
  margin-top: 2px;
  min-height: 12px;
}

.info-row {
  display: flex;
  margin-bottom: 3px;
  align-items: flex-end;
}

.info-label {
  width: 75px;
  flex-shrink: 0;
  font-weight: 600;
}

.info-dots {
  margin-right: 4px;
}

.info-value {
  flex-grow: 1;
  border-bottom: 1px dotted #666;
  min-height: 15px;
  font-weight: bold;
}

.h-2 {
  height: 8px;
}

/* Table Styles */
.nota-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 5px;
}

.nota-table th,
.nota-table td {
  border: 1px solid #000;
  padding: 5px 8px;
  height: 28px;
  vertical-align: middle;
}

.nota-table th {
  font-weight: bold;
  text-align: center;
  background-color: #f9fafb !important;
  font-size: 9pt;
}

.table-header-row {
  background-color: #f9fafb;
}

.col-banyak {
  width: 12%;
  text-align: center;
  font-weight: 600;
}

.col-nama {
  width: 53%;
  text-align: left;
}

.col-harga {
  width: 18%;
  text-align: right;
  font-family: monospace;
}

.col-jumlah {
  width: 17%;
  text-align: right;
  font-family: monospace;
  font-weight: 600;
}

.total-row {
  background-color: #f9fafb;
}

.total-label {
  text-align: center;
  font-weight: bold;
  letter-spacing: 2px;
  font-size: 9.5pt;
}

.total-value {
  text-align: right;
  font-family: monospace;
  font-weight: 800;
  font-size: 11pt;
}

/* Footer & Stamp Box Styles */
.nota-footer {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}

.stamp-box {
  width: 220px;
  border-radius: 8px;
  padding: 10px;
  text-align: center;
  position: relative;
  background: transparent;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 110px;
  box-sizing: border-box;
  border: 1px solid #000;
}

.stamp-hormat-kami {
  font-size: 9pt;
  font-weight: 600;
  color: #000;
}

.signature-space {
  height: 50px;
}

.stamp-bottom-normal {
  font-size: 9.5pt;
  font-weight: bold;
  text-decoration: underline;
  color: #000;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
</style>
