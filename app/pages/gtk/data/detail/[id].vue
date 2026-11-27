<!-- \src\views\gtk\GtkDetailView.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout">

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="flex items-center gap-3">
          <svg
            class="w-5 h-5 animate-spin text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <span class="text-gray-500 text-sm">Memuat detail...</span>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error"
        class="text-center p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 max-w-md mx-auto mt-8 shadow-xs"
      >
        <h3 class="text-base font-semibold mb-1 text-rose-600 dark:text-rose-400">Data tidak ditemukan</h3>
        <p class="text-sm theme-text-secondary mb-4">{{ error }}</p>
        <BaseButton
          text="Kembali ke Data GTK"
          to="/akademik/gtk"
          variant="secondary"
          size="sm"
          class="mx-auto"
        >
          <template #icon>
            <ArrowLeft class="w-3.5 h-3.5" />
          </template>
        </BaseButton>
      </div>

      <!-- Detail Content -->
      <div v-else-if="gtkDetail" class="space-y-4">

        <!-- Header Card -->
        <div class="rounded-xl p-4 sm:p-5 theme-bg-surface border theme-border shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <!-- Avatar + Name -->
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <UserCircle class="h-8 w-8" />
              </div>
              <div class="min-w-0">
                <h1 class="text-base sm:text-lg font-semibold theme-text-heading leading-tight truncate">
                  {{ gtkDetail.title }}
                </h1>
                <p class="text-xs theme-text-secondary mt-0.5 truncate">{{ gtkDetail.Tugas || "Guru / Tendik" }}</p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-2 shrink-0">
              <BaseButton
                text="Kembali"
                variant="secondary"
                size="sm"
                title="Kembali ke daftar Data GTK"
                to="/akademik/gtk"
              >
                <template #icon>
                  <ArrowLeft class="w-3.5 h-3.5" />
                </template>
              </BaseButton>

              <template v-if="isAdmin">
                <BaseButton
                  text="Edit"
                  size="sm"
                  title="Edit data GTK ini"
                  @click="openEditModal(gtkDetail)"
                >
                  <template #icon>
                    <Pencil class="w-3.5 h-3.5" />
                  </template>
                </BaseButton>
                <BaseButton
                  text="Hapus"
                  size="sm"
                  variant="ghost"
                  class="text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  title="Hapus data GTK ini secara permanen"
                  @click="handleDelete(gtkDetail)"
                >
                  <template #icon>
                    <Trash2 class="w-3.5 h-3.5" />
                  </template>
                </BaseButton>
              </template>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="grid grid-cols-1 xl:grid-cols-4 gap-4">

          <!-- Left Column - Details (3/4) -->
          <div class="xl:col-span-3">
            <div class="rounded-xl theme-bg-surface border theme-border shadow-xs overflow-hidden">

              <!-- Card Header -->
              <div class="flex items-center gap-2 px-4 sm:px-5 py-3 border-b theme-border">
                <Info class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h2 class="text-sm font-semibold theme-text-heading">Informasi Detail</h2>
              </div>

              <!-- Fields — 2-col grid on md+, stacked on mobile -->
              <div class="p-4 sm:p-5">
                <!-- Nama row -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-0 divide-y divide-slate-100 dark:divide-zinc-800 md:divide-y-0">
                  <!-- Nama -->
                  <div class="py-2.5 md:border-b md:border-slate-100 md:dark:border-zinc-800">
                    <dt class="text-[11px] uppercase tracking-wide theme-text-muted font-medium mb-0.5">Nama</dt>
                    <dd>
                      <span
                        class="text-sm theme-text-heading select-all cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium"
                        @click="copyToClipboard(gtkDetail.title)"
                        title="Klik untuk menyalin"
                      >
                        {{ gtkDetail.title }}
                      </span>
                    </dd>
                  </div>

                  <!-- Dynamic Fields -->
                  <div
                    v-for="(item, index) in formattedBiodataFields"
                    :key="index"
                    class="py-2.5 md:border-b md:border-slate-100 md:dark:border-zinc-800"
                  >
                    <dt class="text-[11px] uppercase tracking-wide theme-text-muted font-medium mb-0.5">
                      {{ item.label }}
                    </dt>
                    <dd>
                      <span
                        class="text-sm theme-text-heading select-all cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium break-all"
                        @click="copyToClipboard(item.value)"
                        title="Klik untuk menyalin"
                      >
                        {{ item.value }}
                      </span>
                    </dd>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column - Related Items (1/4) -->
          <div class="xl:col-span-1">
            <div class="rounded-xl theme-bg-surface border theme-border shadow-xs xl:sticky xl:top-20">
              <!-- Sidebar Header -->
              <div class="flex items-center gap-2 px-4 py-3 border-b theme-border">
                <h3 class="text-xs font-semibold theme-text-heading">GTK Lainnya</h3>
                <span class="ml-auto text-[10px] theme-text-muted font-mono">{{ relatedItems.length }}</span>
              </div>

              <!-- List -->
              <div class="p-2 max-h-64 xl:max-h-110 overflow-y-auto scrollbar-thin">
                <button
                  v-for="(item, index) in relatedItems"
                  :key="index"
                  @click="navigateToDetail(item)"
                  class="w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all hover:bg-slate-100 dark:hover:bg-zinc-800/60 theme-text-secondary hover:text-emerald-600 dark:hover:text-emerald-400 truncate block cursor-pointer"
                >
                  {{ item.displayTitle }}
                </button>

                <p
                  v-if="relatedItems.length === 0"
                  class="text-xs text-center py-8 theme-text-muted"
                >
                  Tidak ada item terkait
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- CRUD Modal -->
      <CrudModal
        :show="showModal"
        :mode="modalMode"
        :title="modalMode === 'create' ? 'Tambah Data GTK' : 'Edit Data GTK'"
        :fields="gtkFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Info, UserCircle, Pencil, Trash2, ArrowLeft } from "lucide-vue-next";

