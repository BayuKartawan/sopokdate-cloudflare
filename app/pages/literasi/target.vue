<template>
  <div class="min-h-screen theme-bg">
    <div
      class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg"
    >
      <!-- Section Header -->
      <PageHeader
        title="Target Literasi Siswa"
        :breadcrumbs="[
          { label: 'Literasi Siswa', to: '/literasi/data' },
          { label: 'Target Literasi' },
        ]"
      >
        <template #leading>
          <div
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/60 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <Calendar
              class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
            />
            <span>TP {{ tapel }} • Semester {{ semester }}</span>
          </div>
        </template>

        <template #actions>
          <span
            v-if="hasUnsavedChanges"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
          >
            <span
              class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"
            ></span>
            Belum Disimpan
          </span>
        </template>
      </PageHeader>

      <!-- Sub-Navigation Tabs (Data, Target, Rekap) -->
      <BaseTabs
        v-model="activeTab"
        :items="literasiNavTabs"
        variant="pills"
        size="sm"
        @change="handleNavTabChange"
      />

      <!-- FILTER KELAS & SEARCH SISWA -->
      <div
        v-if="!isLoadingKelas && kelasList.length > 0"
        class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 p-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
      >
        <div class="flex flex-col gap-1.5 min-w-50 sm:min-w-55">
          <label
            class="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >Pilih / Ganti Kelas</label
          >
          <SearchableSelect
            :model-value="selectedKelas?.id_kelas"
            @update:model-value="handleSelectKelasById"
            :options="
              kelasList.map((k) => ({
                label: `${k.nama_kelas} (${k.tingkat || ''})`,
                value: k.id_kelas,
              }))
            "
            placeholder="Pilih Kelas"
          />
        </div>

        <div class="flex items-end flex-1 sm:max-w-xs gap-1.5 min-w-45">
          <div class="flex flex-col gap-1.5 w-full">
            <label
              class="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >Cari Siswa</label
            >
            <div class="relative">
              <Search
                class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari nama / NISN..."
                class="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- LOADING KELAS -->
      <div
        v-if="isLoadingKelas"
        class="flex flex-col items-center justify-center py-16 rounded-2xl border theme-border theme-bg-surface"
      >
        <Loader2
          class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-3"
        />
        <p class="text-sm font-medium text-slate-500 dark:text-slate-400">
          Memuat data kelas...
        </p>
      </div>

      <!-- EMPTY KELAS -->
      <div
        v-else-if="kelasList.length === 0"
        class="rounded-2xl border theme-border theme-bg-surface p-10 text-center"
      >
        <GraduationCap class="w-14 h-14 mx-auto text-amber-500/80 mb-3" />
        <h3 class="font-bold text-lg text-slate-900 dark:text-white mb-1.5">
          Tidak Ada Kelas Ditemukan
        </h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Anda belum memiliki jadwal mengajar pada kelas manapun, atau data
          kelas belum diatur oleh Administrator.
        </p>
      </div>

      <!-- TARGET LITERASI SISWA PER KELAS (Langsung Halaman Utama) -->
      <div v-else-if="selectedKelas" class="space-y-6">
        <!-- Header Kelas Terpilih & Quick Actions -->
        <div
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface shadow-xs"
        >
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2
                class="text-base sm:text-lg font-bold leading-tight text-slate-900 dark:text-white"
              >
                Target {{ selectedKelas.nama_kelas }}
              </h2>
              <span
                class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              >
                {{ tapel }} - {{ semester }}
              </span>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Total: {{ students.length }} Siswa terdaftar
            </p>
          </div>

          <!-- Quick Actions -->
          <div class="flex items-center gap-2 text-xs">
            <BaseButton
              variant="outline"
              size="sm"
              text="Reset Semua ke Otomatis (+1 Level)"
              title="Kembalikan seluruh target siswa ke formula otomatis"
              @click="resetAllToAuto"
            >
              <template #icon
                ><RefreshCw class="w-3.5 h-3.5 text-slate-500"
              /></template>
            </BaseButton>
          </div>
        </div>

        <!-- Info Card Formula -->
        <div
          class="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-900 dark:text-sky-300 flex items-start gap-3 text-xs leading-relaxed"
        >
          <TrendingUp
            class="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5"
          />
          <div>
            <strong class="font-bold">Konsep Target Otomatis:</strong> Target
            literasi dihitung otomatis 1 tingkat di atas data literasi saat ini
            (misal: <em>Intervensi Pemula → Huruf</em>, <em>Cerita → Dasar</em>,
            <em>Dasar → Cakap</em>, <em>Cakap → Mahir</em>). Anda dapat
            mengaktifkan opsi <strong>Custom Target</strong> jika ingin
            menetapkan target khusus secara mandiri untuk siswa tertentu.
          </div>
        </div>

        <!-- Loading State for Students -->
        <div
          v-if="isLoadingStudents"
          class="flex flex-col items-center justify-center py-16 rounded-2xl border theme-border theme-bg-surface"
        >
          <Loader2
            class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-3"
          />
          <p class="text-sm font-medium text-slate-500 dark:text-slate-400">
            Memuat data target literasi siswa {{ selectedKelas.nama_kelas }}...
          </p>
        </div>

        <!-- Empty State Students -->
        <div
          v-else-if="filteredStudents.length === 0"
          class="rounded-2xl border theme-border theme-bg-surface p-10 text-center"
        >
          <Users
            class="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-3"
          />
          <h3 class="font-bold text-base text-slate-900 dark:text-white mb-1">
            Tidak Ada Siswa
          </h3>
          <p
            class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto"
          >
            {{
              searchQuery
                ? "Tidak ada siswa yang cocok dengan pencarian kata kunci tersebut."
                : "Belum ada siswa yang terdaftar di kelas ini."
            }}
          </p>
        </div>

        <!-- ===================== TARGET SISWA CONTENT ===================== -->
        <template v-else>
          <!-- DESKTOP TABLE (lg+) -->
          <div class="hidden lg:block">
            <BaseTable
              :columns="tableColumns"
              :items="filteredStudents"
              row-key="siswa_id"
              :hoverable="true"
            >
              <!-- No -->
              <template #cell-no="{ index }">
                <span
                  class="text-xs text-slate-500 dark:text-slate-400 font-medium"
                >
                  {{ index + 1 }}
                </span>
              </template>

              <!-- Nama Siswa -->
              <template #cell-nama="{ item: student }">
                <p
                  class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug"
                >
                  {{ student.nama }}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  NISN: {{ student.nisn || student.nis_lokal || "-" }}
                </p>
              </template>

              <!-- Level Saat Ini -->
              <template #cell-current_level="{ item: student }">
                <span
                  class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {{ student.current_level || "Belum dinilai" }}
                  <span
                    v-if="
                      student.current_level === 'Intervensi Khusus' &&
                      student.current_sub_level
                    "
                    class="text-rose-600 dark:text-rose-400 font-bold"
                  >
                    ({{ student.current_sub_level }})
                  </span>
                </span>
              </template>

              <!-- Target Level -->
              <template #cell-target_level="{ item: student }">
                <div class="inline-flex items-center justify-center gap-1.5">
                  <!-- SearchableSelect Intervensi -->
                  <div class="w-36 sm:w-40 text-left">
                    <SearchableSelect
                      :model-value="
                        student.target_level === 'Intervensi Khusus'
                          ? student.target_sub_level || 'Huruf'
                          : ''
                      "
                      :options="intervensiOptions"
                      option-value="value"
                      option-label="label"
                      placeholder="Intervensi"
                      search-placeholder="Cari sub-level..."
                      size="sm"
                      :trigger-class="
                        student.target_level === 'Intervensi Khusus'
                          ? 'bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-rose-500/25 font-bold cursor-pointer'
                          : 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 font-bold cursor-pointer'
                      "
                      @change="
                        (opt) => handleSelectTargetIntervensi(student, opt)
                      "
                    />
                  </div>

                  <!-- Tombol Regular: Dasar, Cakap, Mahir -->
                  <button
                    v-for="lv in regularLevels"
                    :key="lv.value"
                    type="button"
                    @click="setTargetLevel(student, lv.value)"
                    class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap cursor-pointer select-none active:scale-95"
                    :class="
                      student.target_level === lv.value
                        ? lv.activeClass
                        : lv.inactiveClass
                    "
                  >
                    {{ lv.label }}
                  </button>
                </div>
              </template>

              <!-- Mode (Otomatis/Custom toggle) -->
              <template #cell-mode="{ item: student }">
                <button
                  type="button"
                  @click="toggleCustom(student)"
                  class="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer select-none active:scale-95"
                  :class="
                    student.is_custom
                      ? 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/25 hover:bg-purple-500/20'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20'
                  "
                >
                  {{ student.is_custom ? "Custom" : "Otomatis" }}
                </button>
              </template>

              <!-- Actions (Info) -->
              <template #cell-actions="{ item: student }">
                <BaseButton
                  variant="subtle"
                  size="sm"
                  :icon-only="true"
                  title="Lihat info riwayat update target"
                  @click="showStudentInfo(student)"
                >
                  <template #icon
                    ><Info
                      class="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  /></template>
                </BaseButton>
              </template>
            </BaseTable>
          </div>

          <!-- MOBILE CARD GRID (<lg) -->
          <div
            class="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4"
          >
            <div
              v-for="student in filteredStudents"
              :key="student.siswa_id"
              class="rounded-2xl border p-4 sm:p-5 theme-bg-surface transition-all flex flex-col justify-between shadow-xs"
              :class="getTargetCardBorderClass(student.target_level)"
            >
              <div>
                <!-- Siswa Info -->
                <div class="mb-3.5">
                  <h4
                    class="font-bold text-sm text-slate-900 dark:text-white leading-snug line-clamp-1"
                  >
                    {{ student.nama }}
                  </h4>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    NISN: {{ student.nisn || student.nis_lokal || "-" }}
                  </p>
                </div>

                <!-- LEVEL SAAT INI (Current Level Badge) -->
                <div
                  class="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <span
                      class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
                    >
                      Level Saat Ini (Data)
                    </span>
                    <p
                      class="text-xs font-bold text-slate-900 dark:text-white mt-0.5"
                    >
                      {{ student.current_level || "Belum dinilai" }}
                      <span
                        v-if="
                          student.current_level === 'Intervensi Khusus' &&
                          student.current_sub_level
                        "
                        class="text-rose-600 dark:text-rose-400 font-semibold"
                      >
                        - {{ student.current_sub_level }}
                      </span>
                    </p>
                  </div>
                  <div
                    class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300"
                  >
                    <ArrowRight class="w-3.5 h-3.5" />
                  </div>
                </div>

                <!-- TARGET LEVEL HEADER & CUSTOM TOGGLE -->
                <div class="flex items-center justify-between mb-2">
                  <label
                    class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
                  >
                    Target Literasi
                  </label>
                  <div class="flex items-center gap-1.5">
                    <span
                      class="text-xs font-bold px-2 py-0.5 rounded-md"
                      :class="
                        student.is_custom
                          ? 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-500/20'
                          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                      "
                    >
                      {{ student.is_custom ? "Custom" : "Otomatis" }}
                    </span>
                    <button
                      type="button"
                      @click="toggleCustom(student)"
                      class="text-xs text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 underline font-medium cursor-pointer"
                    >
                      {{
                        student.is_custom ? "Ubah ke Otomatis" : "Kustomisasi"
                      }}
                    </button>
                  </div>
                </div>

                <!-- TARGET LEVEL SELECTOR (4 Levels) -->
                <div class="space-y-2">
                  <div class="grid grid-cols-2 gap-2">
                    <!-- SearchableSelect Intervensi Mobile -->
                    <SearchableSelect
                      :model-value="
                        student.target_level === 'Intervensi Khusus'
                          ? student.target_sub_level || 'Huruf'
                          : ''
                      "
                      :options="intervensiOptions"
                      option-value="value"
                      option-label="label"
                      placeholder="Intervensi"
                      search-placeholder="Cari sub-level..."
                      size="sm"
                      :trigger-class="
                        student.target_level === 'Intervensi Khusus'
                          ? 'bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-rose-500/25 font-bold cursor-pointer py-2'
                          : 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 font-bold cursor-pointer py-2'
                      "
                      @change="
                        (opt) => handleSelectTargetIntervensi(student, opt)
                      "
                    />

                    <button
                      type="button"
                      @click="setTargetLevel(student, 'Dasar')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.target_level === 'Dasar'
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs ring-2 ring-amber-500/25'
                          : 'bg-amber-500/5 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                      "
                    >
                      <BookOpen class="w-3.5 h-3.5 shrink-0" />
                      <span class="truncate">Dasar</span>
                    </button>

                    <button
                      type="button"
                      @click="setTargetLevel(student, 'Cakap')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.target_level === 'Cakap'
                          ? 'bg-sky-500 text-white border-sky-600 shadow-xs ring-2 ring-sky-500/25'
                          : 'bg-sky-500/5 hover:bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/40'
                      "
                    >
                      <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
                      <span class="truncate">Cakap</span>
                    </button>

                    <button
                      type="button"
                      @click="setTargetLevel(student, 'Mahir')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.target_level === 'Mahir'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs ring-2 ring-emerald-500/25'
                          : 'bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                      "
                    >
                      <Award class="w-3.5 h-3.5 shrink-0" />
                      <span class="truncate">Mahir</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Card Footer: Info Perubahan -->
              <div
                class="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end"
              >
                <BaseButton
                  variant="subtle"
                  size="sm"
                  text="Info Perubahan"
                  @click="showStudentInfo(student)"
                >
                  <template #icon
                    ><Info class="w-3.5 h-3.5 text-slate-400"
                  /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </template>

        <!-- Floating Bottom Save Bar (Glassmorphic) -->
        <div
          v-if="hasUnsavedChanges"
          class="sticky bottom-4 sm:bottom-6 mt-8 p-4 rounded-2xl border border-amber-400/50 dark:border-amber-500/40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 z-30"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm shrink-0"
            >
              <AlertCircle class="w-5 h-5" />
            </div>
            <div>
              <p
                class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
              >
                Ada Perubahan Target Belum Disimpan
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                Tekan simpan sebelum berpindah halaman atau kelas
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 justify-end">
            <BaseButton
              variant="outline"
              text="Batalkan"
              @click="resetChanges"
            />
            <BaseButton
              variant="solid"
              text="Simpan Semua"
              :loading="isSaving"
              :disabled="isSaving"
              @click="saveTarget"
            >
              <template #icon><Save class="w-4 h-4" /></template>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL INFO UPDATER TARGET (Teleported) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="infoModalStudent"
          class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="infoModalStudent = null"
        >
          <div
            class="bg-white dark:bg-slate-900 rounded-2xl border theme-border p-6 max-w-sm w-full shadow-2xl space-y-4 animate-scale-up"
          >
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-base text-slate-900 dark:text-white">
                Info Target Literasi
              </h3>
              <BaseButton
                variant="subtle"
                size="sm"
                :icon-only="true"
                @click="infoModalStudent = null"
              >
                <template #icon><X class="w-4 h-4" /></template>
              </BaseButton>
            </div>

            <div class="space-y-2.5 text-xs">
              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Nama Siswa
                </p>
                <p class="font-bold text-sm text-slate-900 dark:text-white">
                  {{ infoModalStudent.nama }}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  NISN: {{ infoModalStudent.nisn || "-" }}
                </p>
              </div>

              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Level Saat Ini (Data)
                </p>
                <p class="font-bold text-xs text-slate-900 dark:text-white">
                  {{ infoModalStudent.current_level || "Belum dinilai" }}
                  <span v-if="infoModalStudent.current_sub_level">
                    ({{ infoModalStudent.current_sub_level }})</span
                  >
                </p>
              </div>

              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Target Level Literasi
                </p>
                <p
                  class="font-bold text-sm text-emerald-600 dark:text-emerald-400"
                >
                  {{ infoModalStudent.target_level }}
                  <span v-if="infoModalStudent.target_sub_level">
                    ({{ infoModalStudent.target_sub_level }})</span
                  >
                  <span
                    class="ml-2 text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {{ infoModalStudent.is_custom ? "Custom" : "Otomatis" }}
                  </span>
                </p>
              </div>

              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Terakhir Diupdate Oleh
                </p>
                <p class="font-semibold text-slate-900 dark:text-white">
                  {{
                    infoModalStudent.updater_name ||
                    "Sistem / Belum ada riwayat"
                  }}
                </p>
              </div>

              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Waktu Terakhir Update
                </p>
                <p class="font-semibold text-slate-900 dark:text-white">
                  {{
                    infoModalStudent.updated_at
                      ? formatDateFull(infoModalStudent.updated_at)
                      : "-"
                  }}
                </p>
              </div>
            </div>

            <div class="pt-2">
              <BaseButton
                variant="solid"
                text="Tutup"
                class="w-full justify-center"
                @click="infoModalStudent = null"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import {
  Save,
  Loader2,
  GraduationCap,
  Users,
  ChevronLeft,
  ChevronRight,
  Search,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Award,
  Info,
  X,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  Calendar,
  BarChart3,
} from "lucide-vue-next";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import BaseTable, { type TableColumn } from "~/components/ui/BaseTable.vue";
import BaseTabs, { type BaseTabItem } from "~/components/ui/BaseTabs.vue";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { authenticatedFetch } from "~/utils/api";

