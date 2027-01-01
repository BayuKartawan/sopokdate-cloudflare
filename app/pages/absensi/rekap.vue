<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Page Header -->
      <UiPageHeader
        title="Rekap Absensi Siswa"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Absensi', to: '/absensi/siswa' },
          { label: 'Rekap Absensi' },
        ]"
      >
        <template #actions>
          <!-- Tab Kehadiran Actions -->
          <template v-if="activeTab === 'kehadiran' && rekapData.length > 0">
            <PrintButton>
              <PrintRekapPresensi
                :rekap-data="rekapData"
                :current-class-name="currentClassName"
                :rekap-type="rekapType"
                :selected-semester="selectedSemester"
                :selected-tapel="selectedTapel"
                :selected-month="selectedMonth"
                :month-names="monthNames"
                :start-date="startDate"
                :end-date="endDate"
                :print-timestamp="printTimestamp"
                :wali-kelas-name="waliKelasName"
              />
            </PrintButton>
          </template>

          <!-- Tab Status Actions -->
          <template v-if="activeTab === 'status' && userRole === 'admin' && statusTableData.length > 0">
            <BaseButton
              :text="isDownloadingStatusJpg ? 'Memproses...' : 'Download JPG'"
              title="Unduh rekap status sebagai gambar JPG"
              @click="handleDownloadStatusJpg"
              :disabled="isDownloadingStatusJpg || isLoadingStatus"
            >
              <template #icon>
                <Camera v-if="!isDownloadingStatusJpg" class="w-4 h-4" />
                <Loader2 v-else class="w-4 h-4 animate-spin" />
              </template>
            </BaseButton>

            <PrintButton>
              <PrintStatusPengiriman
                :status-table-data="statusTableData"
                :status-semester="statusSemester"
                :status-tapel="statusTapel"
                :status-periode-label="statusPeriodeLabel"
                :avg-persentase-status="avgPersentaseStatus"
                :kelas-rendah-count="kelasRendahCount"
                :print-timestamp="printTimestamp"
              />
            </PrintButton>
          </template>

          <!-- Tab Peringkat Actions -->
          <template v-if="activeTab === 'peringkat' && userRole === 'admin' && rankedList.length > 0">
            <BaseButton
              :text="isDownloadingScreenshot ? 'Memproses...' : 'Download JPG'"
              title="Unduh peringkat ketidakhadiran sebagai gambar JPG"
              @click="downloadScreenshotJpg('print-template-peringkat')"
              :disabled="isDownloadingScreenshot || isLoadingPeringkat"
            >
              <template #icon>
                <Camera v-if="!isDownloadingScreenshot" class="w-4 h-4" />
                <Loader2 v-else class="w-4 h-4 animate-spin" />
              </template>
            </BaseButton>

            <PrintButton>
              <PrintRekapPeringkat
                :ranked-list="rankedList"
                :kategori-label="kategoriLabel"
                :kategori-peringkat="kategoriPeringkat"
                :top-limit="topLimit"
                :peringkat-semester="peringkatSemester"
                :peringkat-tapel="peringkatTapel"
                :filter-kelas-name="filterKelasId ? getClassName(filterKelasId) : 'Semua Kelas'"
                :print-timestamp="printTimestamp"
                :to-title-case="toTitleCase"
              />
            </PrintButton>
          </template>
        </template>
      </UiPageHeader>

      <!-- Tab Navigation (Minimalis & Ringan) -->
      <BaseTabs
        v-if="userRole === 'admin'"
        v-model="activeTab"
        :items="tabItems"
        variant="pills"
        class="mb-5"
        @change="handleTabChange"
      />

      <!-- TAB 1: REKAP KEHADIRAN -->
      <RekapKehadiranTab
        v-if="activeTab === 'kehadiran'"
        v-model:selected-class="selectedClass"
        v-model:selected-tapel="selectedTapel"
        v-model:selected-semester="selectedSemester"
        v-model:rekap-type="rekapType"
        v-model:selected-month="selectedMonth"
        v-model:start-date="startDate"
        v-model:end-date="endDate"
        :data-kelas="dataKelas || []"
        :rekap-data="rekapData"
        :is-loading="isLoading"
        :is-wali-kelas="isWaliKelas"
        :tapel-options="tapelOptions"
        :current-class-name="currentClassName"
        :month-names="monthNames"
        :to-title-case="toTitleCase"
        :format-date-indo="formatDateIndo"
        :hitung-persentase="hitungPersentase"
      />

      <!-- TAB 2: STATUS PENGIRIMAN ABSENSI -->
      <RekapStatusTab
        v-else-if="activeTab === 'status' && userRole === 'admin'"
        v-model:status-tapel="statusTapel"
        v-model:status-semester="statusSemester"
        :tapel-options="tapelOptions"
        :is-loading-status="isLoadingStatus"
        :status-table-data="statusTableData"
        :avg-persentase-status="avgPersentaseStatus"
        :kelas-rendah-count="kelasRendahCount"
        :status-periode-label="statusPeriodeLabel"
      />

      <!-- TAB 3: PERINGKAT KETIDAKHADIRAN -->
      <RekapPeringkatTab
        v-else-if="activeTab === 'peringkat' && userRole === 'admin'"
        v-model:peringkat-tapel="peringkatTapel"
        v-model:peringkat-semester="peringkatSemester"
        v-model:kategori-peringkat="kategoriPeringkat"
        v-model:filter-kelas-id="filterKelasId"
        :data-kelas="dataKelas || []"
        :tapel-options="tapelOptions"
        :is-loading-peringkat="isLoadingPeringkat"
        :raw-data="rawData"
        :ranked-list="rankedList"
        :kategori-label="kategoriLabel"
        :top-alpa-student="topAlpaStudent"
        :top-sakit-student="topSakitStudent"
        :top-izin-student="topIzinStudent"
        :get-class-name="getClassName"
        :to-title-case="toTitleCase"
      />

      <!-- Off-Screen Render untuk Screenshot JPG & Print -->
      <div style="position: fixed; left: -9999px; top: -9999px; width: 800px; pointer-events: none;" aria-hidden="true">
        <PrintStatusPengiriman
          v-if="activeTab === 'status' && statusTableData.length > 0"
          :status-table-data="statusTableData"
          :status-semester="statusSemester"
          :status-tapel="statusTapel"
          :status-periode-label="statusPeriodeLabel"
          :avg-persentase-status="avgPersentaseStatus"
          :kelas-rendah-count="kelasRendahCount"
          :print-timestamp="printTimestamp"
        />
        <PrintRekapPeringkat
          v-if="activeTab === 'peringkat' && rankedList.length > 0"
          :ranked-list="rankedList"
          :kategori-label="kategoriLabel"
          :kategori-peringkat="kategoriPeringkat"
          :top-limit="topLimit"
          :peringkat-semester="peringkatSemester"
          :peringkat-tapel="peringkatTapel"
          :filter-kelas-name="filterKelasId ? getClassName(filterKelasId) : 'Semua Kelas'"
          :print-timestamp="printTimestamp"
          :to-title-case="toTitleCase"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import {
  ClipboardList,
  Loader2,
  BarChart3,
  Trophy,
  Camera,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import RekapKehadiranTab from "~/components/absensi/RekapKehadiranTab.vue";
import RekapStatusTab from "~/components/absensi/RekapStatusTab.vue";
import RekapPeringkatTab from "~/components/absensi/RekapPeringkatTab.vue";
import PrintRekapPresensi from "~/components/absensi/print/PrintRekapPresensi.vue";
import PrintStatusPengiriman from "~/components/absensi/print/PrintStatusPengiriman.vue";
import PrintRekapPeringkat from "~/components/absensi/print/PrintRekapPeringkat.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useAuth } from "~/composables/auth/useAuth";
import { useRekapKehadiran } from "~/composables/absensi/useRekapKehadiran";
import { useRekapStatus } from "~/composables/absensi/useRekapStatus";
import { useRekapPeringkat } from "~/composables/absensi/useRekapPeringkat";
import { fetchFromApi } from "~/utils/api";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";

const { activeTapel, activeSemester } = useAcademicYear();

// Services & Config
const { getUserRole, getGtkId } = useAuth();
const { cardData: dataKelas, loadData: loadDataKelas } = useTableData();

// Tab State & Modal
const activeTab = ref<string>("kehadiran");
const tabItems = [
  { key: "kehadiran", label: "Rekap Kehadiran", icon: ClipboardList },
  { key: "status", label: "Status Pengiriman", icon: BarChart3 },
  { key: "peringkat", label: "Peringkat", icon: Trophy },
];

const handleTabChange = (item: any) => {
  if (item.key === "status") {
    switchToStatusTab();
  } else if (item.key === "peringkat") {
    switchToPeringkatTab();
  }
};

// User & Role States
const userRole = ref<string>("");
const userGtkId = ref<number | null>(null);
const isWaliKelas = ref<boolean>(false);
const selectedWaliClassId = ref<string>("");
const waliKelasName = ref<string>("");
const printTimestamp = ref<string>("");

// Composables
const {
  selectedClass,
  selectedTapel,
  selectedSemester,
  rekapType,
  selectedMonth,
  startDate,
  endDate,
  rekapData,
  isLoading,
  isExporting,
  tapelOptions,
  currentClassName,
  monthNames,
  getWeekRange,
  formatDateIndo,
  toTitleCase,
  hitungPersentase,
  exportToExcel,
} = useRekapKehadiran(dataKelas);

const {
  statusTapel,
  statusSemester,
  isLoadingStatus,
  isExportingStatus,
  isDownloadingStatusJpg,
  statusRawData,
  dataGtk,
  statusTableData,
  avgPersentaseStatus,
  kelasRendahCount,
  statusPeriodeLabel,
  fetchStatusData,
  exportStatusToExcel,
  downloadStatusJpg,
} = useRekapStatus(dataKelas);

const handleDownloadStatusJpg = async () => {
  updatePrintTimestamp();
  await downloadStatusJpg("print-template-status");
};

const {
  peringkatTapel,
  peringkatSemester,
  kategoriPeringkat,
  topLimit,
  filterKelasId,
  rawData,
  isLoadingPeringkat,
  isExportingPeringkat,
  isDownloadingScreenshot,
  kategoriLabel,
  rankedList,
  topAlpaStudent,
  topSakitStudent,
  topIzinStudent,
  getClassName,
  fetchPeringkatData,
  exportPeringkatToExcel,
  downloadScreenshotJpg,
} = useRekapPeringkat(dataKelas);

const switchToStatusTab = () => {
  if (userRole.value !== "admin") return;
  activeTab.value = "status";
  if (!statusRawData.value.length && statusTapel.value && statusSemester.value) {
    fetchStatusData();
  }
};

const switchToPeringkatTab = () => {
  if (userRole.value !== "admin") return;
  activeTab.value = "peringkat";
  if (!rawData.value.length && peringkatTapel.value && peringkatSemester.value) {
    fetchPeringkatData();
  }
};

watch([statusTapel, statusSemester], () => {
  if (activeTab.value === "status" && statusTapel.value && statusSemester.value) {
    fetchStatusData();
  }
});

watch([peringkatTapel, peringkatSemester], () => {
  if (activeTab.value === "peringkat" && peringkatTapel.value && peringkatSemester.value) {
    fetchPeringkatData();
  }
});

function cleanName(name: string) {
  if (!name) return "";
  let cleaned = name.split(",")[0];
  cleaned = cleaned.replace(/^(h\.|hj\.|dra\.|drs\.|prof\.|dr\.)\s+/gi, "");
  return cleaned.replace(/\./g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

const checkWaliKelasStatus = async () => {
  userRole.value = getUserRole() || "";
  const gId = getGtkId();
  userGtkId.value = gId ? parseInt(gId) : null;

  if (userRole.value === "guru" && userGtkId.value) {
    try {
      const gtkData = await fetchFromApi("DataGtk", false, null, {
        filter_col: "id",
        filter_val: String(userGtkId.value),
      });

      if (Array.isArray(gtkData)) {
        const myRecord = gtkData.find(
          (g: any) =>
            g.id === userGtkId.value ||
            g.ID === userGtkId.value ||
            String(g.id) === String(userGtkId.value),
        );

        if (myRecord) {
          const namaGuru =
            myRecord.title ||
            myRecord.NamaLengkap ||
            myRecord["Nama Lengkap"] ||
            myRecord.nama_lengkap;
          waliKelasName.value = namaGuru;

          const classes = dataKelas.value || [];
          const myClass = classes.find((c: any) => {
            const cWali = c.waliKelas || c["Wali Kelas"] || c.wali_kelas;
            const myPegId =
              myRecord.PegID || myRecord["Peg ID"] || myRecord.peg_id;
            const myId = myRecord.id || myRecord._id;

            const matchName = cleanName(cWali) === cleanName(namaGuru);
            const matchPegId = String(cWali).trim() === String(myPegId).trim();
            const matchId = String(cWali).trim() === String(myId).trim();

            return matchId || matchPegId || matchName;
          });

          if (myClass) {
            isWaliKelas.value = true;
            selectedWaliClassId.value = myClass.idKelas || myClass["ID Kelas"];
            selectedClass.value = myClass.idKelas || myClass["ID Kelas"];
          }
        }
      }
    } catch (err) {
      console.error("Gagal validasi status wali kelas:", err);
    }
  }
};

const updatePrintTimestamp = () => {
  const now = new Date();
  printTimestamp.value =
    now.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }) + " WITA";
};

onMounted(async () => {
  userRole.value = getUserRole() || "";

  selectedTapel.value = activeTapel.value;
  selectedSemester.value = activeSemester.value;

  statusTapel.value = activeTapel.value;
  statusSemester.value = activeSemester.value;

  peringkatTapel.value = activeTapel.value;
  peringkatSemester.value = activeSemester.value;

  watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
    selectedTapel.value = newTapel;
    selectedSemester.value = newSem;
    statusTapel.value = newTapel;
    statusSemester.value = newSem;
    peringkatTapel.value = newTapel;
    peringkatSemester.value = newSem;
  });

  const week = getWeekRange();
  startDate.value = week.start;
  endDate.value = week.end;

  updatePrintTimestamp();

  try {
    await loadDataKelas("DataKelas");

    const cachedGtk = useState<any[]>("shared_data_gtk", () => []);
    if (cachedGtk.value.length > 0) {
      dataGtk.value = cachedGtk.value;
    } else {
      try {
        const gtkRaw = await fetchFromApi("DataGtk", false, null, {});
        if (Array.isArray(gtkRaw)) {
          cachedGtk.value = gtkRaw;
          dataGtk.value = gtkRaw;
        }
      } catch (e) {
        console.error("Gagal memuat DataGtk:", e);
      }
    }

    await checkWaliKelasStatus();
  } catch (err) {
    console.error(err);
  }
});
</script>
