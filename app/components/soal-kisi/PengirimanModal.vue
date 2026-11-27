<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="showModalPengiriman"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
        @click.self="showModalPengiriman = false"
      >
        <div class="rounded-2xl border theme-border theme-bg-surface w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          <!-- Header Modal -->
          <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-800/40 shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileUp class="w-4 h-4" />
              </div>
              <div>
                <h3 class="text-sm font-bold theme-text-heading">
                  {{ editingId ? 'Edit Naskah Soal & Kisi' : 'Unggah Naskah Soal & Kisi' }}
                </h3>
                <p class="text-[10px] theme-text-muted">
                  {{ activeExamEvent?.nama_ujian || settingData.jenis_ujian }}
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="showModalPengiriman = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Form Body (Scrollable) -->
          <form @submit.prevent="submitPengiriman" class="p-5 space-y-4 overflow-y-auto text-xs">
            <!-- Banner Catatan Revisi dari Verifikator jika ada -->
            <div
              v-if="editingId && pengirimanForm.catatan_admin"
              class="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 space-y-1"
            >
              <div class="flex items-center gap-1.5 font-bold text-[11px] uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <AlertCircle class="w-3.5 h-3.5 shrink-0" />
                <span>Catatan Revisi Verifikator:</span>
              </div>
              <p class="text-xs leading-relaxed whitespace-pre-wrap">
                {{ pengirimanForm.catatan_admin }}
              </p>
            </div>

            <!-- Nama Guru -->
            <div>
              <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
                Nama Guru <span class="text-rose-500">*</span>
              </label>
              <input
                type="text"
                v-model="pengirimanForm.nama_guru"
                placeholder="Nama guru pengirim..."
                class="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                required
              />
            </div>

            <!-- Mata Pelajaran & Kelas -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
                  Mata Pelajaran <span class="text-rose-500">*</span>
                </label>
                <div v-if="activeExamSubjects.length > 0">
                  <UiSearchableSelect
                    v-model="selectedSubjectModel"
                    :options="subjectOptions"
                    :placeholder="subjectOptions.length > 0 ? '-- Pilih Mapel --' : '-- Tidak ada mapel diampu --'"
                    search-placeholder="Cari mapel..."
                    @change="onSubjectChange"
                  />

                  <input
                    v-if="isAdmin && isCustomSubjectInput"
                    type="text"
                    v-model="customSubjectName"
                    placeholder="Ketik mata pelajaran..."
                    class="w-full h-9 px-3 mt-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                    required
                  />
                </div>
                <input
                  v-else
                  type="text"
                  v-model="pengirimanForm.mata_pelajaran"
                  placeholder="Contoh: Matematika"
                  class="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1">
                  Kelas <span class="text-rose-500">*</span>
                </label>
                <!-- Untuk Guru: Otomatis mengikuti mapel ujian terpilih (Readonly) -->
                <div v-if="!isAdmin">
                  <input
                    type="text"
                    :value="pengirimanForm.tingkat ? formatTingkatLabel(pengirimanForm.tingkat) : '-'"
                    readonly
                    disabled
                    placeholder="Otomatis mengikuti mapel"
                    class="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/50 text-xs opacity-75 cursor-not-allowed font-medium text-slate-700 dark:text-slate-300"
                  />
                </div>
                <!-- Untuk Admin: Bebas memilih tingkat -->
                <UiSearchableSelect
                  v-else
                  v-model="pengirimanForm.tingkat"
                  :options="tingkatSelectOptions"
                  placeholder="-- Pilih Kelas --"
                  search-placeholder="Cari kelas..."
                />
              </div>
            </div>

            <!-- 1. Berkas Naskah Soal -->
            <div class="space-y-1">
              <label class="block text-[11px] font-bold theme-text uppercase tracking-wider">
                1. Naskah Soal <span class="text-rose-500">*</span>
              </label>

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
                class="flex items-center justify-between p-3 rounded-xl border theme-border theme-bg-surface"
              >
                <div class="flex items-center gap-2.5 min-w-0 pr-2">
                  <div class="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <FileText class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-semibold theme-text truncate">
                      {{ pengirimanForm.file_soal_name || 'Naskah Soal' }}
                    </p>
                    <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 class="w-3 h-3" /> Berkas Terunggah
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    @click="triggerSoalUpload"
                    class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    :disabled="isUploadingSoal"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    @click="removeFileSoal"
                    class="p-1 text-rose-500 hover:text-rose-600 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <!-- Box Pilih Berkas -->
              <button
                v-else
                type="button"
                @click="triggerSoalUpload"
                class="w-full py-3 px-3.5 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-between hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors cursor-pointer group"
                :disabled="isUploadingSoal"
              >
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <FileText class="w-4 h-4" />
                  </div>
                  <div class="text-left">
                    <p class="text-xs font-semibold theme-text">
                      {{ isUploadingSoal ? 'Mengunggah naskah...' : 'Pilih Naskah Soal' }}
                    </p>
                    <p class="text-[10px] theme-text-muted">DOCX / PDF • Maks. 2MB</p>
                  </div>
                </div>
                <Upload class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" :class="{ 'animate-bounce': isUploadingSoal }" />
              </button>
            </div>

            <!-- 2. Berkas Kisi-Kisi -->
            <div class="space-y-1">
              <label class="block text-[11px] font-bold theme-text uppercase tracking-wider">
                2. Kisi-Kisi Soal <span class="text-rose-500">*</span>
              </label>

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
                class="flex items-center justify-between p-3 rounded-xl border theme-border theme-bg-surface"
              >
                <div class="flex items-center gap-2.5 min-w-0 pr-2">
                  <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <FileSpreadsheet
                      v-if="isExcelFile(pengirimanForm.file_kisi_name || pengirimanForm.file_kisi_url)"
                      class="w-4 h-4"
                    />
                    <FileText v-else class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-semibold theme-text truncate">
                      {{ pengirimanForm.file_kisi_name || 'Kisi-Kisi Soal' }}
                    </p>
                    <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 class="w-3 h-3" /> Berkas Terunggah
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    @click="triggerKisiUpload"
                    class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    :disabled="isUploadingKisi"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    @click="removeFileKisi"
                    class="p-1 text-rose-500 hover:text-rose-600 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <!-- Box Pilih Berkas -->
              <button
                v-else
                type="button"
                @click="triggerKisiUpload"
                class="w-full py-3 px-3.5 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-between hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors cursor-pointer group"
                :disabled="isUploadingKisi"
              >
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <FileSpreadsheet class="w-4 h-4" />
                  </div>
                  <div class="text-left">
                    <p class="text-xs font-semibold theme-text">
                      {{ isUploadingKisi ? 'Mengunggah kisi-kisi...' : 'Pilih Kisi-Kisi' }}
                    </p>
                    <p class="text-[10px] theme-text-muted">DOCX / XLSX / PDF • Maks. 2MB</p>
                  </div>
                </div>
                <Upload class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" :class="{ 'animate-bounce': isUploadingKisi }" />
              </button>
            </div>

            <!-- Footer Actions -->
            <div class="flex items-center justify-end gap-2 pt-3 border-t theme-border shrink-0">
              <BaseButton
                variant="outline"
                size="sm"
                text="Batal"
                @click="showModalPengiriman = false"
              />
              <BaseButton
                :text="isSubmittingPengiriman ? 'Mengunggah...' : (editingId ? 'Simpan Perubahan' : 'Unggah Naskah')"
                type="submit"
                size="sm"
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
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import {
  FileUp,
  X,
  CheckCircle2,
  FileText,
  FileSpreadsheet,
  Trash2,
  Upload,
  Table2,
  Send,
  AlertCircle,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";
import { useNotiflix } from "~/composables/ui/useFeedback";

const { Notify } = useNotiflix();

const {
  isAdmin,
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
  normalizeTingkat,
  isExcelFile,
} = useSoalKisi();

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const fileSoalInputRef = ref<HTMLInputElement | null>(null);
const fileKisiInputRef = ref<HTMLInputElement | null>(null);

const triggerSoalUpload = () => fileSoalInputRef.value?.click();
const triggerKisiUpload = () => fileKisiInputRef.value?.click();

const onFileSoalChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    if (file.size > MAX_FILE_SIZE) {
      Notify?.warning?.("Ukuran file naskah soal melebihi batas maksimal 2MB");
      input.value = "";
      return;
    }
    handleUploadFileSoal(file);
    input.value = "";
  }
};

const onFileKisiChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    if (file.size > MAX_FILE_SIZE) {
      Notify?.warning?.("Ukuran file kisi-kisi melebihi batas maksimal 2MB");
      input.value = "";
      return;
    }
    handleUploadFileKisi(file);
    input.value = "";
  }
};

const subjectOptions = computed(() => {
  // Jika role guru (non-admin), hanya tampilkan mapel yang diampu saja
  const list = !isAdmin.value
    ? activeExamSubjects.value.filter((s: any) => s.is_my_subject)
    : activeExamSubjects.value;

  const sorted = [...list].sort((a, b) => {
    if (a.is_my_subject && !b.is_my_subject) return -1;
    if (!a.is_my_subject && b.is_my_subject) return 1;
    if (a.norm_tingkat !== b.norm_tingkat) {
      return a.norm_tingkat.localeCompare(b.norm_tingkat, undefined, { numeric: true });
    }
    return a.nama_mapel.localeCompare(b.nama_mapel);
  });

  const opts = sorted.map((sub: any) => ({
    label: `${sub.nama_mapel} (${formatTingkatLabel(sub.tingkat)})${isAdmin.value && sub.is_my_subject ? ' ★ Mapel Anda' : ''}`,
    value: sub.key,
    item: sub,
  }));

  // Opsi manual hanya diberikan untuk admin
  if (isAdmin.value) {
    opts.push({ label: "-- Mapel Lainnya (Manual) --", value: "__custom__" });
  }

  return opts;
});

