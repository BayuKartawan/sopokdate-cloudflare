<template>
  <div class="w-full space-y-4">
    <div class="rounded-2xl border theme-border theme-bg-surface overflow-hidden shadow-xs">
      <!-- Header Setting -->
      <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-800/40">
        <div>
          <h2 class="text-sm font-bold theme-text-heading">Pengaturan Pengiriman Soal & Kisi</h2>
          <p class="text-[11px] theme-text-muted">Kelola status dan agenda ujian aktif untuk pengumpulan naskah guru</p>
        </div>
        <span
          class="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
          :class="settingForm.is_active ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'"
        >
          {{ settingForm.is_active ? 'BUKA (ON)' : 'TUTUP (OFF)' }}
        </span>
      </div>

      <form @submit.prevent="saveSetting" class="p-5 space-y-5 text-xs">
        <!-- 1. Toggle ON / OFF Pengiriman -->
        <div class="p-4 rounded-xl border theme-border bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4">
          <div>
            <label class="block text-xs font-bold theme-text">
              Buka Pengiriman Soal & Kisi-Kisi
            </label>
            <p class="text-[11px] theme-text-muted mt-0.5">
              Jika aktif, guru dapat mengunggah file naskah soal dan kisi-kisi sesuai mata pelajaran yang diampu.
            </p>
          </div>
          <label class="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              v-model="settingForm.is_active"
              class="sr-only peer"
            />
            <div class="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        <!-- Layout 2 Kolom: Agenda Ujian Aktif & Batas Akhir Pengiriman -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <!-- 2. Pilihan Agenda Ujian (SearchableSelect) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-[11px] font-bold theme-text uppercase tracking-wider">
                Agenda Ujian Aktif <span class="text-rose-500">*</span>
              </label>
              <NuxtLink
                to="/jadwal/ujian"
                class="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>Kelola di Jadwal Ujian</span>
                <ExternalLink class="w-3 h-3" />
              </NuxtLink>
            </div>

            <div v-if="examEvents.length > 0">
              <UiSearchableSelect
                v-model="selectedEventIdModel"
                :options="examEventOptions"
                placeholder="Pilih Agenda Ujian..."
                search-placeholder="Cari agenda ujian..."
                @change="onExamEventSelected"
              />
            </div>

            <div v-else class="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs">
              Belum ada agenda ujian di Jadwal Ujian. Silakan buat agenda di menu Jadwal Ujian.
            </div>
          </div>

          <!-- 3. Batas Waktu Pengiriman (Deadline) -->
          <div>
            <label class="block text-[11px] font-bold theme-text uppercase tracking-wider mb-1.5">
              Batas Akhir Pengiriman (Deadline)
            </label>
            <input
              type="date"
              v-model="settingForm.deadline"
              class="w-full h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        <!-- Tombol Simpan -->
        <div class="flex items-center justify-end pt-3 border-t theme-border">
          <BaseButton
            :text="isSavingSetting ? 'Menyimpan...' : 'Simpan Pengaturan'"
            type="submit"
            :loading="isSavingSetting"
            :disabled="isSavingSetting"
          >
            <template #icon>
              <Save class="w-4 h-4 shrink-0" />
            </template>
          </BaseButton>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ExternalLink, Save } from "lucide-vue-next";
import BaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  settingForm,
  examEvents,
  isSavingSetting,
  selectExamEvent,
  saveSetting,
} = useSoalKisi();

const examEventOptions = computed(() => {
  return examEvents.value.map((ev: any) => ({
    label: `${ev.nama_ujian} — TP. ${ev.tahun_pelajaran} (${ev.semester})${ev.status === 'aktif' ? ' (Aktif)' : ''}`,
    value: Number(ev.id),
  }));
});

const selectedEventIdModel = computed({
  get: () => (settingForm.value.event_id ? Number(settingForm.value.event_id) : null),
  set: (val: any) => {
    const id = typeof val === "object" && val !== null ? val.value : val;
    const ev = examEvents.value.find((e: any) => Number(e.id) === Number(id));
    if (ev) {
      selectExamEvent(ev);
    }
  },
});

const onExamEventSelected = (opt: any) => {
  const id = typeof opt === "object" && opt !== null ? opt.value : opt;
  const ev = examEvents.value.find((e: any) => Number(e.id) === Number(id));
  if (ev) {
    selectExamEvent(ev);
  }
};
</script>
