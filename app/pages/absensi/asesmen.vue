<template>
  <div class="min-h-screen">
    <div class="page-layout pb-28 lg:pb-12">
      <!-- Section Header -->
      <PageHeader
        :title="headerTitle"
        :breadcrumbs="dynamicBreadcrumbs"
      >
        <template #actions>
          <span
            v-if="hasUnsavedChanges"
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
          >
            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            Belum Disimpan
          </span>

          <!-- Quick Save Button di Header saat Step 3 -->
          <BaseButton
            v-if="currentStep === 3 && !isLocked"
            text="Simpan"
            variant="primary"
            size="sm"
            title="Simpan semua perubahan nilai siswa"
            :loading="isSavingGrades"
            :disabled="isSavingGrades || !hasUnsavedChanges"
            @click="saveGrades"
          >
            <template #icon><Save class="w-4 h-4" /></template>
          </BaseButton>
        </template>
      </PageHeader>

      <!-- Stepper Navigasi Interaktif -->
      <div class="mb-6 p-1.5 sm:p-2 rounded-2xl border theme-border theme-bg-surface flex items-center justify-between gap-1 sm:gap-2 shadow-2xs">
        <!-- Step 1: Pilih Mapel -->
        <button
          type="button"
          @click="handleStepClick(1)"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer',
            currentStep === 1
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'theme-text-muted hover:theme-text hover:theme-bg-secondary'
          ]"
          title="Langkah 1: Pilih Mata Pelajaran"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 1 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >1</span>
          <span class="truncate">
            <span class="hidden sm:inline">Pilih </span>Mapel
          </span>
        </button>

        <ChevronRight class="w-4 h-4 theme-text-faint shrink-0" />

        <!-- Step 2: Kategori Asesmen -->
        <button
          type="button"
          @click="handleStepClick(2)"
          :disabled="!selectedMapel"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all',
            !selectedMapel ? 'opacity-40 cursor-not-allowed theme-text-muted' : 'cursor-pointer',
            currentStep === 2
              ? 'bg-emerald-600 text-white shadow-xs'
              : selectedMapel
                ? 'theme-text-muted hover:theme-text hover:theme-bg-secondary'
                : ''
          ]"
          title="Langkah 2: Kelola Kategori Asesmen"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 2 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >2</span>
          <span class="truncate">
            <span class="hidden sm:inline">Kategori </span>Asesmen
          </span>
        </button>

        <ChevronRight class="w-4 h-4 theme-text-faint shrink-0" />

        <!-- Step 3: Input Nilai -->
        <button
          type="button"
          @click="handleStepClick(3)"
          :disabled="!selectedJenis"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-all',
            !selectedJenis ? 'opacity-40 cursor-not-allowed theme-text-muted' : 'cursor-pointer',
            currentStep === 3
              ? 'bg-emerald-600 text-white shadow-xs'
              : selectedJenis
                ? 'theme-text-muted hover:theme-text hover:theme-bg-secondary'
                : ''
          ]"
          title="Langkah 3: Input Nilai Siswa"
        >
          <span
            :class="[
              'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
              currentStep === 3 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 theme-text'
            ]"
          >3</span>
          <span class="truncate">
            <span class="hidden sm:inline">Input </span>Nilai
          </span>
        </button>
      </div>

      <!-- Warning Banner if Edit Lock is Active -->
      <div
        v-if="isLocked && currentStep > 1"
        class="p-3.5 sm:p-4 bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-400 rounded-2xl flex items-center gap-3 mb-6 text-xs sm:text-sm"
      >
        <AlertTriangle class="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <span class="font-bold">Mode Lihat Saja:</span> Pengeditan asesmen semester lampau/mendatang dikunci. Hanya
          Admin yang dapat mengubah data di luar semester berjalan.
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- STEP 1: PILIH MAPEL                                                       -->
      <!-- ========================================================================= -->
      <div v-if="currentStep === 1">
        <!-- Filter Tapel, Semester & Search Mapel -->
        <div class="p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface mb-6 shadow-2xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold theme-text-muted">Tahun Pelajaran</label>
              <SearchableSelect
                v-model="tapel"
                :options="tapelOptions"
                placeholder="Tahun Pelajaran"
                search-placeholder="Cari tahun..."
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold theme-text-muted">Semester</label>
              <SearchableSelect
                v-model="semester"
                :options="[
                  { label: 'Ganjil', value: 'Ganjil' },
                  { label: 'Genap', value: 'Genap' },
                ]"
                placeholder="Semester"
                search-placeholder="Cari semester..."
              />
            </div>

            <div class="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
              <label class="text-xs font-semibold theme-text-muted">Cari Mapel / Kelas</label>
              <div class="relative">
                <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 theme-text-faint" />
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Cari mata pelajaran atau kelas..."
                  class="theme-input pl-9 pr-3 py-2 border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 w-full text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Loader -->
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-16">
          <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
          <p class="theme-text-muted text-sm">Memuat data jadwal & mata pelajaran...</p>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="filteredMapels.length === 0"
          class="border theme-border rounded-2xl p-8 sm:p-12 text-center theme-bg-surface shadow-xs"
        >
          <CalendarDays class="w-12 h-12 mx-auto theme-text-faint mb-3" />
          <h3 class="font-bold text-lg mb-1 theme-text">Tidak Ada Mapel Terjadwal</h3>
          <p class="theme-text-muted text-sm max-w-md mx-auto">
            Tidak ditemukan jadwal mata pelajaran yang aktif untuk semester terpilih, atau belum ada alokasi jam
            mengajar yang diatur.
          </p>
        </div>

        <!-- List Mapel Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="mapel in filteredMapels"
            :key="mapel.alokasi_id"
            @click="selectMapel(mapel)"
            class="border theme-border rounded-2xl p-5 theme-bg-surface hover:border-emerald-500/50 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  Kelas {{ mapel.nama_kelas }}
                </span>
                <span class="text-xs theme-text-muted font-medium">
                  {{ mapel.jam_mengajar }} JP / Minggu
                </span>
              </div>
              <h3 class="font-bold text-base sm:text-lg leading-snug mb-1 theme-text group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {{ mapel.nama_mapel }}
              </h3>
              <p class="text-xs theme-text-muted font-mono" v-if="mapel.kode_mapel">
                Kode: {{ mapel.kode_mapel }}
              </p>
            </div>

            <div class="border-t theme-border pt-3.5 mt-4 flex items-center justify-between text-xs theme-text-muted">
              <span class="truncate">
                Guru: <span class="font-semibold theme-text">{{ mapel.nama_guru }}</span>
              </span>
              <ChevronRight class="w-4 h-4 theme-text-faint group-hover:translate-x-0.5 group-hover:text-emerald-600 transition-all shrink-0" />
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- STEP 2: KELOLA JENIS ASESMEN                                              -->
      <!-- ========================================================================= -->
      <div v-else-if="currentStep === 2">
        <!-- Header Info Mapel & Add Form -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface mb-6 shadow-2xs">
          <div class="flex items-start sm:items-center gap-3">
            <BaseButton
              variant="secondary"
              size="sm"
              icon-only
              title="Kembali ke Daftar Mapel"
              @click="backToStep1"
            >
              <template #icon><ChevronLeft class="w-4 h-4" /></template>
            </BaseButton>

            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  Kelas {{ selectedMapel?.nama_kelas }}
                </span>
                <span class="text-xs theme-text-muted font-medium">
                  {{ selectedMapel?.jam_mengajar }} JP / Minggu
                </span>
              </div>
              <h2 class="text-lg sm:text-xl font-bold theme-text mt-1">
                {{ selectedMapel?.nama_mapel }}
              </h2>
              <p class="text-xs theme-text-muted mt-0.5">
                Guru: <span class="font-semibold theme-text">{{ selectedMapel?.nama_guru }}</span>
                <span class="mx-1.5">•</span>
                TP: {{ tapel }} ({{ semester }})
              </p>
            </div>
          </div>

          <!-- Add Asesmen Form (Hidden if Locked) -->
          <div v-if="!isLocked" class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <div class="w-full sm:w-56">
              <SearchableSelect
                v-model="newAsesmenPreset"
                :options="asesmenPresets"
                placeholder="Pilih Kategori"
                search-placeholder="Cari kategori..."
              />
            </div>

            <input
              v-if="newAsesmenPreset === 'Lainnya'"
              v-model="newAsesmenCustom"
              type="text"
              placeholder="Nama Kategori..."
              class="theme-input px-3 py-2 border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm w-full sm:w-48"
            />

            <BaseButton
              text="Tambah Asesmen"
              variant="primary"
              size="md"
              title="Tambah kategori asesmen baru"
              :loading="isAddingJenis"
              :disabled="isAddingJenis"
              @click="addJenisAsesmen"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>
          </div>
        </div>

        <!-- Loader -->
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-16">
          <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
          <p class="theme-text-muted text-sm">Memuat daftar kategori asesmen...</p>
        </div>

        <!-- Empty State Jenis Asesmen -->
        <div
          v-else-if="jenisAsesmens.length === 0"
          class="border theme-border rounded-2xl p-8 sm:p-12 text-center theme-bg-surface shadow-xs"
        >
          <GraduationCap class="w-12 h-12 mx-auto theme-text-faint mb-3" />
          <h3 class="font-bold text-lg mb-1 theme-text">Belum Ada Asesmen</h3>
          <p class="theme-text-muted text-sm max-w-md mx-auto">
            Silakan pilih preset kategori di atas dan klik tombol tambah untuk memulai penginputan nilai siswa.
          </p>
        </div>

        <!-- List Jenis Asesmen Grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="jenis in jenisAsesmens"
            :key="jenis.id"
            @click="selectJenisAsesmen(jenis)"
            class="border theme-border rounded-2xl p-5 theme-bg-surface hover:border-emerald-500/40 hover:shadow-xs transition-all flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                    getJenisBadgeInfo(jenis.nama_asesmen).classes
                  ]"
                >
                  {{ getJenisBadgeInfo(jenis.nama_asesmen).label }}
                </span>

                <BaseButton
                  v-if="!isLocked"
                  icon-only
                  variant="ghost"
                  size="sm"
                  title="Hapus Asesmen"
                  @click.stop="deleteJenisAsesmen(jenis)"
                  class="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                >
                  <template #icon><Trash2 class="w-4 h-4" /></template>
                </BaseButton>
              </div>

              <h3 class="font-bold text-base sm:text-lg theme-text group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mb-1.5 leading-snug">
                {{ jenis.nama_asesmen }}
              </h3>

              <div class="p-2.5 rounded-xl theme-bg-secondary border theme-border mb-3 text-xs">
                <span class="font-semibold theme-text-secondary block mb-0.5">Materi Pembelajaran:</span>
                <p class="theme-text-muted line-clamp-2">
                  {{ jenis.materi || 'Belum ada cakupan materi (dapat diisi saat input nilai)' }}
                </p>
              </div>

              <div class="flex items-center gap-1.5 text-xs theme-text-muted">
                <Users class="w-3.5 h-3.5 theme-text-faint" />
                <span>Terisi:</span>
                <span class="font-bold text-emerald-600 dark:text-emerald-400">
                  {{ jenis.jumlah_nilai }} siswa
                </span>
              </div>
            </div>

            <div class="border-t theme-border pt-3.5 mt-4 flex items-center justify-between text-xs">
              <span class="theme-text-muted text-[11px]">
                {{ formatDate(jenis.created_at) }}
              </span>

              <BaseButton
                :text="isLocked ? 'Lihat Nilai' : 'Input Nilai'"
                :variant="isLocked ? 'secondary' : 'soft'"
                size="sm"
                title="Buka penginputan nilai untuk asesmen ini"
                @click.stop="selectJenisAsesmen(jenis)"
              >
                <template #icon><ChevronRight class="w-3.5 h-3.5" /></template>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- STEP 3: INPUT NILAI                                                       -->
      <!-- ========================================================================= -->
      <div v-else-if="currentStep === 3">
        <!-- Header Info Asesmen & Back Button -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface mb-6 shadow-2xs">
          <div class="flex items-start sm:items-center gap-3">
            <BaseButton
              variant="secondary"
              size="sm"
              icon-only
              title="Kembali ke Kategori Asesmen"
              @click="backToStep2"
            >
              <template #icon><ChevronLeft class="w-4 h-4" /></template>
            </BaseButton>

            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Input Nilai Asesmen
                </span>
                <span class="text-slate-300 dark:text-slate-600">•</span>
                <span class="text-xs font-semibold theme-text-muted">
                  {{ selectedMapel?.nama_mapel }} (Kelas {{ selectedMapel?.nama_kelas }})
                </span>
              </div>
              <h2 class="text-lg sm:text-xl font-bold theme-text mt-0.5">
                {{ selectedJenis?.nama_asesmen }}
              </h2>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2 sm:gap-3">
            <BaseButton
              v-if="!isLocked"
              text="Simpan Perubahan"
              variant="primary"
              size="md"
              title="Simpan semua perubahan nilai siswa"
              :loading="isSavingGrades"
              :disabled="isSavingGrades || !hasUnsavedChanges"
              @click="saveGrades"
            >
              <template #icon><Save class="w-4 h-4" /></template>
            </BaseButton>
            <span
              v-else
              class="text-xs font-semibold theme-text-muted theme-bg-secondary px-3 py-2 border theme-border rounded-xl"
            >
              Mode Baca
            </span>
          </div>
        </div>

        <!-- Input Cakupan Materi Pembelajaran -->
        <div class="p-4 sm:p-5 border theme-border rounded-2xl theme-bg-surface mb-6 shadow-2xs">
          <div class="flex items-center justify-between gap-2 mb-2">
            <label class="text-xs font-bold theme-text flex items-center gap-1.5">
              <FileText class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Cakupan Materi Pembelajaran</span>
              <span class="text-red-500 font-bold">*</span>
            </label>
            <span class="text-[11px] theme-text-muted">Wajib diisi sebelum menyimpan</span>
          </div>
          <textarea
            v-model="selectedJenis.materi"
            rows="2"
            placeholder="Tuliskan materi, kompetensi dasar, atau tujuan pembelajaran yang diujikan dalam asesmen ini..."
            :disabled="isLocked"
            @input="markAsChanged"
            class="theme-input w-full px-3 py-2.5 border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm disabled:opacity-75 disabled:cursor-not-allowed resize-none"
          />
        </div>

        <!-- Quick Stats Widget: Ringkasan Nilai Kelas -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div class="p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-surface flex flex-col shadow-2xs">
            <span class="text-[11px] font-semibold theme-text-muted uppercase tracking-wider">Progres Pengisian</span>
            <div class="flex items-baseline gap-1.5 mt-1">
              <span class="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {{ gradeStats.filledCount }}
              </span>
              <span class="text-xs theme-text-muted">/ {{ gradeStats.total }} siswa</span>
              <span class="text-xs font-semibold theme-text-faint ml-auto">({{ gradeStats.progress }}%)</span>
            </div>
          </div>

          <div class="p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-surface flex flex-col shadow-2xs">
            <span class="text-[11px] font-semibold theme-text-muted uppercase tracking-wider">Rata-rata Kelas</span>
            <div class="mt-1">
              <span class="text-lg sm:text-xl font-bold theme-text">
                {{ gradeStats.avg }}
              </span>
            </div>
          </div>

          <div class="p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-surface flex flex-col shadow-2xs">
            <span class="text-[11px] font-semibold theme-text-muted uppercase tracking-wider">Nilai Tertinggi</span>
            <div class="mt-1">
              <span class="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400">
                {{ gradeStats.max }}
              </span>
            </div>
          </div>

          <div class="p-3.5 sm:p-4 rounded-xl border theme-border theme-bg-surface flex flex-col shadow-2xs">
            <span class="text-[11px] font-semibold theme-text-muted uppercase tracking-wider">Nilai Terendah</span>
            <div class="mt-1">
              <span class="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400">
                {{ gradeStats.min }}
              </span>
            </div>
          </div>
        </div>

        <!-- Loader -->
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-16">
          <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
          <p class="theme-text-muted text-sm">Memuat daftar siswa dan nilai...</p>
        </div>

        <!-- Empty State Siswa -->
        <div
          v-else-if="studentGrades.length === 0"
          class="border theme-border rounded-2xl p-8 sm:p-12 text-center theme-bg-surface shadow-xs"
        >
          <Users class="w-12 h-12 mx-auto theme-text-faint mb-3" />
          <h3 class="font-bold text-lg mb-1 theme-text">Tidak Ada Siswa Terdaftar</h3>
          <p class="theme-text-muted text-sm max-w-md mx-auto">
            Tidak ditemukan siswa yang terdaftar di kelas {{ selectedMapel?.nama_kelas }} untuk tahun pelajaran {{ tapel }}.
          </p>
        </div>

        <!-- Form Table (Desktop) / Cards (Mobile) -->
        <div v-else>
          <!-- Search Bar Siswa -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
            <div class="relative flex-1 sm:max-w-xs">
              <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 theme-text-faint" />
              <input
                v-model="studentSearch"
                type="text"
                placeholder="Cari nama atau NISN siswa..."
                class="theme-input pl-9 pr-3 py-2 border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm w-full"
              />
            </div>

            <div class="text-xs theme-text-muted flex items-center justify-between sm:justify-end gap-2">
              <span>
                Menampilkan <span class="font-bold theme-text">{{ filteredStudents.length }}</span> dari {{ studentGrades.length }} siswa
              </span>
            </div>
          </div>

          <!-- Empty Search State -->
          <div
            v-if="filteredStudents.length === 0"
            class="border theme-border rounded-2xl p-8 text-center theme-bg-surface my-4"
          >
            <p class="theme-text-muted text-sm mb-2">Tidak ditemukan siswa dengan kata kunci "{{ studentSearch }}".</p>
            <BaseButton
              text="Reset Pencarian"
              variant="secondary"
              size="sm"
              @click="studentSearch = ''"
            />
          </div>

          <!-- DESKTOP TABLE VIEW -->
          <div v-else class="hidden md:block">
            <BaseTable
              :columns="tableColumns"
              :items="filteredStudents"
              :hoverable="true"
              row-key="siswa_id"
            >
              <!-- Kolom No -->
              <template #cell-no="{ item }">
                <span class="theme-text-faint font-mono text-xs">
                  {{ getStudentRosterIndex(item.siswa_id) }}
                </span>
              </template>

              <!-- Kolom Nama Siswa -->
              <template #cell-nama="{ item }">
                <span class="font-semibold theme-text text-sm">
                  {{ item.nama }}
                </span>
              </template>

              <!-- Kolom NISN / NIS -->
              <template #cell-nisn="{ item }">
                <span class="theme-text-muted font-mono text-xs">
                  {{ item.nisn || item.nis_lokal || '-' }}
                </span>
              </template>

              <!-- Kolom Nilai -->
              <template #cell-nilai="{ item }">
                <div class="flex justify-center py-0.5">
                  <input
                    v-model.number="item.nilai"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="-"
                    @input="markAsChanged"
                    :disabled="isLocked"
                    class="theme-input w-24 px-2 py-1.5 border rounded-lg text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  />
                </div>
              </template>

              <!-- Kolom Catatan Perkembangan -->
              <template #cell-catatan="{ item }">
                <div class="py-0.5">
                  <input
                    v-model="item.catatan"
                    type="text"
                    placeholder="Catatan perkembangan siswa (opsional)..."
                    @input="markAsChanged"
                    :disabled="isLocked"
                    class="theme-input w-full px-3 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  />
                </div>
              </template>
            </BaseTable>
          </div>

          <!-- MOBILE CARDS VIEW -->
          <div v-if="filteredStudents.length > 0" class="grid grid-cols-1 gap-3 md:hidden">
            <div
              v-for="student in filteredStudents"
              :key="student.siswa_id"
              class="border theme-border rounded-2xl p-4 theme-bg-surface flex flex-col gap-3 shadow-2xs"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-mono font-semibold px-2 py-0.5 rounded-md theme-bg-secondary theme-border border theme-text-muted">
                      #{{ getStudentRosterIndex(student.siswa_id) }}
                    </span>
                    <h4 class="font-bold text-sm theme-text truncate">
                      {{ student.nama }}
                    </h4>
                  </div>
                  <p class="text-xs theme-text-muted font-mono mt-1">
                    NISN: {{ student.nisn || student.nis_lokal || '-' }}
                  </p>
                </div>

                <span
                  v-if="student.nilai !== '' && student.nilai !== null && student.nilai !== undefined"
                  class="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                >
                  Nilai: {{ student.nilai }}
                </span>
                <span
                  v-else
                  class="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/10 theme-text-muted border theme-border"
                >
                  Belum dinilai
                </span>
              </div>

              <div class="flex flex-col gap-2.5 pt-2 border-t theme-border">
                <div class="flex items-center gap-3">
                  <label class="text-xs font-semibold theme-text-muted shrink-0 w-24">
                    Nilai (0-100) <span class="text-red-500">*</span>
                  </label>
                  <input
                    v-model.number="student.nilai"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0 - 100"
                    @input="markAsChanged"
                    :disabled="isLocked"
                    class="theme-input w-28 px-3 py-1.5 border rounded-xl text-center font-bold text-base focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed"
                  />
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-xs font-semibold theme-text-muted">Catatan (Opsional)</label>
                  <input
                    v-model="student.catatan"
                    type="text"
                    placeholder="Tulis catatan..."
                    @input="markAsChanged"
                    :disabled="isLocked"
                    class="theme-input w-full px-3 py-1.5 border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border theme-border rounded-2xl p-4 theme-bg-surface mt-6 shadow-xs">
            <span class="text-xs theme-text-muted text-center sm:text-left">
              Total siswa: <span class="font-bold theme-text">{{ studentGrades.length }}</span> anak
              <span v-if="gradeStats.filledCount < studentGrades.length" class="text-amber-600 dark:text-amber-400 font-medium ml-1">
                ({{ studentGrades.length - gradeStats.filledCount }} belum dinilai)
              </span>
            </span>

            <BaseButton
              v-if="!isLocked"
              text="Simpan Perubahan"
              variant="primary"
              size="md"
              title="Simpan semua perubahan nilai siswa"
              :loading="isSavingGrades"
              :disabled="isSavingGrades || !hasUnsavedChanges"
              @click="saveGrades"
            >
              <template #icon><Save class="w-4 h-4" /></template>
            </BaseButton>
            <span v-else class="text-xs font-semibold theme-text-muted text-center sm:text-right">
              Pengeditan Terkunci (Semester Non-Aktif)
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  CalendarDays,
  Loader2,
  GraduationCap,
  Users,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Save,
  AlertTriangle,
  Search,
  FileText,
} from "lucide-vue-next";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { useAuth } from "~/composables/auth/useAuth";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { authenticatedFetch } from "~/utils/api";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";

