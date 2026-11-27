<template>
  <PrintPreviewLayout
    config-title="Pengaturan Daftar Hadir"
    :preview-title="`Pratinjau ${jenisDaftar === 'siswa' ? 'Daftar Hadir Siswa & Berita Acara' : 'Daftar Hadir Pengawas Ruang'}`"
    :paper-format="jenisDaftar === 'siswa' ? `${lembarDaftarHadirList.length} Dokumen (A4)` : `${lembarPengawasHarianList.length} Dokumen (A4)`"
    config-tab-label="Atur Daftar Hadir"
    preview-tab-label="Pratinjau Dokumen"
  >
    <!-- Slot Konfigurasi (Kiri) -->
    <template #config>
      <div class="space-y-4">
        <!-- Target Dokumen -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Target Dokumen</label>
          <div class="grid grid-cols-2 p-1 rounded-lg border theme-border theme-bg">
            <button
              type="button"
              @click="jenisDaftar = 'siswa'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="jenisDaftar === 'siswa'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Hadir Siswa
            </button>
            <button
              type="button"
              @click="jenisDaftar = 'pengawas'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="jenisDaftar === 'pengawas'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Hadir Pengawas
            </button>
          </div>
        </div>

        <!-- Konfigurasi Khusus Hadir Siswa -->
        <template v-if="jenisDaftar === 'siswa'">
          <!-- Mode Sumber Data (Dari Jadwal vs Manual) -->
          <div v-if="eventDetails.length > 0" class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Sumber Data Dokumen</label>
            <div class="grid grid-cols-2 p-1 rounded-lg border theme-border theme-bg">
              <button
                type="button"
                @click="modeSumber = 'jadwal'"
                class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
                :class="modeSumber === 'jadwal'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'theme-text-secondary hover:theme-text'"
              >
                Jadwal Ujian
              </button>
              <button
                type="button"
                @click="modeSumber = 'manual'"
                class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
                :class="modeSumber === 'manual'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'theme-text-secondary hover:theme-text'"
              >
                Form Manual
              </button>
            </div>
          </div>

          <!-- Opsi 1: Otomatis dari Jadwal Terplot -->
          <template v-if="modeSumber === 'jadwal' && eventDetails.length > 0">
            <!-- Filter Tanggal Pelaksanaan -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Hari / Tanggal Ujian</label>
              <UiSearchableSelect
                v-model="filterTanggalJadwal"
                :options="tanggalJadwalOptions"
                placeholder="Pilih Tanggal..."
                search-placeholder="Cari tanggal..."
              />
            </div>

            <!-- Filter Sesi / Mapel -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Sesi & Mata Pelajaran</label>
              <UiSearchableSelect
                v-model="filterSesiJadwal"
                :options="sesiJadwalOptions"
                placeholder="Semua Sesi"
                search-placeholder="Cari sesi / mapel..."
              />
            </div>

            <!-- Filter Rombel / Kelas -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Rombel / Kelas</label>
              <UiSearchableSelect
                v-model="filterKelasJadwal"
                :options="kelasJadwalOptions"
                placeholder="Semua Kelas Terjadwal"
                search-placeholder="Cari kelas..."
              />
            </div>
          </template>

          <!-- Opsi 2: Manual / Jika Belum Ada Jadwal Diplot -->
          <template v-else>
            <div v-if="eventDetails.length === 0" class="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs space-y-1">
              <p class="font-semibold flex items-center gap-1.5">
                <AlertCircle class="w-4 h-4 shrink-0 text-amber-500" />
                Jadwal Belum Diplot
              </p>
              <p class="text-[11px] leading-relaxed">
                Agenda ini belum memiliki plot jadwal. Silakan atur di menu
                <NuxtLink to="/jadwal/ujian" class="underline font-semibold text-emerald-600 dark:text-emerald-400">Jadwal Ujian</NuxtLink>
                atau isi keterangan manual di bawah ini.
              </p>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Pilih Rombel / Kelas</label>
              <UiSearchableSelect
                v-model="filterKelasJadwal"
                :options="kelasJadwalOptions"
                placeholder="Semua Kelas"
                search-placeholder="Cari kelas..."
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Mata Pelajaran (Manual)</label>
              <input
                v-model="manualMapel"
                type="text"
                placeholder="Contoh: Matematika"
                class="w-full h-9 px-3 rounded-lg border theme-border theme-bg text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Hari / Tanggal (Manual)</label>
              <input
                v-model="manualHariTanggal"
                type="text"
                placeholder="Contoh: Senin, 24 Maret 2026"
                class="w-full h-9 px-3 rounded-lg border theme-border theme-bg text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-semibold theme-text-secondary">Sesi / Waktu (Manual)</label>
              <input
                v-model="manualWaktu"
                type="text"
                placeholder="Contoh: Sesi 1 (07.30 - 09.00 WITA)"
                class="w-full h-9 px-3 rounded-lg border theme-border theme-bg text-xs outline-none focus:border-emerald-500"
              />
            </div>
          </template>
        </template>

        <!-- Filter Khusus Hadir Pengawas -->
        <template v-else>
          <div class="space-y-1.5">
            <label class="text-xs font-semibold theme-text-secondary">Pilih Hari / Tanggal Cetak</label>
            <UiSearchableSelect
              v-model="filterTanggalPengawas"
              :options="tanggalFilterOptions"
              placeholder="Semua Hari"
              search-placeholder="Cari hari / tanggal..."
            />
            <p class="text-[11px] theme-text-muted">
              Pilih tanggal tertentu untuk cetak harian, atau pilih 'Semua Hari' untuk mencetak seluruh hari sekaligus.
            </p>
          </div>
        </template>

        <!-- Pilihan Kerapian / Layout Cetak Khusus Siswa -->
        <div v-if="jenisDaftar === 'siswa'" class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Kerapian Layout Cetak</label>
          <div class="grid grid-cols-2 p-1 rounded-lg border theme-border theme-bg">
            <button
              type="button"
              @click="modeKepadatan = 'auto'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="modeKepadatan === 'auto'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
              title="Jika siswa lebih dari 20-an, berita acara & tanda tangan otomatis lanjut ke halaman berikutnya secara utuh dan rapi"
            >
              Standar (Lanjut Hal.)
            </button>
            <button
              type="button"
              @click="modeKepadatan = 'compact'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="modeKepadatan === 'compact'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
              title="Padatkan baris tabel & jarak agar muat 1 lembar A4 (ideal untuk 20-25 siswa)"
            >
              Padatkan 1 Lembar
            </button>
          </div>
          <p class="text-[11px] theme-text-muted leading-relaxed">
            <template v-if="modeKepadatan === 'compact'">
              Format dirampingkan proporsional agar hingga ~25 siswa muat dalam 1 halaman A4.
            </template>
            <template v-else>
              Berita acara & tanda tangan menyatu utuh (anti-potong) saat lanjut ke halaman berikutnya jika siswa lebih dari 20.
            </template>
          </p>
        </div>

        <!-- Info Ringkasan Dokumen -->
        <div class="p-3.5 rounded-xl border theme-border theme-bg space-y-2 text-xs">
          <div v-if="jenisDaftar === 'siswa'" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="theme-text-secondary">Dokumen Ditampilkan:</span>
              <span class="font-bold theme-text-heading text-emerald-600 dark:text-emerald-400">
                {{ lembarDaftarHadirList.length }} Lembar A4
              </span>
            </div>
            <div v-if="lembarDaftarHadirList.length > 0 && modeSumber === 'jadwal'" class="text-[11px] theme-text-muted space-y-0.5 pt-1 border-t theme-border">
              <p v-if="lembarDaftarHadirList[0]?.namaMapel"><span class="font-medium theme-text">Mapel:</span> {{ lembarDaftarHadirList[0].namaMapel }}</p>
              <p v-if="lembarDaftarHadirList[0]?.hariTanggal"><span class="font-medium theme-text">Tanggal:</span> {{ lembarDaftarHadirList[0].hariTanggal }}</p>
              <p v-if="lembarDaftarHadirList[0]?.waktuSesi"><span class="font-medium theme-text">Waktu:</span> {{ lembarDaftarHadirList[0].waktuSesi }}</p>
            </div>
            <p v-else class="text-[11px] theme-text-muted leading-relaxed">
              Tiap rombel dicetak lengkap dengan form Berita Acara Ruang pada lembar A4 tersendiri.
            </p>
          </div>

          <div v-else class="space-y-1.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="theme-text-secondary">Dokumen Ditampilkan:</span>
              <span class="font-bold theme-text-heading text-emerald-600 dark:text-emerald-400">
                {{ lembarPengawasHarianList.length }} Lembar A4
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="theme-text-secondary">Pilihan Hari:</span>
              <span class="font-semibold theme-text-heading truncate max-w-42 text-right">
                {{ filterTanggalPengawas === 'all' ? 'Semua Hari' : selectedTanggalLabel }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="theme-text-secondary">Total Pengawas:</span>
              <span class="font-bold theme-text-heading">{{ totalPengawasCount }} Guru</span>
            </div>
            <p class="text-[11px] theme-text-muted leading-relaxed pt-1 border-t theme-border">
              Daftar hadir pengawas dicetak per hari memuat ruang, sesi, mata pelajaran, dan tanda tangan pengawas.
            </p>
          </div>
        </div>

        <!-- Tombol Cetak -->
        <button
          type="button"
          @click="handlePrint"
          class="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak {{ jenisDaftar === 'siswa' ? `Daftar Hadir (${lembarDaftarHadirList.length} Lembar)` : `Daftar Hadir Pengawas (${lembarPengawasHarianList.length} Lembar)` }}</span>
        </button>
      </div>
    </template>

    <!-- Slot Pratinjau Dokumen (Kanan) -->
    <template #preview>
      <!-- ======================================================================= -->
      <!-- 1. DAFTAR HADIR SISWA & BERITA ACARA RUANG                              -->
      <!-- ======================================================================= -->
      <template v-if="jenisDaftar === 'siswa'">
        <!-- Empty State -->
        <div
          v-if="lembarDaftarHadirList.length === 0"
          class="text-center py-16 px-6 space-y-3 print:hidden"
        >
          <ClipboardList class="w-12 h-12 mx-auto theme-text-muted" />
          <p class="theme-text-heading font-semibold text-sm">Tidak Ada Dokumen Sesuai Filter</p>
          <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
            Tidak ditemukan jadwal ujian pada kombinasi tanggal, sesi, atau kelas yang dipilih. Coba sesuaikan filter di panel konfigurasi.
          </p>
        </div>

        <!-- Area Dokumen Cetak Real-Time (id="print-area") -->
        <div v-else id="print-area" class="space-y-8 print:space-y-0 w-fit mx-auto print:w-full print:m-0 print:p-0 print:block">
          <div
            v-for="(lembar, lIdx) in lembarDaftarHadirList"
            :key="lembar.id"
            :class="{
              'print-break-after': lIdx < lembarDaftarHadirList.length - 1,
              'print-break-before': lIdx > 0
            }"
            class="print-page-sheet bg-white text-black font-sans antialiased mx-auto p-5 sm:p-8 md:p-10 shadow-2xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] shrink-0 min-h-[297mm] flex flex-col justify-between mb-8 print:mb-0"
          >
            <div>
              <!-- Kop Madrasah Resmi -->
              <DocumentKopSurat />

              <!-- Judul Dokumen -->
              <div class="text-center leading-tight" :class="modeKepadatan === 'compact' ? 'mt-3 mb-1' : 'mt-4'">
                <p class="font-bold uppercase tracking-wide" :class="modeKepadatan === 'compact' ? 'text-[11pt]' : 'text-[12pt]'">
                  DAFTAR HADIR PESERTA UJIAN & BERITA ACARA
                </p>
                <p class="font-bold uppercase mt-0.5" :class="modeKepadatan === 'compact' ? 'text-[10pt]' : 'text-[11pt]'">{{ namaUjianLengkap.toUpperCase() }}</p>
                <p class="font-bold uppercase" :class="modeKepadatan === 'compact' ? 'text-[10pt]' : 'text-[11pt]'">{{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}</p>
              </div>

              <!-- Metadata Ujian Ruang Terhubung dengan Jadwal -->
              <div class="border border-black leading-normal" :class="modeKepadatan === 'compact' ? 'mt-2.5 p-2 text-[8.5pt]' : 'mt-3.5 p-2.5 text-[9pt]'">
                <div class="grid grid-cols-2 gap-x-6 gap-y-1.5">
                  <div class="flex">
                    <span class="w-28 font-medium">Mata Pelajaran</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-bold flex-1 border-b border-dotted border-black/40">{{ lembar.namaMapel || '...................................................' }}</span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Kelas / Ruang</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-semibold flex-1 border-b border-dotted border-black/40">{{ lembar.namaKelas }}<template v-if="lembar.ruang"> / {{ lembar.ruang }}</template></span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Hari / Tanggal</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-medium flex-1 border-b border-dotted border-black/40">{{ lembar.hariTanggal || '...................................................' }}</span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Sesi / Waktu</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-medium flex-1 border-b border-dotted border-black/40">{{ lembar.waktuSesi || '....... WITA s.d ....... WITA' }}</span>
                  </div>
                </div>
              </div>

              <!-- Tabel Daftar Hadir Resmi Siswa (Format Zik-Zak Tanpa Garis Tengah) -->
              <table class="w-full border-collapse border border-black text-[8.5pt] mt-3">
                <thead>
                  <tr class="bg-gray-100 print:bg-gray-100">
                    <th class="border border-black px-1.5 py-1.5 text-center w-8 font-semibold">NO</th>
                    <th class="border border-black px-2 py-1.5 text-center w-24 font-semibold">NISN</th>
                    <th class="border border-black px-3 py-1.5 text-left font-semibold">NAMA LENGKAP SISWA</th>
                    <th class="border border-black px-2 py-1.5 text-center w-48 font-semibold">TANDA TANGAN</th>
                    <th class="border border-black px-2 py-1.5 text-center w-20 font-semibold">KET</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(siswa, sIdx) in lembar.siswaList"
                    :key="siswa.id || sIdx"
                    class="hover:bg-zinc-50"
                  >
                    <td class="border border-black px-1.5 text-center font-normal" :class="modeKepadatan === 'compact' ? 'py-1 text-[8pt]' : 'py-1.25 text-[8.5pt]'">{{ sIdx + 1 }}</td>
                    <td class="border border-black px-2 text-center" :class="modeKepadatan === 'compact' ? 'py-1 text-[7.5pt]' : 'py-1.25 text-[8pt]'">{{ siswa.nisn || '-' }}</td>
                    <td class="border border-black px-3 font-normal uppercase" :class="modeKepadatan === 'compact' ? 'py-1 text-[8pt]' : 'py-1.25 text-[8.5pt]'">{{ siswa.nama || siswa.nama_lengkap || '-' }}</td>
                    <!-- Kolom Tanda Tangan Zik-Zak Bersatu (Tanpa Garis Tengah) -->
                    <td class="border border-black px-3 align-middle" :class="modeKepadatan === 'compact' ? 'py-0.5 h-6 text-[8pt]' : 'py-1 h-6.5 text-[8.5pt]'">
                      <span v-if="(sIdx + 1) % 2 === 1" class="font-normal">{{ sIdx + 1 }}.</span>
                      <span v-else class="inline-block pl-16 font-normal">{{ sIdx + 1 }}.</span>
                    </td>
                    <td class="border border-black px-2 text-center text-[8pt]" :class="modeKepadatan === 'compact' ? 'py-1' : 'py-1.25'"></td>
                  </tr>

                  <!-- Baris kosong cadangan jika belum ada data siswa -->
                  <template v-if="lembar.siswaList.length === 0">
                    <tr v-for="n in 20" :key="'empty-' + n">
                      <td class="border border-black px-1.5 text-center font-normal" :class="modeKepadatan === 'compact' ? 'py-1 text-[8pt]' : 'py-1.25 text-[8.5pt]'">{{ n }}</td>
                      <td class="border border-black px-2 text-center" :class="modeKepadatan === 'compact' ? 'py-1 text-[7.5pt]' : 'py-1.25 text-[8pt]'"></td>
                      <td class="border border-black px-3" :class="modeKepadatan === 'compact' ? 'py-1 text-[8pt]' : 'py-1.25 text-[8.5pt]'"></td>
                      <td class="border border-black px-3 align-middle" :class="modeKepadatan === 'compact' ? 'py-0.5 h-6 text-[8pt]' : 'py-1 h-6.5 text-[8.5pt]'">
                        <span v-if="n % 2 === 1" class="font-normal">{{ n }}.</span>
                        <span v-else class="inline-block pl-16 font-normal">{{ n }}.</span>
                      </td>
                      <td class="border border-black px-2 text-center" :class="modeKepadatan === 'compact' ? 'py-1' : 'py-1.25'"></td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>

            <!-- Bagian Akhir: Berita Acara & Tanda Tangan Pengawas (Menyatu, Anti-Potong Halaman) -->
            <div class="berita-acara-block mt-4 break-inside-avoid print:break-inside-avoid" style="page-break-inside: avoid; break-inside: avoid;">
              <!-- Formulir Berita Acara Pelaksanaan Ujian -->
              <div class="border border-black p-2.5 text-[8.5pt] leading-normal" :class="modeKepadatan === 'compact' ? 'p-2 text-[8pt]' : 'p-2.5 text-[8.5pt]'">
                <p class="font-bold text-center uppercase tracking-wide mb-1.5" :class="modeKepadatan === 'compact' ? 'mb-1 text-[8pt]' : 'mb-1.5 text-[8.5pt]'">
                  BERITA ACARA PELAKSANAAN UJIAN RUANG
                </p>
                <table class="w-full border-none">
                  <tr>
                    <td class="w-56 py-0.5">Jumlah peserta yang seharusnya hadir</td>
                    <td class="w-3 text-center">:</td>
                    <td class="font-semibold">{{ lembar.siswaList.length || '........' }} orang</td>
                  </tr>
                  <tr>
                    <td class="py-0.5">Jumlah peserta yang hadir</td>
                    <td class="w-3 text-center">:</td>
                    <td>.............. orang</td>
                  </tr>
                  <tr>
                    <td class="py-0.5">Jumlah peserta yang tidak hadir</td>
                    <td class="w-3 text-center">:</td>
                    <td>
                      .............. orang &emsp; (Sakit: ...... &bull; Izin: ...... &bull; Alpa: ......)
                    </td>
                  </tr>
                  <tr class="align-top">
                    <td class="w-56 pt-1.5 pb-1 font-medium">Catatan kejadian penting selama ujian</td>
                    <td class="w-3 pt-1.5 pb-1 text-center">:</td>
                    <td class="pt-1.5 pb-1">
                      <div :class="modeKepadatan === 'compact' ? 'space-y-3 pt-0.5' : 'space-y-4 pt-1'">
                        <div class="border-b border-dotted border-black w-full min-h-3.5"></div>
                        <div class="border-b border-dotted border-black w-full min-h-3.5"></div>
                        <div v-if="modeKepadatan !== 'compact'" class="border-b border-dotted border-black w-full min-h-3.5"></div>
                      </div>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Tanda Tangan Pengawas Ruang (Cukup 1 Sesuai Data Jadwal Ujian, Tanpa NIP) -->
              <div class="flex justify-end text-[9.5pt] leading-tight" :class="modeKepadatan === 'compact' ? 'mt-3 text-[9pt]' : 'mt-5 text-[9.5pt]'">
                <div class="text-center w-64">
                  <p class="font-semibold">Pengawas Ruang,</p>
                  <div :class="modeKepadatan === 'compact' ? 'h-12' : 'h-16'" class="flex items-end justify-center">
                    <!-- Ruang tanda tangan -->
                  </div>
                  <p class="font-bold">( {{ formatNamaGelar(lembar.pengawas1Nama) || '....................................................' }} )</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ======================================================================= -->
      <!-- 2. DAFTAR HADIR PENGAWAS RUANG UJIAN (PER HARI)                         -->
      <!-- ======================================================================= -->
      <template v-else>
        <!-- Empty State -->
        <div
          v-if="lembarPengawasHarianList.length === 0"
          class="text-center py-16 px-6 space-y-3 print:hidden"
        >
          <Users class="w-12 h-12 mx-auto theme-text-muted" />
          <p class="theme-text-heading font-semibold text-sm">Belum Ada Pengawas atau Tanggal Ujian</p>
          <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
            Susun agenda, rentang tanggal pelaksanaan, dan tugaskan pengawas terlebih dahulu di halaman
            <NuxtLink to="/jadwal/ujian" class="text-emerald-500 hover:underline font-semibold">Jadwal Ujian</NuxtLink>.
          </p>
        </div>

        <!-- Area Dokumen Cetak Real-Time (id="print-area") -->
        <div
          v-else
          id="print-area"
          class="space-y-8 print:space-y-0 w-fit mx-auto print:w-full print:m-0 print:p-0 print:block"
        >
          <div
            v-for="(lembar, pIdx) in lembarPengawasHarianList"
            :key="lembar.dateStr"
            :class="{
              'print-break-after': pIdx < lembarPengawasHarianList.length - 1,
              'print-break-before': pIdx > 0
            }"
            class="print-page-sheet bg-white text-black font-sans antialiased mx-auto p-5 sm:p-8 md:p-10 shadow-2xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] shrink-0 min-h-[297mm] flex flex-col justify-between mb-8 print:mb-0"
          >
            <div>
              <!-- Kop Madrasah Resmi -->
              <DocumentKopSurat />

              <!-- Judul Dokumen -->
              <div class="mt-4 text-center leading-tight">
                <p class="font-bold text-[12pt] uppercase tracking-wide">
                  DAFTAR HADIR PENGAWAS RUANG UJIAN
                </p>
                <p class="font-bold text-[11pt] uppercase mt-0.5">{{ namaUjianLengkap.toUpperCase() }}</p>
                <p class="font-bold text-[11pt] uppercase">{{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}</p>
              </div>

              <!-- Metadata Hari Pelaksanaan -->
              <div class="border border-black mt-3.5 p-2.5 text-[9pt] leading-normal">
                <div class="grid grid-cols-2 gap-x-6 gap-y-1">
                  <div class="flex">
                    <span class="w-28 font-medium">Hari / Tanggal</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-bold flex-1">{{ lembar.hariTanggal }}</span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Tahun Pelajaran</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-medium flex-1">{{ selectedTapel }}</span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Agenda Ujian</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-medium flex-1">{{ namaUjianLengkap }}</span>
                  </div>
                  <div class="flex">
                    <span class="w-28 font-medium">Jumlah Tugas</span>
                    <span class="w-3 text-center">:</span>
                    <span class="font-semibold flex-1">{{ lembar.slots.length }} Sesi Pengawasan</span>
                  </div>
                </div>
              </div>

              <!-- Tabel Daftar Hadir Pengawas Harian -->
              <table class="w-full border-collapse border border-black text-[9pt] mt-3">
                <thead>
                  <tr class="bg-gray-100 print:bg-gray-100">
                    <th class="border border-black px-1.5 py-2 text-center w-8 font-bold">NO</th>
                    <th class="border border-black px-2.5 py-2 text-left font-bold">NAMA LENGKAP PENGAWAS</th>
                    <th class="border border-black px-1.5 py-2 text-center w-20 font-bold">RUANG</th>
                    <th class="border border-black px-1.5 py-2 text-center w-28 font-bold">SESI / WAKTU</th>
                    <th class="border border-black px-2.5 py-2 text-left font-bold">MATA PELAJARAN</th>
                    <th class="border border-black px-2 py-2 text-center w-36 font-bold">TANDA TANGAN</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(slot, sIdx) in lembar.slots"
                    :key="slot.id || sIdx"
                    class="hover:bg-zinc-50"
                  >
                    <td
                      class="border border-black px-1.5 text-center align-middle font-normal"
                      :class="lembar.slots.length > 14 ? 'py-1 text-[8pt]' : 'py-2 text-[8.5pt]'"
                    >
                      {{ sIdx + 1 }}
                    </td>
                    <td
                      class="border border-black px-2.5 align-middle"
                      :class="lembar.slots.length > 14 ? 'py-1' : 'py-2'"
                    >
                      <p v-if="slot.namaPengawas" class="font-medium" :class="lembar.slots.length > 14 ? 'text-[8pt]' : 'text-[8.5pt]'">
                        {{ formatNamaGelar(slot.namaPengawas) }}
                      </p>
                      <p v-else class="text-zinc-400 font-mono text-[8pt] print:text-black">
                        ....................................................
                      </p>
                      <p v-if="slot.idPegawai && slot.idPegawai !== '-'" class="text-[7.5pt] text-zinc-600 print:text-black">
                        {{ slot.idLabel }}. {{ slot.idPegawai }}
                      </p>
                    </td>
                    <td
                      class="border border-black px-1.5 text-center align-middle font-semibold"
                      :class="lembar.slots.length > 14 ? 'py-1 text-[8pt]' : 'py-2 text-[8.5pt]'"
                    >
                      {{ slot.ruang }}
                    </td>
                    <td
                      class="border border-black px-1.5 text-center align-middle"
                      :class="lembar.slots.length > 14 ? 'py-1 text-[8pt]' : 'py-2 text-[8.5pt]'"
                    >
                      <p class="font-medium">{{ slot.namaSesi }}</p>
                      <p v-if="slot.jamMulai" class="text-[7.5pt] text-zinc-600 print:text-black whitespace-nowrap">
                        {{ slot.jamMulai }} – {{ slot.jamSelesai }}
                      </p>
                    </td>
                    <td
                      class="border border-black px-2.5 align-middle font-normal"
                      :class="lembar.slots.length > 14 ? 'py-1 text-[8pt]' : 'py-2 text-[8.5pt]'"
                    >
                      {{ slot.namaMapel || '-' }}
                    </td>
                    <!-- Kolom Tanda Tangan (Nomor Rata Kiri) -->
                    <td
                      class="border border-black px-2.5 align-middle text-left"
                      :class="lembar.slots.length > 14 ? 'py-1 h-7 text-[8pt]' : 'py-1.5 h-8 text-[8.5pt]'"
                    >
                      <span class="font-normal">{{ sIdx + 1 }}.</span>
                    </td>
                  </tr>

                  <!-- Baris kosong cadangan jika belum ada jadwal di hari ini -->
                  <template v-if="lembar.slots.length === 0">
                    <tr v-for="n in 10" :key="'empty-p-' + n">
                      <td class="border border-black px-1.5 py-2 text-center font-normal text-[8.5pt]">{{ n }}</td>
                      <td class="border border-black px-2.5 py-2 text-zinc-400 font-mono text-[8pt] print:text-black">....................................................</td>
                      <td class="border border-black px-1.5 py-2 text-center text-zinc-400 font-mono text-[8pt] print:text-black">Ruang ....</td>
                      <td class="border border-black px-1.5 py-2 text-center text-zinc-400 font-mono text-[8pt] print:text-black">Sesi ....</td>
                      <td class="border border-black px-2.5 py-2 text-zinc-400 font-mono text-[8pt] print:text-black">...................................</td>
                      <td class="border border-black px-2.5 py-1.5 align-middle text-left h-8 text-[8.5pt]">
                        <span class="font-normal">{{ n }}.</span>
                      </td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>

            <!-- Tanda Tangan Pengesahan (Ketua Panitia & Kepala Madrasah) -->
            <div
              class="mt-6 flex justify-between items-start text-[9.5pt] leading-tight break-inside-avoid print:break-inside-avoid"
              :class="lembar.slots.length > 14 ? 'mt-4' : 'mt-6'"
            >
              <div class="w-64 text-center">
                <p class="font-normal">Mengetahui,</p>
                <p class="font-bold">Ketua Panitia Ujian,</p>
                <div :class="lembar.slots.length > 14 ? 'h-14' : 'h-18'"></div>
                <p class="font-bold">{{ formatNamaGelar(namaKetuaPanitia) || '( .................................................... )' }}</p>
                <p v-if="idKetuaPanitia" class="text-[8.5pt]">{{ labelIdKetuaPanitia }}. {{ idKetuaPanitia }}</p>
                <p v-else class="text-[8.5pt]">NUPTK/PegID. ....................................................</p>
              </div>

              <div class="w-64 text-center">
                <p class="font-normal">{{ kotaPenetapan }}, {{ lembar.formattedDate || formatTanggalSekarang }}</p>
                <p class="font-bold">Kepala Madrasah,</p>
                <div :class="lembar.slots.length > 14 ? 'h-14' : 'h-18'"></div>
                <p class="font-bold">{{ formatNamaGelar(kepalaMadrasahName) }}</p>
                <p v-if="kepalaMadrasahId" class="text-[8.5pt]">{{ kepalaMadrasahIdLabel }}. {{ kepalaMadrasahId }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </template>
  </PrintPreviewLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { ClipboardList, Printer, Users, AlertCircle } from "lucide-vue-next";
import PrintPreviewLayout from "~/components/ui/PrintPreviewLayout.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import DocumentKopSurat from "~/components/document/KopSurat.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";
import { fetchFromApi } from "~/utils/api";
import { formatNamaGelar } from "~/utils/formatName";

const {
  selectedEventId,
  selectedEvent,
  selectedTapel,
  kelasList,
  madrasahData,
  kepalaMadrasahName,
  kepalaMadrasahNip,
  kepalaMadrasahId,
  kepalaMadrasahIdLabel,
  getCityName,
  formatJenisUjian,
  getNamaUjianLengkap,
  proctorScheduleList,
  examDateList,
  detailData,
  currentEventSesiList,
  kurikulumData,
  gtkList,
  getPengawasName,
  getGtkId,
  getGtkIdLabel,
} = useJadwalUjian();

// Mode Tab
const jenisDaftar = ref<"siswa" | "pengawas">("siswa");

// Mode Kerapian Layout Cetak (Khusus Siswa)
const modeKepadatan = ref<"auto" | "compact">("auto");
const DENSITY_STORAGE_KEY = "sopokdate_admin_ujian_hadir_kepadatan";

if (typeof window !== "undefined") {
  try {
    const savedDensity = localStorage.getItem(DENSITY_STORAGE_KEY);
    if (savedDensity === "compact" || savedDensity === "auto") {
      modeKepadatan.value = savedDensity;
    }
  } catch {}
}

watch(modeKepadatan, (val) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, val);
    } catch {}
  }
});

