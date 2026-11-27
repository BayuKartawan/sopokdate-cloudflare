<template>
  <a
    v-if="href || isApiTo"
    :href="href || (typeof to === 'string' ? to : '')"
    :target="target || '_blank'"
    rel="noopener noreferrer"
    :class="classes"
    :title="title"
  >
    <component :is="loadingIcon" v-if="loading" class="animate-spin shrink-0" :class="iconSize" />
    <span v-else-if="$slots.icon" class="inline-flex items-center justify-center shrink-0 transition-colors" :class="iconSlotClasses">
      <slot name="icon" />
    </span>
    <span v-if="!iconOnly && (text || $slots.default)" class="leading-none select-none">
      <slot>{{ text }}</slot>
    </span>
  </a>

  <NuxtLink
    v-else-if="to"
    :to="to"
    :class="classes"
    :title="title"
  >
    <component :is="loadingIcon" v-if="loading" class="animate-spin shrink-0" :class="iconSize" />
    <span v-else-if="$slots.icon" class="inline-flex items-center justify-center shrink-0 transition-colors" :class="iconSlotClasses">
      <slot name="icon" />
    </span>
    <span v-if="!iconOnly && (text || $slots.default)" class="leading-none select-none">
      <slot>{{ text }}</slot>
    </span>
  </NuxtLink>

  <button
    v-else
    :disabled="disabled || loading"
    :title="title"
    :class="classes"
    v-bind="$attrs"
  >
    <component :is="loadingIcon" v-if="loading" class="animate-spin shrink-0" :class="iconSize" />
    <span v-else-if="$slots.icon" class="inline-flex items-center justify-center shrink-0 transition-colors" :class="iconSlotClasses">
      <slot name="icon" />
    </span>
    <span v-if="!iconOnly && (text || $slots.default)" class="leading-none select-none">
      <slot>{{ text }}</slot>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { PropType } from "vue";
import type { RouteLocationRaw } from "vue-router";
import { Loader2 } from "lucide-vue-next";

export type ButtonVariant =
  | "default"
  | "primary"
  | "solid"
  | "secondary"
  | "soft"
  | "subtle"
  | "success"
  | "danger"
  | "danger-soft"
  | "warning"
  | "warning-soft"
  | "info"
  | "info-soft"
  | "outline"
  | "ghost";

const props = defineProps({
  text: {
    type: String,
    default: "",
  },
  to: {
    type: [String, Object] as PropType<RouteLocationRaw | null>,
    default: null,
  },
  href: {
    type: String,
    default: null,
  },
  target: {
    type: String,
    default: undefined,
  },
  title: {
    type: String,
    default: undefined,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  /**
   * "iconOnly": hanya tampilkan ikon, tanpa teks
   */
  iconOnly: {
    type: Boolean,
    default: false,
  },
  /**
   * "sm" | "md" (default)
   */
  size: {
    type: String as PropType<"sm" | "md">,
    default: "md",
  },
  /**
   * Varian tombol sesuai UX persepsi penglihatan
   */
  variant: {
    type: String as PropType<ButtonVariant>,
    default: "default",
  },
  /**
   * Penegasan warna ikon: "emerald" | "amber" | "red" | "sky" | "slate" | ""
   */
  iconColor: {
    type: String as PropType<"emerald" | "amber" | "red" | "sky" | "slate" | "">,
    default: "",
  },
});

const isApiTo = computed(() => {
  if (typeof props.to === "string") {
    return props.to.startsWith("/api/") || props.to.startsWith("http");
  }
  return false;
});

const loadingIcon = Loader2;

const iconSize = computed(() => (props.size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"));

const variantClasses = computed(() => {
  switch (props.variant) {
    case "primary":
    case "solid":
    case "success":
      return "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-500 shadow-xs";
    case "soft":
      return "bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
    case "danger":
      return "bg-red-600 hover:bg-red-500 active:bg-red-700 text-white border-red-600 shadow-xs";
    case "danger-soft":
      return "bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25";
    case "warning":
      return "bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white border-amber-600 shadow-xs";
    case "warning-soft":
      return "bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30";
    case "info":
      return "bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white border-sky-600 shadow-xs";
    case "info-soft":
      return "bg-sky-500/10 hover:bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30";
    case "outline":
      return "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700";
    case "ghost":
    case "subtle":
      return "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent shadow-none";
    case "default":
    case "secondary":
    default:
      return "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 shadow-2xs";
  }
});

const iconSlotClasses = computed(() => {
  if (props.iconColor === "emerald") return "text-emerald-600 dark:text-emerald-400";
  if (props.iconColor === "amber") return "text-amber-600 dark:text-amber-400";
  if (props.iconColor === "red") return "text-red-600 dark:text-red-400";
  if (props.iconColor === "sky") return "text-sky-600 dark:text-sky-400";
  if (props.iconColor === "slate") return "text-slate-500 dark:text-slate-400";

  // Warna otomatis sesuai varian
  if (
    props.variant === "primary" ||
    props.variant === "danger" ||
    props.variant === "warning" ||
    props.variant === "info" ||
    props.variant === "success"
  ) {
    return "text-white";
  }
  if (props.variant === "soft") return "text-emerald-600 dark:text-emerald-400";
  if (props.variant === "danger-soft") return "text-red-600 dark:text-red-400";
  if (props.variant === "warning-soft") return "text-amber-600 dark:text-amber-400";
  if (props.variant === "info-soft") return "text-sky-600 dark:text-sky-400";

  // Varian default / secondary: aksen slate yang sedikit menajam saat hover
  return "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200";
});

const classes = computed(() => [
  "group inline-flex items-center justify-center font-medium border transition-all duration-150 cursor-pointer select-none",
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:border-emerald-500 active:scale-[0.98]",
  "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
  variantClasses.value,
  props.iconOnly
    ? props.size === "sm"
      ? "w-8 h-8 p-0 rounded-lg"
      : "w-9 h-9 p-0 rounded-xl"
    : props.size === "sm"
      ? "h-8 px-2.5 text-xs rounded-lg gap-1.5"
      : "h-9 px-3.5 text-xs sm:text-sm rounded-xl gap-2",
]);
</script>