const { Notify, Confirm } = useNotiflix();
const { currentAcademicYear, currentSemester } = useAcademicYear();
const route = useRoute();
const router = useRouter();

const activeTab = ref("target");

const literasiNavTabs = computed<BaseTabItem[]>(() => [
  { key: "data", label: "Data Literasi", icon: BookOpen },
  { key: "target", label: "Target Literasi", icon: TrendingUp },
  { key: "rekap", label: "Rekapitulasi", icon: BarChart3 },
]);

function handleNavTabChange(tab: BaseTabItem) {
  if (tab.key === "target") return;
  if (hasUnsavedChanges.value) {
    Confirm.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan target literasi yang belum disimpan. Apakah Anda yakin ingin berpindah halaman?",
      "Pindah Halaman",
      "Batal",
      () => {
        router.push({
          path: `/literasi/${tab.key}`,
          query: currentQuery.value,
        });
      },
      () => {
        activeTab.value = "target";
      },
    );
    return;
  }
  router.push({
    path: `/literasi/${tab.key}`,
    query: currentQuery.value,
  });
}

const currentQuery = computed(() => {
  const kId = selectedKelas.value?.id_kelas || route.query.kelas_id;
  return kId ? { kelas_id: String(kId) } : {};
});

// --- Table Columns ---
const tableColumns = computed<TableColumn[]>(() => [
  { key: "no", label: "No", width: "w-12", align: "left" },
  { key: "nama", label: "Nama Siswa", align: "left" },
  {
    key: "current_level",
    label: "Level Saat Ini",
    width: "w-44",
    align: "center",
  },
  { key: "target_level", label: "Target Literasi", align: "center" },
  { key: "mode", label: "Mode", width: "w-32", align: "center" },
  { key: "actions", label: "", width: "w-16", align: "center" },
]);