const selectedSubjectModel = computed({
  get: () => {
    if (isCustomSubjectInput.value) return "__custom__";
    if (!pengirimanForm.value.mata_pelajaran) return "";

    const normTingkat = normalizeTingkat(pengirimanForm.value.tingkat);
    const matched = activeExamSubjects.value.find((s: any) => {
      const matchMapel = s.nama_mapel.trim().toLowerCase() === pengirimanForm.value.mata_pelajaran.trim().toLowerCase();
      if (!normTingkat) return matchMapel;
      return matchMapel && s.norm_tingkat === normTingkat;
    });

    if (matched) return matched.key;
    return isAdmin.value ? "__custom__" : "";
  },
  set: (val: any) => {
    const value = typeof val === 'object' && val !== null ? val.value : val;
    if (!value) {
      pengirimanForm.value.mata_pelajaran = "";
      return;
    }
    if (value === "__custom__") {
      isCustomSubjectInput.value = true;
      pengirimanForm.value.mata_pelajaran = customSubjectName.value || "";
      return;
    }

    isCustomSubjectInput.value = false;
    const matched = activeExamSubjects.value.find((s: any) => s.key === value);
    if (matched) {
      pengirimanForm.value.mata_pelajaran = matched.nama_mapel;
      pengirimanForm.value.tingkat = formatTingkatLabel(matched.tingkat);
      if (matched.event_id) {
        pengirimanForm.value.event_id = matched.event_id;
      }
    }
  },
});

const onSubjectChange = (opt: any) => {
  const value = typeof opt === 'object' && opt !== null ? opt.value : opt;
  if (!value) return;
  if (value === "__custom__") {
    isCustomSubjectInput.value = true;
    pengirimanForm.value.mata_pelajaran = customSubjectName.value || "";
  } else {
    isCustomSubjectInput.value = false;
    const matched = activeExamSubjects.value.find((s: any) => s.key === value);
    if (matched) {
      pengirimanForm.value.mata_pelajaran = matched.nama_mapel;
      pengirimanForm.value.tingkat = formatTingkatLabel(matched.tingkat);
      if (matched.event_id) {
        pengirimanForm.value.event_id = matched.event_id;
      }
    }
  }
};

watch(customSubjectName, (val) => {
  if (isCustomSubjectInput.value) {
    pengirimanForm.value.mata_pelajaran = val;
  }
});

const tingkatSelectOptions = computed(() =>
  tingkatOptions.map((opt: string) => ({ label: opt, value: opt }))
);
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
