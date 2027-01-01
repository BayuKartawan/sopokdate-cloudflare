<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
      <!-- Top Nav Header -->
      <PageHeader
        :title="`Pengisian EDM — Bagian ${bagianCode}`"
        :breadcrumbs="[
          { label: 'EDM', to: '/edm/rekap' },
          { label: 'Isi EDM', to: '/edm/isi' },
          { label: `Bagian ${bagianCode}` }
        ]"
      >
        <template #leading>
          <BaseButton
            to="/edm/isi"
            variant="outline"
            text="Kembali"
            title="Kembali ke Daftar Bagian EDM"
            class="w-full sm:w-auto"
          >
            <template #icon><ArrowLeft class="w-4 h-4" /></template>
          </BaseButton>
        </template>
        <template #actions>
          <!-- Info Tim -->
          <BaseButton
            variant="outline"
            text="Info Tim"
            title="Lihat info anggota tim bagian ini"
            class="w-full sm:w-auto"
            @click="teamInfoDialog.show = true"
          >
            <template #icon><UsersRound class="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Skeleton Loader -->
      <div v-if="isPageLoading || isLoading" class="space-y-4 animate-pulse">
        <!-- Navigasi Indikator Skeleton -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="h-4 w-32 rounded-md bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-5 w-20 rounded-full bg-emerald-500/10"></div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div
              v-for="i in 8"
              :key="'skel-btn-' + i"
              class="h-9 w-11 rounded-xl bg-slate-200 dark:bg-slate-800"
            ></div>
          </div>
        </div>

        <!-- Card Indikator Skeleton -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-7 space-y-5">
          <div class="space-y-2 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div class="h-5 w-24 rounded-md bg-emerald-500/10"></div>
            <div class="h-6 w-3/4 rounded-md bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-4 w-1/2 rounded-md bg-slate-200 dark:bg-slate-800"></div>
          </div>

          <div class="space-y-4 pt-2">
            <div class="h-20 w-full rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"></div>
            <div class="h-28 w-full rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div class="h-20 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"></div>
              <div class="h-20 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"></div>
            </div>
          </div>
        </div>

        <!-- Footer Navigasi Skeleton -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-4 flex items-center justify-between gap-3">
          <div class="h-9 w-24 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-9 w-36 rounded-xl bg-emerald-500/20"></div>
          <div class="h-9 w-24 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
        </div>
      </div>

      <!-- Access Denied / Invalid Bagian State -->
      <div
        v-else-if="accessDenied"
        class="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border theme-border theme-bg-surface"
      >
        <div class="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center mb-4 text-rose-500">
          <AlertTriangle class="w-8 h-8" />
        </div>
        <h2 class="font-bold text-lg text-slate-900 dark:text-white mb-1.5">
          Akses Ditolak
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
          {{ accessDeniedMessage }}
        </p>
        <BaseButton
          to="/edm/isi"
          variant="outline"
          text="Kembali ke Daftar Bagian"
        />
      </div>

      <!-- Empty State: No Indicators -->
      <div
        v-else-if="indikatorList.length === 0"
        class="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border theme-border theme-bg-surface"
      >
        <div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center mb-4 text-slate-400 dark:text-slate-500">
          <ListChecks class="w-8 h-8" />
        </div>
        <h2 class="font-bold text-lg text-slate-900 dark:text-white mb-1.5">
          Belum Ada Indikator / Soal
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
          Tidak ada instrumen yang ditemukan untuk Bagian {{ bagianCode }}. Silakan periksa pengaturan tahun anggaran.
        </p>
        <BaseButton
          to="/edm/isi"
          variant="outline"
          text="Kembali ke Daftar Bagian"
        />
      </div>

      <!-- Soal Pagination & Card Container -->
      <div v-else class="space-y-6">
        <!-- Navigasi Soal / Indikator Pills Card -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 shadow-xs">
          <!-- Header Bar Navigasi -->
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Navigasi Indikator
            </span>
            <span class="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {{ answeredCount }}/{{ indikatorList.length }} Terisi
            </span>
          </div>

          <!-- Button Pills (Touch-friendly & Clean) -->
          <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              v-for="(item, idx) in indikatorList"
              :key="item.kode_soal || idx"
              @click="goToPage(idx + 1)"
              class="h-9 min-w-10 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer select-none border"
              :class="[
                currentPage === idx + 1
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs font-extrabold ring-2 ring-emerald-500/30'
                  : savedAnswers[item.kode_soal]?.skor
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-bold hover:bg-emerald-500/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400'
              ]"
            >
              <span>{{ item.kode_soal || (idx + 1) }}</span>
              <span
                v-if="savedAnswers[item.kode_soal]?.skor && currentPage !== idx + 1"
                class="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-1.5 shrink-0"
              ></span>
            </button>
          </div>
        </div>

        <!-- Single Soal Card (1 Soal per Halaman) -->
        <div
          v-if="currentItem"
          id="soal-card"
          class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-7 shadow-xs space-y-6 transition-all duration-200"
          :class="localAnswers[currentItem.kode_soal]?.skor ? 'ring-1 ring-emerald-500/30' : ''"
        >
          <!-- Header: Pertanyaan + Last Updated Info -->
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div class="flex-1 min-w-0 space-y-2">
              <div class="flex items-center gap-2">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  Indikator {{ currentItem.kode_soal }}
                </span>
                <span v-if="currentItem.bobot" class="text-xs text-slate-500 dark:text-slate-400">
                  Bobot: {{ currentItem.bobot }}
                </span>
              </div>
              <h2 class="text-base sm:text-lg font-bold leading-relaxed text-slate-900 dark:text-white wrap-break-word whitespace-pre-line">
                {{ currentItem.pertanyaan }}
              </h2>
            </div>

            <div
              v-if="localAnswers[currentItem.kode_soal]?.updated_by_nama"
              class="text-xs px-3 py-1.5 rounded-lg self-start shrink-0 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
            >
              Diperbarui oleh: <strong class="text-slate-900 dark:text-slate-200">{{ localAnswers[currentItem.kode_soal].updated_by_nama }}</strong>
            </div>
          </div>

          <!-- ─── Panduan & Daftar Bukti yang Diminta ─── -->
          <div
            v-if="currentBuktiItems.length > 0 || currentItem.bukti_yang_diminta"
            class="rounded-2xl p-4 sm:p-5 bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-3.5"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <strong class="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <FileText class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                Panduan Bukti Fisik yang Perlu Disiapkan
              </strong>
              <span
                v-if="currentBuktiItems.length > 0"
                class="text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                <strong class="text-emerald-600 dark:text-emerald-400">{{ checkedBuktiCount }}/{{ currentBuktiItems.length }} poin terunggah</strong>
                · {{ currentBuktiItems.filter(b => b.wajib).length }} wajib ·
                {{ currentBuktiItems.filter(b => !b.wajib).length }} pendukung
              </span>
            </div>

            <!-- Structured List (bukti_items with auto-checklist) -->
            <div
              v-if="currentBuktiItems.length > 0"
              class="space-y-2.5"
            >
              <div
                v-for="b in currentBuktiItems"
                :key="`${currentItem.kode_soal}-bukti-${b.no}`"
                class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-3.5 rounded-xl border transition-colors"
                :class="getBuktiFileCount(b.no) > 0
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/35'
                  : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800'"
              >
                <div class="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    class="w-6 h-6 rounded-lg border text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                    :class="getBuktiFileCount(b.no) > 0
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'"
                    :title="getBuktiFileCount(b.no) > 0 ? `Terunggah (${getBuktiFileCount(b.no)} file)` : `Poin ${b.no}`"
                  >
                    <CheckCircle2 v-if="getBuktiFileCount(b.no) > 0" class="w-3.5 h-3.5" />
                    <template v-else>{{ b.no }}</template>
                  </span>
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {{ b.no }}. {{ b.judul }}
                      </span>
                      <span
                        v-if="b.wajib"
                        class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                      >
                        Wajib
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300/70 dark:border-slate-700"
                      >
                        Pendukung
                      </span>
                      <span
                        v-if="getBuktiFileCount(b.no) > 0"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                      >
                        {{ getBuktiFileCount(b.no) }} file
                      </span>
                    </div>
                    <p
                      v-if="b.penjelasan"
                      class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed"
                    >
                      {{ b.penjelasan }}
                    </p>
                  </div>
                </div>

                <!-- Action Buttons (Template / Contoh) -->
                <div
                  v-if="b.template_url || b.contoh_url"
                  class="flex flex-wrap items-center gap-2 sm:shrink-0 pl-9 sm:pl-0"
                >
                  <BaseButton
                    v-if="b.template_url"
                    :href="b.template_url"
                    :target="isExternalUrl(b.template_url) ? '_blank' : undefined"
                    :download="isExternalUrl(b.template_url) ? undefined : true"
                    variant="soft"
                    size="sm"
                    text="Unduh Template"
                    :title="`Unduh template ${b.judul}`"
                  >
                    <template #icon><Download class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                  <BaseButton
                    v-if="b.contoh_url"
                    variant="secondary"
                    size="sm"
                    text="Lihat Contoh"
                    :title="`Lihat contoh ${b.judul}`"
                    @click="openContohPreview(b)"
                  >
                    <template #icon><Eye class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                </div>
              </div>
            </div>

            <!-- Fallback Legacy List -->
            <div v-else-if="getLines(currentItem.bukti_yang_diminta).length > 0" class="space-y-1.5">
              <div
                v-for="(line, lIdx) in getLines(currentItem.bukti_yang_diminta)"
                :key="lIdx"
                class="flex items-start gap-2 wrap-break-word"
              >
                <span v-if="parseLineItem(line).number" class="font-bold shrink-0 text-emerald-600 dark:text-emerald-400 select-none min-w-5 text-left">
                  {{ parseLineItem(line).number }}
                </span>
                <span v-else class="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                <span class="flex-1 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {{ parseLineItem(line).text }}
                </span>
              </div>
            </div>

            <!-- Catatan Format & Video -->
            <div class="flex items-start gap-2 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
              <Info class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p class="leading-relaxed">
                Format unggahan yang didukung: <strong class="text-slate-800 dark:text-slate-200">JPG, PNG, WEBP, atau PDF (maks. 2 MB/file)</strong>.
                Jika bukti berupa <strong>video</strong>, unggah foto/tangkapan layar kegiatan atau file PDF berisi tautan video.
              </p>
            </div>
          </div>

          <!-- ─── Step 1: Unggah Berkas ─── -->
          <div class="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div class="flex items-center gap-2.5">
              <span
                v-if="isAdmin"
                class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0"
              >1</span>
              <Upload v-else class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span class="text-sm font-bold text-slate-900 dark:text-white">Unggah Berkas Bukti Fisik</span>
              <span class="text-xs text-slate-500 dark:text-slate-400">({{ currentFileCount }}/10 file)</span>
            </div>

            <!-- Drop Zone -->
            <div
              v-if="currentFileCount < 10"
              class="relative rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all cursor-pointer group"
              :class="isDragging
                ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/30 hover:border-emerald-500/60 hover:bg-emerald-500/5'"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleFileDrop"
              @click="triggerFileInput"
            >
              <input
                ref="fileInputRef"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                class="hidden"
                @change="handleFileSelect"
              >
              <div class="flex flex-col items-center gap-2.5">
                <div
                  class="w-12 h-12 rounded-2xl flex items-center justify-center transition-colors"
                  :class="isDragging ? 'bg-emerald-500/20 text-emerald-600' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105'"
                >
                  <Upload class="w-6 h-6" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-900 dark:text-white">
                    <span v-if="isDragging">Lepaskan file di sini</span>
                    <span v-else>Tarik & lepas file di sini, atau <span class="text-emerald-600 dark:text-emerald-400 underline decoration-2">pilih file</span></span>
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Format gambar (JPG, PNG, WEBP) atau PDF · Maksimal 2 MB per file
                  </p>
                </div>
              </div>
            </div>

            <!-- Upload Progress (shown during save/upload) -->
            <div v-if="isUploading" class="rounded-xl p-3.5 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <div class="flex items-center gap-3">
                <div class="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin shrink-0"></div>
                <span class="text-sm font-medium text-slate-900 dark:text-white">Mengunggah & menyimpan berkas...</span>
              </div>
            </div>

            <!-- Draft indicator banner -->
            <div
              v-if="currentItem && hasDraftFileChanges(currentItem.kode_soal)"
              class="p-3.5 rounded-xl flex items-center gap-3 bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25"
            >
              <AlertTriangle class="w-5 h-5 text-amber-500 shrink-0" />
              <div class="text-xs font-medium leading-relaxed">
                Ada perubahan berkas (draf) yang belum disimpan:
                <span v-if="getDraftNewFiles(currentItem.kode_soal).length > 0" class="font-bold">
                  {{ getDraftNewFiles(currentItem.kode_soal).length }} file baru ditambahkan.
                </span>
                <span v-if="getDraftDeleteIds(currentItem.kode_soal).length > 0" class="font-bold">
                  {{ getDraftDeleteIds(currentItem.kode_soal).length }} file ditandai hapus.
                </span>
                Tekan <strong>{{ isAdmin ? 'Simpan Jawaban' : 'Simpan Berkas' }}</strong> di bawah untuk menerapkan perubahan.
              </div>
            </div>

            <!-- Combined Files List (server files + draft new files) -->
            <div v-if="currentDisplayFiles.length > 0" class="space-y-2">
              <!-- Server files (existing, saved on server) -->
              <div
                v-for="file in currentServerFilesVisible"
                :key="'srv-' + file.id"
                class="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 transition-colors group/file"
              >
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <!-- Thumbnail / Icon -->
                  <div class="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      v-if="file.mime_type.startsWith('image/')"
                      :src="getBuktiPreviewUrl(file.r2_key)"
                      :alt="file.original_name"
                      class="w-10 h-10 object-cover rounded-xl"
                    >
                    <FileText v-else class="w-5 h-5 text-rose-500" />
                  </div>

                  <!-- File Info -->
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold truncate text-slate-900 dark:text-white">
                      {{ file.original_name }}
                    </p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {{ formatFileSize(file.file_size) }}
                      <span v-if="file.uploader_nama"> · oleh {{ file.uploader_nama }}</span>
                      <span class="ml-1 text-emerald-600 dark:text-emerald-400 font-semibold">✓ Tersimpan</span>
                    </p>
                  </div>
                </div>

                <!-- Tag Selector + Actions -->
                <div class="flex items-center gap-2 min-w-0 w-full sm:w-auto sm:shrink-0">
                  <div v-if="currentBuktiItems.length > 0" class="flex-1 min-w-0 sm:w-56 sm:flex-none">
                    <SearchableSelect
                      :model-value="file.bukti_no ?? ''"
                      :options="buktiTagOptions"
                      placeholder="Pilih poin bukti..."
                      search-placeholder="Cari poin bukti..."
                      size="sm"
                      @update:model-value="(val: any) => handleServerFileTagChange(file, val)"
                    />
                  </div>
                  <div class="flex items-center gap-1 opacity-80 group-hover/file:opacity-100 transition-opacity shrink-0">
                    <BaseButton
                      :href="getBuktiPreviewUrl(file.r2_key)"
                      target="_blank"
                      title="Buka / Download file"
                      :icon-only="true"
                      size="sm"
                      variant="ghost"
                    >
                      <template #icon><ExternalLink class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /></template>
                    </BaseButton>
                    <BaseButton
                      title="Hapus file bukti"
                      :icon-only="true"
                      size="sm"
                      variant="ghost"
                      @click="confirmDeleteFile(file)"
                    >
                      <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                    </BaseButton>
                  </div>
                </div>
              </div>

              <!-- Draft new files (waiting for save) -->
              <div
                v-for="(draft, dIdx) in currentDraftNewFiles"
                :key="'draft-' + dIdx"
                class="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-dashed border-amber-400/60 dark:border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/10 transition-colors group/file"
              >
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <!-- Thumbnail / Icon -->
                  <div class="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      v-if="draft.file.type.startsWith('image/')"
                      :src="draft.previewUrl"
                      :alt="draft.file.name"
                      class="w-10 h-10 object-cover rounded-xl"
                    >
                    <FileText v-else class="w-5 h-5 text-rose-500" />
                  </div>

                  <!-- File Info -->
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold truncate text-slate-900 dark:text-white">
                      {{ draft.file.name }}
                    </p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {{ formatFileSize(draft.file.size) }}
                      <span class="ml-1.5 inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"></span>
                        Draf — belum disimpan
                      </span>
                    </p>
                  </div>
                </div>

                <!-- Tag Selector + Actions -->
                <div class="flex items-center gap-2 min-w-0 w-full sm:w-auto sm:shrink-0">
                  <div v-if="currentBuktiItems.length > 0" class="flex-1 min-w-0 sm:w-56 sm:flex-none">
                    <SearchableSelect
                      :model-value="draft.bukti_no ?? ''"
                      :options="buktiTagOptions"
                      placeholder="Pilih poin bukti..."
                      search-placeholder="Cari poin bukti..."
                      size="sm"
                      @update:model-value="(val: any) => handleDraftFileTagChange(draft, val)"
                    />
                  </div>
                  <div class="flex items-center gap-1 opacity-80 group-hover/file:opacity-100 transition-opacity shrink-0">
                    <BaseButton
                      v-if="draft.previewUrl"
                      :href="draft.previewUrl"
                      target="_blank"
                      title="Preview berkas"
                      :icon-only="true"
                      size="sm"
                      variant="ghost"
                    >
                      <template #icon><ExternalLink class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /></template>
                    </BaseButton>
                    <BaseButton
                      title="Batalkan draf berkas"
                      :icon-only="true"
                      size="sm"
                      variant="ghost"
                      @click="removeDraftFile(dIdx)"
                    >
                      <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                    </BaseButton>
                  </div>
                </div>
              </div>
            </div>

            <!-- Files marked for deletion (strikethrough) -->
            <div v-if="currentItem && getDraftDeleteIds(currentItem.kode_soal).length > 0" class="space-y-1.5 pt-1">
              <p class="text-xs font-semibold text-rose-500">File ditandai untuk dihapus (akan dihapus saat Simpan):</p>
              <div
                v-for="file in currentDeletedServerFiles"
                :key="'del-' + file.id"
                class="flex items-center gap-3 p-3 rounded-xl border border-dashed border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20 opacity-60"
              >
                <div class="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center shrink-0">
                  <Trash2 class="w-4 h-4 text-rose-500" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs font-medium line-through truncate text-slate-500 dark:text-slate-400">
                    {{ file.original_name }}
                  </p>
                </div>
                <BaseButton
                  title="Batalkan rencana hapus"
                  :icon-only="true"
                  size="sm"
                  variant="ghost"
                  @click="undoDraftDelete(file.id)"
                >
                  <template #icon><Undo2 class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /></template>
                </BaseButton>
              </div>
            </div>

            <!-- Warning: Belum upload berkas -->
            <div
              v-if="currentFileCount === 0 && !isUploading"
              class="p-3.5 rounded-xl flex items-center gap-3 bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25"
            >
              <AlertTriangle class="w-4 h-4 text-amber-500 shrink-0" />
              <span class="text-xs font-medium">
                {{ isAdmin
                  ? 'Unggah minimal 1 file bukti fisik untuk membuka pilihan tingkat jawaban.'
                  : 'Unggah minimal 1 file bukti fisik untuk indikator ini.' }}
              </span>
            </div>
          </div>

          <!-- ─── Step 2: Pilih Tingkat (Hanya Admin) ─── -->
          <div
            v-if="isAdmin"
            class="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div class="flex items-center gap-2.5">
              <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">2</span>
              <span class="text-sm font-bold text-slate-900 dark:text-white">Pilih Tingkat Kinerja</span>
              <span class="text-xs text-slate-500 dark:text-slate-400">(Opsional — Khusus Admin)</span>
            </div>

            <!-- Lock overlay when no files uploaded -->
            <div
              v-if="currentFileCount === 0"
              class="rounded-2xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30"
            >
              <AlertTriangle class="w-6 h-6 text-amber-500 mx-auto mb-2 opacity-80" />
              <p class="text-sm font-semibold text-slate-700 dark:text-slate-300">Pilihan Tingkat Terkunci</p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Unggah berkas bukti fisik pada langkah 1 terlebih dahulu untuk memilih tingkat jawaban.
              </p>
            </div>

            <!-- Interactive Level Option Cards (1-4) -->
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                v-for="p in parsePilihan(currentItem)"
                :key="p.skor"
                @click="setAnswer(currentItem.kode_soal, p.skor)"
                class="flex items-start gap-3.5 p-4 sm:p-5 rounded-xl text-sm transition-all border-2 text-left w-full h-full cursor-pointer relative"
                :class="getPilihanCardClass(p.skor, localAnswers[currentItem.kode_soal]?.skor === p.skor)"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors"
                      :class="getTingkatBadgeClass(p.skor)"
                    >
                      {{ p.nama || `Tingkat ${p.skor}` }}
                    </span>
                    <span
                      v-if="localAnswers[currentItem.kode_soal]?.skor === p.skor"
                      class="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400"
                    >
                      <CheckCircle2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Dipilih
                    </span>
                  </div>

                  <!-- Multi-line descriptions formatted cleanly -->
                  <div v-if="getLines(p.label).length > 1" class="space-y-1.5">
                    <div
                      v-for="(line, lIdx) in getLines(p.label)"
                      :key="lIdx"
                      class="flex items-start gap-2 text-xs leading-relaxed wrap-break-word"
                    >
                      <span v-if="parseLineItem(line).number" class="font-bold shrink-0 text-emerald-600 dark:text-emerald-400 select-none min-w-5 text-left">
                        {{ parseLineItem(line).number }}
                      </span>
                      <span v-else class="w-1.5 h-1.5 rounded-full bg-current opacity-60 mt-1.5 shrink-0"></span>
                      <span class="flex-1 font-normal text-slate-800 dark:text-slate-200">
                        {{ parseLineItem(line).text }}
                      </span>
                    </div>
                  </div>
                  <span
                    v-else
                    class="text-xs leading-relaxed wrap-break-word block font-normal text-slate-800 dark:text-slate-200"
                  >
                    {{ normalizeText(p.label) }}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- ─── Navigasi Soal & Tombol Simpan ─── -->
        <div
          v-if="currentItem"
          class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 shadow-xs"
        >
          <!-- Action buttons -->
          <div>
            <!-- Mobile layout (< sm) -->
            <div class="flex flex-col gap-2.5 sm:hidden">
              <BaseButton
                variant="primary"
                :text="isSavingCurrent || isSaving || isUploading ? 'Menyimpan...' : (isAdmin ? 'Simpan Jawaban Ini' : 'Simpan Berkas')"
                :title="isAdmin ? 'Simpan jawaban untuk soal ini' : 'Simpan berkas bukti fisik untuk soal ini'"
                :loading="isSavingCurrent || isSaving || isUploading"
                :disabled="!canSaveCurrentItem || isSavingCurrent || isSaving || isUploading"
                class="w-full justify-center"
                @click="handleSaveCurrent"
              >
                <template #icon><Save class="w-4 h-4" /></template>
              </BaseButton>

              <div class="grid grid-cols-2 gap-2">
                <BaseButton
                  variant="outline"
                  text="Sebelumnya"
                  title="Soal sebelumnya"
                  :disabled="currentPage === 1"
                  class="w-full justify-center"
                  @click="prevPage"
                >
                  <template #icon><ChevronLeft class="w-4 h-4" /></template>
                </BaseButton>
                <BaseButton
                  variant="outline"
                  text="Selanjutnya"
                  title="Soal berikutnya"
                  :disabled="currentPage === totalPages"
                  class="w-full justify-center"
                  @click="nextPage"
                >
                  <template #icon><ChevronRight class="w-4 h-4" /></template>
                </BaseButton>
              </div>
            </div>

            <!-- Desktop / Tablet layout (>= sm) -->
            <div class="hidden sm:flex items-center justify-between gap-3">
              <BaseButton
                variant="outline"
                text="Sebelumnya"
                title="Indikator sebelumnya"
                :disabled="currentPage === 1"
                @click="prevPage"
              >
                <template #icon><ChevronLeft class="w-4 h-4" /></template>
              </BaseButton>

              <BaseButton
                variant="primary"
                :text="isSavingCurrent || isSaving || isUploading ? 'Menyimpan...' : (isAdmin ? 'Simpan Jawaban' : 'Simpan Berkas')"
                :title="isAdmin ? 'Simpan jawaban untuk indikator ini' : 'Simpan berkas bukti fisik untuk indikator ini'"
                :loading="isSavingCurrent || isSaving || isUploading"
                :disabled="!canSaveCurrentItem || isSavingCurrent || isSaving || isUploading"
                @click="handleSaveCurrent"
              >
                <template #icon><Save class="w-4 h-4" /></template>
              </BaseButton>

              <BaseButton
                variant="outline"
                text="Selanjutnya"
                title="Indikator berikutnya"
                :disabled="currentPage === totalPages"
                @click="nextPage"
              >
                <template #icon><ChevronRight class="w-4 h-4" /></template>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contoh Bukti Preview Modal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="contohDialog.show"
          class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs"
          @click.self="closeContohPreview"
        >
          <div class="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden animate-scale-up">
            <!-- Modal Header -->
            <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <div class="min-w-0">
                <p class="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Contoh Bukti Fisik
                </p>
                <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {{ contohDialog.judul }}
                </h3>
              </div>
              <BaseButton
                icon-only
                size="sm"
                variant="ghost"
                title="Tutup pratinjau"
                @click="closeContohPreview"
              >
                <template #icon><X class="w-4 h-4 text-slate-500" /></template>
              </BaseButton>
            </div>

            <!-- Modal Body -->
            <div class="flex-1 overflow-auto p-3 sm:p-5 bg-slate-100/80 dark:bg-slate-950/60">
              <img
                v-if="contohDialog.isImage"
                :src="contohDialog.url"
                :alt="contohDialog.judul"
                class="max-w-full max-h-[65vh] mx-auto rounded-xl border theme-border bg-white shadow-xs object-contain"
              >
              <iframe
                v-else-if="contohDialog.url"
                :src="contohDialog.url"
                :title="contohDialog.judul"
                class="w-full h-[65vh] rounded-xl border theme-border bg-white"
              ></iframe>
              <p
                v-if="contohDialog.penjelasan"
                class="mt-3 text-xs text-slate-600 dark:text-slate-400 text-center max-w-2xl mx-auto leading-relaxed"
              >
                {{ contohDialog.penjelasan }}
              </p>
            </div>

            <!-- Modal Footer -->
            <div class="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <BaseButton
                :href="contohDialog.url"
                target="_blank"
                variant="soft"
                size="sm"
                text="Buka di Tab Baru / Unduh"
              >
                <template #icon><ExternalLink class="w-3.5 h-3.5" /></template>
              </BaseButton>
              <BaseButton
                variant="secondary"
                size="sm"
                text="Tutup"
                @click="closeContohPreview"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Delete Confirmation Dialog (marks as draft-delete) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="deleteDialog.show"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="deleteDialog.show = false"
        >
          <div class="relative w-full max-w-sm rounded-2xl border theme-border theme-bg-surface p-6 shadow-2xl space-y-5 animate-scale-up">
            <div class="flex items-start gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0 text-rose-500">
                <Trash2 class="w-5 h-5" />
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-bold text-slate-900 dark:text-white">Hapus File Bukti?</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  File <strong class="text-slate-800 dark:text-slate-200">"{{ deleteDialog.fileName }}"</strong> akan ditandai untuk dihapus. Penghapusan baru berlaku permanen setelah Anda menekan <strong>{{ isAdmin ? 'Simpan Jawaban' : 'Simpan Berkas' }}</strong>.
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 justify-end pt-2">
              <BaseButton
                variant="outline"
                text="Batal"
                @click="deleteDialog.show = false"
              />
              <BaseButton
                variant="danger"
                text="Tandai Hapus"
                @click="executeDeleteFile"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Navigation Unsaved Confirmation Dialog -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="navDialog.show"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="handleDialogCancel"
        >
          <div class="relative w-full max-w-md rounded-2xl border theme-border theme-bg-surface p-6 shadow-2xl space-y-5 animate-scale-up">
            <div class="flex items-start gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-500">
                <AlertTriangle class="w-5 h-5" />
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-bold text-slate-900 dark:text-white">
                  Simpan Perubahan Soal {{ currentItem?.kode_soal }}?
                </h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Ada perubahan jawaban atau berkas pada soal <strong class="text-slate-800 dark:text-slate-200">{{ currentItem?.kode_soal }}</strong> yang belum disimpan. Apakah Anda ingin menyimpannya sekarang?
                </p>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 justify-end pt-2">
              <BaseButton
                variant="outline"
                text="Batal"
                @click="handleDialogCancel"
              />
              <BaseButton
                variant="outline"
                text="Buang Perubahan"
                class="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                @click="handleDialogDiscardAndProceed"
              />
              <BaseButton
                variant="primary"
                :text="isSaving ? 'Menyimpan...' : 'Simpan & Lanjut'"
                :disabled="!canSaveCurrentItem || isSaving"
                @click="handleDialogSaveAndProceed"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Team Info Dialog -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="teamInfoDialog.show"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="teamInfoDialog.show = false"
        >
          <div class="relative w-full max-w-md rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden animate-scale-up">
            <!-- Modal Header -->
            <div class="flex items-center px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
                  :class="bagianColor(bagianCode)"
                >
                  <UsersRound class="w-5 h-5" />
                </div>
                <div>
                  <h3 class="text-base font-bold text-slate-900 dark:text-white">
                    Tim Bagian {{ bagianCode }}
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ bagianFullName }}</p>
                </div>
              </div>
            </div>

            <!-- Info Sinkronisasi -->
            <div class="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-emerald-500/5 text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed flex items-center gap-2">
              <CheckCircle2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Jawaban yang diisi otomatis tersinkronisasi untuk seluruh anggota tim bagian ini.</span>
            </div>

            <!-- Daftar Anggota -->
            <div class="px-5 py-4 max-h-72 overflow-y-auto">
              <p class="text-xs font-semibold uppercase tracking-wider mb-3 text-slate-500 dark:text-slate-400">
                Anggota Tim ({{ anggotaBagian.length }} orang)
              </p>
              <div v-if="anggotaBagian.length > 0" class="space-y-2">
                <div
                  v-for="a in anggotaBagian"
                  :key="a.gtk_id"
                  class="flex items-center gap-3 p-3 rounded-xl border transition-colors"
                  :class="a.gtk_id === myGtkId
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'"
                >
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white"
                    :class="a.gtk_id === myGtkId ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-600'"
                  >
                    {{ (a.nama_lengkap || '?').charAt(0).toUpperCase() }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p
                      class="text-sm font-semibold truncate"
                      :class="a.gtk_id === myGtkId ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-white'"
                    >
                      {{ a.nama_lengkap }}
                    </p>
                  </div>
                  <span
                    v-if="a.gtk_id === myGtkId"
                    class="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-500 text-white shrink-0"
                  >
                    Anda
                  </span>
                </div>
              </div>
              <div v-else class="py-8 text-center text-slate-500 dark:text-slate-400">
                <UsersRound class="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p class="text-sm font-medium">Belum ada anggota terdaftar</p>
              </div>
            </div>

            <div class="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
              <BaseButton
                variant="outline"
                text="Tutup"
                @click="teamInfoDialog.show = false"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from "vue";
import { useRoute, onBeforeRouteLeave } from "vue-router";
import type { NavigationGuardNext } from "vue-router";
import { useEdm, EDM_BAGIAN_LIST } from "~/composables/edm/useEdm";
import type { AnggotaBagian, BuktiFile, EdmBuktiItem, TemplateOverride } from "~/composables/edm/useEdm";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import {
  ArrowLeft, Save, UsersRound, ListChecks,
  ChevronLeft, ChevronRight, CheckCircle2,
  Upload, FileText, ExternalLink, Trash2, AlertTriangle, Undo2,
  Download, Eye, Info, X
} from "lucide-vue-next";

interface LocalAnswer {
  kode_soal: string;
  skor: number | null;
  updated_by_nama: string;
}

interface IndikatorItem {
  id: string;
  kode_soal: string;
  bagian_target: string;
  kelompok_target: string;
  nomor_urut: number;
  urutan: number;
  pertanyaan: string;
  bukti_yang_diminta?: string;
  bukti_items?: EdmBuktiItem[];
  bobot: number;
  pilihan: Array<{
    kode?: string;
    skor?: number;
    nama?: string;
    keterangan?: string;
    label?: string;
  }>;
}

interface ParsedPilihan {
  skor: number;
  nama: string;
  label: string;
}

interface ParsedLineItem {
  number: string;
  text: string;
}

const route = useRoute();
const { Notify } = useNotiflix();
const {
  isLoading, isSaving, listTahun, selectedTahunId,
  fetchTahunAnggaran, fetchBagian, fetchIndikator, fetchJawaban, saveJawaban,
  uploadBuktiFiles, fetchBuktiFiles, updateBuktiFileTag, deleteBuktiFile,
  fetchTemplateOverrides,
} = useEdm();

const isPageLoading = ref<boolean>(true);
const accessDenied = ref<boolean>(false);
const accessDeniedMessage = ref<string>(
  "Anda tidak memiliki akses ke bagian EDM ini. Hubungi admin jika Anda seharusnya menjadi anggota tim."
);

const bagianCode = computed<string>(() => {
  return (route.params.bagian || route.params.kelompok || "A").toString().toUpperCase();
});

const bagianFullName = computed<string>(() => {
  const meta = EDM_BAGIAN_LIST.find((m) => m.code === bagianCode.value);
  return meta ? meta.name : `Bagian ${bagianCode.value}`;
});

const myGtkId = computed<number | null>(() => {
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem("user-gtk-id");
  return id ? parseInt(id) : null;
});

const isAdmin = computed<boolean>(() => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("user-role") === "admin";
});

