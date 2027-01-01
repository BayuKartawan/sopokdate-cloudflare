<template>
  <div class="min-h-screen">
    <div class="page-layout pb-28 lg:pb-12">
      <!-- Section Header -->
      <PageHeader
        title="Data Madrasah"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Madrasah' },
          { label: 'Data Madrasah' },
        ]"
      >
        <template #actions>
          <BaseButton
            v-if="isAdmin && profile"
            text="Edit Data"
            variant="primary"
            size="sm"
            title="Edit data profil madrasah"
            @click="openEditModal"
          >
            <template #icon>
              <Pencil class="w-4 h-4" />
            </template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Loader State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20">
        <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
        <p class="theme-text-muted text-sm">Memuat data profil madrasah...</p>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!profile"
        class="border theme-border rounded-2xl p-8 sm:p-14 text-center theme-bg-surface shadow-xs"
      >
        <Database class="w-14 h-14 mx-auto theme-text-faint mb-3" stroke-width="1.5" />
        <h3 class="font-bold text-lg mb-1 theme-text">Data Madrasah Belum Tersedia</h3>
        <p class="theme-text-muted text-sm max-w-md mx-auto mb-5">
          Belum ada informasi profil madrasah yang tersimpan di sistem.
        </p>
        <BaseButton
          v-if="isAdmin"
          text="Tambah Data Madrasah"
          variant="primary"
          size="md"
          @click="openEditModal"
        >
          <template #icon><Plus class="w-4 h-4" /></template>
        </BaseButton>
      </div>

      <!-- Institutional Profile Content -->
      <div v-else class="space-y-6">
        <!-- Hero Profile Banner -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-7 shadow-xs relative overflow-hidden">
          <!-- Subtle decorative background accent -->
          <div class="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-emerald-500/5 blur-2xl pointer-events-none"></div>

          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 relative z-10">
            <!-- Emblem / Institution Icon -->
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-linear-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 shadow-2xs">
              <School class="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <!-- Title & Badges -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap mb-1.5">
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  Lembaga Aktif
                </span>
                <span
                  v-if="profile.akreditasi"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                >
                  <Award class="w-3.5 h-3.5 text-amber-500" />
                  Akreditasi {{ profile.akreditasi }}
                </span>
              </div>

              <h2 class="text-xl sm:text-2xl font-bold theme-text leading-tight truncate">
                {{ profile.madrasah || 'Nama Madrasah' }}
              </h2>

              <p class="text-xs sm:text-sm theme-text-muted mt-1 flex items-center gap-2 flex-wrap">
                <span>Kementerian Agama Republik Indonesia</span>
                <span class="text-slate-300 dark:text-slate-700">•</span>
                <span>Jenjang Madrasah Ibtidaiyah</span>
              </p>
            </div>

            <!-- Quick Web Action Button on Hero -->
            <div v-if="profile.website || profile.link_web" class="shrink-0 mt-2 sm:mt-0">
              <a
                :href="formatUrl(profile.website || profile.link_web)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold theme-bg-secondary hover:theme-bg-tertiary border theme-border theme-text transition-colors shadow-2xs"
                title="Buka Website Resmi"
              >
                <Globe class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Kunjungi Website</span>
                <ExternalLink class="w-3.5 h-3.5 theme-text-faint" />
              </a>
            </div>
          </div>
        </div>

        <!-- 4 Quick-Key Metric Cards (NPSN, NSM, Akreditasi, SiapID) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <!-- NPSN -->
          <div class="p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-colors group">
            <div class="flex items-center justify-between gap-1 mb-1.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider theme-text-muted">NPSN</span>
              <button
                v-if="profile.npsn"
                type="button"
                @click="copyText(profile.npsn, 'NPSN')"
                class="p-1 rounded-md text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                title="Salin NPSN"
              >
                <Copy class="w-3.5 h-3.5" />
              </button>
            </div>
            <div class="font-mono font-bold text-base sm:text-lg theme-text select-all truncate">
              {{ profile.npsn || '-' }}
            </div>
          </div>

          <!-- NSM -->
          <div class="p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-colors group">
            <div class="flex items-center justify-between gap-1 mb-1.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider theme-text-muted">NSM</span>
              <button
                v-if="profile.nsm"
                type="button"
                @click="copyText(profile.nsm, 'NSM')"
                class="p-1 rounded-md text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                title="Salin NSM"
              >
                <Copy class="w-3.5 h-3.5" />
              </button>
            </div>
            <div class="font-mono font-bold text-base sm:text-lg theme-text select-all truncate">
              {{ profile.nsm || '-' }}
            </div>
          </div>

          <!-- Akreditasi -->
          <div class="p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-colors group">
            <div class="flex items-center justify-between gap-1 mb-1.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider theme-text-muted">Status Akreditasi</span>
              <Award class="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div class="font-bold text-base sm:text-lg text-emerald-600 dark:text-emerald-400 truncate">
              {{ profile.akreditasi ? `Peringkat ${profile.akreditasi}` : 'Belum Terakreditasi' }}
            </div>
          </div>

          <!-- Siap ID -->
          <div class="p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface flex flex-col justify-between shadow-2xs hover:border-emerald-500/40 transition-colors group">
            <div class="flex items-center justify-between gap-1 mb-1.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider theme-text-muted">SiapID Madrasah</span>
              <button
                v-if="profile.siap_id"
                type="button"
                @click="copyText(profile.siap_id, 'SiapID')"
                class="p-1 rounded-md text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                title="Salin SiapID"
              >
                <Copy class="w-3.5 h-3.5" />
              </button>
            </div>
            <div class="font-mono font-bold text-base sm:text-lg theme-text select-all truncate">
              {{ profile.siap_id || '-' }}
            </div>
          </div>
        </div>

        <!-- 2-Column Detailed Information Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <!-- Card 1: Data Legalitas & Kelembagaan -->
          <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 pb-3 mb-3 border-b theme-border">
                <FileCheck2 class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 class="font-bold text-base theme-text">Legalitas & Identitas Resmi</h3>
              </div>

              <div class="space-y-3.5 text-sm">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Nama Resmi Lembaga</span>
                  <span class="font-semibold theme-text select-all text-right">{{ profile.madrasah || '-' }}</span>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Nomor Pokok Sekolah Nasional (NPSN)</span>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="font-mono font-semibold theme-text select-all">{{ profile.npsn || '-' }}</span>
                    <button
                      v-if="profile.npsn"
                      type="button"
                      @click="copyText(profile.npsn, 'NPSN')"
                      class="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-0.5"
                      title="Salin NPSN"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Nomor Statistik Madrasah (NSM)</span>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="font-mono font-semibold theme-text select-all">{{ profile.nsm || '-' }}</span>
                    <button
                      v-if="profile.nsm"
                      type="button"
                      @click="copyText(profile.nsm, 'NSM')"
                      class="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-0.5"
                      title="Salin NSM"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Peringkat Akreditasi</span>
                  <span class="font-semibold text-emerald-600 dark:text-emerald-400 text-right">
                    {{ profile.akreditasi ? `Akreditasi ${profile.akreditasi}` : '-' }}
                  </span>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span class="theme-text-muted text-xs">Nomor SK / Sertifikat Akreditasi</span>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="font-mono text-xs font-medium theme-text select-all text-right">{{ profile.nomor_akreditasi || '-' }}</span>
                    <button
                      v-if="profile.nomor_akreditasi"
                      type="button"
                      @click="copyText(profile.nomor_akreditasi, 'Nomor Akreditasi')"
                      class="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-0.5"
                      title="Salin Nomor Akreditasi"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Card 2: Kontak Pimpinan & Saluran Informasi -->
          <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 pb-3 mb-3 border-b theme-border">
                <PhoneCall class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 class="font-bold text-base theme-text">Kontak & Portal Informasi</h3>
              </div>

              <div class="space-y-3.5 text-sm">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Kontak Kepala Madrasah</span>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="font-mono font-semibold theme-text select-all">{{ profile.no_hp_kamad || '-' }}</span>
                    <a
                      v-if="profile.no_hp_kamad"
                      :href="`tel:${profile.no_hp_kamad}`"
                      class="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 cursor-pointer p-0.5"
                      title="Hubungi No. HP"
                    >
                      <Phone class="w-3.5 h-3.5" />
                    </a>
                    <button
                      v-if="profile.no_hp_kamad"
                      type="button"
                      @click="copyText(profile.no_hp_kamad, 'No. HP Kamad')"
                      class="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-0.5"
                      title="Salin No. HP"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">SiapID Madrasah</span>
                  <div class="flex items-center gap-2 justify-end">
                    <span class="font-mono font-semibold theme-text select-all">{{ profile.siap_id || '-' }}</span>
                    <button
                      v-if="profile.siap_id"
                      type="button"
                      @click="copyText(profile.siap_id, 'SiapID')"
                      class="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-0.5"
                      title="Salin SiapID"
                    >
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-dashed theme-border">
                  <span class="theme-text-muted text-xs">Tautan Website Resmi</span>
                  <div class="flex items-center gap-1.5 justify-end max-w-xs truncate">
                    <a
                      v-if="profile.website || profile.link_web"
                      :href="formatUrl(profile.website || profile.link_web)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-emerald-600 dark:text-emerald-400 hover:underline font-medium text-xs truncate inline-flex items-center gap-1"
                      title="Kunjungi Website"
                    >
                      <span class="truncate">{{ profile.website || profile.link_web }}</span>
                      <ExternalLink class="w-3.5 h-3.5 shrink-0" />
                    </a>
                    <span v-else class="theme-text-muted">-</span>
                  </div>
                </div>

                <div class="p-3 rounded-xl theme-bg-secondary border theme-border text-xs theme-text-muted flex items-start gap-2">
                  <ShieldCheck class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Data ini digunakan sebagai identitas resmi cetak dokumen rapor, surat dinas, dan berita acara madrasah.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Section: Tahun Pelajaran & Periode Aktif (Opsi A) -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b theme-border">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <CalendarRange class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-bold text-base theme-text leading-tight">
                  Tahun Pelajaran &amp; Periode Aktif
                </h3>
                <p class="text-xs theme-text-muted mt-0.5">
                  Periode default resmi madrasah yang digunakan di seluruh modul saat pengguna login.
                </p>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 self-start sm:self-center shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Aktif: {{ defaultActiveTapel }} ({{ defaultActiveSemester }})
            </span>
          </div>

          <div v-if="isAdmin" class="flex flex-col md:flex-row md:items-end gap-3">
            <div class="w-full md:w-48">
              <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
                Tahun Pelajaran Aktif
              </label>
              <SearchableSelect
                v-model="selectedActiveTapel"
                :options="tapelOptions"
                size="sm"
                placeholder="Pilih Tahun Pelajaran"
                search-placeholder="Cari tahun..."
              />
            </div>

            <div class="w-full md:w-40">
              <label class="block text-[11px] font-bold theme-text-muted uppercase tracking-wider mb-1.5">
                Semester Aktif
              </label>
              <SearchableSelect
                v-model="selectedActiveSemester"
                :options="semesterOptions"
                size="sm"
                placeholder="Pilih Semester"
                search-placeholder="Cari semester..."
              />
            </div>

            <BaseButton
              :text="isSavingPeriod ? 'Menyimpan...' : 'Simpan Periode Aktif'"
              variant="primary"
              size="sm"
              :loading="isSavingPeriod"
              :disabled="isSavingPeriod || !selectedActiveTapel || !selectedActiveSemester"
              @click="saveActivePeriod"
            >
              <template #icon><Save class="w-3.5 h-3.5" /></template>
            </BaseButton>
          </div>

          <div
            v-else
            class="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border theme-border text-xs theme-text-muted"
          >
            Saat ini sistem menggunakan periode aktif <strong class="theme-text">{{ defaultActiveTapel }} — Semester {{ defaultActiveSemester }}</strong>. Hubungi admin jika perlu mengubah periode aktif resmi.
          </div>
        </div>
      </div>

      <!-- CRUD Modal -->
      <CrudModal
        :show="showModal"
        mode="edit"
        title="Edit Data Madrasah"
        :fields="madrasahFields"
        :initialData="editingItem"
        :isSaving="isSaving"
        @submit="handleFormSubmit"
        @close="showModal = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  School,
  CheckCircle2,
  Award,
  Globe,
  ExternalLink,
  Copy,
  FileCheck2,
  PhoneCall,
  Phone,
  ShieldCheck,
  Pencil,
  Plus,
  Database,
  Loader2,
  CalendarRange,
  Save,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useMasterData } from "~/composables/data/useMasterData";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import CrudModal from "~/components/ui/CrudModal.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";

