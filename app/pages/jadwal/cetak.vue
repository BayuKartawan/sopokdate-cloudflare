<!-- app/pages/jadwal/cetak.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout pb-24">
      <!-- Header (Hidden on print) -->
      <div class="print:hidden">
        <UiPageHeader
          title="Cetak Jadwal Pelajaran"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Jadwal', to: '/jadwal/buat' },
            { label: 'Cetak Jadwal' },
          ]"
        />
      </div>

      <!-- Tab Switcher (Hidden on print) -->
      <BaseTabs
        v-model="activeTab"
        :items="tabItems"
        class="mb-6 print:hidden"
      />

      <!-- Period Selector (Hidden on print) -->
      <JadwalPeriodBar
        v-model:tahun-pelajaran="selectedTapel"
        v-model:semester="selectedSemester"
      />

      <!-- SK Pembagian Tugas View (Standalone PrintPreviewLayout) -->
      <SkPembagianTugas
        v-if="activeTab === 'sk'"
        :gtk-data="gtkData || []"
        :kelas-data="kelasData || []"
        :kurikulum-data="kurikulumData || []"
        :jadwal-data="jadwalData || []"
        :tahun-pelajaran="selectedTapel"
        :semester="selectedSemester"
      />

      <template v-else>
      <!-- Selectors Panel (Hidden on print) -->
      <div
        class="theme-bg-surface border theme-border rounded-xl p-4 sm:p-5 mb-6 print:hidden shadow-xs"
      >
        <!-- Class Selector -->
        <div
          v-if="activeTab === 'kelas'"
          class="flex flex-col gap-1.5 w-full sm:w-72"
        >
          <label class="text-xs font-semibold theme-text-muted">Pilih Kelas</label>
          <SearchableSelect
            v-model="selectedKelas"
            :options="classOptions"
            placeholder="-- Pilih Kelas --"
            search-placeholder="Cari kelas..."
          />
        </div>

        <!-- Guru Selector -->
        <div
          v-if="activeTab === 'guru'"
          class="flex flex-col gap-1.5 w-full sm:w-72"
        >
          <label class="text-xs font-semibold theme-text-muted">Pilih Guru Pengajar</label>
          <SearchableSelect
            v-model="selectedGuru"
            :options="guruOptions"
            placeholder="-- Pilih Guru --"
            search-placeholder="Cari nama guru..."
          />
        </div>

        <!-- Hari Selector -->
        <div
          v-if="activeTab === 'hari'"
          class="flex flex-col gap-1.5 w-full sm:w-72"
        >
          <label class="text-xs font-semibold theme-text-muted">Pilih Hari</label>
          <SearchableSelect
            v-model="selectedHari"
            :options="dayOptions"
            placeholder="-- Pilih Hari --"
            search-placeholder="Cari hari..."
          />
        </div>

        <!-- Search GTK (only for rekap tab) -->
        <div
          v-if="activeTab === 'rekap'"
          class="flex flex-col gap-1.5 w-full sm:w-80"
        >
          <label class="text-xs font-semibold theme-text-muted">Cari Guru / NIP</label>
          <Search
            @searchUpdated="handleSearchUpdate"
            placeholder="Cari nama guru atau NIP..."
          />
        </div>
      </div>

      <!-- Action Buttons (Hidden on print) -->
      <div v-if="hasSelection" class="flex justify-end gap-3 mb-6 print:hidden">
        <BaseButton
          variant="primary"
          text="Cetak Dokumen"
          title="Cetak jadwal yang ditampilkan"
          @click="handlePrint"
        >
          <template #icon><Printer class="w-4 h-4" /></template>
        </BaseButton>
      </div>

      <!-- Printable Area (Always light mode to guarantee crisp print / PDF output) -->
      <div
        v-if="hasSelection"
        id="print-area"
        class="bg-white border border-[#d4d4d8] rounded-xl p-6 sm:p-8 shadow-sm print:text-black print:bg-white print:border-none print:p-0 print:shadow-none"
        style="color: #18181b"
      >
        <!-- Kop Surat Resmi Madrasah -->
        <KopSurat class="mb-5" />

        <!-- Print Document Title & Metadata -->
        <div class="text-center mb-6 pb-4 border-b border-gray-300 print:border-black">
          <h1
            class="text-base sm:text-xl font-bold uppercase tracking-wider print:text-black"
            style="color: #09090b"
          >
            {{ activeTab === 'rekap' ? 'Rekapitulasi Alokasi Jam Mengajar Guru' : activeTab === 'hari' ? 'Jadwal Pelajaran Harian' : 'Jadwal Pelajaran Mingguan' }}
          </h1>
          <div
            class="mt-2.5 flex flex-wrap justify-center gap-x-6 gap-y-1 text-xs print:text-zinc-700 font-mono"
            style="color: #52525b"
          >
            <span
              v-if="activeTab === 'kelas'"
              class="font-bold print:text-black"
              style="color: #18181b"
            >
              KELAS: {{ getKelasName(selectedKelas) }}
            </span>
            <span
              v-if="activeTab === 'guru'"
              class="font-bold print:text-black"
              style="color: #18181b"
            >
              GURU: {{ getSelectedGuruName }}
            </span>
            <span
              v-if="activeTab === 'hari'"
              class="font-bold print:text-black"
              style="color: #18181b"
            >
              HARI: {{ (selectedHari || "").toUpperCase() }}
            </span>
            <span
              v-if="activeTab === 'rekap'"
              class="font-bold print:text-black"
              style="color: #18181b"
            >
              LAPORAN: BEBAN MENGAJAR (24 JP)
            </span>
            <span>Semester: {{ selectedSemester }}</span>
            <span>Tahun Pelajaran: {{ selectedTapel }}</span>
          </div>
        </div>

        <!-- Schedule Grid (class or teacher view) -->
        <div v-if="activeTab === 'kelas' || activeTab === 'guru'" class="overflow-x-auto">
          <table
            class="w-full border-collapse border border-gray-400 print:border-black text-xs"
          >
            <thead>
              <tr
                class="bg-gray-100 print:bg-zinc-100 font-bold uppercase border-b border-gray-400 print:border-black"
                style="color: #18181b"
              >
                <th
                  class="p-2.5 w-28 text-center border-r border-gray-400 print:border-black"
                >
                  Jam / Hari
                </th>
                <th
                  v-for="day in days"
                  :key="day"
                  class="p-2.5 text-center border-r border-gray-400 print:border-black"
                >
                  {{ day }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="hour in maxHours"
                :key="hour"
                class="border-b border-gray-400 print:border-black"
              >
                <!-- Hour Label -->
                <td
                  class="p-2.5 font-bold text-center border-r border-gray-400 print:border-black bg-gray-50/50 print:bg-transparent"
                  style="color: #3f3f46"
                >
                  Jam ke-{{ hour }}
                </td>

                <!-- Slots -->
                <td
                  v-for="day in days"
                  :key="day"
                  class="p-2 border-r border-gray-400 print:border-black text-center min-h-12"
                >
                  <template v-if="activeTab === 'kelas'">
                    <div v-if="getScheduleAt(day, hour)">
                      <div
                        class="font-bold print:text-black"
                        style="color: #047857"
                      >
                        {{ getMapelName(getScheduleAt(day, hour).mapel_id) }}
                      </div>
                      <div
                        class="text-[10px] print:text-zinc-600 mt-0.5 line-clamp-1"
                        style="color: #52525b"
                      >
                        {{ getGuruName(getScheduleAt(day, hour).guru_id) }}
                      </div>
                    </div>
                    <span
                      v-else
                      class="text-[10px] text-gray-400"
                      >-</span
                    >
                  </template>

                  <template v-else-if="activeTab === 'guru'">
                    <div v-if="getTeacherScheduleAt(day, hour)">
                      <div
                        class="font-bold print:text-black"
                        style="color: #047857"
                      >
                        Kelas
                        {{
                          getKelasName(getTeacherScheduleAt(day, hour).kelas_id)
                        }}
                      </div>
                      <div
                        class="text-[10px] print:text-zinc-600 mt-0.5 line-clamp-1"
                        style="color: #52525b"
                      >
                        {{
                          getMapelName(getTeacherScheduleAt(day, hour).mapel_id)
                        }}
                      </div>
                    </div>
                    <span
                      v-else
                      class="text-[10px] text-gray-400"
                      >-</span
                    >
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Schedule Grid Harian (hari tab) -->
        <div v-else-if="activeTab === 'hari'" class="overflow-x-auto">
          <table
            class="w-full border-collapse border border-gray-400 print:border-black text-xs"
          >
            <thead>
              <tr
                class="bg-gray-100 print:bg-zinc-100 font-bold uppercase border-b border-gray-400 print:border-black"
                style="color: #18181b"
              >
                <th
                  class="p-2.5 w-28 text-center border-r border-gray-400 print:border-black whitespace-nowrap"
                >
                  Jam / Kelas
                </th>
                <th
                  v-for="k in sortedClasses"
                  :key="k.id_kelas"
                  class="p-2.5 text-center border-r border-gray-400 print:border-black whitespace-nowrap min-w-30"
                >
                  {{ k.nama_kelas || k.id_kelas }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="hour in maxHours"
                :key="hour"
                class="border-b border-gray-400 print:border-black"
              >
                <!-- Hour Label -->
                <td
                  class="p-2.5 font-bold text-center border-r border-gray-400 print:border-black whitespace-nowrap bg-gray-50/50 print:bg-transparent"
                  style="color: #3f3f46"
                >
                  Jam ke-{{ hour }}
                </td>

                <!-- Slots for each class -->
                <td
                  v-for="k in sortedClasses"
                  :key="k.id_kelas"
                  class="p-2 border-r border-gray-400 print:border-black text-center min-h-12"
                >
                  <div v-if="getDayScheduleAt(k.id_kelas, selectedHari, hour)">
                    <div
                      class="font-bold print:text-black"
                      style="color: #047857"
                    >
                      {{ getMapelName(getDayScheduleAt(k.id_kelas, selectedHari, hour).mapel_id) }}
                    </div>
                    <div
                      class="text-[10px] print:text-zinc-600 mt-0.5 line-clamp-1"
                      style="color: #52525b"
                    >
                      {{ getGuruName(getDayScheduleAt(k.id_kelas, selectedHari, hour).guru_id) }}
                    </div>
                  </div>
                  <span
                    v-else
                    class="text-[10px] text-gray-400"
                    >-</span
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Rekap Table (rekap tab) -->
        <div v-else class="overflow-x-auto">
          <table
            class="w-full border-collapse border border-gray-400 print:border-black text-xs"
          >
            <thead>
              <tr
                class="bg-gray-100 print:bg-zinc-100 font-bold uppercase border-b border-gray-400 print:border-black"
                style="color: #18181b"
              >
                <th class="p-2.5 w-12 text-center border-r border-gray-400 print:border-black">No</th>
                <th class="p-2.5 text-left border-r border-gray-400 print:border-black">Nama Guru</th>
                <th class="p-2.5 text-center border-r border-gray-400 print:border-black">NIP</th>
                <th class="p-2.5 w-28 text-center border-r border-gray-400 print:border-black">Beban Standar</th>
                <th class="p-2.5 w-28 text-center border-r border-gray-400 print:border-black">JP Terjadwal</th>
                <th class="p-2.5 w-36 text-center border-r border-gray-400 print:border-black">Status / Selisih</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(guru, idx) in rekapGuruList"
                :key="guru.id"
                class="border-b border-gray-300 print:border-black hover:bg-gray-50/50"
              >
                <td class="p-2.5 text-center border-r border-gray-300 print:border-black">{{ idx + 1 }}</td>
                <td class="p-2.5 font-semibold border-r border-gray-300 print:border-black" style="color: #18181b">{{ guru.nama }}</td>
                <td class="p-2.5 text-center font-mono border-r border-gray-300 print:border-black">{{ guru.nip }}</td>
                <td class="p-2.5 text-center font-mono font-semibold border-r border-gray-300 print:border-black">{{ guru.certificationJP }} JP</td>
                <td class="p-2.5 text-center font-mono font-semibold border-r border-gray-300 print:border-black">{{ guru.scheduledJP }} JP</td>
                <td class="p-2.5 text-center border-r border-gray-300 print:border-black">
                  <span
                    class="inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold print:p-0 print:bg-transparent"
                    :class="
                      guru.scheduledJP === guru.certificationJP
                        ? 'bg-emerald-500/10 text-emerald-700'
                        : guru.scheduledJP < guru.certificationJP
                          ? 'bg-amber-500/10 text-amber-700'
                          : 'bg-rose-500/10 text-rose-700'
                    "
                  >
                    {{ guru.status }}
                  </span>
                </td>
              </tr>
              <tr v-if="rekapGuruList.length === 0">
                <td colspan="6" class="p-6 text-center text-gray-500 font-medium border-b border-gray-400 print:border-black">
                  Tidak ada data guru yang cocok dengan pencarian
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Print Footer Signature -->
        <div
          class="mt-10 flex justify-between items-end text-xs print:text-black"
          style="color: #3f3f46"
        >
          <div class="text-left font-mono">
            Dicetak pada: {{ printDateTime }} WITA
          </div>
          <div class="text-center min-w-50">
            <p>Kepala Madrasah,</p>
            <div class="h-16"></div>
            <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
            <p v-if="kepalaMadrasahNIP !== '-'">NIP: {{ kepalaMadrasahNIP }}</p>
          </div>
        </div>
      </div>

      <!-- Fallback Prompt -->
      <div
        v-else
        class="text-center py-20 theme-bg-surface rounded-xl border border-dashed theme-border shadow-xs print:hidden"
      >
        <Printer
          class="w-16 h-16 mx-auto mb-4 theme-text-muted opacity-40"
          stroke-width="1.5"
        />
        <h3 class="theme-text-heading text-lg font-semibold">Pratinjau Jadwal Cetak</h3>
        <p class="theme-text-muted text-sm mt-1">
          Pilih kelas, guru, atau hari terlebih dahulu untuk menampilkan pratinjau dokumen cetak.
        </p>
      </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { Printer } from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import Search from "~/components/ui/Search.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import SkPembagianTugas from "~/components/jadwal/SkPembagianTugas.vue";
import JadwalPeriodBar from "~/components/jadwal/JadwalPeriodBar.vue";

const activeTab = ref("kelas");
const tabItems = [
  { key: "kelas", label: "Cetak per Kelas" },
  { key: "guru", label: "Cetak per Guru" },
  { key: "hari", label: "Cetak per Hari" },
  { key: "rekap", label: "Rekap JP Guru" },
  { key: "sk", label: "SK Pembagian Tugas" },
];
const selectedKelas = ref("");
const selectedGuru = ref("");
const selectedHari = ref("");
const searchQuery = ref("");

const { activeTapel, activeSemester } = useAcademicYear();
const selectedTapel = ref(activeTapel.value);
const selectedSemester = ref<string>(activeSemester.value);

watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
  if (selectedTapel.value !== newTapel) selectedTapel.value = newTapel;
  if (selectedSemester.value !== newSem) selectedSemester.value = newSem;
});

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const maxHours = 8;