// Mode Sumber Data
const modeSumber = ref<"jadwal" | "manual">("jadwal");

// Filter Jadwal (Siswa)
const filterTanggalJadwal = ref<string>("all");
const filterSesiJadwal = ref<string>("all");
const filterKelasJadwal = ref<string>("all");

// Filter Pengawas
const filterTanggalPengawas = ref<string>("all");

// Field Manual (jika belum ada jadwal diplot)
const manualMapel = ref("");
const manualHariTanggal = ref("");
const manualWaktu = ref("");
const manualRuang = ref("");
const manualPengawas = ref("");

// State Siswa
const siswaList = ref<any[]>([]);

// Header Computed
const namaUjianLengkap = computed(() => {
  if (!selectedEvent.value) return "Asesmen";
  return getNamaUjianLengkap(selectedEvent.value);
});

const namaMadrasah = computed(() => {
  return madrasahData.value?.nama_madrasah || "MI NW Penyenggir";
});

const kotaPenetapan = computed(() => {
  return getCityName.value || "Penyenggir";
});

const formatTanggalSekarang = computed(() => {
  const d = new Date();
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
});

// Helper Lookup Nama Mapel
const getMapelName = (mapelId: any): string => {
  if (!mapelId) return "";
  const k = (kurikulumData.value || []).find((item: any) => Number(item.id) === Number(mapelId));
  return k?.nama_mapel || k?.mata_pelajaran || (mapelId ? `Mapel ${mapelId}` : "");
};

