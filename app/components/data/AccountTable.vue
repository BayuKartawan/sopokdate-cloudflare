<template>
  <div class="page-layout">
    <!-- Header Text -->
    <UiPageHeader :title="title" :breadcrumbs="breadcrumbs">
      <template #actions>
        <BaseButton v-if="isAdmin" text="Tambah" title="Tambah akun baru" @click="openCreateModal">
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </BaseButton>

        <PrintButton>
          <div class="p-8">
            <h1 class="text-2xl font-bold mb-4 text-center text-emerald-900">
              {{ title }}
            </h1>
            <div class="mb-4 text-sm text-stone-600">
              Kategori: {{ selectedTable }} | Total:
              {{ sortedData.length }} data
            </div>
            <table class="w-full border-collapse border border-stone-300 text-sm">
              <thead>
                <tr class="bg-stone-100">
                  <th class="border border-stone-300 p-2 text-center w-12">No</th>
                  <th class="border border-stone-300 p-2 text-left">Nama Aplikasi</th>
                  <th class="border border-stone-300 p-2 text-left">Link Aplikasi</th>
                  <th class="border border-stone-300 p-2 text-left">Nama User</th>
                  <th v-if="isAkunMadrasahMode" class="border border-stone-300 p-2 text-left">Role</th>
                  <th class="border border-stone-300 p-2 text-left">Username</th>
                  <th class="border border-stone-300 p-2 text-left">Password</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in sortedData" :key="index">
                  <td class="border border-stone-300 p-2 text-center">{{ index + 1 }}</td>
                  <td class="border border-stone-300 p-2 font-medium">
                    {{ isAkunMadrasahMode ? getMadrasahAccountTitle(item) : (getAccountAppTitle(item) || item.nama_aplikasi || "-") }}
                  </td>
                  <td class="border border-stone-300 p-2 text-xs break-all">
                    {{ getAccountLink(item) || "-" }}
                  </td>
                  <td class="border border-stone-300 p-2">
                    {{ isAkunMadrasahMode ? (item.nama || "Admin Madrasah") : (getAccountGtkName(item) || item.nama || "-") }}
                  </td>
                  <td v-if="isAkunMadrasahMode" class="border border-stone-300 p-2">
                    {{ item.role || "-" }}
                  </td>
                  <td class="border border-stone-300 p-2 font-mono">{{ item.username || "-" }}</td>
                  <td class="border border-stone-300 p-2 font-mono">{{ item.password || "-" }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </PrintButton>

        <BaseButton text="Excel" title="Ekspor data ke Excel" @click="exportToExcel">
          <template #icon>
            <FileSpreadsheet class="w-4 h-4" />
          </template>
        </BaseButton>
      </template>
    </UiPageHeader>

    <!-- Search and Dropdown -->
    <div class="w-full flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
      <!-- Dropdown Select (SearchableSelect) -->
      <div v-if="activeDropdownOptions && activeDropdownOptions.length > 0" class="w-full sm:w-1/2">
        <SearchableSelect
          v-model="selectedFilterValue"
          :options="activeDropdownOptions"
          option-label="label"
          option-value="value"
          placeholder="Pilih Aplikasi..."
          search-placeholder="Cari aplikasi..."
          class="w-full"
          @change="handleDropdownUpdated"
        />
      </div>

      <!-- Search Component -->
      <div :class="(activeDropdownOptions && activeDropdownOptions.length > 0) ? 'w-full sm:w-1/2' : 'w-full'">
        <Search
          v-model="searchQuery"
          placeholder="Cari nama, username, atau aplikasi..."
          @searchUpdated="handleSearch"
          class="w-full"
        />
      </div>
    </div>

    <!-- Content area -->
    <div class="grow max-w-7xl mx-auto mt-2">
      <div>
        <!-- Loading State (Skeletons) -->
        <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="i in 6"
            :key="i"
            class="rounded-xl border theme-border theme-bg-surface p-4 animate-pulse shadow-xs"
          >
            <!-- Header Skeleton -->
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0"></div>
              <div class="space-y-1.5 flex-1">
                <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
              </div>
            </div>

            <!-- Credentials Skeleton -->
            <div class="space-y-2.5 p-3 rounded-lg bg-slate-100 dark:bg-slate-900/60 border theme-border mb-4">
              <div class="flex items-center justify-between gap-2">
                <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-12 shrink-0"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-12 shrink-0"></div>
                <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-32"></div>
              </div>
            </div>

            <!-- Actions Skeleton -->
            <div class="flex gap-2 pt-2 border-t theme-border">
              <div class="flex-1 h-9 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
              <div class="flex-1 h-9 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="sortedData.length === 0"
          class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
        >
          <KeyRound class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
          <h3 class="theme-text-heading text-base font-semibold mb-1">
            {{ searchQuery ? "Tidak ada akun yang cocok dengan pencarian" : "Tidak ada data akun yang ditemukan" }}
          </h3>
          <p v-if="searchQuery" class="theme-text-muted text-xs max-w-sm mx-auto">
            Coba cari dengan kata kunci lain atau pilih filter aplikasi yang berbeda.
          </p>
          <p v-else-if="showEmptyStateDetails" class="theme-text-muted text-xs max-w-md mx-auto">
            <span v-if="!hasLocalData">Data belum tersedia di penyimpanan lokal. </span>
            <span>Silakan gunakan tombol "Update All Data" di menu utama untuk memperbarui data.</span>
          </p>
          <p v-else class="theme-text-muted text-xs">
            Belum ada akun yang terdaftar pada kategori ini.
          </p>
        </div>

        <!-- Cards Grid -->
        <div v-else id="accountCards" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="(akun, index) in visibleData"
            :key="akun.id || akun._id || index"
            class="rounded-xl border theme-border theme-bg-surface shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between p-4 group/card hover:border-emerald-500/40"
          >
            <div>
              <!-- Card Header -->
              <div class="flex items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="shrink-0 w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <component
                      :is="isAkunMadrasahMode ? Building2 : (shouldHideGtkName ? AppWindow : UserCircle)"
                      class="w-5 h-5"
                    />
                  </div>

                  <div class="min-w-0 flex-1">
                    <!-- Mode Akun Madrasah (Admin Madrasah) -->
                    <template v-if="isAkunMadrasahMode">
                      <h3
                        class="font-semibold text-sm sm:text-base theme-text-heading truncate leading-snug"
                        :title="getMadrasahAccountTitle(akun)"
                      >
                        {{ getMadrasahAccountTitle(akun) }}
                      </h3>
                      <!-- Badge Web App / Internal & Role -->
                      <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span
                          class="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border"
                          :class="getAccountLink(akun)
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'"
                        >
                          <Globe v-if="getAccountLink(akun)" class="w-2.5 h-2.5" />
                          <Lock v-else class="w-2.5 h-2.5" />
                          <span>{{ getAccountLink(akun) ? "Web App" : "Internal / Tanpa Link" }}</span>
                        </span>
                        <span
                          v-if="akun.role"
                          class="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border"
                          :class="getMadrasahRoleBadgeClass(akun.role)"
                        >
                          <span>{{ akun.role }}</span>
                        </span>
                      </div>
                    </template>

                    <!-- Mode Akun Pribadi GTK (Guru) -->
                    <template v-else-if="shouldHideGtkName">
                      <h3
                        class="font-semibold text-sm sm:text-base theme-text-heading truncate leading-snug"
                        :title="getAccountAppTitle(akun) || 'Akun Aplikasi'"
                      >
                        {{ getAccountAppTitle(akun) || "Akun Aplikasi" }}
                      </h3>
                      <p class="text-xs theme-text-muted mt-0.5">
                        Kredensial Akun
                      </p>
                    </template>

                    <!-- Mode Multi-Akun GTK (Admin/Kamad) -->
                    <template v-else>
                      <h3
                        class="font-semibold text-sm sm:text-base theme-text-heading truncate leading-snug"
                        :title="getAccountGtkName(akun)"
                      >
                        {{ getAccountGtkName(akun) }}
                      </h3>
                      <div v-if="getAccountAppTitle(akun)" class="mt-0.5">
                        <span
                          class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 truncate max-w-full"
                        >
                          {{ getAccountAppTitle(akun) }}
                        </span>
                      </div>
                    </template>
                  </div>
                </div>

                <!-- Admin Action Buttons (Edit / Hapus) -->
                <div v-if="isAdmin" class="flex items-center gap-1 shrink-0">
                  <BaseButton
                    icon-only
                    size="sm"
                    variant="ghost"
                    title="Edit Akun"
                    @click.stop="openEditModal(akun)"
                  >
                    <template #icon>
                      <PencilIcon class="w-3.5 h-3.5 text-amber-500 hover:text-amber-600" />
                    </template>
                  </BaseButton>

                  <BaseButton
                    icon-only
                    size="sm"
                    variant="ghost"
                    title="Hapus Akun"
                    @click.stop="handleDelete(akun)"
                  >
                    <template #icon>
                      <Trash2 class="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" />
                    </template>
                  </BaseButton>
                </div>
              </div>

              <!-- Credentials Inset Container (Enhanced Security & Copy) -->
              <div class="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border theme-border mb-4 text-xs">
                <!-- Username Row -->
                <div class="flex items-center justify-between gap-2">
                  <span class="theme-text-muted font-medium w-16 shrink-0">Username</span>
                  <div class="flex items-center gap-1.5 min-w-0">
                    <code
                      @click="copyToClipboard(akun.username, 'Username')"
                      class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-mono text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border truncate"
                      title="Klik untuk menyalin username"
                    >
                      {{ akun.username }}
                    </code>
                    <button
                      type="button"
                      @click="copyToClipboard(akun.username, 'Username')"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer shrink-0"
                      title="Salin Username"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <!-- Password Row -->
                <div class="flex items-center justify-between gap-2">
                  <span class="theme-text-muted font-medium w-16 shrink-0">Password</span>
                  <div class="flex items-center gap-1.5 min-w-0">
                    <code
                      @click="copyToClipboard(akun.password, 'Password')"
                      class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 theme-text-secondary font-mono text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border truncate"
                      title="Klik untuk menyalin password"
                    >
                      {{ showPasswordMap[akun.id || akun._id || index] ? akun.password : "••••••••" }}
                    </code>
                    <button
                      type="button"
                      @click="togglePasswordVisibility(akun.id || akun._id || index)"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer shrink-0"
                      :title="showPasswordMap[akun.id || akun._id || index] ? 'Sembunyikan Password' : 'Lihat Password'"
                    >
                      <EyeOff v-if="showPasswordMap[akun.id || akun._id || index]" class="w-3.5 h-3.5" />
                      <Eye v-else class="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      @click="copyToClipboard(akun.password, 'Password')"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer shrink-0"
                      title="Salin Password"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Section: Share & Login with BaseButton -->
            <div class="pt-3 border-t theme-border flex items-center gap-2">
              <BaseButton
                text="Share"
                variant="secondary"
                size="sm"
                class="flex-1 justify-center"
                :disabled="sharingCardId === index"
                @click="handleShareAccount(akun, index)"
                title="Bagikan Kredensial Akun"
              >
                <template #icon>
                  <Send
                    class="w-3.5 h-3.5 shrink-0"
                    :class="{ 'animate-pulse text-emerald-500': sharingCardId === index }"
                  />
                </template>
              </BaseButton>

              <BaseButton
                v-if="getAccountLink(akun)"
                text="Login"
                variant="primary"
                size="sm"
                class="flex-1 justify-center"
                title="Buka Aplikasi dan Login"
                @click="openAccountLink(akun)"
              >
                <template #icon>
                  <ExternalLink class="w-3.5 h-3.5 shrink-0" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>

        <!-- Pagination Controls -->
        <Pagination :currentPage="currentPage" :totalPages="totalPages" @pageChanged="handlePageChange" />
      </div>
    </div>

    <!-- CRUD Modal -->
    <CrudModal
      :show="showCrudModal"
      :mode="modalMode"
      :title="modalMode === 'create' ? 'Tambah Akun' : 'Edit Akun'"
      :fields="accountFields"
      :initialData="editingItem"
      :isSaving="crudSaving"
      @change="handleModalChange"
      @submit="handleFormSubmit"
      @close="showCrudModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  FileSpreadsheet,
  Send,
  UserCircle,
  AppWindow,
  Building2,
  Plus,
  Pencil as PencilIcon,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Lock,
  KeyRound,
  ExternalLink,
} from "lucide-vue-next";
import { ref, computed, onMounted, provide, watch } from "vue";
import Search from "~/components/ui/Search.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import Pagination from "~/components/ui/Pagination.vue";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useExportExcel } from "~/composables/data/useExcel";
import { exportStyledExcel } from "~/utils/excelExport";
import PrintButton from "~/components/ui/PrintButton.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import CrudModal from "~/components/ui/CrudModal.vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAuth } from "~/composables/auth/useAuth";