// Sub Levels
const subLevels = ["Pemula", "Huruf", "Kata", "Paragraf", "Cerita"];

const intervensiOptions = computed(() =>
  subLevels.map((sub) => ({
    value: sub,
    label: `Intervensi (${sub})`,
  })),
);

// Level options for desktop table inline buttons
const levelOptions = [
  {
    value: "Intervensi Khusus",
    label: "Intervensi",
    activeClass:
      "bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-rose-500/25",
    inactiveClass:
      "bg-rose-500/5 hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40",
  },
  {
    value: "Dasar",
    label: "Dasar",
    activeClass:
      "bg-amber-500 text-white border-amber-600 shadow-xs ring-2 ring-amber-500/25",
    inactiveClass:
      "bg-amber-500/5 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40",
  },
  {
    value: "Cakap",
    label: "Cakap",
    activeClass:
      "bg-sky-500 text-white border-sky-600 shadow-xs ring-2 ring-sky-500/25",
    inactiveClass:
      "bg-sky-500/5 hover:bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/40",
  },
  {
    value: "Mahir",
    label: "Mahir",
    activeClass:
      "bg-emerald-600 text-white border-emerald-700 shadow-xs ring-2 ring-emerald-500/25",
    inactiveClass:
      "bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40",
  },
];

const regularLevels = computed(() =>
  levelOptions.filter((lv) => lv.value !== "Intervensi Khusus"),
);