const indikatorList = ref<IndikatorItem[]>([]);
const localAnswers = reactive<Record<string, LocalAnswer>>({});
const savedAnswers = reactive<Record<string, { skor: number | null }>>({});
const myBagianId = ref<number | null>(null);
const anggotaBagian = ref<AnggotaBagian[]>([]);

// Pagination State
const currentPage = ref<number>(1);
const totalPages = computed<number>(() => indikatorList.value.length);

const currentItem = computed<IndikatorItem | null>(() => {
  if (indikatorList.value.length === 0) return null;
  const idx = currentPage.value - 1;
  if (idx < 0 || idx >= indikatorList.value.length) return indikatorList.value[0];
  return indikatorList.value[idx];
});

// Navigation Unsaved Dialog State
const navDialog = reactive<{
  show: boolean;
  targetPage: number | null;
}>({
  show: false,
  targetPage: null,
});

const isCurrentItemChanged = computed<boolean>(() => {
  if (!currentItem.value) return false;
  const k = currentItem.value.kode_soal;
  const local = localAnswers[k] || {} as LocalAnswer;
  const saved = savedAnswers[k] || {} as { skor: number | null };
  const answerChanged = isAdmin.value && (local.skor ?? null) !== (saved.skor ?? null);
  const fileChanged = hasDraftFileChanges(k);
  return answerChanged || fileChanged;
});

