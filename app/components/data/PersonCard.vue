<template>
  <li
    class="cursor-pointer rounded-xl border theme-border theme-bg-surface p-4 transition-all duration-200 shadow-xs hover:shadow-md hover:border-emerald-500/40 list-none">
    <div class="flex items-center gap-3">
      <!-- Icon -->
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0"
        @click="$emit('click', item)">
        <UserCircle class="w-5 h-5" />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0" @click="$emit('click', item)">
        <h3 class="font-medium text-sm sm:text-base truncate theme-text-heading">
          {{ toTitleCase(title) }}
        </h3>
        <p class="text-xs sm:text-sm truncate theme-text-secondary mt-0.5">
          {{ subtitle }}
        </p>
      </div>

      <ChevronRight class="w-4 h-4 theme-text-muted shrink-0" @click="$emit('click', item)" />
    </div>
  </li>
</template>

<script setup lang="ts">
import { UserCircle, ChevronRight } from "lucide-vue-next";

interface PersonItem {
  [key: string]: unknown;
}

const props = defineProps<{
  item: PersonItem;
  // Teks utama (nama). Jika tidak diberikan, fallback ke item.title atau item.nama
  title?: string;
  // Teks sekunder (tugas, NISN, kelas, dll)
  subtitle?: string;
}>();

defineEmits<{
  click: [item: PersonItem];
}>();

const toTitleCase = (str?: string): string => {
  if (!str) return "";
  return str.toLowerCase().replace(/\b\w/g, (char: string) => char.toUpperCase());
};
</script>
