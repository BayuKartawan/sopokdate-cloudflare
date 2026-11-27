<template>
  <div class="min-h-screen theme-bg">
    <div
      class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg"
    >
      <!-- Section Header -->
      <PageHeader
        title="Data Literasi Siswa"
        :breadcrumbs="[
          { label: 'Literasi Siswa', to: '/literasi/data' },
          { label: 'Data Literasi' },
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
          kelas belum dikonfigurasi oleh Administrator.
        </p>
      </div>

      <!-- PENILAIAN LITERASI SISWA (Langsung Halaman Utama) -->
      <div v-else-if="selectedKelas" class="space-y-6">
        <!-- Header Kelas Terpilih & Summary Bar -->
        <div
          class="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border theme-border theme-bg-surface shadow-xs"
        >
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2
                class="text-base sm:text-lg font-bold leading-tight text-slate-900 dark:text-white"
              >
                {{ selectedKelas.nama_kelas }}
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

          <!-- Quick Statistics Badges -->
          <div
            class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 text-xs"
          >
            <div
              class="px-3 py-1.5 rounded-xl border bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-400 font-semibold truncate"
            >
              Intervensi:
              <span class="font-extrabold">{{
                countLevel("Intervensi Khusus")
              }}</span>
            </div>
            <div
              class="px-3 py-1.5 rounded-xl border bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400 font-semibold truncate"
            >
              Dasar:
              <span class="font-extrabold">{{ countLevel("Dasar") }}</span>
            </div>
            <div
              class="px-3 py-1.5 rounded-xl border bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-400 font-semibold truncate"
            >
              Cakap:
              <span class="font-extrabold">{{ countLevel("Cakap") }}</span>
            </div>
            <div
              class="px-3 py-1.5 rounded-xl border bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-semibold truncate"
            >
              Mahir:
              <span class="font-extrabold">{{ countLevel("Mahir") }}</span>
            </div>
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
            Memuat data literasi siswa {{ selectedKelas.nama_kelas }}...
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
                : "Belum ada siswa yang terdaftar di kelas ini pada semester ini."
            }}
          </p>
        </div>

        <!-- ===================== DATA SISWA CONTENT ===================== -->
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
                  NISN: {{ student.nisn || student.nis_lokal || "-" }} •
                  {{ student.jenis_kelamin || "" }}
                </p>
              </template>

              <!-- Level Literasi -->
              <template #cell-level="{ item: student }">
                <div class="inline-flex items-center justify-center gap-1.5">
                  <!-- SearchableSelect Intervensi -->
                  <div class="w-36 sm:w-40 text-left">
                    <SearchableSelect
                      :model-value="
                        student.level === 'Intervensi Khusus'
                          ? student.sub_level || 'Pemula'
                          : ''
                      "
                      :options="intervensiOptions"
                      option-value="value"
                      option-label="label"
                      placeholder="Intervensi"
                      search-placeholder="Cari sub-level..."
                      size="sm"
                      :trigger-class="
                        student.level === 'Intervensi Khusus'
                          ? 'bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-rose-500/25 font-bold cursor-pointer'
                          : 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 font-bold cursor-pointer'
                      "
                      @change="(opt) => handleIntervensiChange(student, opt)"
                    />
                  </div>

                  <!-- Tombol Regular: Dasar, Cakap, Mahir -->
                  <button
                    v-for="lv in regularLevels"
                    :key="lv.value"
                    type="button"
                    @click="setLevel(student, lv.value)"
                    class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap cursor-pointer select-none active:scale-95"
                    :class="
                      student.level === lv.value
                        ? lv.activeClass
                        : lv.inactiveClass
                    "
                  >
                    {{ lv.label }}
                  </button>
                </div>
              </template>

              <!-- Actions (Info) -->
              <template #cell-actions="{ item: student }">
                <BaseButton
                  variant="subtle"
                  size="sm"
                  :icon-only="true"
                  title="Lihat info riwayat update"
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
              :class="getCardBorderClass(student.level)"
            >
              <!-- Header Siswa -->
              <div>
                <div class="mb-3.5">
                  <h4
                    class="font-bold text-sm text-slate-900 dark:text-white leading-snug line-clamp-1"
                  >
                    {{ student.nama }}
                  </h4>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    NISN: {{ student.nisn || student.nis_lokal || "-" }} •
                    {{ student.jenis_kelamin || "" }}
                  </p>
                </div>

                <!-- LEVEL SELECTOR (4 Level Cards) -->
                <div class="space-y-2 mt-3">
                  <label
                    class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block"
                  >
                    Level Literasi
                  </label>

                  <div class="grid grid-cols-2 gap-2">
                    <!-- SearchableSelect Intervensi Mobile -->
                    <SearchableSelect
                      :model-value="
                        student.level === 'Intervensi Khusus'
                          ? student.sub_level || 'Pemula'
                          : ''
                      "
                      :options="intervensiOptions"
                      option-value="value"
                      option-label="label"
                      placeholder="Intervensi"
                      search-placeholder="Cari sub-level..."
                      size="sm"
                      :trigger-class="
                        student.level === 'Intervensi Khusus'
                          ? 'bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-rose-500/25 font-bold cursor-pointer py-2'
                          : 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 font-bold cursor-pointer py-2'
                      "
                      @change="(opt) => handleIntervensiChange(student, opt)"
                    />

                    <button
                      type="button"
                      @click="setLevel(student, 'Dasar')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.level === 'Dasar'
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs ring-2 ring-amber-500/25'
                          : 'bg-amber-500/5 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                      "
                    >
                      <BookOpen class="w-3.5 h-3.5 shrink-0" />
                      <span class="truncate">Dasar</span>
                    </button>

                    <button
                      type="button"
                      @click="setLevel(student, 'Cakap')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.level === 'Cakap'
                          ? 'bg-sky-500 text-white border-sky-600 shadow-xs ring-2 ring-sky-500/25'
                          : 'bg-sky-500/5 hover:bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/40'
                      "
                    >
                      <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
                      <span class="truncate">Cakap</span>
                    </button>

                    <button
                      type="button"
                      @click="setLevel(student, 'Mahir')"
                      class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95"
                      :class="
                        student.level === 'Mahir'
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
                Ada Perubahan Belum Disimpan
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
              @click="saveData"
            >
              <template #icon><Save class="w-4 h-4" /></template>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL INFO UPDATER (Teleported) -->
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
                Info Penilaian Literasi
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
                  Level Literasi
                </p>
                <p
                  class="font-bold text-sm text-emerald-600 dark:text-emerald-400"
                >
                  {{ infoModalStudent.level || "Belum dinilai" }}
                  <span v-if="infoModalStudent.sub_level">
                    ({{ infoModalStudent.sub_level }})</span
                  >
                </p>
              </div>

              <div
                class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <p class="text-slate-500 dark:text-slate-400 mb-0.5">
                  Terakhir Diupdate Oleh
                </p>
                <p class="font-semibold text-slate-900 dark:text-white">
                  {{ infoModalStudent.updater_name || "Belum ada riwayat" }}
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
                      : "Belum pernah disimpan"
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
  Calendar,
  TrendingUp,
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