const { Notify, Confirm } = useNotiflix();
const { getUserRole, getGtkId } = useAuth();
const {
  activeTapel,
  activeSemester,
  defaultActiveTapel,
  defaultActiveSemester,
} = useAcademicYear();

// --- Navigation States
const currentStep = ref(1); // 1: Pilih Mapel, 2: Jenis Asesmen, 3: Input Nilai
const isLoading = ref(false);

// --- Data States
const tapel = ref("");
const semester = ref("");
const mapels = ref<any[]>([]);
const jenisAsesmens = ref<any[]>([]);
const studentGrades = ref<any[]>([]);

// --- Selected Entities
const selectedMapel = ref<any>(null);
const selectedJenis = ref<any>(null);

// --- Search and Add Forms
const searchQuery = ref("");
const studentSearch = ref("");
const newAsesmenPreset = ref("Asesmen Harian");
const newAsesmenCustom = ref("");
const newAsesmenMateri = ref("");
const isAddingJenis = ref(false);
const isSavingGrades = ref(false);

// --- Preset Categories
const asesmenPresets = [
  { label: "Asesmen Harian", value: "Asesmen Harian" },
  { label: "ASTS / UTS (Tengah Semester)", value: "UTS" },
  { label: "ASAS / UAS (Akhir Semester)", value: "UAS" },
  { label: "Tugas / Proyek", value: "Tugas" },
  { label: "Lainnya (Input Manual)", value: "Lainnya" },
];