// State (Tahun Pelajaran & Semester Berjalan)
const tapel = computed(() => currentAcademicYear.value || "2025/2026");
const semester = computed(() => currentSemester.value || "Ganjil");
const selectedKelas = ref<any>(null);
const kelasList = ref<any[]>([]);
const students = ref<any[]>([]);
const originalStudentsJSON = ref("");

const searchQuery = ref("");
const isLoadingKelas = ref(false);
const isLoadingStudents = ref(false);
const isSaving = ref(false);
const infoModalStudent = ref<any>(null);

// Formula Otomatis 1 Level di Atas
function computeNextLevel(
  level: string,
  subLevel: string | null,
): { targetLevel: string; targetSubLevel: string | null } {
  if (!level || level === "Intervensi Khusus") {
    const sub = subLevel || "Pemula";
    switch (sub) {
      case "Pemula":
        return { targetLevel: "Intervensi Khusus", targetSubLevel: "Huruf" };
      case "Huruf":
        return { targetLevel: "Intervensi Khusus", targetSubLevel: "Kata" };
      case "Kata":
        return { targetLevel: "Intervensi Khusus", targetSubLevel: "Paragraf" };
      case "Paragraf":
        return { targetLevel: "Intervensi Khusus", targetSubLevel: "Cerita" };
      case "Cerita":
      default:
        return { targetLevel: "Dasar", targetSubLevel: null };
    }
  } else if (level === "Dasar") {
    return { targetLevel: "Cakap", targetSubLevel: null };
  } else if (level === "Cakap") {
    return { targetLevel: "Mahir", targetSubLevel: null };
  } else if (level === "Mahir") {
    return { targetLevel: "Mahir", targetSubLevel: null };
  }
  return { targetLevel: "Dasar", targetSubLevel: null };
}