// Detail Jadwal Milik Agenda Ujian Terpilih
const eventDetails = computed(() => {
  if (!selectedEvent.value) return [];
  const evId = Number(selectedEvent.value.id);
  return (detailData.value || []).filter((d: any) => Number(d.event_id) === evId);
});

// Opsi Filter Tanggal Jadwal
const tanggalJadwalOptions = computed(() => {
  const dates = Array.from(
    new Set(eventDetails.value.map((d: any) => d.tanggal).filter(Boolean))
  ).sort();

  const opts = [{ label: "Semua Tanggal Pelaksanaan", value: "all" }];
  dates.forEach((dateStr) => {
    const dateObj = new Date(dateStr);
    const hari = dateObj.toLocaleDateString("id-ID", { weekday: "long" });
    const formatted = dateObj.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    opts.push({ label: `${hari}, ${formatted}`, value: dateStr });
  });
  return opts;
});

// Opsi Filter Sesi & Mapel Berdasarkan Tanggal
const sesiJadwalOptions = computed(() => {
  let list = eventDetails.value;
  if (filterTanggalJadwal.value !== "all") {
    list = list.filter((d: any) => d.tanggal === filterTanggalJadwal.value);
  }

  const sesiMap = new Map<number, { sesiId: number; label: string; mapelList: string[] }>();
  list.forEach((d: any) => {
    const sId = Number(d.sesi_id);
    if (!sId) return;
    const sObj = (currentEventSesiList.value || []).find((s: any) => Number(s.id) === sId);
    const jam = sObj?.jam_mulai && sObj?.jam_selesai ? ` (${sObj.jam_mulai} - ${sObj.jam_selesai})` : "";
    const sesiName = sObj?.nama_sesi || `Sesi ${sId}`;

    if (!sesiMap.has(sId)) {
      sesiMap.set(sId, { sesiId: sId, label: `${sesiName}${jam}`, mapelList: [] });
    }
    const mapelName = d.nama_mapel || getMapelName(d.mapel_id);
    if (mapelName && !sesiMap.get(sId)!.mapelList.includes(mapelName)) {
      sesiMap.get(sId)!.mapelList.push(mapelName);
    }
  });

  const opts = [{ label: "Semua Sesi & Mapel", value: "all" }];
  Array.from(sesiMap.values())
    .sort((a, b) => a.sesiId - b.sesiId)
    .forEach((s) => {
      const mapelStr = s.mapelList.length > 0 ? ` • ${s.mapelList.slice(0, 2).join(", ")}${s.mapelList.length > 2 ? '...' : ''}` : "";
      opts.push({ label: `${s.label}${mapelStr}`, value: String(s.sesiId) });
    });
  return opts;
});