// --- Unsaved Changes Track
const hasUnsavedChanges = ref(false);
const originalGradesJSON = ref("");
const originalMateri = ref("");

// SEMESTER EDIT LOCK CHECK
const isLocked = computed(() => {
  if (getUserRole() === "admin") return false;
  return tapel.value !== defaultActiveTapel.value || semester.value !== defaultActiveSemester.value;
});

// Dynamic Breadcrumbs
const dynamicBreadcrumbs = computed(() => {
  const crumbs: { label: string; to?: string }[] = [
    { label: "Absensi", to: "/absensi/siswa" },
    { label: "Asesmen Siswa" },
  ];
  if (currentStep.value === 2 && selectedMapel.value) {
    crumbs.push({ label: `${selectedMapel.value.nama_mapel} (${selectedMapel.value.nama_kelas})` });
  } else if (currentStep.value === 3 && selectedMapel.value && selectedJenis.value) {
    crumbs.push({ label: selectedMapel.value.nama_mapel });
    crumbs.push({ label: selectedJenis.value.nama_asesmen });
  }
  return crumbs;
});

// Dynamic Header Title
const headerTitle = computed(() => {
  if (currentStep.value === 1) return "Asesmen Siswa";
  if (currentStep.value === 2) return `Kategori Asesmen: ${selectedMapel.value?.nama_mapel || ""}`;
  return `Nilai Asesmen: ${selectedJenis.value?.nama_asesmen || ""}`;
});

