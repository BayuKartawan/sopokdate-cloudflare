<template>
  <div class="rounded-xl border overflow-hidden theme-bg theme-border shadow-xs">
    <!-- Optional Header / Toolbar Slot -->
    <slot name="top" />

    <div class="overflow-x-auto">
      <table class="w-full" :class="compact ? 'text-xs' : 'text-sm'">
        <!-- THEAD -->
        <thead>
          <tr class="border-b theme-border theme-bg-secondary">
            <th
              v-for="col in columns"
              :key="col.key"
              :class="[
                compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm',
                'font-semibold theme-text-secondary select-none',
                col.align === 'center'
                  ? 'text-center'
                  : col.align === 'right'
                  ? 'text-right'
                  : 'text-left',
                col.width || '',
                col.nowrap ? 'whitespace-nowrap' : '',
                col.headerClass || '',
              ]"
            >
              <slot :name="`header-${col.key}`" :column="col">
                {{ col.label }}
              </slot>
            </th>
          </tr>
        </thead>

        <!-- TBODY -->
        <tbody>
          <!-- Loading State (Skeleton) -->
          <template v-if="loading">
            <slot name="loading">
              <tr
                v-for="i in loadingRows"
                :key="`skeleton-${i}`"
                class="border-b theme-border animate-pulse"
              >
                <td
                  v-for="col in columns"
                  :key="`skeleton-cell-${col.key}`"
                  :class="[
                    compact ? 'px-3 py-2.5' : 'px-4 py-3',
                    col.align === 'center' ? 'text-center' : '',
                  ]"
                >
                  <div
                    class="h-4 rounded bg-zinc-200 dark:bg-zinc-800"
                    :class="[
                      col.align === 'center'
                        ? 'mx-auto w-8'
                        : col.align === 'right'
                        ? 'ml-auto w-16'
                        : 'w-3/4',
                    ]"
                  ></div>
                </td>
              </tr>
            </slot>
          </template>

          <!-- Empty State -->
          <template v-else-if="!items || items.length === 0">
            <tr>
              <td :colspan="columns.length" class="py-12 px-4 text-center">
                <slot name="empty">
                  <div class="flex flex-col items-center justify-center gap-1.5">
                    <Inbox class="w-10 h-10 theme-text-faint mb-1" stroke-width="1.5" />
                    <p class="theme-text-muted text-sm font-medium">{{ emptyText }}</p>
                    <p v-if="emptySubtext" class="text-xs theme-text-muted opacity-80">
                      {{ emptySubtext }}
                    </p>
                  </div>
                </slot>
              </td>
            </tr>
          </template>

          <!-- Data Rows -->
          <template v-else>
            <tr
              v-for="(item, index) in items"
              :key="getRowKey(item, index)"
              :class="[
                'border-b theme-border transition-colors',
                hoverable ? 'hover:theme-bg-secondary' : '',
                striped && index % 2 === 1 ? 'theme-bg-secondary/40' : '',
              ]"
            >
              <td
                v-for="col in columns"
                :key="col.key"
                :class="[
                  compact ? 'px-3 py-2.5' : 'px-4 py-3',
                  'theme-text',
                  col.align === 'center'
                    ? 'text-center'
                    : col.align === 'right'
                    ? 'text-right'
                    : 'text-left',
                  col.nowrap ? 'whitespace-nowrap' : '',
                  col.cellClass || '',
                ]"
              >
                <!-- Dynamic column slot: #cell-[key] -->
                <slot
                  :name="`cell-${col.key}`"
                  :item="item"
                  :index="index"
                  :value="item[col.key]"
                  :column="col"
                >
                  {{ item[col.key] !== undefined && item[col.key] !== null && item[col.key] !== '' ? item[col.key] : '-' }}
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Optional Footer Slot -->
    <slot name="footer" />
  </div>
</template>

<script setup lang="ts">
import { Inbox } from "lucide-vue-next";

export interface TableColumn {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  width?: string;
  nowrap?: boolean;
  cellClass?: string;
  headerClass?: string;
}

const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    items: any[];
    loading?: boolean;
    loadingRows?: number;
    emptyText?: string;
    emptySubtext?: string;
    rowKey?: string | ((item: any, index: number) => string | number);
    hoverable?: boolean;
    striped?: boolean;
    compact?: boolean;
  }>(),
  {
    loading: false,
    loadingRows: 5,
    emptyText: "Tidak ada data tersedia",
    emptySubtext: "",
    hoverable: true,
    striped: false,
    compact: false,
  }
);

const getRowKey = (item: any, index: number) => {
  if (typeof props.rowKey === "function") {
    return props.rowKey(item, index);
  }
  if (typeof props.rowKey === "string" && item && item[props.rowKey] !== undefined) {
    return item[props.rowKey];
  }
  return item?.id ?? item?._id ?? index;
};
</script>
