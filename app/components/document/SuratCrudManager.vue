<!-- app/components/document/SuratCrudManager.vue -->
<template>
  <div class="space-y-6">
    <!-- Header Action and Search -->
    <div class="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4">
      <div class="relative w-full sm:max-w-xs">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search class="w-4 h-4 theme-text-faint" />
        </div>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama template..."
          class="w-full pl-9 pr-8 py-2 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 theme-input"
        />
        <button
          v-if="searchQuery"
          @click="searchQuery = ''"
          class="absolute inset-y-0 right-0 pr-2.5 flex items-center theme-text-muted hover:theme-text cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <BaseButton
        text="Tambah Template"
        variant="primary"
        size="md"
        title="Tambah template surat baru"
        @click="openAddModal"
        class="w-full sm:w-auto"
      >
        <template #icon>
          <Plus class="w-4 h-4" />
        </template>
      </BaseButton>
    </div>

    <!-- Table of templates -->
    <div v-if="isLoading" class="flex flex-col justify-center items-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
      <p class="theme-text-muted text-sm">Memuat daftar template surat...</p>
    </div>

    <div v-else class="overflow-x-auto rounded-2xl border theme-border theme-bg-surface shadow-xs">
      <table class="w-full border-collapse text-left text-sm theme-text-secondary">
        <thead class="theme-bg-secondary theme-text uppercase text-xs font-semibold border-b theme-border">
          <tr>
            <th scope="col" class="px-5 py-3.5">Nama Surat (Type)</th>
            <th scope="col" class="px-5 py-3.5">File Template (.docx)</th>
            <th scope="col" class="px-5 py-3.5">Placeholder</th>
            <th scope="col" class="px-5 py-3.5 text-center">Status</th>
            <th scope="col" class="px-5 py-3.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="theme-text">
          <tr v-if="filteredTemplates.length === 0">
            <td colspan="5" class="px-6 py-12 text-center theme-text-muted">
              <FileText class="w-12 h-12 mx-auto mb-3 theme-text-faint" />
              <p class="text-sm font-semibold theme-text">Tidak ada template surat tersedia</p>
              <p class="text-xs theme-text-muted mt-1">Belum ada template atau tidak cocok dengan pencarian.</p>
            </td>
          </tr>
          <tr
            v-for="tpl in filteredTemplates"
            :key="tpl.surat_type"
            class="border-b last:border-b-0 theme-border hover:theme-bg-secondary/60 transition-colors"
          >
            <td class="px-5 py-4 font-medium theme-text">
              <div>
                <p class="text-sm font-bold theme-text">{{ tpl.surat_type }}</p>
                <p class="text-xs theme-text-muted mt-0.5 line-clamp-1">{{ tpl.description || 'Tidak ada deskripsi' }}</p>
              </div>
            </td>
            <td class="px-5 py-4">
              <div class="flex flex-col gap-1 min-w-0 max-w-xs">
                <div class="flex items-center gap-1.5">
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0"
                    :class="getStorageMeta(tpl.template_path).badgeClass"
                  >
                    <Cloud v-if="getStorageMeta(tpl.template_path).source === 'r2'" class="w-3 h-3" />
                    <Globe v-else-if="getStorageMeta(tpl.template_path).source === 'url'" class="w-3 h-3" />
                    <HardDrive v-else class="w-3 h-3" />
                    {{ getStorageMeta(tpl.template_path).label }}
                  </span>
                </div>
                <span
                  class="font-mono text-xs theme-text-muted truncate"
                  :title="tpl.template_path"
                >
                  {{ getTemplateDisplayName(tpl.template_path) }}
                </span>
              </div>
            </td>
            <td class="px-5 py-4">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                {{ tpl.placeholders?.length || 0 }} Field
              </span>
            </td>
            <td class="px-5 py-4 text-center">
              <button
                @click="toggleActiveStatus(tpl)"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all border cursor-pointer"
                :class="tpl.is_active === 1
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                  : 'theme-bg-secondary theme-text-muted theme-border hover:theme-bg-tertiary'
                "
              >
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  :class="tpl.is_active === 1 ? 'bg-emerald-500' : 'bg-slate-400'"
                ></span>
                {{ tpl.is_active === 1 ? 'Aktif' : 'Nonaktif' }}
              </button>
            </td>
            <td class="px-5 py-4 text-right">
              <div class="inline-flex items-center gap-1.5 justify-end">
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Download file template (.docx)"
                  @click="downloadTemplateFile(tpl.template_path, tpl.surat_type)"
                >
                  <template #icon><Download class="w-4 h-4 theme-text-muted hover:theme-text" /></template>
                </BaseButton>
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Edit template ini"
                  @click="openEditModal(tpl)"
                >
                  <template #icon><Pencil class="w-4 h-4 theme-text-muted hover:theme-text" /></template>
                </BaseButton>
                <BaseButton
                  icon-only
                  size="sm"
                  variant="danger-soft"
                  title="Hapus template ini"
                  @click="confirmDelete(tpl)"
                >
                  <template #icon><Trash2 class="w-4 h-4 text-red-500" /></template>
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Form (Tambah / Edit) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/70 backdrop-blur-xs" @click="closeModal" />

          <!-- Modal Box -->
          <div
            class="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden theme-text"
          >
            <!-- Header -->
            <div class="flex items-center justify-between px-6 py-4 border-b theme-border theme-bg-secondary shrink-0">
              <h3 class="text-lg font-bold flex items-center gap-2 theme-text">
                <div
                  class="w-8 h-8 rounded-lg flex items-center justify-center border"
                  :class="isEditMode ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'"
                >
                  <Plus v-if="!isEditMode" class="w-4 h-4" />
                  <Pencil v-else class="w-4 h-4" />
                </div>
                {{ isEditMode ? 'Edit Template Surat' : 'Tambah Template Surat' }}
              </h3>
              <button
                @click="closeModal"
                class="p-1.5 rounded-lg hover:theme-bg-tertiary theme-text-muted hover:theme-text transition-colors cursor-pointer"
                title="Tutup"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <!-- Body (Scrollable) -->
            <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              <!-- Basic Form Fields -->
              <div class="space-y-4">
                <div class="space-y-1.5">
                  <label class="text-xs font-semibold theme-text flex items-center gap-1">
                    Nama Template Surat (Type)
                    <span class="text-red-500">*</span>
                  </label>
                  <input
                    v-model="form.surat_type"
                    type="text"
                    placeholder="Contoh: Surat Keterangan Siswa Aktif"
                    class="w-full h-10 px-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 theme-input disabled:opacity-60 disabled:cursor-not-allowed"
                    :disabled="isEditMode"
                  />
                  <p class="text-[10px] theme-text-muted">Nama unik untuk mengidentifikasi template surat ini.</p>
                </div>

                <!-- File Template Upload to Cloudflare R2 -->
                <div class="rounded-xl border theme-border bg-slate-50/70 dark:bg-slate-900/40 p-4 space-y-3">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label class="text-xs font-semibold theme-text flex items-center gap-1.5">
                        File Template Word (.docx)
                        <span class="text-red-500">*</span>
                        <span
                          v-if="form.template_path"
                          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                          :class="getStorageMeta(form.template_path).badgeClass"
                        >
                          <Cloud v-if="getStorageMeta(form.template_path).source === 'r2'" class="w-3 h-3" />
                          <Globe v-else-if="getStorageMeta(form.template_path).source === 'url'" class="w-3 h-3" />
                          <HardDrive v-else class="w-3 h-3" />
                          {{ getStorageMeta(form.template_path).label }}
                        </span>
                      </label>
                      <p class="text-[11px] theme-text-muted mt-0.5">
                        Upload file <code class="font-mono">.docx</code> langsung ke Cloudflare R2 agar mudah diubah tanpa buka GitHub.
                      </p>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <input
                        ref="templateFileInput"
                        type="file"
                        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        class="hidden"
                        @change="handleTemplateFileChange"
                      />
                      <BaseButton
                        v-if="form.template_path"
                        text="Download"
                        variant="secondary"
                        size="sm"
                        title="Download file template saat ini untuk diedit di Word"
                        @click="downloadTemplateFile(form.template_path, form.surat_type)"
                      >
                        <template #icon><Download class="w-3.5 h-3.5" /></template>
                      </BaseButton>
                      <BaseButton
                        :text="isUploadingTemplate ? 'Mengunggah...' : (form.template_path ? 'Ganti File (.docx)' : 'Upload ke R2')"
                        variant="soft"
                        size="sm"
                        :disabled="isUploadingTemplate"
                        title="Upload file template Word (.docx) ke Cloudflare R2"
                        @click="triggerTemplateFilePicker"
                      >
                        <template #icon>
                          <Loader2 v-if="isUploadingTemplate" class="w-3.5 h-3.5 animate-spin" />
                          <Upload v-else class="w-3.5 h-3.5" />
                        </template>
                      </BaseButton>
                    </div>
                  </div>

                  <!-- Active file info / dropzone -->
                  <div
                    class="rounded-lg border border-dashed transition-colors p-3 flex items-center justify-between gap-3"
                    :class="isDraggingFile
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'theme-border theme-bg-surface'"
                    @dragover.prevent="isDraggingFile = true"
                    @dragleave.prevent="isDraggingFile = false"
                    @drop.prevent="handleTemplateDrop"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <FileText class="w-4 h-4" />
                      </div>
                      <div class="min-w-0">
                        <p v-if="form.template_path" class="text-xs font-semibold theme-text truncate" :title="form.template_path">
                          {{ getTemplateDisplayName(form.template_path) }}
                        </p>
                        <p v-else class="text-xs font-medium theme-text-muted">
                          Belum ada file template. Tarik &amp; lepas file <span class="font-semibold">.docx</span> ke sini atau klik <span class="font-semibold">Upload ke R2</span>.
                        </p>
                        <p class="text-[10px] theme-text-muted truncate">
                          <span v-if="uploadedFileName && uploadedFileSize">
                            Baru diunggah: {{ uploadedFileName }} ({{ formatBytes(uploadedFileSize) }})
                          </span>
                          <span v-else>Format .docx • Maksimal 10 MB</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Manual path input (tetap tersedia untuk path lokal legacy / URL kustom) -->
                  <div class="space-y-1">
                    <label class="text-[10px] font-semibold theme-text-muted">
                      Path / URL Template (otomatis terisi saat upload ke R2)
                    </label>
                    <input
                      v-model="form.template_path"
                      type="text"
                      placeholder="/api/persuratan/file/download/... atau templates/surat_aktif.docx"
                      class="w-full h-9 px-3 border rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 theme-input"
                    />
                  </div>
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-semibold theme-text">Deskripsi Template</label>
                  <textarea
                    v-model="form.description"
                    rows="2"
                    placeholder="Tulis penjelasan singkat tentang kegunaan template surat ini..."
                    class="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 theme-input resize-none"
                  />
                </div>
              </div>

              <!-- Placeholders Management -->
              <div class="border-t theme-border pt-5">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h4 class="text-sm font-bold theme-text">Editor Placeholder Field</h4>
                    <p class="text-xs theme-text-muted mt-0.5">Atur input field generator yang akan terhubung dengan variabel template Word</p>
                  </div>
                  <BaseButton
                    text="Tambah Field"
                    variant="soft"
                    size="sm"
                    title="Tambah placeholder field baru"
                    @click="addPlaceholderField"
                  >
                    <template #icon><Plus class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                </div>

                <div
                  v-if="form.placeholders.length === 0"
                  class="text-center py-8 rounded-xl border border-dashed theme-border theme-text-muted text-xs"
                >
                  Belum ada placeholder field. Klik tombol 'Tambah Field' di atas.
                </div>

                <div v-else class="space-y-3">
                  <div
                    v-for="(ph, index) in form.placeholders"
                    :key="index"
                    class="p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-secondary flex flex-col md:flex-row items-start md:items-center gap-3 relative group shadow-2xs"
                  >
                    <!-- Drag/Ordering Handle -->
                    <div class="flex flex-row md:flex-col gap-1 items-center justify-center self-stretch shrink-0 pr-2 border-r theme-border md:border-r-0">
                      <button
                        type="button"
                        @click="movePlaceholderUp(index)"
                        :disabled="index === 0"
                        class="p-1 rounded-md hover:theme-bg-tertiary theme-text-muted hover:theme-text disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        title="Geser ke atas"
                      >
                        <ChevronUp class="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        @click="movePlaceholderDown(index)"
                        :disabled="index === form.placeholders.length - 1"
                        class="p-1 rounded-md hover:theme-bg-tertiary theme-text-muted hover:theme-text disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        title="Geser ke bawah"
                      >
                        <ChevronDown class="w-4 h-4" />
                      </button>
                    </div>

                    <!-- Inputs Grid -->
                    <div
                      class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full"
                      :class="ph.type === 'select' ? 'md:grid-cols-5' : 'md:grid-cols-4'"
                    >
                      <div class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Variabel Key <span class="text-red-500">*</span></label>
                        <input
                          v-model="ph.key"
                          type="text"
                          placeholder="e.g. nama_siswa"
                          class="w-full h-8 px-2 border rounded-lg text-xs theme-input focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Label Input <span class="text-red-500">*</span></label>
                        <input
                          v-model="ph.label"
                          type="text"
                          placeholder="e.g. Nama Lengkap Siswa"
                          class="w-full h-8 px-2 border rounded-lg text-xs theme-input focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Tipe Data</label>
                        <SearchableSelect
                          v-model="ph.type"
                          :options="fieldTypes"
                          placeholder="Pilih tipe..."
                          search-placeholder="Cari tipe data..."
                          size="sm"
                          @change="handlePlaceholderTypeChange(ph)"
                        />
                      </div>
                      <div v-if="ph.type === 'select'" class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Opsi Pilihan (Pisah Koma)</label>
                        <input
                          v-model="ph.options"
                          type="text"
                          placeholder="Opsi1, Opsi2"
                          class="w-full h-8 px-2 border rounded-lg text-xs theme-input focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          @input="handleSelectOptionsInput(ph)"
                        />
                      </div>
                      <div v-if="ph.type === 'qrcode'" class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Tag di Word</label>
                        <div
                          class="w-full h-8 px-2 border rounded-lg text-xs font-mono flex items-center bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 truncate"
                          :title="`Gunakan tag {%${ph.key || 'ttd_qr'}} di file template Word (.docx)`"
                        >
                          {%{{ ph.key || 'ttd_qr' }}}
                        </div>
                      </div>
                      <div v-else class="space-y-1">
                        <label class="text-[10px] font-semibold theme-text-muted">Nilai Default</label>
                        <SearchableSelect
                          v-if="hasDefaultValueOptions(ph.type)"
                          v-model="ph.default_value"
                          :options="getDefaultValueSelectOptions(ph)"
                          placeholder="-- Tanpa Default --"
                          search-placeholder="Cari nilai default..."
                          size="sm"
                        />
                        <input
                          v-else-if="ph.type === 'date' || ph.type === 'time' || ph.type === 'number' || ph.type === 'email' || ph.type === 'tel'"
                          v-model="ph.default_value"
                          :type="ph.type"
                          placeholder="Nilai bawaan"
                          class="w-full h-8 px-2 border rounded-lg text-xs theme-input focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <input
                          v-else
                          v-model="ph.default_value"
                          type="text"
                          :placeholder="ph.type === 'no-surat' ? 'e.g. 001' : 'Nilai bawaan'"
                          class="w-full h-8 px-2 border rounded-lg text-xs theme-input focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <!-- Config / Trash Button -->
                    <div class="flex items-center gap-2 self-stretch md:self-auto shrink-0 pt-2 md:pt-0 w-full md:w-auto border-t theme-border md:border-t-0 justify-between md:justify-start">
                      <label class="inline-flex items-center gap-1.5 cursor-pointer text-xs select-none theme-text">
                        <input
                          type="checkbox"
                          v-model="ph.isRequired"
                          class="rounded border theme-border text-emerald-600 focus:ring-0"
                        />
                        <span>Wajib</span>
                      </label>
                      <button
                        type="button"
                        @click="removePlaceholderField(index)"
                        class="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 transition-colors cursor-pointer"
                        title="Hapus Field"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer Buttons -->
            <div class="flex justify-end gap-3 px-6 py-4 border-t theme-border theme-bg-secondary shrink-0">
              <BaseButton
                text="Batal"
                variant="secondary"
                size="sm"
                title="Tutup modal tanpa menyimpan"
                @click="closeModal"
              />
              <BaseButton
                :text="isSaving ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Tambah Template')"
                variant="primary"
                size="md"
                title="Simpan template"
                @click="submitForm"
                :disabled="isSaving || !isFormValid"
              >
                <template #icon>
                  <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
                  <Save v-else class="w-4 h-4" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Search,
  X,
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
  Loader2,
  FileText,
  Upload,
  Download,
  Cloud,
  HardDrive,
  Globe,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import {
  fetchFromSuratApiAll,
  postSuratTemplate,
  putSuratTemplate,
  deleteSuratTemplate,
  uploadPersuratanFile,
} from "~/utils/api";
import { resolveTemplateUrl, clearTemplateCache } from "~/utils/generateDocx";

