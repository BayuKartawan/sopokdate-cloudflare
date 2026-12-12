<template>
  <Teleport to="body">
    <div
      v-if="showEventModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showEventModal = false"
    >
      <div class="theme-bg-surface border theme-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transition-all">
        <!-- Modal Header -->
        <div class="px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <SlidersHorizontal class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-bold text-sm theme-text-heading">
                {{ isEditingEvent ? 'Ubah Jenis Ujian' : 'Agenda Ujian' }}
              </h3>
              <p class="text-[11px] theme-text-muted">
                Sesuaikan kategori ujian pada agenda ini
              </p>
            </div>
          </div>
          <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showEventModal = false">
            <template #icon><X class="w-4 h-4 text-slate-500" /></template>
          </BaseButton>
        </div>

        <form @submit.prevent="saveEvent" class="p-5 space-y-4">
          <!-- Compact Agenda Info Card -->
          <div class="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border theme-border space-y-2.5">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <span class="text-[10px] font-semibold uppercase tracking-wider theme-text-muted block mb-0.5">
                  Nama Agenda
                </span>
                <h4 class="text-sm font-bold theme-text-heading truncate" :title="eventForm.nama_ujian">
                  {{ eventForm.nama_ujian || 'Agenda Ujian' }}
                </h4>
              </div>
              <span
                v-if="eventForm.kalender_id"
                class="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1"
              >
                <Calendar class="w-3 h-3 text-purple-600 dark:text-purple-400" />
                Kalender
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-2 border-t theme-border-subtle text-xs">
              <div>
                <span class="theme-text-muted block text-[10px] mb-0.5">Jadwal Pelaksanaan</span>
                <span class="theme-text font-medium">
                  {{ formatRange(eventForm.tanggal_mulai, eventForm.tanggal_selesai) }}
                </span>
              </div>
              <div>
                <span class="theme-text-muted block text-[10px] mb-0.5">Tahun / Semester</span>
                <span class="theme-text font-medium">
                  {{ eventForm.tahun_pelajaran || currentTapel }} ({{ eventForm.semester || '-' }})
                </span>
              </div>
            </div>
          </div>

          <!-- The Primary Editable Control: Jenis Ujian -->
          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text flex items-center justify-between">
              <span>Jenis Ujian / Asesmen *</span>
              <span class="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Dapat diubah</span>
            </label>
            <UiSearchableSelect
              v-model="eventForm.jenis_ujian"
              :options="jenisUjianOptions"
              placeholder="Pilih Jenis Ujian"
              search-placeholder="Cari jenis ujian..."
            />
            <p class="text-[11px] theme-text-muted leading-relaxed">
              Menentukan kategori pada judul dan format kop cetak jadwal ujian.
            </p>
          </div>

          <!-- Subtle link to Kalender Pendidikan -->
          <div class="p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border theme-border flex items-center justify-between text-xs theme-text-muted">
            <span class="text-[11px]">Ubah nama atau tanggal pelaksanaan?</span>
            <NuxtLink
              to="/absensi/kalender"
              @click="showEventModal = false"
              class="inline-flex items-center gap-1 text-[11px] text-purple-600 dark:text-purple-400 hover:underline font-medium"
            >
              <span>Buka Kalender</span>
              <ExternalLink class="w-3 h-3" />
            </NuxtLink>
          </div>

          <!-- Action Buttons -->
          <div class="pt-3 border-t theme-border flex items-center justify-end gap-2.5">
            <BaseButton text="Batal" variant="secondary" size="sm" @click="showEventModal = false" />
            <BaseButton type="submit" text="Simpan Perubahan" variant="primary" size="sm">
              <template #icon><Check class="w-3.5 h-3.5" /></template>
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Calendar, ExternalLink, X, SlidersHorizontal, Check } from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  showEventModal,
  isEditingEvent,
  eventForm,
  saveEvent,
  currentTapel,
  jenisUjianOptions,
  formatDateIndo,
} = useJadwalUjian();

const formatRange = (mulai?: string, selesai?: string) => {
  if (!mulai) return "-";
  if (!selesai || mulai === selesai) return formatDateIndo(mulai);
  return `${formatDateIndo(mulai)} - ${formatDateIndo(selesai)}`;
};
</script>
