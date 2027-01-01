<!-- app/pages/jadwal/kurikulum.vue -->
<template>
  <div class="min-h-screen theme-bg">
    <div class="page-layout pb-24 px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <UiPageHeader
        :title="activeTab === 'kurikulum'
          ? 'Kurikulum Pelajaran'
          : activeTab === 'emis_mapel'
            ? 'Referensi Mapel EMIS-GTK'
            : 'Mapping JP Mingguan'"
        :breadcrumbs="[
          { label: 'Beranda', to: '/' },
          { label: 'Jadwal', to: '/jadwal/buat' },
          { label: 'Kurikulum' },
        ]"
      >
        <template #actions>
          <!-- Tombol aksi tab Kurikulum -->
          <template v-if="isAdmin && activeTab === 'kurikulum'">
            <BaseButton
              text="Sync EMIS"
              title="Sinkronkan kurikulum dengan referensi Mapel EMIS-GTK"
              :disabled="emisMatrixRows.length === 0"
              @click="syncFromEmisGtk"
            >
              <template #icon><RefreshCw class="w-4 h-4" /></template>
            </BaseButton>
            <BaseButton
              text="Upload"
              title="Upload data kurikulum dari file Excel"
              @click="showUploadModal = true"
            >
              <template #icon><FileSpreadsheet class="w-4 h-4" /></template>
            </BaseButton>
            <BaseButton
              text="Tambah Mapel"
              title="Tambah baris mata pelajaran baru ke kurikulum"
              @click="addSubjectRow"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>
          </template>

          <!-- Tombol aksi tab EMIS Mapel -->
          <template v-if="isAdmin && activeTab === 'emis_mapel'">
            <BaseButton
              text="Tambah Mapel EMIS"
              title="Tambah baris mata pelajaran baru ke referensi EMIS-GTK"
              @click="addEmisSubjectRow"
            >
              <template #icon><Plus class="w-4 h-4" /></template>
            </BaseButton>
          </template>
        </template>
      </UiPageHeader>

      <!-- Mode Arsip & Clone Action (Tab Kurikulum) -->
      <JadwalPeriodBar
        v-if="activeTab === 'kurikulum'"
        :tahun-pelajaran="selectedTapel"
        :semester="selectedSemester"
        :allow-clone="true"
        clone-mode="kurikulum"
        @cloned="reloadKurikulumPeriod(true)"
      />

      <!-- Tab Switcher -->
      <BaseTabs
        v-model="activeTab"
        :items="tabItems"
        class="mb-6"
      />

      <!-- Main Content -->
      <div class="pt-2">
        <template v-if="activeTab === 'kurikulum'">
          <p v-if="isLoading" class="text-center theme-text-muted text-base font-semibold py-12">
            Memuat data kurikulum...
          </p>

          <div v-else-if="kelasData.length === 0"
            class="text-center py-12 sm:py-16 px-4 theme-bg-surface rounded-2xl border theme-border shadow-xs">
            <Database class="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 theme-text-muted opacity-40" stroke-width="1.5" />
            <h3 class="theme-text-heading text-base sm:text-lg font-semibold">
              Tidak ada data rombongan belajar (kelas) ditemukan
            </h3>
            <p class="theme-text-muted text-xs sm:text-sm mt-1">
              Silakan tambahkan rombel kelas terlebih dahulu sebelum mengatur alokasi kurikulum.
            </p>
          </div>

          <!-- Matrix Table with Horizontal Scroll & Sticky Columns -->
          <div v-else class="theme-bg-surface border theme-border rounded-2xl overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full border-collapse text-left min-w-200">
                <thead>
                  <tr class="border-b theme-border bg-slate-50/70 dark:bg-slate-900/60 text-[10px] sm:text-[11px] font-bold tracking-wider theme-text-muted uppercase">
                    <!-- Sticky No -->
                    <th class="p-3 sm:p-4 w-12 text-center border-r theme-border whitespace-nowrap sticky left-0 z-20 bg-slate-50 dark:bg-slate-900">
                      No
                    </th>
                    <!-- Sticky Subject Name -->
                    <th class="p-3 sm:p-4 min-w-50 sm:min-w-60 border-r theme-border whitespace-nowrap sticky left-12 z-20 bg-slate-50 dark:bg-slate-900">
                      Nama Mata Pelajaran
                    </th>
                    <th class="p-3 sm:p-4 w-28 sm:w-36 border-r theme-border whitespace-nowrap">
                      Kode
                    </th>
                    <th v-for="t in tingkatList" :key="t"
                      class="p-3 sm:p-4 text-center border-r theme-border min-w-22.5 sm:min-w-25 whitespace-nowrap">
                      Kelas {{ t }} (JP)
                    </th>
                    <th v-if="isAdmin" class="p-3 sm:p-4 w-20 text-center whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y theme-border">
                  <tr v-for="(row, idx) in matrixRows" :key="row.rowId" :class="[
                    editingRowId === row.rowId
                      ? 'bg-emerald-500/10 dark:bg-emerald-950/30'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40',
                    'transition-colors',
                  ]">
                    <!-- Sticky Index -->
                    <td
                      :class="[
                        'p-3 sm:p-4 text-center text-xs font-medium theme-text-muted border-r theme-border sticky left-0 z-10 transition-colors',
                        editingRowId === row.rowId ? 'bg-emerald-50 dark:bg-emerald-950/50' : 'theme-bg-surface',
                      ]"
                    >
                      {{ idx + 1 }}
                    </td>

                    <!-- Sticky Subject Name -->
                    <td
                      :class="[
                        'p-2 sm:p-3 border-r theme-border sticky left-12 z-10 transition-colors',
                        editingRowId === row.rowId ? 'bg-emerald-50 dark:bg-emerald-950/50' : 'theme-bg-surface',
                      ]"
                    >
                      <input v-if="isAdmin && editingRowId === row.rowId" type="text" v-model="row.nama_mapel"
                        placeholder="Contoh: Matematika"
                        class="w-full px-2 sm:px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all font-semibold" />
                      <span v-else class="theme-text-heading text-xs sm:text-sm font-semibold px-2 sm:px-3 py-1.5 block truncate">
                        {{ row.nama_mapel || "(Belum diisi)" }}
                      </span>
                    </td>

                    <!-- Subject Code -->
                    <td class="p-2 sm:p-3 border-r theme-border">
                      <input v-if="isAdmin && editingRowId === row.rowId" type="text" v-model="row.kode_mapel"
                        placeholder="Contoh: MAT"
                        @input="row.kode_mapel = ($event.target as HTMLInputElement).value.toUpperCase()"
                        class="w-full px-2 sm:px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm font-mono outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                      <span v-else class="theme-text-muted text-xs sm:text-sm font-mono px-2 sm:px-3 py-1.5 block">
                        {{ row.kode_mapel || "-" }}
                      </span>
                    </td>

                    <!-- Hourly allocations per Grade Level -->
                    <td v-for="t in tingkatList" :key="t" class="p-2 sm:p-3 text-center border-r theme-border">
                      <div class="flex flex-col items-center gap-1">
                        <input v-if="isAdmin && editingRowId === row.rowId" type="number" min="0"
                          :value="getCellHours(row, t)" @input="onHoursInput(row, t, ($event.target as HTMLInputElement).value)" placeholder="0"
                          class="w-14 sm:w-16 mx-auto px-1 sm:px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm text-center font-bold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                        <span v-else class="theme-text-heading text-xs sm:text-sm font-bold block text-center font-mono">
                          {{ getCellHours(row, t) || "-" }}
                        </span>
                        <!-- Ref JP from EMIS GTK -->
                        <span v-if="getEmisRefHours(row.nama_mapel, t) !== null"
                          class="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium block whitespace-nowrap font-mono">
                          Ref: {{ getEmisRefHours(row.nama_mapel, t) }} JP
                        </span>
                      </div>
                    </td>

                    <!-- Actions -->
                    <td v-if="isAdmin" class="p-2 sm:p-3 text-center">
                      <div class="flex items-center justify-center gap-1">
                        <BaseButton v-if="editingRowId === row.rowId" icon-only size="sm" variant="ghost" title="Selesai Edit" @click="finishEditingRow(row)">
                          <template #icon><Check class="w-4 h-4 text-emerald-500" /></template>
                        </BaseButton>
                        <BaseButton v-else icon-only size="sm" variant="ghost" title="Edit Baris" @click="startEditingRow(row)">
                          <template #icon><Pencil class="w-4 h-4 text-amber-500" /></template>
                        </BaseButton>
                        <BaseButton icon-only size="sm" variant="ghost" title="Hapus Baris" @click="deleteSubjectRow(row, idx)">
                          <template #icon><Trash2 class="w-4 h-4 text-rose-500" /></template>
                        </BaseButton>
                      </div>
                    </td>
                  </tr>

                  <!-- Total JP per Kelas Row -->
                  <tr v-if="matrixRows.length > 0" class="bg-slate-50/70 dark:bg-slate-900/40 border-t theme-border font-semibold">
                    <td colspan="3"
                      class="p-3 sm:p-4 text-right text-xs sm:text-sm font-semibold theme-text-muted border-r theme-border">
                      Total JP / Kelas (1 Minggu)
                    </td>
                    <td v-for="t in tingkatList" :key="t"
                      class="p-3 sm:p-4 text-center text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 border-r theme-border font-mono">
                      {{ getTotalHours(t) }}
                    </td>
                    <td v-if="isAdmin" class="p-3 sm:p-4"></td>
                  </tr>

                  <tr v-if="matrixRows.length === 0">
                    <td :colspan="4 + tingkatList.length + (isAdmin ? 1 : 0)"
                      class="p-8 sm:p-12 text-center theme-text-muted italic text-xs sm:text-sm">
                      Belum ada data mata pelajaran. Klik tombol "Tambah Mapel" di atas untuk memulai.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <template v-else-if="activeTab === 'mapping'">
          <!-- Dashboard Statistics -->
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
            <!-- Total JP Card -->
            <div
              class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3 sm:gap-4">
              <div class="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-500/20">
                <Clock class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p class="text-[10px] sm:text-xs font-semibold theme-text-muted uppercase tracking-wider">
                  Total JP Terjadwal
                </p>
                <h3 class="text-xl sm:text-2xl font-bold theme-text-heading mt-0.5">
                  {{ totalSelectedJP }}
                  <span class="text-xs sm:text-sm font-normal theme-text-muted">JP</span>
                </h3>
              </div>
            </div>

            <!-- Occupancy Card -->
            <div
              class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-center">
              <div class="flex justify-between items-center mb-2">
                <p class="text-[10px] sm:text-xs font-semibold theme-text-muted uppercase tracking-wider">
                  Keterisian Slot Mingguan
                </p>
                <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">{{ occupancyPercentage }}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 sm:h-2">
                <div class="bg-emerald-500 h-1.5 sm:h-2 rounded-full transition-all duration-300"
                  :style="{ width: `${occupancyPercentage}%` }"></div>
              </div>
              <p class="text-[9px] sm:text-[10px] theme-text-muted mt-1.5">
                {{ totalSelectedJP }} dari 48 total slot JP dalam seminggu
              </p>
            </div>

            <!-- Average / Action Card -->
            <div
              class="theme-bg-surface border theme-border rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:col-span-2 md:col-span-1">
              <div>
                <p class="text-[10px] sm:text-xs font-semibold theme-text-muted uppercase tracking-wider">
                  Rata-rata JP Harian
                </p>
                <h3 class="text-xl sm:text-2xl font-bold theme-text-heading mt-0.5">
                  {{ averageJPHarian }}
                  <span class="text-xs sm:text-sm font-normal theme-text-muted">JP / hari</span>
                </h3>
              </div>
              <BaseButton
                size="sm"
                variant="secondary"
                text="Reset Grid"
                title="Reset semua slot JP yang dipilih"
                :disabled="totalSelectedJP === 0"
                @click="resetSimulator"
              >
                <template #icon><RefreshCw class="w-3.5 h-3.5" /></template>
              </BaseButton>
            </div>
          </div>

          <!-- Interactive Grid Table -->
          <div class="theme-bg-surface border theme-border rounded-2xl overflow-hidden shadow-xs select-none mb-6">
            <div class="overflow-x-auto">
              <table class="w-full border-collapse text-left min-w-175">
                <thead>
                  <tr
                    class="border-b theme-border bg-slate-50/70 dark:bg-slate-900/60 text-[10px] sm:text-[11px] font-bold tracking-wider theme-text-muted uppercase">
                    <th class="p-3 sm:p-4 w-24 sm:w-28 text-center border-r theme-border">
                      Jam Ke
                    </th>
                    <th v-for="day in days" :key="day"
                      class="p-3 sm:p-4 text-center border-r theme-border min-w-25 sm:min-w-30">
                      {{ day }}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y theme-border">
                  <tr v-for="hour in maxHours" :key="hour" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                    <!-- Hour Label -->
                    <td
                      class="p-3 sm:p-4 text-center text-xs sm:text-sm font-bold theme-text-muted bg-slate-50/70 dark:bg-slate-900/40 border-r theme-border">
                      Jam ke-{{ hour }}
                    </td>

                    <!-- Cells for days -->
                    <td v-for="day in days" :key="day"
                      class="p-1.5 sm:p-2 text-center border-r theme-border transition-all relative">
                      <div @mousedown="startDrag(day, hour)" @mouseenter="enterDrag(day, hour)" :class="[
                        isSlotSelected(day, hour)
                          ? 'bg-linear-to-br from-emerald-600 to-teal-500 text-white shadow-sm border-emerald-400/30 scale-[1.02]'
                          : 'bg-slate-100/80 dark:bg-slate-900/50 theme-text-muted border theme-border hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400',
                        'w-full min-h-11 sm:min-h-13 rounded-lg border flex flex-col items-center justify-center cursor-pointer transition-all duration-200 select-none',
                      ]">
                        <template v-if="isSlotSelected(day, hour)">
                          <Clock class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-100 mb-0.5" />
                          <span class="text-[10px] sm:text-xs font-bold tracking-wide">1 JP</span>
                        </template>
                        <template v-else>
                          <span
                            class="text-[10px] sm:text-xs font-medium opacity-0 hover:opacity-100 transition-opacity duration-200">+
                            JP</span>
                        </template>
                      </div>
                    </td>
                  </tr>

                  <!-- Total JP Harian Row -->
                  <tr class="bg-slate-50/70 dark:bg-slate-900/40 border-t theme-border font-semibold">
                    <td
                      class="p-3 sm:p-4 text-center text-[10px] sm:text-xs font-bold theme-text-muted border-r theme-border uppercase">
                      Total Harian
                    </td>
                    <td v-for="day in days" :key="day"
                      class="p-3 sm:p-4 text-center text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 border-r theme-border font-mono">
                      {{ getDailyTotal(day) }} JP
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Instructions Card -->
          <div
            class="bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 sm:p-4 flex gap-2.5 sm:gap-3 theme-text-secondary text-[11px] sm:text-xs">
            <Sparkles class="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div class="space-y-1">
              <p class="font-semibold text-emerald-800 dark:text-emerald-300">Tips Simulasi</p>
              <p class="theme-text-muted">
                Anda dapat mengklik satu kotak untuk mengaktifkan/menonaktifkan Jam Pelajaran. Anda juga dapat menekan klik kiri mouse dan menggeser (drag) kursor ke kotak lain untuk memilih atau menghapus pilihan beberapa slot JP secara cepat.
              </p>
            </div>
          </div>
        </template>

        <template v-else-if="activeTab === 'emis_mapel'">
          <p v-if="isLoading" class="text-center theme-text-muted text-base font-semibold py-12">
            Memuat data Mapel EMIS-GTK...
          </p>

          <div v-else-if="kelasData.length === 0"
            class="text-center py-12 sm:py-16 px-4 theme-bg-surface rounded-2xl border theme-border shadow-xs">
            <Database class="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 theme-text-muted opacity-40" stroke-width="1.5" />
            <h3 class="theme-text-heading text-base sm:text-lg font-semibold">
              Tidak ada data rombongan belajar (kelas) ditemukan
            </h3>
            <p class="theme-text-muted text-xs sm:text-sm mt-1">
              Silakan tambahkan rombel kelas terlebih dahulu sebelum mengatur referensi EMIS-GTK.
            </p>
          </div>

          <template v-else>
            <!-- Info Banner -->
            <div class="bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-3.5 sm:p-4 flex gap-2.5 sm:gap-3 text-[11px] sm:text-xs mb-4">
              <ClipboardList class="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div class="space-y-0.5">
                <p class="font-semibold text-indigo-800 dark:text-indigo-300">Tentang Referensi EMIS-GTK</p>
                <p class="theme-text-muted">Data JP di sini digunakan sebagai acuan (Ref) saat mengisi kurikulum. Nilai referensi ditampilkan di bawah setiap kolom JP pada tab Alokasi Kurikulum.</p>
              </div>
            </div>

            <!-- Matrix Table for EMIS GTK -->
            <div class="theme-bg-surface border theme-border rounded-2xl overflow-hidden shadow-xs">
              <div class="overflow-x-auto">
                <table class="w-full border-collapse text-left min-w-200">
                  <thead>
                    <tr class="border-b theme-border bg-slate-50/70 dark:bg-slate-900/60 text-[10px] sm:text-[11px] font-bold tracking-wider theme-text-muted uppercase">
                      <!-- Sticky No -->
                      <th class="p-3 sm:p-4 w-12 text-center border-r theme-border whitespace-nowrap sticky left-0 z-20 bg-slate-50 dark:bg-slate-900">
                        No
                      </th>
                      <!-- Sticky Subject Name -->
                      <th class="p-3 sm:p-4 min-w-50 sm:min-w-60 border-r theme-border whitespace-nowrap sticky left-12 z-20 bg-slate-50 dark:bg-slate-900">
                        Nama Mata Pelajaran EMIS
                      </th>
                      <th class="p-3 sm:p-4 w-28 sm:w-36 border-r theme-border whitespace-nowrap">
                        Kode
                      </th>
                      <th v-for="t in tingkatList" :key="t"
                        class="p-3 sm:p-4 text-center border-r theme-border min-w-22.5 sm:min-w-25 whitespace-nowrap">
                        Kelas {{ t }} (JP Ref)
                      </th>
                      <th v-if="isAdmin" class="p-3 sm:p-4 w-20 text-center whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y theme-border">
                    <tr v-for="(row, idx) in emisMatrixRows" :key="row.rowId" :class="[
                      editingEmisRowId === row.rowId
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40',
                      'transition-colors',
                    ]">
                      <!-- Sticky Index -->
                      <td
                        :class="[
                          'p-3 sm:p-4 text-center text-xs font-medium theme-text-muted border-r theme-border sticky left-0 z-10 transition-colors',
                          editingEmisRowId === row.rowId ? 'bg-emerald-50 dark:bg-emerald-950/50' : 'theme-bg-surface',
                        ]"
                      >
                        {{ idx + 1 }}
                      </td>

                      <!-- Sticky Subject Name -->
                      <td
                        :class="[
                          'p-2 sm:p-3 border-r theme-border sticky left-12 z-10 transition-colors',
                          editingEmisRowId === row.rowId ? 'bg-emerald-50 dark:bg-emerald-950/50' : 'theme-bg-surface',
                        ]"
                      >
                        <input v-if="isAdmin && editingEmisRowId === row.rowId" type="text" v-model="row.nama_mapel"
                          placeholder="Contoh: Matematika"
                          class="w-full px-2 sm:px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all font-semibold" />
                        <span v-else class="theme-text-heading text-xs sm:text-sm font-semibold px-2 sm:px-3 py-1.5 block truncate">
                          {{ row.nama_mapel || "(Belum diisi)" }}
                        </span>
                      </td>

                      <!-- Subject Code -->
                      <td class="p-2 sm:p-3 border-r theme-border">
                        <input v-if="isAdmin && editingEmisRowId === row.rowId" type="text" v-model="row.kode_mapel"
                          placeholder="Contoh: MAT"
                          @input="row.kode_mapel = ($event.target as HTMLInputElement).value.toUpperCase()"
                          class="w-full px-2 sm:px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm font-mono outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                        <span v-else class="theme-text-muted text-xs sm:text-sm font-mono px-2 sm:px-3 py-1.5 block">
                          {{ row.kode_mapel || "-" }}
                        </span>
                      </td>

                      <!-- Hourly allocations per Grade Level -->
                      <td v-for="t in tingkatList" :key="t" class="p-2 sm:p-3 text-center border-r theme-border">
                        <input v-if="isAdmin && editingEmisRowId === row.rowId" type="number" min="0"
                          :value="getEmisCellHours(row, t)"
                          @input="onEmisHoursInput(row, t, ($event.target as HTMLInputElement).value)"
                          placeholder="0"
                          class="w-14 sm:w-16 mx-auto px-1 sm:px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 theme-bg-input theme-text-heading text-xs sm:text-sm text-center font-bold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                        <span v-else class="theme-text-heading text-xs sm:text-sm font-bold block text-center font-mono">
                          {{ getEmisCellHours(row, t) || "-" }}
                        </span>
                      </td>

                      <!-- Actions -->
                      <td v-if="isAdmin" class="p-2 sm:p-3 text-center">
                        <div class="flex items-center justify-center gap-1">
                          <BaseButton v-if="editingEmisRowId === row.rowId" icon-only size="sm" variant="ghost" title="Selesai Edit" @click="finishEditingEmisRow(row)">
                            <template #icon><Check class="w-4 h-4 text-emerald-500" /></template>
                          </BaseButton>
                          <BaseButton v-else icon-only size="sm" variant="ghost" title="Edit Baris" @click="startEditingEmisRow(row)">
                            <template #icon><Pencil class="w-4 h-4 text-amber-500" /></template>
                          </BaseButton>
                          <BaseButton icon-only size="sm" variant="ghost" title="Hapus Baris" @click="deleteEmisSubjectRow(row, idx)">
                            <template #icon><Trash2 class="w-4 h-4 text-rose-500" /></template>
                          </BaseButton>
                        </div>
                      </td>
                    </tr>

                    <!-- Total JP per Kelas Row -->
                    <tr v-if="emisMatrixRows.length > 0" class="bg-slate-50/70 dark:bg-slate-900/40 border-t theme-border font-semibold">
                      <td colspan="3"
                        class="p-3 sm:p-4 text-right text-xs sm:text-sm font-semibold theme-text-muted border-r theme-border">
                        Total JP / Kelas (1 Minggu)
                      </td>
                      <td v-for="t in tingkatList" :key="t"
                        class="p-3 sm:p-4 text-center text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 border-r theme-border font-mono">
                        {{ getEmisTotalHours(t) }}
                      </td>
                      <td v-if="isAdmin" class="p-3 sm:p-4"></td>
                    </tr>

                    <tr v-if="emisMatrixRows.length === 0">
                      <td :colspan="4 + tingkatList.length + (isAdmin ? 1 : 0)"
                        class="p-8 sm:p-12 text-center theme-text-muted italic text-xs sm:text-sm">
                        Belum ada data mata pelajaran EMIS-GTK. Klik tombol "Tambah Mapel EMIS" di atas untuk memulai.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>
        </template>
      </div>

      <!-- Floating Save Changes Bar for Kurikulum (Admin Only) -->
      <div v-if="isAdmin && hasChanges && activeTab === 'kurikulum'"
        class="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] sm:w-max max-w-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 shadow-2xl animate-fade-in">
        <div class="flex flex-col text-center sm:text-left">
          <span class="text-xs sm:text-sm font-bold theme-text-heading">Perubahan Kurikulum</span>
          <span class="text-[10px] sm:text-xs theme-text-muted">Ada perubahan yang belum disimpan ke database.</span>
        </div>
        <div class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center">
          <BaseButton size="sm" variant="secondary" text="Batal" :disabled="isSaving" @click="discardChanges">
            <template #icon><RotateCcw class="w-3.5 h-3.5" /></template>
          </BaseButton>
          <BaseButton size="sm" variant="primary" :text="isSaving ? 'Menyimpan...' : 'Simpan Perubahan'" :loading="isSaving" :disabled="isSaving" @click="saveChanges">
            <template #icon><Save class="w-3.5 h-3.5" /></template>
          </BaseButton>
        </div>
      </div>

      <!-- Floating Save Changes Bar for EMIS Mapel (Admin Only) -->
      <div v-if="isAdmin && hasEmisChanges && activeTab === 'emis_mapel'"
        class="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] sm:w-max max-w-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 shadow-2xl animate-fade-in">
        <div class="flex flex-col text-center sm:text-left">
          <span class="text-xs sm:text-sm font-bold theme-text-heading">Perubahan Mapel EMIS-GTK</span>
          <span class="text-[10px] sm:text-xs theme-text-muted">Ada perubahan referensi EMIS yang belum disimpan.</span>
        </div>
        <div class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center">
          <BaseButton size="sm" variant="secondary" text="Batal" :disabled="isSaving" @click="discardEmisChanges">
            <template #icon><RotateCcw class="w-3.5 h-3.5" /></template>
          </BaseButton>
          <BaseButton size="sm" variant="primary" :text="isSaving ? 'Menyimpan...' : 'Simpan Perubahan'" :loading="isSaving" :disabled="isSaving" @click="saveEmisChanges">
            <template #icon><Save class="w-3.5 h-3.5" /></template>
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Upload Excel Modal -->
    <UploadKurikulumModal
      :show="showUploadModal"
      :tingkatList="tingkatList"
      :existingRows="matrixRows"
      @close="showUploadModal = false"
      @apply="handleApplyExcel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount } from "vue";