const scrollToSoal = (): void => {
  nextTick(() => {
    if (typeof window !== "undefined") {
      const el = document.getElementById("soal-card");
      if (el) {
        const yOffset = -20;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  });
};

const attemptNavigation = (targetPage: number): void => {
  if (targetPage < 1 || targetPage > totalPages.value || targetPage === currentPage.value) return;
  if (isCurrentItemChanged.value) {
    navDialog.targetPage = targetPage;
    navDialog.show = true;
  } else {
    currentPage.value = targetPage;
    scrollToSoal();
  }
};

const goToPage = (page: number): void => {
  attemptNavigation(page);
};

const prevPage = (): void => {
  attemptNavigation(currentPage.value - 1);
};

const nextPage = (): void => {
  attemptNavigation(currentPage.value + 1);
};

const handleDialogCancel = (): void => {
  navDialog.show = false;
  navDialog.targetPage = null;
};

const handleDialogDiscardAndProceed = (): void => {
  if (currentItem.value) {
    const k = currentItem.value.kode_soal;
    const saved = savedAnswers[k] || {} as { skor: number | null };
    if (localAnswers[k]) {
      localAnswers[k].skor = saved.skor ?? null;
    }
    discardDraftFileChanges(k);
  }
  const target = navDialog.targetPage;
  navDialog.show = false;
  navDialog.targetPage = null;
  if (target) {
    currentPage.value = target;
    scrollToSoal();
  }
};

const handleDialogSaveAndProceed = async (): Promise<void> => {
  if (!canSaveCurrentItem.value) {
    Notify?.failure?.("Upload minimal 1 file bukti fisik terlebih dahulu.");
    return;
  }
  const ok = await handleSaveCurrent();
  if (ok) {
    const target = navDialog.targetPage;
    navDialog.show = false;
    navDialog.targetPage = null;
    if (target) {
      currentPage.value = target;
      scrollToSoal();
    }
  }
};

onBeforeRouteLeave((_to, _from, next: NavigationGuardNext) => {
  if (isCurrentItemChanged.value) {
    const answer = window.confirm(
      `Ada perubahan jawaban pada soal ${currentItem.value?.kode_soal} yang belum disimpan. Apakah Anda yakin ingin meninggalkan halaman ini?`
    );
    if (answer) {
      next();
    } else {
      next(false);
    }
  } else {
    next();
  }
});

const bagianColor = (name: string): string => {
  const c: Record<string, string> = {
    A: "bg-blue-600",
    B: "bg-emerald-600",
    C: "bg-amber-600",
    D: "bg-violet-600",
    E: "bg-rose-600"
  };
  return c[name] || "bg-slate-600";
};

const normalizeText = (str: string | null | undefined): string => {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^[\s\-\u2022\*\t]+/, "").replace(/\t+$/g, "").trim())
    .filter(Boolean)
    .join("\n");
};