interface DropdownOption {
  value: string;
  label: string;
}

interface Breadcrumb {
  label: string;
  to?: string;
}

interface AkunItem {
  id?: string | number;
  _id?: string | number;
  gtk_id?: string | number;
  nama?: string;
  role?: string;
  link?: string;
  aplikasi_id?: string | number;
  nama_aplikasi?: string;
  link_aplikasi?: string;
  username: string;
  password: string;
}

interface AplikasiItem {
  id?: string | number;
  _id?: string | number;
  title?: string;
  link?: string;
}

interface GtkItem {
  id?: string | number;
  nama_lengkap?: string;
  title?: string;
}

interface FormField {
  key: string;
  label: string;
  type?: string;
  options?: any[];
  required?: boolean;
  placeholder?: string;
  colSpan?: number;
}

const props = defineProps<{
  title: string;
  initialTable: string;
  dropdownOptions?: DropdownOption[] | null;
  showEmptyStateDetails?: boolean;
  pageSize?: number;
  breadcrumbs?: Breadcrumb[];
  hideGtkName?: boolean;
  isAkunMadrasah?: boolean;
}>();

const { pageSize = 12, showEmptyStateDetails = false } = props;

const { getUserRole, getGtkId } = useAuth();

const checkUserRole = (): string => {
  if (typeof window === "undefined") return "";
  return (getUserRole() || localStorage.getItem("user-role") || "").toLowerCase().trim();
};

