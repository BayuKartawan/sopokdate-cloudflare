<template>
  <PrintPreviewLayout
    raw-config
    preview-title="Pratinjau SK Panitia Ujian"
    paper-format="Format A4 (2 Halaman)"
    config-tab-label="Atur Panitia"
    preview-tab-label="Pratinjau SK"
  >
    <!-- Slot Konfigurasi (Kiri) -->
    <template #config>
      <!-- Action Bar Minimalist -->
      <div class="flex items-center justify-between gap-2 p-3 rounded-xl border theme-border theme-bg-secondary">
        <span class="text-xs font-bold theme-text-heading flex items-center gap-1.5">
          <SlidersHorizontal class="w-3.5 h-3.5 text-emerald-500" />
          Konfigurasi SK
        </span>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="resetToDefault"
            class="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border theme-border theme-text-secondary hover:theme-bg transition-colors cursor-pointer"
            title="Reset ke susunan panitia standar"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            @click="handlePrint"
            class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <Printer class="w-3.5 h-3.5" />
            <span>Cetak SK</span>
          </button>
        </div>
      </div>

      <!-- Card 1: Pengaturan Dokumen SK -->
      <div class="rounded-xl border theme-bg-secondary theme-border overflow-hidden">
        <div class="px-4 py-3 border-b theme-border flex items-center justify-between">
          <span class="text-xs font-bold theme-text-heading flex items-center gap-2">
            <SlidersHorizontal class="w-4 h-4 text-emerald-500" />
            Identitas Surat Keputusan
          </span>
        </div>

        <div class="p-4 space-y-4">
          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Nomor Surat Keputusan</label>
            <input
              v-model="nomorSk"
              type="text"
              placeholder="Contoh: 087/MI-B/SK/XI/2026"
              class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
            />
            <p class="text-[11px] theme-text-muted">Nomor surat resmi penetapan panitia madrasah.</p>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Tanggal Penetapan</label>
            <input
              v-model="tanggalSk"
              type="date"
              class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Nama / Jenis Ujian</label>
            <input
              v-model="customNamaUjian"
              type="text"
              :placeholder="defaultNamaUjian"
              class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
            />
            <p class="text-[11px] theme-text-muted">Nama resmi ujian yang tercetak pada naskah SK.</p>
          </div>
        </div>
      </div>

      <!-- Card 2: Daftar Susunan Panitia -->
      <div class="rounded-xl border theme-bg-secondary theme-border overflow-hidden">
        <div class="px-4 py-3 border-b theme-border flex items-center justify-between">
          <span class="text-xs font-bold theme-text-heading flex items-center gap-2">
            <Users class="w-4 h-4 text-emerald-500" />
            Susunan Anggota Panitia ({{ susunanPanitia.length }})
          </span>
          <button
            type="button"
            @click="tambahAnggota"
            class="text-xs text-emerald-500 hover:text-emerald-400 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>

        <div class="p-4 space-y-3 max-h-162.5 overflow-y-auto">
          <div
            v-for="(anggota, idx) in susunanPanitia"
            :key="idx"
            class="p-3.5 rounded-xl border theme-border theme-bg space-y-2.5 transition-all hover:border-emerald-500/40"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300">
                #{{ idx + 1 }}
              </span>
              <input
                v-model="anggota.jabatan_panitia"
                type="text"
                placeholder="Jabatan dalam Panitia..."
                class="flex-1 h-7 px-2 text-xs font-semibold border-b theme-border bg-transparent outline-none theme-text focus:border-emerald-500"
              />
              <button
                type="button"
                @click="hapusAnggota(idx)"
                class="p-1 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                title="Hapus anggota"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Pilih GTK -->
            <div class="space-y-1">
              <UiSearchableSelect
                v-model="anggota.gtk_id"
                :options="gtkSelectOptions"
                placeholder="-- Pilih Guru / Tendik --"
                search-placeholder="Cari nama GTK..."
                @change="() => onGtkSelected(idx)"
              />
            </div>

            <!-- Detail Jabatan Pokok & NIP -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div class="space-y-0.5">
                <span class="theme-text-muted text-[10px]">Jabatan Pokok</span>
                <input
                  v-model="anggota.jabatan_fungsional"
                  type="text"
                  placeholder="Contoh: Guru Kelas"
                  class="w-full h-7 px-2 rounded border theme-border theme-bg text-xs theme-text outline-none focus:border-emerald-500"
                />
              </div>
              <div class="space-y-0.5">
                <span class="theme-text-muted text-[10px]">NIP</span>
                <div class="h-7 px-2 rounded border theme-border bg-zinc-800/40 text-xs theme-text-secondary flex items-center truncate">
                  {{ getNipGtk(anggota.gtk_id) || '-' }}
                </div>
              </div>
            </div>
          </div>

          <div v-if="susunanPanitia.length === 0" class="text-center py-8 theme-text-muted text-xs">
            Belum ada anggota panitia. Klik <strong>Tambah Anggota</strong> atau <strong>Reset Standar</strong>.
          </div>
        </div>
      </div>
    </template>

    <!-- Slot Pratinjau Dokumen (Kanan) -->
    <template #preview>
      <div id="print-area" class="space-y-8 print:space-y-0">
        <!-- =============================================================== -->
        <!-- HALAMAN 1: SURAT KEPUTUSAN KEPALA MADRASAH                      -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-after bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0 mb-8 print:mb-0">
          <div>
            <!-- Kop Madrasah Resmi (Hanya di Halaman 1) -->
            <DocumentKopSurat />

            <!-- Judul SK -->
            <div class="mt-6 text-center leading-normal">
              <p class="font-bold text-[12pt] uppercase tracking-wide">SURAT KEPUTUSAN</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }}</p>
              <p class="text-[10pt] mt-1 font-normal">NOMOR: {{ nomorSk || '......./MI-B/SK/....../......' }}</p>
              <p class="mt-2 text-[10pt] uppercase font-semibold">TENTANG</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">PENETAPAN PANITIA PELAKSANA {{ namaUjianLengkap.toUpperCase() }}</p>
              <p class="font-bold text-[11pt] uppercase">TAHUN PELAJARAN {{ selectedTapel }}</p>
              <p class="mt-3 text-[10pt] font-semibold">DENGAN RAHMAT TUHAN YANG MAHA ESA</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }},</p>
            </div>

            <!-- Konsideran: Menimbang & Mengingat -->
            <div class="mt-5 text-[10pt] leading-[1.65]">
              <table class="w-full border-none">
                <tr class="align-top">
                  <td class="w-24 py-1 font-semibold">Menimbang</td>
                  <td class="w-4 py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-[lower-alpha] pl-4 space-y-1">
                      <li>
                        Bahwa dalam rangka menjamin kelancaran, ketertiban, dan mutu pelaksanaan {{ namaUjianLengkap }} Tahun Pelajaran {{ selectedTapel }} di {{ namaMadrasah }}, dipandang perlu membentuk Panitia Pelaksana;
                      </li>
                      <li>
                        Bahwa guru dan tenaga kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang cakap, mampu, dan memenuhi syarat untuk melaksanakan tugas kepanitiaan;
                      </li>
                      <li>
                        Bahwa berdasarkan pertimbangan sebagaimana dimaksud pada huruf a dan huruf b, perlu menetapkan Keputusan Kepala Madrasah.
                      </li>
                    </ol>
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">Mengingat</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-decimal pl-4 space-y-1">
                      <li>Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;</li>
                      <li>Peraturan Pemerintah Nomor 17 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 66 Tahun 2010;</li>
                      <li>Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;</li>
                      <li>Peraturan Menteri Agama Nomor 90 Tahun 2013 tentang Penyelenggaraan Pendidikan Madrasah sebagaimana telah diubah terakhir dengan Peraturan Menteri Agama Nomor 42 Tahun 2016;</li>
                      <li>Peraturan Menteri Agama Nomor 9 Tahun 2016 tentang Tata Naskah Dinas pada Kementerian Agama;</li>
                      <li>Keputusan Direktur Jenderal Pendidikan Islam tentang Petunjuk Teknis Asesmen Madrasah;</li>
                      <li>Kurikulum Operasional Madrasah (KOM) dan Program Kerja {{ namaMadrasah }} Tahun Pelajaran {{ selectedTapel }}.</li>
                    </ol>
                  </td>
                </tr>
              </table>
            </div>

            <!-- Diktum Memutuskan -->
            <div class="mt-4 text-center font-bold text-[11pt] tracking-widest">MEMUTUSKAN:</div>

            <div class="mt-2 text-[10pt] leading-[1.65]">
              <table class="w-full border-none">
                <tr class="align-top">
                  <td class="w-24 py-1 font-semibold">Menetapkan</td>
                  <td class="w-4 py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    KEPUTUSAN KEPALA {{ namaMadrasah.toUpperCase() }} TENTANG PENETAPAN PANITIA PELAKSANA {{ namaUjianLengkap.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KESATU</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Membentuk dan menetapkan Panitia Pelaksana {{ namaUjianLengkap }} Tahun Pelajaran {{ selectedTapel }} dengan susunan personalia sebagaimana tercantum dalam Lampiran keputusan ini.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEDUA</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Panitia bertugas merencanakan, mempersiapkan naskah/sistem, menyelenggarakan, mengawasi, serta melaporkan seluruh pelaksanaan kegiatan {{ namaUjianLengkap }} kepada Kepala Madrasah.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KETIGA</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Segala biaya yang timbul akibat diterbitkannya keputusan ini dibebankan pada anggaran pendapatan dan belanja madrasah yang sah.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEEMPAT</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Keputusan ini mulai berlaku pada tanggal ditetapkan dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.
                  </td>
                </tr>
              </table>
            </div>
          </div>

          <!-- Tanda Tangan Halaman 1 -->
          <div class="mt-8 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-left">
              <table class="w-full border-none">
                <tr>
                  <td class="w-24 py-0.5 font-normal">Ditetapkan di</td>
                  <td class="w-3 text-center">:</td>
                  <td class="font-medium">{{ kotaPenetapan }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 font-normal">Pada tanggal</td>
                  <td class="text-center">:</td>
                  <td class="font-medium">{{ formatTanggalIndo(tanggalSk) }}</td>
                </tr>
              </table>
              <div class="mt-2 text-center">
                <p class="font-bold">Kepala Madrasah,</p>
                <div class="h-20"></div>
                <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
                <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- =============================================================== -->
        <!-- HALAMAN 2: LAMPIRAN SUSUNAN PANITIA (TANPA KOP SURAT)          -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-before bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0">
          <div>
            <!-- Header Lampiran Dinas (Kanan Atas, Tanpa Kop) -->
            <div class="flex justify-end text-[9pt] leading-normal">
              <div class="w-84 text-left">
                <table class="w-full border-none">
                  <tr class="align-top">
                    <td class="w-20 font-semibold">Lampiran</td>
                    <td class="w-2 text-center">:</td>
                    <td>Keputusan Kepala {{ namaMadrasah }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Nomor</td>
                    <td class="text-center">:</td>
                    <td>{{ nomorSk || '......./MI-B/SK/....../......' }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tanggal</td>
                    <td class="text-center">:</td>
                    <td>{{ formatTanggalIndo(tanggalSk) }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tentang</td>
                    <td class="text-center">:</td>
                    <td>Penetapan Panitia Pelaksana {{ namaUjianLengkap }}</td>
                  </tr>
                </table>
              </div>
            </div>

            <!-- Garis pemisah tipis setelah metadata lampiran -->
            <div class="border-b border-black my-3"></div>

            <!-- Judul Lampiran -->
            <div class="mt-4 text-center leading-normal">
              <p class="font-bold text-[11pt] uppercase tracking-wide">
                SUSUNAN PANITIA PELAKSANA {{ namaUjianLengkap.toUpperCase() }}
              </p>
              <p class="font-bold text-[11pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}
              </p>
            </div>

            <!-- Tabel Lampiran Resmi -->
            <table class="w-full border-collapse border border-black text-[9.5pt] mt-5">
              <thead>
                <tr class="bg-gray-100 print:bg-gray-100">
                  <th class="border border-black px-2 py-2 text-center w-10 font-bold">NO</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">JABATAN DALAM PANITIA</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">NAMA LENGKAP</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">NIP / NPK</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">JABATAN POKOK</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(anggota, idx) in susunanPanitia"
                  :key="'print-' + idx"
                  class="hover:bg-zinc-50"
                >
                  <td class="border border-black px-2 py-2 text-center align-middle font-normal">{{ idx + 1 }}</td>
                  <td class="border border-black px-3 py-2 font-medium align-middle">
                    {{ anggota.jabatan_panitia || '-' }}
                  </td>
                  <td class="border border-black px-3 py-2 font-medium align-middle">
                    {{ getNamaGtk(anggota.gtk_id) }}
                  </td>
                  <td class="border border-black px-3 py-2 text-xs align-middle font-normal">
                    {{ getNipGtk(anggota.gtk_id) || '-' }}
                  </td>
                  <td class="border border-black px-3 py-2 align-middle font-normal">
                    {{ anggota.jabatan_fungsional || '-' }}
                  </td>
                </tr>
                <tr v-if="susunanPanitia.length === 0">
                  <td colspan="5" class="border border-black px-3 py-6 text-center text-zinc-500 font-normal">
                    Belum ada anggota panitia yang ditambahkan.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Tanda Tangan Lampiran -->
          <div class="mt-8 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-center">
              <p class="font-normal">Ditetapkan di: {{ kotaPenetapan }}</p>
              <p class="font-normal">Pada tanggal: {{ formatTanggalIndo(tanggalSk) }}</p>
              <p class="font-bold mt-1">Kepala Madrasah,</p>
              <div class="h-20"></div>
              <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
              <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
    </PrintPreviewLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import {
  Printer,
  Plus,
  Trash2,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import PrintPreviewLayout from "~/components/ui/PrintPreviewLayout.vue";
import DocumentKopSurat from "~/components/document/KopSurat.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  selectedEvent,
  selectedTapel,
  gtkList,
  madrasahData,
  kepalaMadrasahName,
  kepalaMadrasahNip,
  getCityName,
  formatJenisUjian,
  getNamaUjianLengkap,
} = useJadwalUjian();

interface AnggotaPanitia {
  jabatan_panitia: string;
  gtk_id: string | number;
  jabatan_fungsional: string;
}

const STORAGE_KEY = "sopokdate_admin_ujian_panitia";

const nomorSk = ref("");
const tanggalSk = ref(new Date().toISOString().slice(0, 10));
const customNamaUjian = ref("");
const susunanPanitia = ref<AnggotaPanitia[]>([]);

const defaultPanitiaStructure: Array<{ jabatan: string; fungsional: string }> = [
  { jabatan: "Penanggung Jawab", fungsional: "Kepala Madrasah" },
  { jabatan: "Ketua Panitia", fungsional: "Guru" },
  { jabatan: "Sekretaris", fungsional: "Guru / Tendik" },
  { jabatan: "Bendahara", fungsional: "Bendahara / Guru" },
  { jabatan: "Seksi Naskah & Soal", fungsional: "Guru" },
  { jabatan: "Seksi Pengawasan & Ruang", fungsional: "Guru" },
  { jabatan: "Seksi Konsumsi & Perlengkapan", fungsional: "Tendik" },
];

const defaultNamaUjian = computed(() => {
  if (!selectedEvent.value) return "Asesmen";
  return getNamaUjianLengkap(selectedEvent.value);
});

const namaUjianLengkap = computed(() => {
  return customNamaUjian.value.trim() || defaultNamaUjian.value;
});

const namaMadrasah = computed(() => {
  return madrasahData.value?.nama_madrasah || "MI NW Penyenggir";
});

const kotaPenetapan = computed(() => {
  return getCityName.value || "Penyenggir";
});

const gtkSelectOptions = computed(() => {
  return (gtkList.value || []).map((g: any) => ({
    label: `${g.nama_lengkap} (${g.tugas || "Guru"})`,
    value: g.id,
  }));
});

const getNamaGtk = (gtkId: string | number) => {
  if (!gtkId) return "-";
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(gtkId));
  return g?.nama_lengkap || "-";
};

const getNipGtk = (gtkId: string | number) => {
  if (!gtkId) return "";
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(gtkId));
  return g?.nip || g?.npk || "";
};

const formatTanggalIndo = (dateStr: string) => {
  if (!dateStr) return "............................";
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

// CRUD Anggota Panitia
const tambahAnggota = () => {
  susunanPanitia.value.push({
    jabatan_panitia: "Anggota",
    gtk_id: "",
    jabatan_fungsional: "Guru",
  });
};

const hapusAnggota = (idx: number) => {
  susunanPanitia.value.splice(idx, 1);
};

const onGtkSelected = (idx: number) => {
  const anggota = susunanPanitia.value[idx];
  if (!anggota?.gtk_id) return;
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(anggota.gtk_id));
  if (g && !anggota.jabatan_fungsional) {
    anggota.jabatan_fungsional = g.tugas || "Guru";
  }
};

const resetToDefault = () => {
  susunanPanitia.value = defaultPanitiaStructure.map((item) => ({
    jabatan_panitia: item.jabatan,
    gtk_id: "",
    jabatan_fungsional: item.fungsional,
  }));
};

const handlePrint = () => {
  window.print();
};

// Storage Persistence
const saveToStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allData = stored ? JSON.parse(stored) : {};
    allData[selectedEvent.value.id] = {
      nomorSk: nomorSk.value,
      tanggalSk: tanggalSk.value,
      customNamaUjian: customNamaUjian.value,
      panitia: susunanPanitia.value,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (err) {
    console.error("Gagal simpan ke storage:", err);
  }
};

const loadFromStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const allData = JSON.parse(stored);
      const eventData = allData[selectedEvent.value.id];
      if (eventData) {
        nomorSk.value = eventData.nomorSk || "";
        tanggalSk.value = eventData.tanggalSk || new Date().toISOString().slice(0, 10);
        customNamaUjian.value = eventData.customNamaUjian || "";
        susunanPanitia.value = eventData.panitia || [];
        return;
      }
    }
  } catch (err) {
    console.error("Gagal load storage:", err);
  }
  resetToDefault();
};

watch([nomorSk, tanggalSk, customNamaUjian, susunanPanitia], saveToStorage, { deep: true });
watch(() => selectedEvent.value?.id, () => {
  customNamaUjian.value = "";
  loadFromStorage();
}, { immediate: true });
</script>

<style scoped>
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}
</style>