const { cardData: dataMadrasah, loadData, refreshData } = useTableData();
const { Notify } = useNotiflix();
const { isAdmin, isSaving, updateItem } = useCrud("data_madrasah", () =>
  refreshData("data_madrasah"),
);

const isLoading = ref(false);
const showModal = ref(false);
const editingItem = ref<Record<string, any>>({});

// Pengaturan Tahun Pelajaran & Periode Aktif (Opsi A)
const { initMasterData, refreshMasterTable } = useMasterData();
const {
  defaultActiveTapel,
  defaultActiveSemester,
  tapelOptions,
  resetToDefaultPeriod,
} = useAcademicYear();

const semesterOptions = [
  { label: "Ganjil", value: "Ganjil" },
  { label: "Genap", value: "Genap" },
];

const selectedActiveTapel = ref("");
const selectedActiveSemester = ref("Ganjil");
const isSavingPeriod = ref(false);

const saveActivePeriod = async () => {
  if (!selectedActiveTapel.value || !selectedActiveSemester.value) return;
  isSavingPeriod.value = true;
  try {
    const token = localStorage.getItem("user-token");
    const res = await fetch("/api/pengaturan-tapel/aktif", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        tahun_pelajaran: selectedActiveTapel.value,
        semester_aktif: selectedActiveSemester.value,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.statusMessage || data.error || "Gagal menyimpan periode aktif");
    }

    await refreshMasterTable("pengaturan_tapel");
    resetToDefaultPeriod();
    Notify.success(data.message || "Periode aktif madrasah berhasil diperbarui!");
  } catch (err: any) {
    Notify.failure(err.message || "Gagal menyimpan periode aktif");
  } finally {
    isSavingPeriod.value = false;
  }
};

