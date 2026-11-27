<!-- app/components/ui/PageHeader.vue -->
<template>
  <div class="mb-6 rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 shadow-xs">
    <!-- Breadcrumb (Clean & Compact) -->
    <nav
      v-if="breadcrumbs && breadcrumbs.length"
      class="flex items-center gap-1.5 text-xs theme-text-muted mb-2.5 font-medium flex-wrap"
    >
      <template v-for="(crumb, i) in breadcrumbs" :key="i">
        <NuxtLink
          v-if="crumb.to"
          :to="crumb.to"
          class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
        >{{ crumb.label }}</NuxtLink>
        <span v-else class="theme-text-heading font-semibold">{{ crumb.label }}</span>
        <span v-if="i < breadcrumbs.length - 1" class="text-slate-400 dark:text-slate-600 select-none">/</span>
      </template>
    </nav>

    <!-- Header Bar: Title Directly + Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
      <h1 class="text-xl sm:text-2xl font-bold tracking-tight theme-text-heading truncate">
        {{ title }}
      </h1>

      <div
        v-if="$slots.actions || $slots.leading"
        class="flex items-center justify-start sm:justify-end gap-2 flex-wrap w-full sm:w-auto *:flex-1 *:sm:flex-none"
      >
        <slot name="leading" />
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Breadcrumb {
  label: string;
  to?: string;
}

defineProps<{
  title: string;
  breadcrumbs?: Breadcrumb[];
}>();
</script>
