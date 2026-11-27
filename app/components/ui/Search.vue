<template>
  <div class="relative w-full">
    <label for="search-input" class="sr-only">Search</label>
    <div class="relative flex items-center w-full">
      <!-- Search Icon (Left) -->
      <Search
        v-if="!hideIcon"
        class="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none shrink-0"
        stroke-width="2"
      />

      <!-- Input Field -->
      <input
        id="search-input"
        ref="searchInput"
        type="text"
        :value="currentValue"
        @input="onInput"
        :placeholder="placeholder || 'Cari...'"
        :disabled="disabled"
        :class="[
          'w-full border transition-all duration-150 shadow-2xs outline-none select-none',
          'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500',
          'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600',
          'focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20',
          roundedClass,
          sizeClass,
          disabled ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800' : '',
        ]"
      />

      <!-- Clear Button (Right) -->
      <button
        v-if="currentValue && !disabled"
        type="button"
        @click="clearSearch"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 rounded-full text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 active:bg-red-500/20 transition-colors"
        title="Hapus pencarian"
      >
        <span class="sr-only">Clear search</span>
        <X class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { Search, X } from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    hideIcon?: boolean;
    rounded?: string;
    size?: "sm" | "md";
    disabled?: boolean;
  }>(),
  {
    modelValue: undefined,
    placeholder: "Cari...",
    hideIcon: false,
    rounded: "rounded-xl",
    size: "md",
    disabled: false,
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "searchUpdated", query: string): void;
}>();

const internalQuery = ref<string>("");
const searchInput = ref<HTMLInputElement | null>(null);

const roundedClass = computed(() => props.rounded || "rounded-xl");

const sizeClass = computed(() => {
  if (props.size === "sm") {
    return props.hideIcon ? "py-1.5 pl-3 pr-7 text-xs" : "py-1.5 pl-8.5 pr-7 text-xs";
  }
  // Default 'md' (matches SearchableSelect and BaseButton md)
  return props.hideIcon ? "py-2 pl-3.5 pr-8 text-xs sm:text-sm" : "py-2 pl-9.5 pr-8 text-xs sm:text-sm";
});

const currentValue = computed(() => {
  return props.modelValue !== undefined ? props.modelValue : internalQuery.value;
});

const onInput = (e: Event): void => {
  const val = (e.target as HTMLInputElement).value;
  internalQuery.value = val;
  emit("update:modelValue", val);
  emit("searchUpdated", val);
};

const clearSearch = (): void => {
  internalQuery.value = "";
  emit("update:modelValue", "");
  emit("searchUpdated", "");
  searchInput.value?.focus();
};

defineExpose({
  focus: () => searchInput.value?.focus(),
  clear: clearSearch,
});
</script>