// Opsi Filter Kelas / Rombel Berdasarkan Tanggal & Sesi
const kelasJadwalOptions = computed(() => {
  let list = eventDetails.value;
  if (filterTanggalJadwal.value !== "all") {
    list = list.filter((d: any) => d.tanggal === filterTanggalJadwal.value);
  }
  if (filterSesiJadwal.value !== "all") {
    list = list.filter((d: any) => Number(d.sesi_id) === Number(filterSesiJadwal.value));
  }

  const activeClassIds = Array.from(new Set(list.map((d: any) => String(d.kelas_id)).filter(Boolean)));
  const opts = [{ label: "Semua Kelas Terjadwal", value: "all" }];

  (kelasList.value || []).forEach((k: any) => {
    if (activeClassIds.length === 0 || activeClassIds.includes(String(k.id_kelas))) {
      opts.push({ label: k.nama_kelas || k.id_kelas, value: String(k.id_kelas) });
    }
  });
  return opts;
});

// Watcher untuk mengatur filter default saat data jadwal siap
watch(
  () => eventDetails.value,
  (details) => {
    if (details.length > 0) {
      modeSumber.value = "jadwal";
      if (filterTanggalJadwal.value === "all" || !tanggalJadwalOptions.value.some((o) => o.value === filterTanggalJadwal.value)) {
        if (tanggalJadwalOptions.value.length > 1) {
          filterTanggalJadwal.value = tanggalJadwalOptions.value[1].value;
        }
      }
    }
  },
  { immediate: true }
);