import { ref, computed, onMounted, watch } from "vue";

import { useTableData } from "~/composables/data/useTableData";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useCrud } from "~/composables/data/useCrud";
import CrudModal from "~/components/ui/CrudModal.vue";
import BaseButton from "~/components/ui/BaseButton.vue";

interface GtkItem {
  id?: string | number;
  _id?: string | number;
  title: string;
  displayTitle?: string;
  [key: string]: any;
}

interface GtkFormField {
  key: string;
  label: string;
  required?: boolean;
  type?: string;
  options?: string[];
}

interface BiodataFieldConfig {
  label: string;
  key: string;
}

interface FormattedBiodataField {
  label: string;
  key: string;
  value: string;
}

const { cardData, loadData } = useTableData();
const route = useRoute();
const router = useRouter();
const { Notify } = useNotiflix();
const gtkDetail = ref<GtkItem | null>(null);
const loading = ref<boolean>(true);
const error = ref<string | null>(null);
const dataGtk = ref<GtkItem[]>([]);

const showModal = ref<boolean>(false);
const modalMode = ref<"create" | "edit">("edit");
const editingItem = ref<Record<string, any>>({});
let isDeletingOp = false;

const { isAdmin, isSaving, updateItem, deleteItem } = useCrud(
  "DataGtk",
  async () => {
    if (isDeletingOp) {
      router.push("/akademik/gtk");
    } else {
      await loadGtkDetail();
    }
  },
);

const gtkFields: GtkFormField[] = [
  { key: "Nama Lengkap", label: "Nama Lengkap", required: true },
  { key: "NIK", label: "NIK" },
  { key: "No KK", label: "No KK" },
  { key: "NUPTK", label: "NUPTK" },
  { key: "Peg ID", label: "Peg ID" },
  { key: "NPK", label: "NPK" },
  { key: "NRG", label: "NRG" },
  { key: "Pendidikan Terakhir", label: "Pendidikan Terakhir" },
  { key: "Jurusan", label: "Jurusan" },
  {
    key: "Jenis Kelamin",
    label: "Jenis Kelamin",
    type: "select",
    options: ["Laki-Laki", "Perempuan"],
  },
  { key: "Tempat Lahir", label: "Tempat Lahir" },
  { key: "Tanggal Lahir", label: "Tanggal Lahir", type: "date" },
  { key: "No HP", label: "No HP" },
  { key: "Email", label: "Email", type: "email" },
  { key: "Tugas", label: "Tugas" },
  { key: "No Rekening", label: "No Rekening" },
  { key: "Status Kepegawaian", label: "Status Kepegawaian" },
  { key: "NIP", label: "NIP" },
  { key: "Mata Pelajaran", label: "Mata Pelajaran" },
  { key: "Wali Kelas", label: "Wali Kelas" },
];

