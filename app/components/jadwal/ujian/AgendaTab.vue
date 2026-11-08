<template>
  <div class="print:hidden space-y-6">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-16 bg-zinc-900/20 rounded-xl border border-zinc-800/60">
      <Loader2 class="w-8 h-8 mx-auto mb-3 text-emerald-500 animate-spin" />
      <p class="text-zinc-400 font-medium text-sm">Memuat agenda ujian...</p>
    </div>

    <!-- Event Cards Grid -->
    <div v-else-if="eventList.length === 0" class="text-center py-16 bg-zinc-900/20 rounded-xl border border-dashed border-zinc-800">
      <Calendar class="w-12 h-12 mx-auto mb-3 text-zinc-700" />
      <p class="text-zinc-400 font-medium text-sm">Belum ada agenda ujian untuk TP {{ selectedTapel }}</p>
      <p class="text-zinc-500 text-xs mt-1">Buat agenda ujian baru melalui Kalender Pendidikan.</p>
      <NuxtLink
        v-if="isAdmin"
        to="/absensi/kalender?create=ujian"
        class="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md"
      >
        <Plus class="w-4 h-4" />
        <span>Buat di Kalender Pendidikan</span>
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="evt in eventList"
        :key="evt.id"
        class="bg-zinc-900/50 border rounded-xl p-5 flex flex-col justify-between transition-all hover:border-zinc-700"
        :class="[
          selectedEventId === evt.id ? 'border-emerald-500/50 ring-1 ring-emerald-500/30' : 'border-zinc-800'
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
                class="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md font-medium flex items-center gap-1"
                title="Agenda ini tersinkronisasi dengan Kalender Pendidikan"
              >
                <Calendar class="w-3 h-3" />
                Kalender
              </span>
            </div>
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              :class="evt.status === 'aktif' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'"
            >
              {{ evt.status === 'aktif' ? 'Aktif' : 'Arsip' }}
            </span>
          </div>

          <h3 class="text-base font-bold text-zinc-100 mb-1 leading-snug">
            {{ evt.nama_ujian }}
          </h3>

          <div class="space-y-1.5 text-xs text-zinc-400 mt-3">
            <div class="flex items-center gap-2">
              <Calendar class="w-3.5 h-3.5 text-zinc-500" />
              <span>{{ formatDateIndo(evt.tanggal_mulai) }} s/d {{ formatDateIndo(evt.tanggal_selesai) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Clock class="w-3.5 h-3.5 text-zinc-500" />
              <span>{{ getEventSesi(evt.id).length }} Sesi Jam Seragam</span>
            </div>
          </div>

          <!-- Sesi Badges Preview -->
          <div class="mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5">
            <span
              v-for="s in getEventSesi(evt.id)"
              :key="s.id"
              class="text-[10px] bg-zinc-800/80 text-zinc-300 px-2 py-0.5 rounded border border-zinc-700/50"
            >
              {{ s.nama_sesi }}: {{ s.jam_mulai }} - {{ s.jam_selesai }}
            </span>
            <span v-if="getEventSesi(evt.id).length === 0" class="text-[10px] text-amber-500 italic">
              Belum ada sesi jam diatur!
            </span>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-5 pt-4 border-t border-zinc-800 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <button
              v-if="isAdmin"
              @click="openEditEventModal(evt)"
              class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              title="Edit Agenda"
            >
              <Edit2 class="w-4 h-4" />
            </button>
            <button
              v-if="isAdmin"
              @click="openSesiModal(evt)"
              class="p-1.5 rounded-lg text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40 transition-colors"
              title="Atur Jam Sesi"
            >
              <Clock class="w-4 h-4" />
            </button>
            <NuxtLink
              to="/absensi/kalender"
              class="p-1.5 rounded-lg text-zinc-400 hover:text-purple-400 hover:bg-zinc-800 transition-colors"
              title="Kelola & Hapus di Kalender Pendidikan"
            >
              <ExternalLink class="w-4 h-4" />
            </NuxtLink>
          </div>

          <button
            @click="selectAndGoToSusun(evt)"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-950/20"
          >
            <span>Susun Jadwal</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Calendar, Clock, Edit2, ChevronRight, Loader2, Plus, ExternalLink } from "lucide-vue-next";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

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