const getLines = (str: string | null | undefined): string[] => {
  if (!str || typeof str !== "string") return [];
  return str
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^[\s\-\u2022\*\t]+/, "").replace(/\t+$/g, "").trim())
    .filter(Boolean);
};

const parseLineItem = (line: string | null | undefined): ParsedLineItem => {
  if (!line || typeof line !== "string") return { number: "", text: "" };
  const match = line.match(/^(\d+[\.)])\s*(.*)/);
  if (match) {
    return { number: match[1], text: match[2] };
  }
  return { number: "", text: line };
};

const parsePilihan = (item: IndikatorItem | null): ParsedPilihan[] => {
  if (!item) return [];
  if (Array.isArray(item.pilihan)) {
    return item.pilihan.map((p) => ({
      skor: parseInt(String(p.kode || p.skor || 0)),
      nama: p.nama || `Tingkat ${p.kode}`,
      label: p.keterangan || p.label || '',
    }));
  }
  return [];
};

const answeredCount = computed<number>(() => {
  return Object.values(savedAnswers).filter(
    (a) => a.skor !== null && a.skor !== undefined
  ).length;
});

const setAnswer = (kodeSoal: string, skor: number): void => {
  if (!localAnswers[kodeSoal]) {
    localAnswers[kodeSoal] = {
      kode_soal: kodeSoal,
      skor: null,
      updated_by_nama: "",
    };
  }

  if (localAnswers[kodeSoal].skor === skor) {
    localAnswers[kodeSoal].skor = null;
  } else {
    localAnswers[kodeSoal].skor = skor;
  }
};

