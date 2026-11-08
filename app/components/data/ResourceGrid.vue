<!-- app/components/data/ResourceGrid.vue -->
<!-- Wrapper backward-compatible yang mengalihkan ke ResourceTable -->
<template>
  <ResourceTable
    :title="title"
    :subtitle="subtitle"
    :table-name="localStorageKey"
    :items="items"
    :empty-message="emptyMessage"
    :initial-visible-count="initialVisibleCount"
    :resource-type="resourceType"
    :breadcrumbs="breadcrumbs"
  >
    <template #empty-state>
      <slot name="empty-state" />
    </template>
    <template #header-actions>
      <slot name="header-actions" />
    </template>
  </ResourceTable>
</template>

<script setup lang="ts">
import { computed } from "vue";
import ResourceTable from "~/components/data/ResourceTable.vue";
import type { ResourceItem, Breadcrumb } from "~/components/data/ResourceTable.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    localStorageKey?: string;
    items?: ResourceItem[] | null;
    emptyMessage?: string;
    initialVisibleCount?: number;
    accentColorClass?: string;
    showSearch?: boolean;
    gridClass?: string;
    breadcrumbs?: Breadcrumb[];
  }>(),
  {
    subtitle: "",
    localStorageKey: "",
    items: null,
    emptyMessage: "Tidak ada data yang ditemukan",
    initialVisibleCount: 15,
    accentColorClass: "bg-emerald-600",
    showSearch: true,
    gridClass: "",
    breadcrumbs: () => [],
  }
);

const resourceType = computed<"aplikasi" | "berkas" | "general">(() => {
  const key = props.localStorageKey.toLowerCase();
  if (key.includes("aplikasi")) return "aplikasi";
  if (key.includes("berkas")) return "berkas";
  return "general";
});
</script>