import {
  BookOpen,
  Database,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Pencil,
  Check,
  CalendarRange,
  Clock,
  Sparkles,
  RefreshCw,
  FileSpreadsheet,
  ClipboardList,
} from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { postToApi, putToApi, deleteFromApi } from "~/utils/api";
import UploadKurikulumModal from "~/components/jadwal/UploadKurikulumModal.vue";
import JadwalPeriodBar from "~/components/jadwal/JadwalPeriodBar.vue";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import BaseButton from "~/components/ui/BaseButton.vue";

// Global academic period state
const { activeTapel, activeSemester, setActivePeriod } = useAcademicYear();
const selectedTapel = ref(activeTapel.value);
const selectedSemester = ref<string>(activeSemester.value);
const lastLoadedTapel = ref(activeTapel.value);
const lastLoadedSemester = ref<string>(activeSemester.value);
const isRevertingPeriod = ref(false);

// Tab selection state
const activeTab = ref("kurikulum");
const tabItems = [
  { key: "kurikulum", label: "Alokasi Kurikulum", icon: BookOpen },
  { key: "mapping", label: "Mapping JP Mingguan", icon: CalendarRange },
  { key: "emis_mapel", label: "Mapel EMIS-GTK", icon: ClipboardList },
];

// Days and max hours for simulator
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const maxHours = 8;