// Tapel options setup (current, previous, and next)
const tapelOptions = computed(() => {
  const current = defaultActiveTapel.value;
  if (!current) return [];
  const parts = current.split("/");
  if (parts.length !== 2) return [{ label: current, value: current }];
  const start = parseInt(parts[0]);
  const end = parseInt(parts[1]);
  return [
    { label: `${start - 1}/${end - 1}`, value: `${start - 1}/${end - 1}` },
    { label: current, value: current },
    { label: `${start + 1}/${end + 1}`, value: `${start + 1}/${end + 1}` },
  ];
});

// Computed filtering for mapel in step 1
const filteredMapels = computed(() => {
  if (!searchQuery.value) return mapels.value;
  const query = searchQuery.value.toLowerCase().trim();
  return mapels.value.filter(
    (m) =>
      m.nama_mapel?.toLowerCase().includes(query) ||
      m.nama_kelas?.toLowerCase().includes(query) ||
      m.kode_mapel?.toLowerCase().includes(query) ||
      m.nama_guru?.toLowerCase().includes(query)
  );
});

// Filtered student list in step 3
const filteredStudents = computed(() => {
  if (!studentSearch.value.trim()) return studentGrades.value;
  const q = studentSearch.value.toLowerCase().trim();
  return studentGrades.value.filter(
    (s) =>
      s.nama?.toLowerCase().includes(q) ||
      s.nisn?.toLowerCase().includes(q) ||
      s.nis_lokal?.toLowerCase().includes(q)
  );
});