// Has Unsaved Changes
const hasUnsavedChanges = computed(() => {
  if (!students.value.length || !originalStudentsJSON.value) return false;
  return (
    JSON.stringify(
      students.value.map((s) => ({
        siswa_id: s.siswa_id,
        target_level: s.target_level,
        target_sub_level: s.target_sub_level,
        is_custom: s.is_custom ? 1 : 0,
      })),
    ) !== originalStudentsJSON.value
  );
});

// Filtered Students
const filteredStudents = computed(() => {
  if (!searchQuery.value) return students.value;
  const q = searchQuery.value.toLowerCase().trim();
  return students.value.filter(
    (s) =>
      s.nama?.toLowerCase().includes(q) ||
      s.nisn?.includes(q) ||
      s.nis_lokal?.includes(q),
  );
});

function getTargetCardBorderClass(targetLevel: string) {
  switch (targetLevel) {
    case "Intervensi Khusus":
      return "border-rose-300 dark:border-rose-900/50 hover:border-rose-400";
    case "Dasar":
      return "border-amber-300 dark:border-amber-900/50 hover:border-amber-400";
    case "Cakap":
      return "border-sky-300 dark:border-sky-900/50 hover:border-sky-400";
    case "Mahir":
      return "border-emerald-300 dark:border-emerald-900/50 hover:border-emerald-400";
    default:
      return "theme-border hover:border-slate-400";
  }
}

