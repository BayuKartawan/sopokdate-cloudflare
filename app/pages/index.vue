<template>
  <div class="min-h-screen">
    <!-- Main Container -->
    <div class="page-layout px-4 sm:px-6 space-y-6 pt-6">
      <!-- Welcome Header (Clean, Minimalist & Spacious) -->
      <div class="p-4 sm:p-6 md:p-7 rounded-2xl border theme-border theme-bg-surface shadow-xs relative overflow-hidden group">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <!-- Text and Badges Column (On mobile: centered layout with illustration in between) -->
          <div class="min-w-0 flex-1 flex flex-col items-center sm:items-start text-center sm:text-left">
            <!-- Badges: Selamat Datang & Tanggal -->
            <div class="flex items-center justify-center sm:justify-start gap-2 flex-wrap mb-1 sm:mb-2">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                Selamat Datang, {{ userRoleLabel }}
              </span>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 border theme-border bg-slate-50/70 dark:bg-slate-900/40">
                <CalendarDays class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{{ currentFormattedDate }}</span>
              </span>
            </div>

            <!-- Illustration: Only visible on mobile (after tanggal & selamat datang, centered) -->
            <div class="sm:hidden my-3.5 flex items-center justify-center">
              <div
                class="w-28 h-28 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/20 dark:border-emerald-500/15 p-2 flex items-center justify-center text-emerald-800/80 dark:text-emerald-500/60 shadow-2xs select-none"
              >
                <ProfileIllustration :gender="activeIllustrationGender" class="w-full h-full drop-shadow-xs" />
              </div>
            </div>

            <!-- User Display Name & Welcome Subtitle -->
            <h1 class="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight theme-text-heading leading-tight truncate max-w-full">
              {{ userDisplayName || 'Pengguna Sopokdate' }}
            </h1>
            <p class="text-xs sm:text-sm mt-1 sm:mt-1.5 theme-text-secondary leading-relaxed max-w-xl mx-auto sm:mx-0">
              Senang melihat Anda kembali. Akses dan kelola data madrasah Anda dengan mudah.
            </p>
          </div>

          <!-- Illustration: Visible on tablet & desktop (sm and up, right side) -->
          <div
            class="hidden sm:flex shrink-0 w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40 rounded-2xl sm:rounded-3xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/20 dark:border-emerald-500/15 p-2 sm:p-2.5 items-center justify-center text-emerald-800/80 dark:text-emerald-500/60 shadow-2xs select-none"
          >
            <ProfileIllustration :gender="activeIllustrationGender" class="w-full h-full drop-shadow-xs" />
          </div>
        </div>
      </div>

      <!-- Quick Action Cards Section -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- Card 1: Rekap Tanggal Absen Belum Terkirim -->
        <div @click="openMissingModal"
          class="group rounded-2xl border theme-border theme-bg-surface p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between hover:border-amber-500/40 active:scale-[0.99]">
          <div class="flex items-start justify-between gap-3 mb-3.5">
            <div
              class="p-3 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 group-hover:scale-105 transition-transform duration-300 border border-amber-500/20">
              <CalendarX class="w-6 h-6" />
            </div>
            <span
              class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
              <span>Semester Aktif</span>
            </span>
          </div>
          <div>
            <h3 class="text-base font-bold mb-1.5 theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Tanggal Belum Kirim Absen
            </h3>
            <p class="text-xs leading-relaxed theme-text-secondary">
              <template v-if="userRole === 'guru'">
                {{ isWaliKelas ? 'Cek tanggal absensi kelas binaan & mapel mengajar Anda yang belum terkirim' : 'Cek tanggal absensi jadwal mengajar mapel Anda yang belum terkirim' }}
              </template>
              <template v-else>
                Cek rincian tanggal absensi siswa per kelas yang belum terkirim pada semester ini
              </template>
            </p>
          </div>
          <div
            class="mt-5 flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400 pt-3.5 border-t theme-border-subtle">
            <span>Periksa Tanggal Belum Absen</span>
            <ChevronRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <!-- Card 2: Lihat Jadwal Hari Ini -->
        <div @click="openTodayScheduleModal"
          class="group rounded-2xl border theme-border theme-bg-surface p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between hover:border-emerald-500/40 active:scale-[0.99]">
          <div class="flex items-start justify-between gap-3 mb-3.5">
            <div
              class="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 group-hover:scale-105 transition-transform duration-300 border border-emerald-500/20">
              <Clock class="w-6 h-6" />
            </div>
            <span
              class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <span>Hari {{ namaHariIni }}</span>
            </span>
          </div>
          <div>
            <h3 class="text-base font-bold mb-1.5 theme-text-heading group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Jadwal Mengajar Hari Ini
            </h3>
            <p class="text-xs leading-relaxed theme-text-secondary">
              <template v-if="userRole === 'guru'">
                Lihat daftar jam mengajar, mata pelajaran, dan kelas Anda pada hari {{ namaHariIni }}
              </template>
              <template v-else>
                Lihat seluruh distribusi jadwal pelajaran harian madrasah pada hari {{ namaHariIni }}
              </template>
            </p>
          </div>
          <div
            class="mt-5 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 pt-3.5 border-t theme-border-subtle">
            <span>Lihat Jam & Kelas Hari Ini</span>
            <ChevronRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      <!-- Announcement Section -->
      <section class="pb-12">
        <div class="rounded-2xl border theme-border theme-bg-surface shadow-xs p-5 sm:p-6">
          <div class="flex items-center justify-between mb-5 pb-3.5 border-b theme-border flex-wrap gap-3">
            <div class="flex items-center gap-2.5">
              <span class="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <Bell class="w-5 h-5" />
              </span>
              <div>
                <h2 class="text-base sm:text-lg font-bold tracking-tight theme-text-heading">
                  Pengumuman
                </h2>
                <p class="text-[11px] theme-text-muted">Informasi dan edaran penting madrasah.</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <BaseButton
                v-if="isAdmin"
                text="Tambah Pengumuman"
                variant="primary"
                size="sm"
                @click="openCreateModal"
              >
                <template #icon><Plus class="w-3.5 h-3.5" /></template>
              </BaseButton>
              <span v-else class="text-[11px] px-2.5 py-1 rounded-full border theme-border bg-slate-50 dark:bg-slate-900/50 theme-text-muted font-medium">Portal Digital</span>
            </div>
          </div>

          <!-- Mobile: flex overflow scroll, Desktop: grid -->
          <div v-if="isLoading" class="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-x-visible gap-4 pb-2 md:pb-0">
            <div v-for="i in 3" :key="i"
              class="w-[85vw] md:w-auto shrink-0 md:shrink p-4 rounded-xl border theme-border bg-slate-50/70 dark:bg-slate-900/40 animate-pulse flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="h-5 w-16 rounded-md bg-slate-200 dark:bg-slate-800"></div>
                  <div class="h-4 w-20 rounded-md bg-slate-200 dark:bg-slate-800"></div>
                </div>
                <div class="h-4 w-3/4 rounded-md mb-2 bg-slate-200 dark:bg-slate-800"></div>
                <div class="h-3 w-full rounded-md mb-1.5 bg-slate-200 dark:bg-slate-800"></div>
                <div class="h-3 w-5/6 rounded-md bg-slate-200 dark:bg-slate-800"></div>
              </div>
            </div>
          </div>

          <div v-else-if="!announcements || announcements.length === 0"
            class="flex flex-col items-center justify-center py-10 text-center w-full">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center mb-2.5 text-slate-400">
              <Bell class="w-6 h-6 stroke-[1.5]" />
            </div>
            <p class="text-xs sm:text-sm font-semibold theme-text-heading">
              Tidak Ada Pengumuman Terbaru
            </p>
            <p class="text-xs theme-text-muted mt-0.5">Semua informasi penting akan muncul di sini.</p>
          </div>

          <div v-else
            class="flex md:grid md:grid-cols-2 lg:grid-cols-3 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory md:snap-none scrollbar-none gap-4 pb-2 md:pb-0">
            <div v-for="item in announcements" :key="item.id"
              class="w-[85vw] md:w-auto shrink-0 md:shrink snap-center p-4 border theme-border rounded-xl bg-slate-50/70 dark:bg-slate-900/40 transition-all duration-200 hover:border-emerald-500/40 flex flex-col justify-between shadow-2xs">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2.5">
                  <span :class="[
                    'px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold border',
                    item.tagColor,
                  ]">
                    {{ item.tag }}
                  </span>
                  <div class="flex items-center gap-1.5 sm:gap-2">
                    <span class="text-[10px] sm:text-xs theme-text-muted">{{ item.date }}</span>
                    <!-- Admin Actions using BaseButton -->
                    <div v-if="isAdmin" class="flex items-center gap-1">
                      <BaseButton
                        icon-only
                        size="sm"
                        variant="ghost"
                        title="Edit Pengumuman"
                        @click.stop="openEditModal(item)"
                      >
                        <template #icon><Pencil class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" /></template>
                      </BaseButton>
                      <BaseButton
                        icon-only
                        size="sm"
                        variant="ghost"
                        title="Hapus Pengumuman"
                        @click.stop="handleDelete(item)"
                      >
                        <template #icon><Trash2 class="w-3.5 h-3.5 text-red-500 hover:text-red-700" /></template>
                      </BaseButton>
                    </div>
                  </div>
                </div>
                <h3 class="text-xs sm:text-sm font-bold mb-1.5 theme-text-heading">
                  {{ item.title }}
                </h3>
                <p class="text-[11px] sm:text-xs leading-relaxed whitespace-pre-line theme-text-secondary">
                  {{ item.content }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CRUD Modal Pengumuman -->
      <CrudModal :show="showModal" :mode="modalMode" :title="modalMode === 'create' ? 'Tambah Pengumuman' : 'Edit Pengumuman'
        " :fields="announcementFields" :initialData="editingItem" :isSaving="isSaving" @submit="handleFormSubmit"
        @close="showModal = false" />

      <!-- Modal 1: Cek Tanggal Belum Kirim Absen -->
      <ModalMissingDates
        v-model="showMissingModal"
        :selected-tapel="currentAcademicYear"
        :data-kelas="kelasData || []"
        :is-wali-kelas="isWaliKelas"
        :selected-wali-class-id="waliKelasClassId"
      />

      <!-- Modal 2: Lihat Jadwal Hari Ini (Modernized with SearchableSelect & BaseButton) -->
      <Teleport to="body">
        <Transition name="modal-fade">
          <div v-if="showScheduleModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <!-- Backdrop -->
            <div class="absolute inset-0 bg-black/60 backdrop-blur-xs" @click="showScheduleModal = false"></div>

            <!-- Modal Card -->
            <div
              class="relative z-10 w-full max-w-2xl theme-bg-surface theme-border border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <!-- Modal Header -->
              <div
                class="flex items-center justify-between p-4 sm:p-5 border-b theme-border shrink-0">
                <div class="flex items-center gap-3">
                  <div
                    class="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                    <Clock class="w-5 h-5" />
                  </div>
                  <div>
                    <h3 class="text-base font-bold theme-text-heading">
                      Jadwal Mengajar Hari Ini (Hari {{ namaHariIni }})
                    </h3>
                    <p class="text-xs theme-text-muted mt-0.5">
                      {{ currentFormattedDate }}
                    </p>
                  </div>
                </div>
                <BaseButton
                  icon-only
                  size="sm"
                  variant="ghost"
                  title="Tutup Modal"
                  @click="showScheduleModal = false"
                >
                  <template #icon><X class="w-4 h-4 text-slate-500" /></template>
                </BaseButton>
              </div>

              <!-- Filter for Admin / Selector using SearchableSelect -->
              <div v-if="userRole === 'admin' || userRole === 'kepala_madrasah'"
                class="p-4 bg-slate-50/70 dark:bg-slate-900/40 border-b theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div class="flex flex-col gap-1 w-full sm:w-64">
                  <label class="text-xs font-semibold theme-text-muted">Filter Kelas</label>
                  <SearchableSelect
                    v-model="scheduleSelectedClass"
                    :options="classSelectOptions"
                    placeholder="-- Semua Kelas --"
                    search-placeholder="Cari kelas..."
                  />
                </div>
                <div class="text-xs font-medium theme-text-muted">
                  Total <span class="font-bold theme-text-heading">{{ todayScheduleList.length }}</span> Sesi Mengajar
                </div>
              </div>

              <!-- Modal Body -->
              <div class="p-4 sm:p-5 overflow-y-auto flex-1">
                <!-- Weekend / Sunday State -->
                <div v-if="namaHariIni === 'Minggu'" class="text-center py-12">
                  <CalendarDays class="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-60" />
                  <p class="text-sm font-bold theme-text-heading">Hari Minggu - Libur Sekolah</p>
                  <p class="text-xs theme-text-muted mt-1">Tidak ada aktivitas jadwal mengajar reguler pada hari Minggu.</p>
                </div>

                <!-- Empty Schedule State -->
                <div v-else-if="todayScheduleList.length === 0" class="text-center py-12">
                  <BookOpen class="w-12 h-12 theme-text-muted mx-auto mb-2 opacity-40" />
                  <p class="text-sm font-semibold theme-text-heading">Tidak Ada Jadwal Mengajar Hari Ini</p>
                  <p class="text-xs theme-text-muted mt-1">
                    {{ userRole === 'guru' ? 'Anda tidak memiliki jadwal mengajar pada hari ' + namaHariIni + '.' : 'Tidak ditemukan jadwal mengajar untuk filter terpilih pada hari ' + namaHariIni + '.' }}
                  </p>
                </div>

                <!-- Schedule List -->
                <div v-else class="flex flex-col gap-3">
                  <div v-for="sch in todayScheduleList" :key="sch.id || (sch.kelas_id + sch.jam_ke)"
                    class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border theme-border bg-slate-50/70 dark:bg-slate-900/40 hover:border-emerald-500/40 transition-colors">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                        Jam {{ sch.jam_ke || sch.jamKe || '-' }}
                      </div>
                      <div>
                        <h4 class="text-sm font-bold theme-text-heading">
                          {{ getMapelName(sch.mapel_id || sch.mapel, sch) }}
                        </h4>
                        <div class="flex items-center gap-2 mt-0.5 text-xs theme-text-muted flex-wrap">
                          <span class="font-semibold text-emerald-700 dark:text-emerald-400">
                            Kelas {{ getKelasName(sch.kelas_id || sch.kelasId || sch.kelas) }}
                          </span>
                          <span v-if="userRole !== 'guru'">• Guru: {{ getGuruName(sch.guru_id || sch.guruId || sch.guru, sch) }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Quick Link to Input Absensi using BaseButton -->
                    <BaseButton
                      text="Input Absensi"
                      variant="primary"
                      size="sm"
                      class="self-end sm:self-center"
                      @click="goToInputAbsensiToday(sch.kelas_id || sch.kelasId || sch.kelas)"
                    >
                      <template #icon><ExternalLink class="w-3.5 h-3.5" /></template>
                    </BaseButton>
                  </div>
                </div>
              </div>

              <!-- Modal Footer using BaseButton -->
              <div
                class="p-4 border-t theme-border flex items-center justify-between shrink-0 text-xs theme-text-muted bg-slate-50/50 dark:bg-slate-900/30">
                <span>Hari ini: <strong class="theme-text-heading">{{ currentFormattedDate }}</strong></span>
                <div class="flex items-center gap-2">
                  <BaseButton
                    text="Cetak Lengkap"
                    variant="soft"
                    size="sm"
                    @click="goToJadwalCetak"
                  />
                  <BaseButton
                    text="Tutup"
                    variant="secondary"
                    size="sm"
                    @click="showScheduleModal = false"
                  />
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>
  </div>
</template>



<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import {
  Bell, Plus, Pencil, Trash2, User,
  CalendarX, Clock, ChevronRight, X,
  ExternalLink, CalendarDays, BookOpen,
} from "lucide-vue-next";
import { useTableData, normalizeGtkData } from "~/composables/data/useTableData";
import { useMasterData } from "~/composables/data/useMasterData";
import { useCrud } from "~/composables/data/useCrud";
import { useAuth } from "~/composables/auth/useAuth";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import CrudModal from "~/components/ui/CrudModal.vue";
import ModalMissingDates from "~/components/absensi/ModalMissingDates.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import ProfileIllustration from "~/components/ui/ProfileIllustration.vue";

definePageMeta({
  requiresAuth: true,
});

const { Notify } = useNotiflix();

const {
  cardData: announcements,
  isLoading,
  loadData,
  refreshData,
} = useTableData();
const { isAdmin, isSaving, createItem, updateItem, deleteItem } = useCrud(
  "Pengumuman",
  () => refreshData("Pengumuman"),
);
const { getUserRole, getUserData, getGtkId, getToken } = useAuth();

// Core data loaders (useMasterData for global master tables to avoid duplicate fetches)
const { dataKelas: kelasData, dataGtk: gtkData, kalenderPendidikan, pengaturanTapel, initMasterData } = useMasterData();
const { cardData: jadwalData, loadData: loadJadwal } = useTableData();
const { cardData: kurikulumData, loadData: loadKurikulum } = useTableData();

const userDisplayName = ref<string>("");
const userRole = ref<string>("");
const userGtkId = ref<number | null>(null);
const isWaliKelas = ref<boolean>(false);
const waliKelasClassId = ref<string>("");
const myProfileCache = useState<{ key: string; gtk: any } | null>("home-my-profile-gtk", () => null);
const myProfileGtk = ref<any>(null);

// =============================================
// Guru Profile Gender & Admin Rotating Gender
// =============================================
const adminRotatingGender = ref<"pria" | "wanita">("pria");
let adminGenderTimer: any = null;

const startAdminGenderRotation = (): void => {
  if (adminGenderTimer) return;
  adminRotatingGender.value = Math.floor(Date.now() / 8000) % 2 === 0 ? "pria" : "wanita";
  adminGenderTimer = setInterval(() => {
    adminRotatingGender.value = adminRotatingGender.value === "pria" ? "wanita" : "pria";
  }, 8000);
};

const stopAdminGenderRotation = (): void => {
  if (adminGenderTimer) {
    clearInterval(adminGenderTimer);
    adminGenderTimer = null;
  }
};

watch(
  () => [userRole.value, isAdmin.value],
  ([role, admin]) => {
    if (role === "admin" || admin) {
      startAdminGenderRotation();
    } else {
      stopAdminGenderRotation();
    }
  },
  { immediate: true },
);

onUnmounted(() => {
  stopAdminGenderRotation();
});

const parseGtkGender = (record: any): "pria" | "wanita" | null => {
  if (!record || typeof record !== "object") return null;
  const rawJk = String(
    record.JenisKelamin ||
    record.jenis_kelamin ||
    record.jk ||
    record["Jenis Kelamin"] ||
    record["jenis kelamin"] ||
    ""
  ).trim().toLowerCase();

  if (!rawJk) return null;

  if (
    rawJk.includes("perempuan") ||
    rawJk.includes("wanita") ||
    rawJk === "p" ||
    rawJk.includes("female")
  ) {
    return "wanita";
  }

  if (
    rawJk.includes("laki") ||
    rawJk === "l" ||
    rawJk.includes("pria") ||
    rawJk.includes("male")
  ) {
    return "pria";
  }

  return null;
};

const teacherGender = computed<"pria" | "wanita">(() => {
  // 1. Prioritaskan data profil GTK milik user yang sedang login (dari get-my-profile)
  const directGender = parseGtkGender(myProfileGtk.value);
  if (directGender) return directGender;

  const list = (gtkData.value && gtkData.value.length > 0)
    ? gtkData.value
    : (() => {
        try {
          if (typeof window !== "undefined") {
            const cached = localStorage.getItem("data_gtk");
            if (cached) return JSON.parse(cached);
          }
        } catch {}
        return [];
      })();

  let myRecord: any = null;

  // 2. Cari berdasarkan userGtkId dari akun
  if (userGtkId.value && list.length > 0) {
    myRecord = list.find((g: any) =>
      Number(g.id) === Number(userGtkId.value) ||
      String(g.id) === String(userGtkId.value) ||
      Number(g.ID) === Number(userGtkId.value) ||
      String(g.ID) === String(userGtkId.value) ||
      String(g.gtk_id) === String(userGtkId.value) ||
      String(g.peg_id || g.PegID) === String(userGtkId.value)
    );
  }

  // 3. Fallback cari berdasarkan username / email / peg_id / nuptk akun
  if (!myRecord && list.length > 0) {
    try {
      const userData = getUserData();
      const identity = (userData?.email || "").trim().toLowerCase();
      if (identity) {
        myRecord = list.find((g: any) =>
          (g.email && String(g.email).trim().toLowerCase() === identity) ||
          (g.Email && String(g.Email).trim().toLowerCase() === identity) ||
          (g.peg_id && String(g.peg_id).trim().toLowerCase() === identity) ||
          (g.PegID && String(g.PegID).trim().toLowerCase() === identity) ||
          (g.nuptk && String(g.nuptk).trim().toLowerCase() === identity) ||
          (g.NUPTK && String(g.NUPTK).trim().toLowerCase() === identity)
        );
      }
    } catch {}
  }

  // 4. Fallback cari berdasarkan kecocokan nama display akun
  if (!myRecord && userDisplayName.value && list.length > 0) {
    const cleanDisplay = userDisplayName.value.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (cleanDisplay) {
      myRecord = list.find((g: any) => {
        const gName = (g.nama_lengkap || g.title || g.NamaLengkap || g.nama || "")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        return gName && (gName === cleanDisplay || gName.includes(cleanDisplay) || cleanDisplay.includes(gName));
      });
    }
  }

  // 5. Fallback untuk role kepala_madrasah jika belum terhubung gtk_id
  if (!myRecord && userRole.value === "kepala_madrasah" && list.length > 0) {
    myRecord = list.find((g: any) => {
      const tugas = String(g.Tugas || g.tugas || "").toLowerCase();
      return tugas.includes("kepala madrasah") || tugas.includes("kamad");
    });
  }

  // Jika data GTK ditemukan, periksa nilai jenis kelaminnya
  const recordGender = parseGtkGender(myRecord);
  if (recordGender) return recordGender;

  // Fallback panggilan kehormatan (kata utuh) jika akun belum terhubung dengan data GTK
  const name = (userDisplayName.value || "").toLowerCase();
  if (/\b(ibu|bu|hj\.?|hajjah|dra\.?|ustadzah|ustazah)\b/i.test(name)) {
    return "wanita";
  }

  return "pria";
});

const activeIllustrationGender = computed<"pria" | "wanita">(() => {
  // Untuk admin: ilustrasi bergilir ganti (rotasi pria / wanita)
  if (userRole.value === "admin" || isAdmin.value) {
    return adminRotatingGender.value;
  }

  // Untuk guru: sesuaikan dengan jenis kelamin data akun guru
  return teacherGender.value;
});

const userRoleLabel = computed<string>(() => {
  const r = userRole.value;
  if (r === "admin") return "Admin";
  if (r === "guru") return "Guru";
  if (r === "kepala_madrasah") return "Kepala Madrasah";
  return r;
});

const currentFormattedDate = computed<string>(() => {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

const NAMA_HARI_MAP: string[] = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const namaHariIni = computed<string>(() => {
  return NAMA_HARI_MAP[new Date().getDay()];
});

const todayStr = computed<string>(() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
});

const { currentAcademicYear } = useAcademicYear();

const sortedClasses = computed<any[]>(() => {
  return [...(kelasData.value || [])].sort((a, b) => {
    const levelA = Number(a.tingkat) || 0;
    const levelB = Number(b.tingkat) || 0;
    if (levelA !== levelB) return levelA - levelB;
    const nameA = a.nama_kelas || a.id_kelas || "";
    const nameB = b.nama_kelas || b.id_kelas || "";
    return nameA.localeCompare(nameB, undefined, { numeric: true });
  });
});

const classSelectOptions = computed(() => [
  { label: "-- Semua Kelas --", value: "" },
  ...sortedClasses.value.map((k: any) => ({
    label: k.nama_kelas || k.id_kelas,
    value: k.id_kelas,
  })),
]);

// =============================================
// MODAL 1: Cek Tanggal Belum Kirim Absen
// =============================================
const showMissingModal = ref<boolean>(false);

const openMissingModal = async (): Promise<void> => {
  try {
    await initMasterData();
    await checkWaliKelasStatus();
  } catch (err) {
    console.error("Gagal memuat data pendukung modal belum kirim absen:", err);
  }
  showMissingModal.value = true;
};

// =============================================
// MODAL 2: Jadwal Hari Ini
// =============================================
const showScheduleModal = ref<boolean>(false);
const scheduleSelectedClass = ref<string>("");

const todayScheduleList = computed<any[]>(() => {
  const schedules = jadwalData.value || [];
  const hariIni = namaHariIni.value;

  let filtered = schedules.filter((sch: any) => {
    const schHari = String(sch.hari || "").trim();
    return schHari.toLowerCase() === hariIni.toLowerCase();
  });

  // Guru: hanya tampilkan jadwal guru tersebut
  if (userRole.value === "guru" && userGtkId.value) {
    filtered = filtered.filter((sch: any) => {
      const gId = sch.guru_id || sch.guruId || sch.guru;
      return String(gId) === String(userGtkId.value);
    });
  }

  // Admin filter by class
  if ((userRole.value === "admin" || userRole.value === "kepala_madrasah") && scheduleSelectedClass.value) {
    filtered = filtered.filter((sch: any) => {
      const cId = sch.kelas_id || sch.kelasId || sch.kelas;
      return cId === scheduleSelectedClass.value;
    });
  }

  // Sort by jam_ke
  return filtered.sort((a: any, b: any) => {
    const jamA = Number(a.jam_ke || a.jamKe || 0);
    const jamB = Number(b.jam_ke || b.jamKe || 0);
    if (jamA !== jamB) return jamA - jamB;
    const kelasA = String(a.kelas_id || a.kelasId || a.kelas || "");
    const kelasB = String(b.kelas_id || b.kelasId || b.kelas || "");
    return kelasA.localeCompare(kelasB, undefined, { numeric: true });
  });
});

const getKelasName = (id?: any): string => {
  if (!id) return "-";
  const kelas = (kelasData.value || []).find((k: any) => (k.id_kelas || k.idKelas) === id);
  return kelas ? (kelas.nama_kelas || kelas.namaKelas || id) : id;
};

const getMapelName = (id?: any, sch?: any): string => {
  if (!id) return sch?.nama_mapel || sch?.mapel || "-";
  const mapel = (kurikulumData.value || []).find((m: any) => m.id === Number(id));
  return mapel ? (mapel.nama_mapel || mapel.namaMapel) : (sch?.nama_mapel || `Mapel ID: ${id}`);
};

const getGuruName = (id?: any, sch?: any): string => {
  if (!id) return sch?.nama_guru || sch?.guru || "-";
  const guru = (gtkData.value || []).find((g: any) => g.id === Number(id));
  return guru ? (guru.nama_lengkap || guru.namaLengkap) : (sch?.nama_guru || `Guru ID: ${id}`);
};

const openTodayScheduleModal = async (): Promise<void> => {
  scheduleSelectedClass.value = "";
  showScheduleModal.value = true;
  try {
    await initMasterData();
    await loadJadwal("jadwal_pelajaran");
    await loadKurikulum("kurikulum");
  } catch (err) {
    console.error("Gagal memuat data pendukung modal jadwal:", err);
  }
};

const goToInputAbsensiToday = (classId: string): void => {
  showScheduleModal.value = false;
  navigateTo({ path: "/absensi/siswa", query: { tanggal: todayStr.value, kelas_id: classId } });
};

const goToJadwalCetak = (): void => {
  showScheduleModal.value = false;
  navigateTo("/jadwal/cetak");
};

// =============================================
// Helpers: Wali Kelas detection
// =============================================
function cleanName(name?: string): string {
  if (!name) return "";
  let cleaned = name.split(",")[0];
  cleaned = cleaned.replace(/^(h\.|hj\.|dra\.|drs\.|prof\.|dr\.)\s+/gi, "");
  return cleaned.replace(/\./g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

const checkWaliKelasStatus = async (): Promise<void> => {
  if (userRole.value !== "guru" || !userGtkId.value) return;
  try {
    const gtkList = gtkData.value || [];
    const myRecord = gtkList.find((g: any) =>
      g.id === userGtkId.value || String(g.id) === String(userGtkId.value)
    );
    if (!myRecord) return;

    const namaGuru = myRecord.nama_lengkap || myRecord.title || myRecord.NamaLengkap || "";
    const classes = kelasData.value || [];

    const myClass = classes.find((c: any) => {
      const cWali = c.wali_kelas || c.waliKelas || c["Wali Kelas"] || "";
      const myPegId = myRecord.peg_id || myRecord.PegID || myRecord["Peg ID"];
      const myId = myRecord.id;
      const matchName = cleanName(cWali) === cleanName(namaGuru);
      const matchPegId = String(cWali).trim() === String(myPegId).trim();
      const matchId = String(cWali).trim() === String(myId).trim();
      return matchId || matchPegId || matchName;
    });

    if (myClass) {
      isWaliKelas.value = true;
      waliKelasClassId.value = myClass.id_kelas || myClass.idKelas;
    }
  } catch (err) {
    console.error("Gagal validasi status wali kelas:", err);
  }
};

// =============================================
// CRUD Modal states (existing)
// =============================================
const showModal = ref<boolean>(false);
const modalMode = ref<"create" | "edit">("create");
const editingItem = ref<Record<string, any>>({});

const announcementFields = [
  {
    key: "title",
    label: "Judul Pengumuman",
    required: true,
    placeholder: "Masukkan judul pengumuman",
  },
  {
    key: "content",
    label: "Isi Pengumuman",
    type: "textarea",
    required: true,
    placeholder: "Tulis isi pengumuman...",
  },
  {
    key: "date",
    label: "Tanggal",
    required: true,
    placeholder: "Contoh: 22 Mei 2026",
  },
  {
    key: "tag",
    label: "Tag / Kategori",
    required: true,
    type: "select",
    options: [
      { label: "Penting", value: "Penting" },
      { label: "Info", value: "Info" },
      { label: "Update", value: "Update" },
    ],
  },
  {
    key: "tagColor",
    label: "Warna Tag",
    required: true,
    type: "select",
    options: [
      { label: "Merah (Penting)", value: "bg-red-500/20 text-red-400 border-red-500/30" },
      { label: "Hijau (Info)", value: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
      { label: "Biru (Update)", value: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
      { label: "Kuning / Amber (Peringatan)", value: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
    ],
  },
];

const openCreateModal = (): void => {
  modalMode.value = "create";
  editingItem.value = {
    title: "",
    content: "",
    date: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    tag: "Info",
    tagColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  };
  showModal.value = true;
};

const openEditModal = (item: any): void => {
  modalMode.value = "edit";
  editingItem.value = {
    id: item.id,
    title: item.title || "",
    content: item.content || "",
    date: item.date || "",
    tag: item.tag || "",
    tagColor: item.tagColor || "",
  };
  showModal.value = true;
};

const handleFormSubmit = async (formData: any): Promise<void> => {
  let success = false;
  if (modalMode.value === "create") {
    success = await createItem(formData);
  } else {
    const id = editingItem.value.id;
    success = await updateItem(id, formData);
  }
  if (success) {
    showModal.value = false;
  }
};

const handleDelete = (item: any): void => {
  deleteItem(item.id, `pengumuman "${item.title}"`);
};

const loadMyProfileGtk = async (sessionKey: string): Promise<void> => {
  if (myProfileCache.value && myProfileCache.value.key === sessionKey) {
    myProfileGtk.value = myProfileCache.value.gtk;
    return;
  }

  const token = getToken();
  if (!token) return;

  try {
    const res = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "get-my-profile" }),
    });

    if (!res.ok) return;
    const result = await res.json();
    if (result?.gtk) {
      const normalized = normalizeGtkData([result.gtk]);
      const gtkRow = normalized[0] || result.gtk;
      myProfileGtk.value = gtkRow;
      myProfileCache.value = { key: sessionKey, gtk: gtkRow };
      if (!userGtkId.value && gtkRow.id) {
        userGtkId.value = Number(gtkRow.id);
      }
    }
  } catch {
    // Abaikan, gunakan fallback master data_gtk
  }
};

// =============================================
// Lifecycle
// =============================================
onMounted(async () => {
  const data = getUserData();
  if (data) {
    userDisplayName.value = data.displayName || "";
    userRole.value = data.role || "";
  } else {
    userDisplayName.value = localStorage.getItem("user-displayName") || "";
    userRole.value = localStorage.getItem("user-role") || "";
  }

  const gId = getGtkId();
  userGtkId.value = gId ? parseInt(gId) : null;

  const sessionKey = `${userRole.value}:${data?.userId || ""}:${data?.email || userDisplayName.value}:${userGtkId.value || ""}`;
  if (userRole.value && userRole.value !== "admin") {
    loadMyProfileGtk(sessionKey);
  }

  loadData("Pengumuman");
  initMasterData().catch(() => {});
});
</script>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}

.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Modal transition */
.modal-fade-enter-active {
  transition: opacity 0.2s ease;
}

.modal-fade-leave-active {
  transition: opacity 0.15s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
