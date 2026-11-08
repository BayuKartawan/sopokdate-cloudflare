<!-- app/components/data/ResourceTable.vue -->
<template>
  <div class="page-layout">
    <!-- Page Header -->
    <UiPageHeader :title="title" :breadcrumbs="breadcrumbs">
      <template #actions>
        <slot name="header-actions">
          <!-- Tambah Button (Admin Only) -->
          <BaseButton
            v-if="isAdmin"
            text="Tambah"
            :title="`Tambah ${resourceLabel} baru`"
            @click="openCreateModal"
          >
            <template #icon>
              <Plus class="w-4 h-4" />
            </template>
          </BaseButton>

          <!-- Cetak Button -->
          <PrintButton :documentTitle="title">
            <div class="p-8 bg-white text-stone-900">
              <h1 class="text-2xl font-bold mb-2 text-center text-emerald-900">
                {{ title }}
              </h1>
              <p v-if="subtitle" class="text-sm text-center text-stone-600 mb-4">
                {{ subtitle }}
              </p>
              <div class="mb-4 text-xs text-stone-500 flex justify-between items-center border-b pb-2">
                <span>Total: {{ sortedData.length }} item</span>
                <span>Dicetak pada: {{ new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }) }}</span>
              </div>
              <table class="w-full border-collapse border border-stone-300 text-xs">
                <thead>
                  <tr class="bg-stone-100">
                    <th class="border border-stone-300 p-2 text-center w-10">No</th>
                    <th class="border border-stone-300 p-2 text-left">Nama / Judul</th>
                    <th class="border border-stone-300 p-2 text-left">Keterangan</th>
                    <th class="border border-stone-300 p-2 text-left">Tautan / URL</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in sortedData" :key="index">
                    <td class="border border-stone-300 p-2 text-center">{{ index + 1 }}</td>
                    <td class="border border-stone-300 p-2 font-medium">{{ item.title || item.nama }}</td>
                    <td class="border border-stone-300 p-2">{{ item.keterangan || item.description || "-" }}</td>
                    <td class="border border-stone-300 p-2 text-blue-600 font-mono">{{ item.link || "-" }}</td>
                  </tr>
                  <tr v-if="sortedData.length === 0">
                    <td colspan="4" class="border border-stone-300 p-4 text-center text-stone-500">
                      Tidak ada data untuk dicetak
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </PrintButton>

          <!-- Export Excel Button -->
          <BaseButton
            text="Excel"
            title="Ekspor data ke file Excel (CSV)"
            @click="exportToExcel"
          >
            <template #icon>
              <FileSpreadsheet class="w-4 h-4" />
            </template>
          </BaseButton>
        </slot>
      </template>
    </UiPageHeader>

    <!-- Toolbar: Search Bar, Stats & View Mode Toggle -->
    <div class="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <!-- Search Input Component -->
      <div class="w-full sm:max-w-md">
        <Search
          :placeholder="effectiveSearchPlaceholder"
          @searchUpdated="handleSearch"
        />
      </div>

      <!-- Result count badge -->
      <div class="flex items-center justify-between sm:justify-end gap-2.5">
        <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium theme-bg-secondary theme-border theme-text-secondary">
          <span class="w-2 h-2 rounded-full" :class="sortedData.length > 0 ? 'bg-emerald-500' : 'bg-zinc-400'"></span>
          <span>
            <strong class="theme-text">{{ sortedData.length }}</strong> {{ resourceLabel }}
          </span>
          <span v-if="searchQuery" class="text-[11px] theme-text-muted">
            (difilter)
          </span>
        </div>
      </div>
    </div>

    <!-- Active Search Filter Pill -->
    <div v-if="searchQuery" class="mb-4 flex items-center gap-2">
      <span class="text-xs theme-text-muted">Filter aktif:</span>
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
        "{{ searchQuery }}"
        <button
          type="button"
          class="hover:opacity-75 focus:outline-none"
          title="Hapus pencarian"
          @click="searchQuery = ''"
        >
          <X class="w-3 h-3" />
        </button>
      </span>
    </div>

    <!-- ===================== LOADING STATE ===================== -->
    <div v-if="isLoading && (!items || items.length === 0)" class="space-y-4">
      <!-- Desktop Table Skeleton -->
      <div class="hidden md:block rounded-xl border theme-border theme-bg overflow-hidden shadow-xs">
        <div class="p-4 border-b theme-border theme-bg-secondary flex justify-between">
          <div class="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse"></div>
          <div class="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse"></div>
        </div>
        <div>
          <div v-for="i in 6" :key="i" class="p-4 border-b theme-border last:border-b-0 flex items-center justify-between gap-4 animate-pulse">
            <div class="flex items-center gap-3 flex-1">
              <div class="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 shrink-0"></div>
              <div class="space-y-2 flex-1 max-w-md">
                <div class="h-3.5 rounded bg-zinc-200 dark:bg-zinc-800 w-3/4"></div>
                <div class="h-2.5 rounded bg-zinc-200 dark:bg-zinc-800 w-1/2"></div>
              </div>
            </div>
            <div class="h-3 rounded bg-zinc-200 dark:bg-zinc-800 w-40 hidden lg:block"></div>
            <div class="h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 w-24 shrink-0"></div>
          </div>
        </div>
      </div>

      <!-- Mobile Card Skeleton -->
      <div class="grid md:hidden grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div v-for="i in 4" :key="i" class="rounded-xl border theme-border theme-bg p-4 space-y-3 animate-pulse">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-zinc-200 dark:bg-zinc-800 shrink-0"></div>
            <div class="space-y-1.5 flex-1">
              <div class="h-3.5 rounded bg-zinc-200 dark:bg-zinc-800 w-3/4"></div>
              <div class="h-2.5 rounded bg-zinc-200 dark:bg-zinc-800 w-1/2"></div>
            </div>
          </div>
          <div class="h-3 rounded bg-zinc-200 dark:bg-zinc-800 w-full"></div>
          <div class="h-9 rounded-lg bg-zinc-200 dark:bg-zinc-800 w-full pt-2"></div>
        </div>
      </div>
    </div>

    <!-- ===================== EMPTY STATE ===================== -->
    <div
      v-else-if="sortedData.length === 0"
      class="text-center py-16 px-4 rounded-xl border theme-border theme-bg"
    >
      <slot name="empty-state">
        <slot name="empty-icon">
          <component
            :is="defaultEmptyIcon"
            class="w-16 h-16 mx-auto mb-4 transition-colors duration-300 theme-text-faint"
            stroke-width="1.5"
          />
        </slot>
        <h3 class="text-base font-semibold theme-text mb-1">
          {{ searchQuery ? 'Tidak ada hasil yang cocok' : emptyMessage }}
        </h3>
        <p class="text-xs theme-text-muted max-w-sm mx-auto">
          {{ searchQuery
            ? `Pencarian kata kunci "${searchQuery}" tidak menghasilkan data apapun. Coba kata kunci lain.`
            : `Belum ada data ${resourceLabel} yang tersimpan.` }}
        </p>
        <button
          v-if="searchQuery"
          type="button"
          class="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
          @click="searchQuery = ''"
        >
          <RefreshCw class="w-3.5 h-3.5" />
          <span>Reset Pencarian</span>
        </button>
      </slot>
    </div>

    <!-- ===================== DATA CONTENT ===================== -->
    <div v-else class="space-y-4">
      <!-- 1. DESKTOP LIST / TABLE VIEW (Tampil di layar lebar md+) -->
      <div class="hidden md:block rounded-xl border theme-border theme-bg overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="theme-bg-secondary border-b theme-border theme-text-secondary uppercase text-[11px] font-semibold tracking-wider">
                <th class="py-3.5 px-4 text-center w-14">No</th>
                <th class="py-3.5 px-4 min-w-60">
                  {{ resourceType === 'aplikasi' ? 'Nama Aplikasi' : (resourceType === 'berkas' ? 'Nama Berkas' : 'Nama / Judul') }}
                </th>
                <th class="py-3.5 px-4 min-w-50">Tautan / URL</th>
                <th class="py-3.5 px-4 min-w-45">Keterangan</th>
                <th class="py-3.5 px-4 text-center w-36">Aksi</th>
              </tr>
            </thead>
            <tbody class="theme-text">
              <tr
                v-for="(item, index) in visibleData"
                :key="item.id || item._id || index"
                class="border-b theme-border last:border-b-0 hover:theme-bg-secondary transition-colors duration-150 group"
              >
                <!-- Kolom No -->
                <td class="py-3.5 px-4 text-center text-xs theme-text-faint font-mono">
                  {{ (currentPage - 1) * initialVisibleCount + index + 1 }}
                </td>

                <!-- Kolom Nama / Judul -->
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105"
                      :class="getResourceBadgeClass(item)"
                    >
                      <component :is="getResourceIcon(item)" class="w-4.5 h-4.5" />
                    </div>
                    <div class="min-w-0">
                      <a
                        v-if="item.link"
                        :href="item.link"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="font-semibold text-sm theme-text hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1 no-underline"
                        :title="item.title || item.nama"
                      >
                        {{ item.title || item.nama }}
                      </a>
                      <span v-else class="font-semibold text-sm theme-text line-clamp-1">
                        {{ item.title || item.nama }}
                      </span>
                    </div>
                  </div>
                </td>

                <!-- Kolom Tautan / URL -->
                <td class="py-3.5 px-4">
                  <a
                    v-if="item.link"
                    :href="item.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:underline max-w-55 truncate font-mono"
                    :title="item.link"
                  >
                    <span class="truncate">{{ formatDisplayUrl(item.link) }}</span>
                    <ExternalLink class="w-3.5 h-3.5 shrink-0 opacity-70" />
                  </a>
                  <span v-else class="text-xs theme-text-faint italic">-</span>
                </td>

                <!-- Kolom Keterangan -->
                <td class="py-3.5 px-4">
                  <span
                    v-if="item.keterangan || item.description"
                    class="text-xs theme-text-secondary line-clamp-2 leading-relaxed"
                    :title="item.keterangan || item.description"
                  >
                    {{ item.keterangan || item.description }}
                  </span>
                  <span v-else class="text-xs theme-text-faint italic">-</span>
                </td>

                <!-- Kolom Aksi -->
                <td class="py-3.5 px-4 text-center">
                  <div class="flex items-center justify-center gap-1">
                    <!-- Buka Link Eksternal -->
                    <a
                      v-if="item.link"
                      :href="item.link"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                      title="Buka Tautan"
                    >
                      <ExternalLink class="w-4 h-4" />
                    </a>

                    <!-- Salin Link -->
                    <button
                      v-if="item.link"
                      type="button"
                      class="p-1.5 rounded-lg theme-text-secondary hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                      :title="copiedItemId === (item.id || item._id || index) ? 'Tersalin!' : 'Salin Link'"
                      @click="copyLink(item.link, item.id || item._id || index)"
                    >
                      <Check v-if="copiedItemId === (item.id || item._id || index)" class="w-4 h-4 text-emerald-500" />
                      <Copy v-else class="w-4 h-4" />
                    </button>

                    <!-- Admin Edit & Delete -->
                    <template v-if="isAdmin">
                      <button
                        type="button"
                        class="p-1.5 rounded-lg theme-text-secondary hover:text-amber-500 hover:bg-amber-500/10 transition-colors"
                        title="Edit Item"
                        @click="openEditModal(item)"
                      >
                        <Pencil class="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        class="p-1.5 rounded-lg theme-text-secondary hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Hapus Item"
                        @click="handleDelete(item)"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. MOBILE CARD VIEW (Tampil di mobile < md) -->
      <div class="grid md:hidden grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div
          v-for="(item, index) in visibleData"
          :key="item.id || item._id || index"
          class="rounded-xl border theme-border theme-bg p-4 flex flex-col justify-between shadow-xs hover:border-emerald-500/30 transition-all gap-3.5"
        >
          <!-- Header Kartu: Icon, Judul, URL Ringkas, Quick Actions -->
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                :class="getResourceBadgeClass(item)"
              >
                <component :is="getResourceIcon(item)" class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <h3
                  class="font-semibold text-sm theme-text line-clamp-1 leading-snug"
                  :title="item.title || item.nama"
                >
                  {{ item.title || item.nama }}
                </h3>
                <p v-if="item.link" class="text-[11px] theme-text-muted truncate mt-0.5 font-mono">
                  {{ formatDisplayUrl(item.link) }}
                </p>
              </div>
            </div>

            <!-- Quick Action Icons -->
            <div class="flex items-center gap-0.5 shrink-0">
              <button
                v-if="item.link"
                type="button"
                class="p-1.5 rounded-lg theme-text-secondary hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                :title="copiedItemId === (item.id || item._id || index) ? 'Tersalin!' : 'Salin Link'"
                @click="copyLink(item.link, item.id || item._id || index)"
              >
                <Check v-if="copiedItemId === (item.id || item._id || index)" class="w-4 h-4 text-emerald-500" />
                <Copy v-else class="w-4 h-4" />
              </button>

              <template v-if="isAdmin">
                <button
                  type="button"
                  class="p-1.5 rounded-lg theme-text-secondary hover:text-amber-500 hover:bg-amber-500/10 transition-colors"
                  title="Edit"
                  @click="openEditModal(item)"
                >
                  <Pencil class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  class="p-1.5 rounded-lg theme-text-secondary hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  title="Hapus"
                  @click="handleDelete(item)"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </template>
            </div>
          </div>

          <!-- Keterangan -->
          <p
            v-if="item.keterangan || item.description"
            class="text-xs theme-text-secondary line-clamp-2 leading-relaxed"
          >
            {{ item.keterangan || item.description }}
          </p>

          <!-- Footer Kartu: Tombol Utama Buka Tautan -->
          <div class="pt-2 border-t theme-border">
            <a
              v-if="item.link"
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full flex items-center justify-center gap-2 py-2 px-3.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-xs active:scale-[0.99] no-underline"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>
                {{ resourceType === 'aplikasi' ? 'Buka Aplikasi' : (resourceType === 'berkas' ? 'Unduh / Buka Berkas' : 'Buka Tautan') }}
              </span>
            </a>
            <span v-else class="text-xs theme-text-faint block text-center py-1 italic">
              Tidak ada tautan
            </span>
          </div>
        </div>
      </div>

      <!-- Pagination Controls -->
      <Pagination
        :currentPage="currentPage"
        :totalPages="totalPages"
        @pageChanged="handlePageChange"
      />
    </div>

    <!-- ===================== CRUD MODAL (ADMIN ONLY) ===================== -->
    <CrudModal
      :show="showCrudModal"
      :mode="modalMode"
      :title="modalMode === 'create' ? `Tambah ${resourceLabel}` : `Edit ${resourceLabel}`"
      :fields="resourceFormFields"
      :initialData="editingItem"
      :isSaving="crudSaving"
      @submit="handleFormSubmit"
      @close="showCrudModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import {
  FileSpreadsheet,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
  RefreshCw,
  AppWindow,
  FileText,
  FolderArchive,
  Globe,
  Layers,
} from "lucide-vue-next";

