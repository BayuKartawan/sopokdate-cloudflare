<!-- app/components/siswa/SiswaDetailLayout.vue -->
<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout">
      <!-- Loading State -->
      <div v-if="loading" class="flex flex-col justify-center items-center py-20 gap-3">
        <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
        <span class="theme-text-secondary font-medium text-sm">{{ loadingText }}</span>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error"
        class="text-center p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 max-w-lg mx-auto mt-8 shadow-xs"
      >
        <h3 class="text-base font-bold mb-2 text-rose-600 dark:text-rose-400">Data tidak ditemukan</h3>
        <p class="text-sm theme-text-secondary mb-4">{{ error }}</p>
        <BaseButton
          text="Kembali ke Daftar"
          variant="secondary"
          size="sm"
          title="Kembali ke daftar"
          class="mx-auto"
          @click="$emit('click-back')"
        >
          <template #icon>
            <ArrowLeft class="w-3.5 h-3.5" />
          </template>
        </BaseButton>
      </div>

      <!-- Detail Content -->
      <div v-else-if="data" class="space-y-4">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-1.5 theme-text-muted text-xs">
          <NuxtLink
            :to="breadcrumbLink"
            class="hover:text-emerald-600 dark:hover:text-emerald-400 theme-text-secondary transition-colors"
          >
            {{ breadcrumbTitle }}
          </NuxtLink>
          <span class="theme-text-muted">/</span>
          <span class="theme-text-heading font-medium truncate">{{ toTitleCase(data.nama) }}</span>
        </div>

        <!-- Header Card -->
        <div class="rounded-2xl p-4 sm:p-5 theme-bg-surface border theme-border shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <!-- Avatar + Info -->
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <div
                class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl shrink-0 flex items-center justify-center bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 overflow-hidden border border-emerald-500/20"
              >
                <img
                  v-if="foto && typeof foto === 'string' && foto.startsWith('http')"
                  :src="foto"
                  alt="Foto"
                  class="w-full h-full object-cover"
                />
                <UserCircle v-else class="h-8 w-8 sm:h-9 sm:w-9" />
              </div>
              <div class="min-w-0">
                <h1 class="text-lg sm:text-xl font-bold theme-text-heading leading-tight truncate">
                  {{ toTitleCase(data.nama) }}
                </h1>
                <p v-if="data.nisn || data.nis_lokal || data['nis lokal']" class="text-xs theme-text-muted font-mono mt-0.5 truncate">
                  <span v-if="data.nis_lokal || data['nis lokal']">NIS: {{ data.nis_lokal || data['nis lokal'] }}</span>
                  <span v-if="(data.nis_lokal || data['nis lokal']) && data.nisn"> • </span>
                  <span v-if="data.nisn">NISN: {{ data.nisn }}</span>
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-2 shrink-0 flex-wrap">
              <slot name="actions"></slot>
              <BaseButton
                text="Kembali"
                variant="secondary"
                size="sm"
                title="Kembali ke daftar"
                @click="$emit('click-back')"
              >
                <template #icon>
                  <ArrowLeft class="w-3.5 h-3.5" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>

        <!-- Main Details Section -->
        <div class="grid grid-cols-1 xl:grid-cols-4 gap-4">
          <!-- Left - Biodata (3/4) -->
          <div class="xl:col-span-3">
            <div class="rounded-2xl theme-bg-surface border theme-border shadow-xs overflow-hidden">
              <!-- Card Header -->
              <div class="flex items-center gap-2 px-4 sm:px-5 py-3 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40">
                <Info class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h2 class="text-sm font-semibold theme-text-heading">{{ biodataTitle }}</h2>
              </div>

              <!-- Fields — 2-col grid on md+, stacked on mobile -->
              <div class="p-4 sm:p-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-0 divide-y divide-slate-200/80 dark:divide-slate-800 md:divide-y-0">
                  <div
                    v-for="(item, index) in biodataFields"
                    :key="index"
                    class="py-2.5 md:border-b md:border-slate-200/80 md:dark:border-slate-800"
                  >
                    <dt class="text-[11px] uppercase tracking-wide theme-text-muted font-medium mb-0.5">
                      {{ item.label }}
                    </dt>
                    <dd class="flex items-center gap-2 group">
                      <span
                        class="flex-1 text-sm theme-text-heading hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium break-all select-all cursor-pointer leading-snug"
                        @click="copyToClipboard(item.value, item.label)"
                        title="Klik untuk menyalin"
                      >
                        {{ item.value || '-' }}
                      </span>
                      <button
                        type="button"
                        class="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer shrink-0 hover:bg-slate-200 dark:hover:bg-slate-700"
                        @click="copyToClipboard(item.value, item.label)"
                        title="Salin nilai ini"
                      >
                        Salin
                      </button>
                    </dd>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right - Classmates / Related Sidebar (1/4) -->
          <div class="xl:col-span-1">
            <div class="rounded-2xl theme-bg-surface border theme-border shadow-xs overflow-hidden xl:sticky xl:top-20">
              <!-- Sidebar Header -->
              <div class="flex items-center gap-2 px-4 py-3 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40">
                <Users class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h3 class="text-xs font-semibold theme-text-heading leading-tight">
                  {{ sidebarTitle }}
                  <span v-if="sidebarSubtitle" class="block theme-text-muted font-normal mt-0.5">({{ sidebarSubtitle }})</span>
                </h3>
                <span v-if="relatedItems && relatedItems.length > 0" class="ml-auto text-[10px] theme-text-muted font-mono">
                  {{ relatedItems.length }}
                </span>
              </div>

              <!-- List -->
              <div class="p-2 max-h-72 xl:max-h-105 overflow-y-auto scrollbar-thin">
                <button
                  type="button"
                  v-for="(item, index) in relatedItems"
                  :key="index"
                  @click="$emit('click-related', item)"
                  class="w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all hover:bg-slate-100 dark:hover:bg-slate-800/80 theme-text-secondary hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span class="truncate">{{ item.displayTitle }}</span>
                  <span v-if="item.genderAbbr" class="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded-md font-mono shrink-0">
                    {{ item.genderAbbr }}
                  </span>
                </button>

                <p
                  v-if="!relatedItems || relatedItems.length === 0"
                  class="text-xs text-center py-8 theme-text-muted"
                >
                  {{ emptyRelatedText }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Info, UserCircle, Users, ArrowLeft, Loader2 } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import type { PropType } from "vue";