const dayOptions = days.map((d) => ({ value: d, label: d }));

// Fetch core data
const { cardData: kelasData, loadData: loadKelas } = useTableData();
const { cardData: gtkData, loadData: loadGtk } = useTableData();
const { cardData: kurikulumData, loadData: loadKurikulum } = useTableData();
const { cardData: jadwalData, loadData: loadJadwal } = useTableData();

// Sort classes naturally by grade (tingkat) and then by name
const sortedClasses = computed(() => {
  return [...(kelasData.value || [])].sort((a: any, b: any) => {
    const levelA = Number(a.tingkat) || 0;
    const levelB = Number(b.tingkat) || 0;
    if (levelA !== levelB) return levelA - levelB;
    const nameA = a.nama_kelas || a.id_kelas || "";
    const nameB = b.nama_kelas || b.id_kelas || "";
    return nameA.localeCompare(nameB, undefined, { numeric: true });
  });
});

const classOptions = computed(() => {
  return sortedClasses.value.map((c: any) => ({
    value: c.id_kelas,
    label: c.nama_kelas || c.id_kelas,
  }));
});

const guruOptions = computed(() => {
  return (gtkData.value || [])
    .map((g: any) => ({
      value: String(g.id),
      label: g.nama_lengkap,
    }))
    .sort((a: any, b: any) => a.label.localeCompare(b.label));
});