const userRole = ref<string>(checkUserRole());
const userGtkId = ref<string | null>(
  typeof window !== "undefined" ? (getGtkId() || localStorage.getItem("user-gtk-id")) : null
);

const { cardData: accountsData, isLoading, loadData, refreshData } = useTableData();
const { cardData: aplikasiData, loadData: loadAplikasiData } = useTableData();
const { cardData: gtkData, loadData: loadGtkData } = useTableData();
const { exportToCSV } = useExportExcel();
const { Notify } = useNotiflix();

const isGuruRole = computed<boolean>(() => {
  const role = (userRole.value || checkUserRole()).toLowerCase().trim();
  return role === "guru";
});

const isAkunGtkMode = computed(() => {
  const table = (props.initialTable || selectedTable.value || "").toLowerCase();
  return table === "akungtk" || table === "akun_gtk" || table.includes("gtk");
});

const isAkunMadrasahMode = computed<boolean>(() => {
  if (typeof props.isAkunMadrasah === "boolean") {
    return props.isAkunMadrasah;
  }
  const table = props.initialTable.toLowerCase();
  return table === "operator" || table.includes("madrasah") || props.title.toLowerCase().includes("madrasah");
});

const isOwnAccountView = computed<boolean>(() => {
  if (isGuruRole.value) return true;
  if (!isAkunGtkMode.value) return false;
  const role = (userRole.value || checkUserRole()).toLowerCase().trim();
  if (role && role !== "admin" && role !== "kepala_madrasah") return true;
  return false;
});