import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import UiPageHeader from "~/components/ui/PageHeader.vue";

import { useTableData } from "~/composables/data/useTableData";
import { useExportExcel } from "~/composables/data/useExcel";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useCrud } from "~/composables/data/useCrud";

export interface ResourceItem {
  id?: string | number;
  _id?: string | number;
  title?: string;
  nama?: string;
  description?: string;
  keterangan?: string;
  link?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Breadcrumb {
  label: string;
  to?: string;
}

interface FormField {
  key: string;
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  fullWidth?: boolean;
}

interface ExportRow {
  no: number;
  title: string;
  keterangan: string;
  link?: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    tableName?: string;
    localStorageKey?: string; // Dukungan backward-compatibility
    items?: ResourceItem[] | null;
    emptyMessage?: string;
    searchPlaceholder?: string;
    initialVisibleCount?: number;
    resourceType?: "aplikasi" | "berkas" | "general";
    breadcrumbs?: Breadcrumb[];
  }>(),
  {
    subtitle: "",
    tableName: "",
    localStorageKey: "",
    items: null,
    emptyMessage: "Tidak ada data yang ditemukan",
    searchPlaceholder: "",
    initialVisibleCount: 15,
    resourceType: "general",
    breadcrumbs: () => [],
  }
);

// Tentukan nama tabel yang efektif (prioritaskan tableName, fallback ke localStorageKey)
const effectiveTableName = computed(() => props.tableName || props.localStorageKey || "");