// Jika filter tanggal berubah, sesuaikan sesi default
watch(
  () => filterTanggalJadwal.value,
  () => {
    const sOpts = sesiJadwalOptions.value;
    if (sOpts.length > 1 && filterTanggalJadwal.value !== "all") {
      filterSesiJadwal.value = sOpts[1].value;
    } else {
      filterSesiJadwal.value = "all";
    }
  }
);

// List Lembar Dokumen Daftar Hadir yang Ditampilkan di Preview & Cetak
const lembarDaftarHadirList = computed(() => {
  // 1. Mode Jadwal Terplot
  if (modeSumber.value === "jadwal" && eventDetails.value.length > 0) {
    let filteredSlots = eventDetails.value;

    if (filterTanggalJadwal.value !== "all") {
      filteredSlots = filteredSlots.filter((d: any) => d.tanggal === filterTanggalJadwal.value);
    }
    if (filterSesiJadwal.value !== "all") {
      filteredSlots = filteredSlots.filter((d: any) => Number(d.sesi_id) === Number(filterSesiJadwal.value));
    }
    if (filterKelasJadwal.value !== "all") {
      filteredSlots = filteredSlots.filter((d: any) => String(d.kelas_id) === filterKelasJadwal.value);
    }

    // Hindari duplikasi jika ada slot identik
    const seenMap = new Map<string, any>();
    filteredSlots.forEach((d: any) => {
      const key = `${d.kelas_id}_${d.tanggal}_${d.sesi_id}`;
      if (!seenMap.has(key)) {
        seenMap.set(key, d);
      }
    });

    const uniqueSlots = Array.from(seenMap.values());

    // Urutkan berdasarkan tanggal ASC, sesi_id ASC, nama kelas ASC
    uniqueSlots.sort((a, b) => {
      if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
      if (a.sesi_id !== b.sesi_id) return Number(a.sesi_id) - Number(b.sesi_id);
      return String(a.kelas_id).localeCompare(String(b.kelas_id));
    });

    return uniqueSlots.map((slot: any) => {
      const kelasId = String(slot.kelas_id);
      const kObj = (kelasList.value || []).find((k: any) => String(k.id_kelas) === kelasId);
      const namaKelas = kObj?.nama_kelas || kelasId;

      const sObj = (currentEventSesiList.value || []).find(
        (s: any) => Number(s.id) === Number(slot.sesi_id)
      );

      // Format Hari & Tanggal
      let hariTanggal = "";
      if (slot.tanggal) {
        const dObj = new Date(slot.tanggal);
        const hari = dObj.toLocaleDateString("id-ID", { weekday: "long" });
        const tglStr = dObj.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        hariTanggal = `${hari}, ${tglStr}`;
      }

      // Format Sesi & Jam
      let waktuSesi = "";
      if (sObj) {
        const jam = sObj.jam_mulai && sObj.jam_selesai ? ` (${sObj.jam_mulai} - ${sObj.jam_selesai} WITA)` : "";
        waktuSesi = `${sObj.nama_sesi || 'Sesi ' + slot.sesi_id}${jam}`;
      } else if (slot.sesi_id) {
        waktuSesi = `Sesi ${slot.sesi_id}`;
      }

      // Mapel & Ruang
      const namaMapel = slot.nama_mapel || getMapelName(slot.mapel_id) || "";
      const ruang = slot.ruang || (namaKelas.toLowerCase().startsWith("ruang") ? namaKelas : `Ruang ${namaKelas}`);

      // Pengawas Ruang
      const pId = Number(slot.pengawas_id);
      const gtkPengawas = pId ? (gtkList.value || []).find((g: any) => Number(g.id) === pId) : null;
      const pengawas1Nama = gtkPengawas?.nama_lengkap || getPengawasName(slot.pengawas_id) || "";
      const pengawas1Nip = gtkPengawas?.nip && gtkPengawas.nip !== "-" ? gtkPengawas.nip : "";

      return {
        id: `${slot.kelas_id}_${slot.tanggal}_${slot.sesi_id}`,
        kelasId,
        namaKelas,
        ruang,
        namaMapel,
        hariTanggal,
        waktuSesi,
        pengawas1Nama,
        pengawas1Nip,
        pengawas2Nama: "",
        pengawas2Nip: "",
        siswaList: getSiswaByKelas(kelasId),
      };
    });
  }

  // 2. Mode Manual / Blanko Fallback
  const targetKelas = filterKelasJadwal.value === "all"
    ? (kelasList.value || [])
    : (kelasList.value || []).filter((k: any) => String(k.id_kelas) === filterKelasJadwal.value);

  return targetKelas.map((k: any) => {
    return {
      id: `manual_${k.id_kelas}`,
      kelasId: String(k.id_kelas),
      namaKelas: k.nama_kelas || k.id_kelas,
      ruang: manualRuang.value || `Ruang ${k.nama_kelas || k.id_kelas}`,
      namaMapel: manualMapel.value || "",
      hariTanggal: manualHariTanggal.value || "",
      waktuSesi: manualWaktu.value || "",
      pengawas1Nama: manualPengawas.value || "",
      pengawas1Nip: "",
      pengawas2Nama: "",
      pengawas2Nip: "",
      siswaList: getSiswaByKelas(String(k.id_kelas)),
    };
  });
});