const hasSelection = computed(() => {
  if (activeTab.value === "kelas") return !!selectedKelas.value;
  if (activeTab.value === "guru") return !!selectedGuru.value;
  if (activeTab.value === "hari") return !!selectedHari.value;
  if (activeTab.value === "rekap") return true;
  return false;
});

const activeTahunPelajaran = computed(() => selectedTapel.value);

const getSelectedGuruName = computed(() => {
  if (!selectedGuru.value) return "";
  const guru = (gtkData.value || []).find(
    (g: any) => String(g.id) === String(selectedGuru.value),
  );
  return guru ? guru.nama_lengkap : "";
});

// Dynamic Kepala Madrasah lookup from GTK data
const kepalaMadrasah = computed(() => {
  return (gtkData.value || []).find(
    (guru: any) =>
      guru.tugas && guru.tugas.toLowerCase().includes("kepala madrasah"),
  );
});

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value
    ? kepalaMadrasah.value.nama_lengkap
    : "_____________________________";
});

const kepalaMadrasahNIP = computed(() => {
  return kepalaMadrasah.value
    ? kepalaMadrasah.value.nip || kepalaMadrasah.value.nuptk || "-"
    : "-";
});

const printDateTime = computed(() => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
});

// Rekap JP per guru
const rekapGuruList = computed(() => {
  const teachers = gtkData.value || [];
  const schedules = jadwalData.value || [];
  const query = searchQuery.value.trim().toLowerCase();

  const mapped = teachers.map((g: any) => {
    const certificationJP = 24;

    const scheduledJP = schedules.filter(
      (sch: any) => Number(sch.guru_id) === Number(g.id),
    ).length;

    let status = "Sesuai";
    if (scheduledJP < certificationJP) {
      status = `Kurang ${certificationJP - scheduledJP} JP`;
    } else if (scheduledJP > certificationJP) {
      status = `Kelebihan ${scheduledJP - certificationJP} JP`;
    }

    return {
      id: g.id,
      nama: g.nama_lengkap,
      nip: g.NIP || g.nip || "-",
      certificationJP,
      scheduledJP,
      status,
    };
  });

  const nonZeroGuru = mapped.filter((g: any) => g.scheduledJP > 0);

  const filtered = query
    ? nonZeroGuru.filter(
        (g: any) =>
          g.nama.toLowerCase().includes(query) ||
          g.nip.toLowerCase().includes(query),
      )
    : nonZeroGuru;

  return filtered.sort((a: any, b: any) => a.nama.localeCompare(b.nama));
});

