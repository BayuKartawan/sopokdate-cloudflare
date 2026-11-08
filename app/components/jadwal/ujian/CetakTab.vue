<template>
  <div class="space-y-6">
    <!-- Control Options (Hidden on print) -->
    <div class="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center gap-4 print:hidden">
      <!-- 1. Agenda -->
      <div class="flex flex-col gap-1.5 w-full sm:w-60">
        <label class="text-xs font-semibold text-zinc-400">Agenda</label>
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
        <label class="text-xs font-semibold text-zinc-400">Format</label>
        <UiSearchableSelect
          v-model="printMode"
          :options="printModeOptions"
          placeholder="Pilih Format"
        />
      </div>

      <!-- 3A. Selector Hari (Hanya muncul jika mode per_hari) -->
      <div v-if="printMode === 'per_hari'" class="flex flex-col gap-1.5 w-full sm:w-48">
        <label class="text-xs font-semibold text-zinc-400">Hari</label>
        <UiSearchableSelect
          v-model="selectedHariPrint"
          :options="hariOptions"
          placeholder="Pilih Hari"
          search-placeholder="Cari hari..."
        />
      </div>

      <!-- 3B. Selector Kelas (Hanya muncul jika mode per_kelas) -->
      <div v-if="printMode === 'per_kelas'" class="flex flex-col gap-1.5 w-full sm:w-40">
        <label class="text-xs font-semibold text-zinc-400">Kelas</label>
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
        <label class="text-xs font-semibold text-zinc-400">Pengawas</label>
        <UiSearchableSelect
          v-model="selectedPengawasPrintId"
          :options="proctorPrintOptions"
          placeholder="Pilih Pengawas"
          search-placeholder="Cari pengawas..."
        />
      </div>

      <!-- Tombol Aksi Cetak & PDF -->
      <div class="sm:ml-auto w-full sm:w-auto flex flex-wrap items-center gap-2.5">
        <!-- 1. Tombol Buka / Unduh PDF Resmi (Muncul jika file sudah ada di R2, bisa diakses User & Admin) -->
        <button
          v-if="pdfStatus?.exists"
          type="button"
          @click="openPdfDocument"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-sm"
          title="Buka / Unduh Dokumen PDF Resmi yang tersimpan di Cloudflare R2"
        >
          <FileDown class="w-4 h-4" />
          <span>Lihat PDF Resmi</span>
        </button>

        <!-- 2. Tombol Generate PDF & Simpan ke R2 (Hanya Admin, Hemat Kuota Cloudflare) -->
        <button
          v-if="isAdmin"
          type="button"
          :disabled="!canPrint || isGeneratingPdf"
          @click="generatePdfViaCloudflare"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors shadow-sm"
          :title="pdfStatus?.exists ? 'Re-generate & perbarui PDF di Cloudflare R2' : 'Generate PDF dan simpan ke Cloudflare R2'"
        >
          <Loader2 v-if="isGeneratingPdf" class="w-4 h-4 animate-spin" />
          <Sparkles v-else class="w-4 h-4" />
          <span>{{ isGeneratingPdf ? 'Generating...' : (pdfStatus?.exists ? 'Regenerate PDF (R2)' : 'Generate PDF (R2)') }}</span>
        </button>

        <!-- 3. Tombol Cetak Browser Standar -->
        <UiBaseButton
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

    <!-- Banner Status PDF Resmi (Cloudflare R2) -->
    <template v-if="selectedEvent && isContentReady">
      <!-- Jika PDF sudah tersedia -->
      <div
        v-if="pdfStatus?.exists"
        class="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs print:hidden"
      >
        <div class="flex items-center gap-2 text-emerald-300">
          <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            PDF resmi tersedia di Cloudflare R2:
            <strong class="text-white">{{ pdfStatus.data.file_name }}</strong>
            <span class="text-zinc-400 text-[11px] ml-1">({{ formatFileSize(pdfStatus.data.file_size) }} &bull; Diperbarui {{ formatPdfDate(pdfStatus.data.updated_at) }})</span>
          </span>
        </div>
        <button
          type="button"
          @click="openPdfDocument"
          class="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-xs transition-colors shrink-0"
        >
          <FileDown class="w-3.5 h-3.5" />
          <span>Buka PDF</span>
        </button>
      </div>

      <!-- Jika PDF belum ada dan role adalah user biasa -->
      <div
        v-else-if="!isAdmin"
        class="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center gap-2 text-xs text-zinc-400 print:hidden"
      >
        <Info class="w-4 h-4 text-amber-400 shrink-0" />
        <span>Dokumen PDF resmi belum di-generate oleh Admin di Cloudflare R2. Anda dapat melihat pratinjau di bawah atau mencetak langsung via tombol cetak dokumen.</span>
      </div>
    </template>

    <!-- Empty State jika Mode Pengawas tapi belum ada tugas pengawas -->
    <div
      v-if="selectedEvent && printMode === 'per_pengawas' && proctorScheduleList.length === 0"
      class="text-center py-16 bg-zinc-900/40 rounded-xl border border-dashed border-zinc-800 print:hidden p-6 space-y-3"
    >
      <Users class="w-12 h-12 mx-auto text-zinc-600" />
      <p class="text-zinc-200 font-semibold text-sm">Belum Ada Pengawas yang Ditugaskan</p>
      <p class="text-zinc-400 text-xs max-w-md mx-auto leading-relaxed">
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
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-md"
      >
        <span>Ke Tab Susun Jadwal</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- KONDISI B: DOKUMEN SIAP DICETAK -->
    <template v-else-if="selectedEvent && isContentReady">
      <!-- Indikator Geser Layar untuk Mode Mobile -->
      <div
        class="flex items-center gap-2 px-3.5 py-2 text-xs text-zinc-400 bg-zinc-900/90 border border-zinc-800 rounded-xl sm:hidden print:hidden"
      >
        <ArrowLeftRight class="w-4 h-4 shrink-0 text-emerald-400" />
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
          class="bg-white border border-gray-300 rounded-xl p-4 sm:p-6 md:p-8 print:p-0 print:border-none print:bg-white text-black font-sans antialiased shadow-sm mx-auto transition-all"
          :class="printContainerClass"
          style="color: #000000; background-color: #ffffff;"
        >
        <!-- =============================================================== -->
        <!-- FORMAT 1: CETAK MASTER (SELURUH KELAS / MATRIKS LANDSCAPE)      -->
        <!-- =============================================================== -->
        <div v-if="printMode === 'master'">
        <!-- KOP SURAT MADRASAH RESMI -->
        <KopSurat class="mb-4" />

        <!-- JUDUL DOKUMEN -->
        <div class="text-center mb-6">
          <h2 class="text-base sm:text-lg font-bold uppercase tracking-wider text-black">
            JADWAL {{ selectedEvent.nama_ujian }}
          </h2>
          <p class="text-xs font-semibold text-gray-700 print:text-black uppercase mt-1 tracking-wide">
            TAHUN PELAJARAN {{ selectedEvent.tahun_pelajaran }} &bull; SEMESTER {{ selectedEvent.semester.toUpperCase() }}
          </p>
        </div>

        <table class="w-full border-collapse border border-black text-xs text-black">
          <thead>
            <tr class="bg-gray-100 text-black font-bold uppercase text-center border-b border-black">
              <th class="p-2 border border-black w-10 text-[11px] tracking-wider text-center">No</th>
              <th class="p-2 border border-black w-32 text-[11px] tracking-wider text-left pl-3">Hari, Tanggal</th>
              <th class="p-2 border border-black w-24 text-[11px] tracking-wider text-center">Sesi</th>
              <th class="p-2 border border-black w-24 text-[11px] tracking-wider text-center">Waktu</th>
              <!-- Kolom per kelas -->
              <th
                v-for="k in kelasList"
                :key="k.id_kelas"
                class="p-2 border border-black text-[11px] tracking-wider text-center min-w-24"
              >
                {{ k.nama_kelas || k.id_kelas }}
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(tgl, tglIdx) in examDateList" :key="tgl.dateStr">
              <tr
                v-for="(sesi, sesiIdx) in currentEventSesiList"
                :key="`${tgl.dateStr}_${sesi.id}`"
                class="border-b border-black text-center"
              >
                <!-- Kolom No & Tanggal hanya di-render sekali per tanggal (rowspan) -->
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
                  class="p-2 border border-black align-middle bg-gray-50 text-left pl-3 text-black"
                >
                  <div class="font-bold text-xs">{{ tgl.hari }}</div>
                  <div class="text-[11px] text-gray-600 font-normal mt-0.5">{{ tgl.formattedDate }}</div>
                </td>

                <!-- Sesi & Jam -->
                <td class="p-2 border border-black font-medium text-xs text-center text-black">
                  {{ sesi.nama_sesi }}
                </td>
                <td class="p-2 border border-black text-xs text-center text-black whitespace-nowrap">
                  {{ sesi.jam_mulai }} - {{ sesi.jam_selesai }}
                </td>

                <!-- Kolom Mapel per Kelas -->
                <td
                  v-for="k in kelasList"
                  :key="k.id_kelas"
                  class="p-2 border border-black text-xs text-center"
                >
                  <span v-if="getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas)" class="font-bold text-black">
                    {{ getDetailForPrint(tgl.dateStr, sesi.id, k.id_kelas).nama_mapel }}
                  </span>
                  <span v-else class="text-gray-400 font-light">-</span>
                </td>
              </tr>
            </template>
          </tbody>
        </table>

        <!-- TANDA TANGAN MASTER -->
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
      class="text-center py-20 bg-zinc-900/20 rounded-xl border border-dashed border-zinc-800 print:hidden"
    >
      <Printer class="w-14 h-14 mx-auto mb-3 text-zinc-700" stroke-width="1.5" />
      <p class="text-zinc-300 font-semibold text-base">Pratinjau Cetak Jadwal Ujian</p>
      <p class="text-zinc-500 text-xs mt-1">
        Pilih agenda ujian di atas untuk menampilkan pratinjau cetak resmi madrasah.
      </p>
    </div>

    <!-- Floating Action Button Cetak untuk Mobile -->
    <div
      v-if="canPrint && isContentReady"
      class="sm:hidden fixed bottom-6 right-4 z-40 print:hidden"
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
  getDetailForPrint,
  formatDateIndo,
  onEventChange,
  onKelasChange,
  proctorScheduleList,
  proctorPrintOptions,
  displayedProctorSchedules,
  handlePrint,
} = useJadwalUjian();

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
// Cloudflare Compute Browser Run: PDF Generation & R2 Management
// ============================================================================
const { Notify } = useNotiflix();
const isGeneratingPdf = ref(false);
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
    console.error("Gagal cek status PDF R2:", err);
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
  Notify.info("Sedang membuat PDF resolusi tinggi dan menyimpan ke Cloudflare R2...");

  const isLandscape = printMode.value === "master";
  const renderWidthPx = isLandscape ? 1150 : 820;

  // Siapkan container off-screen dengan ukuran desktop stabil (agar tidak terpengaruh layar mobile)
  const tempContainer = document.createElement("div");
  tempContainer.style.cssText = `position:fixed;left:0;top:0;z-index:-9999;opacity:1;width:${renderWidthPx}px;overflow:hidden;pointer-events:none;background:#ffffff;`;

  const clonedEl = printAreaEl.cloneNode(true) as HTMLElement;
  clonedEl.style.cssText = `position:static;width:${renderWidthPx}px;background:#ffffff;color:#000000;padding:24px;margin:0;box-sizing:border-box;`;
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

    const pageBreakEls = clonedEl.querySelectorAll<HTMLElement>(".proctor-page-break");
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

    const safeTitle = selectedEvent.value.nama_ujian.replace(/[\s\/\\?%*:|"<>]+/g, "_");
    const fileName = `Jadwal_${printMode.value}_${safeTitle}.pdf`;

    // Upload Blob PDF ke server Cloudflare R2 & catat di D1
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

    Notify.success("PDF jadwal ujian berhasil dibuat dan tersimpan di Cloudflare R2!");
    await checkPdfStatus();
  } catch (err: any) {
    console.error("Gagal generate PDF ke Cloudflare R2:", err);
    Notify.failure(`Gagal generate PDF: ${err.message || "Unknown error"}`);
  } finally {
    if (tempContainer.parentNode) {
      document.body.removeChild(tempContainer);
    }
    isGeneratingPdf.value = false;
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