const openEditModal = (item: GtkItem): void => {
  isDeletingOp = false;
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    "Nama Lengkap": item.title || "",
    NIK: item.NIK || "",
    "No KK": item.NoKK || "",
    NUPTK: item.NUPTK || "",
    "Peg ID": item.PegID || "",
    NPK: item.NPK || "",
    NRG: item.NRG || "",
    "Pendidikan Terakhir": item.PendTerakhir || "",
    Jurusan: item.Jurusan || "",
    "Jenis Kelamin": item.JenisKelamin || "",
    "Tempat Lahir": item.TempatLahir || "",
    "Tanggal Lahir": item.TanggalLahir || "",
    "No HP": item.NomorHp || "",
    Email: item.Email || "",
    Tugas: item.Tugas || "",
    "No Rekening": item.NoRek || "",
    "Status Kepegawaian": item.StatusKepegawaian || "",
    NIP: item.NIP || "",
    "Mata Pelajaran": item.MataPelajaran || "",
    "Wali Kelas": item.WaliKelas || "",
  };
  showModal.value = true;
};

const handleFormSubmit = async (formData: any): Promise<void> => {
  const id = editingItem.value._id;
  if (!id) return;
  const success = await updateItem(id, formData);
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: GtkItem): void => {
  const id = item.id || item._id;
  if (!id) return;
  isDeletingOp = true;
  deleteItem(id, toTitleCase(item.title));
};

watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      loadGtkDetail();
    }
  },
);

async function loadGtkDetail(): Promise<void> {
  loading.value = true;
  error.value = null;

  try {
    await loadData("DataGtk");

    if (cardData.value && cardData.value.length > 0) {
      dataGtk.value = cardData.value;
    } else {
      const storedDataGtk = localStorage.getItem("DataGtk");
      if (storedDataGtk) {
        dataGtk.value = JSON.parse(storedDataGtk);
      }
    }

    const pegId = route.params.id;

    let foundItem: GtkItem | null = null;

    if (pegId !== undefined && pegId !== null && String(pegId).trim() !== "") {
      const searchId = String(pegId).trim();
      foundItem =
        dataGtk.value.find((item) => {
          if (!item) return false;
          const pId =
            item.PegID !== undefined && item.PegID !== null
              ? String(item.PegID).trim()
              : null;
          const id =
            item.id !== undefined && item.id !== null
              ? String(item.id).trim()
              : null;
          const _id =
            item._id !== undefined && item._id !== null
              ? String(item._id).trim()
              : null;
          const nuptk =
            item.NUPTK !== undefined && item.NUPTK !== null
              ? String(item.NUPTK).trim()
              : null;
          return (
            (pId && pId !== "-" && pId === searchId) ||
            (id && id === searchId) ||
            (_id && _id === searchId) ||
            (nuptk && nuptk === searchId)
          );
        }) || null;
    }

    if (foundItem) {
      gtkDetail.value = foundItem;
    } else {
      error.value = "Item GTK tidak ditemukan";
    }
  } catch (err: any) {
    error.value = "Gagal memuat detail GTK: " + (err?.message || String(err));
  } finally {
    loading.value = false;
  }
}

function toTitleCase(str: string): string {
  if (!str) return "";
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase(),
  );
}

const relatedItems = computed<GtkItem[]>(() => {
  if (!gtkDetail.value) return [];

  return dataGtk.value
    .filter((item) => item.title !== gtkDetail.value?.title)
    .map((item) => ({
      ...item,
      displayTitle: toTitleCase(item.title),
    }));
});

function navigateToDetail(item: GtkItem): void {
  const pegId =
    item?.PegID && item.PegID !== "-" && String(item.PegID).trim() !== ""
      ? item.PegID
      : item?.id || item?._id;
  if (pegId) {
    router.push(`/akademik/gtk/detail/${pegId}`);
  }
}

