<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <PageHeader
        :title="activeConfig.title"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Persuratan', to: '/persuratan/agenda' },
          { label: activeConfig.title },
        ]"
      >
        <template #actions>
          <!-- Tombol Ekspor Excel -->
          <BaseButton
            variant="outline"
            :text="isExporting ? 'Mengekspor...' : 'Ekspor Excel'"
            :title="`Ekspor seluruh data ${activeConfig.lowerLabel} ke Excel`"
            :loading="isExporting"
            :disabled="isExporting || filteredData.length === 0"
            @click="exportToExcel"
          >
            <template #icon>
              <FileSpreadsheet class="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            </template>
          </BaseButton>

          <!-- Tombol Cetak Rekap -->
          <PrintButton :documentTitle="activeConfig.printDocTitle">
            <div class="w-full print:p-0 print:pt-0 p-4 sm:p-8 pt-0 sm:pt-0 mx-auto bg-white text-black font-sans">
              <KopSurat class="mb-4" />
              <div class="text-center mb-6">
                <h1 class="font-bold uppercase text-base sm:text-lg tracking-wide">
                  {{ activeConfig.printHeading }}
                </h1>
                <p class="text-xs text-gray-600 mt-1">
                  Dicetak pada tanggal: {{ currentFormattedDate }}
                </p>
              </div>

              <!-- Tabel Cetak Resmi -->
              <table class="w-full table-auto border border-black mb-6 text-xs border-collapse">
                <thead class="bg-gray-100">
                  <tr>
                    <th class="border border-black px-2 py-1.5 w-10 text-center">No</th>
                    <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">{{ activeConfig.dateLabelShort }}</th>
                    <th class="border border-black px-2 py-1.5 text-left">Nomor Surat</th>
                    <th class="border border-black px-2 py-1.5 text-left">{{ activeConfig.partyLabelPrint }}</th>
                    <th class="border border-black px-2 py-1.5 text-left">Perihal</th>
                    <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Tgl Surat</th>
                    <th v-if="activeTab === 'keluar'" class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Kode Verif</th>
                    <th class="border border-black px-2 py-1.5 text-center whitespace-nowrap">Berkas</th>
                    <th class="border border-black px-2 py-1.5 text-left">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="filteredData.length === 0">
                    <td :colspan="activeTab === 'keluar' ? 9 : 8" class="border border-black px-2 py-4 text-center text-gray-500 italic">
                      Tidak ada data {{ activeConfig.lowerLabel }}
                    </td>
                  </tr>
                  <tr v-else v-for="(item, index) in filteredData" :key="item.id || index">
                    <td class="border border-black px-2 py-1 text-center">{{ index + 1 }}</td>
                    <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ formatDate(item[activeConfig.dateField]) }}</td>
                    <td class="border border-black px-2 py-1 font-medium">{{ item.nomor_surat }}</td>
                    <td class="border border-black px-2 py-1">{{ item[activeConfig.partyField] }}</td>
                    <td class="border border-black px-2 py-1">{{ item.perihal }}</td>
                    <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ formatDate(item.tanggal_surat) }}</td>
                    <td v-if="activeTab === 'keluar'" class="border border-black px-2 py-1 text-center whitespace-nowrap font-mono">{{ item.kode_verifikasi || '-' }}</td>
                    <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ item.file_url ? 'Ada' : '-' }}</td>
                    <td class="border border-black px-2 py-1">{{ item.keterangan || '-' }}</td>
                  </tr>
                </tbody>
              </table>

              <!-- Blok Tanda Tangan -->
              <div class="flex justify-between items-end mt-10 text-xs">
                <div class="text-left text-gray-600">
                  <p class="italic">SopokDate - Pengelola Surat Madrasah</p>
                  <p class="text-[10px]">Total data: {{ filteredData.length }} {{ activeConfig.lowerLabel }}</p>
                </div>
                <div class="text-center w-52 flex flex-col items-center">
                  <p class="mb-1">Mengetahui,</p>
                  <p class="font-medium mb-12">Kepala Madrasah</p>
                  <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
                  <p>NUPTK/NIP: {{ kepalaMadrasahNIP }}</p>
                </div>
              </div>
            </div>
          </PrintButton>

          <!-- Tombol Tambah Surat -->
          <BaseButton v-if="isAdmin" variant="primary" :text="activeConfig.addButtonText" @click="openCreateModal">
            <template #icon>
              <Plus class="w-4 h-4" />
            </template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Tabs Navigation (Surat Masuk & Surat Keluar) -->
      <BaseTabs
        v-model="activeTab"
        :tabs="tabItems"
        variant="pills"
        size="sm"
        @change="handleTabChange"
      />

      <!-- Stat Cards Ringkasan -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
          <div class="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold shrink-0">
            <component :is="activeConfig.icon" class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total {{ activeConfig.title }}</div>
            <div v-if="isLoading" class="h-6 w-12 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse mt-1"></div>
            <div v-else class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">{{ currentData.length || 0 }}</div>
          </div>
        </div>

        <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
          <div class="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
            <CalendarDays class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Surat Bulan Ini</div>
            <div v-if="isLoading" class="h-6 w-12 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse mt-1"></div>
            <div v-else class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">{{ suratBulanIniCount }}</div>
          </div>
        </div>

        <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
          <div class="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold shrink-0">
            <Paperclip class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Dengan Berkas Digital</div>
            <div v-if="isLoading" class="h-6 w-12 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse mt-1"></div>
            <div v-else class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">{{ suratDenganBerkasCount }}</div>
          </div>
        </div>
      </div>

      <!-- Skeleton Loader -->
      <div v-if="isLoading" class="space-y-4 animate-pulse">
        <div class="h-10 rounded-xl bg-slate-200 dark:bg-slate-800 w-full sm:max-w-md"></div>
        <div class="rounded-2xl border theme-border theme-bg-surface shadow-xs overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/40">
            <div class="h-4 w-36 rounded-md bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-4 w-20 rounded-md bg-slate-200 dark:bg-slate-800"></div>
          </div>
          <div class="divide-y divide-slate-200 dark:divide-slate-800">
            <div v-for="i in 5" :key="`skeleton-row-${i}`" class="p-4 flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <div class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0"></div>
                <div class="space-y-2 flex-1 min-w-0">
                  <div class="h-4 w-3/4 max-w-sm rounded bg-slate-200 dark:bg-slate-800"></div>
                  <div class="h-3 w-1/2 max-w-55 rounded bg-slate-200/70 dark:bg-slate-800/70"></div>
                </div>
              </div>
              <div class="h-3 w-28 rounded bg-slate-200/70 dark:bg-slate-800/70 hidden md:block"></div>
              <div class="flex items-center gap-2 shrink-0">
                <div class="h-6 w-16 rounded-md bg-slate-200 dark:bg-slate-800"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredData.length === 0 && !searchQuery" class="rounded-2xl border theme-border theme-bg-surface p-12 text-center shadow-xs">
        <div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-500">
          <component :is="activeConfig.icon" class="w-8 h-8" stroke-width="1.5" />
        </div>
        <h3 class="font-bold text-lg text-slate-900 dark:text-white mb-1">{{ activeConfig.emptyTitle }}</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
          {{ activeConfig.emptyDesc }}
        </p>
        <div v-if="isAdmin">
          <BaseButton variant="primary" :text="activeConfig.emptyButtonText" @click="openCreateModal">
            <template #icon><Plus class="w-4 h-4" /></template>
          </BaseButton>
        </div>
      </div>

      <!-- Content -->
      <div v-else class="space-y-4">
        <!-- Search & Filter -->
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="flex-1">
            <Search v-model="searchQuery" :placeholder="activeConfig.searchPlaceholder" />
          </div>
        </div>

        <!-- Table -->
        <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
          <BaseTable
            :columns="tableColumns"
            :items="paginatedData"
            :loading="isLoading"
            :empty-text="searchQuery ? `Tidak ada ${activeConfig.lowerLabel} yang cocok dengan &quot;${searchQuery}&quot;` : `Belum ada data ${activeConfig.lowerLabel}`"
          >
            <template #cell-no="{ index }">
              <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">{{ (currentPage - 1) * perPage + index + 1 }}</span>
            </template>

            <template #cell-tanggal_agenda="{ item }">
              <span class="whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">{{ formatDate(item[activeConfig.dateField]) }}</span>
            </template>

            <template #cell-nomor_surat="{ value }">
              <span class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{{ value }}</span>
            </template>

            <template #cell-pihak="{ item }">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">{{ item[activeConfig.partyField] }}</span>
            </template>

            <template #cell-perihal="{ value }">
              <span class="text-xs sm:text-sm text-slate-700 dark:text-slate-300" :title="value">{{ value }}</span>
            </template>

            <template #cell-tanggal_surat="{ value }">
              <span class="whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">{{ formatDate(value) }}</span>
            </template>

            <template #cell-kode_verifikasi="{ value }">
              <span
                v-if="value"
                class="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap"
              >
                {{ value }}
              </span>
              <span v-else class="text-xs text-slate-400 dark:text-slate-600">-</span>
            </template>

            <template #cell-berkas="{ item }">
              <a
                v-if="item.file_url"
                :href="item.file_url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                :title="item.file_name || 'Lihat Berkas'"
              >
                <component :is="isPdf(item.file_name || item.file_url) ? FileText : ImageIcon" class="w-3.5 h-3.5" />
                <span>{{ isPdf(item.file_name || item.file_url) ? 'PDF' : 'Gambar' }}</span>
                <ExternalLink class="w-3 h-3 opacity-70" />
              </a>
              <span v-else class="text-xs text-slate-400 dark:text-slate-600">-</span>
            </template>

            <template #cell-keterangan="{ value }">
              <span class="text-xs text-slate-500 dark:text-slate-400" :title="value || '-'">{{ value || '-' }}</span>
            </template>

            <template #cell-aksi="{ item }">
              <div class="flex items-center justify-center gap-1">
                <BaseButton
                  variant="ghost"
                  size="sm"
                  :icon-only="true"
                  :title="`Edit ${activeConfig.title}`"
                  @click="openEditModal(item)"
                >
                  <template #icon><Pencil class="w-3.5 h-3.5 text-amber-500" /></template>
                </BaseButton>
                <BaseButton
                  variant="ghost"
                  size="sm"
                  :icon-only="true"
                  :title="`Hapus ${activeConfig.title}`"
                  @click="handleDelete(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                </BaseButton>
              </div>
            </template>
          </BaseTable>
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="filteredData.length > perPage"
          :current-page="currentPage"
          :total-pages="Math.ceil(filteredData.length / perPage) || 1"
          @page-changed="currentPage = $event"
          class="mt-4"
        />
      </div>

      <!-- CRUD Modal with File Upload Slot -->
      <CrudModal
        :show="showModal"
        :mode="modalMode"
        :fields="modalFields"
        :initial-data="editData"
        :title="modalMode === 'create' ? `Tambah ${activeConfig.title}` : `Edit ${activeConfig.title}`"
        :is-saving="isSaving"
        @close="showModal = false"
        @submit="handleSubmit"
      >
        <!-- Custom File Upload Field Slot -->
        <template #field-file_url="{ formData }">
          <div class="space-y-2">
            <!-- Hidden Native File Input -->
            <input
              type="file"
              ref="fileInputRef"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              class="hidden"
              @change="handleFileChange($event, formData)"
            />

            <!-- Uploading State -->
            <div
              v-if="isUploadingFile"
              class="flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
            >
              <div class="animate-spin rounded-full h-5 w-5 border-2 border-emerald-600 border-t-transparent"></div>
              <span class="text-xs font-medium">Sedang mengunggah berkas ke penyimpanan...</span>
            </div>

            <!-- Existing File Preview Card -->
            <div
              v-else-if="formData.file_url"
              class="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <component :is="isPdf(formData.file_name || formData.file_url) ? FileText : ImageIcon" class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-sm">
                    {{ formData.file_name || 'Berkas Lampiran' }}
                  </p>
                  <a
                    :href="formData.file_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-xs text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 font-medium mt-0.5"
                  >
                    Buka / Preview Berkas <ExternalLink class="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0 ml-2">
                <BaseButton
                  variant="secondary"
                  size="sm"
                  text="Ganti"
                  title="Ganti Berkas"
                  @click="triggerFileInput"
                />
                <BaseButton
                  variant="ghost"
                  size="sm"
                  :icon-only="true"
                  title="Hapus Berkas"
                  @click="removeFile(formData)"
                >
                  <template #icon><X class="w-4 h-4 text-rose-500" /></template>
                </BaseButton>
              </div>
            </div>

            <!-- Dropzone Pick File -->
            <div
              v-else
              @click="triggerFileInput"
              class="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 hover:border-emerald-500/60 hover:bg-emerald-500/5 transition-all cursor-pointer select-none text-center group"
            >
              <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Upload class="w-5 h-5" />
              </div>
              <p class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Klik untuk memilih berkas surat lampiran
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Format Gambar (JPG, PNG, WEBP) atau PDF · Maksimal 10 MB
              </p>
            </div>
          </div>
        </template>
      </CrudModal>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  Inbox,
  Send,
  Plus,
  Pencil,
  Trash2,
  FileSpreadsheet,
  CalendarDays,
  Paperclip,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Upload,
  X,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { uploadPersuratanFile, fetchFromApi } from "~/utils/api";
