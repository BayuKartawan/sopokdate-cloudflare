<template>
  <div
    v-if="showModalPengiriman"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
    @click.self="showModalPengiriman = false"
  >
    <div class="rounded-xl border theme-border-subtle theme-bg w-full max-w-lg shadow-xl overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
      <!-- Header Modal -->
      <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border-subtle theme-bg-secondary shrink-0">
        <div class="flex items-center gap-2.5">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FileUp class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-sm font-bold theme-text-heading">
              {{ editingId ? 'Perbarui Naskah Soal & Kisi-Kisi' : 'Unggah Naskah Soal & Kisi-Kisi' }}
            </h3>
            <p class="text-[10px] theme-text-muted">
              {{ activeExamEvent?.nama_ujian || settingData.jenis_ujian }} • TP. {{ activeExamEvent?.tahun_pelajaran || settingData.tahun_pelajaran }}
            </p>
          </div>
        </div>
        <button
          type="button"
          @click="showModalPengiriman = false"
          class="p-1 rounded-md theme-text-muted hover:theme-text cursor-pointer transition-colors"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Form Body (Scrollable) -->
      <form @submit.prevent="submitPengiriman" class="p-5 space-y-4 overflow-y-auto text-xs">
        <!-- Nama Guru -->
        <div>
          <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
            Nama Guru Pengirim <span class="text-rose-500">*</span>
          </label>
          <input
            type="text"
            v-model="pengirimanForm.nama_guru"
            placeholder="Nama lengkap beserta gelar..."
            class="w-full h-8.5 px-3 rounded-md border text-xs outline-none focus:border-emerald-500"
            :style="{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-input-alpha)',
              color: 'var(--text-primary)',
            }"
            required
          />
        </div>

        <!-- Mata Pelajaran & Tingkat -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
              Mata Pelajaran <span class="text-rose-500">*</span>
            </label>
            <div v-if="activeExamSubjects.length > 0">
              <UiSearchableSelect
                v-model="selectedSubjectModel"
                :options="subjectOptions"
                placeholder="-- Pilih Mapel Ujian --"
                search-placeholder="Cari mapel ujian..."
                @change="onSubjectChange"
              />

              <input
                v-if="isCustomSubjectInput"
                type="text"
                v-model="customSubjectName"
                placeholder="Ketik nama mata pelajaran..."
                class="w-full h-8.5 px-2.5 mt-2 rounded-md border text-xs outline-none focus:border-emerald-500"
                :style="{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-input-alpha)',
                  color: 'var(--text-primary)',
                }"
                required
              />
            </div>
            <input
              v-else
              type="text"
              v-model="pengirimanForm.mata_pelajaran"
              placeholder="Contoh: Matematika"
              class="w-full h-8.5 px-2.5 rounded-md border text-xs outline-none focus:border-emerald-500"
              :style="{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-input-alpha)',
                color: 'var(--text-primary)',
              }"
              required
            />
          </div>

          <div>
            <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
              Tingkat / Kelas <span class="text-rose-500">*</span>
            </label>
            <UiSearchableSelect
              v-model="pengirimanForm.tingkat"
              :options="tingkatSelectOptions"
              placeholder="-- Pilih Tingkat --"
              search-placeholder="Cari tingkat..."
            />
          </div>
        </div>

        <!-- Upload Berkas Soal -->
        <div class="p-3 rounded-lg border theme-border-subtle theme-bg-secondary space-y-2">
          <div class="flex items-center justify-between">
            <label class="block text-[11px] font-bold theme-text uppercase tracking-wider">
              1. Naskah Soal (Word / PDF) <span class="text-rose-500">*</span>
            </label>
            <span v-if="pengirimanForm.file_soal_url" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 class="w-3.5 h-3.5" /> Terunggah
            </span>
          </div>

          <input
            ref="fileSoalInputRef"
            type="file"
            accept=".docx,.doc,.pdf"
            class="hidden"
            @change="onFileSoalChange"
          />

          <!-- Preview jika sudah ada -->
          <div
            v-if="pengirimanForm.file_soal_url"
            class="flex items-center justify-between p-2.5 rounded-md border theme-border-subtle theme-bg"
          >
            <div class="flex items-center gap-2 truncate">
              <FileText class="w-4 h-4 text-blue-500 shrink-0" />
              <span class="text-xs theme-text font-medium truncate">
                {{ pengirimanForm.file_soal_name || 'Naskah Soal' }}
              </span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                @click="triggerSoalUpload"
                class="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                :disabled="isUploadingSoal"
              >
                Ganti
              </button>
              <button
                type="button"
                @click="removeFileSoal"
                class="text-rose-500 hover:text-rose-600 cursor-pointer"
                title="Hapus"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Tombol Unggah -->
          <button
            v-else
            type="button"
            @click="triggerSoalUpload"
            class="w-full py-3 border border-dashed theme-border-subtle rounded-lg flex items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors cursor-pointer"
            :disabled="isUploadingSoal"
          >
            <Upload class="w-4 h-4 text-emerald-600 dark:text-emerald-400" :class="{ 'animate-bounce': isUploadingSoal }" />
            <span class="text-xs theme-text font-medium">
              {{ isUploadingSoal ? 'Mengunggah...' : 'Pilih File Soal (.docx, .doc, .pdf)' }}
            </span>
          </button>
        </div>

        <!-- Upload Berkas Kisi-Kisi -->
        <div class="p-3 rounded-lg border theme-border-subtle theme-bg-secondary space-y-2">
          <div class="flex items-center justify-between">
            <label class="block text-[11px] font-bold theme-text uppercase tracking-wider">
              2. Kisi-Kisi Soal (Word / Excel / PDF) <span class="text-rose-500">*</span>
            </label>
            <span v-if="pengirimanForm.file_kisi_url" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 class="w-3.5 h-3.5" /> Terunggah
            </span>
          </div>

          <input
            ref="fileKisiInputRef"
            type="file"
            accept=".docx,.doc,.xlsx,.xls,.pdf"
            class="hidden"
            @change="onFileKisiChange"
          />

          <!-- Preview jika sudah ada -->
          <div
            v-if="pengirimanForm.file_kisi_url"
            class="flex items-center justify-between p-2.5 rounded-md border theme-border-subtle theme-bg"
          >
            <div class="flex items-center gap-2 truncate">
              <Table2 class="w-4 h-4 text-emerald-500 shrink-0" />
              <span class="text-xs theme-text font-medium truncate">
                {{ pengirimanForm.file_kisi_name || 'Kisi-Kisi Soal' }}
              </span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                @click="triggerKisiUpload"
                class="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                :disabled="isUploadingKisi"
              >
                Ganti
              </button>
              <button
                type="button"
                @click="removeFileKisi"
                class="text-rose-500 hover:text-rose-600 cursor-pointer"
                title="Hapus"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Tombol Unggah -->
          <button
            v-else
            type="button"
            @click="triggerKisiUpload"
            class="w-full py-3 border border-dashed theme-border-subtle rounded-lg flex items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors cursor-pointer"
            :disabled="isUploadingKisi"
          >
            <Upload class="w-4 h-4 text-emerald-600 dark:text-emerald-400" :class="{ 'animate-bounce': isUploadingKisi }" />
            <span class="text-xs theme-text font-medium">
              {{ isUploadingKisi ? 'Mengunggah...' : 'Pilih File Kisi-Kisi (.docx, .xlsx, .pdf)' }}
            </span>
          </button>
        </div>

        <!-- Catatan Tambahan -->
        <div>
          <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
            Catatan Tambahan (Opsional)
          </label>
          <textarea
            v-model="pengirimanForm.catatan_guru"
            rows="2"
            placeholder="Catatan tambahan untuk verifikator..."
            class="w-full p-2.5 rounded-md border text-xs outline-none focus:border-emerald-500 resize-y"
            :style="{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-input-alpha)',
              color: 'var(--text-primary)',
            }"
          ></textarea>
        </div>

        <!-- Footer Actions -->
        <div class="flex items-center justify-end gap-2 pt-3 border-t theme-border-subtle shrink-0">
          <button
            type="button"
            @click="showModalPengiriman = false"
            class="px-3 py-1.5 rounded-md border theme-border-subtle hover:theme-bg-secondary theme-text text-xs cursor-pointer"
          >
            Batal
          </button>
          <BaseButton
            :text="isSubmittingPengiriman ? 'Mengunggah...' : (editingId ? 'Simpan Perubahan' : 'Unggah Naskah')"
            type="submit"
            :loading="isSubmittingPengiriman"
            :disabled="isSubmittingPengiriman || isUploadingSoal || isUploadingKisi"
          >
            <template #icon>
              <Upload class="w-3.5 h-3.5 shrink-0" />
            </template>
          </BaseButton>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import {
  FileUp,
  X,
  CheckCircle2,
  FileText,
  Trash2,
  Upload,
  Table2,
  Send,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  showModalPengiriman,
  activeExamEvent,
  settingData,
  editingId,
  pengirimanForm,
  activeExamSubjects,
  tingkatOptions,
  isCustomSubjectInput,
  customSubjectName,
  progressList,
  isUploadingSoal,
  isUploadingKisi,
  isSubmittingPengiriman,
  handleUploadFileSoal,
  handleUploadFileKisi,
  removeFileSoal,
  removeFileKisi,
  submitPengiriman,
  formatTingkatLabel,
} = useSoalKisi();

