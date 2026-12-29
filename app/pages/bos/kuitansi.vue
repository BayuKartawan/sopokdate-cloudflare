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
            <span class="font-bold text-sm text-slate-900 dark:text-white">Formulir Kuitansi / Bukti Pembayaran</span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">BOS Madrasah</span>
        </div>
        <div class="p-6 space-y-6">
          <!-- Header Dokumen -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            <div>
              <label :class="labelClass">TA (Tahun Anggaran)</label>
              <input v-model="form.tahunAnggaran" type="text" placeholder="2024" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Nomor Bukti</label>
              <input v-model="form.noKwitansi" type="text" placeholder="Contoh: 001/BOS/2026 (opsional)" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Mata Anggaran</label>
              <input v-model="form.mataAnggaran" type="text" placeholder="BOS" :class="inputClass" />
            </div>
          </div>

          <!-- Identitas Pemberi -->
          <div class="pt-4 border-t theme-border">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label :class="labelClass">Sudah terima dari</label>
                <input v-model="form.diterimaDari" type="text" placeholder="Kepala Madrasah" :class="inputClass" />
              </div>
              <div>
                <label :class="labelClass">Lunas dibayar Tgl</label>
                <input v-model="form.tanggal" type="date" :class="inputClass" />
              </div>
            </div>
          </div>

          <!-- Rincian Pembayaran -->
          <div class="space-y-4 pt-4 border-t theme-border">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label :class="labelClass">Jumlah Uang (Rp)</label>
                <input
                  v-model="form.nominal"
                  type="text"
                  placeholder="0"
                  @input="formatNominal"
                  :class="[inputClass, 'font-mono']"
                />
              </div>
              <div>
                <label :class="labelClass">Terbilang</label>
                <div class="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm italic bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 min-h-10.5 flex items-center">
                  {{ terbilang || "-" }}
                </div>
              </div>
            </div>

            <div>
              <label :class="labelClass">Untuk Pembayaran</label>
              <textarea
                v-model="form.untukPembayaran"
                rows="2"
                placeholder="Contoh: pembayaran listrik periode bulan juli - november 2024"
                :class="[inputClass, 'resize-none']"
              ></textarea>
            </div>

            <div>
              <label :class="labelClass">Sumber Dana</label>
              <input
                v-model="form.sumberDana"
                type="text"
                placeholder="Contoh: Dana Bantuan BOS tahun 2024 tahap 2"
                :class="inputClass"
              />
            </div>
          </div>

          <!-- Penandatangan -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-4 border-t theme-border">
            <div>
              <label :class="labelClass">Penerima Uang</label>
              <input v-model="form.namaPenerima" type="text" placeholder="Kosongkan jika titik-titik" :class="inputClass" />
            </div>
            <div>
              <label :class="labelClass">Kepala Madrasah <span class="text-[11px] font-normal text-slate-400">(dari Data GTK)</span></label>
              <div class="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-medium bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 min-h-10.5 flex items-center">
                <span v-if="isLoadingGtk" class="text-slate-400 italic">Memuat Data GTK...</span>
                <span v-else-if="namaKamad">{{ namaKamad }}</span>
                <span v-else class="text-amber-600 dark:text-amber-400 italic text-xs">Tidak ditemukan di Data GTK</span>
              </div>
            </div>
            <div>
              <label :class="labelClass">Bendahara BOS</label>
              <div class="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-medium bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 min-h-10.5 flex items-center">
                <span>{{ namaBendahara }}</span>
              </div>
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
            <div class="kuitansi-box">
              <!-- Header Metadata (Kanan Atas) -->
              <div class="kuitansi-meta">
                <table>
                  <tbody>
                    <tr>
                      <td class="meta-label">TA</td>
                      <td class="meta-colon">:</td>
                      <td class="meta-value">{{ form.tahunAnggaran || "-" }}</td>
                    </tr>
                    <tr>
                      <td class="meta-label">Nomor Bukti</td>
                      <td class="meta-colon">:</td>
                      <td class="meta-value">{{ form.noKwitansi || "........................" }}</td>
                    </tr>
                    <tr>
                      <td class="meta-label">Mata Anggaran</td>
                      <td class="meta-colon">:</td>
                      <td class="meta-value">{{ form.mataAnggaran || "-" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Judul -->
              <div class="kuitansi-title-wrap">
                <span class="kuitansi-title">KUITANSI / BUKTI PEMBAYARAN</span>
              </div>

              <!-- Isi Kuitansi -->
              <table class="kuitansi-body">
                <tbody>
                  <tr>
                    <td class="body-label">Sudah terima dari</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ form.diterimaDari || "-" }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Nama Satuan Pendidikan</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ identitasMadrasah.namaSatuanPendidikan }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Desa/Kecamatan</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ identitasMadrasah.desaKecamatan }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Kabupaten</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ identitasMadrasah.kabupaten }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Provinsi</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ identitasMadrasah.provinsi }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Jumlah Uang</td>
                    <td class="body-colon">:</td>
                    <td class="body-value body-amount">
                      <span class="amount-box">Rp {{ formattedNominalPrint }}</span>
                    </td>
                  </tr>
                  <tr>
                    <td class="body-label">Terbilang</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">
                      <div class="terbilang-box">{{ terbilang || "-" }}</div>
                    </td>
                  </tr>
                  <tr>
                    <td class="body-label">Untuk Pembayaran</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ form.untukPembayaran || "-" }}</td>
                  </tr>
                  <tr>
                    <td class="body-label">Sumber Dana</td>
                    <td class="body-colon">:</td>
                    <td class="body-value">{{ form.sumberDana || "-" }}</td>
                  </tr>
                </tbody>
              </table>

              <!-- Tanda Tangan -->
              <div class="kuitansi-divider"></div>

              <table class="kuitansi-signatures">
                <tbody>
                  <!-- Baris 1: Penerima Uang (Kanan) -->
                  <tr>
                    <td class="sig-col"></td>
                    <td class="sig-col sig-penerima">
                      <div>Penerima Uang,</div>
                      <div class="sig-space-sm"></div>
                      <div :class="form.namaPenerima ? 'sig-name' : 'sig-placeholder'">
                        {{ form.namaPenerima || "..................................." }}
                      </div>
                    </td>
                  </tr>
                  <!-- Baris 2: Mengetahui (Kamad) & Lunas dibayar Tgl (Bendahara) Sejajar -->
                  <tr>
                    <td class="sig-col sig-row-2">
                      <div>Mengetahui,</div>
                      <div>Kepala Madrasah</div>
                    </td>
                    <td class="sig-col sig-row-2">
                      <div>Lunas dibayar Tgl : {{ formatTanggal(form.tanggal) }}</div>
                      <div>Bendahara BOS</div>
                    </td>
                  </tr>
                  <tr>
                    <td class="sig-col sig-space-lg"></td>
                    <td class="sig-col sig-space-lg"></td>
                  </tr>
                  <tr>
                    <td class="sig-col sig-name">{{ namaKamad || "..........................." }}</td>
                    <td class="sig-col sig-name">{{ namaBendahara || "..........................." }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { Printer, Receipt, StickyNote, Banknote } from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import BaseButton from "~/components/ui/BaseButton.vue";
import PageHeader from "~/components/ui/PageHeader.vue";

interface KwitansiForm {
  tahunAnggaran: string;
  noKwitansi: string;
  mataAnggaran: string;
  diterimaDari: string;
  nominal: string;
  untukPembayaran: string;
  sumberDana: string;
  tanggal: string;
  namaPenerima: string;
}

const identitasMadrasah = {
  namaSatuanPendidikan: "MI NW Penyenggir",
  desaKecamatan: "Sikur Barat/ Sikur",
  kabupaten: "Lombok Timur",
  provinsi: "Nusa Tenggara Barat",
};

const { cardData: gtkData, isLoading: isLoadingGtk, loadData } = useTableData();

const formatNameWithDegree = (fullName?: string): string => {
  if (!fullName) return "";
  const parts = fullName.split(",");
  const name = parts[0].trim().toUpperCase();
  if (parts.length > 1) {
    const degrees = parts
      .slice(1)
      .map((d) =>
        d
          .trim()
          .split(".")
          .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ""))
          .join("."),
      )
      .join(", ");
    return `${name}, ${degrees}`;
  }
  return name;
};