// Actions
function toggleCustom(student: any) {
  if (student.is_custom) {
    const auto = computeNextLevel(
      student.current_level,
      student.current_sub_level,
    );
    student.target_level = auto.targetLevel;
    student.target_sub_level = auto.targetSubLevel;
    student.is_custom = 0;
  } else {
    student.is_custom = 1;
  }
}

function setTargetLevel(student: any, level: string) {
  student.target_level = level;
  student.is_custom = 1;
  if (level === "Intervensi Khusus") {
    if (!student.target_sub_level) {
      student.target_sub_level = "Huruf";
    }
  } else {
    student.target_sub_level = null;
  }
}

function setTargetSubLevel(student: any, subLevel: string) {
  student.target_level = "Intervensi Khusus";
  student.target_sub_level = subLevel;
  student.is_custom = 1;
}

function handleSelectTargetIntervensi(student: any, option: any) {
  const val =
    typeof option === "object" && option !== null ? option.value : option;
  if (!val) return;
  setTargetLevel(student, "Intervensi Khusus");
  setTargetSubLevel(student, String(val));
}

function resetAllToAuto() {
  students.value.forEach((s) => {
    const auto = computeNextLevel(s.current_level, s.current_sub_level);
    s.target_level = auto.targetLevel;
    s.target_sub_level = auto.targetSubLevel;
    s.is_custom = 0;
  });
  Notify.success("Semua target siswa direset ke formula otomatis (+1 level)");
}