interface BiodataField {
  label: string;
  value?: any;
}

interface RelatedItem {
  displayTitle: string;
  genderAbbr?: string;
  [key: string]: any;
}

const props = defineProps({
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: "Memuat detail..." },
  error: { type: String as PropType<string | null>, default: null },
  data: { type: Object as PropType<Record<string, any> | null>, default: null },
  foto: { type: String as PropType<string | null>, default: null },
  breadcrumbLink: { type: String, default: "#" },
  breadcrumbTitle: { type: String, default: "Data" },
  biodataTitle: { type: String, default: "Biodata Lengkap" },
  biodataFields: { type: Array as PropType<BiodataField[]>, default: () => [] },
  sidebarTitle: { type: String, default: "Siswa Sekelas" },
  sidebarSubtitle: { type: String, default: "" },
  relatedItems: { type: Array as PropType<RelatedItem[]>, default: () => [] },
  emptyRelatedText: { type: String, default: "Tidak ada data lainnya" },
});

defineEmits<{
  (e: "click-back"): void;
  (e: "click-related", item: RelatedItem): void;
}>();

const { Notify } = useNotiflix();

const toTitleCase = (str?: string | null): string => {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const copyToClipboard = async (text?: any, label?: string): Promise<void> => {
  if (!text || text === "-") return;
  try {
    await navigator.clipboard.writeText(String(text));
    Notify?.success?.(`${label || "Data"} berhasil disalin!`);
  } catch {
    Notify?.failure?.("Gagal menyalin!");
  }
};
</script>

<style scoped>
.scrollbar-thin::-webkit-scrollbar {
  width: 4px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb);
  border-radius: 2px;
}
.scrollbar-thin:hover::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb-hover);
}
</style>
