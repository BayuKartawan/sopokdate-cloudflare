<template>
  <div
    v-if="showSesiModal && sesiModalEvent"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
  >
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
      <div class="p-5 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <h3 class="font-bold text-base text-zinc-100 flex items-center gap-2">
            <Clock class="w-5 h-5 text-indigo-400" />
            Atur Sesi Jam Seragam
          </h3>
          <p class="text-xs text-zinc-400 mt-0.5">
            Agenda: {{ sesiModalEvent.nama_ujian }}
          </p>
        </div>
        <button @click="showSesiModal = false" class="text-zinc-400 hover:text-white">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <p class="text-xs text-zinc-400">
          Jam ujian bersifat <strong>seragam untuk seluruh kelas</strong>. Anda dapat menentukan berapa sesi per hari dan jam pelaksanaan.
        </p>

        <!-- List Sesi yang ada -->
        <div class="space-y-3">
          <div
            v-for="(s, sIdx) in tempSesiList"
            :key="sIdx"
            class="p-3 bg-zinc-800/60 border border-zinc-700/60 rounded-xl flex items-center gap-3"
          >
            <div class="w-16">
              <input
                v-model="s.nama_sesi"
                type="text"
                placeholder="Sesi 1"
                class="w-full h-8 px-2 rounded bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-100"
              />
            </div>
            <div class="flex items-center gap-2 flex-1">
              <input
                v-model="s.jam_mulai"
                type="time"
                required
                class="h-8 px-2 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 font-mono"
              />
              <span class="text-zinc-500 text-xs">s/d</span>
              <input
                v-model="s.jam_selesai"
                type="time"
                required
                class="h-8 px-2 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 font-mono"
              />
            </div>
            <button
              @click="removeTempSesi(sIdx)"
              class="text-zinc-500 hover:text-red-400 p-1 rounded"
              title="Hapus Sesi"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Tambah Sesi Button -->
        <button
          @click="addTempSesi"
          type="button"
          class="w-full py-2 border border-dashed border-zinc-700 hover:border-emerald-500 hover:text-emerald-400 text-zinc-400 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Sesi Jam Baru</span>
        </button>

        <!-- Action Buttons -->
        <div class="pt-4 border-t border-zinc-800 flex justify-end gap-3">
          <button
            type="button"
            @click="showSesiModal = false"
            class="px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            Batal
          </button>
          <button
            type="button"
            @click="saveEventSesi"
            class="px-5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md"
          >
            Simpan Sesi Jam
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Clock, Plus } from "lucide-vue-next";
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