const fileSoalInputRef = ref<HTMLInputElement | null>(null);
const fileKisiInputRef = ref<HTMLInputElement | null>(null);

const triggerSoalUpload = () => fileSoalInputRef.value?.click();
const triggerKisiUpload = () => fileKisiInputRef.value?.click();

const onFileSoalChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    handleUploadFileSoal(file);
    input.value = "";
  }
};

const onFileKisiChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    handleUploadFileKisi(file);
    input.value = "";
  }
};

const subjectOptions = computed(() => [
  ...activeExamSubjects.value.map((sub: any) => ({
    label: `${sub.nama_mapel} (${formatTingkatLabel(sub.tingkat)})${sub.is_my_subject ? ' ★ Anda' : ''}`,
    value: sub.nama_mapel,
  })),
  { label: "-- Mapel Lainnya (Manual) --", value: "__custom__" },
]);

const selectedSubjectModel = computed({
  get: () => {
    if (isCustomSubjectInput.value) return "__custom__";
    return pengirimanForm.value.mata_pelajaran || "";
  },
  set: (val: any) => {
    const value = typeof val === 'object' && val !== null ? val.value : val;
    if (value === "__custom__") {
      isCustomSubjectInput.value = true;
      pengirimanForm.value.mata_pelajaran = "";
    } else {
      isCustomSubjectInput.value = false;
      pengirimanForm.value.mata_pelajaran = value;
      const matched = progressList.value.find((s: any) => s.nama_mapel === value);
      if (matched && matched.tingkat) {
        pengirimanForm.value.tingkat = formatTingkatLabel(matched.tingkat);
      }
    }
  },
});

const onSubjectChange = (opt: any) => {
  const value = typeof opt === 'object' && opt !== null ? opt.value : opt;
  if (value === "__custom__") {
    isCustomSubjectInput.value = true;
    pengirimanForm.value.mata_pelajaran = "";
  } else {
    isCustomSubjectInput.value = false;
    pengirimanForm.value.mata_pelajaran = value;
    const matched = progressList.value.find((s: any) => s.nama_mapel === value);
    if (matched && matched.tingkat) {
      pengirimanForm.value.tingkat = formatTingkatLabel(matched.tingkat);
    }
  }
};

const tingkatSelectOptions = computed(() =>
  tingkatOptions.map((opt: string) => ({ label: opt, value: opt }))
);
</script>
