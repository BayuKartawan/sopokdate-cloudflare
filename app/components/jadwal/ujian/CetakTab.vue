<template>
  <div class="space-y-6">
    <!-- Control Options (Hidden on print) -->
    <div class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-4 shadow-xs print:hidden">
      <!-- 1. Agenda -->
      <div class="flex flex-col gap-1.5 w-full sm:w-60">
        <label class="text-xs font-semibold theme-text-muted">Agenda</label>
        <UiSearchableSelect
          v-model="selectedEventId"
          :options="eventOptions"
          placeholder="Pilih Agenda"
          search-placeholder="Cari agenda..."
          @change="onEventChange"
        />
      </div>

      <!-- 2. Format Cetak -->
      <div class="flex flex-col gap-1.5 w-full sm:w-44">
        <label class="text-xs font-semibold theme-text-muted">Format</label>
        <UiSearchableSelect
          v-model="printMode"
          :options="printModeOptions"
          placeholder="Pilih Format"
        />
      </div>

      <!-- Opsi Format Master: Kode Abreviasi & Kode Pengawas -->
      <div v-if="printMode === 'master'" class="flex flex-col gap-1.5 w-full sm:w-auto">
        <label class="text-xs font-semibold theme-text-muted">Opsi Tampilan</label>
        <label
          class="inline-flex items-center gap-2 h-9.5 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 theme-text text-xs font-medium cursor-pointer select-none transition-all box-border"
          title="Tampilkan jadwal master menggunakan Kode Abreviasi mapel dan kode pengawas"
        >
          <input
            type="checkbox"
            v-model="useAbbreviationMaster"
            class="rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
          />
          <span class="whitespace-nowrap">Kode Abreviasi & Pengawas</span>
        </label>
      </div>

      <!-- 3A. Selector Hari (Hanya muncul jika mode per_hari) -->
      <div v-if="printMode === 'per_hari'" class="flex flex-col gap-1.5 w-full sm:w-48">
        <label class="text-xs font-semibold theme-text-muted">Hari</label>
        <UiSearchableSelect
          v-model="selectedHariPrint"
          :options="hariOptions"
          placeholder="Pilih Hari"
          search-placeholder="Cari hari..."
        />
      </div>

      <!-- 3B. Selector Kelas (Hanya muncul jika mode per_kelas) -->
      <div v-if="printMode === 'per_kelas'" class="flex flex-col gap-1.5 w-full sm:w-40">
        <label class="text-xs font-semibold theme-text-muted">Kelas</label>
        <UiSearchableSelect
          v-model="selectedKelas"
          :options="kelasOptions"
          placeholder="Pilih Kelas"
          search-placeholder="Cari kelas..."
          @change="onKelasChange"
        />
      </div>

      <!-- 3C. Selector Pengawas (Hanya muncul jika mode per_pengawas) -->
      <div v-if="printMode === 'per_pengawas'" class="flex flex-col gap-1.5 w-full sm:w-56">
        <label class="text-xs font-semibold theme-text-muted">Pengawas</label>
        <UiSearchableSelect
          v-model="selectedPengawasPrintId"
          :options="proctorPrintOptions"
          placeholder="Pilih Pengawas"
          search-placeholder="Cari pengawas..."
        />
      </div>

      <!-- Tombol Aksi Cetak & PDF -->
      <div class="sm:ml-auto w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <!-- 1. Tombol Buka / Unduh PDF Resmi (Muncul jika file sudah ada, bisa diakses User & Admin) -->
        <button
          v-if="pdfStatus?.exists"
          type="button"
          @click="openPdfDocument"
          class="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          title="Buka atau unduh dokumen PDF resmi"
        >
          <FileDown class="w-4 h-4" />
          <span>Lihat PDF Resmi</span>
        </button>

        <!-- 2. Tombol Generate PDF (Hanya Admin) -->
        <button
          v-if="isAdmin"
          type="button"
          :disabled="!canPrint || isGeneratingPdf"
          @click="generatePdfViaCloudflare"
          class="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          :title="pdfStatus?.exists ? 'Generate ulang dan perbarui dokumen PDF resmi' : 'Generate dokumen PDF resmi'"
        >
          <Loader2 v-if="isGeneratingPdf" class="w-4 h-4 animate-spin" />
          <Sparkles v-else class="w-4 h-4" />
          <span>{{ isGeneratingPdf ? 'Membuat PDF...' : (pdfStatus?.exists ? 'Perbarui PDF' : 'Generate PDF') }}</span>
        </button>

        <!-- 3. Tombol Unduh JPG Resolusi Tinggi (Bisa diakses User & Admin) -->
        <button
          type="button"
          :disabled="!canPrint || isDownloadingJpg"
          @click="downloadJpgHighRes"
          class="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          title="Unduh jadwal ujian dalam format gambar JPG berkualitas tinggi"
        >
          <Loader2 v-if="isDownloadingJpg" class="w-4 h-4 animate-spin" />
          <FileImage v-else class="w-4 h-4" />
          <span>{{ isDownloadingJpg ? 'Memproses JPG...' : 'Unduh JPG' }}</span>
        </button>

        <!-- 4. Tombol Cetak Browser Standar (Hanya muncul jika PDF resmi belum ada) -->
        <UiBaseButton
          v-if="!pdfStatus?.exists"
          class="w-full sm:w-auto justify-center"
          text="Cetak Dokumen"
          title="Cetak jadwal ujian ke printer / dialog cetak browser"
          :disabled="!canPrint"
          @click="handlePrint"
        >
          <template #icon><Printer class="w-4 h-4" /></template>
        </UiBaseButton>
      </div>
    </div>

    <!-- Banner Status PDF Resmi -->
    <template v-if="selectedEvent && isContentReady">
      <!-- Jika PDF sudah tersedia -->
      <div
        v-if="pdfStatus?.exists"
        class="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 print:hidden"
      >
        <CheckCircle2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          Dokumen PDF resmi sudah tersedia:
          <strong class="theme-text-heading">{{ pdfStatus.data.file_name }}</strong>
          <span class="theme-text-muted text-[11px] ml-1">({{ formatFileSize(pdfStatus.data.file_size) }} &bull; Diperbarui {{ formatPdfDate(pdfStatus.data.updated_at) }})</span>
        </span>
      </div>

      <!-- Jika PDF belum ada dan role adalah user biasa -->
      <div
        v-else-if="!isAdmin"
        class="p-3.5 theme-bg-surface border theme-border rounded-2xl flex items-center gap-2 text-xs theme-text-secondary shadow-xs print:hidden"
      >
        <Info class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>Dokumen PDF resmi belum dibuat oleh Admin. Anda dapat melihat pratinjau di bawah atau mencetak langsung melalui tombol cetak dokumen.</span>
      </div>
    </template>

    <!-- Empty State jika Mode Pengawas tapi belum ada tugas pengawas -->
    <div
      v-if="selectedEvent && printMode === 'per_pengawas' && proctorScheduleList.length === 0"
      class="text-center py-16 theme-bg-surface rounded-2xl border border-dashed theme-border shadow-xs print:hidden p-6 space-y-3"
    >
      <Users class="w-12 h-12 mx-auto theme-text-muted opacity-50" />
      <p class="theme-text-heading font-semibold text-sm">Belum Ada Pengawas yang Ditugaskan</p>
      <p class="theme-text-muted text-xs max-w-md mx-auto leading-relaxed">
        <template v-if="isAdmin">
          Agenda ujian ini belum memiliki guru yang ditugaskan sebagai pengawas ruangan. Silakan buka tab <strong>Susun Jadwal Ujian</strong> untuk menugaskan pengawas ruangan secara manual atau gunakan tombol <strong>Pengaturan & Susun Jadwal</strong>.
        </template>
        <template v-else>
          Agenda ujian ini belum memiliki guru yang ditugaskan sebagai pengawas ruangan. Silakan hubungi admin atau panitia ujian untuk menyusun jadwal dan pengawas.
        </template>
      </p>
      <button
        v-if="isAdmin"
        type="button"
        @click="activeTab = 'susun'"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-md cursor-pointer"
      >
        <span>Ke Tab Susun Jadwal</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- KONDISI B: DOKUMEN SIAP DICETAK -->
    <template v-else-if="selectedEvent && isContentReady">
      <!-- Indikator Geser Layar untuk Mode Mobile -->
      <div
        class="flex items-center gap-2 px-3.5 py-2 text-xs theme-text-secondary theme-bg-surface border theme-border rounded-xl shadow-xs sm:hidden print:hidden"
      >
        <ArrowLeftRight class="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>Geser ke samping untuk melihat lembar cetak penuh</span>
      </div>

      <!-- Wrapper Pratinjau Dokumen Responsif -->
      <div
        class="w-full overflow-x-auto preview-scroll-wrapper rounded-xl print:overflow-visible print:w-auto"
      >
        <!-- =================================================================== -->
        <!-- PRINTABLE AREA (#print-area) Sesuai Standar SopokDate                -->
        <!-- =================================================================== -->
        <div
          id="print-area"
          class="bg-white text-black font-sans antialiased mx-auto transition-all print:p-0 print:border-none print:bg-white"
          :class="[
            printContainerClass,
            printMode === 'master'
              ? 'border-0 border-none! shadow-none! rounded-none! p-2 sm:p-4'
              : 'border border-gray-300 rounded-xl shadow-sm p-4 sm:p-6 md:p-8',
          ]"
          style="color: #000000; background-color: #ffffff;"
        >
        <!-- =============================================================== -->
        <!-- FORMAT 1: CETAK MASTER (SELURUH KELAS / MATRIKS LANDSCAPE)      -->
        <!-- =============================================================== -->
        <div v-if="printMode === 'master'" class="space-y-8">
          <div
            v-for="(pageItem, pageIdx) in masterPageChunks"
            :key="`master_page_${pageIdx}`"
            class="proctor-page-break print:break-after-page print:page-break-after-always pb-8 mb-8 border-b-2 border-dashed border-gray-300 print:border-none print:pb-0 print:mb-0 last:border-b-0 last:mb-0 last:pb-0"
          >
            <!-- 1. KOP SURAT MADRASAH RESMI & JUDUL (Khusus Lembar Pertama) -->
            <template v-if="pageItem.isFirstPage">
              <KopSurat class="mb-3" />

              <!-- JUDUL DOKUMEN -->
              <div class="text-center mb-4">
                <h2 class="text-base sm:text-lg font-bold uppercase tracking-wider text-black">
                  JADWAL {{ selectedEvent.nama_ujian }}
                </h2>
                <p class="text-xs font-semibold text-gray-700 print:text-black uppercase mt-0.5 tracking-wide">
                  TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
                </p>
              </div>
            </template>

            <!-- 1B. HEADER LANJUTAN (Lembar Halaman 2 dan seterusnya) -->
            <template v-else>
              <div class="flex items-center justify-between pb-2 mb-3 border-b-2 border-black text-black">
                <div>
                  <h3 class="text-sm font-bold uppercase tracking-wider text-black">
                    JADWAL {{ selectedEvent.nama_ujian }} (LANJUTAN)
                  </h3>
                  <p class="text-[11px] text-gray-700 print:text-black mt-0.5">
                    TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
                  </p>
                </div>
                <div class="text-right">
                  <span class="inline-block px-3 py-1 text-xs font-bold border border-black rounded bg-gray-50 print:bg-transparent">
                    Halaman {{ pageIdx + 1 }} dari {{ masterPageChunks.length }}
                  </span>
                </div>
              </div>
            </template>

            <!-- 2. TABEL DENGAN THEAD LENGKAP PADA SETIAP LEMBAR HALAMAN -->
            <table class="w-full border-collapse border border-black text-xs text-black">
              <thead>
                <tr class="bg-gray-100 text-black font-bold uppercase text-center border-b border-black">
                  <th class="py-1.5 px-1 border border-black w-10 text-[11px] tracking-wider text-center">No</th>
                  <th class="py-1.5 px-2 border border-black w-32 text-[11px] tracking-wider text-left">Hari, Tanggal</th>
                  <th class="py-1.5 px-1 border border-black w-20 text-[11px] tracking-wider text-center">Sesi</th>
                  <th class="py-1.5 px-1 border border-black w-24 text-[11px] tracking-wider text-center">Waktu</th>
                  <!-- Kolom per kelas -->
                  <th
                    v-for="k in kelasList"
                    :key="k.id_kelas"
                    class="py-1.5 px-1 border border-black text-[11px] tracking-wider text-center min-w-20"
                  >
                    {{ k.nama_kelas || k.id_kelas }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <template v-for="tgl in pageItem.dates" :key="tgl.dateStr">
                  <tr
                    v-for="(sesi, sesiIdx) in currentEventSesiList"
                    :key="`${tgl.dateStr}_${sesi.id}`"
                    class="border-b border-black text-center"
                  >
                    <!-- Kolom No & Tanggal hanya di-render sekali per tanggal (rowspan) -->
                    <td
                      v-if="sesiIdx === 0"
                      :rowspan="currentEventSesiList.length"
                      class="py-1 px-1.5 border border-black font-semibold align-middle bg-gray-50 text-black text-center text-xs"
                    >
                      {{ getGlobalDateIndex(tgl.dateStr) }}
                    </td>
                    <td
                      v-if="sesiIdx === 0"
                      :rowspan="currentEventSesiList.length"
                      class="py-1 px-2 border border-black align-middle bg-gray-50 text-left text-black"
                    >
                      <div class="font-bold text-xs leading-tight">{{ tgl.hari }}</div>
                      <div class="text-[10.5px] text-gray-600 font-normal mt-0.5 leading-tight">{{ tgl.formattedDate }}</div>
                    </td>

                    <!-- Sesi & Jam -->
                    <td class="py-1 px-1 border border-black font-medium text-xs text-center text-black leading-tight">
                      {{ sesi.nama_sesi }}
                    </td>
                    <td class="py-1 px-1 border border-black text-[11px] text-center text-black whitespace-nowrap leading-tight">
                      {{ sesi.jam_mulai }} - {{ sesi.jam_selesai }}
                    </td>

                    <!-- Kolom Mapel per Kelas -->
                    <td
                      v-for="k in kelasList"
                      :key="k.id_kelas"
                      class="py-1 px-1 border border-black text-xs text-center align-middle"
                    >
                      <template v-if="getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas)">
                        <!-- Mode Kode Abreviasi & Kode Pengawas (Default) -->
                        <template v-if="useAbbreviationMaster">
                          <div
                            class="font-bold text-black text-xs leading-tight"
                            :title="'Mata Pelajaran: ' + getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).nama_mapel"
                          >
                            {{ getMapelKode(getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas)) }}
                          </div>
                          <div
                            v-if="getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).pengawas_id"
                            class="text-[10px] text-slate-800 font-semibold mt-0.5 leading-none tracking-tight"
                            :title="'Pengawas: ' + getPengawasName(getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).pengawas_id)"
                          >
                            ({{ getProctorCode(getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).pengawas_id) }})
                          </div>
                        </template>
                        <!-- Mode Teks Lengkap -->
                        <template v-else>
                          <div class="font-bold text-black text-xs leading-tight">
                            {{ getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).nama_mapel }}
                          </div>
                          <div
                            v-if="getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).pengawas_id"
                            class="text-[10px] text-slate-700 mt-0.5 font-normal leading-tight"
                          >
                            {{ getPengawasName(getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).pengawas_id) }}
                          </div>
                        </template>
                      </template>
                      <span v-else class="text-gray-400 font-light">-</span>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>

            <!-- 3. KETERANGAN & TANDA TANGAN HANYA DI LEMBAR TERAKHIR -->
            <template v-if="pageItem.isLastPage">
              <!-- KETERANGAN KODE MAPEL & KODE PENGAWAS (TEMPLATE MASTER) -->
              <div
                v-if="useAbbreviationMaster && (masterMapelLegend.length > 0 || masterProctorList.length > 0)"
                class="mt-3.5 pt-2 border-t-2 border-black text-black"
                style="page-break-inside: avoid; break-inside: avoid;"
              >
                <div
                  class="grid grid-cols-1 gap-3.5"
                  :class="masterProctorList.length > 0 ? 'md:grid-cols-2 print:grid-cols-2' : 'grid-cols-1'"
                >
                  <!-- 1. Keterangan Kode Mata Pelajaran -->
                  <div
                    v-if="masterMapelLegend.length > 0"
                    class="border border-black rounded p-2 bg-gray-50/50 print:bg-transparent"
                  >
                    <div class="font-bold text-[11px] uppercase tracking-wider text-black border-b border-black pb-1 mb-1.5 flex items-center justify-between">
                      <span>Keterangan Kode Mata Pelajaran</span>
                      <span class="text-[10px] font-normal text-gray-600">({{ masterMapelLegend.length }} Mapel)</span>
                    </div>
                    <div
                      class="grid gap-x-3 gap-y-0.5 text-[10.5px] leading-tight"
                      :class="masterProctorList.length > 0 ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4'"
                    >
                      <div
                        v-for="m in masterMapelLegend"
                        :key="m.kode"
                        class="flex items-baseline gap-1 min-w-0"
                      >
                        <span class="font-bold font-mono text-[10px] w-11 shrink-0">{{ m.kode }}</span>
                        <span class="text-gray-600 shrink-0">:</span>
                        <span class="text-gray-900 truncate" :title="m.nama">{{ m.nama }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- 2. Keterangan Kode Pengawas -->
                  <div
                    v-if="masterProctorList.length > 0"
                    class="border border-black rounded p-2 bg-gray-50/50 print:bg-transparent"
                  >
                    <div class="font-bold text-[11px] uppercase tracking-wider text-black border-b border-black pb-1 mb-1.5 flex items-center justify-between">
                      <span>Keterangan Kode Pengawas Ruang</span>
                      <span class="text-[10px] font-normal text-gray-600">({{ masterProctorList.length }} Pengawas)</span>
                    </div>
                    <div class="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px] leading-tight">
                      <div
                        v-for="p in masterProctorList"
                        :key="p.id"
                        class="flex items-baseline gap-1 min-w-0"
                      >
                        <span class="font-bold font-mono text-[10px] w-6 shrink-0">({{ p.code }})</span>
                        <span class="text-gray-600 shrink-0">:</span>
                        <span
                          class="text-gray-900 truncate"
                          :title="p.nama_lengkap + (p.nip ? ' - NIP. ' + p.nip : '')"
                        >
                          {{ p.nama_lengkap }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- TANDA TANGAN MASTER -->
              <div class="mt-5 flex justify-between items-end text-xs text-black pt-2" style="page-break-inside: avoid; break-inside: avoid;">
                <div class="text-left text-[11px] text-gray-500 italic">
                  Dicetak otomatis melalui SopokDate: {{ printDateFormatted }}
                </div>
                <div class="flex gap-16 text-center">
                  <div class="min-w-44">
                    <p class="text-gray-800">Mengetahui,</p>
                    <p class="font-bold text-black mt-0.5">Ketua Panitia Ujian</p>
                    <div class="h-12 sm:h-14"></div>
                    <p class="font-bold text-black underline">......................................</p>
                    <p class="text-[11px] text-gray-600 mt-0.5">NIP. -</p>
                  </div>
                  <div class="min-w-44">
                    <p class="text-gray-800">{{ getCityName }}, {{ formatDateIndo(selectedEvent.tanggal_mulai) }}</p>
                    <p class="font-bold text-black mt-0.5">Kepala Madrasah</p>
                    <div class="h-12 sm:h-14"></div>
                    <p class="font-bold text-black underline">{{ kepalaMadrasahName }}</p>
                    <p v-if="kepalaMadrasahNip" class="text-[11px] text-gray-600 mt-0.5">NIP. {{ kepalaMadrasahNip }}</p>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

      <!-- =============================================================== -->
      <!-- FORMAT 2: CETAK PER HARI (SEMUA KELAS / HARIAN)                 -->
      <!-- =============================================================== -->
      <div v-else-if="printMode === 'per_hari'" class="space-y-10">
        <div
          v-for="(dailyItem, dIdx) in displayedDailyList"
          :key="dailyItem.dateStr"
          class="proctor-page-break print:break-after-page print:page-break-after-always pb-8 mb-8 border-b-2 border-dashed border-gray-300 print:border-none print:pb-0 print:mb-0 last:border-b-0 last:mb-0"
        >
          <!-- KOP SURAT MADRASAH RESMI -->
          <KopSurat class="mb-4" />

          <!-- JUDUL DOKUMEN -->
          <div class="text-center mb-4">
            <h2 class="text-base sm:text-lg font-bold uppercase tracking-wider text-black">
              JADWAL HARIAN {{ selectedEvent.nama_ujian }}
            </h2>
            <p class="text-xs font-semibold text-gray-700 print:text-black uppercase mt-1 tracking-wide">
              TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
            </p>
          </div>

          <!-- IDENTITAS HARI & TANGGAL -->
          <div class="mb-3.5 bg-gray-50 border border-black p-2.5 rounded-lg flex items-center justify-between text-xs text-black">
            <div class="flex items-center gap-2">
              <span class="text-gray-600 print:text-black">Hari, Tanggal :</span>
              <strong class="text-sm font-bold uppercase text-black">{{ dailyItem.hari }}, {{ dailyItem.formattedDate }}</strong>
            </div>
            <div class="text-right">
              <span class="text-gray-600 print:text-black">Jumlah Sesi :</span>
              <strong class="text-black ml-1">{{ currentEventSesiList.length }} Sesi Ujian</strong>
            </div>
          </div>

          <!-- TABEL JADWAL HARIAN (SEMUA KELAS & SEMUA MAPEL HARI ITU) -->
          <table class="w-full border-collapse border border-black text-xs text-black">
            <thead>
              <tr class="bg-gray-100 text-black font-bold uppercase text-center border-b border-black">
                <th class="p-2 border border-black w-10 text-[11px] tracking-wider text-center">No</th>
                <th class="p-2 border border-black w-32 text-[11px] tracking-wider text-center">Kelas / Rombel</th>
                <th class="p-2 border border-black w-28 text-[11px] tracking-wider text-center">Ruang</th>
                <th
                  v-for="sesi in currentEventSesiList"
                  :key="sesi.id"
                  class="p-2 border border-black text-center text-[11px] tracking-wider"
                >
                  <div class="font-bold">{{ sesi.nama_sesi }}</div>
                  <div class="text-[10px] text-gray-700 font-normal mt-0.5 whitespace-nowrap">
                    Pukul {{ sesi.jam_mulai }} - {{ sesi.jam_selesai }}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(k, kIdx) in kelasList"
                :key="k.id_kelas"
                class="border-b border-black text-center"
              >
                <td class="p-2 border border-black font-semibold text-xs text-center text-black">
                  {{ kIdx + 1 }}
                </td>
                <td class="p-2 border border-black font-bold text-xs text-center text-black bg-gray-50 uppercase">
                  {{ k.nama_kelas || k.id_kelas }}
                </td>
                <td class="p-2 border border-black text-xs text-center text-black font-medium">
                  {{ getRuangForClass(dailyItem.dateStr, k.id_kelas) }}
                </td>
                <td
                  v-for="sesi in currentEventSesiList"
                  :key="sesi.id"
                  class="p-2 border border-black text-xs text-center align-middle"
                >
                  <template v-if="getDetailForPrint(dailyItem.dateStr, sesi.id, k.id_kelas)">
                    <div class="font-bold text-black text-xs">
                      {{ getDetailForPrint(dailyItem.dateStr, sesi.id, k.id_kelas).nama_mapel }}
                    </div>
                    <div
                      v-if="getDetailForPrint(dailyItem.dateStr, sesi.id, k.id_kelas).pengawas_id"
                      class="text-[11px] text-gray-800 mt-1 font-medium bg-gray-100 py-0.5 px-2 rounded border border-gray-300 inline-block print:border-none print:p-0"
                    >
                      Pengawas: {{ getPengawasName(getDetailForPrint(dailyItem.dateStr, sesi.id, k.id_kelas).pengawas_id) }}
                    </div>
                    <div v-else class="text-[10px] text-gray-500 italic mt-0.5">
                      Pengawas: -
                    </div>
                  </template>
                  <template v-else>
                    <span class="text-gray-400 font-light">-</span>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- TANDA TANGAN HARIAN -->
          <div class="mt-8 flex justify-between items-end text-xs text-black pt-4">
            <div class="text-left text-[11px] text-gray-500 italic">
              Dicetak otomatis melalui SopokDate: {{ printDateFormatted }}
            </div>
            <div class="flex gap-16 text-center">
              <div class="min-w-44">
                <p class="text-gray-800">Mengetahui,</p>
                <p class="font-bold text-black mt-0.5">Ketua Panitia Ujian</p>
                <div class="h-16"></div>
                <p class="font-bold text-black underline">......................................</p>
                <p class="text-[11px] text-gray-600 mt-0.5">NIP. -</p>
              </div>
              <div class="min-w-44">
                <p class="text-gray-800">{{ getCityName }}, {{ formatDateIndo(selectedEvent.tanggal_mulai) }}</p>
                <p class="font-bold text-black mt-0.5">Kepala Madrasah</p>
                <div class="h-16"></div>
                <p class="font-bold text-black underline">{{ kepalaMadrasahName }}</p>
                <p v-if="kepalaMadrasahNip" class="text-[11px] text-gray-600 mt-0.5">NIP. {{ kepalaMadrasahNip }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- =============================================================== -->
      <!-- FORMAT 3: CETAK PER KELAS (PORTRAIT)                            -->
      <!-- =============================================================== -->
      <div v-else-if="printMode === 'per_kelas'">
        <!-- KOP SURAT MADRASAH RESMI -->
        <KopSurat class="mb-4" />

        <!-- JUDUL DOKUMEN -->
        <div class="text-center mb-4">
          <h2 class="text-base sm:text-lg font-bold uppercase tracking-wider text-black">
            JADWAL {{ selectedEvent.nama_ujian }}
          </h2>
          <p class="text-xs font-semibold text-gray-700 print:text-black uppercase mt-1 tracking-wide">
            TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
          </p>
        </div>

        <div class="mb-3.5 px-0.5 py-1 flex items-center justify-between text-xs border-b border-gray-300 pb-2.5 text-black">
          <div class="flex items-center gap-1.5">
            <span class="text-gray-600">Kelas / Rombel:</span>
            <strong class="uppercase text-black">{{ getKelasName(selectedKelas) }}</strong>
            <span class="text-gray-500">(Tingkat {{ currentClassTingkat }})</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-gray-600">Ruang Ujian:</span>
            <strong class="text-black">{{ getRuangKelasText() }}</strong>
          </div>
        </div>

        <table class="w-full border-collapse border border-black text-xs text-black">
          <thead>
            <tr class="bg-gray-100 text-black font-bold uppercase text-center border-b border-black">
              <th class="p-2.5 border border-black w-10 text-[11px] tracking-wider text-center">No</th>
              <th class="p-2.5 border border-black w-36 text-[11px] tracking-wider text-left pl-3.5">Hari, Tanggal</th>
              <th class="p-2.5 border border-black w-24 text-[11px] tracking-wider text-center">Sesi</th>
              <th class="p-2.5 border border-black w-28 text-[11px] tracking-wider text-center">Waktu (Pukul)</th>
              <th class="p-2.5 border border-black text-left pl-3.5 text-[11px] tracking-wider">Mata Pelajaran</th>
              <th class="p-2.5 border border-black w-48 text-left pl-3.5 text-[11px] tracking-wider">Pengawas Ruang</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(tgl, tglIdx) in examDateList" :key="tgl.dateStr">
              <tr
                v-for="(sesi, sesiIdx) in currentEventSesiList"
                :key="`${tgl.dateStr}_${sesi.id}`"
                class="border-b border-black text-center"
              >
                <td
                  v-if="sesiIdx === 0"
                  :rowspan="currentEventSesiList.length"
                  class="p-2 border border-black font-semibold align-middle bg-gray-50 text-black text-center text-xs"
                >
                  {{ tglIdx + 1 }}
                </td>
                <td
                  v-if="sesiIdx === 0"
                  :rowspan="currentEventSesiList.length"
                  class="p-2 border border-black align-middle bg-gray-50 text-left pl-3.5 text-black"
                >
                  <div class="font-bold text-xs">{{ tgl.hari }}</div>
                  <div class="text-[11px] text-gray-600 font-normal mt-0.5">{{ tgl.formattedDate }}</div>
                </td>

                <td class="p-2 border border-black font-medium text-xs text-center text-black">{{ sesi.nama_sesi }}</td>
                <td class="p-2 border border-black text-xs text-center text-black whitespace-nowrap">{{ sesi.jam_mulai }} - {{ sesi.jam_selesai }}</td>

                <td class="p-2 border border-black font-bold text-left pl-3.5 text-black text-xs">
                  {{ getDetailForPrint(tgl.dateStr, sesi.id, selectedKelas)?.nama_mapel || '-' }}
                </td>
                <td class="p-2 border border-black text-xs text-left pl-3.5 text-gray-800">
                  {{ getPengawasName(getDetailForPrint(tgl.dateStr, sesi.id, selectedKelas)?.pengawas_id) || '-' }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>

        <!-- TANDA TANGAN PER KELAS -->
        <div class="mt-8 flex justify-between items-end text-xs text-black pt-4">
          <div class="text-left text-[11px] text-gray-500 italic">
            Dicetak otomatis melalui SopokDate: {{ printDateFormatted }}
          </div>
          <div class="flex gap-16 text-center">
            <div class="min-w-44">
              <p class="text-gray-800">Mengetahui,</p>
              <p class="font-bold text-black mt-0.5">Ketua Panitia Ujian</p>
              <div class="h-16"></div>
              <p class="font-bold text-black underline">......................................</p>
              <p class="text-[11px] text-gray-600 mt-0.5">NIP. -</p>
            </div>
            <div class="min-w-44">
              <p class="text-gray-800">{{ getCityName }}, {{ formatDateIndo(selectedEvent.tanggal_mulai) }}</p>
              <p class="font-bold text-black mt-0.5">Kepala Madrasah</p>
              <div class="h-16"></div>
              <p class="font-bold text-black underline">{{ kepalaMadrasahName }}</p>
              <p v-if="kepalaMadrasahNip" class="text-[11px] text-gray-600 mt-0.5">NIP. {{ kepalaMadrasahNip }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- =============================================================== -->
      <!-- FORMAT 3: CETAK PER PENGAWAS (JADWAL TUGAS MENGAWAS)           -->
      <!-- =============================================================== -->
      <div v-else-if="printMode === 'per_pengawas'" class="space-y-10">
        <div
          v-for="(ps, psIdx) in displayedProctorSchedules"
          :key="ps.pengawasId"
          class="proctor-page-break print:break-after-page print:page-break-after-always pb-8 mb-8 border-b-2 border-dashed border-gray-300 print:border-none print:pb-0 print:mb-0 last:border-b-0 last:mb-0"
        >
          <!-- KOP SURAT MADRASAH RESMI -->
          <KopSurat class="mb-4" />

          <!-- JUDUL DOKUMEN -->
          <div class="text-center mb-4">
            <h2 class="text-base sm:text-lg font-bold uppercase tracking-wider text-black">
              JADWAL PENGAWAS RUANG UJIAN
            </h2>
            <p class="text-xs font-semibold text-gray-700 print:text-black uppercase mt-1 tracking-wide">
              {{ selectedEvent.nama_ujian }} &bull; TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
            </p>
          </div>

          <!-- IDENTITAS PENGAWAS -->
          <div class="mb-3.5 bg-gray-50 border border-gray-300 print:border-black p-3 rounded-lg flex flex-wrap justify-between items-center text-xs text-black">
            <div class="space-y-0.5">
              <div>
                <span class="text-gray-600 print:text-black">Nama Pengawas :</span>
                <strong class="text-black ml-1.5 text-sm">{{ ps.namaPengawas }}</strong>
              </div>
              <div>
                <span class="text-gray-600 print:text-black">NIP / Identitas :</span>
                <span class="text-black ml-1.5 font-medium">{{ ps.nip || '-' }}</span>
              </div>
            </div>
            <div class="text-right">
              <div class="text-[11px] text-gray-600 print:text-black">Beban Tugas Mengawas:</div>
              <div class="text-sm font-bold text-black mt-0.5">
                {{ ps.slots.length }} Sesi Ujian
              </div>
            </div>
          </div>

          <!-- TABEL JADWAL MENGAWAS -->
          <table class="w-full border-collapse border border-black text-xs text-black">
            <thead>
              <tr class="bg-gray-100 text-black font-bold uppercase text-center border-b border-black">
                <th class="p-2 border border-black w-10 text-[11px] tracking-wider text-center">No</th>
                <th class="p-2 border border-black w-36 text-[11px] tracking-wider text-left pl-3">Hari, Tanggal</th>
                <th class="p-2 border border-black w-24 text-[11px] tracking-wider text-center">Sesi</th>
                <th class="p-2 border border-black w-28 text-[11px] tracking-wider text-center">Waktu (Pukul)</th>
                <th class="p-2 border border-black w-36 text-[11px] tracking-wider text-center">Ruang / Kelas</th>
                <th class="p-2 border border-black text-left pl-3.5 text-[11px] tracking-wider">Mata Pelajaran</th>
                <th class="p-2 border border-black w-28 text-[11px] tracking-wider text-center">Paraf Pengawas</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(slot, sIdx) in ps.slots"
                :key="slot.id"
                class="border-b border-black text-center"
              >
                <td class="p-2 border border-black font-semibold text-black text-center text-xs">{{ sIdx + 1 }}</td>
                <td class="p-2 border border-black text-left pl-3 text-black">
                  <div class="font-bold text-xs">{{ slot.hari }}</div>
                  <div class="text-[11px] text-gray-600 font-normal mt-0.5">{{ slot.formattedDate }}</div>
                </td>
                <td class="p-2 border border-black font-medium text-xs text-black text-center">{{ slot.namaSesi }}</td>
                <td class="p-2 border border-black text-xs text-black text-center whitespace-nowrap">{{ slot.jamMulai }} - {{ slot.jamSelesai }}</td>
                <td class="p-2 border border-black font-bold text-black text-center text-xs">
                  {{ slot.ruang }}
                </td>
                <td class="p-2 border border-black font-semibold text-left pl-3.5 text-black text-xs">
                  {{ slot.namaMapel }}
                </td>
                <td class="p-2 border border-black h-11 text-center"></td>
              </tr>
            </tbody>
          </table>

          <!-- TANDA TANGAN PENGAWAS & KEPALA MADRASAH -->
          <div class="mt-8 flex justify-between items-end text-xs text-black pt-2">
            <div class="text-left text-[11px] text-gray-500 italic leading-relaxed">
              * Mohon hadir di ruang pengawas 15 menit sebelum sesi ujian dimulai.<br />
              Dicetak melalui SopokDate &bull; {{ printDateFormatted }}
            </div>
            <div class="flex gap-12 text-center">
              <div class="min-w-36">
                <p class="text-gray-800">&nbsp;</p>
                <p class="font-bold text-black mt-0.5">Pengawas Ruang,</p>
                <div class="h-16"></div>
                <p class="font-bold text-black underline">{{ ps.namaPengawas }}</p>
                <p v-if="ps.nip && ps.nip !== '-'" class="text-[11px] text-gray-600 mt-0.5">NIP. {{ ps.nip }}</p>
              </div>

              <div class="text-center min-w-36">
                <p class="text-gray-800">{{ getCityName }}, {{ formatDateIndo(selectedEvent.tanggal_mulai) }}</p>
                <p class="font-bold text-black mt-0.5">Kepala Madrasah,</p>
                <div class="h-16"></div>
                <p class="font-bold text-black underline">{{ kepalaMadrasahName }}</p>
                <p v-if="kepalaMadrasahNip" class="text-[11px] text-gray-600 mt-0.5">NIP. {{ kepalaMadrasahNip }}</p>
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Fallback Prompt -->
    <div
      v-else
      class="text-center py-20 theme-bg-surface rounded-2xl border border-dashed theme-border shadow-xs print:hidden"
    >
      <Printer class="w-14 h-14 mx-auto mb-3 theme-text-muted opacity-40" stroke-width="1.5" />
      <p class="theme-text-heading font-semibold text-base">Pratinjau Cetak Jadwal Ujian</p>
      <p class="theme-text-muted text-xs mt-1">
        Pilih agenda ujian di atas untuk menampilkan pratinjau cetak resmi madrasah.
      </p>
    </div>

    <!-- Floating Action Button Cetak untuk Mobile -->
    <div
      v-if="canPrint && isContentReady"
      class="sm:hidden fixed bottom-20 right-4 z-40 print:hidden"
    >
      <button
        type="button"
        @click="handlePrint"
        class="flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-xs shadow-xl transition-all border border-emerald-400/40"
      >
        <Printer class="w-4 h-4" />
        <span>Cetak</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import {
  Printer,
  Users,
  ArrowRight,
  ArrowLeftRight,
  FileDown,
  FileImage,
  Sparkles,
  Loader2,
  CheckCircle2,
  Info,
} from "lucide-vue-next";
import UiBaseButton from "~/components/ui/BaseButton.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import KopSurat from "~/components/document/KopSurat.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";
import { useNotiflix } from "~/composables/ui/useFeedback";

const {
  activeTab,
  isAdmin,
  selectedEventId,
  selectedKelas,
  printMode,
  selectedPengawasPrintId,
  eventList,
  eventOptions,
  selectedEvent,
  kelasList,
  kelasOptions,
  currentClassTingkat,
  madrasahData,
  currentEventSesiList,
  examDateList,
  kepalaMadrasahName,
  kepalaMadrasahNip,
  getCityName,
  getKelasName,
  getPengawasName,
  getMapelKode,
  gtkList,
  kurikulumData,
  detailData,
  getDetailForPrint,
  formatDateIndo,
  onEventChange,
  onKelasChange,
  proctorScheduleList,
  proctorPrintOptions,
  displayedProctorSchedules,
  handlePrint,
} = useJadwalUjian();

// Opsi Tampilan Master: Kode Abreviasi & Kode Pengawas (Default: Aktif)
const useAbbreviationMaster = ref<boolean>(true);

// ============================================================================
// Master Matrix: Kode Pengawas & Legenda Keterangan
// ============================================================================
// Daftar Pengawas Ruang yang bertugas pada event ini dengan penomoran urut (01, 02, ...)
const masterProctorList = computed(() => {
  if (!selectedEventId.value) return [];
  const evId = Number(selectedEventId.value);
  const eventDetails = (detailData.value || []).filter(
    (d: any) => Number(d.event_id) === evId && d.pengawas_id
  );
  const distinctIds = Array.from(
    new Set(
      eventDetails
        .map((d: any) => Number(d.pengawas_id))
        .filter((id: number) => !isNaN(id) && id > 0)
    )
  );

  const list = distinctIds.map((pid) => {
    const gtk = (gtkList.value || []).find((g: any) => Number(g.id) === pid);
    return {
      id: pid,
      nama_lengkap: gtk?.nama_lengkap || getPengawasName(pid) || `Pengawas ${pid}`,
      nip: gtk?.nip && gtk.nip !== "-" ? gtk.nip : null,
      tugas: gtk?.tugas || "Guru",
    };
  });

  // Urutkan A-Z berdasarkan nama guru
  list.sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap, "id"));

  return list.map((item, index) => ({
    ...item,
    code: String(index + 1).padStart(2, "0"),
  }));
});

const proctorCodeMap = computed(() => {
  const map = new Map<number, string>();
  masterProctorList.value.forEach((p) => {
    map.set(Number(p.id), p.code);
  });
  return map;
});

const getProctorCode = (pengawasId: any): string => {
  if (!pengawasId) return "";
  const code = proctorCodeMap.value.get(Number(pengawasId));
  return code || String(pengawasId);
};

// Legenda Kode Mata Pelajaran untuk Format Master (diurutkan alfabetis berdasarkan Kode)
const masterMapelLegend = computed(() => {
  if (!selectedEventId.value) return [];
  const evId = Number(selectedEventId.value);
  const eventDetails = (detailData.value || []).filter(
    (d: any) => Number(d.event_id) === evId && d.nama_mapel
  );

  const map = new Map<string, { kode: string; nama: string }>();

  eventDetails.forEach((d: any) => {
    const kode = getMapelKode(d);
    const nama = (d.nama_mapel || "").trim();
    if (kode && kode !== "-" && !map.has(kode)) {
      map.set(kode, { kode, nama });
    }
  });

  return Array.from(map.values()).sort((a, b) => a.kode.localeCompare(b.kode, "id"));
});

// ============================================================================
// Master Matrix: Paginasi Halaman Cerdas (Isi Halaman 1 Dulu Hingga Penuh)
// ============================================================================
const masterPageChunks = computed(() => {
  const dates = examDateList.value || [];
  if (dates.length === 0) return [];

  const s = currentEventSesiList.value.length || 2;

  // 1. Kapasitas jika seluruh tanggal muat dalam 1 lembar tunggal utuh (termasuk Keterangan & Tanda Tangan)
  // Dengan sel ringkas (py-1), 1 lembar Landscape mampu menampung hingga 14-15 baris (7 hari x 2 sesi)
  const maxDaysSinglePage = s <= 2 ? 7 : s === 3 ? 4 : 3;

  if (dates.length <= maxDaysSinglePage) {
    return [
      {
        pageIndex: 0,
        dates: dates,
        isFirstPage: true,
        isLastPage: true,
      },
    ];
  }

  // 2. Jika melebihi 1 halaman: ISI HALAMAN 1 DULU HINGGA OPTIMAL/PENUH
  // Halaman 1 tanpa footer (Keterangan & Tanda Tangan) dapat menampung hingga 7-8 hari (14-16 baris)
  const maxDaysPage1 = s <= 2 ? 7 : s === 3 ? 5 : 4;
  // Halaman berikutnya yang menampung sisa tanggal bersama Keterangan & Tanda Tangan
  const maxDaysSubsequentPage = s <= 2 ? 6 : s === 3 ? 4 : 3;

  const chunks: Array<{
    pageIndex: number;
    dates: any[];
    isFirstPage: boolean;
    isLastPage: boolean;
  }> = [];

  let remainingDates = [...dates];
  let pageIdx = 0;

  while (remainingDates.length > 0) {
    const isFirst = pageIdx === 0;
    let takeCount = isFirst ? maxDaysPage1 : maxDaysSubsequentPage;

    // Proteksi: jangan tinggalkan hanya 1 hari sendirian di halaman terakhir jika halaman sebelumnya bisa berbagi
    if (remainingDates.length > takeCount && remainingDates.length - takeCount === 1) {
      takeCount -= 1;
    }

    const currentDates = remainingDates.slice(0, takeCount);
    remainingDates = remainingDates.slice(takeCount);

    chunks.push({
      pageIndex: pageIdx,
      dates: currentDates,
      isFirstPage: isFirst,
      isLastPage: remainingDates.length === 0,
    });

    pageIdx++;
  }

  if (chunks.length > 0) {
    chunks[chunks.length - 1].isLastPage = true;
  }

  return chunks;
});

// Helper index nomor urut global tanggal ujian antar lembar halaman
const getGlobalDateIndex = (dateStr: string) => {
  const idx = (examDateList.value || []).findIndex((d) => d.dateStr === dateStr);
  return idx !== -1 ? idx + 1 : 1;
};

const printModeOptions = [
  { label: "Master", value: "master" },
  { label: "Per Hari", value: "per_hari" },
  { label: "Per Kelas", value: "per_kelas" },
  { label: "Per Pengawas", value: "per_pengawas" },
];

// Pilihan Hari untuk Cetak Per Hari
const selectedHariPrint = ref<string>("all");

const hariOptions = computed(() => {
  const options = [{ label: "Semua Hari", value: "all" }];
  examDateList.value.forEach((tgl) => {
    const d = new Date(tgl.dateStr);
    const shortDate = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    options.push({
      label: `${tgl.hari}, ${shortDate}`,
      value: tgl.dateStr,
    });
  });
  return options;
});

const displayedDailyList = computed(() => {
  if (!examDateList.value || examDateList.value.length === 0) return [];
  if (!selectedHariPrint.value || selectedHariPrint.value === "all") {
    return examDateList.value;
  }
  return examDateList.value.filter((d) => d.dateStr === selectedHariPrint.value);
});

const printDateFormatted = computed(() => {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

const printContainerClass = computed(() => {
  if (printMode.value === "master") {
    return "w-max min-w-[950px] print:w-full print:min-w-0";
  }
  if (printMode.value === "per_hari") {
    return currentEventSesiList.value.length > 2
      ? "w-max min-w-[950px] print:w-full print:min-w-0"
      : "w-max min-w-[720px] max-w-4xl print:w-full print:min-w-0";
  }
  return "w-max min-w-[720px] max-w-4xl print:w-full print:min-w-0";
});

const isContentReady = computed(() => {
  if (!selectedEvent.value) return false;
  if (printMode.value === "master") return true;
  if (printMode.value === "per_hari") return displayedDailyList.value.length > 0;
  if (printMode.value === "per_kelas") return !!selectedKelas.value;
  if (printMode.value === "per_pengawas") return displayedProctorSchedules.value.length > 0;
  return false;
});

const canPrint = computed(() => {
  if (!selectedEvent.value) return false;
  if (printMode.value === "master") return true;
  if (printMode.value === "per_hari") return displayedDailyList.value.length > 0;
  if (printMode.value === "per_kelas") return !!selectedKelas.value;
  if (printMode.value === "per_pengawas") return displayedProctorSchedules.value.length > 0;
  return false;
});

const getRuangKelasText = () => {
  if (!selectedKelas.value) return "-";
  // Cari salah satu detail yang terisi ruang
  for (const tgl of examDateList.value) {
    for (const sesi of currentEventSesiList.value) {
      const d = getDetailForPrint(tgl.dateStr, sesi.id, selectedKelas.value);
      if (d && d.ruang) return d.ruang;
    }
  }
  const kName = getKelasName(selectedKelas.value);
  return kName.toLowerCase().startsWith("ruang") ? kName : `Ruang ${kName}`;
};

const getRuangForClass = (dateStr: string, kelasId: string) => {
  for (const sesi of currentEventSesiList.value) {
    const d = getDetailForPrint(dateStr, sesi.id, kelasId);
    if (d && d.ruang) return d.ruang;
  }
  const kName = getKelasName(kelasId);
  return kName.toLowerCase().startsWith("ruang") ? kName : `Ruang ${kName}`;
};

// ============================================================================
// PDF & Image Generation
// ============================================================================
const { Notify } = useNotiflix();
const isGeneratingPdf = ref(false);
const isDownloadingJpg = ref(false);
const pdfStatus = ref<any>(null);

const checkPdfStatus = async () => {
  if (!selectedEvent.value) {
    pdfStatus.value = null;
    return;
  }

  let subId = "all";
  if (printMode.value === "per_hari") {
    subId = selectedHariPrint.value || "all";
  } else if (printMode.value === "per_kelas") {
    subId = selectedKelas.value || "all";
  } else if (printMode.value === "per_pengawas") {
    subId = String(selectedPengawasPrintId.value || "all");
  }

  try {
    const token = localStorage.getItem("user-token") || "";
    const res = await fetch(
      `/api/jadwal-ujian/pdf/status?event_id=${selectedEvent.value.id}&print_mode=${printMode.value}&sub_id=${encodeURIComponent(subId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (res.ok) {
      const json = await res.json();
      pdfStatus.value = json;
    }
  } catch (err) {
    console.error("Gagal cek status PDF:", err);
  }
};

const openPdfDocument = () => {
  if (!pdfStatus.value?.data?.r2_key) return;
  const token = localStorage.getItem("user-token") || "";
  const url = `/api/jadwal-ujian/pdf/download/${pdfStatus.value.data.r2_key}?token=${token}`;
  window.open(url, "_blank");
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatPdfDate = (isoStr?: string) => {
  if (!isoStr) return "-";
  try {
    const d = new Date(isoStr);
    return d.toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoStr;
  }
};

const generatePdfViaCloudflare = async () => {
  if (!selectedEvent.value || !isContentReady.value) return;

  const printAreaEl = document.getElementById("print-area");
  if (!printAreaEl) {
    Notify.failure("Konten dokumen cetak tidak ditemukan.");
    return;
  }

  isGeneratingPdf.value = true;
  Notify.info("Sedang membuat dokumen PDF resmi resolusi tinggi...");

  const isLandscape = printMode.value === "master";
  const renderWidthPx = isLandscape ? 1150 : 820;

  // Siapkan container off-screen dengan ukuran desktop stabil (agar tidak terpengaruh layar mobile)
  const tempContainer = document.createElement("div");
  tempContainer.style.cssText = `position:fixed;left:0;top:0;z-index:-9999;opacity:1;width:${renderWidthPx}px;overflow:hidden;pointer-events:none;background:#ffffff;`;

  const clonedEl = printAreaEl.cloneNode(true) as HTMLElement;
  clonedEl.style.cssText = `position:static;width:${renderWidthPx}px;background:#ffffff;color:#000000;padding:${isLandscape ? "12px 16px" : "24px"};margin:0;box-sizing:border-box;border:none;box-shadow:none;border-radius:0;`;
  clonedEl.classList.remove("border", "border-gray-300", "rounded-xl", "shadow-sm");

  // Hapus semua border/dashed pemisah halaman pada elemen clone agar tidak tercetak di PDF
  const pageBreakEls = clonedEl.querySelectorAll<HTMLElement>(".proctor-page-break");
  pageBreakEls.forEach((el) => {
    el.style.border = "none";
    el.style.borderBottom = "none";
    el.style.boxShadow = "none";
    el.style.paddingBottom = "0";
    el.style.marginBottom = "0";
    el.classList.remove("border-b-2", "border-dashed", "border-gray-300", "pb-8", "mb-8");
  });

  tempContainer.appendChild(clonedEl);
  document.body.appendChild(tempContainer);

  try {
    const { default: jsPDF } = await import("jspdf");
    const { toCanvas } = await import("html-to-image");

    // Beri waktu browser melayout DOM clone
    await new Promise((resolve) => setTimeout(resolve, 100));

    const pdf = new jsPDF({
      orientation: isLandscape ? "landscape" : "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pdfWidth = isLandscape ? 297 : 210;
    const pdfHeight = isLandscape ? 210 : 297;
    const margin = 8; // Margin 8mm keliling
    const targetWidth = pdfWidth - margin * 2;
    const targetHeight = pdfHeight - margin * 2;

    const pagesToRender: HTMLElement[] =
      pageBreakEls.length > 0 ? Array.from(pageBreakEls) : [clonedEl];

    for (let i = 0; i < pagesToRender.length; i++) {
      const pageEl = pagesToRender[i];
      const canvas = await toCanvas(pageEl, {
        quality: 0.98,
        backgroundColor: "#ffffff",
        pixelRatio: 2.5, // 300 DPI high-definition
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: "",
      });

      const pageCanvasHeight = Math.floor(canvas.width / (targetWidth / targetHeight));

      // Jika lembar halaman muat atau sedikit melebihi batas (toleransi hingga 15%),
      // render 1 lembar utuh secara proporsional agar tidak pernah memotong sel/teks!
      if (canvas.height <= pageCanvasHeight * 1.15) {
        if (i > 0) {
          pdf.addPage();
        }
        const imgData = canvas.toDataURL("image/jpeg", 0.96);
        const ratio = canvas.width / canvas.height;
        let renderW = targetWidth;
        let renderH = targetWidth / ratio;
        if (renderH > targetHeight) {
          renderH = targetHeight;
          renderW = targetHeight * ratio;
        }
        const posX = margin + (targetWidth - renderW) / 2;
        pdf.addImage(imgData, "JPEG", posX, margin, renderW, renderH, undefined, "FAST");
        continue;
      }

      // Fallback jika konten sebuah halaman sangat panjang tak berbatas
      let remainingHeight = canvas.height;
      let sourceY = 0;
      let isFirstChunk = true;

      while (remainingHeight > 0) {
        if (!isFirstChunk || i > 0) {
          pdf.addPage();
        }
        isFirstChunk = false;

        const chunkHeight = Math.min(pageCanvasHeight, remainingHeight);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = chunkHeight;
        const ctx = pageCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            canvas,
            0, sourceY, canvas.width, chunkHeight,
            0, 0, canvas.width, chunkHeight
          );
        }

        const chunkImgData = pageCanvas.toDataURL("image/jpeg", 0.96);
        const chunkRatio = canvas.width / chunkHeight;
        const renderH = targetWidth / chunkRatio;
        pdf.addImage(chunkImgData, "JPEG", margin, margin, targetWidth, renderH, undefined, "FAST");

        sourceY += chunkHeight;
        remainingHeight -= chunkHeight;
      }
    }

    const pdfBlob = pdf.output("blob");

    let subId = "all";
    if (printMode.value === "per_hari") {
      subId = selectedHariPrint.value || "all";
    } else if (printMode.value === "per_kelas") {
      subId = selectedKelas.value || "all";
    } else if (printMode.value === "per_pengawas") {
      subId = String(selectedPengawasPrintId.value || "all");
    }

    const safeTitle = (selectedEvent.value?.nama_ujian || "Ujian").replace(/[\s\/\\?%*:|"<>]+/g, "_");
    const fileName = `Jadwal_${printMode.value}_${safeTitle}.pdf`;

    // Upload Blob PDF ke server
    const formData = new FormData();
    formData.append("file", pdfBlob, fileName);
    formData.append("eventId", String(selectedEvent.value.id));
    formData.append("printMode", printMode.value);
    formData.append("subId", subId);
    formData.append("fileName", fileName);

    const token = localStorage.getItem("user-token") || "";
    const response = await fetch("/api/jadwal-ujian/pdf/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.statusMessage || errData.error || `HTTP ${response.status}`);
    }

    Notify.success("Dokumen PDF jadwal ujian berhasil dibuat!");
    await checkPdfStatus();
  } catch (err: any) {
    console.error("Gagal generate PDF:", err);
    Notify.failure(`Gagal generate PDF: ${err.message || "Unknown error"}`);
  } finally {
    if (tempContainer.parentNode) {
      document.body.removeChild(tempContainer);
    }
    isGeneratingPdf.value = false;
  }
};

const downloadJpgHighRes = async () => {
  if (!selectedEvent.value || !isContentReady.value) return;

  const printAreaEl = document.getElementById("print-area");
  if (!printAreaEl) {
    Notify.failure("Konten dokumen cetak tidak ditemukan.");
    return;
  }

  isDownloadingJpg.value = true;
  Notify.info("Sedang memproses gambar JPG resolusi tinggi...");

  const isLandscape = printMode.value === "master";
  const contentWidthPx = isLandscape ? 1150 : 820;
  const jpgMarginX = 36;
  const jpgMarginY = isLandscape ? 32 : 40;
  const renderWidthPx = contentWidthPx + jpgMarginX * 2;

  // Siapkan container off-screen dengan ukuran desktop stabil (agar tidak terpengaruh layar mobile)
  const tempContainer = document.createElement("div");
  tempContainer.style.cssText = `position:fixed;left:0;top:0;z-index:-9999;opacity:1;width:${renderWidthPx}px;overflow:hidden;pointer-events:none;background:#ffffff;`;

  const clonedEl = printAreaEl.cloneNode(true) as HTMLElement;
  clonedEl.style.cssText = `position:static;width:${renderWidthPx}px;background:#ffffff;color:#000000;margin:0;box-sizing:border-box;border:none;box-shadow:none;border-radius:0;`;
  clonedEl.classList.remove("border", "border-gray-300", "rounded-xl", "shadow-sm");

  // Hapus semua border/dashed pemisah halaman pada elemen clone agar tidak tercetak di JPG,
  // serta terapkan margin putih sekeliling template halaman khusus format gambar JPG
  const pageBreakEls = clonedEl.querySelectorAll<HTMLElement>(".proctor-page-break");
  if (pageBreakEls.length > 0) {
    clonedEl.style.padding = "0";
    pageBreakEls.forEach((el) => {
      el.style.border = "none";
      el.style.borderBottom = "none";
      el.style.boxShadow = "none";
      el.style.padding = `${jpgMarginY}px ${jpgMarginX}px`;
      el.style.marginBottom = "0";
      el.style.width = `${renderWidthPx}px`;
      el.style.boxSizing = "border-box";
      el.style.background = "#ffffff";
      el.classList.remove("border-b-2", "border-dashed", "border-gray-300", "pb-8", "mb-8");
    });
  } else {
    clonedEl.style.padding = `${jpgMarginY}px ${jpgMarginX}px`;
    clonedEl.style.width = `${renderWidthPx}px`;
    clonedEl.style.boxSizing = "border-box";
    clonedEl.style.background = "#ffffff";
  }

  tempContainer.appendChild(clonedEl);
  document.body.appendChild(tempContainer);

  try {
    const { toJpeg } = await import("html-to-image");

    // Beri jeda sejenak agar browser selesai melayout/paint DOM clone
    await new Promise((resolve) => setTimeout(resolve, 150));

    const safeTitle = (selectedEvent.value?.nama_ujian || "Ujian").replace(/[\s\/\\?%*:|"<>]+/g, "_");

    const pagesToRender: HTMLElement[] =
      pageBreakEls.length > 0 ? Array.from(pageBreakEls) : [clonedEl];

    // Batasi unduhan massal pengawas maksimal 15 file agar browser tidak memblokir download
    const maxPages = 15;
    const totalToDownload = Math.min(pagesToRender.length, maxPages);

    for (let i = 0; i < totalToDownload; i++) {
      const pageEl = pagesToRender[i];
      const dataUrl = await toJpeg(pageEl, {
        quality: 0.96,
        backgroundColor: "#ffffff",
        pixelRatio: 2.5, // 300 DPI high-definition
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: "",
      });

      let fileName = `Jadwal_${printMode.value}_${safeTitle}.jpg`;
      if (printMode.value === "per_hari") {
        const hari = selectedHariPrint.value || `Hari_${i + 1}`;
        fileName = `Jadwal_${safeTitle}_${hari}.jpg`;
      } else if (printMode.value === "per_kelas") {
        const kName = getKelasName(selectedKelas.value) || selectedKelas.value;
        fileName = `Jadwal_${safeTitle}_Kelas_${kName}.jpg`;
      } else if (printMode.value === "per_pengawas") {
        if (selectedPengawasPrintId.value !== "all") {
          const pName = getPengawasName(selectedPengawasPrintId.value).replace(/[\s\/\\?%*:|"<>]+/g, "_");
          fileName = `Jadwal_${safeTitle}_Pengawas_${pName}.jpg`;
        } else {
          fileName = `Jadwal_${safeTitle}_Pengawas_Hal_${i + 1}.jpg`;
        }
      } else if (pagesToRender.length > 1) {
        fileName = `Jadwal_Master_${safeTitle}_Hal_${i + 1}.jpg`;
      }

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (totalToDownload > 1) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    }

    if (pagesToRender.length > maxPages) {
      Notify.warning(`Hanya ${maxPages} lembar pertama yang diunduh. Gunakan fitur PDF untuk dokumen lengkap.`);
    } else {
      Notify.success("Gambar JPG resolusi tinggi berhasil diunduh!");
    }
  } catch (err: any) {
    console.error("Gagal unduh JPG:", err);
    Notify.failure(`Gagal unduh JPG: ${err.message || "Unknown error"}`);
  } finally {
    if (tempContainer.parentNode) {
      document.body.removeChild(tempContainer);
    }
    isDownloadingJpg.value = false;
  }
};

watch(
  [selectedEventId, printMode, selectedHariPrint, selectedKelas, selectedPengawasPrintId],
  () => {
    checkPdfStatus();
  },
  { immediate: true }
);

onMounted(() => {
  checkPdfStatus();
});
</script>

<style>
/* Memastikan warna dokumen cetak di layar preview dan cetak browser persis sama */
#print-area {
  background-color: #ffffff !important;
  color: #000000 !important;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

#print-area * {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

#print-area table {
  border-collapse: collapse !important;
  width: 100% !important;
}

#print-area th,
#print-area td {
  border-color: #000000 !important;
}

#print-area thead tr {
  background-color: #f3f4f6 !important;
}

.preview-scroll-wrapper {
  -webkit-overflow-scrolling: touch;
}

@media print {
  .preview-scroll-wrapper {
    overflow: visible !important;
    width: auto !important;
  }

  #print-area {
    width: 100% !important;
    max-width: none !important;
    min-width: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background-color: #ffffff !important;
    color: #000000 !important;
  }
}
</style>
