<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12">
    <!-- Page Header -->
    <PageHeader
      title="Sampul Dokumen"
      subtitle="Format cetak sampul berkas pencairan, absen siswa, dan jurnal mengajar guru madrasah"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Dokumen', to: '/dokumen/surat' },
        { label: 'Sampul' }
      ]"
    />

    <!-- Form Standard Engine -->
    <FormStandard :templates="templatesData" jenis_doc="Sampul" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import PageHeader from "~/components/ui/PageHeader.vue";
import FormStandard from "~/components/form/FormStandard.vue";
import { useTableData } from "~/composables/data/useTableData";

const { loadData: loadDataGtk, cardData: dataGtk } = useTableData();
const { loadData: loadDataKelas, cardData: dataKelas } = useTableData();

const guruOptions = ref<{ value: string; label: string }[]>([]);
const kelasOptions = ref<{ value: string; label: string }[]>([]);

// Populate guruOptions dynamically
watch(
  dataGtk,
  (newData) => {
    if (newData && Array.isArray(newData)) {
      guruOptions.value = newData
        .map((item: any) => item.title || item.nama_lengkap || item.name)
        .filter(Boolean)
        .map((title: string) => ({
          value: title,
          label: title,
        }));
    }
  },
  { immediate: true },
);

// Populate kelasOptions dynamically
watch(
  dataKelas,
  (newData) => {
    if (newData && Array.isArray(newData)) {
      kelasOptions.value = newData
        .filter((k: any) => k.namaKelas)
        .map((k: any) => ({
          value: k.namaKelas,
          label: k.namaKelas,
        }));
    }
  },
  { immediate: true },
);

const kelasGuruMapelOptions = computed(() => [
  ...kelasOptions.value,
  { value: "I - VI ( Semua Kelas )", label: "I - VI ( Semua Kelas )" },
]);

const monthOptions = [
  { value: "JANUARI", label: "Januari" },
  { value: "FEBRUARI", label: "Februari" },
  { value: "MARET", label: "Maret" },
  { value: "APRIL", label: "April" },
  { value: "MEI", label: "Mei" },
  { value: "JUNI", label: "Juni" },
  { value: "JULI", label: "Juli" },
  { value: "AGUSTUS", label: "Agustus" },
  { value: "SEPTEMBER", label: "September" },
  { value: "OKTOBER", label: "Oktober" },
  { value: "NOVEMBER", label: "November" },
  { value: "DESEMBER", label: "Desember" },
];

const templatesData = computed(() => [
  {
    type: "cover",
    title: "Sampul Berkas Pencairan TPG",
    preview: "/assets/images/topography.svg",
    inputs: [
      {
        name: "bulan",
        label: "Bulan Pemberkasan",
        type: "select",
        options: monthOptions,
      },
      {
        name: "verifikasi",
        label: "Link Berkas / Kode Verifikasi",
        type: "text",
      },
    ],
  },
  {
    type: "sampulAbsenSiswa",
    title: "Sampul Absen & Nilai Siswa",
    preview: "/assets/images/topography.svg",
    inputs: [
      {
        name: "kelas",
        label: "Kelas",
        type: "select",
        options: kelasOptions.value,
      },
      {
        name: "wali_kelas",
        label: "Wali Kelas",
        type: "select",
        options: guruOptions.value,
      },
      {
        name: "jml_siswa",
        label: "Jumlah Siswa",
        type: "number",
      },
    ],
  },
  {
    type: "sampulAbsenSiswaGuruMapel",
    title: "Sampul Absen Guru Mapel",
    preview: "/assets/images/topography.svg",
    inputs: [
      {
        name: "kelas",
        label: "Kelas",
        type: "select",
        options: kelasGuruMapelOptions.value,
      },
      {
        name: "nama_guru",
        label: "Nama Guru",
        type: "select",
        options: guruOptions.value,
      },
      {
        name: "mapel",
        label: "Mata Pelajaran",
        type: "text",
      },
    ],
  },
]);

onMounted(async () => {
  await loadDataGtk("DataGtk");
  await loadDataKelas("DataKelas");
});
</script>