// Helper Pengawas Ruang
const getNamaHari = (dateStr: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return dayNames[d.getDay()] || "";
};

const formatTanggalIndo = (dateStr: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const getKelasLabel = (kelasId: any) => {
  if (!kelasId) return "";
  const kObj = (kelasList.value || []).find((k: any) => String(k.id_kelas) === String(kelasId));
  return kObj?.nama_kelas || String(kelasId);
};

// Ambil data Ketua Panitia dari SK Panitia
const ketuaPanitiaInfo = computed(() => {
  if (!selectedEvent.value || typeof window === "undefined") {
    return { nama: "", id: "", label: "NUPTK/PegID" };
  }
  try {
    const stored = localStorage.getItem("sopokdate_admin_ujian_panitia");
    if (stored) {
      const allData = JSON.parse(stored);
      const eventData = allData[selectedEvent.value.id];
      if (eventData?.panitia && Array.isArray(eventData.panitia)) {
        const ketua = eventData.panitia.find((p: any) =>
          (p.jabatan_panitia || "").toLowerCase().includes("ketua")
        );
        if (ketua?.gtk_id) {
          const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(ketua.gtk_id));
          return {
            nama: g?.nama_lengkap || "",
            id: getGtkId(g),
            label: getGtkIdLabel(g),
          };
        }
      }
    }
  } catch {}
  return { nama: "", id: "", label: "NUPTK/PegID" };
});