// Simulator State
const selectedSlots = ref<Record<string, boolean>>({});
const isDragging = ref(false);
const dragMode = ref<string | null>(null);

const isSlotSelected = (day: string, hour: number) => {
  return !!selectedSlots.value[`${day}-${hour}`];
};

const startDrag = (day: string, hour: number) => {
  isDragging.value = true;
  const key = `${day}-${hour}`;
  const nextState = !selectedSlots.value[key];
  selectedSlots.value[key] = nextState;
  dragMode.value = nextState ? "select" : "deselect";
};

const enterDrag = (day: string, hour: number) => {
  if (!isDragging.value) return;
  const key = `${day}-${hour}`;
  selectedSlots.value[key] = dragMode.value === "select";
};

const stopDrag = () => {
  isDragging.value = false;
  dragMode.value = null;
};

onMounted(() => {
  window.addEventListener("mouseup", stopDrag);
});

onBeforeUnmount(() => {
  window.removeEventListener("mouseup", stopDrag);
});

// Statistics Calculations
const totalSelectedJP = computed(() => {
  return Object.values(selectedSlots.value).filter(Boolean).length;
});

const occupancyPercentage = computed(() => {
  const totalSlots = days.length * maxHours;
  return Math.round((totalSelectedJP.value / totalSlots) * 100) || 0;
});