const resetAnswers = (): void => {
  indikatorList.value.forEach((item) => {
    localAnswers[item.kode_soal] = {
      kode_soal: item.kode_soal,
      skor: null,
      updated_by_nama: "",
    };
    savedAnswers[item.kode_soal] = {
      skor: null,
    };
  });
};

const loadExistingAnswers = async (tahunId: number, bId: number): Promise<void> => {
  if (!bId) return;
  const existing = await fetchJawaban(tahunId, bagianCode.value, bId);
  existing.forEach((j: { kode_soal?: string; indikator_id?: string | number; skor?: number | null; upload_text?: string | null; updated_by_nama?: string }) => {
    const k = j.kode_soal || String(j.indikator_id || "");
    if (localAnswers[k]) {
      localAnswers[k].skor = j.skor ?? null;
      localAnswers[k].updated_by_nama = j.updated_by_nama || "";
      savedAnswers[k] = {
        skor: j.skor ?? null,
      };
    }
  });
};

const isSavingCurrent = ref<boolean>(false);

const handleSaveCurrent = async (): Promise<boolean> => {
  if (isSavingCurrent.value || isUploading.value || isSaving.value) return false;
  if (!currentItem.value || !myBagianId.value) {
    Notify?.failure?.("Data bagian tidak ditemukan");
    return false;
  }

  const k = currentItem.value.kode_soal;
  const ans = localAnswers[k] || {} as LocalAnswer;

  if (currentFileCount.value === 0) {
    Notify?.failure?.("Upload minimal 1 file bukti fisik.");
    return false;
  }

  isSavingCurrent.value = true;
  isUploading.value = true;
  try {
    // ── Step 1: Process draft file uploads to R2 ──
    const draftNew = getDraftNewFiles(k);
    if (draftNew.length > 0) {
      const filesToUpload = draftNew.map(d => d.file);
      const buktiNos = draftNew.map(d => d.bukti_no ?? null);
      const uploaded = await uploadBuktiFiles(
        filesToUpload,
        k,
        myBagianId.value!,
        myGtkId.value ?? undefined,
        { silent: true, buktiNos },
      );
      if (uploaded.length === 0 && filesToUpload.length > 0) {
        Notify?.failure?.("Gagal mengunggah file. Coba lagi.");
        return false;
      }
    }

    // ── Step 2: Process draft file deletions from R2/D1 ──
    const draftDel = getDraftDeleteIds(k);
    for (const fileId of draftDel) {
      await deleteBuktiFile(fileId, { silent: true });
    }

    // ── Step 3: Save jawaban to D1 (hanya admin yang boleh menyimpan nilai tingkat) ──
    if (isAdmin.value) {
      const ok = await saveJawaban(
        {
          bagian_id: myBagianId.value ?? undefined,
          gtk_id: myGtkId.value ?? undefined,
          jawaban: [
            {
              kode_soal: k,
              skor: ans.skor ?? null,
            },
          ],
        },
        { silent: true },
      );

      if (!ok) return false;

      savedAnswers[k] = {
        skor: ans.skor ?? null,
      };
    }

    // Clear draft state and reload server files
    clearDraftState(k);
    await loadBuktiForIndikator(k);

    Notify?.success?.(isAdmin.value ? `Soal ${k} tersimpan ✓` : `Berkas soal ${k} tersimpan ✓`);
    return true;
  } finally {
    isSavingCurrent.value = false;
    isUploading.value = false;
  }
};