const namaKetuaPanitia = computed(() => ketuaPanitiaInfo.value.nama);
const idKetuaPanitia = computed(() => ketuaPanitiaInfo.value.id);
const labelIdKetuaPanitia = computed(() => ketuaPanitiaInfo.value.label);
const nipKetuaPanitia = idKetuaPanitia;

// Daftar Tanggal Ujian
const tanggalUjianList = computed(() => {
  const activeDates = examDateList.value || [];
  if (activeDates.length > 0) {
    return activeDates.map((d: any) => {
      const hari = d.hari || getNamaHari(d.dateStr);
      const formattedDate = d.formattedDate || formatTanggalIndo(d.dateStr);
      return {
        dateStr: d.dateStr,
        hari,
        formattedDate,
        shortLabel: `${hari}, ${formattedDate}`,
      };
    });
  }

  // Fallback dari detailData jika examDateList belum terisi
  const evId = Number(selectedEventId.value || selectedEvent.value?.id);
  const detailDates = Array.from(
    new Set(
      (detailData.value || [])
        .filter((d: any) => Number(d.event_id) === evId && d.tanggal)
        .map((d: any) => d.tanggal)
    )
  ).sort();

  return detailDates.map((dateStr: string) => {
    const hari = getNamaHari(dateStr);
    const formattedDate = formatTanggalIndo(dateStr);
    return {
      dateStr,
      hari,
      formattedDate,
      shortLabel: `${hari}, ${formattedDate}`,
    };
  });
});