// Label sumber daya untuk tombol & pesan
const resourceLabel = computed(() => {
  if (props.resourceType === "aplikasi") return "Aplikasi";
  if (props.resourceType === "berkas") return "Berkas";
  return "Data";
});

// Placeholder pencarian efektif
const effectiveSearchPlaceholder = computed(() => {
  if (props.searchPlaceholder) return props.searchPlaceholder;
  if (props.resourceType === "aplikasi") return "Cari nama aplikasi, layanan, atau tautan...";
  if (props.resourceType === "berkas") return "Cari judul berkas, dokumen, atau tautan...";
  return "Cari data...";
});

// Icon default untuk empty state
const defaultEmptyIcon = computed(() => {
  if (props.resourceType === "aplikasi") return AppWindow;
  if (props.resourceType === "berkas") return FileText;
  return Layers;
});

// State data & composables
const { cardData, isLoading, loadData, refreshData } = useTableData();
const { exportToCSV } = useExportExcel();
const { Notify, Confirm } = useNotiflix();
const { isAdmin } = useCrud(effectiveTableName.value, () => {
  if (effectiveTableName.value) {
    refreshData(effectiveTableName.value);
  }
});

// Filter & pagination state
const searchQuery = ref<string>("");
const currentPage = ref<number>(1);
const copiedItemId = ref<string | number | null>(null);