const biodataFields: BiodataFieldConfig[] = [
  { label: "Tugas", key: "Tugas" },
  { label: "Wali Kelas", key: "WaliKelas" },
  { label: "NPK", key: "NPK" },
  { label: "NUPTK", key: "NUPTK" },
  { label: "NRG", key: "NRG" },
  { label: "PegID", key: "PegID" },
  { label: "NIK", key: "NIK" },
  { label: "No Kartu Keluarga", key: "NoKK" },
  { label: "No Rekening", key: "NoRek" },
  { label: "Pendidikan Terakhir", key: "PendTerakhir" },
  { label: "Jurusan", key: "Jurusan" },
  { label: "Status Kepegawaian", key: "StatusKepegawaian" },
  { label: "NIP", key: "NIP" },
  { label: "Jenis Kelamin", key: "JenisKelamin" },
  { label: "Tempat Lahir", key: "TempatLahir" },
  { label: "Tanggal Lahir", key: "TanggalLahir" },
  { label: "Umur", key: "Umur" },
  { label: "Nomor Hp", key: "NomorHp" },
  { label: "Email", key: "Email" },
  { label: "Mata Pelajaran", key: "MataPelajaran" },
];

const parseIndonesianDate = (dateStr: any): Date | null => {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr;

  const s = String(dateStr).trim();
  if (!s || s === "-") return null;

  // Format YYYY-MM-DD atau YYYY/MM/DD
  const ymdMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch && ymdMatch[1] && ymdMatch[2] && ymdMatch[3]) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10) - 1;
    const day = parseInt(ymdMatch[3], 10);
    return new Date(year, month, day);
  }

  // Format DD-MM-YYYY atau DD/MM/YYYY
  const dmyMatch = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch && dmyMatch[1] && dmyMatch[2] && dmyMatch[3]) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    const year = parseInt(dmyMatch[3], 10);
    return new Date(year, month, day);
  }

  const monthsMap: Record<string, string> = {
    jan: "Jan", januari: "Jan",
    feb: "Feb", peb: "Feb", februari: "Feb", pebruari: "Feb",
    mar: "Mar", maret: "Mar",
    apr: "Apr", april: "Apr",
    mei: "May",
    jun: "Jun", juni: "Jun",
    jul: "Jul", juli: "Jul",
    agt: "Aug", agu: "Aug", agustus: "Aug",
    sep: "Sep", september: "Sep",
    okt: "Oct", oktober: "Oct",
    nov: "Nov", nop: "Nov", november: "Nov", nopember: "Nov",
    des: "Dec", desember: "Dec",
  };

  let engStr = s;
  for (const [indo, eng] of Object.entries(monthsMap)) {
    const regex = new RegExp(`\\b${indo}\\b`, "i");
    if (regex.test(engStr)) {
      engStr = engStr.replace(regex, eng);
      break;
    }
  }

  const d = new Date(engStr);
  return isNaN(d.getTime()) ? null : d;
};

const formatIndonesianDate = (dateStr: any): string => {
  if (!dateStr || dateStr === "-") return "-";
  const date = parseIndonesianDate(dateStr);
  if (!date) return String(dateStr);

  const months = [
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

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  return `${day} ${month} ${year}`;
};

const calculateAge = (birthDateString: any): string => {
  if (!birthDateString || birthDateString === "-") return "-";
  if (typeof birthDateString === "string" && birthDateString.includes("Tahun")) {
    return birthDateString;
  }
  const birthDate = parseIndonesianDate(birthDateString);
  if (!birthDate) return "-";

  const today = new Date();
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return `${years} Tahun, ${months} Bulan, ${days} Hari`;
};

const formattedBiodataFields = computed<FormattedBiodataField[]>(() => {
  if (!gtkDetail.value) return [];
  const rawTanggalLahir =
    gtkDetail.value.TanggalLahir ||
    gtkDetail.value["Tanggal Lahir"] ||
    gtkDetail.value.tanggal_lahir ||
    "";

  return biodataFields.map((item) => {
    let val = "-";
    if (item.key === "TanggalLahir") {
      val = formatIndonesianDate(rawTanggalLahir);
    } else if (item.key === "Umur") {
      val = calculateAge(rawTanggalLahir);
    } else {
      val = gtkDetail.value?.[item.key] || "-";
    }
    return {
      label: item.label,
      key: item.key,
      value: val,
    };
  });
});

const copyToClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    Notify.success("Teks berhasil disalin!");
  } catch {
    Notify.failure("Gagal menyalin!");
  }
};

onMounted(() => {
  loadGtkDetail();
});
</script>

<style scoped>
.scrollbar-thin::-webkit-scrollbar {
  width: 4px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: rgb(63 63 70);
  border-radius: 2px;
}
.scrollbar-thin:hover::-webkit-scrollbar-thumb {
  background-color: rgb(82 82 91);
}
</style>