<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <PageHeader
        title="Kwitansi BOS"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'BOS', to: '/bos/kuitansi' },
          { label: 'Kwitansi' },
        ]"
      >
        <template #actions>
          <BaseButton
            variant="solid"
            text="Cetak Kwitansi"
            title="Cetak kwitansi format A4"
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
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
          >
            <Receipt class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Kwitansi</span>
          </NuxtLink>
          <NuxtLink
            to="/bos/nota"
            class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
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

      <!-- Formulir Kwitansi -->
      <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div class="flex items-center gap-2.5">
            <span class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Receipt class="w-4 h-4" />
            </span>
            <span class="font-bold text-sm text-slate-900 dark:text-white">Formulir Kwitansi</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">BOS Madrasah</span>
        </div>
        <div class="p-6 space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label :class="labelClass">Jenis Pembayaran</label>
              <select v-model="form.jenisPembayaran" :class="inputClass">
                <option value="honor">Pembayaran Honor</option>
                <option value="barang">Pembelian Barang</option>
                <option value="jasa">Pembayaran Jasa</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label :class="labelClass">Nomor Kwitansi</label>
              <input v-model="form.noKwitansi" type="text" placeholder="Contoh: 001/BOS/2026 (opsional)" :class="inputClass" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label :class="labelClass">Telah Diterima Dari</label>
              <input v-model="form.diterimaDari" type="text" placeholder="Nama instansi / pihak pemberi" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Nominal (Rp)</label>
              <input v-model="form.nominal" type="text" placeholder="0" @input="formatNominal" :class="[...inputClass, 'font-mono']" />
            </div>
          </div>

          <div>
            <label :class="labelClass">Terbilang</label>
            <div class="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm italic bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
              {{ terbilang || "-" }}
            </div>
          </div>

          <div>
            <label :class="labelClass">Untuk Pembayaran</label>
            <textarea
              v-model="form.untukPembayaran"
              rows="3"
              placeholder="Uraian pembayaran / pembelian barang atau jasa"
              :class="[...inputClass, 'resize-none']"
            ></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label :class="labelClass">Tanggal Kwitansi</label>
              <input v-model="form.tanggal" type="date" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Tempat</label>
              <input v-model="form.tempat" type="text" placeholder="Nama tempat/desa" :class="inputClass" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label :class="labelClass">Nama Penerima</label>
              <input v-model="form.namaPenerima" type="text" placeholder="Nama penerima pembayaran" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Jabatan Penerima</label>
              <input v-model="form.jabatanPenerima" type="text" placeholder="Contoh: Bendahara / Rekanan" :class="inputClass" />
            </div>
          </div>

          <div class="flex justify-end pt-3 border-t theme-border">
            <BaseButton
              variant="solid"
              text="Cetak Kwitansi"
              title="Cetak kwitansi ini"
              @click="handlePrint"
            >
              <template #icon><Printer class="w-4 h-4" /></template>
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Preview Kwitansi -->
      <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div class="flex items-center gap-2">
            <span class="font-bold text-sm text-slate-900 dark:text-white">Live Desk Preview</span>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            A4 Portrait
          </span>
        </div>
        <div class="p-4 sm:p-8 flex justify-center overflow-x-auto bg-slate-200/70 dark:bg-slate-950/70 backdrop-blur-xs">
          <div ref="printArea" class="bg-white text-black shadow-2xl print-page rounded-xs">
            <KopSurat />

            <!-- Judul -->
            <div class="text-center mt-6 mb-6">
              <div class="font-bold text-[14pt] underline tracking-wide">
                KWITANSI
              </div>
              <div v-if="form.noKwitansi" class="text-[10pt] mt-0.5">
                No: {{ form.noKwitansi }}
              </div>
            </div>

            <!-- Isi Kwitansi -->
            <table class="w-full text-[11pt]" style="border-collapse: collapse">
              <tbody>
                <tr>
                  <td style="width: 180px" class="py-1.5">Telah diterima dari</td>
                  <td style="width: 15px" class="py-1.5">:</td>
                  <td class="py-1.5 font-semibold">
                    {{ form.diterimaDari || "..........................." }}
                  </td>
                </tr>
                <tr>
                  <td class="py-1.5">Uang sejumlah</td>
                  <td class="py-1.5">:</td>
                  <td class="py-1.5">
                    <div class="border border-black px-3 py-2 italic font-semibold text-[11pt]" style="background: #f9f9f9">
                      {{ terbilang || "..........................." }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="py-1.5">Untuk pembayaran</td>
                  <td class="py-1.5">:</td>
                  <td class="py-1.5">
                    {{ form.untukPembayaran || "..........................." }}
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Nominal Besar -->
            <div class="mt-6 flex justify-end">
              <div class="border-2 border-black px-6 py-3 text-[14pt] font-bold monospace">
                Rp {{ form.nominal || "0" }}
              </div>
            </div>

            <!-- TTD -->
            <div class="text-right mt-8 text-[11pt]">
              {{ form.tempat }}, {{ formatTanggal(form.tanggal) }}
            </div>
            <div class="flex justify-between mt-4 text-[11pt] text-center">
              <div style="width: 45%">
                <div class="font-semibold">Yang Menyerahkan</div>
                <div style="height: 80px"></div>
                <div class="font-bold">
                  {{ form.diterimaDari || "..........................." }}
                </div>
              </div>
              <div style="width: 45%">
                <div class="font-semibold">Yang Menerima</div>
                <div style="height: 80px"></div>
                <div class="font-bold">
                  {{ form.namaPenerima || "..........................." }}
                </div>
                <div class="text-[10pt]">{{ form.jabatanPenerima }}</div>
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
import { Printer, Receipt, StickyNote, Banknote } from "lucide-vue-next";
import KopSurat from "~/components/document/KopSurat.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PageHeader from "~/components/ui/PageHeader.vue";

interface KwitansiForm {
  jenisPembayaran: string;
  noKwitansi: string;
  diterimaDari: string;
  nominal: string;
  untukPembayaran: string;
  tempat: string;
  tanggal: string;
  namaPenerima: string;
  jabatanPenerima: string;
  namaKamad: string;
  namaBendahara: string;
}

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
const now = new Date();

const labelClass = computed<string>(() => "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5");
const inputClass = computed<string>(() => "w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500");

const form = ref<KwitansiForm>({
  jenisPembayaran: "honor",
  noKwitansi: "",
  diterimaDari: "",
  nominal: "",
  untukPembayaran: "",
  tempat: "Penyenggir",
  tanggal: now.toISOString().split("T")[0],
  namaPenerima: "",
  jabatanPenerima: "Bendahara",
  namaKamad: "Abdul Halim, S.Pd.I",
  namaBendahara: "Erpahardiana, S.Pd",
});

const printArea = ref<HTMLElement | null>(null);

const formatNominal = (e: Event): void => {
  let val = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  if (val) val = parseInt(val, 10).toLocaleString("id-ID");
  form.value.nominal = val;
};

const angkaKeTerbilang = (n: number): string => {
  const b: string[] = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  if (n < 12) return b[n];
  if (n < 20) return b[n - 10] + " Belas";
  if (n < 100) return b[Math.floor(n / 10)] + " Puluh " + b[n % 10];
  if (n < 200) return "Seratus " + angkaKeTerbilang(n - 100);
  if (n < 1000)
    return b[Math.floor(n / 100)] + " Ratus " + angkaKeTerbilang(n % 100);
  if (n < 2000) return "Seribu " + angkaKeTerbilang(n - 1000);
  if (n < 1e6)
    return (
      angkaKeTerbilang(Math.floor(n / 1000)) +
      " Ribu " +
      angkaKeTerbilang(n % 1000)
    );
  if (n < 1e9)
    return (
      angkaKeTerbilang(Math.floor(n / 1e6)) +
      " Juta " +
      angkaKeTerbilang(n % 1e6)
    );
  if (n < 1e12)
    return (
      angkaKeTerbilang(Math.floor(n / 1e9)) +
      " Miliar " +
      angkaKeTerbilang(n % 1e9)
    );
  return "";
};

const terbilang = computed<string>(() => {
  const raw = form.value.nominal.replace(/\D/g, "");
  if (!raw || parseInt(raw, 10) === 0) return "";
  return (
    angkaKeTerbilang(parseInt(raw, 10)).replace(/\s+/g, " ").trim() + " Rupiah"
  );
});

const formatTanggal = (d: string): string => {
  if (!d) return "............................";
  const dt = new Date(d);
  return `${dt.getDate()} ${bulanList[dt.getMonth()]} ${dt.getFullYear()}`;
};

const handlePrint = (): void => {
  if (!printArea.value) return;
  const w = window.open("", "_blank");
  if (!w) return;

  // Ambil semua style dan stylesheet dari dokumen utama agar Tailwind terapan sempurna
  const styles = Array.from(document.querySelectorAll("link[rel='stylesheet'], style"))
    .map(style => style.outerHTML)
    .join("\n");

  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Kwitansi ${form.value.noKwitansi || ""}</title>
  <base href="${window.location.origin}/">
  ${styles}
  <style>
    /* Batalkan efek penyembunyian dari print.css */
    body, body * {
      visibility: visible !important;
    }
    @page {
      size: A4;
      margin: 0;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #000 !important;
      background: #fff !important;
    }
    .print-page {
      width: 210mm;
      min-height: 297mm;
      padding: 20mm 15mm;
      margin: 0 auto;
      background: #fff !important;
      color: #000 !important;
    }
    .monospace {
      font-family: monospace;
    }
    .font-bold {
      font-weight: bold;
    }
    .font-semibold {
      font-weight: 600;
    }
    .italic {
      font-style: italic;
    }
    .underline {
      text-decoration: underline;
    }
    .text-center {
      text-align: center;
    }
    .text-right {
      text-align: right;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    td {
      padding: 2px 0;
      vertical-align: top;
    }
    .flex {
      display: flex;
    }
    .justify-between {
      justify-content: space-between;
    }
    .justify-end {
      justify-content: flex-end;
    }
    .mt-4 {
      margin-top: 1rem;
    }
    .mt-6 {
      margin-top: 1.5rem;
    }
    .mt-8 {
      margin-top: 2rem;
    }
    .mb-6 {
      margin-bottom: 1.5rem;
    }
    .py-1\\.5 {
      padding: .375rem 0;
    }
    .w-full {
      width: 100%;
    }
    .tracking-wide {
      letter-spacing: .05em;
    }
    .border {
      border: 1px solid #000;
    }
    .border-2 {
      border: 2px solid #000;
    }
    .px-3 {
      padding-left: .75rem;
      padding-right: .75rem;
    }
    .px-6 {
      padding-left: 1.5rem;
      padding-right: 1.5rem;
    }
    .py-2 {
      padding-top: .5rem;
      padding-bottom: .5rem;
    }
    .py-3 {
      padding-top: .75rem;
      padding-bottom: .75rem;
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
  }, 500);
};
</script>

<style scoped>
.print-page {
  width: 210mm;
  min-height: 297mm;
  padding: 20mm 15mm;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 11pt;
  line-height: 1.6;
  box-sizing: border-box;
}
</style>