// CRUD Modal state
const showCrudModal = ref<boolean>(false);
const modalMode = ref<"create" | "edit">("create");
const editingItem = ref<Partial<ResourceItem>>({});
const crudSaving = ref<boolean>(false);

// Form fields konfigurasi
const resourceFormFields = computed<FormField[]>(() => [
  {
    key: "title",
    label: `Nama ${resourceLabel.value}`,
    required: true,
    fullWidth: true,
    placeholder: props.resourceType === "aplikasi" ? "Contoh: RDM Madrasah, EMIS 4.0, dll" : "Contoh: Panduan BOS 2026, Format SPTJM, dll",
  },
  {
    key: "link",
    label: "Tautan / Link URL",
    required: true,
    fullWidth: true,
    placeholder: "https://...",
  },
  {
    key: "keterangan",
    label: "Keterangan / Deskripsi",
    type: "textarea",
    fullWidth: true,
    placeholder: "Keterangan tambahan atau catatan penggunaan (opsional)...",
  },
]);

// Helper format domain url tampilan
const formatDisplayUrl = (rawUrl?: string): string => {
  if (!rawUrl) return "";
  try {
    const urlObj = new URL(rawUrl);
    return urlObj.hostname + (urlObj.pathname.length > 1 ? urlObj.pathname : "");
  } catch {
    return rawUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  }
};