const shouldHideGtkName = computed<boolean>(() => {
  if (typeof props.hideGtkName === "boolean") {
    return props.hideGtkName;
  }
  if (isGuruRole.value) {
    return true;
  }
  return isOwnAccountView.value;
});

const selectedTable = ref<string>(props.initialTable);
const selectedAppFilter = ref<string>("all");
const selectedFilterValue = ref<string>((isAkunGtkMode.value || isAkunMadrasahMode.value) ? "all" : props.initialTable);

// Dynamic CRUD composable based on selected table
const {
  isAdmin,
  isSaving: crudSaving,
} = useCrud(selectedTable.value, () => refreshData(selectedTable.value));

const searchQuery = ref<string>("");
const currentPage = ref<number>(1);
const sharingCardId = ref<number | null>(null);
const showPasswordMap = ref<Record<string | number, boolean>>({});

const togglePasswordVisibility = (key: string | number): void => {
  showPasswordMap.value[key] = !showPasswordMap.value[key];
};

const openAccountLink = (akun: AkunItem): void => {
  const link = getAccountLink(akun);
  if (!link) {
    Notify.failure("Link tidak tersedia!");
    return;
  }
  window.open(link, "_blank", "noopener,noreferrer");
};

// CRUD Modal state
const showCrudModal = ref<boolean>(false);
const modalMode = ref<"create" | "edit">("create");
const editingItem = ref<Partial<AkunItem>>({});

// Dynamic dropdown options (for table selector or application filter)
const activeDropdownOptions = computed<DropdownOption[]>(() => {
  if (props.dropdownOptions) {
    return props.dropdownOptions;
  }
  if (isAkunGtkMode.value) {
    const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
    return [
      { label: "Semua Aplikasi", value: "all" },
      ...apps
        .filter((a) => a.title)
        .map((a) => ({
          label: a.title as string,
          value: String(a.id || a._id || a.title),
        })),
    ];
  }
  if (isAkunMadrasahMode.value) {
    const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
    return [
      { label: "Semua Akun & Layanan", value: "all" },
      { label: "Akun Dengan Link (Web)", value: "has_link" },
      { label: "Akun Tanpa Link (Internal)", value: "tanpa_link" },
      ...apps
        .filter((a) => a.title)
        .map((a) => ({
          label: a.title as string,
          value: String(a.title),
        })),
    ];
  }
  return [];
});

// Helper to get GTK name for an account
const getAccountGtkName = (akun: AkunItem): string => {
  if (akun.nama) return akun.nama;
  if (akun.gtk_id) {
    const gtks = (gtkData.value as GtkItem[] | null) || [];
    const found = gtks.find(
      (g) => String(g.id) === String(akun.gtk_id)
    );
    if (found) return (found.nama_lengkap || found.title || "") as string;
  }
  return "";
};

// Helper to get app title for an account
const getAccountAppTitle = (akun: AkunItem): string => {
  if (akun.nama_aplikasi) return akun.nama_aplikasi;
  if (!akun.aplikasi_id) return "";
  const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
  const found = apps.find(
    (a) => String(a.id || a._id) === String(akun.aplikasi_id) || a.title === String(akun.aplikasi_id)
  );
  return found?.title || "";
};

const madrasahRoleOptions: DropdownOption[] = [
  { label: "Operator", value: "Operator" },
  { label: "Kamad", value: "Kamad" },
  { label: "Bendahara", value: "Bendahara" },
];

const getMadrasahRoleBadgeClass = (role?: string): string => {
  const normalized = (role || "").toLowerCase().trim();
  if (normalized === "operator") {
    return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20";
  }
  if (normalized === "kamad") {
    return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
  }
  if (normalized === "bendahara") {
    return "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20";
  }
  return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
};

