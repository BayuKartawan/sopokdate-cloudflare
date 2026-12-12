<template>
  <div id="sertifikat-wrapper" class="w-[297mm] h-[210mm] py-32 px-34 text-black font-arial text-center blangko">
    <!-- kop surat -->
    <KopSertifikat />

    <!-- BODY -->
    <div class="mt-3">
      <div class="text-[24pt]">
        <span class="border-b-2 border-sky-950 text-sky-950 text-4xl rounded_sans_serif_7">PIAGAM PENGHARGAAN</span>
      </div>
      <!-- no surat -->
      <div class="flex justify-center h-4 w-93 mx-auto gap-1">
        <p class="text-base">No :</p>
        <p class="text-base">{{ nomor }}</p>
      </div>

      <p class="mt-4 text-base">Piagam ini diberikan kepada:</p>
      <h2 class="text-[34pt] Mikalea text-emerald-900 underline">
        {{ formattedNamaLengkap }}
      </h2>

      <p class="text-base">( NISN. {{ nisn }} )</p>

      <p class="text-base mt-2">
        Atas keberhasilannya meraih Peringkat {{ juara }} Pada
        {{ displayKelas }} Semester {{ currentSemester }} <br />
        Tahun Pelajaran {{ currentAcademicYear }}
      </p>
    </div>

    <!-- FOOTER -->
    <div class="flex justify-between items-end">
      <!-- TTD -->
      <div class="flex-1 text-left">
        <p class="mt-4 text-base">Penyenggir, {{ formattedDate }}</p>
        <!-- flex horizontal -->
        <div class="flex justify-left gap-2">
          <div class="flex-1 flex flex-col items-start text-left">
            <p class="text-base">Kepala Madrasah</p>
            <p class="font-bold mt-21 text-base">ABDUL HALIM, S.Pd.I.</p>
          </div>

          <div class="flex-1 flex flex-col items-start text-left">
            <p class="text-base">Wali {{ displayKelas }}</p>
            <p class="font-bold mt-21 text-base">{{ wali_kelas }}</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center items-center gap-2 mb-2">
        <!-- rangking -->
        <div class="border-2 border-emerald-900 flex flex-col h-30 text-emerald-900 w-25">
          <div class="flex-1 flex items-center justify-center">
            <span class="font-bold text-8xl Mikalea">{{ juara }}</span>
          </div>
          <div class="flex items-center justify-center border-t-2 border-emerald-900 bg-emerald-900 text-white">
            <span class="text-[10px]">PERINGKAT</span>
          </div>
        </div>

        <!-- qrcode -->
        <div v-if="verifikasi" class="border-2 border-sky-900">
          <QrcodeVue :value="qrValue" :size="100" render-as="svg" :foreground="'#0c4a6e'" class="p-2" />
          <div class="flex items-center justify-center border-t-2 border-sky-900 bg-sky-900 text-white">
            <span class="text-[10px]">VERIFIKASI</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import QrcodeVue from "qrcode.vue";
import KopSertifikat from "./KopSertifikat.vue";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { computed, onMounted } from "vue";
import { formatTanggalIndo } from "~/utils/date";
import { useTableData } from "~/composables/data/useTableData";

interface KelasData {
  idKelas?: string;
  namaKelas?: string;
  [key: string]: unknown;
}

const { currentAcademicYear, currentSemester } = useAcademicYear();

const { cardData: dataKelas, loadData: loadDataKelas } = useTableData();

const props = defineProps<{
  nama_lengkap?: string;
  nisn?: string | number;
  juara?: string;
  kelas?: string;
  date?: string;
  nomor?: string;
  wali_kelas?: string;
  verifikasi?: string;
}>();

// Map kelas ID to its details
const kelasMap = computed<Record<string, KelasData>>(() => {
  const map: Record<string, KelasData> = {};
  const data = dataKelas.value as KelasData[] | null;
  if (Array.isArray(data)) {
    data.forEach((k) => {
      if (k.idKelas) {
        map[k.idKelas] = k;
      }
    });
  }
  return map;
});

const displayKelas = computed<string>(() => {
  if (!props.kelas) return "-";
  const classInfo = kelasMap.value[props.kelas];
  return classInfo ? classInfo.namaKelas ?? props.kelas : props.kelas;
});

const formattedDate = computed<string>(() => {
  return formatTanggalIndo(props.date);
});

// Format QR Code value
const qrValue = computed<string>(() => {
  const nama = props.nama_lengkap || "";
  const link = "https://minwpenyenggir.vercel.app/verif-sertifikat";
  const kode = props.verifikasi || "";
  return `Nama Siswa: ${nama}\nLink Verifikasi: ${link}\nKode Verif: ${kode}`;
});

// Format nama lengkap ke title case
const formattedNamaLengkap = computed<string>(() => {
  return (props.nama_lengkap || "")
    .toLowerCase()
    .replace(/\b\w/g, (l: string) => l.toUpperCase());
});

onMounted(() => {
  loadDataKelas("DataKelas");
});
</script>

<style scoped>
#sertifikat-wrapper {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
}

.blangko {
  background-image: url("/assets/images/blangko-piagam.svg");
  background-size: cover;
  /* atau contain */
  background-repeat: no-repeat;
  background-position: center;
}
</style>
