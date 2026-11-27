<template>
  <div class="rounded-2xl border overflow-hidden theme-bg-surface theme-border shadow-xs">
    <!-- Optional Header / Toolbar Slot -->
    <slot name="top" />

    <div class="overflow-x-auto">
      <table class="w-full" :class="compact ? 'text-xs' : 'text-sm'">
        <!-- THEAD -->
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800/90">
            <th
              v-for="col in columns"
              :key="col.key"
              :class="[
                compact ? 'px-3 py-2.5 text-[11px]' : 'px-4 py-3 text-[11px] sm:text-xs',
                'font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 select-none',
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
                class="border-b theme-border last:border-b-0"
              >
                <td
                  v-for="col in columns"
                  :key="`skeleton-cell-${col.key}`"
                  :class="[
                    compact ? 'px-3 py-2.5' : 'px-4 py-3.5',
                    col.align === 'center' ? 'text-center' : '',
                  ]"
                >
                  <div
                    class="h-4 rounded-md bg-slate-200/80 dark:bg-slate-700/60 animate-pulse"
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
              <td :colspan="columns.length" class="py-14 px-4 text-center">
                <slot name="empty">
                  <div class="flex flex-col items-center justify-center">
                    <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3 shadow-2xs">
                      <Inbox class="w-6 h-6" stroke-width="1.75" />
                    </div>
                    <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ emptyText }}</p>
                    <p v-if="emptySubtext" class="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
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
                'border-b theme-border last:border-b-0 transition-colors duration-150',
                hoverable ? 'hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white' : '',
                striped && index % 2 === 1 ? 'bg-slate-50/70 dark:bg-slate-800/30' : '',
              ]"
            >
              <td
                v-for="col in columns"
                :key="col.key"
                :class="[
                  compact ? 'px-3 py-2.5' : 'px-4 py-3.5',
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
