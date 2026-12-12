<template>
  <Teleport to="body">
    <div
      v-if="showPengawasModal && editingDetailSlot"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showPengawasModal = false"
    >
      <div class="theme-bg-surface border theme-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div class="px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
          <h3 class="font-bold text-base theme-text-heading flex items-center gap-2">
            <Users class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Atur Pengawas & Ruang Ujian
          </h3>
          <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showPengawasModal = false">
            <template #icon><X class="w-4 h-4 text-slate-500" /></template>
          </BaseButton>
        </div>

        <div class="p-5 space-y-4">
          <div class="text-xs bg-slate-50/70 dark:bg-slate-900/50 p-3 rounded-xl border theme-border space-y-1 theme-text-secondary">
            <p><strong class="theme-text-heading">Mapel:</strong> {{ editingDetailSlot.nama_mapel }}</p>
            <p><strong class="theme-text-heading">Waktu:</strong> {{ editingDetailSlot.hari }}, {{ formatDateIndo(editingDetailSlot.tanggal) }}</p>
          </div>

          <!-- Guru Pengawas -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="text-xs font-semibold theme-text">Guru Pengawas</label>
              <button
                v-if="guruPengampuId && Number(editingPengawasId) !== Number(guruPengampuId)"
                type="button"
                @click="setGuruPengampu"
                class="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
                title="Isi otomatis dengan guru pengampu mapel ini"
              >
                + Pengampu: {{ guruPengampuName }}
              </button>
            </div>
            <UiSearchableSelect
              v-model="editingPengawasId"
              :options="pengawasOptions"
              placeholder="-- Tanpa Pengawas / Belum Diset --"
              search-placeholder="Cari nama pengawas / GTK..."
            />
          </div>

          <!-- Warning jika bentrok / melebihi batasan jumlah ganda -->
          <div
            v-if="isExceedingLimit"
            class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2.5"
          >
            <AlertTriangle class="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <span class="font-bold">Peringatan Bentrok Pengawas:</span>
              <p class="text-[11px] text-amber-700/80 dark:text-amber-200/80 mt-0.5">
                Guru ini sudah bertugas di <strong>{{ concurrencyCount }} ruang</strong> lain pada sesi jam dan hari yang sama (Batas pengaturan: {{ scheduleSettings.maxGandaNgawas }} ruang).
              </p>
            </div>
          </div>

          <!-- Ruang Ujian -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="text-xs font-semibold theme-text">Ruang Ujian</label>
              <button
                type="button"
                @click="setRuangKelas"
                class="text-[11px] theme-text-muted hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                title="Gunakan nama ruang kelas ini"
              >
                Gunakan Nama Ruang Kelas
              </button>
            </div>
            <input
              v-model="editingRuang"
              type="text"
              placeholder="Contoh: Ruang 01 / Lab Komputer"
              class="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 theme-text text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
          </div>

          <div class="pt-3 border-t theme-border flex justify-end gap-2.5">
            <BaseButton text="Batal" variant="secondary" size="sm" @click="showPengawasModal = false" />
            <BaseButton text="Terapkan" variant="primary" size="sm" @click="savePengawasSlot" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Users, AlertTriangle, X } from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  showPengawasModal,
  selectedKelas,
  editingDetailSlot,
  editingPengawasId,
  editingRuang,
  gtkList,
  pengawasOptions,
  formatDateIndo,
  savePengawasSlot,
  getGuruPengampu,
  getPengawasName,
  getPengawasSessionCount,
  getRuangName,
  scheduleSettings,
} = useJadwalUjian();

const guruPengampuId = computed(() => {
  if (!editingDetailSlot.value || !selectedKelas.value) return null;
  return getGuruPengampu(selectedKelas.value, editingDetailSlot.value.mapel_id);
});

const guruPengampuName = computed(() => {
  if (!guruPengampuId.value) return "";
  return getPengawasName(guruPengampuId.value);
});

const setGuruPengampu = () => {
  if (guruPengampuId.value) {
    editingPengawasId.value = guruPengampuId.value;
  }
};

const setRuangKelas = () => {
  if (selectedKelas.value) {
    editingRuang.value = getRuangName(selectedKelas.value);
  }
};

const concurrencyCount = computed(() => {
  if (!editingDetailSlot.value || !editingPengawasId.value) return 0;
  return getPengawasSessionCount(
    editingDetailSlot.value.tanggal,
    editingDetailSlot.value.sesi_id,
    editingPengawasId.value,
    editingDetailSlot.value.id
  );
});

const isExceedingLimit = computed(() => {
  if (!editingPengawasId.value) return false;
  const max = scheduleSettings.value.maxGandaNgawas;
  if (max >= 99) return false;
  return concurrencyCount.value >= max;
});
</script>