const averageJPHarian = computed(() => {
  const avg = totalSelectedJP.value / days.length;
  return Number(avg.toFixed(1));
});

const getDailyTotal = (day: string) => {
  let count = 0;
  for (let hour = 1; hour <= maxHours; hour++) {
    if (selectedSlots.value[`${day}-${hour}`]) {
      count++;
    }
  }
  return count;
};

const resetSimulator = () => {
  selectedSlots.value = {};
};

const { Notify, Confirm } = useNotiflix();

// Core DB datasets
const {
  cardData: kurikulumData,
  isLoading: isKurikulumLoading,
  loadData: loadKurikulum,
  refreshData: refreshKurikulum,
} = useTableData();
const {
  cardData: kelasData,
  isLoading: isKelasLoading,
  loadData: loadKelas,
} = useTableData();
const {
  cardData: emisMapelData,
  isLoading: isEmisMapelLoading,
  loadData: loadEmisMapel,
  refreshData: refreshEmisMapel,
} = useTableData();

// Combined loading state
const isLoading = computed(
  () => isKurikulumLoading.value || isKelasLoading.value || isEmisMapelLoading.value,
);

// Get Admin role
const { isAdmin } = useCrud("kurikulum");

// Saving state
const isSaving = ref(false);

// Active editing row ID
const editingRowId = ref<string | null>(null);
const editingEmisRowId = ref<string | null>(null);

