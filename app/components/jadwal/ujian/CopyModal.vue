<template>
  <Teleport to="body">
    <div
      v-if="showCopyModal && selectedKelas"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showCopyModal = false"
    >
      <div class="theme-bg-surface border theme-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div class="px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
          <h3 class="font-bold text-base theme-text-heading flex items-center gap-2">
            <Copy class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Salin Jadwal ke Kelas Lain
          </h3>
          <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showCopyModal = false">
            <template #icon><X class="w-4 h-4 text-slate-500" /></template>
          </BaseButton>
        </div>

        <div class="p-5 space-y-4">
          <div class="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border theme-border space-y-1.5 text-xs theme-text-secondary">
            <p>
              Menyalin susunan <strong>mata pelajaran, tanggal, dan sesi</strong> dari <strong class="theme-text-heading">{{ getKelasName(selectedKelas) }}</strong> ke kelas target.
            </p>
            <div class="text-[11px] space-y-1 pt-1.5 border-t theme-border-subtle">
              <p class="text-amber-700 dark:text-amber-300 font-medium flex items-center gap-1.5">
                <span>✓</span>
                <span>Otomatis sesuaikan mapel: mapel yang tidak ada di kurikulum jenjang target (misal: IPAS ke Kelas 1) akan otomatis dilewati.</span>
              </p>
              <p class="theme-text-muted flex items-center gap-1.5">
                <span>✓</span>
                <span>Hanya susunan mapel yang disalin (pengawas & ruangan di kelas target dikosongkan).</span>
              </p>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text">Pilih Kelas Target *</label>
            <div class="max-h-48 overflow-y-auto space-y-1.5 p-2 bg-slate-50/70 dark:bg-slate-900/50 rounded-xl border theme-border">
              <label
                v-for="k in parallelClasses"
                :key="k.id_kelas"
                class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer text-xs theme-text"
              >
                <input
                  type="checkbox"
                  :value="k.id_kelas"
                  v-model="copyTargetKelasList"
                  class="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500/20"
                />
                <span>{{ k.nama_kelas || k.id_kelas }} (Tingkat {{ k.tingkat }})</span>
              </label>
              <div v-if="parallelClasses.length === 0" class="text-center py-4 text-xs theme-text-muted">
                Tidak ada kelas lain yang tersedia.
              </div>
            </div>
          </div>

          <div class="pt-3 border-t theme-border flex justify-end gap-2.5">
            <BaseButton text="Batal" variant="secondary" size="sm" @click="showCopyModal = false" />
            <BaseButton
              :text="`Salin Sekarang (${copyTargetKelasList.length} Kelas)`"
              variant="primary"
              size="sm"
              :disabled="copyTargetKelasList.length === 0"
              @click="executeCopySchedule"
            />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Copy, X } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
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