// Table Column Definitions for Desktop BaseTable (Step 3)
const tableColumns = computed<TableColumn[]>(() => [
  { key: "no", label: "No", width: "w-14", align: "center" },
  { key: "nama", label: "Nama Siswa" },
  { key: "nisn", label: "NISN / NIS", width: "w-36" },
  { key: "nilai", label: "Nilai (0-100)", width: "w-36", align: "center" },
  { key: "catatan", label: "Catatan Perkembangan" },
]);

// Quick Stats Calculation for Step 3
const gradeStats = computed(() => {
  const total = studentGrades.value.length;
  const filled = studentGrades.value.filter(
    (s) => s.nilai !== "" && s.nilai !== null && s.nilai !== undefined && !isNaN(Number(s.nilai))
  );

  if (filled.length === 0) {
    return {
      filledCount: 0,
      total,
      avg: "-",
      min: "-",
      max: "-",
      progress: 0,
    };
  }

  const nums = filled.map((s) => Number(s.nilai));
  const sum = nums.reduce((a, b) => a + b, 0);
  const avg = (sum / nums.length).toFixed(1);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const progress = Math.round((filled.length / (total || 1)) * 100);

  return {
    filledCount: filled.length,
    total,
    avg,
    min,
    max,
    progress,
  };
});

