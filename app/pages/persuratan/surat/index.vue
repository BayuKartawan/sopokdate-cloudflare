<template>
  <div class="min-h-screen">
    <div class="page-layout pb-28 lg:pb-12">
      <!-- Section Header -->
      <PageHeader
        title="Layanan Persuratan"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Persuratan', to: '/persuratan/surat' },
          { label: 'Generator Surat' },
        ]"
      >
        <template #actions>
          <BaseButton
            text="Generator Massal"
            variant="soft"
            size="sm"
            to="/persuratan/surat/massal"
            title="Buat banyak surat sekaligus dengan upload file Excel"
          >
            <template #icon>
              <Files class="w-4 h-4" />
            </template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Breadcrumb / Tab Components for Admin -->
      <BaseTabs
        v-if="isAdmin && !isLoading"
        v-model="activeTab"
        :items="tabItems"
        class="mb-6"
      />

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20">
        <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
        <p class="theme-text-muted text-sm">Memuat konfigurasi template surat...</p>
      </div>

      <div v-else>
        <!-- Generator View -->
        <div v-if="activeTab === 'generator'" class="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          <!-- Main Form: on mobile order-2, on xl order-1 -->
          <div class="xl:col-span-2 order-2 xl:order-1">
            <div
              class="rounded-2xl shadow-xs border overflow-hidden theme-bg-surface theme-border"
            >
              <div class="p-5 sm:p-7 md:p-8">
                <FormUniversal
                  :suratConfigs="suratConfigs"
                  @generateSurat="handleGenerateSurat"
                  ref="formUniversalRef"
                />
              </div>
            </div>
          </div>

          <!-- Sidebar Navigation: on mobile order-1, on xl order-2 -->
          <div class="xl:col-span-1 order-1 xl:order-2">
            <div class="sticky top-16 space-y-4">
              <!-- Quick Banner Surat Massal -->
              <div
                class="rounded-2xl shadow-2xs border p-4 theme-bg-surface theme-border flex items-center justify-between gap-3"
              >
                <div class="min-w-0">
                  <h4 class="text-xs font-bold theme-text uppercase tracking-wider">Butuh Banyak Surat?</h4>
                  <p class="text-xs theme-text-muted mt-0.5">Generate sekaligus via upload Excel</p>
                </div>
                <BaseButton
                  text="Surat Massal"
                  size="sm"
                  variant="primary"
                  to="/persuratan/surat/massal"
                  title="Buat banyak surat massal dengan Excel"
                >
                  <template #icon><Files class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </div>

              <SuratNavigation
                :surat-configs="suratConfigs"
                :filtered-surat-configs="filteredSuratConfigs"
                :selected-surat-type="selectedSuratType"
                v-model:searchQuery="searchQuery"
                @select-surat-type="selectSuratType"
                @clear-search="clearSearch"
              />
            </div>
          </div>
        </div>

        <!-- Admin Template Manager -->
        <div v-else-if="activeTab === 'crud' && isAdmin">
          <SuratCrudManager @refresh="handleRefresh" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick, watch } from "vue";
import { FileText, Settings, Files, Loader2 } from "lucide-vue-next";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAuth } from "~/composables/auth/useAuth";
import FormUniversal from "~/components/form/FormUniversal.vue";
import SuratNavigation from "~/components/document/SuratNavigation.vue";
import SuratCrudManager from "~/components/document/SuratCrudManager.vue";
import { generateDocx, clearTemplateCache } from "~/utils/generateDocx";
import { useTableData } from "~/composables/data/useTableData";
import BaseButton from "~/components/ui/BaseButton.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";

const { Notify, Loading } = useNotiflix();
const { getUserRole } = useAuth();
const { cardData, isLoading, loadData } = useTableData();

// Reference untuk FormUniversal component
const formUniversalRef = ref(null);
// State untuk tracking surat type yang dipilih
const selectedSuratType = ref("");
// State untuk search functionality
const searchQuery = ref("");
// Active tab state for admin
const activeTab = ref("generator");
const tabItems = [
  { key: "generator", label: "Generator Surat", icon: FileText },
  { key: "crud", label: "Kelola Template (Admin)", icon: Settings },
];

