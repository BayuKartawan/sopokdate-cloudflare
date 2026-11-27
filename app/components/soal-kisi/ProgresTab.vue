<template>
  <div class="space-y-5">
    <!-- 1. Banner Informasi Ujian (Minimalist & Berjenjang) -->
    <div
      v-if="isAdmin || isKepalaMadrasah || settingData.is_active"
      class="p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <!-- Teks Info Ujian Pilihan -->
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-sm sm:text-base font-bold theme-text-heading">
            {{ activeExamEvent?.nama_ujian || settingData.jenis_ujian || 'Ujian Madrasah' }}
          </h2>
          <span
            class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
            :class="settingData.is_active ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'"
          >
            <span class="w-1.5 h-1.5 rounded-full" :class="settingData.is_active ? 'bg-emerald-500' : 'bg-rose-500'"></span>
            {{ settingData.is_active ? 'Pengiriman Buka' : 'Pengiriman Tutup' }}
          </span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
          <span>TP. {{ activeExamEvent?.tahun_pelajaran || settingData.tahun_pelajaran }} ({{ activeExamEvent?.semester || settingData.semester }})</span>
          <span v-if="settingData.deadline" class="text-slate-300 dark:text-slate-600">•</span>
          <span v-if="settingData.deadline">
            Batas Waktu: <strong class="text-amber-600 dark:text-amber-400 font-semibold">{{ formatDate(settingData.deadline) }}</strong>
          </span>
        </p>
      </div>

      <!-- Persentase Kelengkapan Badge (Admin / Kamad) -->
      <div v-if="isAdmin || isKepalaMadrasah" class="flex items-center gap-3 shrink-0">
        <div class="text-right">
          <p class="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Kelengkapan</p>
          <p class="text-base font-bold text-slate-900 dark:text-white">{{ progressPercentage }}%</p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-sm">
          {{ progressSubmittedCount }}/{{ progressList.length }}
        </div>
      </div>
    </div>

    <!-- 2. Stat Cards Ringkasan (Khusus Admin & Kepala Madrasah) -->
    <div v-if="isAdmin || isKepalaMadrasah" class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <!-- Total Mapel -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
        <div class="p-3 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-400 shrink-0">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Mapel</p>
          <p class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">{{ progressList.length }}</p>
        </div>
      </div>

      <!-- Disetujui -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
        <div class="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">Disetujui</p>
          <p class="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ statDiterimaCount }}</p>
        </div>
      </div>

      <!-- Menunggu Verifikasi -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
        <div class="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
          <Clock class="w-5 h-5" />
        </div>
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">Menunggu Verifikasi</p>
          <p class="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5">{{ statMenungguCount }}</p>
        </div>
      </div>

      <!-- Belum Unggah / Revisi -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
        <div class="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
          <AlertCircle class="w-5 h-5" />
        </div>
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-medium">Belum / Revisi</p>
          <p class="text-lg sm:text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5">{{ statBelumAtauRevisiCount }}</p>
        </div>
      </div>
    </div>

    <!-- 3. Filter Bar Terpisah (Khusus Admin & Kepala Madrasah) -->
    <div
      v-if="isAdmin || isKepalaMadrasah"
      class="p-4 rounded-2xl border theme-border theme-bg-surface shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4"
    >
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
        <!-- Filter Status -->
        <div class="w-full sm:w-44">
          <UiSearchableSelect
            v-model="progressStatusFilter"
            :options="statusFilterOptions"
            placeholder="Semua Status"
            search-placeholder="Cari status..."
          />
        </div>

        <!-- Filter Tingkat -->
        <div class="w-full sm:w-44">
          <UiSearchableSelect
            v-model="progressTingkatFilter"
            :options="tingkatFilterOptions"
            placeholder="Semua Tingkat"
            search-placeholder="Cari tingkat..."
          />
        </div>
      </div>

      <!-- Search -->
      <div class="w-full sm:w-64">
        <Search
          v-model="progressSearchQuery"
          placeholder="Cari mapel / guru..."
        />
      </div>
    </div>

    <!-- Kontainer Info Ditutup Khusus Guru / Non-Admin jika pengiriman nonaktif -->
    <div
      v-if="!isAdmin && !isKepalaMadrasah && !settingData.is_active"
      class="p-8 sm:p-12 rounded-2xl border theme-border-subtle theme-bg text-center space-y-4 max-w-lg mx-auto shadow-xs my-6"
    >
      <div class="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
        <Lock class="w-7 h-7" />
      </div>
      <div class="space-y-1.5">
        <h3 class="text-base sm:text-lg font-bold theme-text-heading">
          Pengiriman Soal &amp; Kisi-Kisi Ditutup
        </h3>
        <p class="text-xs sm:text-sm theme-text-muted leading-relaxed">
          Pengunggahan naskah soal dan kisi-kisi saat ini sedang ditutup atau dinonaktifkan oleh administrator.
        </p>
      </div>
      <div
        v-if="settingData.deadline"
        class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-zinc-500/10 text-xs theme-text-muted"
      >
        <Clock class="w-4 h-4 text-amber-500" />
        <span>Batas waktu pengumpulan: <strong class="theme-text">{{ formatDate(settingData.deadline) }}</strong></span>
      </div>
    </div>

    <!-- Section Khusus Guru: Tugas Mapel yang Diampu (Hanya tampil untuk Guru / Non-Admin jika aktif) -->
    <div
      v-if="canSendManuscript && !isAdmin && !isKepalaMadrasah && settingData.is_active"
      class="space-y-3"
    >
      <!-- Header Section Guru -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2">
          <Sparkles class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <h3 class="text-xs font-bold uppercase tracking-wider theme-text-heading">
            Tugas Mata Pelajaran Anda
          </h3>
        </div>
        <span
          v-if="myAssignedProgressList.length > 0"
          class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        >
          {{ myAssignedSubmittedCount }}/{{ myAssignedProgressList.length }} Terunggah
        </span>
      </div>

      <!-- VIEW MOBILE (< md): Minimalist Compact Cards -->
      <div v-if="myAssignedProgressList.length > 0" class="grid grid-cols-1 gap-2.5 md:hidden">
        <div
          v-for="item in myAssignedProgressList"
          :key="`card-${item.key}`"
          class="p-3.5 rounded-2xl border theme-border theme-bg-surface shadow-xs space-y-2.5"
        >
          <!-- Baris Atas: Tingkat & Status -->
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {{ formatTingkatLabel(item.tingkat) }}
            </span>
            <span
              class="text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1"
              :class="item.is_submitted ? getStatusBadgeClass(item.kiriman?.status) : 'bg-rose-500/10 text-rose-500'"
            >
              <CheckCircle2 v-if="item.kiriman?.status === 'diterima'" class="w-3 h-3" />
              <AlertCircle v-else-if="item.kiriman?.status === 'perlu_revisi'" class="w-3 h-3" />
              <Clock v-else-if="item.is_submitted" class="w-3 h-3" />
              <Minus v-else class="w-3 h-3" />
              {{ item.is_submitted ? formatStatusLabel(item.kiriman?.status) : 'Belum Unggah' }}
            </span>
          </div>

          <!-- Baris Tengah: Nama Mapel -->
          <h4 class="font-bold text-sm theme-text-heading leading-snug">
            {{ item.nama_mapel }}
          </h4>

          <!-- Berkas terunggah & Tanggal jika sudah ada -->
          <div
            v-if="item.is_submitted"
            class="flex items-center justify-between gap-2 pt-1 border-t theme-border-subtle text-xs"
          >
            <!-- Tombol Unduh Berkas -->
            <div class="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                v-if="item.kiriman?.file_soal_url"
                @click="downloadSoalKisiFile(item.kiriman.file_soal_url, getFormattedFileName('soal', item.kiriman || item), item.key + '_soal')"
                :disabled="isFileDownloading(item.key + '_soal')"
                class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-colors cursor-pointer disabled:opacity-60"
                title="Unduh Naskah Soal"
              >
                <Loader2 v-if="isFileDownloading(item.key + '_soal')" class="w-3 h-3 animate-spin" />
                <FileText v-else class="w-3 h-3" />
                <span>{{ isFileDownloading(item.key + '_soal') ? 'Mengunduh...' : 'Soal' }}</span>
              </button>
              <button
                type="button"
                v-if="item.kiriman?.file_kisi_url"
                @click="downloadSoalKisiFile(item.kiriman.file_kisi_url, getFormattedFileName('kisi', item.kiriman || item), item.key + '_kisi')"
                :disabled="isFileDownloading(item.key + '_kisi')"
                class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer disabled:opacity-60"
                title="Unduh Kisi-Kisi"
              >
                <Loader2 v-if="isFileDownloading(item.key + '_kisi')" class="w-3 h-3 animate-spin" />
                <FileSpreadsheet v-else-if="isExcelFile(item.kiriman?.file_kisi_name || item.kiriman?.file_kisi_url)" class="w-3 h-3" />
                <FileText v-else class="w-3 h-3" />
                <span>{{ isFileDownloading(item.key + '_kisi') ? 'Mengunduh...' : 'Kisi' }}</span>
              </button>
            </div>

            <!-- Tgl Upload -->
            <span v-if="item.kiriman?.created_at" class="text-[10px] theme-text-muted">
              {{ formatDate(item.kiriman.created_at) }}
            </span>
          </div>

          <!-- Alert Catatan Revisi jika ada -->
          <div
            v-if="item.is_submitted && item.kiriman?.catatan_admin"
            class="p-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs space-y-1"
          >
            <div class="font-bold flex items-center gap-1 text-[10px] uppercase">
              <AlertCircle class="w-3.5 h-3.5 shrink-0" />
              <span>Catatan Verifikator:</span>
            </div>
            <p class="text-[11px] leading-relaxed whitespace-pre-wrap">{{ item.kiriman.catatan_admin }}</p>
          </div>

          <!-- Tombol Aksi Mobile -->
          <div class="pt-1">
            <BaseButton
              :text="item.is_submitted ? 'Ubah Berkas' : 'Unggah Naskah'"
              size="sm"
              class="w-full"
              @click="openPengirimanModal(item)"
            >
              <template #icon>
                <FileUp v-if="item.is_submitted" class="w-3.5 h-3.5 shrink-0" />
                <Upload v-else class="w-3.5 h-3.5 shrink-0" />
              </template>
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- VIEW DESKTOP (>= md): Sleek Minimalist Table -->
      <div v-if="myAssignedProgressList.length > 0" class="hidden md:block">
        <BaseTable
          :columns="guruColumns"
          :items="myAssignedProgressList"
          empty-text="Belum ada mata pelajaran yang ditugaskan."
        >
          <!-- Cell No -->
          <template #cell-no="{ index }">
            <span class="theme-text-muted">{{ index + 1 }}</span>
          </template>

          <!-- Cell Tingkat -->
          <template #cell-tingkat="{ item }">
            <span class="theme-text font-medium">{{ formatTingkatLabel(item.tingkat) }}</span>
          </template>

          <!-- Cell Nama Mapel -->
          <template #cell-nama_mapel="{ value }">
            <span class="font-semibold theme-text-heading">{{ value }}</span>
          </template>

          <!-- Cell Berkas Soal & Kisi -->
          <template #cell-berkas="{ item }">
            <div v-if="item.is_submitted" class="flex items-center justify-center gap-1.5">
              <button
                type="button"
                v-if="item.kiriman?.file_soal_url"
                @click="downloadSoalKisiFile(item.kiriman.file_soal_url, getFormattedFileName('soal', item.kiriman || item), (item.key || item.id) + '_desk_soal')"
                :disabled="isFileDownloading((item.key || item.id) + '_desk_soal')"
                class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-colors cursor-pointer disabled:opacity-60"
                title="Unduh Naskah Soal"
              >
                <Loader2 v-if="isFileDownloading((item.key || item.id) + '_desk_soal')" class="w-3.5 h-3.5 animate-spin" />
                <FileText v-else class="w-3.5 h-3.5" />
                <span>{{ isFileDownloading((item.key || item.id) + '_desk_soal') ? 'Mengunduh...' : 'Soal' }}</span>
              </button>
              <button
                type="button"
                v-if="item.kiriman?.file_kisi_url"
                @click="downloadSoalKisiFile(item.kiriman.file_kisi_url, getFormattedFileName('kisi', item.kiriman || item), (item.key || item.id) + '_desk_kisi')"
                :disabled="isFileDownloading((item.key || item.id) + '_desk_kisi')"
                class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer disabled:opacity-60"
                title="Unduh Kisi-Kisi"
              >
                <Loader2 v-if="isFileDownloading((item.key || item.id) + '_desk_kisi')" class="w-3.5 h-3.5 animate-spin" />
                <FileSpreadsheet v-else-if="isExcelFile(item.kiriman?.file_kisi_name || item.kiriman?.file_kisi_url)" class="w-3.5 h-3.5" />
                <FileText v-else class="w-3.5 h-3.5" />
                <span>{{ isFileDownloading((item.key || item.id) + '_desk_kisi') ? 'Mengunduh...' : 'Kisi' }}</span>
              </button>
            </div>
            <span v-else class="text-xs theme-text-muted">-</span>
          </template>

          <!-- Cell Tgl Upload -->
          <template #cell-tgl_upload="{ item }">
            <span v-if="item.is_submitted && item.kiriman?.created_at" class="text-xs theme-text-muted whitespace-nowrap">
              {{ formatDate(item.kiriman.created_at) }}
            </span>
            <span v-else class="text-xs theme-text-muted">-</span>
          </template>

          <!-- Cell Status -->
          <template #cell-status="{ item }">
            <div class="flex flex-col items-center gap-1">
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                :class="item.is_submitted ? getStatusBadgeClass(item.kiriman?.status) : 'bg-rose-500/10 text-rose-500'"
              >
                <CheckCircle2 v-if="item.kiriman?.status === 'diterima'" class="w-3.5 h-3.5 shrink-0" />
                <AlertCircle v-else-if="item.kiriman?.status === 'perlu_revisi'" class="w-3.5 h-3.5 shrink-0" />
                <Clock v-else-if="item.is_submitted" class="w-3.5 h-3.5 shrink-0" />
                <Minus v-else class="w-3.5 h-3.5 shrink-0" />
                <span>{{ item.is_submitted ? formatStatusLabel(item.kiriman?.status) : 'Belum Unggah' }}</span>
              </span>

              <!-- Catatan Verifikator jika ada -->
              <div
                v-if="item.is_submitted && item.kiriman?.catatan_admin"
                class="max-w-50 text-[11px] leading-tight px-2 py-1 rounded border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-left"
                :title="item.kiriman.catatan_admin"
              >
                <div class="font-bold flex items-center gap-1 text-[10px] uppercase">
                  <MessageSquare class="w-3 h-3 shrink-0" />
                  <span>Catatan:</span>
                </div>
                <p class="truncate mt-0.5">{{ item.kiriman.catatan_admin }}</p>
              </div>
            </div>
          </template>

          <!-- Cell Aksi -->
          <template #cell-aksi="{ item }">
            <div class="flex items-center justify-center">
              <BaseButton
                :text="item.is_submitted ? 'Ubah' : 'Unggah'"
                size="sm"
                @click="openPengirimanModal(item)"
              >
                <template #icon>
                  <FileUp v-if="item.is_submitted" class="w-3.5 h-3.5 shrink-0" />
                  <Upload v-else class="w-3.5 h-3.5 shrink-0" />
                </template>
              </BaseButton>
            </div>
          </template>
        </BaseTable>
      </div>

      <!-- Keadaan jika guru belum dipetakan mapel di jadwal -->
      <div
        v-else
        class="py-8 px-4 text-center rounded-xl border border-dashed theme-border-subtle theme-bg flex flex-col items-center justify-center gap-2"
      >
        <Sparkles class="w-7 h-7 theme-text-faint" />
        <p class="text-xs font-semibold theme-text-heading">
          Belum ada jadwal mata pelajaran yang terpetakan untuk akun Anda.
        </p>
        <p class="text-[11px] theme-text-muted max-w-sm">
          Gunakan tombol di atas jika Anda ingin mengunggah naskah secara mandiri.
        </p>
      </div>
    </div>

    <!-- Tabel Progres Seluruh Mapel Ujian (Khusus Admin & Kepala Madrasah) -->
    <div v-if="isAdmin || isKepalaMadrasah" class="space-y-2">
      <div class="flex items-center justify-between px-1">
        <h3 class="text-xs font-bold uppercase tracking-wider theme-text-muted">
          Rekapitulasi Progres Seluruh Mapel Ujian
        </h3>
        <span class="text-xs theme-text-muted">
          Total: <strong class="theme-text">{{ filteredProgressList.length }}</strong> Mapel
        </span>
      </div>

      <BaseTable
        :columns="progressColumns"
        :items="paginatedProgressList"
        empty-text="Tidak ada mata pelajaran yang cocok dengan filter."
      >
      <!-- Cell No -->
      <template #cell-no="{ index }">
        <span class="theme-text-muted">
          {{ (progressCurrentPage - 1) * perPage + index + 1 }}
        </span>
      </template>

      <!-- Cell Tingkat -->
      <template #cell-tingkat="{ item }">
        <span class="theme-text">
          {{ formatTingkatLabel(item.tingkat) }}
        </span>
      </template>

      <!-- Cell Mapel -->
      <template #cell-nama_mapel="{ value }">
        <span class="font-medium theme-text-heading">
          {{ value }}
        </span>
      </template>

      <!-- Cell Guru Pengampu -->
      <template #cell-guru_pengampu="{ value }">
        <span :class="value ? 'theme-text' : 'theme-text-muted italic'">
          {{ value || 'Belum Ditentukan' }}
        </span>
      </template>

      <!-- Cell Soal -->
      <template #cell-soal="{ item }">
        <button
          type="button"
          v-if="item.kiriman?.file_soal_url"
          @click="downloadSoalKisiFile(item.kiriman.file_soal_url, getFormattedFileName('soal', item.kiriman || item), (item.key || item.id) + '_admin_soal')"
          :disabled="isFileDownloading((item.key || item.id) + '_admin_soal')"
          class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 hover:scale-105 transition-all shadow-2xs cursor-pointer disabled:opacity-60"
          title="Unduh Berkas Soal"
        >
          <Loader2 v-if="isFileDownloading((item.key || item.id) + '_admin_soal')" class="w-4 h-4 animate-spin" />
          <FileText v-else class="w-4 h-4" />
        </button>
        <span v-else class="text-sm theme-text-muted font-medium select-none">-</span>
      </template>

      <!-- Cell Kisi -->
      <template #cell-kisi="{ item }">
        <button
          type="button"
          v-if="item.kiriman?.file_kisi_url"
          @click="downloadSoalKisiFile(item.kiriman.file_kisi_url, getFormattedFileName('kisi', item.kiriman || item), (item.key || item.id) + '_admin_kisi')"
          :disabled="isFileDownloading((item.key || item.id) + '_admin_kisi')"
          class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 hover:scale-105 transition-all shadow-2xs cursor-pointer disabled:opacity-60"
          title="Unduh Berkas Kisi-Kisi"
        >
          <Loader2 v-if="isFileDownloading((item.key || item.id) + '_admin_kisi')" class="w-4 h-4 animate-spin" />
          <FileSpreadsheet v-else-if="isExcelFile(item.kiriman?.file_kisi_name || item.kiriman?.file_kisi_url)" class="w-4 h-4" />
          <FileText v-else class="w-4 h-4" />
        </button>
        <span v-else class="text-sm theme-text-muted font-medium select-none">-</span>
      </template>

      <!-- Cell Tgl Upload -->
      <template #cell-tgl_upload="{ item }">
        <span v-if="item.is_submitted && item.kiriman?.created_at" class="theme-text-muted text-xs whitespace-nowrap">
          {{ formatDate(item.kiriman.created_at) }}
        </span>
        <span v-else class="text-xs theme-text-muted font-medium select-none">-</span>
      </template>

      <!-- Cell Status -->
      <template #cell-status="{ item }">
        <div class="flex flex-col items-center gap-1">
          <!-- Disetujui -->
          <span
            v-if="item.is_submitted && item.kiriman?.status === 'diterima'"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          >
            <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
            <span>Disetujui</span>
          </span>
          <!-- Perlu Revisi -->
          <span
            v-else-if="item.is_submitted && item.kiriman?.status === 'perlu_revisi'"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400"
          >
            <AlertCircle class="w-3.5 h-3.5 shrink-0" />
            <span>Revisi</span>
          </span>
          <!-- Menunggu Review -->
          <span
            v-else-if="item.is_submitted"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400"
          >
            <Clock class="w-3.5 h-3.5 shrink-0" />
            <span>Menunggu</span>
          </span>
          <!-- Belum Unggah -->
          <span
            v-else
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-500 dark:text-zinc-400"
          >
            <Minus class="w-3.5 h-3.5 shrink-0" />
            <span>Belum</span>
          </span>

          <!-- Tampilan Catatan Admin jika ada -->
          <div
            v-if="item.is_submitted && item.kiriman?.catatan_admin"
            class="max-w-50 text-[11px] leading-tight px-2 py-1 rounded border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-left"
            title="Catatan Revisi dari Verifikator"
          >
            <div class="font-bold flex items-center gap-1 text-[10px] uppercase">
              <MessageSquare class="w-3 h-3 shrink-0" />
              <span>Catatan:</span>
            </div>
            <p class="truncate mt-0.5" :title="item.kiriman.catatan_admin">{{ item.kiriman.catatan_admin }}</p>
          </div>
        </div>
      </template>

      <!-- Cell Aksi -->
      <template #cell-aksi="{ item }">
        <div class="flex items-center justify-center gap-1.5">
          <BaseButton
            v-if="!item.is_submitted ? canSendManuscript : canEditItem(item.kiriman)"
            :icon-only="true"
            size="sm"
            :title="item.is_submitted ? 'Ubah Naskah' : 'Unggah Naskah'"
            @click="openPengirimanModal(item)"
          >
            <template #icon>
              <Upload v-if="!item.is_submitted" class="w-3.5 h-3.5" />
              <FileUp v-else class="w-3.5 h-3.5" />
            </template>
          </BaseButton>

          <BaseButton
            v-if="item.is_submitted && isAdmin"
            :icon-only="true"
            size="sm"
            title="Verifikasi Naskah"
            @click="openReviewModal(item.kiriman)"
          >
            <template #icon>
              <Pencil class="w-3.5 h-3.5 text-blue-500" />
            </template>
          </BaseButton>

          <BaseButton
            v-if="item.is_submitted && isAdmin"
            :icon-only="true"
            size="sm"
            title="Hapus Naskah"
            @click="deleteItem(item.kiriman)"
          >
            <template #icon>
              <Trash2 class="w-3.5 h-3.5 text-rose-500" />
            </template>
          </BaseButton>
        </div>
      </template>

      <!-- Footer Pagination Minimalist -->
      <template #footer>
        <div v-if="filteredProgressList.length > perPage" class="p-3.5 border-t theme-border flex justify-between items-center text-xs">
          <span class="theme-text-muted text-xs">
            Menampilkan {{ ((progressCurrentPage - 1) * perPage) + 1 }}-{{ Math.min(progressCurrentPage * perPage, filteredProgressList.length) }} dari {{ filteredProgressList.length }} data
          </span>
          <Pagination
            :current-page="progressCurrentPage"
            :total-pages="Math.ceil(filteredProgressList.length / perPage) || 1"
            @page-changed="progressCurrentPage = $event"
          />
        </div>
      </template>
    </BaseTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  BookOpen,
  Upload,
  Sparkles,
  FileText,
  FileSpreadsheet,
  FileUp,
  Pencil,
  Minus,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare,
  Download,
  Trash2,
  Loader2,
  Lock,
} from "lucide-vue-next";
import Search from "~/components/ui/Search.vue";
import Pagination from "~/components/ui/Pagination.vue";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import { useSoalKisi } from "~/composables/madrasah/useSoalKisi";