import { exportStyledExcel } from "~/utils/excelExport";
import { useNotiflix } from "~/composables/ui/useFeedback";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseTabs, { type BaseTabItem } from "~/components/ui/BaseTabs.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";

definePageMeta({ requiresAuth: true });

type AgendaTab = "masuk" | "keluar";

const route = useRoute();
const router = useRouter();

const resolveTabFromRoute = (): AgendaTab => {
  const qTab = String(route.query.tab || "").toLowerCase();
  if (qTab === "keluar") return "keluar";
  if (qTab === "masuk") return "masuk";
  if (route.path.includes("surat-keluar")) return "keluar";
  return "masuk";
};

const activeTab = ref<AgendaTab>(resolveTabFromRoute());

const TAB_CONFIG = {
  masuk: {
    tableName: "surat_masuk",
    title: "Surat Masuk",
    lowerLabel: "surat masuk",
    icon: Inbox,
    uploadKategori: "masuk" as const,
    dateField: "tanggal_terima",
    dateLabelShort: "Tgl Terima",
    dateLabelFull: "Tanggal Terima",
    partyField: "pengirim",
    partyLabelTable: "Pengirim",
    partyLabelPrint: "Pengirim",
    partyLabelModal: "Pengirim / Asal Surat",
    printDocTitle: "Buku Agenda Surat Masuk",
    printHeading: "BUKU AGENDA SURAT MASUK",
    excelSheet: "Surat Masuk",
    excelPrefix: "Buku_Agenda_Surat_Masuk",
    addButtonText: "Tambah Surat Masuk",
    emptyTitle: "Belum Ada Data Surat Masuk",
    emptyDesc: "Data surat masuk yang tercatat pada buku agenda madrasah akan ditampilkan di sini.",
    emptyButtonText: "Tambah Surat Masuk Pertama",
    searchPlaceholder: "Cari nomor surat, pengirim, perihal...",
  },
  keluar: {
    tableName: "surat_keluar",
    title: "Surat Keluar",
    lowerLabel: "surat keluar",
    icon: Send,
    uploadKategori: "keluar" as const,
    dateField: "tanggal_kirim",
    dateLabelShort: "Tgl Kirim",
    dateLabelFull: "Tanggal Kirim",
    partyField: "tujuan",
    partyLabelTable: "Tujuan / Penerima",
    partyLabelPrint: "Tujuan / Penerima",
    partyLabelModal: "Tujuan / Penerima",
    printDocTitle: "Buku Agenda Surat Keluar",
    printHeading: "BUKU AGENDA SURAT KELUAR",
    excelSheet: "Surat Keluar",
    excelPrefix: "Buku_Agenda_Surat_Keluar",
    addButtonText: "Tambah Surat Keluar",
    emptyTitle: "Belum Ada Data Surat Keluar",
    emptyDesc: "Data surat keluar yang diterbitkan oleh madrasah akan ditampilkan di sini.",
    emptyButtonText: "Tambah Surat Keluar Pertama",
    searchPlaceholder: "Cari nomor surat, tujuan, perihal, kode verif...",
  },
} as const;