// Local state for interactive matrix
const matrixRows = ref<any[]>([]);
const initialMatrixRowsJson = ref("[]");

const emisMatrixRows = ref<any[]>([]);
const initialEmisMatrixRowsJson = ref("[]");

// Dynamically compute unique grade levels (tingkat)
const tingkatList = computed(() => {
  const levels = new Set<string>();
  if (kelasData.value) {
    kelasData.value.forEach((k: any) => {
      if (k.tingkat) levels.add(k.tingkat);
    });
  }
  if (kurikulumData.value) {
    kurikulumData.value.forEach((m: any) => {
      if (m.tingkat) levels.add(m.tingkat);
    });
  }
  if (emisMapelData.value) {
    emisMapelData.value.forEach((m: any) => {
      if (m.tingkat) levels.add(m.tingkat);
    });
  }
  return Array.from(levels).sort((a, b) =>
    String(a).localeCompare(String(b), undefined, {
      numeric: true,
      sensitivity: "base",
    }),
  );
});

// Group flat kurikulum records into unique subject matrix rows
const loadMatrixData = () => {
  if (!kurikulumData.value || kurikulumData.value.length === 0) {
    matrixRows.value = [];
    initialMatrixRowsJson.value = JSON.stringify([]);
    return;
  }

  const grouped: Record<string, any> = {};

  kurikulumData.value.forEach((item: any) => {
    const name = item.nama_mapel;
    if (!grouped[name]) {
      grouped[name] = {
        rowId: `db_${name}`,
        nama_mapel: name,
        kode_mapel: item.kode_mapel || "",
        hours: {},
      };

      tingkatList.value.forEach((t) => {
        grouped[name].hours[t] = {
          alokasi_jam: 0,
        };
      });
    }

    if (item.tingkat) {
      grouped[name].hours[item.tingkat] = {
        id: item.id,
        alokasi_jam: item.alokasi_jam || 0,
      };
    }

    if (item.kode_mapel && !grouped[name].kode_mapel) {
      grouped[name].kode_mapel = item.kode_mapel;
    }
  });

  const rows = Object.values(grouped);
  rows.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));

  matrixRows.value = rows;
  initialMatrixRowsJson.value = JSON.stringify(rows);
};

const hasChanges = computed(() => {
  return JSON.stringify(matrixRows.value) !== initialMatrixRowsJson.value;
});

watch(
  [kurikulumData, kelasData],
  ([newKurikulum, newKelas]) => {
    if (newKelas && newKelas.length > 0 && !hasChanges.value) {
      loadMatrixData();
    }
  },
  { deep: true, immediate: true },
);

const getCellHours = (row: any, t: string) => {
  if (!row.hours || !row.hours[t]) return "";
  const val = row.hours[t].alokasi_jam;
  return val === 0 ? "" : val;
};

const getTotalHours = (t: string) => {
  return matrixRows.value.reduce((sum, row) => {
    const hours = row.hours?.[t]?.alokasi_jam || 0;
    return sum + hours;
  }, 0);
};

// Group flat emis_mapel_gtk records into unique subject matrix rows
const loadEmisMatrixData = () => {
  if (!emisMapelData.value || emisMapelData.value.length === 0) {
    emisMatrixRows.value = [];
    initialEmisMatrixRowsJson.value = JSON.stringify([]);
    return;
  }

  const grouped: Record<string, any> = {};

  emisMapelData.value.forEach((item: any) => {
    const name = item.nama_mapel;
    if (!grouped[name]) {
      grouped[name] = {
        rowId: `db_${name}`,
        nama_mapel: name,
        kode_mapel: item.kode_mapel || "",
        hours: {},
      };

      tingkatList.value.forEach((t) => {
        grouped[name].hours[t] = {
          alokasi_jam: 0,
        };
      });
    }

    if (item.tingkat) {
      grouped[name].hours[item.tingkat] = {
        id: item.id,
        alokasi_jam: item.alokasi_jam || 0,
      };
    }

    if (item.kode_mapel && !grouped[name].kode_mapel) {
      grouped[name].kode_mapel = item.kode_mapel;
    }
  });

  const rows = Object.values(grouped);
  rows.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));

  emisMatrixRows.value = rows;
  initialEmisMatrixRowsJson.value = JSON.stringify(rows);
};

const hasEmisChanges = computed(() => {
  return JSON.stringify(emisMatrixRows.value) !== initialEmisMatrixRowsJson.value;
});