const handleSearchUpdate = (query: string) => {
  searchQuery.value = query;
};

// Grid schedules for class view
const getScheduleAt = (day: string, hour: number) => {
  if (!selectedKelas.value) return null;
  return (jadwalData.value || []).find(
    (sch: any) =>
      sch.kelas_id === selectedKelas.value &&
      sch.hari === day &&
      Number(sch.jam_ke) === hour,
  );
};

// Grid schedules for teacher view
const getTeacherScheduleAt = (day: string, hour: number) => {
  if (!selectedGuru.value) return null;
  return (jadwalData.value || []).find(
    (sch: any) =>
      Number(sch.guru_id) === Number(selectedGuru.value) &&
      sch.hari === day &&
      Number(sch.jam_ke) === hour,
  );
};

// Grid schedules for day view
const getDayScheduleAt = (kelasId: string, day: string, hour: number) => {
  if (!day) return null;
  return (jadwalData.value || []).find(
    (sch: any) =>
      sch.kelas_id === kelasId &&
      sch.hari === day &&
      Number(sch.jam_ke) === hour,
  );
};

// Name mappings
const getKelasName = (id: string) => {
  const kelas = (kelasData.value || []).find((k: any) => k.id_kelas === id);
  return kelas ? kelas.nama_kelas || kelas.id_kelas : id;
};

const getMapelName = (id: any) => {
  const mapel = (kurikulumData.value || []).find((m: any) => m.id === Number(id));
  return mapel ? mapel.nama_mapel : `Mapel ID: ${id}`;
};

const getGuruName = (id: any) => {
  const guru = (gtkData.value || []).find((g: any) => Number(g.id) === Number(id));
  return guru ? guru.nama_lengkap : `Guru ID: ${id}`;
};

const handlePrint = () => {
  window.print();
};

const reloadJadwalByPeriod = () => {
  const params = {
    tahun_pelajaran: selectedTapel.value,
    semester: selectedSemester.value,
  };
  loadKurikulum("kurikulum", false, params);
  loadJadwal("jadwal_pelajaran", false, params);
};

watch([selectedTapel, selectedSemester], () => {
  reloadJadwalByPeriod();
});

onMounted(() => {
  loadKelas("data_kelas");
  loadGtk("data_gtk", false, { fields: "light" });
  reloadJadwalByPeriod();
});
</script>

<style scoped>
@media print {
  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    border: 1px solid black !important;
    color: black !important;
  }
}
</style>
