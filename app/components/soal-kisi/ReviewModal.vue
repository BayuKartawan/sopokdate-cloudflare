<template>
  <div
    v-if="showReviewModal && reviewingItem"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
    @click.self="showReviewModal = false"
  >
    <div class="rounded-xl border theme-border-subtle theme-bg w-full max-w-md shadow-xl overflow-hidden animate-in zoom-in-95 duration-150">
      <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border-subtle theme-bg-secondary">
        <div class="flex items-center gap-2">
          <CheckSquare class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 class="text-xs font-bold uppercase tracking-wider theme-text-heading">Tinjau Naskah Soal & Kisi</h3>
        </div>
        <button
          type="button"
          @click="showReviewModal = false"
          class="p-1 rounded-md theme-text-muted hover:theme-text cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="saveReview" class="p-5 space-y-3.5 text-xs">
        <div class="p-3 rounded-lg border theme-border-subtle theme-bg-secondary space-y-1">
          <p><span class="theme-text-muted">Guru:</span> <strong class="theme-text">{{ reviewingItem.nama_guru }}</strong></p>
          <p><span class="theme-text-muted">Mapel:</span> <strong class="theme-text">{{ reviewingItem.mata_pelajaran }} ({{ reviewingItem.tingkat }})</strong></p>
          <div class="flex items-center gap-3 pt-1">
            <a
              v-if="reviewingItem.file_soal_url"
              :href="reviewingItem.file_soal_url"
              target="_blank"
              class="text-blue-600 dark:text-blue-400 font-medium hover:underline inline-flex items-center gap-1 text-[11px]"
            >
              <FileText class="w-3 h-3" /> Naskah Soal
            </a>
            <a
              v-if="reviewingItem.file_kisi_url"
              :href="reviewingItem.file_kisi_url"
              target="_blank"
              class="text-emerald-600 dark:text-emerald-400 font-medium hover:underline inline-flex items-center gap-1 text-[11px]"
            >
              <Table2 class="w-3 h-3" /> Kisi-Kisi
            </a>
          </div>
        </div>

        <!-- Status Verifikasi -->
        <div>
          <label class="block font-bold theme-text uppercase tracking-wider text-[11px] mb-1.5">
            Status Verifikasi Naskah
          </label>
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              @click="reviewForm.status = 'terkirim'"
              class="py-1.5 px-2 rounded-md border text-center font-semibold transition-colors cursor-pointer text-xs"
              :class="reviewForm.status === 'terkirim' ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'theme-border-subtle theme-bg-secondary theme-text-muted'"
            >
              Menunggu
            </button>
            <button
              type="button"
              @click="reviewForm.status = 'diterima'"
              class="py-1.5 px-2 rounded-md border text-center font-semibold transition-colors cursor-pointer text-xs"
              :class="reviewForm.status === 'diterima' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'theme-border-subtle theme-bg-secondary theme-text-muted'"
            >
              Disetujui
            </button>
            <button
              type="button"
              @click="reviewForm.status = 'perlu_revisi'"
              class="py-1.5 px-2 rounded-md border text-center font-semibold transition-colors cursor-pointer text-xs"
              :class="reviewForm.status === 'perlu_revisi' ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'theme-border-subtle theme-bg-secondary theme-text-muted'"
            >
              Revisi
            </button>
          </div>
        </div>

        <!-- Catatan Koreksi Admin -->
        <div>
          <label class="block font-bold theme-text uppercase tracking-wider text-[11px] mb-1">
            Catatan / Masukan Koreksi
          </label>
          <textarea
            v-model="reviewForm.catatan_admin"
            rows="2.5"
            placeholder="Catatan koreksi jika perlu perbaikan..."
            class="w-full p-2.5 rounded-md border text-xs outline-none focus:border-emerald-500 resize-y"
            :style="{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-input-alpha)',
              color: 'var(--text-primary)',
            }"
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t theme-border-subtle">
          <button
            type="button"
            @click="showReviewModal = false"
            class="px-3 py-1.5 rounded-md border theme-border-subtle hover:theme-bg-secondary theme-text cursor-pointer"
          >
            Batal
          </button>
          <BaseButton
            text="Simpan Verifikasi"
            type="submit"
            :loading="isSavingReview"
            :disabled="isSavingReview"
          />
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CheckSquare,
  X,
  FileText,
  Table2,
} from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  showReviewModal,
  reviewingItem,
  reviewForm,
  isSavingReview,
  saveReview,
} = useSoalKisi();
</script>