// Helper icon kartu / baris
const getResourceIcon = (item: ResourceItem) => {
  if (props.resourceType === "aplikasi") {
    if (item.link?.includes("google.com") || item.link?.includes("drive")) return Globe;
    return AppWindow;
  }
  if (props.resourceType === "berkas") {
    const lower = (item.link || item.title || "").toLowerCase();
    if (lower.includes(".xls") || lower.includes(".csv") || lower.includes("sheet")) return FileSpreadsheet;
    if (lower.includes(".zip") || lower.includes(".rar") || lower.includes(".7z") || lower.includes(".tar")) return FolderArchive;
    return FileText;
  }
  return Layers;
};

// Helper badge class warna
const getResourceBadgeClass = (item: ResourceItem): string => {
  if (props.resourceType === "aplikasi") {
    return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  }
  if (props.resourceType === "berkas") {
    const lower = (item.link || item.title || "").toLowerCase();
    if (lower.includes(".xls") || lower.includes(".csv") || lower.includes("sheet")) {
      return "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20";
    }
    if (lower.includes(".zip") || lower.includes(".rar")) {
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    }
    return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
  }
  return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
};

// CRUD modal handlers
const openCreateModal = (): void => {
  modalMode.value = "create";
  editingItem.value = {
    title: "",
    link: "",
    keterangan: "",
  };
  showCrudModal.value = true;
};

const openEditModal = (item: ResourceItem): void => {
  modalMode.value = "edit";
  editingItem.value = {
    _id: item.id || item._id,
    id: item.id || item._id,
    title: item.title || item.nama || "",
    link: item.link || "",
    keterangan: item.keterangan || item.description || "",
  };
  showCrudModal.value = true;
};