const findGtkNameByRole = (keywords: string[]): string => {
  if (!Array.isArray(gtkData.value)) return "";
  const matched = gtkData.value.find((g: any) => {
    const roleText = [
      g?.Tugas,
      g?.tugas,
      g?.tugas_tambahan,
      g?.jabatan,
      g?.role,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return keywords.some((kw) => roleText.includes(kw));
  });
  if (!matched) return "";
  return formatNameWithDegree(
    matched.title || matched.nama_lengkap || matched.NamaLengkap || "",
  );
};

const namaKamad = computed<string>(() =>
  findGtkNameByRole(["kepala madrasah", "kamad"]),
);

const namaBendahara = "ERPAHARDIANA, S.Pd.";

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
const currentYear = String(now.getFullYear());

const labelClass = computed<string>(() => "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5");
const inputClass = computed<string>(() => "w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500");

const form = ref<KwitansiForm>({
  tahunAnggaran: currentYear,
  noKwitansi: "",
  mataAnggaran: "BOS",
  diterimaDari: "Kepala Madrasah",
  nominal: "",
  untukPembayaran: "",
  sumberDana: `Dana Bantuan BOS tahun ${currentYear} tahap 2`,
  tanggal: now.toISOString().split("T")[0],
  namaPenerima: "",
});

onMounted(() => {
  loadData("DataGtk");
});

const printArea = ref<HTMLElement | null>(null);

const formatNominal = (e: Event): void => {
  let val = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  if (val) val = parseInt(val, 10).toLocaleString("id-ID");
  form.value.nominal = val;
};

const formattedNominalPrint = computed<string>(() => {
  const raw = form.value.nominal.replace(/\D/g, "");
  if (!raw || parseInt(raw, 10) === 0) return "0,00";
  return `${parseInt(raw, 10).toLocaleString("id-ID")},00`;
});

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
  const [year, month, day] = d.split("-").map(Number);
  if (!year || !month || !day) return "............................";
  return `${day} ${bulanList[month - 1]} ${year}`;
};