// Profile data selector (first item)
const profile = computed(() => {
  if (Array.isArray(dataMadrasah.value) && dataMadrasah.value.length > 0) {
    return dataMadrasah.value[0];
  }
  return null;
});

// Field configuration for Madrasah edit form
const madrasahFields = [
  { key: "madrasah", label: "Nama Madrasah", required: true },
  { key: "nsm", label: "NSM" },
  { key: "npsn", label: "NPSN" },
  { key: "akreditasi", label: "Akreditasi" },
  { key: "nomor_akreditasi", label: "Nomor Akreditasi" },
  { key: "no_hp_kamad", label: "NoHp Kamad" },
  { key: "siap_id", label: "SiapID" },
  { key: "website", label: "Link Web Madrasah", placeholder: "https://minwpenyenggir.vercel.app" },
];

const openEditModal = () => {
  if (profile.value) {
    const item = profile.value;
    editingItem.value = {
      _id: item.id || item._id,
      madrasah: item.madrasah || "",
      nsm: item.nsm || "",
      npsn: item.npsn || "",
      akreditasi: item.akreditasi || "",
      nomor_akreditasi: item.nomor_akreditasi || "",
      no_hp_kamad: item.no_hp_kamad || "",
      siap_id: item.siap_id || "",
      website: item.website || item.link_web || "",
    };
    showModal.value = true;
  }
};

const handleFormSubmit = async (formData: any) => {
  const id = editingItem.value._id;
  const success = await updateItem(id, formData);
  if (success) {
    showModal.value = false;
  }
};

const formatUrl = (url: any) => {
  if (!url) return "#";
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

// Copy to clipboard with user feedback
const copyText = async (text: string | number, label: string) => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(String(text));
    Notify.success(`${label} berhasil disalin ke clipboard!`);
  } catch {
    Notify.failure("Gagal menyalin!");
  }
};

onMounted(async () => {
  isLoading.value = true;
  try {
    await Promise.all([loadData("data_madrasah"), initMasterData()]);
    selectedActiveTapel.value = defaultActiveTapel.value;
    selectedActiveSemester.value = defaultActiveSemester.value;
  } finally {
    isLoading.value = false;
  }
});
</script>
