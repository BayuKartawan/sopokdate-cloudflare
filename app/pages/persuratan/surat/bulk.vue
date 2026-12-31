<!-- app/pages/persuratan/surat/bulk.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout pb-28 lg:pb-12">
      <!-- Section Header -->
      <PageHeader
        title="Generator Surat Massal"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Persuratan', to: '/persuratan/surat' },
          { label: 'Generator Surat', to: '/persuratan/surat' },
          { label: 'Surat Massal' },
        ]"
      >
        <template #actions>
          <BaseButton
            text="Kembali"
            variant="secondary"
            size="sm"
            to="/persuratan/surat"
            title="Kembali ke generator surat satuan"
          >
            <template #icon><ArrowLeft class="w-4 h-4" /></template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Stepper Navigasi Interaktif -->
      <div class="mb-6 p-1.5 sm:p-2 rounded-2xl border theme-border theme-bg-surface flex items-center justify-between gap-1 sm:gap-2 shadow-2xs">
        <!-- Step 1: Pilih Jenis Surat -->
        <button
          type="button"
          @click="currentStep > 1 && goToStep(1)"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all',
            currentStep === 1
              ? 'bg-emerald-600 text-white shadow-xs'
              : currentStep > 1
                ? 'theme-text-muted hover:theme-text hover:theme-bg-secondary cursor-pointer'
                : 'opacity-40 cursor-not-allowed theme-text-muted'
          ]"
          title="Langkah 1: Pilih Jenis Surat"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 1 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >1</span>
          <span class="truncate">
            <span class="hidden sm:inline">Pilih </span>Jenis Surat
          </span>
        </button>

        <ChevronRight class="w-4 h-4 theme-text-faint shrink-0" />

        <!-- Step 2: Upload Data Excel -->
        <button
          type="button"
          @click="currentStep > 2 && goToStep(2)"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all',
            currentStep === 2
              ? 'bg-emerald-600 text-white shadow-xs'
              : currentStep > 2
                ? 'theme-text-muted hover:theme-text hover:theme-bg-secondary cursor-pointer'
                : 'opacity-40 cursor-not-allowed theme-text-muted'
          ]"
          title="Langkah 2: Upload Data Excel"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 2 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >2</span>
          <span class="truncate">
            <span class="hidden sm:inline">Upload </span>Data Excel
          </span>
        </button>

        <ChevronRight class="w-4 h-4 theme-text-faint shrink-0" />

        <!-- Step 3: Generate Dokumen -->
        <div
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all',
            currentStep === 3
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'opacity-40 cursor-not-allowed theme-text-muted'
          ]"
          title="Langkah 3: Generate Dokumen"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 3 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >3</span>
          <span class="truncate">
            Generate Dokumen
          </span>
        </div>
      </div>

      <!-- Step 1: Pilih Jenis Surat -->
      <div v-if="currentStep === 1">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2">
            <SuratNavigation
              :suratConfigs="suratData"
              :filteredSuratConfigs="filteredSuratConfigs"
              :selectedSuratType="selectedSurat"
              :searchQuery="searchQuery"
              @select-surat-type="selectSurat"
              @update:searchQuery="searchQuery = $event"
              @clear-search="searchQuery = ''"
            />
          </div>

          <!-- Field Preview Panel -->
          <div class="lg:col-span-1">
            <div class="rounded-2xl shadow-xs border overflow-hidden theme-bg-surface theme-border">
              <div class="p-5 sm:p-6">
                <h3 class="text-base font-bold mb-4 theme-text">Detail Format Surat</h3>

                <div v-if="!selectedSurat" class="text-center py-10">
                  <ClipboardList class="w-12 h-12 mx-auto mb-3 theme-text-faint" />
                  <p class="text-sm font-semibold theme-text">Belum ada surat dipilih</p>
                  <p class="text-xs theme-text-muted mt-1">
                    Silakan klik salah satu jenis surat di panel sebelah kiri untuk melihat kolom yang diperlukan.
                  </p>
                </div>

                <div v-if="selectedSurat" class="space-y-4">
                  <div class="p-3.5 border rounded-xl theme-bg-secondary theme-border">
                    <h4 class="font-bold text-sm theme-text">{{ selectedSurat }}</h4>
                    <p class="text-xs mt-1 theme-text-muted">
                      Memerlukan {{ suratData[selectedSurat]?.placeholder?.length || 0 }} kolom field
                    </p>
                  </div>

                  <div>
                    <h5 class="text-xs font-bold uppercase tracking-wider mb-2.5 theme-text-muted">
                      Field yang Diperlukan:
                    </h5>
                    <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
                      <div
                        v-for="field in (suratData[selectedSurat]?.placeholder || [])"
                        :key="field.key"
                        class="flex items-center justify-between p-2.5 rounded-xl border theme-bg-secondary theme-border text-xs"
                      >
                        <div class="flex-1 min-w-0 pr-2">
                          <div class="font-semibold theme-text truncate">{{ field.label }}</div>
                          <div class="font-mono text-[11px] theme-text-muted truncate">{{ field.key }}</div>
                        </div>
                        <span class="px-2 py-0.5 rounded-md border theme-bg theme-border theme-text-muted font-mono text-[10px] shrink-0">
                          {{ field.type || "text" }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="pt-4 border-t theme-border">
                    <BaseButton
                      text="Lanjut ke Upload Data"
                      variant="primary"
                      size="md"
                      title="Lanjut ke langkah upload data"
                      @click="nextStep"
                      class="w-full"
                    >
                      <template #icon><ChevronRight class="w-4 h-4" /></template>
                    </BaseButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Upload Excel -->
      <div v-if="currentStep === 2">
        <div class="rounded-2xl p-5 sm:p-7 shadow-xs mb-4 theme-bg-surface border theme-border">
          <div class="flex items-center justify-between gap-3 mb-6">
            <div>
              <h3 class="text-lg font-bold theme-text">Upload File Excel Data Siswa / GTK</h3>
              <p class="text-xs theme-text-muted mt-0.5">Surat: <strong class="theme-text">{{ selectedSurat }}</strong></p>
            </div>

            <!-- Template Download -->
            <BaseButton
              text="Download Format Excel"
              variant="soft"
              size="sm"
              title="Download template Excel sesuai kolom surat terpilih"
              @click="downloadTemplate(selectedSurat, suratData)"
            >
              <template #icon><Download class="w-4 h-4" /></template>
            </BaseButton>
          </div>

          <!-- File Upload Drag and Drop -->
          <div class="mb-6">
            <div
              :class="[
                'border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer',
                isDragOver
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'theme-border theme-bg-secondary hover:border-emerald-500/40',
              ]"
              @drop="handleDrop"
              @dragover.prevent="isDragOver = true"
              @dragleave="isDragOver = false"
              @click="!uploadedFile && triggerFileInput()"
            >
              <input
                ref="fileInput"
                type="file"
                accept=".xlsx,.xls"
                @change="handleFileSelect"
                class="hidden"
              />

              <div v-if="!uploadedFile" class="space-y-3 text-center">
                <FolderOpen class="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400 opacity-80" />
                <div>
                  <p class="text-sm font-bold theme-text">
                    Drag &amp; drop file Excel ke sini, atau klik untuk memilih file
                  </p>
                  <p class="text-xs theme-text-muted mt-1">Mendukung format .xlsx dan .xls</p>
                </div>
                <div class="flex justify-center pt-2">
                  <BaseButton text="Pilih File Excel" variant="secondary" size="sm" @click.stop="triggerFileInput">
                    <template #icon><Upload class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                </div>
              </div>

              <div v-else class="flex items-center gap-4 text-left p-2">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <FileText class="w-5 h-5" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="font-bold text-sm theme-text truncate">{{ uploadedFile.name }}</div>
                  <span class="text-xs theme-text-muted">{{ formatFileSize(uploadedFile.size) }}</span>
                </div>
                <BaseButton
                  icon-only
                  size="sm"
                  variant="danger-soft"
                  title="Hapus file ini"
                  @click.stop="removeFile"
                >
                  <template #icon><XCircle class="w-4 h-4 text-red-500" /></template>
                </BaseButton>
              </div>
            </div>
          </div>

          <!-- Excel Preview -->
          <div v-if="excelData.length > 0" class="mt-6">
            <div class="flex items-center justify-between gap-2 mb-3">
              <h4 class="font-bold text-sm theme-text flex items-center gap-2">
                <Eye class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Preview Data ({{ excelData.length }} baris)</span>
              </h4>
            </div>

            <div class="max-h-80 overflow-auto border rounded-xl theme-border theme-bg">
              <table class="w-full border-collapse text-xs">
                <thead>
                  <tr class="theme-bg-secondary border-b theme-border font-semibold theme-text sticky top-0">
                    <th
                      v-for="header in excelHeaders"
                      :key="header"
                      class="px-3 py-2.5 text-left border-r last:border-r-0 theme-border"
                    >
                      <div class="flex items-center gap-1">
                        <span>{{ header }}</span>
                        <span
                          v-if="!isValidField(header, selectedSurat, suratData)"
                          class="inline-flex text-amber-500"
                          title="Field ini tidak ada di template surat"
                        >
                          <AlertTriangle class="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody class="theme-text">
                  <tr
                    v-for="(row, index) in previewData"
                    :key="index"
                    class="border-b last:border-b-0 theme-border hover:theme-bg-secondary/60"
                  >
                    <td
                      v-for="header in excelHeaders"
                      :key="header"
                      class="px-3 py-2 text-left border-r last:border-r-0 theme-border truncate max-w-xs"
                    >
                      {{ row[header] || "-" }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Validation Results -->
            <div
              v-if="validationErrors.length > 0"
              class="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs"
            >
              <h5 class="font-bold mb-1.5 flex items-center gap-1.5">
                <XCircle class="w-4 h-4 text-red-500" />
                Ditemukan Kolom Tidak Sesuai:
              </h5>
              <ul class="ml-5 list-disc space-y-0.5">
                <li v-for="error in validationErrors" :key="error">{{ error }}</li>
              </ul>
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 pt-6 mt-6 border-t theme-border">
            <BaseButton
              text="Kembali"
              variant="secondary"
              size="md"
              title="Kembali ke pilih jenis surat"
              @click="previousStep"
            >
              <template #icon><ChevronLeft class="w-4 h-4" /></template>
            </BaseButton>

            <BaseButton
              text="Lanjut ke Generate"
              variant="primary"
              size="md"
              title="Lanjut ke langkah generate dokumen"
              :disabled="!canProceed"
              @click="nextStep"
            >
              <template #icon><ChevronRight class="w-4 h-4" /></template>
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Step 3: Generate -->
      <div v-if="currentStep === 3">
        <div class="rounded-2xl p-6 sm:p-8 shadow-xs mb-4 theme-bg-surface border theme-border">
          <h3 class="text-lg font-bold mb-4 theme-text">Generate Seluruh Dokumen</h3>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl mb-6 theme-bg-secondary border theme-border text-xs">
            <div>
              <span class="theme-text-muted block">Jenis Surat</span>
              <span class="font-bold theme-text mt-0.5 block">{{ selectedSurat }}</span>
            </div>
            <div>
              <span class="theme-text-muted block">Jumlah Dokumen</span>
              <span class="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">{{ excelData.length }} Berkas</span>
            </div>
            <div>
              <span class="theme-text-muted block">Format Unduhan</span>
              <span class="font-bold theme-text mt-0.5 block">
                {{ excelData.length > 1 ? "Arsip ZIP (.zip)" : "File Word (.docx)" }}
              </span>
            </div>
          </div>

          <!-- Generation Progress -->
          <div v-if="isGenerating" class="my-6 space-y-2">
            <div class="flex justify-between text-xs font-semibold theme-text">
              <span>Memproses berkas surat...</span>
              <span>{{ generationProgress }}%</span>
            </div>
            <div class="w-full h-2.5 rounded-full overflow-hidden theme-bg-secondary border theme-border">
              <div
                class="h-full transition-all duration-300 bg-emerald-500"
                :style="{ width: `${generationProgress}%` }"
              ></div>
            </div>
            <p class="text-xs theme-text-muted">{{ generationStatus }}</p>
          </div>

          <!-- Generation Results -->
          <div v-if="generationComplete" class="text-center my-6">
            <div class="p-6 border rounded-2xl bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 class="w-12 h-12 mx-auto mb-3 text-emerald-600" />
              <h4 class="text-lg font-bold mb-1">
                Berhasil Membuat {{ generatedCount }} Dokumen!
              </h4>
              <p class="text-xs theme-text-muted">
                {{ excelData.length > 1 ? "File ZIP berisi seluruh dokumen telah otomatis diunduh ke komputer Anda." : "File DOCX surat telah otomatis diunduh." }}
              </p>
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 pt-6 border-t theme-border">
            <BaseButton
              text="Kembali"
              variant="secondary"
              size="md"
              title="Kembali ke upload data"
              @click="previousStep"
              :disabled="isGenerating"
            >
              <template #icon><ChevronLeft class="w-4 h-4" /></template>
            </BaseButton>

            <div class="flex items-center gap-2">
              <BaseButton
                v-if="generationComplete"
                text="Buat Surat Lain"
                variant="secondary"
                size="md"
                title="Mulai proses surat massal baru"
                @click="resetProcess"
              />

              <BaseButton
                text="Mulai Generate Dokumen"
                variant="primary"
                size="md"
                title="Mulai generate seluruh dokumen"
                @click="handleStartGeneration"
                :disabled="isGenerating || generationComplete"
                :loading="isGenerating"
              >
                <template #icon>
                  <Rocket class="w-4 h-4" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Download,
  Upload,
  ClipboardList,
  FolderOpen,
  FileText,
  Eye,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Rocket,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from "lucide-vue-next";

import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTableData } from "~/composables/data/useTableData";
import { useBulkDocumentGenerator } from "~/composables/utils/useDocumentGenerator";
import { useExcelProcessor } from "~/composables/data/useExcel";
import { useNotiflix } from "~/composables/ui/useFeedback";