interface PlaceholderItem {
  key: string;
  label: string;
  type: string;
  options: string;
  default_value: string;
  isRequired: boolean;
  sort_order: number;
}

interface PlaceholderPayload {
  key: string;
  label: string;
  type: string;
  options: string[] | null;
  default_value: string | null;
  is_required: 0 | 1;
  sort_order: number;
}

interface SuratTemplate {
  surat_type: string;
  template_path: string;
  template_type?: string;
  description?: string;
  is_active: number;
  placeholders?: Array<{
    key: string;
    label: string;
    type?: string;
    options?: string[] | string | null;
    default_value?: string;
    is_required?: number;
    sort_order?: number;
  }>;
}

interface FormState {
  surat_type: string;
  template_path: string;
  template_type: string;
  description: string;
  is_active: number;
  placeholders: PlaceholderItem[];
}

const emit = defineEmits<{
  refresh: [];
}>();

const { Notify, Confirm } = useNotiflix();

const isLoading = ref<boolean>(false);
const isSaving = ref<boolean>(false);
const templates = ref<SuratTemplate[]>([]);
const searchQuery = ref<string>("");

// Modal Form State
const showModal = ref<boolean>(false);
const isEditMode = ref<boolean>(false);
const editingSuratType = ref<string>("");

// Upload Template R2 State
const templateFileInput = ref<HTMLInputElement | null>(null);
const isUploadingTemplate = ref<boolean>(false);
const isDraggingFile = ref<boolean>(false);
const uploadedFileName = ref<string>("");
const uploadedFileSize = ref<number>(0);

