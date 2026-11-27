<template>
  <div
    ref="containerRef"
    role="tablist"
    :class="containerClasses"
  >
    <button
      v-for="item in normalizedItems"
      :key="item.key"
      :ref="(el) => setTabRef(el, item.key)"
      type="button"
      role="tab"
      :aria-selected="modelValue === item.key"
      :disabled="item.disabled"
      :title="item.title"
      :class="[getTabClasses(item), item.class]"
      @click="selectTab(item)"
    >
      <slot name="item" :item="item" :active="modelValue === item.key">
        <!-- Icon / Prefix -->
        <slot name="icon" :item="item" :active="modelValue === item.key">
          <component
            :is="item.icon"
            v-if="item.icon"
            :class="iconClasses"
          />
        </slot>

        <!-- Label -->
        <slot name="label" :item="item" :active="modelValue === item.key">
          <span>{{ item.label }}</span>
        </slot>

        <!-- Suffix (Badge / Status Dot) -->
        <slot name="suffix" :item="item" :active="modelValue === item.key">
          <!-- Counter Badge -->
          <span
            v-if="item.badge !== undefined && item.badge !== null && item.badge !== ''"
            :class="[
              badgeBaseClasses,
              item.badgeClass || getDefaultBadgeClasses(item),
            ]"
          >
            {{ item.badge }}
          </span>

          <!-- Status Indicator Dot -->
          <span
            v-if="item.dot"
            :class="[
              'w-2 h-2 rounded-full shrink-0',
              item.dotClass || 'bg-emerald-500',
            ]"
            :title="item.dotTitle"
          />
        </slot>
      </slot>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, type PropType, type Component } from "vue";

export interface BaseTabItem {
  key: string | number;
  label: string;
  icon?: Component | any;
  badge?: string | number;
  badgeClass?: string;
  dot?: boolean;
  dotClass?: string;
  dotTitle?: string;
  title?: string;
  disabled?: boolean;
  class?: string;
}

const props = defineProps({
  modelValue: {
    type: [String, Number] as PropType<string | number>,
    required: true,
  },
  items: {
    type: Array as PropType<BaseTabItem[]>,
    default: () => [],
  },
  tabs: {
    type: Array as PropType<BaseTabItem[]>,
    default: () => [],
  },
  variant: {
    type: String as PropType<"underline" | "pills" | "segmented">,
    default: "pills",
  },
  size: {
    type: String as PropType<"sm" | "md">,
    default: "md",
  },
  fullWidth: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string | number): void;
  (e: "change", item: BaseTabItem): void;
}>();

const normalizedItems = computed<BaseTabItem[]>(() => {
  if (props.tabs && props.tabs.length > 0) return props.tabs;
  return props.items || [];
});

const containerRef = ref<HTMLElement | null>(null);
const tabRefs = ref<Map<string | number, HTMLElement>>(new Map());

const setTabRef = (el: any, key: string | number) => {
  if (el) {
    tabRefs.value.set(key, el as HTMLElement);
  } else {
    tabRefs.value.delete(key);
  }
};

const selectTab = (item: BaseTabItem) => {
  if (item.disabled) return;
  emit("update:modelValue", item.key);
  emit("change", item);
};

// Scroll active tab into view horizontally if outside visible area on small screens
const scrollActiveIntoView = () => {
  nextTick(() => {
    const el = tabRefs.value.get(props.modelValue);
    if (el && containerRef.value) {
      const container = containerRef.value;
      const elLeft = el.offsetLeft;
      const elRight = elLeft + el.offsetWidth;
      const scrollLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;

      if (elLeft < scrollLeft) {
        container.scrollTo({ left: elLeft, behavior: "auto" });
      } else if (elRight > scrollLeft + containerWidth) {
        container.scrollTo({ left: elRight - containerWidth, behavior: "auto" });
      }
    }
  });
};

watch(() => props.modelValue, () => {
  scrollActiveIntoView();
});

// Container classes based on variant
const containerClasses = computed(() => {
  if (props.variant === "pills") {
    return [
      "inline-flex items-center gap-1 p-1 rounded-xl theme-bg-secondary border theme-border shadow-xs overflow-x-auto whitespace-nowrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
      props.fullWidth ? "w-full" : "w-fit max-w-full",
    ];
  }

  if (props.variant === "segmented") {
    return [
      "flex p-1 rounded-xl border theme-border theme-bg-secondary w-full gap-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
    ];
  }

  // Default: underline (with -mb-px alignment so active border directly sits on top of container border line)
  return [
    "flex border-b theme-border gap-1 sm:gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
    props.fullWidth ? "w-full justify-between" : "",
  ];
});

// Tab item classes: no layout shifting, crisp contrast between active vs inactive
const getTabClasses = (item: BaseTabItem) => {
  const isActive = props.modelValue === item.key;
  const isDisabled = item.disabled;

  if (props.variant === "pills") {
    return [
      "rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors",
      props.size === "sm" ? "px-3 py-1.5 text-xs" : "px-3.5 sm:px-4 py-2 text-xs sm:text-sm",
      props.fullWidth ? "flex-1 justify-center" : "",
      isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
      isActive
        ? "bg-emerald-600 text-white shadow-xs"
        : "theme-text-muted hover:theme-text hover:bg-black/5 dark:hover:bg-white/10 bg-transparent",
    ];
  }

  if (props.variant === "segmented") {
    return [
      "flex-1 flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors",
      props.size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs sm:text-sm",
      isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
      isActive
        ? "bg-emerald-600 text-white shadow-xs"
        : "theme-text-muted hover:theme-text hover:bg-black/5 dark:hover:bg-white/10 bg-transparent",
    ];
  }

  // Default: underline
  return [
    "-mb-px border-b-2 px-3.5 sm:px-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 flex items-center gap-2 whitespace-nowrap shrink-0 select-none transition-colors",
    props.size === "sm" ? "pt-2 pb-2.5 text-xs" : "pt-2.5 pb-3 text-xs sm:text-sm",
    props.fullWidth ? "flex-1 justify-center" : "",
    isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
    isActive
      ? "border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-500/10 dark:bg-emerald-500/15 rounded-t-lg"
      : "border-transparent theme-text-muted hover:theme-text hover:bg-slate-200/50 dark:hover:bg-slate-800/40 font-medium rounded-t-lg",
  ];
};

const iconClasses = computed(() => {
  return props.size === "sm" ? "w-3.5 h-3.5 shrink-0" : "w-4 h-4 shrink-0";
});

const badgeBaseClasses = computed(() => {
  return props.size === "sm"
    ? "px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 leading-none"
    : "px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 leading-none";
});

const getDefaultBadgeClasses = (item: BaseTabItem) => {
  const isActive = props.modelValue === item.key;

  if (props.variant === "pills" || props.variant === "segmented") {
    return isActive
      ? "bg-white/20 text-white"
      : "theme-bg-secondary theme-text-muted";
  }

  // Underline
  return isActive
    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
    : "theme-bg-secondary theme-text-muted";
};
</script>