const isAdmin = computed(() => {
  return getUserRole() === "admin";
});

// Flag untuk memastikan Generator Surat selalu reload setelah ada perubahan di tab Admin
const needsGeneratorRefresh = ref(false);

const handleRefresh = async () => {
  clearTemplateCache();
  needsGeneratorRefresh.value = true;
  await loadData("surat", true);
  // Pastikan pilihan surat yang sedang aktif masih ada setelah delete/nonaktif
  if (selectedSuratType.value && !suratConfigs.value[selectedSuratType.value]) {
    selectedSuratType.value = "";
  }
};

watch(activeTab, async (newTab) => {
  if (newTab === "generator" && needsGeneratorRefresh.value) {
    needsGeneratorRefresh.value = false;
    clearTemplateCache();
    await loadData("surat", true);
  }
  if (newTab === "generator" && selectedSuratType.value && suratConfigs.value[selectedSuratType.value]) {
    await nextTick();
    if (
      formUniversalRef.value &&
      typeof (formUniversalRef.value as any).setSelectedJenis === "function"
    ) {
      (formUniversalRef.value as any).setSelectedJenis(selectedSuratType.value);
    }
  }
});

// Computed untuk filtered surat configs berdasarkan search query
const filteredSuratConfigs = computed(() => {
  if (!searchQuery.value) {
    return suratConfigs.value;
  }

  const query = searchQuery.value.toLowerCase();
  const filtered: Record<string, any> = {};

  Object.entries(suratConfigs.value).forEach(([jenis, config]) => {
    if (jenis.toLowerCase().includes(query)) {
      filtered[jenis] = config;
    }
  });

  return filtered;
});

// Computed untuk transform data menjadi format yang diperlukan
const suratConfigs = computed(() => {
  if (Array.isArray(cardData.value)) {
    const configs: Record<string, any> = {};
    cardData.value.forEach((item) => {
      if (item.nama) {
        configs[item.nama] = item;
      }
    });
    return configs;
  }
  return cardData.value || {};
});

// Function untuk select surat type dari navigation
const selectSuratType = async (jenis: string) => {
  selectedSuratType.value = jenis;

  // Trigger selection in FormUniversal component if method exposed
  if (
    formUniversalRef.value &&
    typeof (formUniversalRef.value as any).setSelectedJenis === "function"
  ) {
    (formUniversalRef.value as any).setSelectedJenis(jenis);
  }

  // Only scroll the FormUniversal into view on mobile (below Tailwind's xl breakpoint)
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(max-width: 1279px)").matches
  ) {
    await nextTick();
    try {
      const el = formUniversalRef.value && (formUniversalRef.value as any).$el;
      if (el && typeof el.getBoundingClientRect === "function") {
        const rect = el.getBoundingClientRect();
        const absoluteTop = window.scrollY + rect.top;
        const target = Math.max(0, absoluteTop - 100);
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    } catch {
      // ignore scroll errors
    }
  }
};

// Function untuk clear search
const clearSearch = () => {
  searchQuery.value = "";
};

// Proses pembuatan surat
const handleGenerateSurat = async (jenisSurat: string, formData: any) => {
  try {
    const config = suratConfigs.value[jenisSurat];
    if (!config) {
      throw new Error(
        `Konfigurasi untuk jenis surat '${jenisSurat}' tidak ditemukan.`,
      );
    }

    const { templatePath } = config;
    if (!templatePath) {
      throw new Error(
        `Path template untuk '${jenisSurat}' tidak didefinisikan.`,
      );
    }

    Loading.circle("Sedang memproses surat...");

    const fileName = `${jenisSurat.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}`;

    // Langsung panggil fungsi generateDocx karena semua template dipastikan docx
    await generateDocx(templatePath, formData, fileName);

    Loading.remove();
    Notify.success("Surat berhasil dibuat!");
  } catch (error: any) {
    Loading.remove();
    Notify.failure(`Gagal membuat surat: ${error.message}`);
  }
};

// Inisialisasi - selalu ambil konfigurasi surat terbaru dari server
onMounted(() => {
  loadData("surat", true);
});
</script>