const activeConfig = computed(() => TAB_CONFIG[activeTab.value]);

useHead({
  title: computed(() => `${activeConfig.value.title} - Sopokdate`),
  meta: [{ name: "description", content: "Pengelolaan surat masuk dan surat keluar madrasah" }],
});

const { Notify } = useNotiflix();

// Separate data & CRUD instances so switching tabs is instant and never mixes state
const masukTable = useTableData();
const keluarTable = useTableData();
const masukCrud = useCrud("surat_masuk", () => masukTable.loadData("surat_masuk", true));
const keluarCrud = useCrud("surat_keluar", () => keluarTable.loadData("surat_keluar", true));

const activeTable = computed(() => (activeTab.value === "masuk" ? masukTable : keluarTable));
const activeCrud = computed(() => (activeTab.value === "masuk" ? masukCrud : keluarCrud));

const currentData = computed<any[]>(() =>
  Array.isArray(activeTable.value.cardData.value) ? activeTable.value.cardData.value : []
);
const isLoading = computed(() => activeTable.value.isLoading.value);
const isSaving = computed(() => activeCrud.value.isSaving.value);
const isAdmin = computed(() => activeCrud.value.isAdmin.value);

const tabItems = computed<BaseTabItem[]>(() => [
  {
    key: "masuk",
    label: "Surat Masuk",
    icon: Inbox,
    badge: Array.isArray(masukTable.cardData.value) ? masukTable.cardData.value.length : undefined,
  },
  {
    key: "keluar",
    label: "Surat Keluar",
    icon: Send,
    badge: Array.isArray(keluarTable.cardData.value) ? keluarTable.cardData.value.length : undefined,
  },
]);