const getStorageMeta = (templatePath?: string | null) => {
  const p = String(templatePath || "").trim();
  if (/\/api\/persuratan\/(?:file\/)?download\//i.test(p)) {
    return {
      source: "r2" as const,
      label: "R2 Cloud",
      badgeClass:
        "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    };
  }
  if (/^https?:\/\//i.test(p)) {
    return {
      source: "url" as const,
      label: "URL",
      badgeClass:
        "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
    };
  }
  return {
    source: "local" as const,
    label: "Lokal",
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  };
};

const getTemplateDisplayName = (templatePath?: string | null): string => {
  const p = String(templatePath || "").trim();
  if (!p) return "-";
  let decoded = p;
  try {
    decoded = decodeURIComponent(p);
  } catch {}
  const clean = decoded.split("?")[0] || decoded;
  const lastPart = clean.split("/").pop() || clean;
  // Hapus prefix timestamp `1735641234567_` dari file yang diunggah ke R2 agar lebih rapi
  return lastPart.replace(/^\d{10,}_/, "");
};

const formatBytes = (bytes: number): string => {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const triggerTemplateFilePicker = (): void => {
  templateFileInput.value?.click();
};

const uploadTemplateDocx = async (file: File): Promise<void> => {
  if (!file.name.toLowerCase().endsWith(".docx")) {
    Notify?.failure?.("Hanya file berformat .docx yang didukung.");
    return;
  }

  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    Notify?.failure?.(
      `Ukuran file terlalu besar (${formatBytes(file.size)}). Maksimal 10 MB.`,
    );
    return;
  }

  isUploadingTemplate.value = true;
  try {
    const result = await uploadPersuratanFile(file, "template-surat");
    form.value.template_path = result.file_url;
    uploadedFileName.value = result.file_name || file.name;
    uploadedFileSize.value = result.file_size || file.size;
    Notify?.success?.(
      "File template berhasil diunggah ke Cloudflare R2. Jangan lupa klik Simpan.",
    );
  } catch (err) {
    const error = err as Error;
    console.error("Gagal upload template ke R2:", error);
    Notify?.failure?.(error.message || "Gagal mengunggah file template ke R2");
  } finally {
    isUploadingTemplate.value = false;
    if (templateFileInput.value) {
      templateFileInput.value.value = "";
    }
  }
};

const handleTemplateFileChange = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  await uploadTemplateDocx(file);
};