// Helper to get Madrasah account title (independent from GTK name)
const getMadrasahAccountTitle = (akun: AkunItem): string => {
  if (akun.nama && akun.nama !== "Tanpa Link") return akun.nama;
  if (akun.nama_aplikasi && akun.nama_aplikasi !== "Tanpa Link") return akun.nama_aplikasi;
  const appTitle = getAccountAppTitle(akun);
  if (appTitle) return appTitle;
  return "Akun Madrasah";
};

// Helper to get application link
const getAccountLink = (akun: AkunItem): string => {
  if (!akun) return "";
  if (akun.aplikasi_id === "tanpa_link") return "";

  // 1. Ambil langsung dari kolom link database (tabel operator)
  if (akun.link && typeof akun.link === "string" && akun.link.trim() !== "") {
    return akun.link.trim();
  }

  // 2. Ambil dari kolom link_aplikasi (hasil join query akun_gtk)
  if (akun.link_aplikasi && typeof akun.link_aplikasi === "string" && akun.link_aplikasi.trim() !== "") {
    return akun.link_aplikasi.trim();
  }

  // 3. Ambil dari master aplikasi berdasarkan aplikasi_id
  if (akun.aplikasi_id) {
    const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
    const found = apps.find(
      (a) => String(a.id || a._id) === String(akun.aplikasi_id) || a.title === String(akun.aplikasi_id)
    );
    if (found?.link) return found.link;
  }

  // 4. Khusus mode Akun Madrasah: jika link di record operator masih kosong, cocokkan dengan title master aplikasi
  if (isAkunMadrasahMode.value && akun.nama) {
    const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
    const cleanAkunNama = akun.nama.toLowerCase().trim();
    const found = apps.find(
      (a) => a.title && a.title.toLowerCase().trim() === cleanAkunNama
    );
    if (found?.link) return found.link;
  }

  return "";
};

const defaultLink = computed<string>(() => "");