// Init
onMounted(() => {
  tapel.value = activeTapel.value;
  semester.value = activeSemester.value;
  fetchMapelGuru();
});

watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
  if (currentStep.value === 3 && hasUnsavedChanges.value) return;
  if (tapel.value !== newTapel || semester.value !== newSem) {
    tapel.value = newTapel;
    semester.value = newSem;
    fetchMapelGuru();
  }
});

// Stepper Click Handler
const handleStepClick = (targetStep: number) => {
  if (targetStep === currentStep.value) return;

  if (currentStep.value === 3 && targetStep < 3) {
    if (hasUnsavedChanges.value && !isLocked.value) {
      Confirm.show(
        "Perubahan Belum Disimpan",
        "Ada perubahan nilai yang belum disimpan. Apakah Anda yakin ingin berpindah langkah? Perubahan Anda akan hilang.",
        "Ya, Pindah",
        "Batal",
        () => {
          hasUnsavedChanges.value = false;
          if (targetStep === 1) {
            backToStep1();
          } else if (targetStep === 2) {
            selectedJenis.value = null;
            currentStep.value = 2;
            fetchJenisAsesmen();
          }
        }
      );
      return;
    }
  }

  if (targetStep === 1) {
    backToStep1();
  } else if (targetStep === 2 && selectedMapel.value) {
    selectedJenis.value = null;
    currentStep.value = 2;
    fetchJenisAsesmen();
  }
};