const handleTemplateDrop = async (event: DragEvent): Promise<void> => {
  isDraggingFile.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (!file) return;
  await uploadTemplateDocx(file);
};

const downloadTemplateFile = (
  templatePath?: string | null,
  suratType?: string,
): void => {
  const url = resolveTemplateUrl(String(templatePath || ""));
  if (!url) {
    Notify?.failure?.("Path file template belum diatur.");
    return;
  }
  const downloadName = getTemplateDisplayName(templatePath);
  const link = document.createElement("a");
  link.href = url;
  link.download = downloadName || `${suratType || "template"}.docx`;
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const form = ref<FormState>({
  surat_type: "",
  template_path: "",
  template_type: "docx",
  description: "",
  is_active: 1,
  placeholders: [],
});

const fieldTypes: Array<{ label: string; value: string }> = [
  { label: "Teks Singkat", value: "text" },
  { label: "Angka", value: "number" },
  { label: "Tanggal", value: "date" },
  { label: "Waktu / Jam", value: "time" },
  { label: "Alamat Email", value: "email" },
  { label: "Nomor Telepon / HP", value: "tel" },
  { label: "Pilihan Kustom (Dropdown)", value: "select" },
  { label: "Jenis Kelamin", value: "gender" },
  { label: "Hari", value: "hari" },
  { label: "Semester", value: "semester" },
  { label: "Kelas", value: "class" },
  { label: "Bulan", value: "month" },
  { label: "Nomor Surat (Otomatis)", value: "no-surat" },
  { label: "Tahun Pelajaran", value: "academic-year" },
  { label: "Tahun", value: "year-range" },
  { label: "QR Code (TTD Elektronik)", value: "qrcode" },
];

// Opsi nilai default sesuai dengan tipe data di FormUniversal.vue
const DEFAULT_OPTION_TYPES = new Set([
  "select",
  "gender",
  "hari",
  "semester",
  "class",
  "month",
  "academic-year",
  "year-range",
]);

const hasDefaultValueOptions = (type: string): boolean => {
  return DEFAULT_OPTION_TYPES.has(type);
};

const parseSelectOptions = (rawOptions: string | string[] | null | undefined): string[] => {
  if (!rawOptions) return [];
  if (Array.isArray(rawOptions)) {
    return rawOptions.map((o) => String(o).trim()).filter(Boolean);
  }
  const str = String(rawOptions).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((o) => String(o).trim()).filter(Boolean);
      }
    } catch {
      // Fallback split koma
    }
  }
  return str
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
};