import SuratNavigation from "~/components/document/SuratNavigation.vue";
import BaseButton from "~/components/ui/BaseButton.vue";

const { Notify } = useNotiflix();
const { cardData: suratData, loadData } = useTableData();

const {
  isGenerating,
  generationProgress,
  generationStatus,
  generationComplete,
  generatedCount,
  startGeneration,
  resetGeneration,
} = useBulkDocumentGenerator();

const {
  uploadedFile,
  excelData,
  excelHeaders,
  isDragOver,
  previewData,
  removeFile,
  downloadTemplate,
  getValidationErrors,
  isValidField,
  formatFileSize,
  handleDrop,
  handleFileSelect,
} = useExcelProcessor();

const route = useRoute();
const router = useRouter();

const currentStep = computed(() => {
  const step = parseInt(route.query.step as string);
  return step >= 1 && step <= 3 ? step : 1;
});

const selectedSurat = ref("");
const searchQuery = ref("");

const filteredSuratConfigs = computed(() => {
  if (!searchQuery.value) return suratData.value || {};
  const filtered: Record<string, any> = {};
  Object.keys(suratData.value || {}).forEach((key) => {
    if (key.toLowerCase().includes(searchQuery.value.toLowerCase())) {
      filtered[key] = suratData.value[key];
    }
  });
  return filtered;
});