// --- Search & Pagination ---
const searchQuery = ref("");
const currentPage = ref(1);
const perPage = 15;
const isExporting = ref(false);

const handleTabChange = (item: BaseTabItem) => {
  const nextTab = item.key === "keluar" ? "keluar" : "masuk";
  searchQuery.value = "";
  currentPage.value = 1;
  if (route.query.tab !== nextTab) {
    router.replace({ query: { ...route.query, tab: nextTab } });
  }
  activeTable.value.loadData(activeConfig.value.tableName);
};

watch(
  () => [route.path, route.query.tab],
  () => {
    const resolved = resolveTabFromRoute();
    if (resolved !== activeTab.value) {
      activeTab.value = resolved;
      searchQuery.value = "";
      currentPage.value = 1;
    }
  }
);

// --- Table Columns ---
const tableColumns = computed<TableColumn[]>(() => {
  const cfg = activeConfig.value;
  const cols: TableColumn[] = [
    { key: "no", label: "No", width: "w-12", align: "left" },
    { key: "tanggal_agenda", label: cfg.dateLabelShort, nowrap: true },
    { key: "nomor_surat", label: "No. Surat", cellClass: "font-semibold" },
    { key: "pihak", label: cfg.partyLabelTable },
    { key: "perihal", label: "Perihal", cellClass: "max-w-xs truncate" },
    { key: "tanggal_surat", label: "Tgl Surat", nowrap: true },
  ];
  if (activeTab.value === "keluar") {
    cols.push({ key: "kode_verifikasi", label: "Kode Verif", align: "center", nowrap: true });
  }
  cols.push(
    { key: "berkas", label: "Berkas", align: "center", nowrap: true },
    { key: "keterangan", label: "Keterangan", cellClass: "max-w-xs truncate text-slate-500 dark:text-slate-400" },
  );
  if (isAdmin.value) {
    cols.push({ key: "aksi", label: "Aksi", align: "center", width: "w-24" });
  }
  return cols;
});