// GTK Options for Select
const gtkOptions = computed(() => {
  const gtks = (gtkData.value as GtkItem[] | null) || [];
  return gtks
    .filter((g) => g.nama_lengkap || g.title)
    .map((g) => ({
      label: (g.nama_lengkap || g.title) as string,
      value: g.id as string | number,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
});

// App Options for Select in Modal
const appSelectOptions = computed(() => {
  const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
  const list = apps
    .filter((a) => a.title)
    .map((a) => ({
      label: a.title as string,
      value: String(a.id || a._id || a.title),
    }));

  if (isAkunMadrasahMode.value) {
    return [
      ...list,
      { label: "Tanpa Link", value: "tanpa_link" },
      { label: "Lainnya / Kustom (dengan Link URL)", value: "custom" },
    ];
  }

  return list;
});

const modalSelectedAppId = ref<string>("");

const handleModalChange = (data: Record<string, any>): void => {
  if (data && data.aplikasi_id !== undefined) {
    modalSelectedAppId.value = String(data.aplikasi_id ?? "");
  }
};

const accountFields = computed<FormField[]>(() => {
  if (isAkunMadrasahMode.value) {
    const isTanpaLink = modalSelectedAppId.value === "tanpa_link";
    const isCustom = modalSelectedAppId.value === "custom";

    const fields: FormField[] = [
      {
        key: "aplikasi_id",
        label: "Aplikasi / Layanan",
        type: appSelectOptions.value.length > 0 ? "select" : "text",
        options: appSelectOptions.value,
        required: true,
        placeholder: "Pilih Aplikasi Madrasah",
      },
    ];

    // Jika pilih tanpa link atau custom, baru munculkan Nama Akun
    if (isTanpaLink || isCustom) {
      fields.push({
        key: "nama",
        label: "Nama Akun / Layanan",
        required: true,
        placeholder: isTanpaLink ? "Contoh: WiFi Madrasah, CCTV, Server CBT Lokal" : "Contoh: Hosting Web, Canva, Portal",
      });
    }

    // Jika custom dengan link, munculkan input URL
    if (isCustom) {
      fields.push({
        key: "link",
        label: "URL / Link Akses",
        type: "url",
        required: false,
        placeholder: "https://...",
      });
    }

    fields.push(
      {
        key: "role",
        label: "Role Akun",
        type: "select",
        options: madrasahRoleOptions,
        required: false,
        placeholder: "Pilih Role (Opsional)",
      },
      { key: "username", label: "Username / NSM / Email", required: true },
      { key: "password", label: "Password", required: true },
    );

    return fields;
  }

  return [
    {
      key: "gtk_id",
      label: "Nama GTK",
      type: gtkOptions.value.length > 0 ? "select" : "text",
      options: gtkOptions.value,
      required: true,
    },
    {
      key: "aplikasi_id",
      label: "Aplikasi",
      type: "select",
      options: appSelectOptions.value,
      required: true,
    },
    { key: "username", label: "Username", required: true },
    { key: "password", label: "Password", required: true },
  ];
});

const openCreateModal = (): void => {
  modalMode.value = "create";
  if (isAkunMadrasahMode.value) {
    const defaultApp = (appSelectOptions.value[0]?.value || "");
    modalSelectedAppId.value = String(defaultApp || "");
    editingItem.value = {
      aplikasi_id: defaultApp,
      nama: "",
      role: "",
      link: "",
      username: "",
      password: "",
    };
  } else {
    const defaultApp = selectedAppFilter.value !== "all"
      ? selectedAppFilter.value
      : (appSelectOptions.value[0]?.value || "");
    modalSelectedAppId.value = String(defaultApp || "");
    editingItem.value = {
      gtk_id: "",
      aplikasi_id: defaultApp,
      nama: "",
      username: "",
      password: "",
    };
  }
  showCrudModal.value = true;
};

const openEditModal = (akun: AkunItem): void => {
  modalMode.value = "edit";
  if (isAkunMadrasahMode.value) {
    const accountLink = getAccountLink(akun);
    let matchedAppId = "";

    if (!accountLink) {
      matchedAppId = "tanpa_link";
    } else {
      const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
      const found = apps.find(
        (a) =>
          (a.title && akun.nama && a.title.toLowerCase().trim() === akun.nama.toLowerCase().trim()) ||
          (a.link && accountLink && a.link.toLowerCase().trim() === accountLink.toLowerCase().trim())
      );
      if (found) {
        matchedAppId = String(found.id || found._id || found.title);
      } else {
        matchedAppId = "custom";
      }
    }

    modalSelectedAppId.value = matchedAppId;
    editingItem.value = {
      _id: akun.id || akun._id,
      nama: akun.nama || "",
      role: akun.role || "",
      link: accountLink,
      aplikasi_id: matchedAppId,
      username: akun.username || "",
      password: akun.password || "",
    };
  } else {
    modalSelectedAppId.value = akun.aplikasi_id ? String(akun.aplikasi_id) : "";
    editingItem.value = {
      _id: akun.id || akun._id,
      gtk_id: akun.gtk_id || "",
      nama: akun.nama || "",
      aplikasi_id: akun.aplikasi_id ? String(akun.aplikasi_id) : "",
      username: akun.username || "",
      password: akun.password || "",
    };
  }
  showCrudModal.value = true;
};

const handleFormSubmit = async (formData: Record<string, unknown>): Promise<void> => {
  const tableName = selectedTable.value;
  let success = false;

  const { postToApi, putToApi } = await import("~/utils/api");

  const payload = { ...formData };
  // Pastikan nama GTK terisi dari options jika gtk_id dipilih (khusus Akun GTK)
  if (!isAkunMadrasahMode.value && payload.gtk_id && !payload.nama) {
    const selectedGtk = gtkOptions.value.find((g) => String(g.value) === String(payload.gtk_id));
    if (selectedGtk) {
      payload.nama = selectedGtk.label;
    }
  }
  // Untuk Akun Madrasah: sesuaikan field dengan kolom asli tabel operator D1 (nama, username, password, link)
  if (isAkunMadrasahMode.value) {
    if (payload.aplikasi_id === "tanpa_link") {
      payload.link = "";
      // payload.nama sudah diisi dari input form
    } else if (payload.aplikasi_id === "custom") {
      // payload.nama dan payload.link diisi manual oleh user
      payload.link = (payload.link as string) || "";
    } else if (payload.aplikasi_id) {
      const apps = (aplikasiData.value as AplikasiItem[] | null) || [];
      const selectedApp = apps.find(
        (a) => String(a.id || a._id || a.title) === String(payload.aplikasi_id)
      );
      if (selectedApp) {
        payload.nama = selectedApp.title;
        payload.link = selectedApp.link || "";
      }
    }
    // Hapus field transient yang tidak ada di skema tabel operator D1
    payload.role = typeof payload.role === "string" ? payload.role.trim() : "";
    delete payload.aplikasi_id;
    delete payload.nama_aplikasi;
    delete payload.link_aplikasi;
    delete payload.gtk_id;
  }

  if (modalMode.value === "create") {
    try {
      crudSaving.value = true;
      await postToApi(tableName, payload);
      Notify?.success?.("Data berhasil ditambahkan");
      refreshData(tableName);
      success = true;
    } catch (err) {
      const error = err as Error;
      Notify?.failure?.(error.message || "Gagal menambahkan data");
    } finally {
      crudSaving.value = false;
    }
  } else {
    const id = editingItem.value._id || editingItem.value.id;
    if (!id) return;
    try {
      crudSaving.value = true;
      await putToApi(tableName, id, payload);
      Notify?.success?.("Data berhasil diperbarui");
      refreshData(tableName);
      success = true;
    } catch (err) {
      const error = err as Error;
      Notify?.failure?.(error.message || "Gagal memperbarui data");
    } finally {
      crudSaving.value = false;
    }
  }

  if (success) {
    showCrudModal.value = false;
  }
};

const handleDelete = async (akun: AkunItem): Promise<void> => {
  const { deleteFromApi } = await import("~/utils/api");
  const { useNotiflix } = await import("~/composables/ui/useFeedback");
  const { Confirm } = useNotiflix();
  const id = akun.id || akun._id;
  if (!id) return;
  const tableName = selectedTable.value;
  const accountName = isAkunMadrasahMode.value
    ? getMadrasahAccountTitle(akun)
    : (getAccountGtkName(akun) || akun.username);

  Confirm?.show(
    "Hapus Akun",
    `Apakah Anda yakin ingin menghapus akun ${accountName}? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      try {
        await deleteFromApi(tableName, id);
        Notify?.success?.("Data berhasil dihapus");
        refreshData(tableName);
      } catch (err) {
        const error = err as Error;
        Notify?.failure?.(error.message || "Gagal menghapus data");
      }
    },
    () => { },
  );
};

// Provide selectedTable for child elements
provide("selectedTable", selectedTable);

const sortedData = computed<AkunItem[]>(() => {
  const data = accountsData.value as AkunItem[] | null;
  if (!data || !Array.isArray(data)) {
    return [];
  }

  const query = searchQuery.value.toLowerCase();
  const appFilter = selectedAppFilter.value;

  return data
    .filter((item) => {
      if (!item) return false;

      // Filter by Application in AkunGTK or AkunMadrasah mode
      if (isAkunMadrasahMode.value && appFilter !== "all") {
        if (appFilter === "tanpa_link") {
          const hasLink = !!getAccountLink(item);
          if (hasLink) return false;
        } else if (appFilter === "has_link") {
          const hasLink = !!getAccountLink(item);
          if (!hasLink) return false;
        } else {
          const itemNama = (item.nama || "").toLowerCase();
          const target = appFilter.toLowerCase();
          if (!itemNama.includes(target)) {
            return false;
          }
        }
      } else if (isAkunGtkMode.value && appFilter !== "all") {
        const itemAppId = String(item.aplikasi_id || "");
        const itemAppName = (item.nama_aplikasi || "").toLowerCase();
        const appTitle = getAccountAppTitle(item).toLowerCase();
        const matchesApp =
          itemAppId === appFilter ||
          itemAppName === appFilter.toLowerCase() ||
          appTitle === appFilter.toLowerCase();
        if (!matchesApp) return false;
      }

      // Filter by Search Query (Nama, Username, Nama Aplikasi)
      if (!query) return true;
      const accountName = isAkunMadrasahMode.value ? getMadrasahAccountTitle(item) : getAccountGtkName(item);
      const matchesName = accountName && accountName.toLowerCase().includes(query);
      const matchesUsername = item.username && item.username.toLowerCase().includes(query);
      const matchesApp = item.nama_aplikasi && item.nama_aplikasi.toLowerCase().includes(query);
      const appTitle = getAccountAppTitle(item);
      const matchesAppTitle = appTitle && appTitle.toLowerCase().includes(query);
      const matchesRole = isAkunMadrasahMode.value && item.role && item.role.toLowerCase().includes(query);
      return matchesName || matchesUsername || matchesApp || matchesAppTitle || matchesRole;
    })
    .sort((a, b) => {
      if (isAkunMadrasahMode.value || shouldHideGtkName.value) {
        const appA = isAkunMadrasahMode.value ? getMadrasahAccountTitle(a) : (getAccountAppTitle(a) || "");
        const appB = isAkunMadrasahMode.value ? getMadrasahAccountTitle(b) : (getAccountAppTitle(b) || "");
        const appCompare = appA.localeCompare(appB);
        if (appCompare !== 0) return appCompare;
        if (isAkunMadrasahMode.value) {
          return (a.role || "").localeCompare(b.role || "");
        }
        return 0;
      }
      const nameA = getAccountGtkName(a);
      const nameB = getAccountGtkName(b);
      if (!nameA || !nameB) return 0;
      return nameA.localeCompare(nameB);
    });
});

const totalPages = computed<number>(() => {
  return Math.ceil(sortedData.value.length / pageSize);
});

const visibleData = computed<AkunItem[]>(() => {
  const start = (currentPage.value - 1) * pageSize;
  const end = start + pageSize;
  return sortedData.value.slice(start, end);
});

const hasLocalData = computed<boolean>(() => {
  const data = accountsData.value as AkunItem[] | null;
  return !!(data && data.length > 0);
});

const handleDropdownUpdated = (newValue: string | DropdownOption | any): void => {
  const val = typeof newValue === "object" && newValue !== null && "value" in newValue
    ? String(newValue.value)
    : String(newValue ?? "");

  if (isAkunGtkMode.value || isAkunMadrasahMode.value) {
    selectedAppFilter.value = val;
    selectedFilterValue.value = val;
  } else {
    selectedTable.value = val;
    selectedFilterValue.value = val;
    loadData(val);
  }
};

const handleSearch = (query: string): void => {
  searchQuery.value = query;
};

const handlePageChange = (page: number): void => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Function to Export to Excel
const exportToExcel = (): void => {
  if (!sortedData.value || sortedData.value.length === 0) {
    Notify.warning("Tidak ada data untuk diekspor");
    return;
  }

  const exportData: Record<string, string | number>[] = sortedData.value.map((item, index) => {
    const row: Record<string, string | number> = {
      "No": index + 1,
      "Nama Aplikasi": isAkunMadrasahMode.value ? getMadrasahAccountTitle(item) : (getAccountAppTitle(item) || item.nama_aplikasi || "-"),
      "Link Aplikasi": getAccountLink(item) || "-",
      "Nama User": isAkunMadrasahMode.value ? (item.nama || "Admin Madrasah") : (getAccountGtkName(item) || item.nama || "-"),
    };
    if (isAkunMadrasahMode.value) {
      row["Role"] = item.role || "-";
    }
    row["Username"] = item.username || "-";
    row["Password"] = item.password || "-";
    return row;
  });

  try {
    const filename = `${props.title.replace(/\s+/g, "_")}_${selectedTable.value}.xlsx`;
    exportStyledExcel({
      data: exportData,
      sheetName: "Data Akun",
      filename,
      cols: isAkunMadrasahMode.value
        ? [
          { wch: 6 },
          { wch: 25 },
          { wch: 35 },
          { wch: 30 },
          { wch: 15 },
          { wch: 20 },
          { wch: 20 },
        ]
        : [
          { wch: 6 },
          { wch: 25 },
          { wch: 35 },
          { wch: 30 },
          { wch: 20 },
          { wch: 20 },
        ],
    });
    Notify.success("Data berhasil diekspor ke Excel");
  } catch {
    const headers = isAkunMadrasahMode.value
      ? ["No", "Nama Aplikasi", "Link Aplikasi", "Nama User", "Role", "Username", "Password"]
      : ["No", "Nama Aplikasi", "Link Aplikasi", "Nama User", "Username", "Password"];
    exportToCSV(exportData, headers, `${props.title}_${selectedTable.value}`);
  }
};

// Clipboard copy helper
const copyToClipboard = async (text: string, label = "Teks"): Promise<void> => {
  if (!text) return;
  try {
    if (!navigator.clipboard) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        document.execCommand("copy");
        Notify.success(`${label} berhasil disalin!`);
      } finally {
        document.body.removeChild(textArea);
      }
      return;
    }

    await navigator.clipboard.writeText(text);
    Notify.success(`${label} berhasil disalin!`);
  } catch {
    Notify.failure(`Gagal menyalin ${label.toLowerCase()}!`);
  }
};

// Sharing handler
const handleShareAccount = async (akun: AkunItem, index: number): Promise<void> => {
  if (sharingCardId.value !== null) return;

  sharingCardId.value = index;

  const appName = isAkunMadrasahMode.value
    ? getMadrasahAccountTitle(akun)
    : (getAccountAppTitle(akun) || selectedTable.value || "Akun");
  const targetLink = getAccountLink(akun) || "";
  const targetName = isAkunMadrasahMode.value
    ? (akun.nama || "Admin / Operator Madrasah")
    : (getAccountGtkName(akun) || "-");
  const roleSection = isAkunMadrasahMode.value && akun.role ? `\nRole: ${akun.role}` : "";
  const linkSection = targetLink ? `\n\nLink masuk ${appName}:\n${targetLink}` : "\n\nTautan: Tanpa Link (Akun Internal)";
  const message = `====DOKUMEN.MADRASAH====\n\nJenis Akun: ${appName}\n${isAkunMadrasahMode.value ? "Peruntukan" : "Nama"}: ${targetName}${roleSection}\n\nUser: ${akun.username}\nPass: ${akun.password}${linkSection}\nLogin SopokDate:\nhttps://sopokdate.netlify.app/\n\n=====SANGAT.RAHASIA=====`;

  try {
    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ text: message })
    ) {
      await navigator.share({
        title: "Detail Akun",
        text: message,
      });
    } else {
      await copyToClipboard(message);
      Notify.success("Detail akun disalin!");
    }
  } catch (error) {
    const err = error as Error;
    if (err.name !== "AbortError") {
      try {
        await copyToClipboard(message);
      } catch {
        Notify.failure("Gagal menyalin!");
      }
    }
  } finally {
    setTimeout(() => {
      sharingCardId.value = null;
    }, 2000);
  }
};

const handleLinkClick = (event: MouseEvent, akun: AkunItem): void => {
  const link = getAccountLink(akun);
  if (!link) {
    event.preventDefault();
    Notify.failure("Link tidak tersedia!");
  }
};

// Reset page when search, table or data changes
watch([searchQuery, selectedTable, selectedAppFilter, sortedData], () => {
  currentPage.value = 1;
});

onMounted(() => {
  if (typeof window !== "undefined") {
    userRole.value = checkUserRole();
    userGtkId.value = getGtkId() || localStorage.getItem("user-gtk-id");
  }
  loadData(selectedTable.value);
  loadAplikasiData("Aplikasi");
  loadGtkData("DataGtk");
});
</script>
