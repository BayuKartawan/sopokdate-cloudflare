<template>
  <div
    v-if="showCopyModal && selectedKelas"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
  >
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
      <div class="p-5 border-b border-zinc-800 flex items-center justify-between">
        <h3 class="font-bold text-base text-zinc-100 flex items-center gap-2">
          <Copy class="w-5 h-5 text-emerald-400" />
          Salin Jadwal ke Kelas Lain
        </h3>
        <button @click="showCopyModal = false" class="text-zinc-400 hover:text-white">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <div class="p-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 space-y-1.5 text-xs text-zinc-300">
          <p>
            Menyalin susunan <strong>mata pelajaran, tanggal, dan sesi</strong> dari <strong>{{ getKelasName(selectedKelas) }}</strong> ke kelas target.
          </p>
          <div class="text-[11px] space-y-1 pt-1 border-t border-zinc-700/40">
            <p class="text-amber-300 font-medium flex items-center gap-1.5">
              <span>✓</span>
              <span>Otomatis sesuaikan mapel: mapel yang tidak ada di kurikulum jenjang target (misal: IPAS ke Kelas 1) akan otomatis dilewati.</span>
            </p>
            <p class="text-zinc-400 flex items-center gap-1.5">
              <span>✓</span>
              <span>Hanya susunan mapel yang disalin (pengawas & ruangan di kelas target dikosongkan).</span>
            </p>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-zinc-300">Pilih Kelas Target *</label>
          <div class="max-h-48 overflow-y-auto space-y-1.5 p-2 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
            <label
              v-for="k in parallelClasses"
              :key="k.id_kelas"
              class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-zinc-700/50 cursor-pointer text-xs text-zinc-200"
            >
              <input
                type="checkbox"
                :value="k.id_kelas"
                v-model="copyTargetKelasList"
                class="rounded border-zinc-600 text-emerald-500 focus:ring-emerald-500/20"
              />
              <span>{{ k.nama_kelas || k.id_kelas }} (Tingkat {{ k.tingkat }})</span>
            </label>
            <div v-if="parallelClasses.length === 0" class="text-center py-4 text-xs text-zinc-500">
              Tidak ada kelas lain yang tersedia.
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-zinc-800 flex justify-end gap-3">
          <button
            @click="showCopyModal = false"
            class="px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white"
          >
            Batal
          </button>
          <button
            @click="executeCopySchedule"
            :disabled="copyTargetKelasList.length === 0"
            class="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-all shadow-md"
          >
            Salin Sekarang ({{ copyTargetKelasList.length }} Kelas)
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Copy } from "lucide-vue-next";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  showCopyModal,
  selectedKelas,
  parallelClasses,
  copyTargetKelasList,
  getKelasName,
  executeCopySchedule,
} = useJadwalUjian();
</script>

