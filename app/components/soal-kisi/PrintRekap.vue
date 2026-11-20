<template>
  <div class="w-full print:p-0 print:pt-0 p-4 sm:p-8 pt-0 sm:pt-0 mx-auto bg-white text-black">
    <KopSurat class="mb-4" />
    <div class="text-center mb-6">
      <h1 class="font-bold uppercase text-base sm:text-lg tracking-wide">
        {{ activeTab === 'progres' ? 'REKAPITULASI PROGRES PENGIRIMAN NASKAH SOAL & KISI-KISI' : 'DAFTAR BERKAS PENGIRIMAN NASKAH SOAL & KISI-KISI' }}
      </h1>
      <p class="text-xs text-gray-700 mt-1 font-medium">
        {{ activeExamEvent?.nama_ujian || settingData.jenis_ujian || 'Ujian Madrasah' }} — TP. {{ activeExamEvent?.tahun_pelajaran || settingData.tahun_pelajaran }} (Semester {{ activeExamEvent?.semester || settingData.semester }})
      </p>
      <p class="text-[11px] text-gray-500 mt-0.5">
        Dicetak pada tanggal: {{ currentFormattedDate }}
      </p>
    </div>

    <!-- Tabel Cetak Progres Seluruh Mapel -->
    <table v-if="activeTab === 'progres'" class="w-full table-auto border border-black mb-6 text-xs border-collapse">
      <thead class="bg-gray-100">
        <tr>
          <th class="border border-black px-2 py-1.5 w-10 text-center">No</th>
          <th class="border border-black px-2 py-1.5 text-center w-20">Tingkat</th>
          <th class="border border-black px-2 py-1.5 text-left">Mata Pelajaran</th>
          <th class="border border-black px-2 py-1.5 text-left">Guru Pengampu</th>
          <th class="border border-black px-2 py-1.5 text-center w-24">Naskah Soal</th>
          <th class="border border-black px-2 py-1.5 text-center w-24">Kisi-Kisi</th>
          <th class="border border-black px-2 py-1.5 text-center w-28">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="filteredProgressList.length === 0">
          <td colspan="7" class="border border-black px-2 py-4 text-center text-gray-500 italic">
            Belum ada mata pelajaran terdaftar pada jadwal ujian ini
          </td>
        </tr>
        <tr v-else v-for="(item, index) in filteredProgressList" :key="item.key || index">
          <td class="border border-black px-2 py-1 text-center">{{ index + 1 }}</td>
          <td class="border border-black px-2 py-1 text-center font-medium">{{ formatTingkatLabel(item.tingkat) }}</td>
          <td class="border border-black px-2 py-1 font-semibold">{{ item.nama_mapel }}</td>
          <td class="border border-black px-2 py-1">{{ item.guru_pengampu || 'Belum Ditentukan' }}</td>
          <td class="border border-black px-2 py-1 text-center font-medium">
            {{ item.kiriman?.file_soal_url ? 'Sudah Ada' : 'Belum' }}
          </td>
          <td class="border border-black px-2 py-1 text-center font-medium">
            {{ item.kiriman?.file_kisi_url ? 'Sudah Ada' : 'Belum' }}
          </td>
          <td class="border border-black px-2 py-1 text-center font-medium">
            {{ item.is_submitted ? formatStatusLabel(item.kiriman?.status) : 'Belum Kirim' }}
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Tabel Cetak Rekap Berkas Masuk -->
    <table v-else class="w-full table-auto border border-black mb-6 text-xs border-collapse">
      <thead class="bg-gray-100">
        <tr>
          <th class="border border-black px-2 py-1.5 w-10 text-center">No</th>
          <th class="border border-black px-2 py-1.5 text-left">Nama Guru</th>
          <th class="border border-black px-2 py-1.5 text-left">Mata Pelajaran</th>
          <th class="border border-black px-2 py-1.5 text-center">Tingkat</th>
          <th class="border border-black px-2 py-1.5 text-center">Naskah Soal</th>
          <th class="border border-black px-2 py-1.5 text-center">Kisi-Kisi</th>
          <th class="border border-black px-2 py-1.5 text-center">Status</th>
          <th class="border border-black px-2 py-1.5 text-center">Tgl Kirim</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="filteredKiriman.length === 0">
          <td colspan="8" class="border border-black px-2 py-4 text-center text-gray-500 italic">
            Belum ada data naskah soal & kisi-kisi yang dikirimkan
          </td>
        </tr>
        <tr v-else v-for="(item, index) in filteredKiriman" :key="item.id || index">
          <td class="border border-black px-2 py-1 text-center">{{ index + 1 }}</td>
          <td class="border border-black px-2 py-1 font-medium">{{ item.nama_guru }}</td>
          <td class="border border-black px-2 py-1">{{ item.mata_pelajaran }}</td>
          <td class="border border-black px-2 py-1 text-center">{{ item.tingkat }}</td>
          <td class="border border-black px-2 py-1 text-center font-medium">
            {{ item.file_soal_url ? 'Ada' : 'Belum' }}
          </td>
          <td class="border border-black px-2 py-1 text-center font-medium">
            {{ item.file_kisi_url ? 'Ada' : 'Belum' }}
          </td>
          <td class="border border-black px-2 py-1 text-center capitalize">
            {{ formatStatusLabel(item.status) }}
          </td>
          <td class="border border-black px-2 py-1 text-center whitespace-nowrap">
            {{ formatDate(item.created_at) }}
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Blok Tanda Tangan Cetak -->
    <div class="flex justify-between items-end mt-10 text-xs">
      <div class="text-left text-gray-600">
        <p class="italic">SopokDate - Pengelola Pustaka Madrasah</p>
        <p class="text-[10px]">
          Total: {{ activeTab === 'progres' ? `${progressList.length} mapel ujian` : `${filteredKiriman.length} berkas kiriman` }}
        </p>
      </div>
      <div class="text-center w-52 flex flex-col items-center">
        <p class="mb-1">Mengetahui,</p>
        <p class="font-medium mb-12">Kepala Madrasah</p>
        <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
        <p>NUPTK/NIP: {{ kepalaMadrasahNIP }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import KopSurat from "~/components/document/KopSurat.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  activeTab,
  activeExamEvent,
  settingData,
  currentFormattedDate,
  filteredProgressList,
  filteredKiriman,
  progressList,
  formatTingkatLabel,
  formatStatusLabel,
  formatDate,
  kepalaMadrasahName,
  kepalaMadrasahNIP,
} = useSoalKisi();
</script>