const validationErrors = computed(() => {
  return getValidationErrors(selectedSurat.value, suratData.value);
});

const canProceed = computed(() => {
  return excelData.value.length > 0 && validationErrors.value.length === 0;
});

const selectSurat = (suratName: string) => {
  selectedSurat.value = suratName;
};

const fileInput = ref<HTMLInputElement | null>(null);
const triggerFileInput = () => {
  fileInput.value?.click();
};

const goToStep = (step: number) => {
  router.push({ query: { ...route.query, step } });
};

const nextStep = () => {
  if (currentStep.value < 3) {
    router.push({ query: { ...route.query, step: currentStep.value + 1 } });
  }
};

const previousStep = () => {
  if (currentStep.value > 1) {
    router.push({ query: { ...route.query, step: currentStep.value - 1 } });
  }
};

const handleStartGeneration = async () => {
  try {
    await startGeneration(selectedSurat.value, suratData.value, excelData.value);
  } catch (error: any) {
    Notify.failure(error.message || "Gagal membuat dokumen massal");
  }
};

const resetProcess = () => {
  selectedSurat.value = "";
  searchQuery.value = "";
  removeFile();
  resetGeneration();
  router.push({ query: { ...route.query, step: 1 } });
};

onMounted(() => {
  loadData("surat", true);
});
</script>