watch(
  [emisMapelData, kelasData],
  ([newEmisMapel, newKelas]) => {
    if (newKelas && newKelas.length > 0 && !hasEmisChanges.value) {
      loadEmisMatrixData();
    }
  },
  { deep: true, immediate: true },
);

const getEmisCellHours = (row: any, t: string) => {
  if (!row.hours || !row.hours[t]) return "";
  const val = row.hours[t].alokasi_jam;
  return val === 0 ? "" : val;
};

const getEmisTotalHours = (t: string) => {
  return emisMatrixRows.value.reduce((sum, row) => {
    const hours = row.hours?.[t]?.alokasi_jam || 0;
    return sum + hours;
  }, 0);
};

const onEmisHoursInput = (row: any, t: string, val: string) => {
  if (!row.hours) row.hours = {};
  if (!row.hours[t]) {
    row.hours[t] = { alokasi_jam: 0 };
  }
  const parsed = parseInt(val, 10);
  row.hours[t].alokasi_jam = isNaN(parsed) || parsed < 0 ? 0 : parsed;
};

const getEmisRefHours = (subjectName: string, tingkat: string) => {
  if (!emisMatrixRows.value || !subjectName) return null;
  const match = emisMatrixRows.value.find(
    (row) => row.nama_mapel.trim().toLowerCase() === subjectName.trim().toLowerCase(),
  );
  if (!match || !match.hours || !match.hours[tingkat]) return null;
  const val = match.hours[tingkat].alokasi_jam;
  return val === 0 ? null : val;
};

const onHoursInput = (row: any, t: string, val: string) => {
  if (!row.hours) row.hours = {};
  if (!row.hours[t]) {
    row.hours[t] = { alokasi_jam: 0 };
  }
  const parsed = parseInt(val, 10);
  row.hours[t].alokasi_jam = isNaN(parsed) || parsed < 0 ? 0 : parsed;
};

const showUploadModal = ref(false);

const handleApplyExcel = (importedRows: any[]) => {
  importedRows.forEach((newRow) => {
    const idx = matrixRows.value.findIndex(
      (r) => r.nama_mapel.trim().toLowerCase() === newRow.nama_mapel.trim().toLowerCase(),
    );
    if (idx !== -1) {
      if (newRow.kode_mapel) {
        matrixRows.value[idx].kode_mapel = newRow.kode_mapel;
      }
      Object.entries(newRow.hours).forEach(([t, val]: [string, any]) => {
        if (!matrixRows.value[idx].hours[t]) {
          matrixRows.value[idx].hours[t] = { alokasi_jam: 0 };
        }
        matrixRows.value[idx].hours[t].alokasi_jam = val.alokasi_jam;
      });
    } else {
      matrixRows.value.push(newRow);
    }
  });

  matrixRows.value.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  Notify?.success?.("Data kurikulum dari Excel berhasil diimpor ke tabel!");
};

const startEditingEmisRow = (row: any) => {
  if (editingEmisRowId.value) {
    const activeRow = emisMatrixRows.value.find((r) => r.rowId === editingEmisRowId.value);
    if (activeRow) {
      const name = activeRow.nama_mapel.trim();
      if (!name) {
        Notify?.failure?.("Nama mata pelajaran pada baris yang sedang diedit tidak boleh kosong.");
        return;
      }
      const isDuplicate = emisMatrixRows.value.some(
        (r) =>
          r.rowId !== activeRow.rowId &&
          r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
      );
      if (isDuplicate) {
        Notify?.failure?.(`Mata pelajaran "${name}" pada baris yang sedang diedit sudah ada.`);
        return;
      }
    }
  }
  editingEmisRowId.value = row.rowId;
};

const finishEditingEmisRow = (row: any) => {
  const name = row.nama_mapel.trim();
  if (!name) {
    Notify?.failure?.("Nama mata pelajaran tidak boleh kosong.");
    return;
  }
  const isDuplicate = emisMatrixRows.value.some(
    (r) =>
      r.rowId !== row.rowId &&
      r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
  );
  if (isDuplicate) {
    Notify?.failure?.(`Mata pelajaran "${name}" sudah terdaftar.`);
    return;
  }
  editingEmisRowId.value = null;
};

const addEmisSubjectRow = () => {
  if (editingEmisRowId.value) {
    const activeRow = emisMatrixRows.value.find((r) => r.rowId === editingEmisRowId.value);
    if (activeRow) {
      const name = activeRow.nama_mapel.trim();
      if (!name) {
        Notify?.failure?.("Nama mata pelajaran pada baris yang sedang diedit tidak boleh kosong.");
        return;
      }
      const isDuplicate = emisMatrixRows.value.some(
        (r) =>
          r.rowId !== activeRow.rowId &&
          r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
      );
      if (isDuplicate) {
        Notify?.failure?.(`Mata pelajaran "${name}" pada baris yang sedang diedit sudah ada.`);
        return;
      }
    }
  }

  const tempId = `temp_${Date.now()}_${Math.random()}`;
  const newRow: any = {
    rowId: tempId,
    nama_mapel: "",
    kode_mapel: "",
    hours: {},
  };

  tingkatList.value.forEach((t) => {
    newRow.hours[t] = {
      alokasi_jam: 0,
    };
  });

  emisMatrixRows.value.push(newRow);
  editingEmisRowId.value = tempId;
};

const deleteEmisSubjectRow = (row: any, index: number) => {
  const hasDbRecords =
    row.hours && Object.values(row.hours).some((h: any) => h && h.id !== undefined);

  if (hasDbRecords) {
    Confirm?.show(
      "Hapus Mata Pelajaran EMIS-GTK",
      `Apakah Anda yakin ingin menghapus "${row.nama_mapel || "mapel ini"}" dari seluruh tingkat referensi EMIS?`,
      "Ya, Hapus",
      "Batal",
      () => {
        emisMatrixRows.value.splice(index, 1);
      },
      () => { },
    );
  } else {
    emisMatrixRows.value.splice(index, 1);
  }
};

const discardEmisChanges = () => {
  loadEmisMatrixData();
  editingEmisRowId.value = null;
  Notify?.info?.("Perubahan referensi EMIS dibatalkan.");
};

const validateEmisMatrix = () => {
  const names = new Set<string>();
  for (let i = 0; i < emisMatrixRows.value.length; i++) {
    const row = emisMatrixRows.value[i];
    const name = row.nama_mapel.trim();
    if (!name) {
      Notify?.failure?.(
        `Baris ke-${i + 1}: Nama mata pelajaran tidak boleh kosong.`,
      );
      return false;
    }
    if (names.has(name.toLowerCase())) {
      Notify?.failure?.(`Mata pelajaran "${row.nama_mapel}" terduplikasi.`);
      return false;
    }
    names.add(name.toLowerCase());
  }
  return true;
};

