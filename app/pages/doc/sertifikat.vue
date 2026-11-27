<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12">
    <!-- Page Header -->
    <PageHeader
      title="Sertifikat Madrasah"
      subtitle="Buat dan kelola piagam penghargaan serta sertifikat prestasi juara kelas santri"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Dokumen', to: '/dokumen/surat' },
        { label: 'Sertifikat' }
      ]"
    />

    <!-- Tab Menu -->
    <BaseTabs
      v-model="activeTab"
      :tabs="tabItems"
      class="print:hidden"
    />

    <!-- Tab Content -->
    <div v-show="activeTab === 'create'">
      <SertifikatForm
        :templates="templatesData"
        jenis_doc="Sertifikat"
        @formDataChanged="handleFormUpdate"
      />
    </div>

    <div v-if="activeTab === 'sent'">
      <SentSertifikatList />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { Award, History } from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import SertifikatForm from "~/components/form/FormStandard.vue";
import SentSertifikatList from "~/components/document/SentSertifikatList.vue";
import { useTableData } from "~/composables/data/useTableData";

const activeTab = ref("create");
const tabItems = [
  { key: "create", label: "Buat Sertifikat", icon: Award },
  { key: "sent", label: "Sertifikat Terkirim", icon: History },
];

const { loadData: loadDataGtk, cardData: dataGtk } = useTableData();
const { loadData: loadDataSiswa, cardData: dataSiswa } = useTableData();
const { loadData: loadDataKelas, cardData: dataKelas } = useTableData();

const waliOptions = ref<{ value: string; label: string }[]>([]);
const siswaOptions = ref<{ value: string; label: string }[]>([]);
const kelasOptions = ref<{ value: string; label: string }[]>([]);

const templatesData = ref([
  {
    type: "juaraKelas",
    title: "Sertifikat Juara Kelas",
    preview: "/assets/images/previews/sertifikat-juara-kelas.webp",
    inputs: [
      {
        name: "kelas",
        label: "Kelas",
        type: "select",
        options: kelasOptions.value,
      },
      {
        name: "nama_lengkap",
        label: "Nama Siswa",
        type: "select",
        options: siswaOptions.value,
      },
      { name: "nisn", label: "NISN", type: "text" },
      {
        name: "wali_kelas",
        label: "Wali Kelas",
        type: "select",
        options: waliOptions.value,
      },
      {
        name: "juara",
        label: "Juara ke-",
        type: "select",
        options: [
          { value: "1", label: "Juara 1 (Satu)" },
          { value: "2", label: "Juara 2 (Dua)" },
          { value: "3", label: "Juara 3 (Tiga)" },
        ],
      },
      { name: "date", label: "Tanggal Surat", type: "date" },
      { name: "nomor", label: "No Surat Keluar", type: "no-surat" },
    ],
  },
]);

// Watch dataGtk to update waliOptions
watch(
  dataGtk,
  (newData) => {
    if (newData && Array.isArray(newData)) {
      waliOptions.value = newData
        .map((item: any) => item.title || item.nama_lengkap || item.name)
        .filter(Boolean)
        .map((title: string) => ({
          value: title,
          label: title,
        }));

      const waliInput = templatesData.value[0].inputs.find(
        (input) => input.name === "wali_kelas",
      );
      if (waliInput) {
        waliInput.options = waliOptions.value;
      }
    }
  },
  { immediate: true },
);

// Watch dataKelas to populate kelasOptions dynamically
watch(
  dataKelas,
  (newData) => {
    if (newData && Array.isArray(newData)) {
      kelasOptions.value = newData
        .filter((k: any) => k.idKelas && k.namaKelas)
        .map((k: any) => ({
          value: k.namaKelas,
          label: k.namaKelas,
        }));

      const kelasInput = templatesData.value[0].inputs.find(
        (input) => input.name === "kelas",
      );
      if (kelasInput) {
        kelasInput.options = kelasOptions.value;
      }
    }
  },
  { immediate: true },
);

