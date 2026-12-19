<template>
  <PrintPreviewLayout
    raw-config
    preview-title="Pratinjau SK Pembagian Tugas"
    paper-format="Format A4 (2 Halaman)"
    config-tab-label="Atur SK Tugas"
    preview-tab-label="Pratinjau SK"
  >
    <!-- Slot Konfigurasi (Kiri) -->
    <template #config>
      <!-- Action Bar -->
      <div class="flex items-center justify-between gap-2 p-3 rounded-xl border theme-border theme-bg-secondary">
        <span class="text-xs font-bold theme-text-heading flex items-center gap-1.5">
          <SlidersHorizontal class="w-3.5 h-3.5 text-emerald-500" />
          Konfigurasi SK
        </span>

        <div class="flex items-center gap-2">
          <BaseButton
            text="Reset"
            variant="secondary"
            size="sm"
            title="Reset pengaturan SK ke default"
            @click="resetToDefault"
          >
            <template #icon>
              <RotateCcw class="w-3.5 h-3.5" />
            </template>
          </BaseButton>

          <BaseButton
            text="Cetak SK"
            variant="primary"
            size="sm"
            title="Cetak SK Pembagian Tugas"
            @click="handlePrint"
          >
            <template #icon>
              <Printer class="w-3.5 h-3.5" />
            </template>
          </BaseButton>
        </div>
      </div>

      <!-- Card 1: Identitas SK -->
      <div class="rounded-xl border theme-bg-secondary theme-border overflow-hidden">
        <div class="px-4 py-3 border-b theme-border flex items-center justify-between">
          <span class="text-xs font-bold theme-text-heading flex items-center gap-2">
            <FileText class="w-4 h-4 text-emerald-500" />
            Identitas Surat Keputusan
          </span>
        </div>

        <div class="p-4 space-y-4">
          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Nomor Surat Keputusan</label>
            <input
              v-model="nomorSk"
              type="text"
              :placeholder="`Contoh: 001/MI-B/SK/VII/${currentYear}`"
              class="w-full h-9 px-3 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 theme-text focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
            />
            <p class="text-[11px] theme-text-muted">Nomor surat resmi penetapan pembagian tugas mengajar.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Tanggal Penetapan</label>
              <input
                v-model="tanggalSk"
                type="date"
                class="w-full h-9 px-3 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 theme-text focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Ditetapkan di</label>
              <input
                v-model="kotaCustom"
                type="text"
                :placeholder="defaultKota"
                class="w-full h-9 px-3 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 theme-text focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Tahun Pelajaran</label>
              <input
                v-model="tahunPelajaran"
                type="text"
                placeholder="2026/2027"
                class="w-full h-9 px-3 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 theme-text focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Semester</label>
              <SearchableSelect
                v-model="semester"
                :options="['Ganjil', 'Genap']"
                size="sm"
                placeholder="Pilih Semester"
                search-placeholder="Cari semester..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Card 2: Ringkasan Data dari Jadwal Reguler -->
      <div class="rounded-xl border theme-bg-secondary theme-border overflow-hidden">
        <div class="px-4 py-3 border-b theme-border flex items-center justify-between">
          <span class="text-xs font-bold theme-text-heading flex items-center gap-2">
            <Users class="w-4 h-4 text-emerald-500" />
            Guru Terjadwal ({{ daftarTugasGuru.length }})
          </span>
          <span class="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            Total: {{ totalSemuaJp }} JP
          </span>
        </div>

        <div class="p-4 space-y-2.5 max-h-96 overflow-y-auto">
          <div
            v-for="(item, idx) in daftarTugasGuru"
            :key="item.id"
            class="p-3 rounded-xl border theme-border theme-bg space-y-2"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-xs font-semibold theme-text-heading truncate">
                  {{ idx + 1 }}. {{ formatNamaGelar(item.nama) }}
                </p>
                <p class="text-[11px] theme-text-muted truncate">
                  {{ item.mapelList.join(', ') || '-' }}
                </p>
              </div>
              <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                {{ item.totalJp }} JP
              </span>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] theme-text-muted block">Tugas Tambahan (Opsional)</label>
              <input
                v-model="tugasTambahanMap[String(item.id)]"
                type="text"
                :placeholder="item.defaultTugasTambahan || 'Contoh: Wali Kelas / Pembina Pramuka'"
                class="w-full h-7 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs theme-text outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div v-if="daftarTugasGuru.length === 0" class="text-center py-6 theme-text-muted text-xs">
            Belum ada data jadwal reguler yang tersusun. Silakan susun jadwal terlebih dahulu.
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
            <!-- Kop Madrasah Resmi -->
            <KopSurat />

            <!-- Judul SK -->
            <div class="mt-5 text-center leading-normal">
              <p class="font-bold text-[12pt] uppercase tracking-wide">SURAT KEPUTUSAN</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }}</p>
              <p class="text-[10pt] mt-1 font-normal">NOMOR: {{ nomorSk || `......./MI-B/SK/VII/${currentYear}` }}</p>
              <p class="mt-2 text-[10pt] uppercase font-semibold">TENTANG</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">
                PEMBAGIAN TUGAS GURU DALAM KEGIATAN BELAJAR MENGAJAR (KBM) DAN TUGAS TAMBAHAN
              </p>
              <p class="font-bold text-[11pt] uppercase">
                SEMESTER {{ semester.toUpperCase() }} TAHUN PELAJARAN {{ tahunPelajaran }}
              </p>
              <p class="mt-3 text-[10pt] font-semibold">DENGAN RAHMAT TUHAN YANG MAHA ESA</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }},</p>
            </div>

            <!-- Konsideran -->
            <div class="mt-4 text-[10pt] leading-[1.6]">
              <table class="w-full border-none sk-table">
                <tr class="align-top">
                  <td class="w-24 py-1 font-semibold">Menimbang</td>
                  <td class="w-4 py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-[lower-alpha] pl-4 space-y-1">
                      <li>
                        Bahwa dalam rangka memperlancar pelaksanaan Kegiatan Belajar Mengajar (KBM) dan tugas tambahan pada {{ namaMadrasah }} Semester {{ semester }} Tahun Pelajaran {{ tahunPelajaran }}, dipandang perlu menetapkan pembagian tugas mengajar bagi guru;
                      </li>
                      <li>
                        Bahwa guru yang tercantum dalam lampiran surat keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas sesuai jadwal pelajaran reguler yang telah ditetapkan.
                      </li>
                    </ol>
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">Mengingat</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-decimal pl-4 space-y-1">
                      <li>Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;</li>
                      <li>Undang-Undang Nomor 14 Tahun 2005 tentang Guru dan Dosen;</li>
                      <li>Peraturan Pemerintah Nomor 4 Tahun 2022 tentang Standar Nasional Pendidikan;</li>
                      <li>Peraturan Menteri Agama RI Nomor 90 Tahun 2013 tentang Penyelenggaraan Pendidikan Madrasah sebagaimana telah beberapa kali diubah;</li>
                      <li>Keputusan Menteri Agama RI tentang Pedoman Implementasi Kurikulum pada Madrasah dan Kalender Pendidikan Madrasah Tahun Pelajaran {{ tahunPelajaran }}.</li>
                    </ol>
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-2 font-semibold" colspan="3">
                    <p class="text-center uppercase tracking-wider font-bold my-1">MEMUTUSKAN</p>
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">Menetapkan</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 font-semibold uppercase">
                    KEPUTUSAN KEPALA {{ namaMadrasah }} TENTANG PEMBAGIAN TUGAS GURU DALAM KEGIATAN BELAJAR MENGAJAR DAN TUGAS TAMBAHAN SEMESTER {{ semester }} TAHUN PELAJARAN {{ tahunPelajaran }}.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KESATU</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    Menugaskan guru sebagaimana tercantum pada lampiran surat keputusan ini untuk melaksanakan Kegiatan Belajar Mengajar (KBM) sesuai mata pelajaran, kelas, dan alokasi jam mengajar reguler yang telah ditetapkan.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEDUA</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    Masing-masing guru wajib menyusun perangkat pembelajaran, melaksanakan proses pembelajaran, melakukan penilaian hasil belajar, serta melaporkan pelaksanaannya secara berkala kepada Kepala Madrasah.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KETIGA</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran madrasah yang sesuai.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEEMPAT</td>
                  <td class="py-1 text-center">:</td>
                  <td class="py-1 text-justify font-normal">
                    Keputusan ini berlaku sejak tanggal ditetapkan pada tahun {{ tahunPenetapan }}, dengan ketentuan apabila di kemudian hari terdapat kekeliruan akan diadakan perbaikan sebagaimana mestinya.
                  </td>
                </tr>
              </table>
            </div>
          </div>

          <!-- Tanda Tangan Halaman 1 -->
          <div class="mt-6 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-left">
              <table class="w-full border-none sk-table">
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
                <div class="h-18"></div>
                <p class="font-bold underline">{{ formatNamaGelar(kepalaMadrasahName) }}</p>
                <p v-if="kepalaMadrasahId" class="font-normal text-[9.5pt]">{{ kepalaMadrasahIdLabel }}. {{ kepalaMadrasahId }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- =============================================================== -->
        <!-- HALAMAN 2: LAMPIRAN PEMBAGIAN TUGAS MENGAJAR                    -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-before bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0">
          <div>
            <!-- Header Lampiran -->
            <div class="flex justify-end text-[9pt] leading-normal">
              <div class="w-84 text-left">
                <table class="w-full border-none sk-table">
                  <tr class="align-top">
                    <td class="w-20 font-semibold">Lampiran</td>
                    <td class="w-2 text-center">:</td>
                    <td>Keputusan Kepala {{ namaMadrasah }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Nomor</td>
                    <td class="text-center">:</td>
                    <td>{{ nomorSk || `......./MI-B/SK/VII/${currentYear}` }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tanggal</td>
                    <td class="text-center">:</td>
                    <td>{{ formatTanggalIndo(tanggalSk) }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tentang</td>
                    <td class="text-center">:</td>
                    <td>Pembagian Tugas Guru Semester {{ semester }} TP {{ tahunPelajaran }}</td>
                  </tr>
                </table>
              </div>
            </div>

            <div class="border-b border-black my-3"></div>

            <!-- Judul Lampiran -->
            <div class="mt-3 text-center leading-normal">
              <p class="font-bold text-[11pt] uppercase tracking-wide">
                PEMBAGIAN TUGAS GURU DALAM KEGIATAN BELAJAR MENGAJAR (KBM)
              </p>
              <p class="font-bold text-[10.5pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} SEMESTER {{ semester.toUpperCase() }} TAHUN PELAJARAN {{ tahunPelajaran }}
              </p>
            </div>

            <!-- Tabel Pembagian Tugas -->
            <table class="w-full border-collapse border border-black text-[9pt] mt-4 lampiran-table">
              <thead>
                <tr class="bg-gray-100 print:bg-gray-100">
                  <th class="border border-black px-2 py-2 text-center w-9 font-bold">NO</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">NAMA GURU / ID</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">JABATAN / STATUS</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">MATA PELAJARAN</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">KELAS</th>
                  <th class="border border-black px-2 py-2 text-center w-14 font-bold">JML JP</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">TUGAS TAMBAHAN</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in daftarTugasGuru" :key="'print-' + item.id">
                  <td class="border border-black px-2 py-1.5 text-center align-top">{{ idx + 1 }}</td>
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    <div class="font-semibold">{{ formatNamaGelar(item.nama) }}</div>
                    <div v-if="item.identitas !== '-'" class="text-[8pt] text-zinc-700">
                      {{ item.identitasLabel }}: {{ item.identitas }}
                    </div>
                  </td>
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    {{ item.jabatan }}
                  </td>
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    {{ item.mapelList.join(", ") || "-" }}
                  </td>
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    {{ item.kelasList.join(", ") || "-" }}
                  </td>
                  <td class="border border-black px-2 py-1.5 text-center font-semibold align-top">
                    {{ item.totalJp }}
                  </td>
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    {{ getTugasTambahan(item) }}
                  </td>
                </tr>
                <tr v-if="daftarTugasGuru.length > 0" class="bg-gray-100 print:bg-gray-100 font-bold">
                  <td colspan="5" class="border border-black px-2.5 py-1.5 text-right uppercase">Total Jam Mengajar</td>
                  <td class="border border-black px-2 py-1.5 text-center">{{ totalSemuaJp }}</td>
                  <td class="border border-black px-2.5 py-1.5"></td>
                </tr>
                <tr v-if="daftarTugasGuru.length === 0">
                  <td colspan="7" class="border border-black px-3 py-6 text-center text-zinc-500">
                    Belum ada data jadwal pelajaran reguler yang tersusun.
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
              <div class="h-18"></div>
              <p class="font-bold underline">{{ formatNamaGelar(kepalaMadrasahName) }}</p>
              <p v-if="kepalaMadrasahId" class="font-normal text-[9.5pt]">{{ kepalaMadrasahIdLabel }}. {{ kepalaMadrasahId }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </PrintPreviewLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from "vue";
import { Printer, RotateCcw, SlidersHorizontal, FileText, Users } from "lucide-vue-next";
import PrintPreviewLayout from "~/components/ui/PrintPreviewLayout.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import { useMasterData } from "~/composables/data/useMasterData";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { formatNamaGelar } from "~/utils/formatName";

const props = defineProps<{
  gtkData: any[];
  kelasData: any[];
  kurikulumData: any[];
  jadwalData: any[];
  tahunPelajaran?: string;
  semester?: string;
}>();

const { dataMadrasah, initMasterData } = useMasterData();
const { currentAcademicYear, currentSemester } = useAcademicYear();

const currentYear = new Date().getFullYear();
const STORAGE_KEY = "sopokdate_sk_pembagian_tugas";

const nomorSk = ref("");
const tanggalSk = ref(new Date().toISOString().slice(0, 10));
const kotaCustom = ref("");
const tahunPelajaran = ref(props.tahunPelajaran || currentAcademicYear.value || `${currentYear}/${currentYear + 1}`);
const semester = ref(props.semester || currentSemester.value || "Ganjil");
const tugasTambahanMap = reactive<Record<string, string>>({});

watch(
  () => [props.tahunPelajaran, props.semester],
  ([newTapel, newSem]) => {
    if (newTapel) tahunPelajaran.value = newTapel;
    if (newSem) semester.value = newSem;
  },
);

const madrasahInfo = computed(() => {
  const list = dataMadrasah.value || [];
  return list[0] || {};
});

const namaMadrasah = computed(() => {
  return madrasahInfo.value?.nama_madrasah || madrasahInfo.value?.nama || "Madrasah Ibtidaiyah";
});

const defaultKota = computed(() => {
  return madrasahInfo.value?.kecamatan || madrasahInfo.value?.kabupaten || "Penyenggir";
});

const kotaPenetapan = computed(() => {
  return kotaCustom.value.trim() || defaultKota.value;
});

const tahunPenetapan = computed(() => {
  if (tanggalSk.value && tanggalSk.value.length >= 4) {
    return tanggalSk.value.slice(0, 4);
  }
  return String(currentYear);
});

const kepalaMadrasah = computed(() => {
  return (props.gtkData || []).find(
    (g: any) => g.tugas && String(g.tugas).toLowerCase().includes("kepala madrasah"),
  );
});

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value?.nama_lengkap || "_____________________________";
});

const kepalaMadrasahIdLabel = computed(() => {
  const g = kepalaMadrasah.value;
  if (!g) return "NIP";
  if (g.nip && g.nip !== "-") return "NIP";
  if (g.nuptk && g.nuptk !== "-") return "NUPTK";
  return "PegID";
});

const kepalaMadrasahId = computed(() => {
  const g = kepalaMadrasah.value;
  if (!g) return "";
  const val = g.nip && g.nip !== "-" ? g.nip : g.nuptk && g.nuptk !== "-" ? g.nuptk : g.peg_id;
  return val && val !== "-" ? String(val) : "";
});

// Map lookup untuk kelas & mapel
const kelasNameMap = computed(() => {
  const map = new Map<string, string>();
  (props.kelasData || []).forEach((k: any) => {
    map.set(String(k.id_kelas), k.nama_kelas || String(k.id_kelas));
  });
  return map;
});

const mapelNameMap = computed(() => {
  const map = new Map<number, string>();
  (props.kurikulumData || []).forEach((m: any) => {
    map.set(Number(m.id), m.nama_mapel || `Mapel ${m.id}`);
  });
  return map;
});

// Daftar pembagian tugas otomatis dari jadwal reguler
const daftarTugasGuru = computed(() => {
  const schedules = props.jadwalData || [];
  const teachers = props.gtkData || [];

  const grouped = new Map<
    number,
    {
      jp: number;
      mapelSet: Set<string>;
      kelasSet: Set<string>;
    }
  >();

  for (const sch of schedules) {
    const guruId = Number(sch.guru_id);
    if (!guruId) continue;

    if (!grouped.has(guruId)) {
      grouped.set(guruId, {
        jp: 0,
        mapelSet: new Set<string>(),
        kelasSet: new Set<string>(),
      });
    }

    const entry = grouped.get(guruId)!;
    entry.jp += 1;

    const mapelName = mapelNameMap.value.get(Number(sch.mapel_id));
    if (mapelName) entry.mapelSet.add(mapelName);

    const kelasName = kelasNameMap.value.get(String(sch.kelas_id)) || String(sch.kelas_id || "");
    if (kelasName) entry.kelasSet.add(kelasName);
  }

  // Deteksi wali kelas dari dataKelas (cocokkan berdasarkan id, PegID, atau nama lengkap)
  const waliKelasMap = new Map<number, string>();
  (props.kelasData || []).forEach((k: any) => {
    const waliRaw = k.wali_kelas ?? k.waliKelas;
    if (!waliRaw || String(waliRaw).trim() === "-" || String(waliRaw).trim() === "") return;

    const waliStr = String(waliRaw).trim();
    const waliLower = waliStr.toLowerCase();
    const kelasLabel = k.nama_kelas || k.namaKelas || k.id_kelas || k.idKelas || "";
    if (!kelasLabel) return;

    const matchedGuru = teachers.find((g: any) => {
      const gId = g.id !== undefined && g.id !== null ? String(g.id).trim() : "";
      const gPegId = String(g.peg_id ?? g.PegID ?? "").trim();
      const gName = String(g.nama_lengkap ?? g.title ?? "").trim().toLowerCase();
      return (
        (gId && gId === waliStr) ||
        (gPegId && gPegId !== "-" && gPegId === waliStr) ||
        (gName && gName === waliLower)
      );
    });

    if (matchedGuru) {
      const existing = waliKelasMap.get(Number(matchedGuru.id));
      const label = `Wali Kelas ${kelasLabel}`;
      waliKelasMap.set(
        Number(matchedGuru.id),
        existing ? `${existing}, ${kelasLabel}` : label,
      );
    }
  });

  const rows = [];
  for (const [guruId, info] of grouped.entries()) {
    const guru = teachers.find((g: any) => Number(g.id) === guruId);
    if (!guru) continue;

    const nip = guru.nip && guru.nip !== "-" ? guru.nip : "";
    const nuptk = guru.nuptk && guru.nuptk !== "-" ? guru.nuptk : "";
    const pegId = guru.peg_id && guru.peg_id !== "-" ? guru.peg_id : "";

    const identitasLabel = nip ? "NIP" : nuptk ? "NUPTK" : "PegID";
    const identitas = nip || nuptk || pegId || "-";

    const gtkWaliRaw = String(guru.wali_kelas ?? guru.WaliKelas ?? "").trim();
    const gtkWaliLabel =
      gtkWaliRaw && gtkWaliRaw !== "-"
        ? gtkWaliRaw.toLowerCase().startsWith("wali")
          ? gtkWaliRaw
          : `Wali Kelas ${gtkWaliRaw}`
        : "";
    const defaultWali = waliKelasMap.get(guruId) || gtkWaliLabel;

    rows.push({
      id: guruId,
      nama: guru.nama_lengkap || "-",
      identitasLabel,
      identitas,
      jabatan: guru.status_kepegawaian && guru.status_kepegawaian !== "-" ? guru.status_kepegawaian : guru.tugas || "Guru",
      mapelList: Array.from(info.mapelSet),
      kelasList: Array.from(info.kelasSet).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true }),
      ),
      totalJp: info.jp,
      defaultTugasTambahan: defaultWali,
    });
  }

  return rows.sort((a, b) => a.nama.localeCompare(b.nama));
});