// --- File Upload State ---
const fileInputRef = ref<HTMLInputElement | null>(null);
const isUploadingFile = ref(false);

// --- Kepala Madrasah for Print ---
const kepalaMadrasah = ref<any>(null);

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value?.nama_lengkap || "_________________________";
});

const kepalaMadrasahNIP = computed(() => {
  return kepalaMadrasah.value?.nip || kepalaMadrasah.value?.nuptk || "-";
});

const currentFormattedDate = computed(() => {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

// --- Filtering & Pagination ---
const filteredData = computed(() => {
  if (!searchQuery.value) return currentData.value;
  const q = searchQuery.value.toLowerCase();
  const partyKey = activeConfig.value.partyField;
  return currentData.value.filter((item: any) =>
    [item.nomor_surat, item[partyKey], item.perihal, item.kode_verifikasi, item.keterangan]
      .filter(Boolean)
      .some((val: string) => String(val).toLowerCase().includes(q))
  );
});

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  return filteredData.value.slice(start, start + perPage);
});

// --- Stats Ringkasan ---
const suratBulanIniCount = computed(() => {
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dateKey = activeConfig.value.dateField;
  return currentData.value.filter((item: any) => {
    return item[dateKey] && String(item[dateKey]).startsWith(currentYearMonth);
  }).length;
});

