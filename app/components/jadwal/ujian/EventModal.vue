<template>
  <div
    v-if="showEventModal"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
    @click.self="showEventModal = false"
  >
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transition-all">
      <!-- Modal Header -->
      <div class="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <SlidersHorizontal class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-bold text-sm text-zinc-100">
              {{ isEditingEvent ? 'Ubah Jenis Ujian' : 'Agenda Ujian' }}
            </h3>
            <p class="text-[11px] text-zinc-400">
              Sesuaikan kategori ujian pada agenda ini
            </p>
          </div>
        </div>
        <button
          @click="showEventModal = false"
          class="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          title="Tutup"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="saveEvent" class="p-5 space-y-4">
        <!-- Compact Agenda Info Card (Minimalist summary without disabled inputs) -->
        <div class="p-3.5 rounded-xl bg-zinc-800/40 border border-zinc-700/50 space-y-2.5">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-0.5">
                Nama Agenda
              </span>
              <h4 class="text-sm font-bold text-zinc-100 truncate" :title="eventForm.nama_ujian">
                {{ eventForm.nama_ujian || 'Agenda Ujian' }}
              </h4>
            </div>
            <span
              v-if="eventForm.kalender_id"
              class="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1"
            >
              <Calendar class="w-3 h-3 text-purple-400" />
              Kalender
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-700/40 text-xs">
            <div>
              <span class="text-zinc-400 block text-[10px] mb-0.5">Jadwal Pelaksanaan</span>
              <span class="text-zinc-200 font-medium">
                {{ formatRange(eventForm.tanggal_mulai, eventForm.tanggal_selesai) }}
              </span>
            </div>
            <div>
              <span class="text-zinc-400 block text-[10px] mb-0.5">Tahun / Semester</span>
              <span class="text-zinc-200 font-medium">
                {{ eventForm.tahun_pelajaran || currentTapel }} ({{ eventForm.semester || '-' }})
              </span>
            </div>
          </div>
        </div>

        <!-- The Primary Editable Control: Jenis Ujian -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-zinc-200 flex items-center justify-between">
            <span>Jenis Ujian / Asesmen *</span>
            <span class="text-[10px] font-medium text-emerald-400">Dapat diubah</span>
          </label>
          <UiSearchableSelect
            v-model="eventForm.jenis_ujian"
            :options="jenisUjianOptions"
            placeholder="Pilih Jenis Ujian"
            search-placeholder="Cari jenis ujian..."
          />
          <p class="text-[11px] text-zinc-400 leading-relaxed">
            Menentukan kategori pada judul dan format kop cetak jadwal ujian.
          </p>
        </div>

        <!-- Subtle link to Kalender Pendidikan -->
        <div class="p-2.5 rounded-lg bg-zinc-800/20 border border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span class="text-[11px]">Ubah nama atau tanggal pelaksanaan?</span>
          <NuxtLink
            to="/absensi/kalender"
            @click="showEventModal = false"
            class="inline-flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300 hover:underline font-medium"
          >
            <span>Buka Kalender</span>
            <ExternalLink class="w-3 h-3" />
          </NuxtLink>
        </div>

        <!-- Action Buttons -->
        <div class="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            @click="showEventModal = false"
            class="px-3.5 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            class="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-950/30 flex items-center gap-1.5"
          >
            <Check class="w-3.5 h-3.5" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Calendar, ExternalLink, X, SlidersHorizontal, Check } from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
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