function showStudentInfo(student: any) {
  infoModalStudent.value = student;
}

function formatDateFull(dateStr: string) {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    return d.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return dateStr;
  }
}

function handleSelectKelasById(kelasId: string | number) {
  const target = kelasList.value.find(
    (k) => String(k.id_kelas) === String(kelasId),
  );
  if (target) {
    selectKelas(target);
  }
}

// Fetch Kelas
async function fetchKelas() {
  isLoadingKelas.value = true;
  try {
    const response = await authenticatedFetch("/api/literasi/kelas-guru");
    if (!response.ok) throw new Error("Gagal mengambil data kelas");
    const res = await response.json();
    kelasList.value = Array.isArray(res) ? res : [];

    if (kelasList.value.length > 0) {
      const queryKelasId = route.query.kelas_id;
      const savedKelasId =
        typeof window !== "undefined"
          ? sessionStorage.getItem("literasi_last_kelas_id")
          : null;

      const target =
        kelasList.value.find(
          (k) => String(k.id_kelas) === String(queryKelasId),
        ) ||
        kelasList.value.find(
          (k) => String(k.id_kelas) === String(savedKelasId),
        ) ||
        kelasList.value[0];

      if (target) {
        selectedKelas.value = target;
        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "literasi_last_kelas_id",
            String(target.id_kelas),
          );
        }
        await fetchStudents();
      }
    }
  } catch (err: any) {
    Notify.failure(err?.message || "Gagal memuat data kelas");
  } finally {
    isLoadingKelas.value = false;
  }
}

// Select Kelas
function selectKelas(kelas: any) {
  if (hasUnsavedChanges.value) {
    Confirm.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan target literasi yang belum disimpan. Apakah Anda yakin ingin beralih kelas?",
      "Beralih Kelas",
      "Batal",
      () => {
        selectedKelas.value = kelas;
        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "literasi_last_kelas_id",
            String(kelas.id_kelas),
          );
        }
        router.replace({ query: { ...route.query, kelas_id: kelas.id_kelas } });
        fetchStudents();
      },
    );
    return;
  }
  selectedKelas.value = kelas;
  if (typeof window !== "undefined") {
    sessionStorage.setItem("literasi_last_kelas_id", String(kelas.id_kelas));
  }
  router.replace({ query: { ...route.query, kelas_id: kelas.id_kelas } });
  fetchStudents();
}

