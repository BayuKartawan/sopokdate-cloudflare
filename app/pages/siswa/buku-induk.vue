<!-- app/pages/siswa/buku-induk.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- Top Section: Title & Breadcrumbs -->
      <div class="flex flex-col gap-4 sm:gap-6 mb-6">
        <UiPageHeader
          title="Buku Induk Siswa"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'Akademik' },
            { label: 'Buku Induk' },
          ]"
        />

        <!-- Filter Row: Search & NIS Sort -->
        <div class="flex flex-col md:flex-row gap-4 items-center w-full">
          <!-- Search Component -->
          <div class="w-full md:flex-1">
            <Search
              v-model="searchQueryBukuInduk"
              @searchUpdated="(q) => (searchQueryBukuInduk = q)"
              placeholder="Cari nama, NISN, atau NIS lokal..."
            />
          </div>

          <!-- Sort Dropdown -->
          <div class="w-full md:w-72">
            <SearchableSelect
              v-model="sortByNisLokal"
              :options="sortOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Pilih Urutan NIS..."
              searchPlaceholder="Cari urutan NIS..."
            />
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="mt-5">
        <!-- Desktop: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="visibleBukuIndukData"
            :loading="isLoadingBukuInduk"
            :empty-text="searchQueryBukuInduk ? 'Tidak ada data Buku Induk yang cocok dengan pencarian' : 'Belum ada data Buku Induk'"
            :empty-subtext="searchQueryBukuInduk ? `Hasil pencarian untuk '${searchQueryBukuInduk}' kosong` : 'Data siswa buku induk akan tampil di sini'"
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">
                {{ (currentPageBukuInduk - 1) * ITEMS_PER_PAGE_BUKU_INDUK + index + 1 }}
              </span>
            </template>

            <!-- Cell Nama -->
            <template #cell-nama="{ item }">
              <div class="flex items-center gap-3 py-1">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                  <UserCircle class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <button
                    type="button"
                    @click="navigateToBukuIndukDetail(item)"
                    class="font-semibold text-sm theme-text-heading hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer text-left truncate block max-w-xs"
                    :title="toTitleCase(item.nama)"
                  >
                    {{ toTitleCase(item.nama) }}
                  </button>
                  <span v-if="item.nis_lokal" class="text-xs theme-text-muted font-mono block">
                    NIS: {{ item.nis_lokal }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Cell NIS Lokal -->
            <template #cell-nis_lokal="{ item }">
              <code class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-emerald-700 dark:text-emerald-400 border theme-border">
                {{ item.nis_lokal || "-" }}
              </code>
            </template>

            <!-- Cell NISN -->
            <template #cell-nisn="{ item }">
              <span class="font-mono text-xs theme-text-secondary">{{ item.nisn || "-" }}</span>
            </template>

            <!-- Cell Gender -->
            <template #cell-gender="{ item }">
              <span
                class="inline-block px-2 py-0.5 rounded text-xs font-semibold"
                :class="
                  item.gender === 'L'
                    ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
                    : item.gender === 'P'
                      ? 'text-pink-600 dark:text-pink-400 bg-pink-500/10'
                      : 'theme-text-muted bg-slate-500/10'
                "
              >
                {{ item.gender || "-" }}
              </span>
            </template>

            <!-- Cell Kelas / Rombel -->
            <template #cell-kelas="{ item }">
              <span class="text-xs font-medium theme-text-secondary">
                {{ item.kelas || "-" }}
              </span>
            </template>

            <!-- Cell Status -->
            <template #cell-status="{ item }">
              <span
                class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                :class="
                  item.status === 'Aktif'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                    : item.status === 'Alumni'
                      ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25'
                      : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25'
                "
              >
                {{ item.status }}
              </span>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Lihat Detail Buku Induk"
                  @click="navigateToBukuIndukDetail(item)"
                >
                  <template #icon>
                    <Eye class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </template>
                </BaseButton>
              </div>
            </template>
          </UiBaseTable>
        </div>

        <!-- Mobile: Cards Grid -->
        <div class="md:hidden">
          <div v-if="isLoadingBukuInduk" class="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
            <span class="text-sm theme-text-secondary">Memuat data Buku Induk...</span>
          </div>

          <div
            v-else-if="filteredBukuIndukData.length === 0"
            class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
          >
            <BookOpen class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <h3 class="theme-text-heading text-base font-semibold mb-1">
              {{ searchQueryBukuInduk ? "Tidak ada data Buku Induk yang cocok" : "Belum ada data Buku Induk" }}
            </h3>
            <p class="theme-text-muted text-xs max-w-sm mx-auto">
              {{ searchQueryBukuInduk ? `Hasil pencarian untuk '${searchQueryBukuInduk}' kosong` : "Data siswa buku induk akan tampil di sini" }}
            </p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="(item, index) in visibleBukuIndukData"
              :key="item.id || item.nisn || index"
              class="rounded-xl border theme-border theme-bg-surface p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div class="flex items-start justify-between gap-3 mb-3">
                  <div class="flex items-center gap-3 min-w-0 cursor-pointer" @click="navigateToBukuIndukDetail(item)">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                      <UserCircle class="w-6 h-6" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="font-semibold text-sm sm:text-base theme-text-heading truncate">
                        {{ toTitleCase(item.nama) }}
                      </h3>
                      <p class="text-xs theme-text-secondary truncate mt-0.5">
                        {{ item.kelas || "-" }}
                      </p>
                    </div>
                  </div>

                  <span
                    class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0"
                    :class="
                      item.status === 'Aktif'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                        : item.status === 'Alumni'
                          ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25'
                    "
                  >
                    {{ item.status }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border theme-border mb-3 text-xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">NIS Lokal:</span>
                    <code class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-mono text-xs border theme-border">
                      {{ item.nis_lokal || "-" }}
                    </code>
                  </div>
                  <div v-if="item.nisn" class="flex items-center justify-between">
                    <span class="theme-text-muted">NISN:</span>
                    <span class="font-mono text-xs theme-text">{{ item.nisn }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="theme-text-muted">Jenis Kelamin:</span>
                    <span
                      class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                      :class="item.gender === 'L' ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10' : 'text-pink-600 dark:text-pink-400 bg-pink-500/10'"
                    >
                      {{ item.gender === 'L' ? 'Laki-Laki (L)' : item.gender === 'P' ? 'Perempuan (P)' : '-' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Mobile Actions -->
              <div class="pt-3 border-t theme-border flex items-center">
                <BaseButton
                  text="Detail"
                  variant="secondary"
                  size="sm"
                  class="w-full justify-center"
                  @click="navigateToBukuIndukDetail(item)"
                >
                  <template #icon><Eye class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <Pagination
          :currentPage="currentPageBukuInduk"
          :totalPages="totalPagesBukuInduk"
          @pageChanged="handlePageChangeBukuInduk"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { BookOpen, Eye, UserCircle, Loader2 } from "lucide-vue-next";
import UiBaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import Search from "~/components/ui/Search.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import Pagination from "~/components/ui/Pagination.vue";
import { useTableData } from "~/composables/data/useTableData";

const router = useRouter();

// Table data instances
const { cardData: dataSiswa, loadData: loadDataSiswa } = useTableData();
const { cardData: dataKelas, loadData: loadDataKelas } = useTableData();

const isLoadingBukuInduk = ref(false);
const sortByNisLokal = ref("asc");
const searchQueryBukuInduk = ref("");
const currentPageBukuInduk = ref(1);
const ITEMS_PER_PAGE_BUKU_INDUK = 15;

const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "w-14" },
  { key: "nama", label: "Nama Siswa", nowrap: true },
  { key: "nis_lokal", label: "NIS Lokal", nowrap: true },
  { key: "nisn", label: "NISN", nowrap: true },
  { key: "gender", label: "L/P", align: "center", width: "w-16" },
  { key: "kelas", label: "Rombel / Keterangan", nowrap: true },
  { key: "status", label: "Status", align: "center", width: "w-28" },
  { key: "actions", label: "Aksi", align: "center", width: "w-24" },
];

const sortOptions = [
  { label: "NIS Lokal: Terendah ke Tertinggi", value: "asc" },
  { label: "NIS Lokal: Tertinggi ke Terendah", value: "desc" },
];

const toTitleCase = (str?: string): string => {
  if (!str) return "";
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

const getJenisKelaminAbbr = (jk?: string): string => {
  if (!jk) return "-";
  const upper = String(jk).toUpperCase();
  if (upper.startsWith("L")) return "L";
  if (upper.startsWith("P")) return "P";
  return jk;
};

// Map kelas ID to its details
const kelasMap = computed(() => {
  const map: Record<string, any> = {};
  if (Array.isArray(dataKelas.value)) {
    dataKelas.value.forEach((k: any) => {
      if (k.id_kelas) {
        map[k.id_kelas] = k;
      }
    });
  }
  return map;
});

const getClassName = (classId?: string): string => {
  if (!classId) return "-";
  const classInfo = kelasMap.value[classId];
  return classInfo ? classInfo.nama_kelas : classId;
};

const loadBukuIndukData = async (force = true): Promise<void> => {
  isLoadingBukuInduk.value = true;
  try {
    await Promise.all([
      loadDataSiswa("buku_induk", force),
      loadDataKelas("data_kelas", force),
    ]);
  } catch (err) {
    console.error("Gagal memuat data Buku Induk:", err);
  } finally {
    isLoadingBukuInduk.value = false;
  }
};

onMounted(() => {
  loadBukuIndukData(true);
});

const bukuIndukData = computed(() => {
  const list: any[] = [];

  if (Array.isArray(dataSiswa.value)) {
    dataSiswa.value.forEach((item: any) => {
      const rawStatus = String(item.status || "aktif").toLowerCase();
      let statusLabel = "Aktif";
      let kelasLabel = getClassName(item.kelas);

      if (rawStatus === "alumni") {
        statusLabel = "Alumni";
        kelasLabel = "Alumni (Lulus " + (item.thn_lulus || "") + ")";
      } else if (rawStatus === "mutasi") {
        statusLabel = "Mutasi";
        kelasLabel = "Mutasi (" + (item.kelas || "") + ")";
      }

      list.push({
        id: item.id || item._id,
        nama: item.nama || "",
        nisn: item.nisn || "",
        nis_lokal: item.nis_lokal || item["nis lokal"] || item.nis || "",
        kelas: kelasLabel,
        status: statusLabel,
        gender: getJenisKelaminAbbr(item.jenis_kelamin),
        originalItem: item,
      });
    });
  }

  return list;
});

const filteredBukuIndukData = computed(() => {
  let list = [...bukuIndukData.value];

  const query = searchQueryBukuInduk.value.toLowerCase().trim();
  if (query) {
    list = list.filter(
      (item) =>
        (item.nama || "").toLowerCase().includes(query) ||
        (item.nisn || "").toLowerCase().includes(query) ||
        (item.nis_lokal || "").toLowerCase().includes(query),
    );
  }

  return list.sort((a, b) => {
    const nisA = String(a.nis_lokal || "").trim();
    const nisB = String(b.nis_lokal || "").trim();

    if (!nisA && !nisB) {
      return (a.nama || "").localeCompare(b.nama || "");
    }
    if (!nisA) return 1;
    if (!nisB) return -1;

    let comp = 0;
    if (sortByNisLokal.value === "asc") {
      comp = nisA.localeCompare(nisB, undefined, {
        numeric: true,
        sensitivity: "base",
      });
    } else {
      comp = nisB.localeCompare(nisA, undefined, {
        numeric: true,
        sensitivity: "base",
      });
    }

    return comp !== 0 ? comp : (a.nama || "").localeCompare(b.nama || "");
  });
});

const totalPagesBukuInduk = computed<number>(() => {
  return Math.ceil(
    filteredBukuIndukData.value.length / ITEMS_PER_PAGE_BUKU_INDUK,
  );
});

const visibleBukuIndukData = computed(() => {
  const start = (currentPageBukuInduk.value - 1) * ITEMS_PER_PAGE_BUKU_INDUK;
  const end = start + ITEMS_PER_PAGE_BUKU_INDUK;
  return filteredBukuIndukData.value.slice(start, end);
});

const handlePageChangeBukuInduk = (page: number): void => {
  currentPageBukuInduk.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

watch([searchQueryBukuInduk, sortByNisLokal], () => {
  currentPageBukuInduk.value = 1;
});

const navigateToBukuIndukDetail = (item: any): void => {
  const idParam =
    item.nis_lokal && item.nis_lokal !== "-" && String(item.nis_lokal).trim() !== ""
      ? item.nis_lokal
      : item.nisn && item.nisn !== "-" && String(item.nisn).trim() !== ""
        ? item.nisn
        : item.id;
  if (!idParam) return;

  if (item.status === "Alumni") {
    router.push(`/akademik/alumni/detail/${idParam}`);
  } else if (item.status === "Mutasi") {
    router.push(`/akademik/mutasi/detail/${idParam}`);
  } else {
    router.push(`/akademik/siswa/detail/${idParam}`);
  }
};
</script>