const suratDenganBerkasCount = computed(() => {
  return currentData.value.filter((item: any) => Boolean(item.file_url)).length;
});

// --- Modal Config ---
const showModal = ref(false);
const modalMode = ref<"create" | "edit">("create");
const editData = ref<any>({});

const modalFields = computed(() => {
  const cfg = activeConfig.value;
  const fields: any[] = [
    { key: cfg.dateField, label: cfg.dateLabelFull, type: "date", required: true },
    { key: "nomor_surat", label: "Nomor Surat", type: "text", required: true },
    { key: cfg.partyField, label: cfg.partyLabelModal, type: "text", required: true },
    { key: "perihal", label: "Perihal", type: "text", required: true, fullWidth: true },
    { key: "tanggal_surat", label: "Tanggal Surat", type: "date", required: true },
  ];
  if (activeTab.value === "keluar") {
    fields.push({ key: "kode_verifikasi", label: "Kode Verifikasi (QR TTD)", type: "text", required: false });
  }
  fields.push(
    { key: "file_url", label: "Berkas Lampiran (Gambar / PDF)", type: "file", fullWidth: true },
    { key: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
  );
  return fields;
});

const openCreateModal = () => {
  modalMode.value = "create";
  const today = new Date().toISOString().slice(0, 10);
  editData.value = {
    [activeConfig.value.dateField]: today,
    tanggal_surat: today,
  };
  showModal.value = true;
};

const openEditModal = (item: any) => {
  modalMode.value = "edit";
  editData.value = { ...item };
  showModal.value = true;
};

// --- File Handling ---
const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleFileChange = async (event: Event, targetForm: any) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  isUploadingFile.value = true;
  try {
    const res = await uploadPersuratanFile(file, activeConfig.value.uploadKategori);
    targetForm.file_url = res.file_url;
    targetForm.file_name = res.file_name;
    Notify?.success?.("Berkas berhasil diunggah");
  } catch (err: any) {
    console.error("Upload error:", err);
    Notify?.failure?.(err.message || "Gagal mengunggah berkas");
  } finally {
    isUploadingFile.value = false;
    input.value = "";
  }
};