const tanggalFilterOptions = computed(() => {
  const opts = [{ label: "Semua Hari (Cetak Seluruh Hari)", value: "all" }];
  tanggalUjianList.value.forEach((d) => {
    opts.push({ label: d.shortLabel, value: d.dateStr });
  });
  return opts;
});

const selectedTanggalLabel = computed(() => {
  if (filterTanggalPengawas.value === "all") return "Semua Hari";
  const found = tanggalUjianList.value.find((d) => d.dateStr === filterTanggalPengawas.value);
  return found ? found.shortLabel : filterTanggalPengawas.value;
});

const totalPengawasCount = computed(() => {
  const evId = Number(selectedEventId.value || selectedEvent.value?.id);
  const pIds = new Set(
    (detailData.value || [])
      .filter((d: any) => Number(d.event_id) === evId && d.pengawas_id)
      .map((d: any) => Number(d.pengawas_id))
  );
  return pIds.size;
});

// Lembar Daftar Hadir Pengawas Harian
const lembarPengawasHarianList = computed(() => {
  const dates = tanggalUjianList.value;
  if (!dates || dates.length === 0) return [];

  const targetDates =
    filterTanggalPengawas.value === "all"
      ? dates
      : dates.filter((d) => d.dateStr === filterTanggalPengawas.value);

  const evId = Number(selectedEventId.value || selectedEvent.value?.id);

  return targetDates.map((tgl) => {
    const dateDetails = (detailData.value || []).filter(
      (d: any) => Number(d.event_id) === evId && d.tanggal === tgl.dateStr
    );

    const slots = dateDetails.map((d: any) => {
      const sesi = (currentEventSesiList.value || []).find(
        (s: any) => Number(s.id) === Number(d.sesi_id)
      );
      const pId = d.pengawas_id ? Number(d.pengawas_id) : null;
      const gtkPengawas = pId
        ? (gtkList.value || []).find((g: any) => Number(g.id) === pId)
        : null;

      const namaPengawas = gtkPengawas?.nama_lengkap || (pId ? getPengawasName(pId) : "");
      const idPegawai = getGtkId(gtkPengawas);
      const idLabel = getGtkIdLabel(gtkPengawas);
      const nip = idPegawai;
      const namaKelas = getKelasLabel(d.kelas_id);
      const ruang = d.ruang || (namaKelas.toLowerCase().startsWith("ruang") ? namaKelas : `Ruang ${namaKelas}`);
      const namaMapel = getMapelName(d.mapel_id);
      const jamMulai = sesi?.jam_mulai || "";
      const jamSelesai = sesi?.jam_selesai || "";

      return {
        id: d.id,
        sesiId: Number(d.sesi_id) || 0,
        namaSesi: sesi?.nama_sesi || (d.sesi_id ? `Sesi ${d.sesi_id}` : "Sesi 1"),
        jamMulai,
        jamSelesai,
        kelasId: d.kelas_id,
        namaKelas,
        ruang,
        mapelId: d.mapel_id,
        namaMapel,
        pengawasId: pId,
        namaPengawas,
        idPegawai,
        idLabel,
        nip,
      };
    });

    // Urutkan slot berdasarkan sesi -> ruang -> nama pengawas
    slots.sort((a, b) => {
      if (a.sesiId !== b.sesiId) return a.sesiId - b.sesiId;
      if (a.jamMulai !== b.jamMulai) return a.jamMulai.localeCompare(b.jamMulai);
      const ruangCompare = a.ruang.localeCompare(b.ruang, undefined, { numeric: true });
      if (ruangCompare !== 0) return ruangCompare;
      return a.namaPengawas.localeCompare(b.namaPengawas);
    });

    return {
      dateStr: tgl.dateStr,
      hari: tgl.hari,
      formattedDate: tgl.formattedDate,
      hariTanggal: `${tgl.hari}, ${tgl.formattedDate}`,
      slots,
    };
  });
});

// Siswa Fetcher & Matching
const loadSiswaData = async () => {
  try {
    const res = await fetchFromApi("data_siswa", false);
    const raw = Array.isArray(res) ? res : res?.data_siswa || res?.data || [];
    if (Array.isArray(raw) && raw.length > 0) {
      siswaList.value = raw;
      return;
    }
  } catch (err) {
    console.warn("Gagal fetch data_siswa dari API, mencoba fallback:", err);
  }

  // Fallback localStorage
  try {
    const stored = localStorage.getItem("DataSiswa");
    if (stored) {
      const parsed = JSON.parse(stored);
      siswaList.value = parsed?.data || parsed || [];
    }
  } catch {
    siswaList.value = [];
  }
};

const getSiswaByKelas = (kelasId: string) => {
  const kObj = (kelasList.value || []).find((k: any) => String(k.id_kelas) === String(kelasId));
  const targetNama = (kObj?.nama_kelas || "").toLowerCase().trim();
  const targetId = String(kelasId).toLowerCase().trim();

  const list = siswaList.value || [];
  return list
    .filter((s: any) => {
      const sKelas = String(
        s.kelas || s.id_kelas || s.rombel || s["tingkat - rombel"] || ""
      ).toLowerCase().trim();
      return (
        sKelas === targetId ||
        sKelas === targetNama ||
        (targetNama && sKelas.includes(targetNama)) ||
        (targetId && sKelas.includes(targetId))
      );
    })
    .sort((a: any, b: any) => {
      const nameA = String(a.nama || a.nama_lengkap || "");
      const nameB = String(b.nama || b.nama_lengkap || "");
      return nameA.localeCompare(nameB, "id-ID");
    });
};

const handlePrint = () => {
  window.print();
};

onMounted(() => {
  loadSiswaData();
});
</script>

<style scoped>
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}

.berita-acara-block {
  page-break-inside: avoid !important;
  break-inside: avoid !important;
}

@media print {
  .berita-acara-block {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    display: block !important;
  }
}
</style>