const getDefaultValueOptions = (ph: PlaceholderItem): string[] => {
  const currentYear = new Date().getFullYear();
  switch (ph.type) {
    case "select":
      return parseSelectOptions(ph.options);
    case "gender":
      return ["Laki-laki", "Perempuan"];
    case "hari":
      return ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    case "semester":
      return ["I ( GANJIL )", "II ( GENAP )"];
    case "class":
      return [
        "I ( Satu )",
        "II ( Dua )",
        "III ( Tiga )",
        "IV ( Empat )",
        "V ( Lima )",
        "VI ( Enam )",
      ];
    case "month":
      return [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];
    case "academic-year": {
      const years: string[] = [];
      for (let i = -2; i <= 3; i++) {
        const y = currentYear + i;
        years.push(`${y}/${y + 1}`);
      }
      return years;
    }
    case "year-range": {
      const years: string[] = [];
      for (let i = -2; i <= 3; i++) {
        years.push(String(currentYear + i));
      }
      return years;
    }
    default:
      return [];
  }
};

const getDefaultValueSelectOptions = (ph: PlaceholderItem) => [
  { label: "-- Tanpa Default --", value: "" },
  ...getDefaultValueOptions(ph).map((opt) => ({ label: opt, value: opt })),
];

const handlePlaceholderTypeChange = (ph: PlaceholderItem): void => {
  if (hasDefaultValueOptions(ph.type)) {
    const validOptions = getDefaultValueOptions(ph);
    if (ph.default_value && !validOptions.includes(ph.default_value)) {
      ph.default_value = "";
    }
  }
  if (ph.type !== "select") {
    ph.options = "";
  }
  if (ph.type === "qrcode") {
    ph.isRequired = false;
    ph.default_value = "";
  }
};