const removeFile = (targetForm: any) => {
  targetForm.file_url = "";
  targetForm.file_name = "";
};

const isPdf = (pathOrName?: string) => {
  if (!pathOrName) return false;
  return String(pathOrName).toLowerCase().includes(".pdf");
};

// --- Submit & Delete ---
const handleSubmit = async (formData: any) => {
  let success = false;
  if (modalMode.value === "create") {
    success = await activeCrud.value.createItem(formData);
  } else {
    success = await activeCrud.value.updateItem(editData.value.id, formData);
  }
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: any) => {
  activeCrud.value.deleteItem(
    item.id,
    `${activeConfig.value.lowerLabel} nomor "${item.nomor_surat}"`
  );
};

// --- Export Excel ---
const exportToExcel = () => {
  if (filteredData.value.length === 0) return;
  isExporting.value = true;

  try {
    const cfg = activeConfig.value;
    const exportRows = filteredData.value.map((item, index) => {
      const row: Record<string, any> = {
        No: index + 1,
        [cfg.dateLabelFull]: formatDate(item[cfg.dateField]),
        "Nomor Surat": item.nomor_surat,
        [cfg.partyLabelTable]: item[cfg.partyField],
        Perihal: item.perihal,
        "Tanggal Surat": formatDate(item.tanggal_surat),
      };
      if (activeTab.value === "keluar") {
        row["Kode Verifikasi"] = item.kode_verifikasi || "-";
      }
      row["Keterangan"] = item.keterangan || "-";
      row["Status Berkas"] = item.file_url ? "Ada Berkas" : "Tidak Ada";
      return row;
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    const cols = [
      { wch: 6 },
      { wch: 16 },
      { wch: 25 },
      { wch: 30 },
      { wch: 35 },
      { wch: 16 },
      ...(activeTab.value === "keluar" ? [{ wch: 18 }] : []),
      { wch: 25 },
      { wch: 15 },
    ];
    exportStyledExcel({
      data: exportRows,
      sheetName: cfg.excelSheet,
      filename: `${cfg.excelPrefix}_${dateStr}.xlsx`,
      cols,
    });

    Notify?.success?.(`Data ${cfg.lowerLabel} berhasil diekspor ke Excel`);
  } catch (err: any) {
    console.error("Gagal ekspor Excel:", err);
    Notify?.failure?.("Gagal mengekspor data ke Excel");
  } finally {
    isExporting.value = false;
  }
};

// --- Helpers ---
const formatDate = (dateStr: string): string => {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const loadKepalaMadrasah = async () => {
  try {
    const storedGtk = localStorage.getItem("data_gtk");
    if (storedGtk) {
      const parsed = JSON.parse(storedGtk);
      if (Array.isArray(parsed)) {
        const kamad = parsed.find(
          (guru) =>
            guru.tugas && guru.tugas.toLowerCase().includes("kepala madrasah"),
        );
        if (kamad) {
          kepalaMadrasah.value = kamad;
          return;
        }
      }
    }

    const response = await fetchFromApi("data_gtk", false, null, {
      filter_col: "tugas",
      filter_val: "Kepala Madrasah",
    });
    if (Array.isArray(response) && response.length > 0) {
      kepalaMadrasah.value = response[0];
    }
  } catch (err) {
    console.error("Gagal memuat data Kepala Madrasah:", err);
  }
};

// --- Init ---
onMounted(() => {
  masukTable.loadData("surat_masuk");
  keluarTable.loadData("surat_keluar");
  loadKepalaMadrasah();
});
</script>