// Fetch mapel & kelas for the teacher/all
const fetchMapelGuru = async () => {
  isLoading.value = true;
  try {
    const role = getUserRole();
    const gtkId = getGtkId();
    let url = "/api/asesmen/mapel-guru";
    if (role !== "admin") {
      url += `?guru_id=${gtkId}`;
    }
    const response = await authenticatedFetch(url);
    if (!response.ok) throw new Error("Gagal mengambil data mapel");
    mapels.value = await response.json();
  } catch (err) {
    console.error(err);
    Notify.failure("Gagal memuat daftar mata pelajaran");
  } finally {
    isLoading.value = false;
  }
};

// Select Mapel & proceed to step 2
const selectMapel = (mapel: any) => {
  selectedMapel.value = mapel;
  currentStep.value = 2;
  fetchJenisAsesmen();
};

const backToStep1 = () => {
  selectedMapel.value = null;
  selectedJenis.value = null;
  currentStep.value = 1;
};

// Fetch jenis asesmen in step 2
const fetchJenisAsesmen = async () => {
  if (!selectedMapel.value) return;
  isLoading.value = true;
  try {
    const gtkId = selectedMapel.value.guru_id;
    const mapelId = selectedMapel.value.mapel_id;
    const kelasId = selectedMapel.value.kelas_id;

    const url = `/api/asesmen/jenis?mapel_id=${mapelId}&kelas_id=${kelasId}&tapel=${encodeURIComponent(tapel.value)}&semester=${encodeURIComponent(semester.value)}&guru_id=${gtkId}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) throw new Error("Gagal memuat jenis asesmen");
    jenisAsesmens.value = await response.json();
  } catch (err) {
    console.error(err);
    Notify.failure("Gagal memuat kategori asesmen");
  } finally {
    isLoading.value = false;
  }
};

// Add new jenis asesmen
const addJenisAsesmen = async () => {
  if (!selectedMapel.value) return;
  if (isLocked.value) {
    Notify.warning("Pengeditan terkunci di luar semester aktif");
    return;
  }

  let namaAsesmen = newAsesmenPreset.value;
  if (namaAsesmen === "Lainnya") {
    if (!newAsesmenCustom.value.trim()) {
      Notify.warning("Nama asesmen custom harus diisi");
      return;
    }
    namaAsesmen = newAsesmenCustom.value.trim();
  }

  isAddingJenis.value = true;
  try {
    const response = await authenticatedFetch("/api/asesmen/jenis", {
      method: "POST",
      body: JSON.stringify({
        guru_id: selectedMapel.value.guru_id,
        mapel_id: selectedMapel.value.mapel_id,
        kelas_id: selectedMapel.value.kelas_id,
        nama_asesmen: namaAsesmen,
        materi: "",
        tahun_pelajaran: tapel.value,
        semester: semester.value,
      }),
    });

    if (!response.ok) {
      if (response.status === 409) {
        throw new Error("Kategori asesmen ini sudah ada");
      }
      throw new Error("Gagal menyimpan");
    }

    Notify.success("Kategori asesmen berhasil ditambahkan");
    newAsesmenCustom.value = "";
    newAsesmenMateri.value = "";
    fetchJenisAsesmen();
  } catch (err: any) {
    Notify.failure(err.message || "Gagal menambah kategori asesmen");
  } finally {
    isAddingJenis.value = false;
  }
};

// Delete jenis asesmen
const deleteJenisAsesmen = (jenis: any) => {
  if (isLocked.value) {
    Notify.warning("Pengeditan terkunci di luar semester aktif");
    return;
  }

  Confirm.show(
    "Hapus Asesmen",
    `Apakah Anda yakin ingin menghapus "${jenis.nama_asesmen}"? Semua data nilai siswa untuk kategori ini akan ikut terhapus permanen.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      try {
        const response = await authenticatedFetch(`/api/asesmen/jenis?id=${jenis.id}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error("Gagal menghapus");
        Notify.success("Kategori asesmen berhasil dihapus");
        fetchJenisAsesmen();
      } catch (err: any) {
        Notify.failure(err.message || "Gagal menghapus kategori asesmen");
      }
    }
  );
};

// Select assessment & proceed to step 3
const selectJenisAsesmen = (jenis: any) => {
  selectedJenis.value = jenis;
  currentStep.value = 3;
  hasUnsavedChanges.value = false;
  studentSearch.value = "";
  fetchStudentGrades();
};

const backToStep2 = () => {
  if (hasUnsavedChanges.value && !isLocked.value) {
    Confirm.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan nilai yang belum disimpan. Apakah Anda yakin ingin kembali? Perubahan Anda akan hilang.",
      "Ya, Kembali",
      "Batal",
      () => {
        selectedJenis.value = null;
        currentStep.value = 2;
        hasUnsavedChanges.value = false;
        fetchJenisAsesmen();
      }
    );
  } else {
    selectedJenis.value = null;
    currentStep.value = 2;
    fetchJenisAsesmen();
  }
};

// Fetch student grades in step 3
const fetchStudentGrades = async () => {
  if (!selectedJenis.value) return;
  isLoading.value = true;
  try {
    const response = await authenticatedFetch(`/api/asesmen/nilai?jenis_asesmen_id=${selectedJenis.value.id}`);
    if (!response.ok) throw new Error("Gagal mengambil nilai siswa");
    const data = await response.json();

    studentGrades.value = data.map((s: any) => ({
      siswa_id: s.siswa_id,
      nama: s.nama,
      nisn: s.nisn,
      nis_lokal: s.nis_lokal,
      nilai: s.nilai !== null && s.nilai !== undefined ? s.nilai : "",
      catatan: s.catatan || "",
    }));

    originalGradesJSON.value = JSON.stringify(studentGrades.value);
    originalMateri.value = selectedJenis.value.materi || "";
    hasUnsavedChanges.value = false;
  } catch (err) {
    console.error(err);
    Notify.failure("Gagal memuat nilai siswa");
  } finally {
    isLoading.value = false;
  }
};

// Detect change
const markAsChanged = () => {
  if (originalGradesJSON.value !== "") {
    const currentJSON = JSON.stringify(studentGrades.value);
    const gradesChanged = currentJSON !== originalGradesJSON.value;
    const materiChanged = (selectedJenis.value?.materi || "") !== originalMateri.value;
    hasUnsavedChanges.value = gradesChanged || materiChanged;
  }
};

// Save grades
const saveGrades = async () => {
  if (isLocked.value) {
    Notify.warning("Pengeditan terkunci di luar semester aktif");
    return;
  }
  if (!selectedJenis.value || studentGrades.value.length === 0) return;

  // Validate materi
  if (!selectedJenis.value.materi || !selectedJenis.value.materi.trim()) {
    Notify.warning("Cakupan materi wajib diisi sebelum menyimpan nilai!");
    return;
  }

  // Validate values
  for (const grade of studentGrades.value) {
    if (grade.nilai !== "" && grade.nilai !== null && grade.nilai !== undefined) {
      const num = Number(grade.nilai);
      if (isNaN(num) || num < 0 || num > 100) {
        Notify.warning(`Nilai untuk ${grade.nama} harus berada di antara 0 sampai 100.`);
        return;
      }
    }
  }

  isSavingGrades.value = true;
  try {
    const dataPayload = studentGrades.value.map((g: any) => ({
      siswa_id: g.siswa_id,
      nilai: g.nilai === "" ? null : Number(g.nilai),
      catatan: g.catatan,
    }));

    const response = await authenticatedFetch("/api/asesmen/nilai", {
      method: "POST",
      body: JSON.stringify({
        jenis_asesmen_id: selectedJenis.value.id,
        materi: selectedJenis.value.materi.trim(),
        data: dataPayload,
      }),
    });

    if (!response.ok) throw new Error("Gagal menyimpan data nilai");

    Notify.success("Nilai siswa dan materi berhasil disimpan");
    hasUnsavedChanges.value = false;
    originalGradesJSON.value = JSON.stringify(studentGrades.value);
    originalMateri.value = selectedJenis.value.materi.trim();
  } catch (err: any) {
    Notify.failure(err.message || "Gagal menyimpan nilai");
  } finally {
    isSavingGrades.value = false;
  }
};

// Get original roster index of student
const getStudentRosterIndex = (siswaId: any) => {
  const idx = studentGrades.value.findIndex((s) => s.siswa_id === siswaId);
  return idx >= 0 ? idx + 1 : 1;
};

// Utility helpers
const getJenisBadgeInfo = (name: string) => {
  if (name.includes("Harian")) {
    return {
      label: "Harian",
      classes: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    };
  }
  if (name.includes("UTS") || name.includes("ASTS") || name.includes("Tengah")) {
    return {
      label: "Tengah Semester",
      classes: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    };
  }
  if (name.includes("UAS") || name.includes("ASAS") || name.includes("Akhir")) {
    return {
      label: "Akhir Semester",
      classes: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
    };
  }
  if (name.includes("Tugas") || name.includes("Proyek")) {
    return {
      label: "Tugas/Proyek",
      classes: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    };
  }
  return {
    label: "Asesmen",
    classes: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20",
  };
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
    });
  } catch {
    return dateStr;
  }
};
</script>
