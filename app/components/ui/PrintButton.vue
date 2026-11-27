<template>
  <div class="relative inline-block print:hidden w-full sm:w-auto">
    <!-- Single button if no options -->
    <button
      v-if="!options || options.length === 0"
      @click="printDokument"
      title="Cetak halaman ini"
      class="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-xl text-xs sm:text-sm font-medium h-9 px-3 transition-all duration-150 active:scale-[0.98] shadow-2xs select-none cursor-pointer"
    >
      <Printer class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-slate-500 dark:text-slate-400" />
      <span class="leading-none">Cetak</span>
    </button>

    <!-- Dropdown button if options provided -->
    <div v-else class="relative">
      <button
        @click="isOpen = !isOpen"
        title="Pilih format cetak"
        class="inline-flex items-center justify-center gap-2 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-xl text-xs sm:text-sm font-medium h-9 px-3.5 transition-all duration-150 active:scale-[0.98] shadow-2xs select-none cursor-pointer"
      >
        <Printer class="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />
        <span class="leading-none">Cetak</span>
        <ChevronDown class="w-3.5 h-3.5 opacity-70 shrink-0 transition-transform duration-200" :class="{ 'rotate-180': isOpen }" />
      </button>

      <!-- Click outside overlay -->
      <div v-if="isOpen" class="fixed inset-0 z-40" @click="isOpen = false"></div>

      <!-- Options Dropdown Menu -->
      <div
        v-if="isOpen"
        class="absolute right-0 mt-1.5 w-52 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 z-50 overflow-hidden py-1 transition-all"
      >
        <button
          v-for="opt in options"
          :key="opt.value"
          @click="selectOption(opt)"
          class="w-full text-left px-3 py-2 text-xs font-medium flex flex-col gap-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          :class="[modelValue === opt.value ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold' : '']"
        >
          <span>{{ opt.label }}</span>
          <span v-if="opt.description" class="text-[10px] opacity-60 font-normal">{{ opt.description }}</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Area yang akan dicetak -->
  <div id="print-area" class="hidden print:block">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from "vue";
import { Printer, ChevronDown } from "lucide-vue-next";

export interface PrintOption {
  label: string;
  value: string;
  description?: string;
  documentTitle?: string;
}

const props = defineProps<{
  options?: PrintOption[];
  modelValue?: string;
  documentTitle?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "select", option: PrintOption): void;
  (e: "print"): void;
}>();

const isOpen = ref(false);

const executePrintWithTitle = (customTitle?: string): void => {
  const titleToUse = customTitle || props.documentTitle;
  const originalTitle = document.title;

  if (titleToUse) {
    document.title = titleToUse;
  }

  window.print();

  if (titleToUse) {
    setTimeout(() => {
      document.title = originalTitle;
    }, 500);
  }
};

const printDokument = (): void => {
  isOpen.value = false;
  emit("print");
  executePrintWithTitle();
};

const selectOption = (opt: PrintOption): void => {
  isOpen.value = false;
  emit("update:modelValue", opt.value);
  emit("select", opt);
  nextTick(() => {
    executePrintWithTitle(opt.documentTitle);
  });
};
</script>

<style scoped>
@media print {
  body * {
    visibility: hidden !important;
  }

  #print-area,
  #print-area * {
    visibility: visible !important;
  }

  #print-area {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }

  .print\:hidden {
    display: none !important;
  }

  .print\:block {
    display: block !important;
  }
}
</style>