const handleFormSubmit = async (formData: Record<string, unknown>): Promise<void> => {
  const table = effectiveTableName.value;
  if (!table) return;

  const { postToApi, putToApi } = await import("~/utils/api");
  let success = false;

  // Persiapkan payload bersih sesuai kolom skema D1 (hanya title, link, keterangan)
  const payload: Record<string, unknown> = {
    title: formData.title,
    link: formData.link,
    keterangan: formData.keterangan || "",
  };

  crudSaving.value = true;
  try {
    if (modalMode.value === "create") {
      await postToApi(table, payload);
      Notify?.success?.(`Data ${resourceLabel.value} berhasil ditambahkan`);
    } else {
      const id = editingItem.value._id || editingItem.value.id;
      if (!id) throw new Error("ID data tidak valid");
      await putToApi(table, id, payload);
      Notify?.success?.(`Data ${resourceLabel.value} berhasil diperbarui`);
    }
    refreshData(table);
    success = true;
  } catch (err) {
    const error = err as Error;
    Notify?.failure?.(error.message || `Gagal menyimpan data ${resourceLabel.value}`);
  } finally {
    crudSaving.value = false;
  }

  if (success) {
    showCrudModal.value = false;
  }
};

const handleDelete = (item: ResourceItem): void => {
  const id = item.id || item._id;
  if (!id) return;
  const table = effectiveTableName.value;
  if (!table) return;

  const itemTitle = item.title || item.nama || resourceLabel.value;

  Confirm?.show(
    `Hapus ${resourceLabel.value}`,
    `Apakah Anda yakin ingin menghapus "${itemTitle}"? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      try {
        const { deleteFromApi } = await import("~/utils/api");
        await deleteFromApi(table, id);
        Notify?.success?.(`Data ${resourceLabel.value} berhasil dihapus`);
        refreshData(table);
      } catch (err) {
        const error = err as Error;
        Notify?.failure?.(error.message || `Gagal menghapus data ${resourceLabel.value}`);
      }
    },
    () => {}
  );
};

// Salin link ke clipboard
const copyLink = async (link?: string, id?: string | number): Promise<void> => {
  if (!link) return;
  try {
    await navigator.clipboard.writeText(link);
    copiedItemId.value = id ?? null;
    Notify?.success?.("Tautan berhasil disalin ke papan klip!");
    setTimeout(() => {
      if (copiedItemId.value === id) {
        copiedItemId.value = null;
      }
    }, 2000);
  } catch {
    Notify?.failure?.("Gagal menyalin tautan");
  }
};

// Data terfilter & tersortir
const sourceData = computed<ResourceItem[]>(() => {
  return (props.items || cardData.value || []) as ResourceItem[];
});

const sortedData = computed<ResourceItem[]>(() => {
  if (!Array.isArray(sourceData.value)) return [];

  const query = searchQuery.value.trim().toLowerCase();
  return sourceData.value
    .filter((item) => {
      if (!query) return true;
      const title = (item.title || item.nama || "").toLowerCase();
      const ket = (item.keterangan || item.description || "").toLowerCase();
      const link = (item.link || "").toLowerCase();
      return title.includes(query) || ket.includes(query) || link.includes(query);
    })
    .sort((a, b) => {
      const titleA = a.title || a.nama || "";
      const titleB = b.title || b.nama || "";
      return titleA.localeCompare(titleB, "id", { sensitivity: "base" });
    });
});

const totalPages = computed<number>(() => {
  return Math.ceil(sortedData.value.length / props.initialVisibleCount) || 1;
});

const visibleData = computed<ResourceItem[]>(() => {
  const start = (currentPage.value - 1) * props.initialVisibleCount;
  const end = start + props.initialVisibleCount;
  return sortedData.value.slice(start, end);
});

const handleSearch = (query: string): void => {
  searchQuery.value = query;
};

const handlePageChange = (page: number): void => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Ekspor ke Excel (CSV)
const exportToExcel = (): void => {
  const headers = ["No", `Nama ${resourceLabel.value}`, "Keterangan", "Tautan URL"];
  const exportRows: ExportRow[] = sortedData.value.map((item, index) => ({
    no: index + 1,
    title: item.title || item.nama || "",
    keterangan: item.keterangan || item.description || "",
    link: item.link || "",
  }));

  exportToCSV(exportRows, headers, props.title);
};

// Reset halaman saat query atau data berubah
watch([searchQuery, () => sourceData.value.length], () => {
  currentPage.value = 1;
});

onMounted(() => {
  if (effectiveTableName.value && !props.items) {
    loadData(effectiveTableName.value);
  }
});
</script>

