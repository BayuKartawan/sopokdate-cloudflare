<template>
  <div class="relative searchable-select" ref="dropdownRef">
    <!-- Trigger Button -->
    <button
      ref="triggerRef"
      type="button"
      @click="toggleDropdown"
      :class="[
        'w-full text-left rounded-xl border transition-all duration-150 flex items-center justify-between gap-1.5 shadow-2xs select-none',
        size === 'sm'
          ? 'pl-2.5 pr-2 py-1.5 text-xs'
          : 'pl-3.5 pr-3 py-2 text-xs sm:text-sm',
        triggerClass
          ? triggerClass
          : [
              isOpen
                ? 'ring-2 ring-emerald-500/20 border-emerald-500'
                : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600',
              disabled
                ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                : 'cursor-pointer bg-white dark:bg-slate-900',
            ],
      ]"
      :disabled="disabled"
    >
      <span
        class="truncate"
        :class="[
          triggerClass
            ? ''
            : selectedLabel
              ? 'font-medium text-slate-800 dark:text-slate-100'
              : 'text-slate-400 dark:text-slate-500',
        ]"
      >
        {{ selectedLabel || placeholder }}
      </span>
      <ChevronDown
        class="w-3.5 h-3.5 shrink-0 transition-transform duration-150"
        :class="[
          isOpen ? 'rotate-180' : '',
          triggerClass
            ? 'currentColor'
            : isOpen
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-400 dark:text-slate-500',
        ]"
        stroke-width="2.5"
      />
    </button>

    <!-- Dropdown Menu using Teleport -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="menuRef"
        :style="menuStyle"
        class="fixed z-9999 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/10 dark:shadow-black/60 overflow-hidden transition-opacity duration-150"
      >
        <!-- Search Input -->
        <div class="p-2 border-b border-slate-100 dark:border-slate-800">
          <div class="relative">
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              :placeholder="searchPlaceholder"
              class="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs outline-none bg-slate-50 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
              @click.stop
            />
            <Search
              class="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500"
              stroke-width="2.5"
            />
          </div>
        </div>

        <!-- Options List -->
        <div class="max-h-60 overflow-y-auto custom-scrollbar p-1 space-y-0.5">
          <div
            v-for="(option, idx) in filteredOptions"
            :key="idx"
            @click="selectOption(option)"
            class="px-2.5 py-2 text-xs rounded-lg cursor-pointer transition-colors flex items-center justify-between gap-2"
            :class="[
              isSelected(option)
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800',
            ]"
          >
            <span
              class="flex-1 min-w-0 wrap-break-word whitespace-normal leading-relaxed"
              >{{ getOptionLabel(option) }}</span
            >
            <Check
              v-if="isSelected(option)"
              class="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              stroke-width="2.5"
            />
          </div>
          <div
            v-if="filteredOptions.length === 0"
            class="px-3 py-4 text-center text-xs italic text-slate-400 dark:text-slate-500"
          >
            Tidak ada data ditemukan
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import type { PropType, CSSProperties } from "vue";
import { ChevronDown, Search, Check } from "lucide-vue-next";

interface SelectOption {
  [key: string]: unknown;
  label?: string;
  value?: string | number;
}

const props = defineProps({
  modelValue: [String, Number, Object] as PropType<
    string | number | Record<string, unknown> | null
  >,
  options: {
    type: Array as PropType<(string | SelectOption)[]>,
    default: () => [],
  },
  placeholder: {
    type: String,
    default: "Pilih data...",
  },
  searchPlaceholder: {
    type: String,
    default: "Cari...",
  },
  optionLabel: String,
  optionValue: String,
  disabled: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<"sm" | "md">,
    default: "md",
  },
  triggerClass: {
    type: String,
    default: "",
  },
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number): void;
  (e: "change", option: string | SelectOption): void;
}>();

const isOpen = ref<boolean>(false);
const searchQuery = ref<string>("");
const dropdownRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);
const menuRef = ref<HTMLDivElement | null>(null);

const menuStyle = ref<CSSProperties>({
  top: "0px",
  left: "0px",
  width: "0px",
});

const updatePosition = (): void => {
  if (!triggerRef.value || !isOpen.value) return;
  const rect = triggerRef.value.getBoundingClientRect();

  // Hitung posisi (fixed relative to viewport)
  let top = rect.bottom + 4;

  const maxMenuWidth =
    typeof window !== "undefined" ? Math.max(170, window.innerWidth - 16) : 320;
  const menuWidth = Math.min(Math.max(rect.width, 170), maxMenuWidth);
  let left = rect.left;
  if (
    typeof window !== "undefined" &&
    left + menuWidth > window.innerWidth - 8
  ) {
    left = Math.max(8, window.innerWidth - menuWidth - 8);
  }

  // Pastikan tidak keluar layar bawah
  const menuHeight = 280; // Estimasi max height
  if (
    typeof window !== "undefined" &&
    rect.bottom + menuHeight > window.innerHeight
  ) {
    top = Math.max(8, rect.top - menuHeight - 5);
  }

  menuStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
    width: `${menuWidth}px`,
  };
};

const toggleDropdown = (): void => {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    searchQuery.value = "";
    updatePosition();
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
};

const getOptionLabel = (option: string | SelectOption): string => {
  if (typeof option === "string") return option;
  return props.optionLabel
    ? (option[props.optionLabel] as string)
    : (option.label as string);
};

const getOptionValue = (option: string | SelectOption): string | number => {
  if (typeof option === "string") return option;
  return props.optionValue
    ? (option[props.optionValue] as string | number)
    : (option.value as string | number);
};

const filteredOptions = computed((): (string | SelectOption)[] => {
  if (!searchQuery.value) return props.options;
  const query = searchQuery.value.toLowerCase();
  return props.options.filter((opt) =>
    getOptionLabel(opt).toLowerCase().includes(query),
  );
});

const selectedLabel = computed(
  (): string | number | Record<string, unknown> | null => {
    const selected = props.options.find(
      (opt) => getOptionValue(opt) === props.modelValue,
    );
    return selected ? getOptionLabel(selected) : (props.modelValue ?? null);
  },
);

const isSelected = (option: string | SelectOption): boolean =>
  getOptionValue(option) === props.modelValue;

const selectOption = (option: string | SelectOption): void => {
  const value = getOptionValue(option);
  emit("update:modelValue", value);
  emit("change", option);
  isOpen.value = false;
};

const handleClickOutside = (event: MouseEvent): void => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    // Juga cek apakah klik di dalam menu yang di-teleport
    if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
      isOpen.value = false;
    }
  }
};

const handleScroll = (): void => {
  if (isOpen.value) {
    updatePosition();
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  window.addEventListener("scroll", handleScroll, true);
  window.addEventListener("resize", updatePosition);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  window.removeEventListener("scroll", handleScroll, true);
  window.removeEventListener("resize", updatePosition);
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.2);
  border-radius: 10px;
}

.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.4);
}
</style>
