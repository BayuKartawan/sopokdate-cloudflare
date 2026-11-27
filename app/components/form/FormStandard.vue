<template>
  <div>
    <!-- Header / Action Bar -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          Pilihan Format {{ jenis_doc }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Pilih salah satu template resmi di bawah untuk membuat dan mencetak dokumen
        </p>
      </div>

      <BaseButton
        text="Cetak Massal Excel"
        variant="secondary"
        size="sm"
        @click="showUploadModal = true"
      >
        <template #icon>
          <FileSpreadsheet class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        </template>
      </BaseButton>
    </div>

    <!-- Templates Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <div
        v-for="template in templates"
        :key="template.type"
        @click="openModal(template)"
        class="group rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 shadow-xs hover:border-emerald-500/40 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
      >
        <!-- Card Top & Preview -->
        <div>
          <div class="relative w-full h-44 mb-3.5 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border theme-border">
            <!-- Preview Button -->
            <button
              type="button"
              @click.stop="openPreview(template)"
              class="absolute top-2.5 right-2.5 z-10 p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 shadow-sm backdrop-blur-xs transition-all hover:scale-105 cursor-pointer"
              title="Lihat Pratinjau Desain Penuh"
            >
              <Eye class="w-4 h-4" />
            </button>

            <!-- Certificate/Cover Image -->
            <img
              :src="template.preview || defaultPreview"
              :alt="template.title"
              class="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              @error="(e: Event) => { const img = e.target as HTMLImageElement | null; if (img) img.src = defaultPreview; }"
            />
          </div>

          <!-- Title & Badges -->
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <h3 class="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
              {{ template.title }}
            </h3>
            <span class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
              Format Resmi
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
            Dilengkapi formulir data otomatis, format penomoran surat madrasah, dan ekspor cetak siap pakai.
          </p>
        </div>

        <!-- Action Button -->
        <BaseButton
          text="Isi Formulir"
          variant="primary"
          size="sm"
          class="w-full justify-center group-hover:shadow-md transition-shadow"
          @click.stop="openModal(template)"
        >
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </BaseButton>
      </div>
    </div>

    <!-- Upload Modal (Teleport to body) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showUploadModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="showUploadModal = false"
        >
          <div
            class="relative w-full max-w-lg rounded-2xl border theme-border theme-bg-surface p-6 shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Close Button -->
            <button
              type="button"
              @click="showUploadModal = false"
              class="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Tutup"
            >
              <X class="w-5 h-5" />
            </button>

            <!-- Modal Header -->
            <div class="text-center mb-6">
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mx-auto flex items-center justify-center mb-3">
                <UploadCloud class="w-6 h-6" />
              </div>
              <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Cetak {{ jenis_doc }} Massal
              </h2>
              <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Generate banyak dokumen {{ jenis_doc.toLowerCase() }} sekaligus menggunakan file Excel
              </p>
            </div>

            <div class="space-y-5">
              <!-- Template Select -->
              <div>
                <label class="block mb-1.5 font-medium text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  Pilih Template {{ jenis_doc }}:
                </label>
                <SearchableSelect
                  v-model="selectedTemplateTypeForExcel"
                  :options="templateExcelOptions"
                  placeholder="-- Pilih Template --"
                  search-placeholder="Cari template..."
                />
              </div>

              <!-- Download Sample Button -->
              <div class="flex justify-center">
                <BaseButton
                  text="Unduh Format Template Excel"
                  variant="soft"
                  size="sm"
                  :disabled="!selectedTemplateForExcel"
                  @click="downloadExcelTemplate"
                >
                  <template #icon>
                    <Download class="w-4 h-4" />
                  </template>
                </BaseButton>
              </div>

              <!-- Drop Zone -->
              <div
                class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors border-slate-300 dark:border-slate-700 hover:border-emerald-500/60 bg-slate-50/70 dark:bg-slate-900/40"
                @dragover.prevent
                @drop.prevent="handleDrop($event)"
                @click="fileInput?.click()"
              >
                <div class="flex flex-col items-center gap-2">
                  <div class="w-10 h-10 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                    <FileSpreadsheet class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p class="font-medium text-xs sm:text-sm text-slate-800 dark:text-slate-200 mb-0.5">
                      Drag & Drop file Excel di sini
                    </p>
                    <p class="text-xs text-slate-400 dark:text-slate-500">
                      atau klik untuk memilih file dari komputer (.xlsx, .csv)
                    </p>
                  </div>
                </div>
              </div>

              <input
                ref="fileInput"
                type="file"
                accept=".xlsx,.csv"
                @change="handleFileUpload($event)"
                class="hidden"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal Form (Teleport to body) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="closeModal"
        >
          <div
            class="relative w-full max-w-lg rounded-2xl border theme-border theme-bg-surface shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Modal Header -->
            <div class="p-5 sm:p-6 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 relative">
              <button
                type="button"
                @click="closeModal"
                class="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <X class="w-5 h-5" />
              </button>

              <div class="pr-8">
                <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Isi Data {{ selectedTemplate?.title || jenis_doc }}
                </h3>
                <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Lengkapi data formulir di bawah ini untuk mencetak dokumen resmi
                </p>
              </div>
            </div>

            <!-- Form Content -->
            <form @submit.prevent="submitForm" class="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div v-for="input in selectedTemplate?.inputs" :key="input.name" class="space-y-1.5">
                  <label :for="input.name" class="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {{ input.label }}
                  </label>

                  <!-- SearchableSelect for select input -->
                  <template v-if="input.type === 'select'">
                    <SearchableSelect
                      v-model="formData[input.name]"
                      :options="input.options || []"
                      :placeholder="`-- Pilih ${input.label.toLowerCase()} --`"
                      :search-placeholder="`Cari ${input.label.toLowerCase()}...`"
                    />
                  </template>

                  <!-- No Surat formatting input -->
                  <template v-else-if="input.type === 'no-surat'">
                    <div class="relative flex items-center w-full">
                      <input
                        v-model="formData[input.name]"
                        type="text"
                        :id="input.name"
                        placeholder="001"
                        maxlength="3"
                        class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 pr-44 text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        @input="handleNoSuratInput(input.name, $event)"
                        required
                      />
                      <span class="absolute right-2.5 text-xs pointer-events-none font-mono text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border theme-border">
                        /MI-B/087/{{ currentRomanMonth }}/{{ currentYear }}
                      </span>
                    </div>
                  </template>

                  <!-- Text / Date / Number input -->
                  <template v-else>
                    <input
                      v-model="formData[input.name]"
                      :type="input.type"
                      :id="input.name"
                      :placeholder="`Masukkan ${input.label.toLowerCase()}`"
                      class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      required
                    />
                  </template>
                </div>
              </div>

              <!-- Modal Footer -->
              <div class="p-4 sm:p-5 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-end gap-3">
                <BaseButton text="Batal" variant="secondary" size="md" @click="closeModal" />
                <BaseButton type="submit" :text="`Cetak ${jenis_doc}`" variant="primary" size="md">
                  <template #icon>
                    <Printer class="w-4 h-4" />
                  </template>
                </BaseButton>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import {
  Printer,
  Eye,
  Plus,
  X,
  FileSpreadsheet,
  UploadCloud,
  Download,
} from "lucide-vue-next";
import * as XLSX from "xlsx";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import defaultPreview from "~/assets/PreviewError.webp";
import { formatTanggalIndo } from "~/utils/date";

interface SelectOption {
  value: string;
  label: string;
}

interface TemplateInput {
  name: string;
  label: string;
  type: string;
  options?: SelectOption[];
}

interface Template {
  type: string;
  title: string;
  preview?: string;
  inputs: TemplateInput[];
}

const props = defineProps<{
  templates: Template[];
  jenis_doc: string;
}>();

const emit = defineEmits<{
  formDataChanged: [payload: { formData: Record<string, string>; templateType: string | undefined }];
}>();

const router = useRouter();

const monthToRoman = (month: number): string => {
  const romanNumerals = [
    "I", "II", "III", "IV", "V", "VI",
    "VII", "VIII", "IX", "X", "XI", "XII",
  ];
  return romanNumerals[month - 1] || "I";
};

const now = new Date();
const currentRomanMonth = monthToRoman(now.getMonth() + 1);
const currentYear = now.getFullYear();

const formatNoSurat = (number: string | number): string => {
  if (!number || String(number).trim() === "") return "";
  const paddedNumber = String(number).padStart(3, "0");
  return `${paddedNumber}/MI-B/087/${currentRomanMonth}/${currentYear}`;
};

const handleNoSuratInput = (key: string, event: Event): void => {
  const target = event.target as HTMLInputElement;
  let value = target.value.replace(/[^0-9]/g, "");
  if (value.length > 3) {
    value = value.substring(0, 3);
  }
  formData.value[key] = value;
};

const showUploadModal = ref<boolean>(false);
const showModal = ref<boolean>(false);
const selectedTemplate = ref<Template | null>(null);
const selectedTemplateTypeForExcel = ref<string>("");
const fileInput = ref<HTMLInputElement | null>(null);
const formData = ref<Record<string, string>>({});

const templateExcelOptions = computed(() =>
  props.templates.map((t) => ({
    value: t.type,
    label: t.title,
  }))
);

const selectedTemplateForExcel = computed(() =>
  props.templates.find((t) => t.type === selectedTemplateTypeForExcel.value) || null
);

watch(
  formData,
  (newVal) => {
    emit("formDataChanged", {
      formData: newVal,
      templateType: selectedTemplate.value?.type,
    });
  },
  { deep: true },
);

const openModal = (template: Template): void => {
  selectedTemplate.value = template;
  formData.value = {};
  template.inputs.forEach((input) => {
    formData.value[input.name] = "";
  });
  showModal.value = true;
};

const closeModal = (): void => {
  showModal.value = false;
};

const openPreview = (template: Template): void => {
  const imageSrc =
    template.preview && template.preview.trim() !== ""
      ? template.preview
      : defaultPreview;

  const newWin = window.open("", "_blank");
  if (newWin) {
    const escapedSrc = String(imageSrc).replace(/"/g, "%22");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Preview ${props.jenis_doc}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{height:100%;margin:0;background:${"#0f1720"};display:flex;align-items:center;justify-content:center;}img{max-width:100%;max-height:100vh;object-fit:contain;}</style></head><body><img src="${escapedSrc}" alt="Preview" onerror="this.src='${defaultPreview}'"></body></html>`;
    newWin.document.write(html);
    newWin.document.close();
  } else {
    window.open(imageSrc, "_blank");
  }
};

const submitForm = (): void => {
  if (!selectedTemplate.value) return;
  const data: Record<string, string> = { ...formData.value };
  if (data.date) {
    data.date = formatTanggalIndo(data.date);
  }

  // Format no-surat inputs
  selectedTemplate.value.inputs.forEach((input) => {
    if (input.type === "no-surat" && data[input.name]) {
      data[input.name] = formatNoSurat(data[input.name]);
    }
  });

  router.push({
    path: "/dokumen/cetak",
    query: {
      type: selectedTemplate.value.type,
      ...data,
    },
  });
};

const handleDrop = (event: DragEvent): void => {
  const file = event.dataTransfer?.files[0];
  if (!file) return;
  if (!selectedTemplateForExcel.value) {
    alert("Pilih template terlebih dahulu.");
    return;
  }
  processExcel(file, selectedTemplateForExcel.value);
};

const handleFileUpload = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  if (!selectedTemplateForExcel.value) {
    alert("Pilih template terlebih dahulu.");
    return;
  }

  processExcel(file, selectedTemplateForExcel.value);
  if (fileInput.value) fileInput.value.value = "";
};

const downloadExcelTemplate = (): void => {
  if (!selectedTemplateForExcel.value) return;

  const template = selectedTemplateForExcel.value;

  const generateSampleData = (input: TemplateInput): string | number => {
    switch (input.type) {
      case "no-surat":
        return "5";
      case "text":
        if (input.name.includes("nama")) return "Ahmad Santoso";
        if (input.name.includes("kelas")) return "VI-A";
        if (input.name.includes("wali")) return "Budi Hartono, S.Pd";
        if (input.name.includes("nomor")) return "001/SK/2026";
        if (input.name.includes("verifikasi")) return "https://madrasah.id/verify";
        return "Contoh Data";
      case "number":
        if (input.name.includes("juara")) return 1;
        if (input.name.includes("duration")) return 8;
        return 1;
      case "date":
        return "2026-06-20";
      default:
        return "Contoh Data";
    }
  };

  const sampleRow: Record<string, string | number> = {};
  template.inputs.forEach((input) => {
    sampleRow[input.name] = generateSampleData(input);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet([sampleRow]);

  const colWidths = template.inputs.map((input) => ({
    wch: Math.max(input.label.length, 18),
  }));
  ws["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, `Data ${props.jenis_doc}`);

  const fileName = `template_${template.type}_${new Date().toISOString().split("T")[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

const processExcel = (file: File, template: Template): void => {
  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>) => {
    const data = new Uint8Array(e.target!.result as ArrayBuffer);
    const workbook = XLSX.read(data, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { raw: false });

    const formattedRows = rows.map((row) => {
      const formattedRow: Record<string, string | number> = {};

      template.inputs.forEach((input) => {
        const value = row[input.name];

        if (value === undefined || value === null || value === "") {
          formattedRow[input.name] = "";
          return;
        }

        switch (input.type) {
          case "number": {
            const numValue = Number(value);
            formattedRow[input.name] = isNaN(numValue) ? 0 : numValue;
            break;
          }
          case "date":
            formattedRow[input.name] = formatTanggalIndo(String(value));
            break;
          case "no-surat": {
            const valStr = String(value).trim();
            if (valStr.includes("/")) {
              formattedRow[input.name] = valStr;
            } else {
              const numStr = valStr.replace(/[^0-9]/g, "");
              formattedRow[input.name] = formatNoSurat(numStr);
            }
            break;
          }
          case "text":
          default:
            formattedRow[input.name] = String(value).trim();
            break;
        }
      });

      return formattedRow;
    });

    sessionStorage.setItem("bulkDoc", JSON.stringify(formattedRows));

    router.push({
      path: "/dokumen/massal",
      query: { type: template.type },
    });
  };
  reader.readAsArrayBuffer(file);
};
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