const handleSelectOptionsInput = (ph: PlaceholderItem): void => {
  if (!ph.default_value) return;
  const validOptions = parseSelectOptions(ph.options);
  if (!validOptions.includes(ph.default_value)) {
    ph.default_value = "";
  }
};

// Fetch all templates including inactive ones
const loadTemplates = async (): Promise<void> => {
  isLoading.value = true;
  try {
    const data = await fetchFromSuratApiAll(true);
    templates.value = data || [];
  } catch (err) {
    const error = err as Error;
    console.error("Gagal memuat semua template surat:", error);
    Notify?.failure?.(error.message || "Gagal memuat template surat");
  } finally {
    isLoading.value = false;
  }
};

const filteredTemplates = computed<SuratTemplate[]>(() => {
  if (!searchQuery.value) return templates.value;
  const q = searchQuery.value.toLowerCase();
  return templates.value.filter(
    (t) =>
      t.surat_type?.toLowerCase().includes(q) ||
      t.template_path?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q),
  );
});

const isFormValid = computed<boolean>(() => {
  if (!form.value.surat_type?.trim()) return false;
  if (!form.value.template_path?.trim()) return false;

  // Placeholders validation if any
  for (const ph of form.value.placeholders) {
    if (!ph.key?.trim() || !ph.label?.trim()) return false;
  }
  return true;
});

