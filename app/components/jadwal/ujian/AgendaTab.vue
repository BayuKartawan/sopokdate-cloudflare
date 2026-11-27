<!-- app/components/jadwal/ujian/AgendaTab.vue -->
<template>
  <div class="print:hidden space-y-6">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-16 theme-bg-surface rounded-2xl border theme-border shadow-xs">
      <Loader2 class="w-8 h-8 mx-auto mb-3 text-emerald-500 animate-spin" />
      <p class="theme-text-muted font-medium text-sm">Memuat agenda ujian...</p>
    </div>

    <!-- Event Cards Grid -->
    <div v-else-if="eventList.length === 0" class="text-center py-16 theme-bg-surface rounded-2xl border border-dashed theme-border shadow-xs">
      <Calendar class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
      <h3 class="theme-text-heading font-semibold text-sm">Belum ada agenda ujian untuk TP {{ selectedTapel }}</h3>
      <p class="theme-text-muted text-xs mt-1">Buat agenda ujian baru melalui Kalender Pendidikan.</p>
      <NuxtLink
        v-if="isAdmin"
        to="/absensi/kalender?create=ujian"
        class="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-xs"
      >
        <Plus class="w-4 h-4" />
        <span>Buat di Kalender Pendidikan</span>
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="evt in eventList"
        :key="evt.id"
        class="theme-bg-surface border rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xs hover:shadow-md"
        :class="[
          selectedEventId === evt.id ? 'border-emerald-500/60 ring-1 ring-emerald-500/30' : 'theme-border'
        ]"
      >
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span
                class="text-[11px] font-semibold uppercase px-2.5 py-1 rounded-md"
                :class="getJenisBadgeClass(evt.jenis_ujian)"
              >
                {{ formatJenisUjian(evt.jenis_ujian) }}
              </span>
              <span
                v-if="evt.kalender_id"
                class="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md font-medium flex items-center gap-1"
                title="Agenda ini tersinkronisasi dengan Kalender Pendidikan"
              >
                <Calendar class="w-3 h-3" />
                Kalender
              </span>
            </div>
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              :class="evt.status === 'aktif' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold' : 'bg-slate-500/10 theme-text-muted'"
            >
              {{ evt.status === 'aktif' ? 'Aktif' : 'Arsip' }}
            </span>
          </div>

          <h3 class="text-base font-bold theme-text-heading mb-1 leading-snug">
            {{ evt.nama_ujian }}
          </h3>

          <div class="space-y-1.5 text-xs theme-text-secondary mt-3">
            <div class="flex items-center gap-2">
              <Calendar class="w-3.5 h-3.5 theme-text-muted shrink-0" />
              <span>{{ formatDateIndo(evt.tanggal_mulai) }} s/d {{ formatDateIndo(evt.tanggal_selesai) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Clock class="w-3.5 h-3.5 theme-text-muted shrink-0" />
              <span>{{ getEventSesi(evt.id).length }} Sesi Jam Seragam</span>
            </div>
          </div>

          <!-- Sesi Badges Preview -->
          <div class="mt-3 pt-3 border-t theme-border flex flex-wrap gap-1.5">
            <span
              v-for="s in getEventSesi(evt.id)"
              :key="s.id"
              class="text-[10px] bg-slate-500/10 dark:bg-slate-800 theme-text-secondary px-2 py-0.5 rounded border theme-border font-mono"
            >
              {{ s.nama_sesi }}: {{ s.jam_mulai }} - {{ s.jam_selesai }}
            </span>
            <span v-if="getEventSesi(evt.id).length === 0" class="text-[10px] text-amber-600 dark:text-amber-400 italic">
              Belum ada sesi jam diatur!
            </span>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-5 pt-4 border-t theme-border flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <BaseButton
              v-if="isAdmin"
              icon-only
              size="sm"
              variant="ghost"
              title="Edit Agenda"
              @click="openEditEventModal(evt)"
            >
              <template #icon><Edit2 class="w-3.5 h-3.5 text-amber-500" /></template>
            </BaseButton>

            <BaseButton
              v-if="isAdmin"
              icon-only
              size="sm"
              variant="ghost"
              title="Atur Jam Sesi"
              @click="openSesiModal(evt)"
            >
              <template #icon><Clock class="w-3.5 h-3.5 text-indigo-500" /></template>
            </BaseButton>

            <NuxtLink
              to="/absensi/kalender"
              class="p-1.5 rounded-lg theme-text-muted hover:text-purple-500 hover:bg-purple-500/10 transition-colors"
              title="Kelola & Hapus di Kalender Pendidikan"
            >
              <ExternalLink class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>

          <BaseButton
            size="sm"
            variant="primary"
            text="Susun Jadwal"
            @click="selectAndGoToSusun(evt)"
          >
            <template #icon><ChevronRight class="w-3.5 h-3.5" /></template>
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Calendar, Clock, Edit2, ChevronRight, Loader2, Plus, ExternalLink } from "lucide-vue-next";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";
import BaseButton from "~/components/ui/BaseButton.vue";

const {
  isAdmin,
  isLoading,
  selectedTapel,
  eventList,
  selectedEventId,
  getJenisBadgeClass,
  formatJenisUjian,
  formatDateIndo,
  getEventSesi,
  openEditEventModal,
  openSesiModal,
  selectAndGoToSusun,
} = useJadwalUjian();
</script>