const saveEmisChanges = async () => {
  if (!validateEmisMatrix()) return;

  isSaving.value = true;

  const toDelete: any[] = [];
  const toUpdate: any[] = [];
  const toCreate: any[] = [];

  const dbRecords = emisMapelData.value || [];

  dbRecords.forEach((rec: any) => {
    const stillExists = emisMatrixRows.value.some(
      (row) =>
        row.hours &&
        Object.values(row.hours).some(
          (h: any) => h && h.id === rec.id && h.alokasi_jam > 0,
        ),
    );

    if (!stillExists) {
      toDelete.push(rec.id);
    }
  });

  emisMatrixRows.value.forEach((row) => {
    if (row.hours) {
      Object.entries(row.hours).forEach(([t, cell]: [string, any]) => {
        if (cell && cell.alokasi_jam > 0) {
          if (cell.id !== undefined) {
            const original = dbRecords.find((r: any) => r.id === cell.id);
            if (original) {
              const hasChanged =
                original.nama_mapel !== row.nama_mapel.trim() ||
                original.kode_mapel !== row.kode_mapel.trim().toUpperCase() ||
                original.alokasi_jam !== cell.alokasi_jam;

              if (hasChanged) {
                toUpdate.push({
                  id: cell.id,
                  data: {
                    tahun_pelajaran: selectedTapel.value,
                    semester: selectedSemester.value,
                    nama_mapel: row.nama_mapel.trim(),
                    kode_mapel: row.kode_mapel.trim().toUpperCase(),
                    alokasi_jam: cell.alokasi_jam,
                    tingkat: t,
                  },
                });
              }
            }
          } else {
            toCreate.push({
              tahun_pelajaran: selectedTapel.value,
              semester: selectedSemester.value,
              nama_mapel: row.nama_mapel.trim(),
              kode_mapel: row.kode_mapel.trim().toUpperCase(),
              alokasi_jam: cell.alokasi_jam,
              tingkat: t,
            });
          }
        }
      });
    }
  });

  try {
    const deletePromises = toDelete.map((id) => deleteFromApi("emis_mapel_gtk", id));
    const updatePromises = toUpdate.map((item) =>
      putToApi("emis_mapel_gtk", item.id, item.data),
    );
    const createPromises = toCreate.map((data) => postToApi("emis_mapel_gtk", data));

    await Promise.all([
      ...deletePromises,
      ...updatePromises,
      ...createPromises,
    ]);

    Notify?.success?.("Semua perubahan referensi EMIS-GTK berhasil disimpan!");
    await refreshEmisMapel("emis_mapel_gtk");
    loadEmisMatrixData();
    editingEmisRowId.value = null;
  } catch (err) {
    console.error("Gagal menyimpan perubahan EMIS-GTK:", err);
    Notify?.failure?.("Gagal menyimpan beberapa perubahan. Silakan coba kembali.");
  } finally {
    isSaving.value = false;
  }
};

const syncFromEmisGtk = () => {
  if (emisMatrixRows.value.length === 0) {
    Notify?.warning?.("Tidak ada data referensi Mapel EMIS-GTK untuk disinkronkan.");
    return;
  }

  Confirm?.show(
    "Sinkronkan Mapel EMIS-GTK",
    "Apakah Anda yakin ingin menyinkronkan data kurikulum dengan referensi EMIS-GTK? Ini akan memperbarui nilai JP dan kode mapel pada kurikulum saat ini berdasarkan data EMIS-GTK, serta menambahkan mapel baru yang belum terdaftar.",
    "Ya, Sinkronkan",
    "Batal",
    () => {
      let updatedCount = 0;
      let addedCount = 0;

      const currentRows = [...matrixRows.value];

      emisMatrixRows.value.forEach((emisRow) => {
        const matchingRowIdx = currentRows.findIndex(
          (row) => row.nama_mapel.trim().toLowerCase() === emisRow.nama_mapel.trim().toLowerCase(),
        );

        if (matchingRowIdx !== -1) {
          const row = currentRows[matchingRowIdx];
          let rowChanged = false;

          if (emisRow.kode_mapel && row.kode_mapel !== emisRow.kode_mapel) {
            row.kode_mapel = emisRow.kode_mapel;
            rowChanged = true;
          }

          Object.entries(emisRow.hours).forEach(([tingkat, cell]: [string, any]) => {
            if (!row.hours[tingkat]) {
              row.hours[tingkat] = { alokasi_jam: 0 };
            }
            if (row.hours[tingkat].alokasi_jam !== cell.alokasi_jam) {
              row.hours[tingkat].alokasi_jam = cell.alokasi_jam;
              rowChanged = true;
            }
          });

          if (rowChanged) {
            updatedCount++;
          }
        } else {
          const tempId = `temp_sync_${Date.now()}_${Math.random()}`;
          const newRow: any = {
            rowId: tempId,
            nama_mapel: emisRow.nama_mapel,
            kode_mapel: emisRow.kode_mapel || "",
            hours: {},
          };

          tingkatList.value.forEach((t) => {
            newRow.hours[t] = {
              alokasi_jam: emisRow.hours[t]?.alokasi_jam || 0,
            };
          });

          currentRows.push(newRow);
          addedCount++;
        }
      });

      currentRows.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
      matrixRows.value = currentRows;

      Notify?.success?.(
        `Sinkronisasi selesai! ${updatedCount} mapel diperbarui, ${addedCount} mapel baru ditambahkan ke draft kurikulum. Klik tombol "Simpan" di bawah untuk menerapkan perubahan ke database.`,
      );
    },
    () => {},
  );
};

const startEditingRow = (row: any) => {
  if (editingRowId.value) {
    const activeRow = matrixRows.value.find((r) => r.rowId === editingRowId.value);
    if (activeRow) {
      const name = activeRow.nama_mapel.trim();
      if (!name) {
        Notify?.failure?.("Nama mata pelajaran pada baris yang sedang diedit tidak boleh kosong.");
        return;
      }
      const isDuplicate = matrixRows.value.some(
        (r) =>
          r.rowId !== activeRow.rowId &&
          r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
      );
      if (isDuplicate) {
        Notify?.failure?.(`Mata pelajaran "${name}" pada baris yang sedang diedit sudah ada.`);
        return;
      }
    }
  }
  editingRowId.value = row.rowId;
};

const finishEditingRow = (row: any) => {
  const name = row.nama_mapel.trim();
  if (!name) {
    Notify?.failure?.("Nama mata pelajaran tidak boleh kosong.");
    return;
  }
  const isDuplicate = matrixRows.value.some(
    (r) =>
      r.rowId !== row.rowId &&
      r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
  );
  if (isDuplicate) {
    Notify?.failure?.(`Mata pelajaran "${name}" sudah terdaftar.`);
    return;
  }
  editingRowId.value = null;
};