// ── Bukti File Upload (R2) — Draft-based approach ──
const buktiFilesMap = reactive<Record<string, BuktiFile[]>>({});
const isUploading = ref<boolean>(false);
const isDragging = ref<boolean>(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

// Draft state: new files pending upload, and IDs pending deletion
interface DraftFile {
  file: File;
  previewUrl: string;
  bukti_no: number | null;
}
const draftNewFilesMap = reactive<Record<string, DraftFile[]>>({});
const draftDeleteIdsMap = reactive<Record<string, number[]>>({});
const templateOverrides = ref<TemplateOverride[]>([]);

const isExternalUrl = (url?: string | null): boolean => {
  if (!url) return false;
  return /^https?:\/\//i.test(url);
};

// Merge default bukti_items with per-tahun overrides from D1
const currentBuktiItems = computed<EdmBuktiItem[]>(() => {
  if (!currentItem.value) return [];
  const base = currentItem.value.bukti_items || [];
  const kodeSoal = currentItem.value.kode_soal;
  return base.map((item) => {
    const ov = templateOverrides.value.find(
      (o) => o.kode_soal === kodeSoal && Number(o.bukti_no) === Number(item.no),
    );
    if (!ov) return item;
    return {
      ...item,
      template_url: ov.template_url || item.template_url,
      contoh_url: ov.contoh_url || item.contoh_url,
    };
  });
});

const buktiTagOptions = computed(() => [
  { label: "— Belum ditandai (Umum) —", value: "" },
  ...currentBuktiItems.value.map((b) => ({
    label: `Poin ${b.no}: ${b.judul}`,
    value: b.no,
  })),
]);

const getBuktiFileCount = (buktiNo: number): number => {
  const srvCount = currentServerFilesVisible.value.filter(
    (f) => Number(f.bukti_no) === Number(buktiNo),
  ).length;
  const draftCount = currentDraftNewFiles.value.filter(
    (d) => Number(d.bukti_no) === Number(buktiNo),
  ).length;
  return srvCount + draftCount;
};

const checkedBuktiCount = computed<number>(() => {
  return currentBuktiItems.value.filter((b) => getBuktiFileCount(b.no) > 0).length;
});

const normalizeTagValue = (val: any): number | null => {
  const raw = typeof val === "object" && val !== null ? val.value : val;
  if (raw === "" || raw === null || raw === undefined) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const handleServerFileTagChange = async (file: BuktiFile, val: any): Promise<void> => {
  const nextNo = normalizeTagValue(val);
  if ((file.bukti_no ?? null) === nextNo) return;
  const prevNo = file.bukti_no ?? null;
  file.bukti_no = nextNo;
  const ok = await updateBuktiFileTag(file.id, nextNo);
  if (!ok) {
    file.bukti_no = prevNo;
  }
};

const handleDraftFileTagChange = (draft: DraftFile, val: any): void => {
  draft.bukti_no = normalizeTagValue(val);
};

const getDraftNewFiles = (kodeSoal: string): DraftFile[] => draftNewFilesMap[kodeSoal] || [];
const getDraftDeleteIds = (kodeSoal: string): number[] => draftDeleteIdsMap[kodeSoal] || [];

const hasDraftFileChanges = (kodeSoal: string): boolean => {
  return getDraftNewFiles(kodeSoal).length > 0 || getDraftDeleteIds(kodeSoal).length > 0;
};

const clearDraftState = (kodeSoal: string): void => {
  const drafts = draftNewFilesMap[kodeSoal] || [];
  for (const d of drafts) {
    if (d.previewUrl) URL.revokeObjectURL(d.previewUrl);
  }
  draftNewFilesMap[kodeSoal] = [];
  draftDeleteIdsMap[kodeSoal] = [];
};

const discardDraftFileChanges = (kodeSoal: string): void => {
  clearDraftState(kodeSoal);
};

const ALLOWED_TYPES: string[] = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE: number = 2 * 1024 * 1024; // 2 MB

// Server files visible (not marked for draft deletion)
const currentServerFilesVisible = computed<BuktiFile[]>(() => {
  if (!currentItem.value) return [];
  const k = currentItem.value.kode_soal;
  const serverFiles = buktiFilesMap[k] || [];
  const deleteIds = getDraftDeleteIds(k);
  return serverFiles.filter(f => !deleteIds.includes(f.id));
});

// Server files marked for deletion (for strikethrough display)
const currentDeletedServerFiles = computed<BuktiFile[]>(() => {
  if (!currentItem.value) return [];
  const k = currentItem.value.kode_soal;
  const serverFiles = buktiFilesMap[k] || [];
  const deleteIds = getDraftDeleteIds(k);
  return serverFiles.filter(f => deleteIds.includes(f.id));
});

// Draft new files for current item
const currentDraftNewFiles = computed<DraftFile[]>(() => {
  if (!currentItem.value) return [];
  return getDraftNewFiles(currentItem.value.kode_soal);
});

// Combined display list
const currentDisplayFiles = computed(() => {
  return [...currentServerFilesVisible.value, ...currentDraftNewFiles.value];
});

// Effective file count = server visible + draft new
const currentFileCount = computed<number>(() => currentDisplayFiles.value.length);

// ── Validasi Simpan (Hanya Bukti Fisik yang Wajib) ──
const canSaveCurrentItem = computed<boolean>(() => {
  if (!currentItem.value) return false;
  return isCurrentItemChanged.value && currentFileCount.value >= 1;
});

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getBuktiPreviewUrl = (r2Key: string): string => {
  return `/api/edm/bukti/download/${r2Key}`;
};

const triggerFileInput = (): void => {
  fileInputRef.value?.click();
};

const validateFiles = (files: File[]): string[] => {
  const errors: string[] = [];
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      errors.push(`"${file.name}" — tipe tidak diizinkan (${file.type})`);
    }
    if (file.size > MAX_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      errors.push(`"${file.name}" — terlalu besar (${sizeMB} MB, maks 2 MB)`);
    }
  }
  if (currentFileCount.value + files.length > 10) {
    errors.push(`Melebihi batas 10 file (saat ini ${currentFileCount.value} file)`);
  }
  return errors;
};