// Modal Actions
const openAddModal = (): void => {
  isEditMode.value = false;
  editingSuratType.value = "";
  uploadedFileName.value = "";
  uploadedFileSize.value = 0;
  form.value = {
    surat_type: "",
    template_path: "",
    template_type: "docx",
    description: "",
    is_active: 1,
    placeholders: [],
  };
  showModal.value = true;
};

const openEditModal = (tpl: SuratTemplate): void => {
  isEditMode.value = true;
  editingSuratType.value = tpl.surat_type;
  uploadedFileName.value = "";
  uploadedFileSize.value = 0;

  // Clone tpl data to form
  form.value = {
    surat_type: tpl.surat_type,
    template_path: tpl.template_path,
    template_type: tpl.template_type || "docx",
    description: tpl.description || "",
    is_active: tpl.is_active ?? 1,
    placeholders: (tpl.placeholders || []).map((ph) => ({
      key: ph.key,
      label: ph.label,
      type: ph.type || "text",
      options: parseSelectOptions(ph.options).join(", "),
      default_value: ph.default_value ? String(ph.default_value).trim() : "",
      isRequired: ph.is_required !== 0,
      sort_order: ph.sort_order ?? 0,
    })),
  };
  showModal.value = true;
};

const closeModal = (): void => {
  showModal.value = false;
};

