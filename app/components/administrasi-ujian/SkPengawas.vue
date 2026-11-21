<template>
  <PrintPreviewLayout
    config-title="Identitas SK Pengawas"
    preview-title="Pratinjau SK Pengawas Ruang"
    paper-format="Format A4 (2 Halaman)"
    config-tab-label="Atur SK Pengawas"
    preview-tab-label="Pratinjau SK"
  >
    <!-- Slot Konfigurasi (Kiri) -->
    <template #config>
      <div class="space-y-4">
        <!-- Nomor SK -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Nomor Surat Keputusan</label>
          <input
            v-model="nomorSk"
            type="text"
            placeholder="Contoh: 088/MI-B/SK/XI/2026"
            class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
          />
          <p class="text-[11px] theme-text-muted">Nomor SK penetapan pengawas ruang ujian.</p>
        </div>

        <!-- Tanggal Penetapan -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Tanggal Penetapan</label>
          <input
            v-model="tanggalSk"
            type="date"
            class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>

        <!-- Nama / Jenis Ujian -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Nama / Jenis Ujian</label>
          <input
            v-model="customNamaUjian"
            type="text"
            :placeholder="defaultNamaUjian"
            class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
          />
          <p class="text-[11px] theme-text-muted">Nama resmi ujian yang tercetak pada naskah SK Pengawas.</p>
        </div>

        <!-- Ringkasan Pengawas -->
        <div class="p-3.5 rounded-xl border theme-border theme-bg space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="theme-text-secondary font-medium">Pengawas Terjadwal</span>
            <span class="font-bold theme-text-heading px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
              {{ daftarPengawas.length }} Guru
            </span>
          </div>

          <p v-if="daftarPengawas.length === 0" class="text-[11px] text-amber-500/90 leading-relaxed">
            Belum ada pengawas ditugaskan. Susun di menu
            <NuxtLink to="/jadwal/ujian" class="underline font-semibold">Jadwal Ujian</NuxtLink>.
          </p>
          <p v-else class="text-[11px] theme-text-muted">
            Data pengawas dan ruangan otomatis diambil dari jadwal ujian yang telah disusun.
          </p>
        </div>

        <!-- Tombol Cetak -->
        <button
          type="button"
          :disabled="daftarPengawas.length === 0"
          @click="handlePrint"
          class="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak SK Pengawas</span>
        </button>
      </div>
    </template>

    <!-- Slot Pratinjau Dokumen (Kanan) -->
    <template #preview>
      <!-- Empty State: Belum Ada Pengawas -->
      <div
        v-if="daftarPengawas.length === 0"
        class="text-center py-16 px-6 space-y-3 print:hidden"
      >
        <Users class="w-12 h-12 mx-auto theme-text-muted" />
        <p class="theme-text-heading font-semibold text-sm">Belum Ada Pengawas yang Ditugaskan</p>
        <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
          Silakan susun jadwal ujian dan tugaskan guru sebagai pengawas terlebih dahulu di halaman
          <NuxtLink to="/jadwal/ujian" class="text-emerald-500 hover:underline font-semibold">Jadwal Ujian</NuxtLink>.
        </p>
      </div>

      <!-- Pratinjau Kertas Dokumen Real-Time (id="print-area") -->
      <div
        v-else
        id="print-area"
        class="space-y-8 print:space-y-0"
      >
        <!-- =============================================================== -->
        <!-- HALAMAN 1: SURAT KEPUTUSAN PENGAWAS RUANG                       -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-after bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0 mb-8 print:mb-0">
          <div>
            <!-- Kop Madrasah Resmi (Hanya di Halaman 1) -->
            <DocumentKopSurat />

            <!-- Judul SK -->
            <div class="mt-6 text-center leading-normal">
              <p class="font-bold text-[12pt] uppercase tracking-wide">SURAT KEPUTUSAN</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }}</p>
              <p class="text-[10pt] mt-1 font-normal">NOMOR: {{ nomorSk || '......./MI-B/SK/....../......' }}</p>
              <p class="mt-2 text-[10pt] uppercase font-semibold">TENTANG</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">PENETAPAN PENGAWAS RUANG {{ namaUjianLengkap.toUpperCase() }}</p>
              <p class="font-bold text-[11pt] uppercase">TAHUN PELAJARAN {{ selectedTapel }}</p>
              <p class="mt-3 text-[10pt] font-semibold">DENGAN RAHMAT TUHAN YANG MAHA ESA</p>
              <p class="font-bold text-[11pt] uppercase mt-0.5">KEPALA {{ namaMadrasah.toUpperCase() }},</p>
            </div>

            <!-- Konsideran: Menimbang & Mengingat -->
            <div class="mt-5 text-[10pt] leading-[1.65]">
              <table class="w-full border-none">
                <tr class="align-top">
                  <td class="w-24 py-1 font-semibold">Menimbang</td>
                  <td class="w-4 py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-[lower-alpha] pl-4 space-y-1">
                      <li>
                        Bahwa untuk menjamin ketertiban, objektivitas, integritas, dan kelancaran pelaksanaan {{ namaUjianLengkap }} Tahun Pelajaran {{ selectedTapel }} di {{ namaMadrasah }}, dipandang perlu menetapkan Pengawas Ruang;
                      </li>
                      <li>
                        Bahwa guru yang namanya tercantum dalam lampiran keputusan ini dipandang cakap, berdedikasi, dan memenuhi syarat untuk melaksanakan tugas pengawasan;
                      </li>
                      <li>
                        Bahwa berdasarkan pertimbangan sebagaimana dimaksud pada huruf a dan huruf b, perlu menetapkan Keputusan Kepala Madrasah.
                      </li>
                    </ol>
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">Mengingat</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    <ol class="list-decimal pl-4 space-y-1">
                      <li>Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;</li>
                      <li>Peraturan Pemerintah Nomor 17 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 66 Tahun 2010;</li>
                      <li>Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;</li>
                      <li>Peraturan Menteri Agama Nomor 90 Tahun 2013 tentang Penyelenggaraan Pendidikan Madrasah sebagaimana telah diubah terakhir dengan Peraturan Menteri Agama Nomor 42 Tahun 2016;</li>
                      <li>Peraturan Menteri Agama Nomor 9 Tahun 2016 tentang Tata Naskah Dinas pada Kementerian Agama;</li>
                      <li>Keputusan Direktur Jenderal Pendidikan Islam tentang Petunjuk Teknis Asesmen Madrasah;</li>
                      <li>Surat Keputusan Kepala {{ namaMadrasah }} tentang Penetapan Panitia Pelaksana {{ namaUjianLengkap }}.</li>
                    </ol>
                  </td>
                </tr>
              </table>
            </div>

            <!-- Diktum Memutuskan -->
            <div class="mt-4 text-center font-bold text-[11pt] tracking-widest">MEMUTUSKAN:</div>

            <div class="mt-2 text-[10pt] leading-[1.65]">
              <table class="w-full border-none">
                <tr class="align-top">
                  <td class="w-24 py-1 font-semibold">Menetapkan</td>
                  <td class="w-4 py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    KEPUTUSAN KEPALA {{ namaMadrasah.toUpperCase() }} TENTANG PENETAPAN PENGAWAS RUANG {{ namaUjianLengkap.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KESATU</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Menugaskan guru-guru yang tercantum dalam Lampiran I keputusan ini sebagai Pengawas Ruang {{ namaUjianLengkap }} Tahun Pelajaran {{ selectedTapel }}.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEDUA</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Pengawas Ruang bertugas hadir tepat waktu, memeriksa kehadiran peserta, menegakkan tata tertib, menjaga integritas ujian, serta mengisi dan menandatangani Berita Acara Ruang sebagaimana matriks jadwal terlampir.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KETIGA</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Segala biaya yang timbul akibat diterbitkannya keputusan ini dibebankan pada anggaran pendapatan dan belanja madrasah yang sah.
                  </td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-semibold">KEEMPAT</td>
                  <td class="py-1 text-center font-semibold">:</td>
                  <td class="py-1 text-justify font-normal">
                    Keputusan ini mulai berlaku pada tanggal ditetapkan dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.
                  </td>
                </tr>
              </table>
            </div>
          </div>

          <!-- Tanda Tangan Halaman 1 -->
          <div class="mt-8 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-left">
              <table class="w-full border-none">
                <tr>
                  <td class="w-24 py-0.5 font-normal">Ditetapkan di</td>
                  <td class="w-3 text-center">:</td>
                  <td class="font-medium">{{ kotaPenetapan }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 font-normal">Pada tanggal</td>
                  <td class="text-center">:</td>
                  <td class="font-medium">{{ formatTanggalIndo(tanggalSk) }}</td>
                </tr>
              </table>
              <div class="mt-2 text-center">
                <p class="font-bold">Kepala Madrasah,</p>
                <div class="h-20"></div>
                <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
                <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- =============================================================== -->
        <!-- HALAMAN 2: LAMPIRAN I - DAFTAR REKAPITULASI PENGAWAS RUANG     -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-before print-break-after bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0 mb-8 print:mb-0">
          <div>
            <!-- Header Lampiran Dinas (Kanan Atas, Tanpa Kop) -->
            <div class="flex justify-end text-[9pt] leading-normal">
              <div class="w-84 text-left">
                <table class="w-full border-none">
                  <tr class="align-top">
                    <td class="w-20 font-semibold">Lampiran I</td>
                    <td class="w-2 text-center">:</td>
                    <td>Keputusan Kepala {{ namaMadrasah }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Nomor</td>
                    <td class="text-center">:</td>
                    <td>{{ nomorSk || '......./MI-B/SK/....../......' }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tanggal</td>
                    <td class="text-center">:</td>
                    <td>{{ formatTanggalIndo(tanggalSk) }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tentang</td>
                    <td class="text-center">:</td>
                    <td>Penetapan Pengawas Ruang {{ namaUjianLengkap }}</td>
                  </tr>
                </table>
              </div>
            </div>

            <!-- Garis pemisah tipis -->
            <div class="border-b border-black my-3"></div>

            <div class="mt-4 text-center leading-normal">
              <p class="font-bold text-[11pt] uppercase tracking-wide">
                DAFTAR NAMA PENGAWAS RUANG {{ namaUjianLengkap.toUpperCase() }}
              </p>
              <p class="font-bold text-[11pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}
              </p>
            </div>

            <!-- Tabel Rekap Pengawas -->
            <table class="w-full border-collapse border border-black text-[9.5pt] mt-5">
              <thead>
                <tr class="bg-gray-100 print:bg-gray-100">
                  <th class="border border-black px-2 py-2 text-center w-10 font-bold">NO</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">NAMA LENGKAP PENGAWAS</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">NIP / NPK</th>
                  <th class="border border-black px-3 py-2 text-left font-bold">JABATAN / UNIT KERJA</th>
                  <th class="border border-black px-3 py-2 text-center font-bold">TOTAL TUGAS</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(p, idx) in daftarPengawas"
                  :key="p.pengawasId"
                  class="hover:bg-zinc-50"
                >
                  <td class="border border-black px-2 py-2 text-center align-middle font-normal">{{ idx + 1 }}</td>
                  <td class="border border-black px-3 py-2 font-medium align-middle">{{ p.namaPengawas }}</td>
                  <td class="border border-black px-3 py-2 text-xs align-middle font-normal">{{ p.nip || '-' }}</td>
                  <td class="border border-black px-3 py-2 align-middle font-normal">{{ p.tugas || 'Guru' }}</td>
                  <td class="border border-black px-3 py-2 text-center font-medium align-middle">
                    {{ p.slots.length }} Sesi
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Tanda Tangan Lampiran I -->
          <div class="mt-8 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-center">
              <p class="font-normal">Ditetapkan di: {{ kotaPenetapan }}</p>
              <p class="font-normal">Pada tanggal: {{ formatTanggalIndo(tanggalSk) }}</p>
              <p class="font-bold mt-1">Kepala Madrasah,</p>
              <div class="h-20"></div>
              <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
              <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
            </div>
          </div>
        </div>

        <!-- =============================================================== -->
        <!-- HALAMAN 3: LAMPIRAN II - MATRIKS JADWAL TUGAS PENGAWASAN       -->
        <!-- =============================================================== -->
        <div class="print-page-sheet print-break-before bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0">
          <div>
            <!-- Header Lampiran II (Kanan Atas, Tanpa Kop) -->
            <div class="flex justify-end text-[9pt] leading-normal">
              <div class="w-84 text-left">
                <table class="w-full border-none">
                  <tr class="align-top">
                    <td class="w-20 font-semibold">Lampiran II</td>
                    <td class="w-2 text-center">:</td>
                    <td>Keputusan Kepala {{ namaMadrasah }}</td>
                  </tr>
                  <tr class="align-top">
                    <td class="font-semibold">Tentang</td>
                    <td class="text-center">:</td>
                    <td>Matriks Jadwal Pengawasan Ruang {{ namaUjianLengkap }}</td>
                  </tr>
                </table>
              </div>
            </div>

            <!-- Garis pemisah tipis -->
            <div class="border-b border-black my-3"></div>

            <div class="mt-4 text-center leading-normal">
              <p class="font-bold text-[11pt] uppercase tracking-wide">
                MATRIKS JADWAL TUGAS PENGAWAS RUANG {{ namaUjianLengkap.toUpperCase() }}
              </p>
              <p class="font-bold text-[11pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}
              </p>
            </div>

            <!-- Tabel Matriks Jadwal -->
            <table class="w-full border-collapse border border-black text-[9pt] mt-5">
              <thead>
                <tr class="bg-gray-100 print:bg-gray-100">
                  <th class="border border-black px-1.5 py-2 text-center w-8 font-bold">NO</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">NAMA PENGAWAS</th>
                  <th class="border border-black px-2 py-2 text-center font-bold">HARI / TANGGAL</th>
                  <th class="border border-black px-2 py-2 text-center font-bold">SESI</th>
                  <th class="border border-black px-2 py-2 text-center font-bold">WAKTU</th>
                  <th class="border border-black px-2.5 py-2 text-left font-bold">MATA PELAJARAN</th>
                  <th class="border border-black px-2 py-2 text-center font-bold">RUANG</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(p, pIdx) in daftarPengawas" :key="'jadwal-' + p.pengawasId">
                  <tr v-for="(slot, sIdx) in p.slots" :key="'slot-' + slot.id">
                    <td v-if="sIdx === 0" :rowspan="p.slots.length" class="border border-black px-1.5 py-2 text-center align-top font-normal">
                      {{ pIdx + 1 }}
                    </td>
                    <td v-if="sIdx === 0" :rowspan="p.slots.length" class="border border-black px-2.5 py-2 align-top font-medium">
                      {{ p.namaPengawas }}
                    </td>
                    <td class="border border-black px-2 py-2 text-center font-normal">{{ slot.hari }}, {{ slot.formattedDate }}</td>
                    <td class="border border-black px-2 py-2 text-center font-normal">{{ slot.namaSesi }}</td>
                    <td class="border border-black px-2 py-2 text-center whitespace-nowrap text-[8.5pt] font-normal">
                      {{ slot.jamMulai }} – {{ slot.jamSelesai }}
                    </td>
                    <td class="border border-black px-2.5 py-2 font-normal">{{ slot.namaMapel }}</td>
                    <td class="border border-black px-2 py-2 text-center font-medium">{{ slot.ruang }}</td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <!-- Tanda Tangan Lampiran II -->
          <div class="mt-8 flex justify-end text-[10pt] leading-normal">
            <div class="w-64 text-center">
              <p class="font-normal">Ditetapkan di: {{ kotaPenetapan }}</p>
              <p class="font-normal">Pada tanggal: {{ formatTanggalIndo(tanggalSk) }}</p>
              <p class="font-bold mt-1">Kepala Madrasah,</p>
              <div class="h-20"></div>
              <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
              <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </PrintPreviewLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Printer, Users } from "lucide-vue-next";
import PrintPreviewLayout from "~/components/ui/PrintPreviewLayout.vue";
import DocumentKopSurat from "~/components/document/KopSurat.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  selectedEvent,
  selectedTapel,
  madrasahData,
  kepalaMadrasahName,
  kepalaMadrasahNip,
  getCityName,
  formatJenisUjian,
  getNamaUjianLengkap,
  proctorScheduleList,
} = useJadwalUjian();

const nomorSk = ref("");
const tanggalSk = ref(new Date().toISOString().slice(0, 10));
const customNamaUjian = ref("");

const defaultNamaUjian = computed(() => {
  if (!selectedEvent.value) return "Asesmen";
  return getNamaUjianLengkap(selectedEvent.value);
});

const namaUjianLengkap = computed(() => {
  return customNamaUjian.value.trim() || defaultNamaUjian.value;
});

const namaMadrasah = computed(() => {
  return madrasahData.value?.nama_madrasah || "MI NW Penyenggir";
});

const kotaPenetapan = computed(() => {
  return getCityName.value || "Penyenggir";
});

const daftarPengawas = computed(() => {
  return proctorScheduleList.value || [];
});

const formatTanggalIndo = (dateStr: string) => {
  if (!dateStr) return "............................";
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const handlePrint = () => {
  window.print();
};

// Storage Persistence
const STORAGE_KEY = "sopokdate_admin_ujian_sk_pengawas";

const saveToStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allData = stored ? JSON.parse(stored) : {};
    allData[selectedEvent.value.id] = {
      nomorSk: nomorSk.value,
      tanggalSk: tanggalSk.value,
      customNamaUjian: customNamaUjian.value,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (err) {
    console.error("Gagal simpan storage:", err);
  }
};

const loadFromStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const allData = JSON.parse(stored);
      const data = allData[selectedEvent.value.id];
      if (data) {
        nomorSk.value = data.nomorSk || "";
        tanggalSk.value = data.tanggalSk || new Date().toISOString().slice(0, 10);
        customNamaUjian.value = data.customNamaUjian || "";
        return;
      }
    }
  } catch (err) {
    console.error("Gagal load storage:", err);
  }
  nomorSk.value = "";
  tanggalSk.value = new Date().toISOString().slice(0, 10);
  customNamaUjian.value = "";
};

watch([nomorSk, tanggalSk, customNamaUjian], saveToStorage);
watch(() => selectedEvent.value?.id, () => {
  customNamaUjian.value = "";
  loadFromStorage();
}, { immediate: true });
</script>

<style scoped>
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}
</style>
