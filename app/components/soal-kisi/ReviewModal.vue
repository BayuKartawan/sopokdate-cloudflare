<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="showReviewModal && reviewingItem"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
        @click.self="showReviewModal = false"
      >
        <div class="rounded-2xl border theme-border theme-bg-surface w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          <!-- Header Modal -->
          <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-800/40 shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckSquare class="w-4 h-4" />
              </div>
              <div>
                <h3 class="text-sm font-bold theme-text-heading">Tinjau Naskah & Kisi-Kisi</h3>
                <p class="text-[10px] theme-text-muted">
                  {{ reviewingItem.mata_pelajaran }} • {{ reviewingItem.tingkat }}
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="showReviewModal = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Form Body -->
          <form @submit.prevent="saveReview" class="p-5 space-y-4 overflow-y-auto text-xs">
            <!-- Informasi Pengirim & Berkas Terlampir -->
            <div class="p-4 rounded-xl border theme-border bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
              <!-- Guru & Mapel Info -->
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-[10px] uppercase font-bold tracking-wider theme-text-muted">Guru Pengirim</p>
                  <p class="text-xs font-bold theme-text-heading mt-0.5 truncate">{{ reviewingItem.nama_guru }}</p>
                </div>
                <div class="text-right shrink-0">
                  <span class="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {{ reviewingItem.tingkat }}
                  </span>
                  <p class="text-xs font-semibold theme-text mt-0.5">{{ reviewingItem.mata_pelajaran }}</p>
                </div>
              </div>

              <!-- Tombol Unduh Berkas Naskah Soal & Kisi-Kisi (Responsive Grid) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t theme-border">
                <!-- Naskah Soal -->
                <button
                  type="button"
                  v-if="reviewingItem.file_soal_url"
                  @click="downloadSoalKisiFile(reviewingItem.file_soal_url, getFormattedFileName('soal', reviewingItem), 'review_soal')"
                  :disabled="isFileDownloading('review_soal')"
                  :title="reviewingItem.file_soal_name || 'Unduh Naskah Soal'"
                  class="flex items-center justify-between p-2 rounded-lg border theme-border bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/20 transition-all group min-w-0 cursor-pointer disabled:opacity-60 text-left w-full"
                >
                  <div class="flex items-center gap-2 min-w-0 pr-1.5">
                    <div class="w-7 h-7 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Loader2 v-if="isFileDownloading('review_soal')" class="w-3.5 h-3.5 animate-spin" />
                      <FileText v-else class="w-3.5 h-3.5" />
                    </div>
                    <div class="min-w-0">
                      <p class="text-[11px] font-bold text-blue-600 dark:text-blue-400 leading-tight">Naskah Soal</p>
                      <p class="text-[10px] theme-text-muted truncate max-w-31.25 sm:max-w-35">
                        {{ isFileDownloading('review_soal') ? 'Mengunduh...' : (reviewingItem.file_soal_name || 'Unduh DOCX/PDF') }}
                      </p>
                    </div>
                  </div>
                  <Loader2 v-if="isFileDownloading('review_soal')" class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 animate-spin" />
                  <Download v-else class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
                </button>
                <div
                  v-else
                  class="flex items-center gap-2 p-2 rounded-lg border theme-border bg-slate-500/5 text-slate-400 opacity-60 text-[11px]"
                >
                  <FileText class="w-3.5 h-3.5 shrink-0" />
                  <span>Naskah Belum Ada</span>
                </div>

                <!-- Kisi-Kisi Soal -->
                <button
                  type="button"
                  v-if="reviewingItem.file_kisi_url"
                  @click="downloadSoalKisiFile(reviewingItem.file_kisi_url, getFormattedFileName('kisi', reviewingItem), 'review_kisi')"
                  :disabled="isFileDownloading('review_kisi')"
                  :title="reviewingItem.file_kisi_name || 'Unduh Kisi-Kisi'"
                  class="flex items-center justify-between p-2 rounded-lg border theme-border bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 transition-all group min-w-0 cursor-pointer disabled:opacity-60 text-left w-full"
                >
                  <div class="flex items-center gap-2 min-w-0 pr-1.5">
                    <div class="w-7 h-7 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Loader2 v-if="isFileDownloading('review_kisi')" class="w-3.5 h-3.5 animate-spin" />
                      <FileSpreadsheet
                        v-else-if="isExcelFile(reviewingItem.file_kisi_name || reviewingItem.file_kisi_url)"
                        class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                      />
                      <FileText v-else class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div class="min-w-0">
                      <p class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 leading-tight">Kisi-Kisi</p>
                      <p class="text-[10px] theme-text-muted truncate max-w-31.25 sm:max-w-35">
                        {{ isFileDownloading('review_kisi') ? 'Mengunduh...' : (reviewingItem.file_kisi_name || 'Unduh Berkas') }}
                      </p>
                    </div>
                  </div>
                  <Loader2 v-if="isFileDownloading('review_kisi')" class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 animate-spin" />
                  <Download v-else class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
                </button>
                <div
                  v-else
                  class="flex items-center gap-2 p-2 rounded-lg border theme-border bg-slate-500/5 text-slate-400 opacity-60 text-[11px]"
                >
                  <FileSpreadsheet class="w-3.5 h-3.5 shrink-0" />
                  <span>Kisi-Kisi Belum Ada</span>
                </div>
              </div>
            </div>

            <!-- Pilihan Status Verifikasi -->
            <div>
              <label class="block font-bold theme-text uppercase tracking-wider text-[11px] mb-1.5">
                Keputusan Verifikasi
              </label>
              <div class="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  @click="reviewForm.status = 'terkirim'"
                  class="py-2 px-2 rounded-lg border text-center font-semibold transition-all cursor-pointer text-xs"
                  :class="reviewForm.status === 'terkirim'
                    ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/30'
                    : 'theme-border theme-bg-secondary theme-text-muted hover:theme-text'"
                >
                  Menunggu
                </button>
                <button
                  type="button"
                  @click="reviewForm.status = 'diterima'"
                  class="py-2 px-2 rounded-lg border text-center font-semibold transition-all cursor-pointer text-xs"
                  :class="reviewForm.status === 'diterima'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/30'
                    : 'theme-border theme-bg-secondary theme-text-muted hover:theme-text'"
                >
                  Disetujui
                </button>
                <button
                  type="button"
                  @click="reviewForm.status = 'perlu_revisi'"
                  class="py-2 px-2 rounded-lg border text-center font-semibold transition-all cursor-pointer text-xs"
                  :class="reviewForm.status === 'perlu_revisi'
                    ? 'border-rose-500 bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/30'
                    : 'theme-border theme-bg-secondary theme-text-muted hover:theme-text'"
                >
                  Perlu Revisi
                </button>
              </div>
            </div>

            <!-- Catatan Koreksi Admin (Hanya tampil jika status 'perlu_revisi') -->
            <div v-if="reviewForm.status === 'perlu_revisi'" class="space-y-1 animate-in fade-in duration-150">
              <div class="flex items-center justify-between">
                <label class="block font-bold theme-text uppercase tracking-wider text-[11px]">
                  Catatan Revisi <span class="text-rose-500">*</span>
                </label>
                <span class="text-[10px] text-rose-500 font-semibold">Wajib Diisi</span>
              </div>
              <textarea
                v-model="reviewForm.catatan_admin"
                rows="3"
                placeholder="Tuliskan catatan perbaikan atau koreksi naskah/kisi untuk guru..."
                class="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-y transition-colors"
                required
              ></textarea>
            </div>

            <!-- Footer Actions -->
            <div class="flex items-center justify-end gap-2 pt-3 border-t theme-border">
              <BaseButton
                variant="outline"
                size="sm"
                text="Batal"
                @click="showReviewModal = false"
              />
              <BaseButton
                variant="primary"
                size="sm"
                text="Simpan Verifikasi"
                type="submit"
                :loading="isSavingReview"
                :disabled="isSavingReview"
              />
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  CheckSquare,
  X,
  FileText,
  FileSpreadsheet,
  Download,
  Loader2,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  showReviewModal,
  reviewingItem,
  reviewForm,
  isSavingReview,
  saveReview,
  getFileDownloadUrl,
  isExcelFile,
  getFormattedFileName,
  downloadSoalKisiFile,
  isFileDownloading,
} = useSoalKisi();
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
