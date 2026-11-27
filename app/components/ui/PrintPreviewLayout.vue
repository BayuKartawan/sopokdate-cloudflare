<!-- app/components/ui/PrintPreviewLayout.vue -->
<template>
  <div class="space-y-4">
    <!-- Mobile View Switcher (Hanya tampil di layar bawah XL / mobile) -->
    <div class="flex xl:hidden p-1.5 rounded-2xl theme-bg-secondary border theme-border print:hidden gap-1">
      <button
        type="button"
        @click="activeMobileView = 'config'"
        class="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
        :class="activeMobileView === 'config' ? 'bg-emerald-600 text-white shadow-xs' : 'theme-text-muted hover:theme-text'"
      >
        <SlidersHorizontal class="w-4 h-4" />
        <span>{{ configTabLabel }}</span>
      </button>
      <button
        type="button"
        @click="activeMobileView = 'preview'"
        class="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
        :class="activeMobileView === 'preview' ? 'bg-emerald-600 text-white shadow-xs' : 'theme-text-muted hover:theme-text'"
      >
        <Eye class="w-4 h-4" />
        <span>{{ previewTabLabel }}</span>
      </button>
    </div>

    <!-- 2-Container Grid Layout -->
    <div
      class="grid grid-cols-1 items-start gap-6 print:block print:w-full print:gap-0"
      :class="stacked ? 'xl:grid-cols-1' : 'xl:grid-cols-12'"
    >
      <!-- KONTAINER 1: Panel Konfigurasi & Kontrol (Kiri) -->
      <div
        :class="[
          stacked ? 'w-full' : configColSpan,
          activeMobileView === 'config' ? 'block' : 'hidden xl:block',
          'min-w-0 w-full space-y-4 print:hidden'
        ]"
      >
        <!-- Card wrapper jika rawConfig false -->
        <div
          v-if="!rawConfig"
          class="rounded-xl border theme-border theme-bg-secondary p-4 sm:p-5 space-y-4 shadow-xs"
        >
          <!-- Optional Config Title / Header -->
          <div v-if="configTitle || $slots['config-header']" class="flex items-center justify-between border-b theme-border pb-3">
            <slot name="config-header">
              <h3 class="text-xs font-bold theme-text-heading uppercase tracking-wider">
                {{ configTitle }}
              </h3>
            </slot>
          </div>

          <!-- Slot Form / Kontrol Konfigurasi -->
          <slot name="config" />
        </div>

        <!-- Render langsung jika rawConfig true (misal komponen punya beberapa kartu sendiri) -->
        <div v-else class="space-y-4">
          <slot name="config" />
        </div>
      </div>

      <!-- KONTAINER 2: Panel Pratinjau Dokumen Cetak (Kanan) -->
      <div
        :class="[
          stacked ? 'w-full' : previewColSpan,
          activeMobileView === 'preview' ? 'block' : 'hidden xl:block',
          'min-w-0 w-full print:w-full print:block print:p-0 print:m-0'
        ]"
      >
        <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs print:border-none print:shadow-none print:bg-transparent print:overflow-visible print:block print:w-full">
          <!-- Toolbar Header Pratinjau -->
          <div class="px-4 py-3 border-b theme-border flex items-center justify-between print:hidden">
            <div class="flex items-center gap-2">
              <Eye class="w-4 h-4 text-emerald-500" />
              <span class="text-xs font-semibold theme-text">
                {{ previewTitle }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <slot name="preview-actions" />
              <span class="text-[10px] px-2.5 py-0.5 rounded-full font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {{ paperFormat }}
              </span>
            </div>
          </div>

          <!-- Petunjuk Scroll Horizontal -->
          <div class="px-4 py-2 border-b theme-border/60 bg-emerald-500/5 flex items-center justify-between text-xs theme-text-muted print:hidden">
            <span class="inline-flex items-center gap-1.5 text-[11px]">
              <ArrowLeftRight class="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              Geser horizontal untuk meninjau tata letak dokumen penuh
            </span>
            <span class="hidden sm:inline text-[10px] theme-text-muted">A4 (210 × 297 mm)</span>
          </div>

          <!-- Kanvas Pembungkus Kertas Dokumen (Scroll Horizontal jika lebar area sempit) -->
          <div class="p-3 sm:p-6 overflow-x-auto preview-scroll-wrapper bg-slate-100/60 dark:bg-slate-950/40 print:bg-transparent print:overflow-visible print:p-0 print:m-0 print:block print:w-full">
            <div class="w-fit min-w-full flex justify-center print:block print:w-full print:m-0 print:p-0">
              <slot name="preview" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { SlidersHorizontal, Eye, ArrowLeftRight } from "lucide-vue-next";

withDefaults(
  defineProps<{
    configTitle?: string;
    previewTitle?: string;
    paperFormat?: string;
    configTabLabel?: string;
    previewTabLabel?: string;
    configColSpan?: string;
    previewColSpan?: string;
    stacked?: boolean;
    rawConfig?: boolean;
  }>(),
  {
    configTitle: "",
    previewTitle: "Pratinjau Dokumen Resmi",
    paperFormat: "Format A4",
    configTabLabel: "Pengaturan Form",
    previewTabLabel: "Pratinjau Dokumen",
    configColSpan: "xl:col-span-5",
    previewColSpan: "xl:col-span-7",
    stacked: false,
    rawConfig: false,
  }
);

const activeMobileView = ref<"config" | "preview">("config");
</script>

<style scoped>
.preview-scroll-wrapper {
  scrollbar-width: thin;
  scrollbar-color: rgba(16, 185, 129, 0.45) rgba(0, 0, 0, 0.05);
}

.preview-scroll-wrapper::-webkit-scrollbar {
  height: 8px;
}

.preview-scroll-wrapper::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 9999px;
}

:global(.dark) .preview-scroll-wrapper::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.preview-scroll-wrapper::-webkit-scrollbar-thumb {
  background: rgba(16, 185, 129, 0.45);
  border-radius: 9999px;
  transition: background 0.2s;
}

.preview-scroll-wrapper::-webkit-scrollbar-thumb:hover {
  background: rgba(16, 185, 129, 0.75);
}
</style>