const processUpload = (fileList: FileList): void => {
  if (!currentItem.value) return;

  const files = Array.from(fileList);
  if (files.length === 0) return;

  const errors = validateFiles(files);
  if (errors.length > 0) {
    Notify?.failure?.(errors[0]);
    return;
  }

  const k = currentItem.value.kode_soal;
  if (!draftNewFilesMap[k]) draftNewFilesMap[k] = [];

  for (const file of files) {
    const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';
    draftNewFilesMap[k].push({ file, previewUrl, bukti_no: null });
  }

  Notify?.info?.(`${files.length} file ditambahkan sebagai draf. Tekan Simpan untuk mengunggah.`);
};

const handleFileSelect = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const files = target.files;
  if (files && files.length > 0) {
    processUpload(files);
  }
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
};

const handleFileDrop = (event: DragEvent): void => {
  isDragging.value = false;
  const files = event.dataTransfer?.files;
  if (files && files.length > 0) {
    processUpload(files);
  }
};

const removeDraftFile = (index: number): void => {
  if (!currentItem.value) return;
  const k = currentItem.value.kode_soal;
  const drafts = draftNewFilesMap[k];
  if (drafts && drafts[index]) {
    if (drafts[index].previewUrl) URL.revokeObjectURL(drafts[index].previewUrl);
    drafts.splice(index, 1);
  }
};

