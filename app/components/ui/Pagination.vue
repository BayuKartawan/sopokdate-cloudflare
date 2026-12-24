<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-1 sm:gap-2 mt-8">
    <!-- Previous Button -->
    <button
      type="button"
      @click="changePage(currentPage - 1)"
      :disabled="currentPage === 1"
      class="p-1.5 sm:p-2 rounded-xl border theme-border theme-bg-surface theme-text transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      aria-label="Previous Page"
    >
      <ChevronLeft class="w-4 h-4 sm:w-5 sm:h-5" />
    </button>

    <!-- Page Numbers -->
    <div class="flex items-center gap-0.5 sm:gap-1">
      <template v-for="page in displayedPages" :key="page">
        <button
          type="button"
          v-if="page !== '...'"
          @click="changePage(page)"
          :class="[
            'min-w-8 h-8 sm:min-w-10 sm:h-10 px-2 sm:px-3 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer',
            currentPage === page
              ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
              : 'theme-border theme-bg-surface theme-text hover:bg-slate-50 dark:hover:bg-slate-800',
          ]"
        >
          {{ page }}
        </button>
        <span v-else class="px-1 sm:px-2 text-xs sm:text-sm theme-text-muted">
          {{ page }}
        </span>
      </template>
    </div>

    <!-- Next Button -->
    <button
      type="button"
      @click="changePage(currentPage + 1)"
      :disabled="currentPage === totalPages"
      class="p-1.5 sm:p-2 rounded-xl border theme-border theme-bg-surface theme-text transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      aria-label="Next Page"
    >
      <ChevronRight class="w-4 h-4 sm:w-5 sm:h-5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "lucide-vue-next";

import { computed, ref, onMounted, onUnmounted } from "vue";

const props = defineProps({
  currentPage: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
});

const emit = defineEmits<{
  (e: "pageChanged", page: number): void;
}>();

const changePage = (page: number | string): void => {
  if (typeof page === "number" && page >= 1 && page <= props.totalPages) {
    emit("pageChanged", page);
  }
};

// Detect mobile to reduce visible page numbers
const isMobile = ref(false);

const updateMobile = () => {
  isMobile.value = window.innerWidth < 640;
};

onMounted(() => {
  updateMobile();
  window.addEventListener("resize", updateMobile);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateMobile);
});

const displayedPages = computed((): (number | string)[] => {
  const total = props.totalPages;
  const current = props.currentPage;
  // On mobile only show current page, on desktop show 1 page on each side
  const delta = isMobile.value ? 0 : 1;
  const range: (number | string)[] = [];

  // Mobile: show at most 5 items (1 ... cur ... last)
  const maxShow = isMobile.value ? 5 : 7;

  if (total <= maxShow) {
    for (let i = 1; i <= total; i++) range.push(i);
    return range;
  }

  range.push(1);

  if (current > delta + 2) {
    range.push("...");
  }

  const start = Math.max(2, current - delta);
  const end = Math.min(total - 1, current + delta);

  for (let i = start; i <= end; i++) {
    range.push(i);
  }

  if (current < total - delta - 1) {
    range.push("...");
  }

  range.push(total);

  return range;
});
</script>

<style scoped>
button:disabled {
  cursor: not-allowed;
}
</style>
