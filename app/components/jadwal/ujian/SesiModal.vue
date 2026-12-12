<template>
  <Teleport to="body">
    <div
      v-if="showSesiModal && sesiModalEvent"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showSesiModal = false"
    >
      <div class="theme-bg-surface border theme-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div class="px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-base theme-text-heading flex items-center gap-2">
              <Clock class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Atur Sesi Jam Seragam
            </h3>
            <p class="text-xs theme-text-muted mt-0.5">
              Agenda: {{ sesiModalEvent.nama_ujian }}
            </p>
          </div>
          <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showSesiModal = false">
            <template #icon><X class="w-4 h-4 text-slate-500" /></template>
          </BaseButton>
        </div>

        <div class="p-5 space-y-4">
          <p class="text-xs theme-text-muted">
            Jam ujian bersifat <strong class="theme-text">seragam untuk seluruh kelas</strong>. Anda dapat menentukan berapa sesi per hari dan jam pelaksanaan.
          </p>

          <!-- List Sesi yang ada -->
          <div class="space-y-3 max-h-64 overflow-y-auto pr-0.5">
            <div
              v-for="(s, sIdx) in tempSesiList"
              :key="sIdx"
              class="p-3 bg-slate-50/70 dark:bg-slate-900/50 border theme-border rounded-xl flex items-center gap-3"
            >
              <div class="w-20">
                <input
                  v-model="s.nama_sesi"
                  type="text"
                  placeholder="Sesi 1"
                  class="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold theme-text focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div class="flex items-center gap-2 flex-1">
                <input
                  v-model="s.jam_mulai"
                  type="time"
                  required
                  class="h-8 px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs theme-text font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
                <span class="theme-text-muted text-xs">s/d</span>
                <input
                  v-model="s.jam_selesai"
                  type="time"
                  required
                  class="h-8 px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs theme-text font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Hapus Sesi" @click="removeTempSesi(sIdx)">
                <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
              </BaseButton>
            </div>
          </div>

          <!-- Tambah Sesi Button -->
          <button
            @click="addTempSesi"
            type="button"
            class="w-full py-2.5 border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 theme-text-muted rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Sesi Jam Baru</span>
          </button>

          <!-- Action Buttons -->
          <div class="pt-3 border-t theme-border flex justify-end gap-2.5">
            <BaseButton text="Batal" variant="secondary" size="sm" @click="showSesiModal = false" />
            <BaseButton text="Simpan Sesi Jam" variant="primary" size="sm" @click="saveEventSesi" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Clock, Plus, X, Trash2 } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  showSesiModal,
  sesiModalEvent,
  tempSesiList,
  addTempSesi,
  removeTempSesi,
  saveEventSesi,
} = useJadwalUjian();
</script>