const {
  isAdmin,
  isGuru,
  isKepalaMadrasah,
  canSendManuscript,
  canEditItem,
  settingData,
  activeExamEvent,
  uniqueTingkatInExam,
  progressList,
  progressPercentage,
  progressSubmittedCount,
  filteredProgressList,
  paginatedProgressList,
  progressSearchQuery,
  progressStatusFilter,
  progressTingkatFilter,
  progressCurrentPage,
  myAssignedProgressList,
  myAssignedSubmittedCount,
  perPage,
  openPengirimanModal,
  openReviewModal,
  deleteItem,
  handleExportExcel,
  isExporting,
  formatTingkatLabel,
  formatStatusLabel,
  getStatusBadgeClass,
  formatDate,
  getFileDownloadUrl,
  isExcelFile,
  getFormattedFileName,
  downloadSoalKisiFile,
  isFileDownloading,
} = useSoalKisi();

const statusFilterOptions = [
  { label: "Semua Status", value: "" },
  { label: "Belum Unggah", value: "belum_kirim" },
  { label: "Sudah Unggah", value: "sudah_kirim" },
  { label: "Menunggu Review", value: "terkirim" },
  { label: "Disetujui", value: "diterima" },
  { label: "Perlu Revisi", value: "perlu_revisi" },
];

