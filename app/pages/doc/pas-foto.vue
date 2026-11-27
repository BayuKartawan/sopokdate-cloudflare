<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 theme-bg min-h-screen">
    <!-- Page Header (Screen Only) -->
    <div class="print:hidden">
      <PageHeader
        title="Cetak Pas Foto"
        subtitle="Tata letak otomatis pas foto siswa, sesuaikan ukuran cetak 2x3, 3x4, 4x6, dan cetak di kertas A4 / F4"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Dokumen', to: '/dokumen/surat' },
          { label: 'Pas Foto' }
        ]"
      >
        <template #actions>
          <BaseButton
            text="Gunakan Foto Demo"
            variant="secondary"
            size="sm"
            title="Muat contoh pas foto siswa untuk langsung uji coba fitur"
            @click="addDemoPhotos"
          >
            <template #icon>
              <Sparkles class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </template>
          </BaseButton>
          <BaseButton
            text="Cetak Pas Foto"
            variant="primary"
            size="sm"
            :disabled="expandedPhotos.length === 0"
            @click="triggerPrint"
          >
            <template #icon>
              <Printer class="w-4 h-4" />
            </template>
          </BaseButton>
        </template>
      </PageHeader>
    </div>

    <!-- Main Columns -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start print:block print:w-full print:p-0">
      <!-- Controls Column (Screen Only) -->
      <div class="lg:col-span-1 space-y-6 print:hidden">
        <!-- Card 1: Kertas (Paper Settings) -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-4">
          <h2 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b theme-border">
            <FileText class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            1. Pengaturan Kertas
          </h2>

          <div class="space-y-4">
            <!-- Paper Size -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Ukuran Kertas
              </label>
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                <button
                  v-for="size in ['A4', 'F4']"
                  :key="size"
                  type="button"
                  @click="paperSize = size"
                  class="py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  :class="
                    paperSize === size
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  {{ size }}
                </button>
              </div>
            </div>

            <!-- Orientation -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Orientasi Halaman
              </label>
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                <button
                  v-for="orient in ['portrait', 'landscape']"
                  :key="orient"
                  type="button"
                  @click="orientation = orient"
                  class="py-1.5 text-xs font-semibold rounded-lg transition-all capitalize flex items-center justify-center gap-1.5 cursor-pointer"
                  :class="
                    orientation === orient
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  <RefreshCw
                    class="w-3.5 h-3.5"
                    :class="{ 'rotate-90': orient === 'landscape' }"
                  />
                  {{ orient === "portrait" ? "Tegak (Portrait)" : "Mendatar (Landscape)" }}
                </button>
              </div>
            </div>

            <!-- Margins -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Margin Kertas (cm)
              </label>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Atas</span>
                  <input
                    type="number"
                    step="0.1"
                    v-model.number="printSettings.marginTop"
                    class="w-full mt-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
                <div>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Bawah</span>
                  <input
                    type="number"
                    step="0.1"
                    v-model.number="printSettings.marginBottom"
                    class="w-full mt-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
                <div>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Kiri</span>
                  <input
                    type="number"
                    step="0.1"
                    v-model.number="printSettings.marginLeft"
                    class="w-full mt-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
                <div>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Kanan</span>
                  <input
                    type="number"
                    step="0.1"
                    v-model.number="printSettings.marginRight"
                    class="w-full mt-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card 2: Pas Foto Layout (Photo Grid & Dimensions) -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-4">
          <h2 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b theme-border">
            <Ruler class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            2. Ukuran & Desain Grid
          </h2>

          <div class="space-y-4">
            <!-- Preset Sizes -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Ukuran Pas Foto
              </label>
              <div class="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                <button
                  v-for="preset in ['2x3', '3x4', '4x6', 'custom']"
                  :key="preset"
                  type="button"
                  @click="photoPreset = preset"
                  class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  :class="
                    photoPreset === preset
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  {{ preset === "custom" ? "Kustom" : preset }}
                </button>
              </div>
            </div>

            <!-- Custom Inputs -->
            <div
              v-if="photoPreset === 'custom'"
              class="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border theme-border"
            >
              <div>
                <label class="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Lebar (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  v-model.number="customWidth"
                  class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label class="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">Tinggi (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  v-model.number="customHeight"
                  class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <!-- Spacer Info -->
            <div class="rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 p-3 text-xs leading-relaxed flex items-start gap-2">
              <Info class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{{ presetInfoText }}</span>
            </div>

            <!-- Photo Gap -->
            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Jarak Antar Foto (Gap)
                </label>
                <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {{ printSettings.gap }} cm
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                v-model.number="printSettings.gap"
                class="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
              />
            </div>

            <!-- Image Fit -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Penyesuaian Gambar
              </label>
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                <button
                  type="button"
                  @click="printSettings.imageFit = 'cover'"
                  class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  :class="
                    printSettings.imageFit === 'cover'
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  Crop Penuh (Fill)
                </button>
                <button
                  type="button"
                  @click="printSettings.imageFit = 'contain'"
                  class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  :class="
                    printSettings.imageFit === 'contain'
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  Pas Ukuran (Fit)
                </button>
              </div>
            </div>

            <!-- Borders -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Garis Tepi (Gunting)
              </label>
              <SearchableSelect
                v-model="printSettings.borderStyle"
                :options="borderOptions"
                placeholder="-- Pilih Garis Tepi --"
              />
            </div>

            <!-- Border Radius -->
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Lengkungan Sudut (Radius)
              </label>
              <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                <button
                  v-for="radius in ['0px', '4px', '8px']"
                  :key="radius"
                  type="button"
                  @click="printSettings.borderRadius = radius"
                  class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  :class="
                    printSettings.borderRadius === radius
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  "
                >
                  {{ radius === "0px" ? "Siku (0px)" : radius }}
                </button>
              </div>
            </div>

            <!-- Student Name Options -->
            <div class="pt-3 border-t theme-border space-y-3">
              <div class="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="showNameCheckbox"
                  v-model="printSettings.showName"
                  class="w-4 h-4 rounded-md border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 accent-emerald-600 text-emerald-600 focus:ring-emerald-500/20 cursor-pointer"
                />
                <label
                  for="showNameCheckbox"
                  class="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer select-none"
                >
                  Tampilkan Label Nama Siswa
                </label>
              </div>

              <div
                v-if="printSettings.showName"
                class="space-y-3 pl-4 border-l-2 border-emerald-500/40"
              >
                <div>
                  <label class="block text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Posisi Nama
                  </label>
                  <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                    <button
                      type="button"
                      @click="printSettings.labelPosition = 'overlay'"
                      class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                      :class="
                        printSettings.labelPosition === 'overlay'
                          ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      "
                    >
                      Melayang di Foto
                    </button>
                    <button
                      type="button"
                      @click="printSettings.labelPosition = 'below'"
                      class="py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                      :class="
                        printSettings.labelPosition === 'below'
                          ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      "
                    >
                      Di Bawah Foto
                    </button>
                  </div>
                </div>

                <div>
                  <label class="block text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Ukuran Huruf
                  </label>
                  <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border theme-border">
                    <button
                      v-for="size in ['small', 'medium', 'large']"
                      :key="size"
                      type="button"
                      @click="printSettings.labelSize = size"
                      class="py-1 text-xs font-semibold rounded-lg transition-all capitalize cursor-pointer"
                      :class="
                        printSettings.labelSize === size
                          ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200 dark:border-slate-700 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      "
                    >
                      {{ size === "small" ? "Kecil" : size === "medium" ? "Sedang" : "Besar" }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card 3: Upload & Kelola File -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 shadow-xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b theme-border">
            <h2 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UploadCloud class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              3. Unggah & Kelola Foto
            </h2>
            <span
              v-if="photos.length > 0"
              class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
            >
              {{ photos.length }} Siswa
            </span>
          </div>

          <div class="space-y-4">
            <!-- Upload Area -->
            <div
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="fileInputRef?.click()"
              class="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
              :class="
                isDragging
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500/60 bg-slate-50/70 dark:bg-slate-900/40'
              "
            >
              <div class="w-10 h-10 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                <UploadCloud class="w-5 h-5" />
              </div>
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Pilih atau Seret Foto Siswa
              </span>
              <span class="text-[10px] text-slate-500 dark:text-slate-400">
                Mendukung banyak file gambar (PNG, JPG, JPEG)
              </span>
              <input
                ref="fileInputRef"
                type="file"
                multiple
                accept="image/*"
                class="hidden"
                @change="handleFileChange"
              />
            </div>

            <!-- Global Multi-Copies -->
            <div
              v-if="photos.length > 0"
              class="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border theme-border space-y-2.5"
            >
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">
                  Jumlah Cetak Massal
                </span>
                <span class="text-[11px] text-slate-500 dark:text-slate-400">
                  Untuk seluruh foto
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="flex items-center border theme-border bg-white dark:bg-slate-900 rounded-xl overflow-hidden flex-1 px-1">
                  <button
                    type="button"
                    @click="defaultGlobalCopies = Math.max(1, defaultGlobalCopies - 1)"
                    class="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                  >
                    <Minus class="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    v-model.number="defaultGlobalCopies"
                    class="w-full text-center bg-transparent border-0 text-xs font-bold text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:ring-0"
                    min="1"
                  />
                  <button
                    type="button"
                    @click="defaultGlobalCopies++"
                    class="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                  >
                    <Plus class="w-3.5 h-3.5" />
                  </button>
                </div>
                <BaseButton
                  text="Terapkan"
                  variant="primary"
                  size="sm"
                  @click="applyGlobalCopies"
                />
              </div>
            </div>

            <!-- Photo Control List -->
            <div v-if="photos.length > 0" class="space-y-2">
              <div class="flex justify-between items-center text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">
                <span>Daftar Foto Siswa</span>
                <button
                  type="button"
                  @click="clearAllPhotos"
                  class="text-red-600 dark:text-red-400 hover:underline font-semibold flex items-center gap-1 transition cursor-pointer text-xs"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  Hapus Semua
                </button>
              </div>

              <div class="max-h-95 overflow-y-auto pr-1 space-y-2 scrollbar-thin">
                <div
                  v-for="(photo, index) in photos"
                  :key="photo.id"
                  class="flex items-center gap-3 p-2.5 rounded-xl border theme-border theme-bg-surface hover:border-emerald-500/30 transition shadow-2xs group"
                >
                  <!-- Thumbnail -->
                  <div class="w-10 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 border theme-border overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      :src="photo.url"
                      class="w-full h-full object-cover select-none"
                    />
                  </div>

                  <!-- Details -->
                  <div class="flex-1 min-w-0 space-y-1.5">
                    <input
                      type="text"
                      v-model="photo.name"
                      class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      placeholder="Nama Siswa"
                    />

                    <!-- Copies control & Rearrange -->
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center border theme-border bg-slate-50 dark:bg-slate-900 rounded-lg scale-90 origin-left">
                        <button
                          type="button"
                          @click="photo.copies = Math.max(1, photo.copies - 1)"
                          class="px-1.5 py-0.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                        >
                          <Minus class="w-3 h-3" />
                        </button>
                        <span class="w-6 text-center text-xs font-bold text-slate-800 dark:text-slate-200 font-mono select-none">
                          {{ photo.copies }}x
                        </span>
                        <button
                          type="button"
                          @click="photo.copies++"
                          class="px-1.5 py-0.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                        >
                          <Plus class="w-3 h-3" />
                        </button>
                      </div>

                      <!-- Arrow order & Trash -->
                      <div class="flex items-center gap-1">
                        <button
                          type="button"
                          @click="movePhoto(index, -1)"
                          :disabled="index === 0"
                          class="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                          title="Geser ke atas"
                        >
                          <ChevronUp class="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          @click="movePhoto(index, 1)"
                          :disabled="index === photos.length - 1"
                          class="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                          title="Geser ke bawah"
                        >
                          <ChevronDown class="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          @click="deletePhoto(photo.id)"
                          class="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-500/10 transition ml-0.5 cursor-pointer"
                          title="Hapus foto ini"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Preview Column -->
      <div class="lg:col-span-2 space-y-4 print:w-full print:p-0 print:m-0">
        <!-- Zoom Controller (Screen Only) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border theme-border theme-bg-surface p-4 shadow-xs print:hidden">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-300">
              Pratinjau Lembar:
            </span>
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-mono">
              {{ pages.length }} Lembar Halaman
            </span>
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border font-mono">
              Kapasitas: {{ cols }}×{{ rows }} = {{ itemsPerPage }} Foto / Hlm
            </span>
          </div>

          <div class="flex items-center gap-2 self-end sm:self-auto">
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">Zoom:</span>
            <input
              type="range"
              min="40"
              max="100"
              v-model.number="zoomValue"
              class="w-24 sm:w-32 accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
            />
            <span class="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 w-10 text-right">
              {{ zoomValue }}%
            </span>
          </div>
        </div>

        <!-- Preview & Print Canvas (Paper on Desk) -->
        <div class="overflow-auto max-h-[85vh] p-6 bg-slate-200/80 dark:bg-slate-950/70 border theme-border rounded-3xl flex flex-col gap-8 items-center scrollbar-thin print:bg-transparent print:border-0 print:p-0 print:overflow-visible print:max-h-none print:w-full print:m-0">
          <!-- Empty State Placeholder -->
          <div
            v-if="expandedPhotos.length === 0"
            class="flex flex-col items-center justify-center py-24 text-center gap-4 w-full"
          >
            <div class="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border theme-border flex items-center justify-center text-slate-400 shadow-sm">
              <ImageIcon class="w-7 h-7 text-slate-400" />
            </div>
            <div class="max-w-sm">
              <p class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
                Belum ada foto yang diunggah
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Seret foto siswa ke kolom kiri atau klik tombol "Gunakan Foto Demo" untuk melihat simulasi tata letak cetak.
              </p>
            </div>
            <BaseButton
              text="Gunakan Foto Demo"
              variant="secondary"
              size="sm"
              @click="addDemoPhotos"
            >
              <template #icon>
                <Sparkles class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </template>
            </BaseButton>
          </div>

          <!-- Print Area Wrapper -->
          <div
            v-else
            id="print-area"
            class="w-full flex flex-col items-center gap-8 print:gap-0 print:bg-white print:w-full print:m-0 print:p-0"
          >
            <!-- Sheets / Pages -->
            <div
              v-for="(pageItems, pageIdx) in pages"
              :key="pageIdx"
              class="print-page bg-white text-black shadow-2xl relative select-none origin-top transition-transform print:shadow-none print:my-0 page-break border border-slate-300 print:border-none"
              :class="[paperSize, orientation]"
              :style="{
                width: paperDimensions.width,
                height: paperDimensions.height,
                paddingTop: `${printSettings.marginTop}cm`,
                paddingBottom: `${printSettings.marginBottom}cm`,
                paddingLeft: `${printSettings.marginLeft}cm`,
                paddingRight: `${printSettings.marginRight}cm`,
                transform: `scale(${zoomValue / 100})`,
                marginBottom: `${marginOffsetForZoom}px`,
                boxSizing: 'border-box',
                overflow: 'hidden',
                flexShrink: 0,
              }"
            >
              <!-- Grid Container inside Sheet -->
              <div
                class="grid"
                :style="{
                  gridTemplateColumns: `repeat(${cols}, ${photoDimensions.width}cm)`,
                  gridAutoRows: `${photoDimensions.height + (printSettings.showName && printSettings.labelPosition === 'below' ? 0.65 : 0)}cm`,
                  gap: `${printSettings.gap}cm`,
                  justifyContent: 'center',
                  alignContent: 'start',
                  width: '100%',
                  height: '100%',
                }"
              >
                <div
                  v-for="(item, idx) in pageItems"
                  :key="`${pageIdx}-${idx}-${item.id}`"
                  class="relative flex flex-col overflow-hidden items-center justify-start"
                  :style="{
                    width: `${photoDimensions.width}cm`,
                    height: `${photoDimensions.height + (printSettings.showName && printSettings.labelPosition === 'below' ? 0.65 : 0)}cm`,
                    boxSizing: 'border-box',
                  }"
                >
                  <!-- Image Box (Adds border, border-radius, fit) -->
                  <div
                    class="relative overflow-hidden w-full grow flex items-center justify-center bg-slate-50 border-box"
                    :style="{
                      height: `${photoDimensions.height}cm`,
                      border: borderStyle,
                      borderRadius: printSettings.borderRadius,
                      boxSizing: 'border-box',
                    }"
                  >
                    <img
                      :src="item.url"
                      class="w-full h-full select-none"
                      :class="{
                        'object-cover': printSettings.imageFit === 'cover',
                        'object-contain': printSettings.imageFit === 'contain',
                      }"
                      alt="Pas Foto Siswa"
                    />

                    <!-- Name Label (Overlay Position) -->
                    <div
                      v-if="
                        printSettings.showName &&
                        printSettings.labelPosition === 'overlay'
                      "
                      class="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-center py-0.5 leading-tight truncate px-1 font-sans"
                      :style="{
                        fontSize: labelFontSize,
                      }"
                    >
                      {{ item.name }}
                    </div>
                  </div>

                  <!-- Name Label (Below Position) -->
                  <div
                    v-if="
                      printSettings.showName &&
                      printSettings.labelPosition === 'below'
                    "
                    class="w-full text-center text-black py-0.5 leading-tight truncate flex items-center justify-center font-sans font-medium"
                    :style="{
                      height: '0.65cm',
                      fontSize: labelFontSize,
                      boxSizing: 'border-box',
                    }"
                  >
                    {{ item.name }}
                  </div>
                </div>
              </div>

              <!-- Page Number Badge (Screen only) -->
              <div class="absolute bottom-3 right-4 px-2.5 py-1 bg-slate-900/90 text-white text-[10px] font-semibold rounded-lg font-mono shadow-sm print:hidden">
                Lembar {{ pageIdx + 1 }} dari {{ pages.length }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import {
  Printer,
  Sparkles,
  FileText,
  RefreshCw,
  Ruler,
  Info,
  UploadCloud,
  Minus,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";

definePageMeta({
  requiresAuth: true,
});

interface PhotoItem {
  id: string;
  name: string;
  file?: File;
  url: string;
  copies: number;
}

const fileInputRef = ref<HTMLInputElement | null>(null);

// --- STATE ---
const paperSize = ref<string>("A4");
const orientation = ref<string>("portrait");
const photoPreset = ref<string>("3x4");
const customWidth = ref<number>(3.0);
const customHeight = ref<number>(4.0);
const isDragging = ref<boolean>(false);
const zoomValue = ref<number>(75);
const defaultGlobalCopies = ref<number>(4);

const photos = ref<PhotoItem[]>([]);

const printSettings = ref({
  marginTop: 1.0,
  marginBottom: 1.0,
  marginLeft: 1.0,
  marginRight: 1.0,
  gap: 0.2,
  imageFit: "cover",
  borderStyle: "dashed-gray",
  borderRadius: "0px",
  showName: false,
  labelPosition: "below",
  labelSize: "medium",
});

const borderOptions = [
  { value: "none", label: "Tanpa Garis Tepi" },
  { value: "solid-black", label: "Garis Tipis Hitam" },
  { value: "solid-gray", label: "Garis Tipis Abu-abu" },
  { value: "dashed-gray", label: "Garis Putus-putus Abu-abu" },
];

// --- COMPUTED PROPERTIES ---

const paperDimensions = computed(() => {
  const isPortrait = orientation.value === "portrait";
  if (paperSize.value === "A4") {
    return {
      width: isPortrait ? "21cm" : "29.7cm",
      height: isPortrait ? "29.7cm" : "21cm",
      widthVal: isPortrait ? 21.0 : 29.7,
      heightVal: isPortrait ? 29.7 : 21.0,
    };
  } else {
    return {
      width: isPortrait ? "21.5cm" : "33cm",
      height: isPortrait ? "33cm" : "21.5cm",
      widthVal: isPortrait ? 21.5 : 33.0,
      heightVal: isPortrait ? 33.0 : 21.5,
    };
  }
});

const photoDimensions = computed(() => {
  if (photoPreset.value === "2x3") {
    return { width: 2.0, height: 2.7 };
  } else if (photoPreset.value === "3x4") {
    return { width: 2.8, height: 3.8 };
  } else if (photoPreset.value === "4x6") {
    return { width: 3.8, height: 5.6 };
  } else {
    return {
      width: Math.max(0.5, parseFloat(String(customWidth.value)) || 3.0),
      height: Math.max(0.5, parseFloat(String(customHeight.value)) || 4.0),
    };
  }
});

const presetInfoText = computed(() => {
  if (photoPreset.value === "2x3") {
    return "Pas Foto 2x3 menggunakan dimensi standar nasional Indonesia: Lebar 2.0 cm × Tinggi 2.7 cm.";
  } else if (photoPreset.value === "3x4") {
    return "Pas Foto 3x4 menggunakan dimensi standar nasional Indonesia: Lebar 2.8 cm × Tinggi 3.8 cm.";
  } else if (photoPreset.value === "4x6") {
    return "Pas Foto 4x6 menggunakan dimensi standar nasional Indonesia: Lebar 3.8 cm × Tinggi 5.6 cm.";
  }
  return "Ukuran Kustom: Masukkan lebar dan tinggi pas foto Anda sendiri secara presisi (dalam satuan cm).";
});

const borderStyle = computed(() => {
  if (printSettings.value.borderStyle === "solid-black") return "1px solid #000000";
  if (printSettings.value.borderStyle === "solid-gray") return "1px solid #cbd5e1";
  if (printSettings.value.borderStyle === "dashed-gray") return "1px dashed #94a3b8";
  return "none";
});

const labelFontSize = computed(() => {
  if (printSettings.value.labelSize === "small") return "8px";
  if (printSettings.value.labelSize === "large") return "12px";
  return "10px";
});

const cols = computed(() => {
  const pWidth = photoDimensions.value.width;
  const gap = parseFloat(String(printSettings.value.gap)) || 0;
  const leftMargin = parseFloat(String(printSettings.value.marginLeft)) || 0;
  const rightMargin = parseFloat(String(printSettings.value.marginRight)) || 0;

  const availWidth = paperDimensions.value.widthVal - leftMargin - rightMargin;
  const columnsCount = Math.floor((availWidth + gap) / (pWidth + gap));
  return Math.max(1, columnsCount);
});

const rows = computed(() => {
  const pHeight = photoDimensions.value.height;
  const labelHeight =
    printSettings.value.showName && printSettings.value.labelPosition === "below"
      ? 0.65
      : 0;
  const pHeightTotal = pHeight + labelHeight;

  const gap = parseFloat(String(printSettings.value.gap)) || 0;
  const topMargin = parseFloat(String(printSettings.value.marginTop)) || 0;
  const bottomMargin = parseFloat(String(printSettings.value.marginBottom)) || 0;

  const availHeight = paperDimensions.value.heightVal - topMargin - bottomMargin;
  const rowsCount = Math.floor((availHeight + gap) / (pHeightTotal + gap));
  return Math.max(1, rowsCount);
});

const itemsPerPage = computed(() => {
  return cols.value * rows.value;
});

const expandedPhotos = computed(() => {
  const list: PhotoItem[] = [];
  photos.value.forEach((photo) => {
    for (let i = 0; i < photo.copies; i++) {
      list.push(photo);
    }
  });
  return list;
});

const pages = computed(() => {
  const list = expandedPhotos.value;
  const chunked: PhotoItem[][] = [];
  const size = itemsPerPage.value;

  for (let i = 0; i < list.length; i += size) {
    chunked.push(list.slice(i, i + size));
  }
  return chunked;
});

const marginOffsetForZoom = computed(() => {
  const scale = zoomValue.value / 100;
  const originalHeightPx = paperDimensions.value.heightVal * 37.7952755906;
  return -originalHeightPx * (1 - scale);
});

// --- FUNCTIONS / EVENT HANDLERS ---

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const files = target.files;
  if (!files) return;
  addUploadedFiles(files);
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const handleDrop = (e: DragEvent) => {
  isDragging.value = false;
  const files = e.dataTransfer?.files;
  if (!files) return;
  addUploadedFiles(files);
};

const addUploadedFiles = (files: FileList | File[]) => {
  Array.from(files).forEach((file) => {
    if (!file.type.startsWith("image/")) return;

    let name = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    name = name.replace(/[_\-\.]+/g, " ").trim();
    name = name
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    const url = URL.createObjectURL(file);

    photos.value.push({
      id: Date.now() + Math.random().toString(36).substring(2, 9),
      name: name,
      file: file,
      url: url,
      copies: defaultGlobalCopies.value,
    });
  });
};

const applyGlobalCopies = () => {
  if (defaultGlobalCopies.value < 1) defaultGlobalCopies.value = 1;
  photos.value.forEach((photo) => {
    photo.copies = defaultGlobalCopies.value;
  });
};

const movePhoto = (index: number, direction: number) => {
  const targetIdx = index + direction;
  if (targetIdx < 0 || targetIdx >= photos.value.length) return;

  const temp = photos.value[index];
  photos.value[index] = photos.value[targetIdx];
  photos.value[targetIdx] = temp;
};

const deletePhoto = (id: string) => {
  const idx = photos.value.findIndex((p) => p.id === id);
  if (idx > -1) {
    if (photos.value[idx].url.startsWith("blob:")) {
      URL.revokeObjectURL(photos.value[idx].url);
    }
    photos.value.splice(idx, 1);
  }
};

const clearAllPhotos = () => {
  photos.value.forEach((photo) => {
    if (photo.url.startsWith("blob:")) {
      URL.revokeObjectURL(photo.url);
    }
  });
  photos.value = [];
};

const triggerPrint = () => {
  window.print();
};

const addDemoPhotos = () => {
  const demoList = [
    {
      name: "Ahmad Dahlan",
      url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Siti Aminah",
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Budi Santoso",
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Dewi Sartika",
      url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Eko Prasetyo",
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Farida Utami",
      url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Guntur Wibowo",
      url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    },
    {
      name: "Hana Pertiwi",
      url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
    },
  ];

  demoList.forEach((demo) => {
    photos.value.push({
      id: Date.now() + Math.random().toString(36).substring(2, 9),
      name: demo.name,
      url: demo.url,
      copies: defaultGlobalCopies.value,
    });
  });
};

onUnmounted(() => {
  photos.value.forEach((photo) => {
    if (photo.url.startsWith("blob:")) {
      URL.revokeObjectURL(photo.url);
    }
  });
});
</script>

<style scoped>
/* Range input custom styling */
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #059669; /* emerald-600 */
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

input[type="range"]::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #059669;
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

/* Scrollbar customization */
.scrollbar-thin::-webkit-scrollbar {
  width: 5px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: var(--border-primary, #cbd5e1);
  border-radius: 4px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: var(--border-secondary, #94a3b8);
}

/* Page Break Print Rules */
.page-break {
  break-after: page;
  page-break-after: always;
}

@media print {
  body {
    background: white !important;
    color: black !important;
  }

  .print-page {
    transform: none !important;
    margin: 0 !important;
    box-shadow: none !important;
    border: none !important;
    background: white !important;
    page-break-after: always !important;
    break-after: page !important;
  }
}
</style>