// Fetch Students Target
async function fetchStudents() {
  if (!selectedKelas.value || !tapel.value || !semester.value) return;
  isLoadingStudents.value = true;
  try {
    const url = `/api/literasi/target?kelas_id=${encodeURIComponent(selectedKelas.value.id_kelas)}&tapel=${encodeURIComponent(tapel.value)}&semester=${encodeURIComponent(semester.value)}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) throw new Error("Gagal mengambil target literasi siswa");
    const data = await response.json();

    students.value = (Array.isArray(data) ? data : []).map((item: any) => {
      let targetLvl = item.target_level;
      let targetSub = item.target_sub_level;
      let isCustom = item.is_custom || 0;

      if (!targetLvl) {
        const auto = computeNextLevel(
          item.current_level,
          item.current_sub_level,
        );
        targetLvl = auto.targetLevel;
        targetSub = auto.targetSubLevel;
        isCustom = 0;
      }

      return {
        ...item,
        target_level: targetLvl,
        target_sub_level: targetSub,
        is_custom: isCustom,
      };
    });

    originalStudentsJSON.value = JSON.stringify(
      students.value.map((s) => ({
        siswa_id: s.siswa_id,
        target_level: s.target_level,
        target_sub_level: s.target_sub_level,
        is_custom: s.is_custom ? 1 : 0,
      })),
    );
  } catch (err: any) {
    Notify.failure(err?.message || "Gagal memuat target literasi siswa");
  } finally {
    isLoadingStudents.value = false;
  }
}

// Save Target Batch
async function saveTarget() {
  if (!selectedKelas.value || !tapel.value || !semester.value) return;
  isSaving.value = true;
  try {
    const payload = {
      kelas_id: selectedKelas.value.id_kelas,
      tahun_pelajaran: tapel.value,
      semester: semester.value,
      data: students.value.map((s) => ({
        siswa_id: s.siswa_id,
        target_level: s.target_level,
        target_sub_level: s.target_sub_level,
        is_custom: s.is_custom ? 1 : 0,
      })),
    };

    const response = await authenticatedFetch("/api/literasi/target", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(
        errData.statusMessage ||
          errData.error ||
          "Gagal menyimpan target literasi",
      );
    }

    const res = await response.json();
    Notify.success(res?.message || "Target literasi berhasil disimpan!");
    await fetchStudents();
  } catch (err: any) {
    Notify.failure(err?.message || "Gagal menyimpan target literasi");
  } finally {
    isSaving.value = false;
  }
}

function resetChanges() {
  fetchStudents();
}

// Navigation Guard when leaving route
onBeforeRouteLeave((_to, _from, next) => {
  if (hasUnsavedChanges.value) {
    Confirm.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan target literasi yang belum disimpan ke database. Apakah Anda yakin ingin meninggalkan halaman ini?",
      "Tinggalkan",
      "Tetap di Sini",
      () => {
        next();
      },
      () => {
        next(false);
      },
    );
  } else {
    next();
  }
});

// Guard when closing tab or reloading browser
const handleBeforeUnload = (e: BeforeUnloadEvent) => {
  if (hasUnsavedChanges.value) {
    e.preventDefault();
    e.returnValue = "Ada perubahan target literasi yang belum disimpan.";
    return e.returnValue;
  }
};

// Watchers
watch([tapel, semester], () => {
  if (selectedKelas.value) {
    fetchStudents();
  }
});

// Mounted & Unmounted
onMounted(() => {
  fetchKelas();
  window.addEventListener("beforeunload", handleBeforeUnload);
});

onUnmounted(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
});
</script>
