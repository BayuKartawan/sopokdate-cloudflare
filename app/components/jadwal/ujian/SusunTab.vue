<template>
  <div class="print:hidden space-y-6">
    <!-- Controls Bar -->
    <div class="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center gap-4">
      <!-- Pilih Event Ujian -->
      <div class="flex flex-col gap-1.5 w-full sm:w-72">
        <label class="text-xs font-semibold text-zinc-400">Pilih Agenda Ujian</label>
        <UiSearchableSelect
          v-model="selectedEventId"
          :options="eventOptions"
          placeholder="-- Pilih Agenda Ujian --"
          search-placeholder="Cari agenda ujian..."
          @change="onEventChange"
        />
      </div>

      <!-- Pilih Kelas / Rombel -->
      <div class="flex flex-col gap-1.5 w-full sm:w-60">
        <label class="text-xs font-semibold text-zinc-400">Pilih Kelas / Rombel</label>
        <UiSearchableSelect
          v-model="selectedKelas"
          :options="kelasOptions"
          placeholder="-- Pilih Kelas --"
          search-placeholder="Cari kelas..."
          :disabled="!selectedEventId"
          @change="onKelasChange"
        />
      </div>

      <!-- Indikator Aturan & Progress -->
      <div v-if="selectedKelas && selectedEvent" class="flex flex-wrap items-center gap-3 sm:ml-auto">
        <div class="text-xs bg-zinc-800/80 border border-zinc-700/50 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <span class="text-zinc-400">Progres Mapel:</span>
          <span class="font-bold text-emerald-400">
            {{ scheduledMapelIds.size }} / {{ availableMapelList.length }} Mapel
          </span>
        </div>
        <div
          v-if="selectedMapelForPlacement"
          class="text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold px-3 py-1.5 rounded-lg flex items-center gap-2 animate-pulse"
        >
          <span>Klik sel tujuan untuk: <strong>{{ selectedMapelForPlacement.nama_mapel }}</strong></span>
          <button @click="selectedMapelForPlacement = null" class="text-zinc-400 hover:text-white ml-1">✕</button>
        </div>
      </div>
    </div>

    <!-- Warning jika sesi belum ada -->
    <div v-if="selectedEvent && currentEventSesiList.length === 0" class="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-sm flex items-center justify-between">
      <div class="flex items-center gap-2">
        <AlertCircle class="w-5 h-5 shrink-0" />
        <span>Agenda ini belum memiliki sesi jam seragam. Silakan atur sesi jam terlebih dahulu.</span>
      </div>
      <button
        @click="openSesiModal(selectedEvent)"
        class="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-semibold"
      >
        Atur Sesi Jam
      </button>
    </div>

    <!-- Main Layout Susun Jadwal: Matriks + Drawer Mapel -->
    <div v-if="selectedEvent && selectedKelas && currentEventSesiList.length > 0" class="grid grid-cols-1 xl:grid-cols-4 gap-6">
      <!-- Kolom 1: Drawer Mapel Tersedia (Rule: Mapel 1 Kali Muncul) -->
      <div class="xl:col-span-1 flex flex-col gap-4">
        <div class="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 sticky top-20">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-sm text-zinc-200 flex items-center gap-2">
              <BookOpen class="w-4 h-4 text-emerald-400" />
              Mata Pelajaran (Tingkat {{ currentClassTingkat }})
            </h3>
          </div>

          <p class="text-[11px] text-zinc-400 mb-4">
            Setiap mapel hanya muncul <strong>1 kali</strong> per kelas. Klik mata pelajaran lalu klik sel jadwal yang diinginkan.
          </p>

          <!-- Mapel List -->
          <div class="space-y-2 max-h-125 overflow-y-auto pr-1">
            <button
              v-for="m in availableMapelList"
              :key="m.id"
              type="button"
              @click="!isMapelScheduled(m.id) && selectMapelForPlacement(m)"
              :disabled="isMapelScheduled(m.id)"
              class="w-full text-left p-3 rounded-lg border text-xs transition-all flex items-center justify-between gap-2.5 group"
              :class="[
                isMapelScheduled(m.id)
                  ? 'bg-zinc-900/30 border-zinc-800/80 text-zinc-500 opacity-60 cursor-not-allowed'
                  : selectedMapelForPlacement?.id === m.id
                    ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/40 shadow-sm cursor-pointer'
                    : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-200 hover:border-emerald-500/50 hover:bg-zinc-800 cursor-pointer'
              ]"
            >
              <div class="min-w-0 flex-1">
                <p class="font-semibold truncate text-xs">{{ m.nama_mapel }}</p>
                <p v-if="isMapelScheduled(m.id)" class="text-[10px] text-emerald-500 font-medium mt-0.5 flex items-center gap-1">
                  <CheckCircle2 class="w-3 h-3 inline shrink-0" />
                  <span>{{ getScheduledInfo(m.id) }}</span>
                </p>
                <p v-else-if="selectedMapelForPlacement?.id === m.id" class="text-[10px] text-emerald-400 font-medium mt-0.5 animate-pulse">
                  Dipilih • Klik sel matriks untuk menempatkan
                </p>
                <p v-else class="text-[10px] text-zinc-500 group-hover:text-zinc-400 mt-0.5">
                  Klik untuk pilih
                </p>
              </div>

              <div class="shrink-0">
                <span
                  v-if="isMapelScheduled(m.id)"
                  class="text-[10px] font-mono text-zinc-500 px-1.5 py-0.5 rounded bg-zinc-800/80"
                >
                  Selesai
                </span>
                <span
                  v-else-if="selectedMapelForPlacement?.id === m.id"
                  class="text-[10px] font-semibold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30"
                >
                  Aktif
                </span>
              </div>
            </button>

            <div v-if="availableMapelList.length === 0" class="text-center py-6 text-zinc-500 text-xs">
              Tidak ada mapel kurikulum untuk tingkat {{ currentClassTingkat }}. Silakan tambahkan di menu Kurikulum.
            </div>
          </div>
        </div>
      </div>

      <!-- Kolom 2: Matriks Jadwal Ujian (Baris = Tanggal, Kolom = Sesi Jam) -->
      <div class="xl:col-span-3 space-y-4">
        <!-- Peringatan jika terdapat mapel yang sebelumnya terlanjur dijadwalkan pada hari libur -->
        <div
          v-if="orphanedHolidayDetails.length > 0"
          class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <div class="flex items-center gap-2">
            <AlertTriangle class="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Terdapat <strong>{{ orphanedHolidayDetails.length }} slot mapel</strong> yang sebelumnya dijadwalkan pada hari libur kalender.
            </span>
          </div>
          <button
            v-if="isAdmin"
            @click="removeOrphanedHolidaySlots"
            class="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm"
          >
            Bersihkan Jadwal Hari Libur
          </button>
        </div>

        <!-- Info Hari Libur Terlewati (Otomatis Tidak Ada Slot Ujian) -->
        <div
          v-if="skippedHolidayList.length > 0"
          class="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex items-start gap-2.5"
        >
          <CalendarOff class="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <div class="space-y-1">
            <div class="font-semibold text-purple-200">
              {{ examDateList.length }} Hari Efektif Ujian (Hari Libur Otomatis Dilewati)
            </div>
            <div class="flex flex-wrap gap-1.5 text-[11px] text-purple-300/90">
              <span
                v-for="item in skippedHolidayList"
                :key="item.dateStr"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950/50 border border-purple-500/30"
              >
                <span class="font-bold">{{ item.hari }}, {{ item.formattedDate }}:</span>
                <span class="text-purple-200">{{ item.keterangan }}</span>
              </span>
            </div>
          </div>
        </div>

        <div class="bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
          <!-- Matriks Header -->
          <div class="p-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-zinc-900/90">
            <div>
              <h3 class="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <Calendar class="w-4 h-4 text-emerald-400" />
                Tabel Jadwal Ujian: {{ getKelasName(selectedKelas) }}
              </h3>
              <p class="text-xs text-zinc-400 mt-0.5">
                {{ selectedEvent.nama_ujian }} ({{ formatDateIndo(selectedEvent.tanggal_mulai) }} - {{ formatDateIndo(selectedEvent.tanggal_selesai) }})
              </p>
            </div>
            <div class="text-xs text-zinc-400 flex items-center gap-3">
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Terjadwal</span>
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-zinc-700"></span> Kosong</span>
            </div>
          </div>

          <!-- Matriks Table -->
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-zinc-800/80 text-zinc-300 font-semibold border-b border-zinc-700">
                  <th class="p-3 w-40 border-r border-zinc-700 text-center">Hari / Tanggal</th>
                  <th
                    v-for="sesi in currentEventSesiList"
                    :key="sesi.id"
                    class="p-3 border-r border-zinc-700 text-center min-w-50"
                  >
                    <div class="font-bold text-zinc-100">{{ sesi.nama_sesi }}</div>
                    <div class="text-[11px] font-normal text-emerald-400 mt-0.5 font-mono">
                      {{ sesi.jam_mulai }} - {{ sesi.jam_selesai }}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-800">
                <tr
                  v-for="tgl in examDateList"
                  :key="tgl.dateStr"
                  class="hover:bg-zinc-800/30 transition-colors"
                >
                  <!-- Kolom Hari & Tanggal -->
                  <td class="p-3.5 border-r border-zinc-800 bg-zinc-900/40 text-center">
                    <div class="font-bold text-zinc-100 text-sm">{{ tgl.hari }}</div>
                    <div class="text-[11px] text-zinc-400 font-mono mt-0.5">{{ tgl.formattedDate }}</div>
                  </td>

                  <!-- Kolom Tiap Sesi Jam Seragam -->
                  <td
                    v-for="sesi in currentEventSesiList"
                    :key="sesi.id"
                    class="p-2.5 border-r border-zinc-800 align-top"
                  >
                    <!-- Jika Sel Sudah Terisi Mapel -->
                    <div
                      v-if="getDetailAt(tgl.dateStr, sesi.id)"
                      class="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 relative group transition-all"
                    >
                      <div class="flex items-start justify-between gap-2">
                        <span class="font-bold text-emerald-300 text-xs">
                          {{ getDetailAt(tgl.dateStr, sesi.id).nama_mapel }}
                        </span>
                        <button
                          v-if="isAdmin"
                          @click="handleRemoveSlot(getDetailAt(tgl.dateStr, sesi.id))"
                          class="text-zinc-500 hover:text-red-400 transition-colors p-0.5 rounded"
                          title="Hapus mapel dari sesi ini"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <!-- Pengawas / Ruang (Opsional) -->
                      <div class="mt-2 pt-2 border-t border-emerald-500/20 text-[10px] text-zinc-400 flex flex-col gap-1">
                        <div class="flex items-center gap-1">
                          <Users class="w-3 h-3 text-zinc-500 shrink-0" />
                          <span class="truncate">
                            {{ getPengawasName(getDetailAt(tgl.dateStr, sesi.id).pengawas_id) || 'Pengawas Belum Diset' }}
                          </span>
                        </div>
                        <div
                          v-if="getDetailAt(tgl.dateStr, sesi.id).ruang"
                          class="flex items-center gap-1 text-zinc-300 font-medium"
                        >
                          <DoorOpen class="w-3 h-3 text-emerald-500 shrink-0" />
                          <span class="truncate">{{ getDetailAt(tgl.dateStr, sesi.id).ruang }}</span>
                        </div>
                        <button
                          v-if="isAdmin"
                          @click="openEditPengawasModal(getDetailAt(tgl.dateStr, sesi.id))"
                          class="text-[9px] text-emerald-400 hover:underline text-left mt-0.5"
                        >
                          + Atur Pengawas / Ruang
                        </button>
                      </div>
                    </div>

                    <!-- Jika Sel Masih Kosong -->
                    <div
                      v-else
                      @click="handleSlotClick(tgl, sesi)"
                      class="min-h-17.5 rounded-lg border border-dashed flex flex-col items-center justify-center p-2 text-center transition-all cursor-pointer group"
                      :class="[
                        selectedMapelForPlacement
                          ? 'border-emerald-500/50 bg-emerald-950/10 hover:border-emerald-400 hover:bg-emerald-950/30'
                          : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/20'
                      ]"
                    >
                      <Plus
                        class="w-4 h-4 mb-1 transition-colors"
                        :class="selectedMapelForPlacement ? 'text-emerald-400' : 'text-zinc-600 group-hover:text-zinc-400'"
                      />
                      <span
                        class="text-[10px]"
                        :class="selectedMapelForPlacement ? 'text-emerald-400 font-semibold' : 'text-zinc-600 group-hover:text-zinc-400'"
                      >
                        {{ selectedMapelForPlacement ? 'Klik untuk tempatkan' : 'Kosong' }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Prompt jika belum memilih event atau kelas -->
    <div
      v-else-if="!selectedEvent || !selectedKelas"
      class="text-center py-20 bg-zinc-900/20 rounded-xl border border-dashed border-zinc-800"
    >
      <Calendar class="w-14 h-14 mx-auto mb-3 text-zinc-700" stroke-width="1.5" />
      <p class="text-zinc-300 font-semibold text-base">Silakan Pilih Agenda Ujian & Kelas</p>
      <p class="text-zinc-500 text-xs mt-1">
        Pilih agenda ujian dan kelas di atas untuk mulai menyusun jadwal matriks.
      </p>
    </div>

    <!-- Floating Save Changes Bar (Admin Only) -->
    <div
      v-if="isAdmin && hasChanges"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-zinc-950/95 border border-emerald-500/40 px-6 py-4 rounded-2xl flex items-center gap-6 shadow-2xl animate-fade-in"
    >
      <div class="flex flex-col">
        <span class="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
          <Sparkles class="w-3.5 h-3.5 text-emerald-400" /> Perubahan Draft Jadwal
        </span>
        <span class="text-[10px] text-zinc-400">Ada perubahan yang belum disimpan ke database lokal.</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="discardChanges"
          :disabled="isSavingChanges"
          class="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
        >
          Batalkan
        </button>
        <button
          @click="saveChanges"
          :disabled="isSavingChanges"
          class="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-950/40 flex items-center gap-2"
        >
          <span v-if="isSavingChanges" class="animate-spin">⏳</span>
          <span>{{ isSavingChanges ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Calendar,
  CalendarOff,
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Users,
  DoorOpen,
} from "lucide-vue-next";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";

const {
  isAdmin,
  selectedEventId,
  selectedKelas,
  selectedMapelForPlacement,
  isSavingChanges,
  eventList,
  eventOptions,
  selectedEvent,
  kelasList,
  kelasOptions,
  currentClassTingkat,
  currentEventSesiList,
  availableMapelList,
  scheduledMapelIds,
  examDateList,
  skippedHolidayList,
  orphanedHolidayDetails,
  removeOrphanedHolidaySlots,
  hasChanges,
  getKelasName,
  getPengawasName,
  isMapelScheduled,
  getScheduledInfo,
  getDetailAt,
  formatDateIndo,
  onEventChange,
  onKelasChange,
  selectMapelForPlacement,
  handleSlotClick,
  handleRemoveSlot,
  discardChanges,
  saveChanges,
  openSesiModal,
  openEditPengawasModal,
} = useJadwalUjian();
</script>