const activeTab = ref("data");

const literasiNavTabs = computed<BaseTabItem[]>(() => [
  { key: "data", label: "Data Literasi", icon: BookOpen },
  { key: "target", label: "Target Literasi", icon: TrendingUp },
  { key: "rekap", label: "Rekapitulasi", icon: BarChart3 },
]);

function handleNavTabChange(tab: BaseTabItem) {
  if (tab.key === "data") return;
  if (hasUnsavedChanges.value) {
    Confirm.show(
      "Perubahan Belum Disimpan",
      "Ada perubahan data literasi yang belum disimpan. Apakah Anda yakin ingin berpindah halaman?",
      "Pindah Halaman",
      "Batal",
      () => {
        router.push({
          path: `/literasi/${tab.key}`,
          query: currentQuery.value,
        });
      },
      () => {
        activeTab.value = "data";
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
  { key: "level", label: "Level Literasi", align: "center" },
  { key: "actions", label: "", width: "w-16", align: "center" },
]);

// --- Options & Sub Levels ---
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

// --- State (Tahun Pelajaran & Semester Berjalan) ---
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

// Has Unsaved Changes
const hasUnsavedChanges = computed(() => {
  if (!students.value.length || !originalStudentsJSON.value) return false;
  return (
    JSON.stringify(
      students.value.map((s) => ({
        siswa_id: s.siswa_id,
        level: s.level,
        sub_level: s.sub_level,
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

function getCardBorderClass(level: string) {
  switch (level) {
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

function countLevel(level: string) {
  return students.value.filter((s) => s.level === level).length;
}

// Actions
function setLevel(student: any, level: string) {
  student.level = level;
  if (level === "Intervensi Khusus") {
    if (!student.sub_level) {
      student.sub_level = "Pemula";
    }
  } else {
    student.sub_level = null;
  }
}

function setSubLevel(student: any, subLevel: string) {
  student.level = "Intervensi Khusus";
  student.sub_level = subLevel;
}

function handleIntervensiChange(student: any, option: any) {
  const val =
    typeof option === "object" && option !== null ? option.value : option;
  if (!val) return;
  setSubLevel(student, String(val));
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
      "Ada perubahan data literasi yang belum disimpan. Apakah Anda yakin ingin beralih kelas?",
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

// Fetch Students
async function fetchStudents() {
  if (!selectedKelas.value || !tapel.value || !semester.value) return;
  isLoadingStudents.value = true;
  try {
    const url = `/api/literasi/data?kelas_id=${encodeURIComponent(selectedKelas.value.id_kelas)}&tapel=${encodeURIComponent(tapel.value)}&semester=${encodeURIComponent(semester.value)}`;
    const response = await authenticatedFetch(url);
    if (!response.ok) throw new Error("Gagal mengambil data siswa");
    const data = await response.json();

    students.value = (Array.isArray(data) ? data : []).map((item: any) => ({
      ...item,
      level: item.level || "Intervensi Khusus",
      sub_level:
        item.level === "Intervensi Khusus"
          ? item.sub_level || "Pemula"
          : item.sub_level,
    }));

    originalStudentsJSON.value = JSON.stringify(
      students.value.map((s) => ({
        siswa_id: s.siswa_id,
        level: s.level,
        sub_level: s.sub_level,
      })),
    );
  } catch (err: any) {
    Notify.failure(err?.message || "Gagal memuat data siswa");
  } finally {
    isLoadingStudents.value = false;
  }
}

// Save Data Batch
async function saveData() {
  if (!selectedKelas.value || !tapel.value || !semester.value) return;
  isSaving.value = true;
  try {
    const payload = {
      kelas_id: selectedKelas.value.id_kelas,
      tahun_pelajaran: tapel.value,
      semester: semester.value,
      data: students.value.map((s) => ({
        siswa_id: s.siswa_id,
        level: s.level,
        sub_level: s.sub_level,
      })),
    };

    const response = await authenticatedFetch("/api/literasi/data", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(
        errData.statusMessage ||
          errData.error ||
          "Gagal menyimpan data literasi",
      );
    }

    const res = await response.json();
    Notify.success(res?.message || "Data literasi berhasil disimpan!");
    await fetchStudents();
  } catch (err: any) {
    Notify.failure(err?.message || "Gagal menyimpan data literasi");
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
      "Ada perubahan data literasi yang belum disimpan ke database. Apakah Anda yakin ingin meninggalkan halaman ini?",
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
    e.returnValue = "Ada perubahan data literasi yang belum disimpan.";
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
