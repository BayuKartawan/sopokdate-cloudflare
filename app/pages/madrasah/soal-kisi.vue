<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <!-- Header Halaman -->
      <PageHeader
        title="Kirim Soal & Kisi-Kisi"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Madrasah' },
          { label: 'Kirim Soal & Kisi' },
        ]"
      >
        <template #actions v-if="!isGuru">
          <div class="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto">
            <!-- Tombol Cetak Rekap Resmi -->
            <PrintButton
              documentTitle="Rekap Progres Pengiriman Soal & Kisi-Kisi"
              class="shrink-0"
            >
              <SoalKisiPrintRekap />
            </PrintButton>

            <!-- Tombol Download JPG -->
            <BaseButton
              variant="outline"
              text="Unduh JPG"
              title="Unduh rekapitulasi sebagai gambar JPG"
              :loading="isDownloadingJpg"
              :disabled="isDownloadingJpg || isBackingUpZip || isDeletingArchive"
              class="shrink-0"
              @click="handleDownloadJpg"
            >
              <template #icon>
                <ImageIcon class="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
              </template>
            </BaseButton>

            <!-- Tombol Backup Semua Naskah (ZIP) -->
            <BaseButton
              variant="outline"
              :text="isBackingUpZip ? `${zipProgressPercent}%` : 'Backup ZIP'"
              title="Unduh seluruh naskah soal & kisi-kisi yang terunggah dalam arsip ZIP"
              :loading="isBackingUpZip"
              :disabled="isBackingUpZip || isDownloadingJpg || isDeletingArchive"
              class="shrink-0"
              @click="handleBackupZip"
            >
              <template #icon>
                <Archive class="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              </template>
            </BaseButton>

            <!-- Tombol Hapus Semua Berkas Arsip (Admin Only) -->
            <BaseButton
              v-if="isAdmin"
              variant="danger-soft"
              :text="isDeletingArchive ? 'Menghapus...' : 'Hapus Arsip'"
              title="Hapus semua berkas arsip soal & kisi-kisi pada event ujian aktif untuk menghemat ruang R2"
              :loading="isDeletingArchive"
              :disabled="isDeletingArchive || isBackingUpZip || isDownloadingJpg"
              class="shrink-0"
              @click="handleDeleteAllArchiveFiles"
            >
              <template #icon>
                <Trash2 class="w-4 h-4 shrink-0" />
              </template>
            </BaseButton>
          </div>
        </template>
      </PageHeader>

      <!-- Navigasi Tab (Hanya tampil untuk Admin: Progres & Pengaturan) -->
      <BaseTabs
        v-if="isAdmin"
        v-model="activeTab"
        :items="tabItems"
        class="mb-6"
      />

      <!-- Skeleton Loader -->
      <div v-if="isLoading" class="space-y-4 animate-pulse">
        <!-- Kontainer 1: Info Ujian & Filter -->
        <div class="p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <div class="h-5 w-44 sm:w-56 rounded-md bg-slate-200 dark:bg-slate-800"></div>
              <div class="h-4 w-14 rounded-full bg-slate-200 dark:bg-slate-800"></div>
            </div>
            <div class="h-3 w-60 max-w-full rounded bg-slate-200/70 dark:bg-slate-800/70"></div>
          </div>
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <div class="h-9 w-28 sm:w-32 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-9 w-36 sm:w-48 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
          </div>
        </div>

        <!-- Kontainer 2: Tabel / Daftar Naskah -->
        <div class="rounded-2xl border theme-border theme-bg-surface shadow-xs overflow-hidden">
          <div class="p-3.5 sm:p-4 border-b theme-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
            <div class="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800"></div>
          </div>

          <div class="divide-y theme-border">
            <div v-for="i in 5" :key="`skeleton-row-${i}`" class="p-3.5 sm:p-4 flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <div class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0"></div>
                <div class="space-y-1.5 flex-1 min-w-0">
                  <div class="h-3.5 w-3/4 max-w-xs rounded bg-slate-200 dark:bg-slate-800"></div>
                  <div class="h-2.5 w-1/2 max-w-50 rounded bg-slate-200/70 dark:bg-slate-800/70"></div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <div class="h-6 w-16 sm:w-20 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                <div class="h-8 w-16 sm:w-20 rounded-lg bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Content Halaman -->
      <div v-else class="space-y-6">
        <SoalKisiProgresTab v-if="activeTab === 'progres' || !isAdmin" />
        <SoalKisiPengaturanTab v-else-if="activeTab === 'setting' && isAdmin" />
      </div>

      <!-- Modals -->
      <SoalKisiPengirimanModal />
      <SoalKisiReviewModal />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import {
  ImageIcon,
  Archive,
  Trash2,
  BarChart3,
  Settings,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import BaseTabs, { type BaseTabItem } from "~/components/ui/BaseTabs.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

definePageMeta({ requiresAuth: true });
useHead({
  title: "Kirim Soal & Kisi - Sopokdate",
  meta: [{ name: "description", content: "Pengelolaan dan progres pengiriman naskah soal dan kisi-kisi jadwal ujian madrasah" }],
});

const {
  isAdmin,
  isGuru,
  activeTab,
  settingData,
  progressList,
  progressSubmittedCount,
  isLoading,
  isDownloadingJpg,
  isBackingUpZip,
  isDeletingArchive,
  zipProgressPercent,
  handleDownloadJpg,
  handleBackupZip,
  handleDeleteAllArchiveFiles,
  loadAllData,
} = useSoalKisi();

const tabItems = computed<BaseTabItem[]>(() => [
  {
    key: "progres",
    label: "Progres & Rekap Naskah",
    icon: BarChart3,
    badge: `${progressSubmittedCount.value}/${progressList.value.length}`,
  },
  {
    key: "setting",
    label: "Pengaturan Jadwal",
    icon: Settings,
    dot: true,
    dotClass: settingData.value.is_active ? "bg-emerald-500" : "bg-red-500",
    dotTitle: settingData.value.is_active ? "Pengiriman Buka" : "Pengiriman Tutup",
  },
]);

onMounted(() => {
  loadAllData();
});
</script>
