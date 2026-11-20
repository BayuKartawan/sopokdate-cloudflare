<template>
  <div class="page-layout">
    <!-- Header Halaman -->
    <PageHeader
      title="Kirim Soal & Kisi-Kisi"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Pustaka' },
        { label: 'Kirim Soal & Kisi' },
      ]"
    >
      <template #actions>
        <!-- Tombol Cetak Rekap Resmi -->
        <PrintButton
          :documentTitle="activeTab === 'progres' ? 'Rekap Progres Pengiriman Soal & Kisi' : 'Rekap Berkas Pengiriman Soal dan Kisi-Kisi'"
        >
          <SoalKisiPrintRekap />
        </PrintButton>

        <!-- Tombol Segarkan -->
        <BaseButton
          text="Segarkan"
          title="Muat ulang data"
          :disabled="isLoading"
          @click="loadAllData"
        >
          <template #icon>
            <RefreshCw class="w-4 h-4 shrink-0" :class="{ 'animate-spin': isLoading }" />
          </template>
        </BaseButton>
      </template>
    </PageHeader>

    <!-- Navigasi Tab Minimalist (Hanya 2 Tab untuk Guru/Kepala, 3 Tab untuk Admin) -->
    <div class="flex border-b theme-border-subtle mb-6 gap-2 sm:gap-6 overflow-x-auto">
      <!-- Tab 1: Progres Mapel Ujian (Semua Role) -->
      <button
        @click="activeTab = 'progres'"
        class="pb-3 text-xs sm:text-sm font-semibold transition-all border-b-2 px-2 focus:outline-none flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'progres'
          ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-bold'
          : 'border-transparent theme-text-muted hover:theme-text'"
      >
        <BarChart3 class="w-4 h-4" />
        <span>Progres Mapel Ujian</span>
        <span
          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
          :class="activeTab === 'progres' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'theme-bg-secondary theme-text-muted'"
        >
          {{ progressSubmittedCount }}/{{ progressList.length }}
        </span>
      </button>

      <!-- Tab 2: Daftar Berkas Unggahan (Semua Role) -->
      <button
        @click="activeTab = 'rekap'"
        class="pb-3 text-xs sm:text-sm font-semibold transition-all border-b-2 px-2 focus:outline-none flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'rekap'
          ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-bold'
          : 'border-transparent theme-text-muted hover:theme-text'"
      >
        <ClipboardList class="w-4 h-4" />
        <span>{{ isGuru ? 'Unggahan Saya' : 'Daftar Berkas Unggahan' }}</span>
        <span
          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
          :class="activeTab === 'rekap' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'theme-bg-secondary theme-text-muted'"
        >
          {{ currentViewList.length }}
        </span>
      </button>

      <!-- Tab 3: Pengaturan (Khusus Admin) -->
      <button
        v-if="isAdmin"
        @click="activeTab = 'setting'"
        class="pb-3 text-xs sm:text-sm font-semibold transition-all border-b-2 px-2 focus:outline-none flex items-center gap-2 cursor-pointer whitespace-nowrap"
        :class="activeTab === 'setting'
          ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 font-bold'
          : 'border-transparent theme-text-muted hover:theme-text'"
      >
        <Settings class="w-4 h-4" />
        <span>Pengaturan (Admin)</span>
        <span
          class="w-2 h-2 rounded-full"
          :class="settingData.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'"
          :title="settingData.is_active ? 'Pengiriman Buka' : 'Pengiriman Tutup'"
        ></span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex flex-col justify-center items-center py-20 gap-3">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      <p class="text-xs theme-text-muted">Memuat data jadwal ujian dan pengiriman naskah...</p>
    </div>

    <!-- Content Halaman -->
    <div v-else class="space-y-6">
      <SoalKisiProgresTab v-if="activeTab === 'progres'" />
      <SoalKisiBerkasTab v-else-if="activeTab === 'rekap'" />
      <SoalKisiPengaturanTab v-else-if="activeTab === 'setting' && isAdmin" />
    </div>

    <!-- Modals -->
    <SoalKisiPengirimanModal />
    <SoalKisiReviewModal />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import {
  RefreshCw,
  BarChart3,
  ClipboardList,
  Settings,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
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
  currentViewList,
  isLoading,
  loadAllData,
} = useSoalKisi();

onMounted(() => {
  loadAllData();
});
</script>