const totalSemuaJp = computed(() => {
  return daftarTugasGuru.value.reduce((sum, item) => sum + item.totalJp, 0);
});

const getTugasTambahan = (item: { id: number; defaultTugasTambahan: string }): string => {
  const custom = tugasTambahanMap[String(item.id)];
  if (custom && custom.trim()) return custom.trim();
  return item.defaultTugasTambahan || "-";
};

const formatTanggalIndo = (dateStr: string): string => {
  if (!dateStr) return "............................";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "............................";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const handlePrint = () => {
  window.print();
};

const resetToDefault = () => {
  nomorSk.value = "";
  tanggalSk.value = new Date().toISOString().slice(0, 10);
  kotaCustom.value = "";
  tahunPelajaran.value = currentAcademicYear.value || `${currentYear}/${currentYear + 1}`;
  semester.value = currentSemester.value || "Ganjil";
  Object.keys(tugasTambahanMap).forEach((k) => delete tugasTambahanMap[k]);
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
};

const saveToStorage = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        nomorSk: nomorSk.value,
        tanggalSk: tanggalSk.value,
        kotaCustom: kotaCustom.value,
        tahunPelajaran: tahunPelajaran.value,
        semester: semester.value,
        tugasTambahanMap: { ...tugasTambahanMap },
      }),
    );
  } catch {
    // Abaikan jika storage penuh
  }
};

const loadFromStorage = () => {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.nomorSk !== undefined) nomorSk.value = parsed.nomorSk;
    if (parsed.tanggalSk) tanggalSk.value = parsed.tanggalSk;
    if (parsed.kotaCustom !== undefined) kotaCustom.value = parsed.kotaCustom;
    if (parsed.tahunPelajaran) tahunPelajaran.value = parsed.tahunPelajaran;
    if (parsed.semester) semester.value = parsed.semester;
    if (parsed.tugasTambahanMap && typeof parsed.tugasTambahanMap === "object") {
      Object.assign(tugasTambahanMap, parsed.tugasTambahanMap);
    }
  } catch {
    // Abaikan jika JSON rusak
  }
};

watch([nomorSk, tanggalSk, kotaCustom, tahunPelajaran, semester, tugasTambahanMap], saveToStorage, {
  deep: true,
});

onMounted(() => {
  initMasterData();
  loadFromStorage();
});
</script>

<style scoped>
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}

@media print {
  .sk-table th,
  .sk-table td {
    border: none !important;
  }

  .lampiran-table th,
  .lampiran-table td {
    border: 1px solid black !important;
    color: black !important;
  }
}
</style>