// Helper function to read student data fields case-insensitively and space-insensitively
const getStudentField = (student: any, fieldName: string): string => {
  if (!student) return "";
  const lowerField = fieldName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");
  for (const key of Object.keys(student)) {
    const lowerKey = key
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, "");
    if (lowerKey === lowerField) {
      return String(student[key] ?? "");
    }
  }
  return "";
};

let lastSelectedStudent = "";
let lastSelectedClass = "";

// Handle form inputs updates to implement dynamic filters and autofills
const handleFormUpdate = ({ formData, templateType }: { formData: Record<string, string>; templateType: string | undefined }) => {
  if (templateType !== "juaraKelas" || !Array.isArray(dataSiswa.value)) return;

  const currentClass = formData.kelas;
  const currentStudentName = formData.nama_lengkap;

  // Build mapping from classId to className
  const kelasMap: Record<string, string> = {};
  if (Array.isArray(dataKelas.value)) {
    dataKelas.value.forEach((k: any) => {
      if (k.idKelas && k.namaKelas) {
        kelasMap[k.idKelas] = k.namaKelas;
      }
    });
  }

  // 1. Jika kelas berubah, update daftar nama siswa untuk kelas tersebut
  if (currentClass !== lastSelectedClass) {
    lastSelectedClass = currentClass;

    const filteredStudents = (dataSiswa.value as any[])
      .filter((student) => {
        const studentClassId = getStudentField(student, "tingkat - rombel");
        const studentClassName = kelasMap[studentClassId] || studentClassId;
        return studentClassName === currentClass;
      })
      .sort((a, b) => {
        const aName = getStudentField(a, "nama");
        const bName = getStudentField(b, "nama");
        return aName.localeCompare(bName);
      });

    siswaOptions.value = filteredStudents.map((student) => {
      const name = getStudentField(student, "nama");
      return {
        value: name,
        label: name,
      };
    });

    const studentInput = templatesData.value[0].inputs.find(
      (input) => input.name === "nama_lengkap",
    );
    if (studentInput) {
      studentInput.options = siswaOptions.value;
    }

    // Auto-fill Wali Kelas dari DataKelas (Lookup via ID or PegID)
    if (Array.isArray(dataKelas.value) && Array.isArray(dataGtk.value)) {
      const classInfo = (dataKelas.value as any[]).find(
        (k) => k.namaKelas === currentClass,
      );
      if (classInfo && classInfo.waliKelas) {
        const teacher = (dataGtk.value as any[]).find(
          (g) =>
            String(g.id).trim() === String(classInfo.waliKelas).trim() ||
            String(g.PegID).trim() === String(classInfo.waliKelas).trim()
        );
        formData.wali_kelas = teacher ? (teacher.title || teacher.nama_lengkap) : classInfo.waliKelas;
      } else {
        formData.wali_kelas = "";
      }
    } else {
      formData.wali_kelas = "";
    }

    // Reset nama dan NISN jika kelas berubah
    formData.nama_lengkap = "";
    formData.nisn = "";
  }

  // 2. Jika nama siswa dipilih, otomatis isi NISN
  if (currentStudentName && currentStudentName !== lastSelectedStudent) {
    lastSelectedStudent = currentStudentName;

    const studentInfo = (dataSiswa.value as any[]).find((student) => {
      const name = getStudentField(student, "nama");
      const studentClassId = getStudentField(student, "tingkat - rombel");
      const studentClassName = kelasMap[studentClassId] || studentClassId;
      return name === currentStudentName && studentClassName === currentClass;
    });

    if (studentInfo) {
      formData.nisn = getStudentField(studentInfo, "nisn") || "";
    }
  }
};

onMounted(async () => {
  await loadDataGtk("DataGtk");
  await loadDataSiswa("DataSiswa");
  await loadDataKelas("DataKelas");
});
</script>