// Placeholders Editor actions
const addPlaceholderField = (): void => {
  form.value.placeholders.push({
    key: "",
    label: "",
    type: "text",
    options: "",
    default_value: "",
    isRequired: true,
    sort_order: form.value.placeholders.length,
  });
};

const removePlaceholderField = (index: number): void => {
  form.value.placeholders.splice(index, 1);
  // Re-index sort order
  form.value.placeholders.forEach((ph, idx) => {
    ph.sort_order = idx;
  });
};

const movePlaceholderUp = (index: number): void => {
  if (index === 0) return;
  const list = form.value.placeholders;
  const temp = list[index];
  list[index] = list[index - 1];
  list[index - 1] = temp;

  // Update sort order
  list.forEach((ph, idx) => {
    ph.sort_order = idx;
  });
};

const movePlaceholderDown = (index: number): void => {
  const list = form.value.placeholders;
  if (index === list.length - 1) return;
  const temp = list[index];
  list[index] = list[index + 1];
  list[index + 1] = temp;

  // Update sort order
  list.forEach((ph, idx) => {
    ph.sort_order = idx;
  });
};

// Save template
const submitForm = async (): Promise<void> => {
  if (!isFormValid.value) return;
  isSaving.value = true;

  // Map placeholders back to correct schema formats
  const mappedPlaceholders: PlaceholderPayload[] = form.value.placeholders.map((ph, idx) => {
    let optionsVal: string[] | null = null;
    if (ph.type === "select" && ph.options) {
      optionsVal = ph.options
        .split(",")
        .map((o) => o.trim())
        .filter((o) => o.length > 0);
    }
    return {
      key: ph.key.trim(),
      label: ph.label.trim(),
      type: ph.type,
      options: optionsVal,
      default_value: ph.default_value?.trim() || null,
      is_required: ph.isRequired ? 1 : 0,
      sort_order: idx,
    };
  });

  const payload = {
    surat_type: form.value.surat_type.trim(),
    template_path: form.value.template_path.trim(),
    template_type: form.value.template_type,
    description: form.value.description?.trim() || "",
    is_active: form.value.is_active,
    placeholders: mappedPlaceholders,
  };

  try {
    if (isEditMode.value) {
      await putSuratTemplate(editingSuratType.value, payload);
      Notify?.success?.("Template surat berhasil diperbarui");
    } else {
      await postSuratTemplate(payload);
      Notify?.success?.("Template surat berhasil ditambahkan");
    }
    clearTemplateCache();
    closeModal();
    loadTemplates();
    emit("refresh");
  } catch (err) {
    const error = err as Error;
    console.error("Gagal menyimpan template surat:", error);
    Notify?.failure?.(error.message || "Gagal menyimpan template surat");
  } finally {
    isSaving.value = false;
  }
};

// Soft delete toggle status
const toggleActiveStatus = async (tpl: SuratTemplate): Promise<void> => {
  const newStatus = tpl.is_active === 1 ? 0 : 1;

  try {
    await putSuratTemplate(tpl.surat_type, {
      is_active: newStatus,
    });
    tpl.is_active = newStatus;
    Notify?.success?.("Status template berhasil diperbarui");
    emit("refresh");
  } catch (err) {
    const error = err as Error;
    console.error("Gagal mengubah status template:", error);
    Notify?.failure?.(error.message || "Gagal mengubah status template");
  }
};

// Hard Delete Template
const confirmDelete = (tpl: SuratTemplate): void => {
  Confirm?.show(
    "Hapus Template Surat",
    `Apakah Anda yakin ingin menghapus template '${tpl.surat_type}'? Semua data placeholder yang terhubung akan terhapus permanen.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      try {
        await deleteSuratTemplate(tpl.surat_type);
        clearTemplateCache(tpl.template_path);
        Notify?.success?.("Template surat berhasil dihapus");
        loadTemplates();
        emit("refresh");
      } catch (err) {
        const error = err as Error;
        console.error("Gagal menghapus template surat:", error);
        Notify?.failure?.(error.message || "Gagal menghapus template surat");
      }
    },
  );
};

onMounted(() => {
  loadTemplates();
});
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
