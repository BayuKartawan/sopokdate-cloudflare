<template>
  <div
    v-if="showPengawasModal && editingDetailSlot"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
  >
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
      <div class="p-5 border-b border-zinc-800 flex items-center justify-between">
        <h3 class="font-bold text-base text-zinc-100 flex items-center gap-2">
          <Users class="w-5 h-5 text-emerald-400" />
          Atur Pengawas & Ruang Ujian
        </h3>
        <button @click="showPengawasModal = false" class="text-zinc-400 hover:text-white">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <div class="text-xs bg-zinc-800/60 p-3 rounded-lg border border-zinc-700/50 space-y-1">
          <p><strong>Mapel:</strong> {{ editingDetailSlot.nama_mapel }}</p>
          <p><strong>Waktu:</strong> {{ editingDetailSlot.hari }}, {{ formatDateIndo(editingDetailSlot.tanggal) }}</p>
        </div>

        <!-- Guru Pengawas -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-zinc-300">Guru Pengawas</label>
            <button
              v-if="guruPengampuId && Number(editingPengawasId) !== Number(guruPengampuId)"
              type="button"
              @click="setGuruPengampu"
              class="text-[11px] text-emerald-400 hover:underline font-medium"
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
          class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5"
        >
          <AlertTriangle class="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <span class="font-bold">Peringatan Bentrok Pengawas:</span>
            <p class="text-[11px] text-amber-200/80 mt-0.5">
              Guru ini sudah bertugas di <strong>{{ concurrencyCount }} ruang</strong> lain pada sesi jam dan hari yang sama (Batas pengaturan: {{ scheduleSettings.maxGandaNgawas }} ruang).
            </p>
          </div>
        </div>

        <!-- Ruang Ujian -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-zinc-300">Ruang Ujian</label>
            <button
              type="button"
              @click="setRuangKelas"
              class="text-[11px] text-zinc-400 hover:text-emerald-400 hover:underline"
              title="Gunakan nama ruang kelas ini"
            >
              Gunakan Nama Ruang Kelas
            </button>
          </div>
          <input
            v-model="editingRuang"
            type="text"
            placeholder="Contoh: Ruang 01 / Lab Komputer"
            class="w-full h-10 px-3 rounded-lg border border-zinc-700 bg-zinc-800/80 text-zinc-100 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div class="pt-3 border-t border-zinc-800 flex justify-end gap-3">
          <button
            @click="showPengawasModal = false"
            class="px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white"
          >
            Batal
          </button>
          <button
            @click="savePengawasSlot"
            class="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md"
          >
            Terapkan
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Users, AlertTriangle } from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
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