const undoDraftDelete = (fileId: number): void => {
  if (!currentItem.value) return;
  const k = currentItem.value.kode_soal;
  const ids = draftDeleteIdsMap[k];
  if (ids) {
    const idx = ids.indexOf(fileId);
    if (idx !== -1) ids.splice(idx, 1);
  }
};

const getTingkatBadgeClass = (skor: number | string): string => {
  switch (Number(skor)) {
    case 1:
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-400/50 dark:border-rose-700/60";
    case 2:
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-400/50 dark:border-amber-700/60";
    case 3:
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-400/50 dark:border-blue-700/60";
    case 4:
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-400/50 dark:border-emerald-700/60";
    default:
      return "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-400/50 dark:border-indigo-700/60";
  }
};

const getPilihanCardClass = (skor: number | string, isSelected: boolean): string => {
  const num = Number(skor);
  if (isSelected) {
    switch (num) {
      case 1:
        return "border-rose-500 bg-rose-50/90 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100 font-semibold shadow-xs ring-2 ring-rose-500/25";
      case 2:
        return "border-amber-500 bg-amber-50/90 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100 font-semibold shadow-xs ring-2 ring-amber-500/25";
      case 3:
        return "border-blue-500 bg-blue-50/90 text-blue-950 dark:bg-blue-950/40 dark:text-blue-100 font-semibold shadow-xs ring-2 ring-blue-500/25";
      case 4:
        return "border-emerald-500 bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100 font-semibold shadow-xs ring-2 ring-emerald-500/25";
      default:
        return "border-indigo-500 bg-indigo-50/90 text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100 font-semibold shadow-xs ring-2 ring-indigo-500/25";
    }
  }

  switch (num) {
    case 1:
      return "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 hover:border-rose-400 dark:hover:border-rose-500/70";
    case 2:
      return "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 hover:border-amber-400 dark:hover:border-amber-500/70";
    case 3:
      return "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 hover:border-blue-400 dark:hover:border-blue-500/70";
    case 4:
      return "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 hover:border-emerald-400 dark:hover:border-emerald-500/70";
    default:
      return "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 hover:border-indigo-400 dark:hover:border-indigo-500/70";
  }
};

const deleteDialog = reactive<{ show: boolean; fileId: number | null; fileName: string }>({ show: false, fileId: null, fileName: '' });
const teamInfoDialog = reactive<{ show: boolean }>({ show: false });
const contohDialog = reactive<{
  show: boolean;
  judul: string;
  penjelasan: string;
  url: string;
  isImage: boolean;
}>({
  show: false,
  judul: "",
  penjelasan: "",
  url: "",
  isImage: false,
});

const openContohPreview = (item: EdmBuktiItem): void => {
  if (!item.contoh_url) return;
  const lower = item.contoh_url.toLowerCase();
  contohDialog.judul = item.judul;
  contohDialog.penjelasan = item.penjelasan || "";
  contohDialog.url = item.contoh_url;
  contohDialog.isImage = /\.(jpe?g|png|webp|gif)$/.test(lower);
  contohDialog.show = true;
};

const closeContohPreview = (): void => {
  contohDialog.show = false;
  contohDialog.url = "";
};

const confirmDeleteFile = (file: BuktiFile): void => {
  deleteDialog.fileId = file.id;
  deleteDialog.fileName = file.original_name;
  deleteDialog.show = true;
};

const executeDeleteFile = (): void => {
  if (!currentItem.value || !deleteDialog.fileId) return;
  const k = currentItem.value.kode_soal;
  if (!draftDeleteIdsMap[k]) draftDeleteIdsMap[k] = [];
  if (!draftDeleteIdsMap[k].includes(deleteDialog.fileId)) {
    draftDeleteIdsMap[k].push(deleteDialog.fileId);
  }
  deleteDialog.show = false;
  deleteDialog.fileId = null;
  deleteDialog.fileName = '';
  Notify?.info?.("File ditandai untuk dihapus. Tekan Simpan untuk mengonfirmasi.");
};

const loadBuktiForIndikator = async (kodeSoal: string): Promise<void> => {
  if (!myBagianId.value) return;
  const files = await fetchBuktiFiles(kodeSoal, myBagianId.value);
  buktiFilesMap[kodeSoal] = files;
};

watch(currentPage, async () => {
  if (currentItem.value && myBagianId.value) {
    if (!buktiFilesMap[currentItem.value.kode_soal]) {
      await loadBuktiForIndikator(currentItem.value.kode_soal);
    }
  }
});

onMounted(async () => {
  isPageLoading.value = true;
  accessDenied.value = false;
  try {
    const isValidBagian = EDM_BAGIAN_LIST.some((m) => m.code === bagianCode.value);
    if (!isValidBagian) {
      accessDenied.value = true;
      accessDeniedMessage.value = `Bagian "${bagianCode.value}" tidak valid. Silakan kembali ke daftar bagian EDM.`;
      return;
    }

    await fetchTahunAnggaran();
    if (!selectedTahunId.value) return;

    const tahunId = selectedTahunId.value;

    const bagianData = await fetchBagian(tahunId);
    const myBag = Array.isArray(bagianData)
      ? bagianData.find(
          (b) => (b.nama_bagian || b.nama_kelompok) === bagianCode.value
        )
      : undefined;

    if (myBag) {
      myBagianId.value = myBag.id;
      anggotaBagian.value = myBag.anggota || [];
    }

    if (!isAdmin.value) {
      const isMember = Boolean(
        myGtkId.value &&
        anggotaBagian.value.some((a) => a.gtk_id === myGtkId.value)
      );
      if (!myBag || !isMember) {
        accessDenied.value = true;
        accessDeniedMessage.value = `Anda bukan anggota tim Bagian ${bagianCode.value}. Hubungi admin untuk pembagian bagian EDM.`;
        indikatorList.value = [];
        return;
      }
    }

    indikatorList.value = await fetchIndikator(tahunId, bagianCode.value);
    templateOverrides.value = await fetchTemplateOverrides(tahunId);
    resetAnswers();
    currentPage.value = 1;

    if (myBagianId.value) {
      await loadExistingAnswers(tahunId, myBagianId.value);

      if (indikatorList.value.length > 0) {
        await loadBuktiForIndikator(indikatorList.value[0].kode_soal);
      }
    }
  } finally {
    isPageLoading.value = false;
  }
});
</script>