const handlePrint = (): void => {
  if (!printArea.value) return;
  const w = window.open("", "_blank");
  if (!w) return;

  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Kuitansi ${form.value.noKwitansi || form.value.tahunAnggaran || ""}</title>
  <base href="${window.location.origin}/">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 11.5pt;
      line-height: 1.5;
      color: #000;
      background: #fff;
    }
    .print-page {
      width: 210mm;
      min-height: 297mm;
      padding: 15mm 15mm;
      margin: 0 auto;
      background: #fff;
      color: #000;
    }
    .kuitansi-box {
      border: 1.5px solid #000;
      padding: 10mm 12mm 12mm;
    }
    table {
      border-collapse: collapse;
    }
    .kuitansi-meta {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 18px;
    }
    .kuitansi-meta table {
      width: auto;
      min-width: 250px;
      font-size: 11pt;
    }
    .kuitansi-meta td {
      padding: 1.5px 0;
      vertical-align: top;
    }
    .meta-label {
      width: 110px;
    }
    .meta-colon {
      width: 14px;
      text-align: center;
    }
    .meta-value {
      min-width: 120px;
    }
    .kuitansi-title-wrap {
      text-align: center;
      margin-bottom: 24px;
    }
    .kuitansi-title {
      display: inline-block;
      font-weight: bold;
      font-size: 13.5pt;
      letter-spacing: 0.04em;
      border-bottom: 1.5px solid #000;
      padding-bottom: 2px;
    }
    .kuitansi-body {
      width: 100%;
      margin-bottom: 18px;
    }
    .kuitansi-body td {
      padding: 4px 0;
      vertical-align: top;
    }
    .body-label {
      width: 192px;
    }
    .body-colon {
      width: 16px;
      text-align: center;
    }
    .body-value {
      word-break: break-word;
    }
    .body-amount {
      padding: 5px 0;
    }
    .amount-box {
      display: inline-block;
      font-weight: bold;
      font-size: 12pt;
      border: 1.5px solid #000;
      padding: 2px 14px;
      background: #f5f5f5;
    }
    .terbilang-box {
      font-style: italic;
      background: #f9f9f9;
      border: 1px solid #888;
      padding: 3px 10px;
    }
    .kuitansi-divider {
      border-top: 1px solid #000;
      margin: 18px 0 22px;
    }
    .kuitansi-signatures {
      width: 100%;
    }
    .kuitansi-signatures td {
      vertical-align: top;
    }
    .sig-col {
      width: 50%;
      padding-right: 12px;
    }
    .sig-penerima {
      padding-bottom: 28px;
    }
    .sig-row-2 {
      padding-top: 0;
    }
    .sig-space-sm {
      height: 58px;
    }
    .sig-space-lg {
      height: 68px;
    }
    .sig-name {
      font-weight: bold;
      text-decoration: underline;
    }
    .sig-placeholder {
      letter-spacing: 0.04em;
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
.print-page {
  width: 210mm;
  min-height: 297mm;
  padding: 15mm 15mm;
  font-family: "Times New Roman", Times, serif;
  font-size: 11.5pt;
  line-height: 1.5;
  box-sizing: border-box;
  color: #000;
}

.kuitansi-box {
  border: 1.5px solid #000;
  padding: 10mm 12mm 12mm;
}

.print-page table {
  border-collapse: collapse;
}

.kuitansi-meta {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 18px;
}

.kuitansi-meta table {
  width: auto;
  min-width: 250px;
  font-size: 11pt;
}

.kuitansi-meta td {
  padding: 1.5px 0;
  vertical-align: top;
}

.meta-label {
  width: 110px;
}

.meta-colon {
  width: 14px;
  text-align: center;
}

.meta-value {
  min-width: 120px;
}

.kuitansi-title-wrap {
  text-align: center;
  margin-bottom: 24px;
}

.kuitansi-title {
  display: inline-block;
  font-weight: bold;
  font-size: 13.5pt;
  letter-spacing: 0.04em;
  border-bottom: 1.5px solid #000;
  padding-bottom: 2px;
}

.kuitansi-body {
  width: 100%;
  margin-bottom: 18px;
}

.kuitansi-body td {
  padding: 4px 0;
  vertical-align: top;
}

.body-label {
  width: 192px;
}

.body-colon {
  width: 16px;
  text-align: center;
}

.body-value {
  word-break: break-word;
}

.body-amount {
  padding: 5px 0;
}

.amount-box {
  display: inline-block;
  font-weight: bold;
  font-size: 12pt;
  border: 1.5px solid #000;
  padding: 2px 14px;
  background: #f5f5f5;
}

.terbilang-box {
  font-style: italic;
  background: #f9f9f9;
  border: 1px solid #888;
  padding: 3px 10px;
}

.kuitansi-divider {
  border-top: 1px solid #000;
  margin: 18px 0 22px;
}

.kuitansi-signatures {
  width: 100%;
}

.kuitansi-signatures td {
  vertical-align: top;
}

.sig-col {
  width: 50%;
  padding-right: 12px;
}

.sig-penerima {
  padding-bottom: 28px;
}

.sig-row-2 {
  padding-top: 0;
}

.sig-space-sm {
  height: 58px;
}

.sig-space-lg {
  height: 68px;
}

.sig-name {
  font-weight: bold;
  text-decoration: underline;
}

.sig-placeholder {
  letter-spacing: 0.04em;
}
</style>