const addSubjectRow = () => {
  if (editingRowId.value) {
    const activeRow = matrixRows.value.find((r) => r.rowId === editingRowId.value);
    if (activeRow) {
      const name = activeRow.nama_mapel.trim();
      if (!name) {
        Notify?.failure?.("Nama mata pelajaran pada baris yang sedang diedit tidak boleh kosong.");
        return;
      }
      const isDuplicate = matrixRows.value.some(
        (r) =>
          r.rowId !== activeRow.rowId &&
          r.nama_mapel.trim().toLowerCase() === name.toLowerCase(),
      );
      if (isDuplicate) {
        Notify?.failure?.(`Mata pelajaran "${name}" pada baris yang sedang diedit sudah ada.`);
        return;
      }
    }
  }

  const tempId = `temp_${Date.now()}_${Math.random()}`;
  const newRow: any = {
    rowId: tempId,
    nama_mapel: "",
    kode_mapel: "",
    hours: {},
  };

  tingkatList.value.forEach((t) => {
    newRow.hours[t] = {
      alokasi_jam: 0,
    };
  });

  matrixRows.value.push(newRow);
  editingRowId.value = tempId;
};

const deleteSubjectRow = (row: any, index: number) => {
  const hasDbRecords =
    row.hours && Object.values(row.hours).some((h: any) => h && h.id !== undefined);

  if (hasDbRecords) {
    Confirm?.show(
      "Hapus Mata Pelajaran",
      `Apakah Anda yakin ingin menghapus "${row.nama_mapel || "mapel ini"}" dari seluruh tingkat? Ini juga akan menghapus data guru pengajar (alokasi jam) dan jadwal pelajaran terkait.`,
      "Ya, Hapus",
      "Batal",
      () => {
        matrixRows.value.splice(index, 1);
      },
      () => { },
    );
  } else {
    matrixRows.value.splice(index, 1);
  }
};

const discardChanges = () => {
  loadMatrixData();
  editingRowId.value = null;
  Notify?.info?.("Perubahan kurikulum dibatalkan.");
};

const validateMatrix = () => {
  const names = new Set<string>();
  for (let i = 0; i < matrixRows.value.length; i++) {
    const row = matrixRows.value[i];
    const name = row.nama_mapel.trim();
    if (!name) {
      Notify?.failure?.(
        `Baris ke-${i + 1}: Nama mata pelajaran tidak boleh kosong.`,
      );
      return false;
    }
    if (names.has(name.toLowerCase())) {
      Notify?.failure?.(`Mata pelajaran "${row.nama_mapel}" terduplikasi.`);
      return false;
    }
    names.add(name.toLowerCase());
  }
  return true;
};

const saveChanges = async () => {
  if (!validateMatrix()) return;

  isSaving.value = true;

  const toDelete: any[] = [];
  const toUpdate: any[] = [];
  const toCreate: any[] = [];

  const dbRecords = kurikulumData.value || [];

  dbRecords.forEach((rec: any) => {
    const stillExists = matrixRows.value.some(
      (row) =>
        row.hours &&
        Object.values(row.hours).some(
          (h: any) => h && h.id === rec.id && h.alokasi_jam > 0,
        ),
    );

    if (!stillExists) {
      toDelete.push(rec.id);
    }
  });

  matrixRows.value.forEach((row) => {
    if (row.hours) {
      Object.entries(row.hours).forEach(([t, cell]: [string, any]) => {
        if (cell && cell.alokasi_jam > 0) {
          if (cell.id !== undefined) {
            const original = dbRecords.find((r: any) => r.id === cell.id);
            if (original) {
              const hasChanged =
                original.nama_mapel !== row.nama_mapel.trim() ||
                original.kode_mapel !== row.kode_mapel.trim().toUpperCase() ||
                original.alokasi_jam !== cell.alokasi_jam;

              if (hasChanged) {
                toUpdate.push({
                  id: cell.id,
                  data: {
                    tahun_pelajaran: selectedTapel.value,
                    semester: selectedSemester.value,
                    nama_mapel: row.nama_mapel.trim(),
                    kode_mapel: row.kode_mapel.trim().toUpperCase(),
                    alokasi_jam: cell.alokasi_jam,
                    tingkat: t,
                  },
                });
              }
            }
          } else {
            toCreate.push({
              tahun_pelajaran: selectedTapel.value,
              semester: selectedSemester.value,
              nama_mapel: row.nama_mapel.trim(),
              kode_mapel: row.kode_mapel.trim().toUpperCase(),
              alokasi_jam: cell.alokasi_jam,
              tingkat: t,
            });
          }
        }
      });
    }
  });

  try {
    const deletePromises = toDelete.map((id) => deleteFromApi("kurikulum", id));
    const updatePromises = toUpdate.map((item) =>
      putToApi("kurikulum", item.id, item.data),
    );
    const createPromises = toCreate.map((data) => postToApi("kurikulum", data));

    await Promise.all([
      ...deletePromises,
      ...updatePromises,
      ...createPromises,
    ]);

    Notify?.success?.("Semua perubahan kurikulum berhasil disimpan!");
    await refreshKurikulum("kurikulum", {
      tahun_pelajaran: selectedTapel.value,
      semester: selectedSemester.value,
    });
    loadMatrixData();
    editingRowId.value = null;
  } catch (err) {
    console.error("Gagal menyimpan perubahan kurikulum:", err);
    Notify?.failure?.("Gagal menyimpan beberapa perubahan. Silakan coba kembali.");
  } finally {
    isSaving.value = false;
  }
};

const reloadKurikulumPeriod = async (force: boolean = false) => {
  await loadKurikulum("kurikulum", force, {
    tahun_pelajaran: selectedTapel.value,
    semester: selectedSemester.value,
  });
  lastLoadedTapel.value = selectedTapel.value;
  lastLoadedSemester.value = selectedSemester.value;
  loadMatrixData();
  editingRowId.value = null;
};

watch([activeTapel, activeSemester], ([newTapel, newSem]) => {
  if (selectedTapel.value !== newTapel) selectedTapel.value = newTapel;
  if (selectedSemester.value !== newSem) selectedSemester.value = newSem;
});

watch([selectedTapel, selectedSemester], ([newTapel, newSem]) => {
  if (isRevertingPeriod.value) {
    isRevertingPeriod.value = false;
    return;
  }
  if (newTapel === lastLoadedTapel.value && newSem === lastLoadedSemester.value) {
    return;
  }
  if (hasChanges.value) {
    Confirm?.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan kurikulum yang belum disimpan. Jika Anda berpindah periode, perubahan tersebut akan dibatalkan. Lanjutkan?",
      "Ya, Pindah Periode",
      "Batal",
      () => {
        reloadKurikulumPeriod(false);
      },
      () => {
        isRevertingPeriod.value = true;
        selectedTapel.value = lastLoadedTapel.value;
        selectedSemester.value = lastLoadedSemester.value;
        setActivePeriod(lastLoadedTapel.value, lastLoadedSemester.value);
      },
    );
    return;
  }
  reloadKurikulumPeriod(false);
});

onMounted(() => {
  reloadKurikulumPeriod(false);
  loadKelas("data_kelas");
  loadEmisMapel("emis_mapel_gtk");
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, 1.5rem);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}
</style>