const statDiterimaCount = computed(() =>
  progressList.value.filter((i: any) => i.is_submitted && i.kiriman?.status === "diterima").length
);
const statMenungguCount = computed(() =>
  progressList.value.filter((i: any) => i.is_submitted && (!i.kiriman?.status || i.kiriman?.status === "menunggu_review" || i.kiriman?.status === "terkirim")).length
);
const statBelumAtauRevisiCount = computed(() =>
  progressList.value.filter((i: any) => !i.is_submitted || i.kiriman?.status === "perlu_revisi").length
);

const tingkatFilterOptions = computed(() => [
  { label: "Semua Tingkat", value: "" },
  ...uniqueTingkatInExam.value.map((t: any) => ({
    label: formatTingkatLabel(t),
    value: t,
  })),
]);

// Konfigurasi Kolom BaseTable Guru (Desktop)
const guruColumns = computed<TableColumn[]>(() => [
  { key: "no", label: "No", width: "w-12", align: "center" },
  { key: "tingkat", label: "Tingkat", width: "w-24", align: "center", nowrap: true },
  { key: "nama_mapel", label: "Mata Pelajaran" },
  { key: "berkas", label: "Naskah Soal & Kisi", align: "center" },
  { key: "tgl_upload", label: "Tgl Upload", width: "w-28", align: "center", nowrap: true },
  { key: "status", label: "Status", width: "w-36", align: "center", nowrap: true },
  { key: "aksi", label: "Aksi", width: "w-28", align: "center", nowrap: true },
]);

// Konfigurasi Kolom BaseTable Admin
const progressColumns = computed<TableColumn[]>(() => {
  const cols: TableColumn[] = [
    { key: "no", label: "No", width: "w-12", align: "center" },
    { key: "tingkat", label: "Tingkat", width: "w-24", align: "center", nowrap: true },
    { key: "nama_mapel", label: "Mata Pelajaran" },
    { key: "guru_pengampu", label: "Guru Pengampu" },
    { key: "soal", label: "Soal", width: "w-20", align: "center" },
    { key: "kisi", label: "Kisi", width: "w-20", align: "center" },
    { key: "tgl_upload", label: "Tgl Upload", width: "w-28", align: "center", nowrap: true },
    { key: "status", label: "Status", width: "w-36", align: "center", nowrap: true },
  ];
  if (canSendManuscript.value || isAdmin.value) {
    cols.push({ key: "aksi", label: "Aksi", width: "w-24", align: "center", nowrap: true });
  }
  return cols;
});
</script>
