<template>
  <Teleport to="body">
    <!-- Backdrop Overlay -->
    <Transition name="fade">
      <div v-if="isOpen" @click="close" class="fixed inset-0 bg-black/50 z-30 lg:hidden" aria-label="Tutup menu"></div>
    </Transition>

    <!-- Floating Sheet Modal (Above Navbar) -->
    <Transition name="slide-up">
      <div
        v-if="isOpen"
        class="fixed inset-x-3 bottom-21 max-w-sm sm:max-w-md mx-auto max-h-[74dvh] z-50 flex flex-col rounded-3xl border theme-border theme-bg-surface shadow-2xl lg:hidden overflow-hidden"
      >
        <!-- Drag Handle Pill -->
        <div class="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 mb-1 shrink-0"></div>

        <!-- Header: Centered Title with Close Button -->
        <div class="flex items-center justify-between px-5 pt-1 pb-2.5 shrink-0 border-b theme-border">
          <span class="text-sm font-semibold tracking-tight theme-text-heading">Menu Sopokdate</span>
          <button
            type="button"
            @click="close"
            class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 theme-text-muted hover:theme-text transition-colors cursor-pointer"
            aria-label="Tutup menu"
            title="Tutup menu"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Scrollable Content -->
        <div class="grow overflow-y-auto overscroll-contain px-4 pt-3 pb-4 scrollbar-none">
          <!-- Global Period Switcher -->
          <div class="mb-4">
            <PeriodSwitcher />
          </div>

          <!-- Grouped Menu Items (with children) -->
          <div
            v-for="(group, groupIndex) in groupedMenuItems"
            :key="group.label"
            :class="groupIndex > 0 ? 'mt-5' : 'mt-1'"
          >
            <!-- Group Header -->
            <div class="flex items-center gap-2 px-1 mb-2.5">
              <component
                :is="group.icon"
                v-if="group.icon"
                class="w-3.5 h-3.5"
                :class="[
                  isParentActive(group)
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'theme-text-muted'
                ]"
              />
              <span
                class="text-[11px] font-bold uppercase tracking-wider"
                :class="[
                  isParentActive(group)
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'theme-text-muted'
                ]"
              >
                {{ group.label }}
              </span>
              <div
                class="flex-1 h-px ml-1"
                :class="[
                  isParentActive(group)
                    ? 'bg-emerald-500/25 dark:bg-emerald-500/30'
                    : 'bg-slate-200 dark:bg-slate-800'
                ]"
              ></div>
            </div>

            <!-- Children Grid -->
            <div class="grid grid-cols-3 gap-2">
              <template v-for="child in group.children" :key="child.to">
                <NuxtLink
                  v-if="!(currentUserRole === 'guru' && (child.to === '/akademik/gtk' || child.label === 'Guru Tendik' || child.to === '/profile' || child.label === 'Profil Saya'))"
                  :to="child.to"
                  @click="handleNavClick"
                  class="flex flex-col items-center justify-center rounded-2xl p-2.5 sm:p-3 transition-transform duration-150 active:scale-95 select-none min-h-21 border"
                  :class="[
                    isActiveRoute(child.to)
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 shadow-xs'
                      : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800/80'
                  ]"
                >
                  <div
                    class="w-9 h-9 rounded-xl flex items-center justify-center mb-1.5"
                    :class="[
                      isActiveRoute(child.to)
                        ? childIconMeta(child).activeBg
                        : 'bg-white dark:bg-slate-800 border theme-border shadow-2xs'
                    ]"
                  >
                    <component
                      :is="childIconMeta(child).icon"
                      class="w-4 h-4"
                      :class="[
                        isActiveRoute(child.to)
                          ? childIconMeta(child).activeColor
                          : 'theme-text-secondary'
                      ]"
                    />
                  </div>
                  <span
                    class="text-[11px] font-medium text-center leading-tight line-clamp-2"
                    :class="[
                      isActiveRoute(child.to)
                        ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'theme-text-secondary'
                    ]"
                  >
                    {{ child.label }}
                  </span>
                </NuxtLink>
              </template>
            </div>
          </div>

          <!-- Bottom Spacer -->
          <div class="h-2"></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, watch, markRaw } from "vue";
import { useMenuConfig } from "~/composables/ui/useMenuConfig.js";
import PeriodSwitcher from "~/components/layout/PeriodSwitcher.vue";
import {
  // Akun icons
  KeyRound,
  ShieldCheck,
  UserCog,
  UserCircle,
  Building,
  // Akademik icons
  UserCheck,
  GraduationCap,
  Users,
  Award,
  BookMarked,
  ArrowLeftRight,
  // Jadwal icons
  BookOpen,
  Clock,
  CalendarPlus,
  Printer,
  CalendarClock,
  ClipboardCheck,
  // Absensi icons
  CalendarDays,
  ClipboardList,
  BarChart3,
  CheckSquare,
  // Literasi Siswa icons
  BookOpenText,
  Target,
  PieChart,
  // EDM icons
  Settings,
  FileEdit,
  FileBarChart,
  // Pustaka / Madrasah icons
  Building2,
  FolderOpen,
  AppWindow,
  FileUp,
  // Dokumen icons
  FileText,
  Medal,
  BookCopy,
  Camera,
  // Keuangan icons
  Banknote,
  Receipt,
  StickyNote,
  // Persuratan icons
  Inbox,
  Send,
  Mails,
  X,
} from "lucide-vue-next";

interface MenuItemChild {
  to?: string;
  label: string;
  icon?: any;
}

interface MenuItem {
  to?: string;
  label: string;
  icon?: any;
  children?: MenuItemChild[];
}

interface IconMeta {
  icon: any;
  activeColor: string;
  activeBg: string;
}

// --- Props & Emits ---
const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
});

const emit = defineEmits<{
  (e: "close"): void;
}>();

// --- Composables & Config ---
const route = useRoute();
const { menuItems, getCurrentUserRole } = useMenuConfig();
const currentUserRole = computed(() => getCurrentUserRole());

// --- Child icon mapping ---
// Maps child item labels to specific icons and accent colors for visual distinction
const childIconMap: Record<string, IconMeta> = {
  // Akun (Violet)
  "Profil Saya": { icon: markRaw(UserCircle), activeColor: "text-violet-600 dark:text-violet-400", activeBg: "bg-violet-500/15 dark:bg-violet-500/20" },
  "Akun Sopokdate": { icon: markRaw(KeyRound), activeColor: "text-violet-600 dark:text-violet-400", activeBg: "bg-violet-500/15 dark:bg-violet-500/20" },
  "Akun GTK": { icon: markRaw(ShieldCheck), activeColor: "text-violet-600 dark:text-violet-400", activeBg: "bg-violet-500/15 dark:bg-violet-500/20" },
  "Akun Madrasah": { icon: markRaw(Building), activeColor: "text-violet-600 dark:text-violet-400", activeBg: "bg-violet-500/15 dark:bg-violet-500/20" },
  "Pengelola Akses": { icon: markRaw(UserCog), activeColor: "text-violet-600 dark:text-violet-400", activeBg: "bg-violet-500/15 dark:bg-violet-500/20" },

  // Akademik (Sky)
  "Guru Tendik": { icon: markRaw(UserCheck), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },
  "Siswa": { icon: markRaw(Users), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },
  "Buku Induk": { icon: markRaw(BookMarked), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },
  "Rombel": { icon: markRaw(GraduationCap), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },
  "Alumni": { icon: markRaw(Award), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },
  "Mutasi": { icon: markRaw(ArrowLeftRight), activeColor: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-500/15 dark:bg-sky-500/20" },

  // Jadwal (Amber)
  "Kurikulum": { icon: markRaw(BookOpen), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },
  "Alokasi Jam": { icon: markRaw(Clock), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },
  "Buat Jadwal": { icon: markRaw(CalendarPlus), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },
  "Cetak Jadwal": { icon: markRaw(Printer), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },
  "Jadwal Ujian": { icon: markRaw(CalendarClock), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },
  "Administrasi Ujian": { icon: markRaw(ClipboardCheck), activeColor: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-500/15 dark:bg-amber-500/20" },

  // Absensi (Teal)
  "Kalender Pendidikan": { icon: markRaw(CalendarDays), activeColor: "text-teal-600 dark:text-teal-400", activeBg: "bg-teal-500/15 dark:bg-teal-500/20" },
  "Absensi Siswa": { icon: markRaw(ClipboardList), activeColor: "text-teal-600 dark:text-teal-400", activeBg: "bg-teal-500/15 dark:bg-teal-500/20" },
  "Rekap Absensi": { icon: markRaw(BarChart3), activeColor: "text-teal-600 dark:text-teal-400", activeBg: "bg-teal-500/15 dark:bg-teal-500/20" },
  "Asesmen": { icon: markRaw(CheckSquare), activeColor: "text-teal-600 dark:text-teal-400", activeBg: "bg-teal-500/15 dark:bg-teal-500/20" },

  // Literasi Siswa (Purple)
  "Data Literasi": { icon: markRaw(BookOpenText), activeColor: "text-purple-600 dark:text-purple-400", activeBg: "bg-purple-500/15 dark:bg-purple-500/20" },
  "Target Literasi": { icon: markRaw(Target), activeColor: "text-purple-600 dark:text-purple-400", activeBg: "bg-purple-500/15 dark:bg-purple-500/20" },
  "Rekap Literasi": { icon: markRaw(PieChart), activeColor: "text-purple-600 dark:text-purple-400", activeBg: "bg-purple-500/15 dark:bg-purple-500/20" },

  // EDM (Blue)
  "Pengaturan": { icon: markRaw(Settings), activeColor: "text-blue-600 dark:text-blue-400", activeBg: "bg-blue-500/15 dark:bg-blue-500/20" },
  "Pengisian EDM": { icon: markRaw(FileEdit), activeColor: "text-blue-600 dark:text-blue-400", activeBg: "bg-blue-500/15 dark:bg-blue-500/20" },
  "Rekap Pengisian": { icon: markRaw(FileBarChart), activeColor: "text-blue-600 dark:text-blue-400", activeBg: "bg-blue-500/15 dark:bg-blue-500/20" },

  // Pustaka / Madrasah (Rose)
  "Data Madrasah": { icon: markRaw(Building2), activeColor: "text-rose-600 dark:text-rose-400", activeBg: "bg-rose-500/15 dark:bg-rose-500/20" },
  "Berkas Madrasah": { icon: markRaw(FolderOpen), activeColor: "text-rose-600 dark:text-rose-400", activeBg: "bg-rose-500/15 dark:bg-rose-500/20" },
  "Aplikasi Madrasah": { icon: markRaw(AppWindow), activeColor: "text-rose-600 dark:text-rose-400", activeBg: "bg-rose-500/15 dark:bg-rose-500/20" },
  "Kirim Soal & Kisi": { icon: markRaw(FileUp), activeColor: "text-rose-600 dark:text-rose-400", activeBg: "bg-rose-500/15 dark:bg-rose-500/20" },

  // Buat Dokumen (Indigo)
  "Sertifikat": { icon: markRaw(Medal), activeColor: "text-indigo-600 dark:text-indigo-400", activeBg: "bg-indigo-500/15 dark:bg-indigo-500/20" },
  "Sampul": { icon: markRaw(BookCopy), activeColor: "text-indigo-600 dark:text-indigo-400", activeBg: "bg-indigo-500/15 dark:bg-indigo-500/20" },
  "Cetak Pas Foto": { icon: markRaw(Camera), activeColor: "text-indigo-600 dark:text-indigo-400", activeBg: "bg-indigo-500/15 dark:bg-indigo-500/20" },

  // Persuratan (Cyan)
  "Surat": { icon: markRaw(FileText), activeColor: "text-cyan-600 dark:text-cyan-400", activeBg: "bg-cyan-500/15 dark:bg-cyan-500/20" },
  "Surat Masuk & Keluar": { icon: markRaw(Mails), activeColor: "text-cyan-600 dark:text-cyan-400", activeBg: "bg-cyan-500/15 dark:bg-cyan-500/20" },
  "Surat Masuk": { icon: markRaw(Inbox), activeColor: "text-cyan-600 dark:text-cyan-400", activeBg: "bg-cyan-500/15 dark:bg-cyan-500/20" },
  "Surat Keluar": { icon: markRaw(Send), activeColor: "text-cyan-600 dark:text-cyan-400", activeBg: "bg-cyan-500/15 dark:bg-cyan-500/20" },

  // Keuangan BOS (Emerald)
  "Penerimaan Honor": { icon: markRaw(Banknote), activeColor: "text-emerald-600 dark:text-emerald-400", activeBg: "bg-emerald-500/15 dark:bg-emerald-500/20" },
  "Kuitansi": { icon: markRaw(Receipt), activeColor: "text-emerald-600 dark:text-emerald-400", activeBg: "bg-emerald-500/15 dark:bg-emerald-500/20" },
  "Nota": { icon: markRaw(StickyNote), activeColor: "text-emerald-600 dark:text-emerald-400", activeBg: "bg-emerald-500/15 dark:bg-emerald-500/20" },
};

const defaultIconMeta: IconMeta = { icon: markRaw(FileText), activeColor: "text-emerald-600 dark:text-emerald-400", activeBg: "bg-emerald-500/15 dark:bg-emerald-500/20" };

const childIconMeta = (child: MenuItemChild): IconMeta => {
  if (child.icon) {
    return {
      icon: child.icon,
      activeColor: "text-emerald-600 dark:text-emerald-400",
      activeBg: "bg-emerald-500/15 dark:bg-emerald-500/20",
    };
  }
  return childIconMap[child.label] || defaultIconMeta;
};

// --- Computed ---
const groupedMenuItems = computed<MenuItem[]>(() => {
  return menuItems.value.filter((item: MenuItem) => item.children && item.children.length > 0);
});

// --- Helper Functions ---
const activeChildPath = computed(() => {
  const currentPath = route.path;
  if (currentPath === "/") return "/";

  const allPaths: string[] = [];
  menuItems.value?.forEach((item: MenuItem) => {
    if (item.to) allPaths.push(item.to);
    if (item.children) {
      item.children.forEach((c) => {
        if (c.to) allPaths.push(c.to);
      });
    }
  });

  const exactMatch = allPaths.find((p) => p !== "/" && p === currentPath);
  if (exactMatch) return exactMatch;

  const prefixMatches = allPaths
    .filter((p) => p !== "/" && currentPath.startsWith(p + "/"))
    .sort((a, b) => b.length - a.length);

  return prefixMatches[0] || null;
});

const isActiveRoute = (toPath?: string): boolean => {
  if (!toPath) return false;
  return activeChildPath.value === toPath;
};

const isParentActive = (menuItem: MenuItem): boolean => {
  if (!menuItem.children) return false;
  return menuItem.children.some((child) => isActiveRoute(child.to));
};

// --- Methods & Actions ---
const close = () => {
  emit("close");
};

const handleNavClick = () => {
  close();
};

// Scroll Lock when open to prevent background scrolling
watch(
  () => props.isOpen,
  (newVal: boolean) => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = newVal ? "hidden" : "";
  }
);

onUnmounted(() => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = "";
});
</script>

<style scoped>
/* Slide-up transition */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease;
  will-change: transform, opacity;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translate3d(0, 16px, 0);
  opacity: 0;
}

/* Backdrop fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Tap highlight and focus fixes */
a,
button {
  -webkit-tap-highlight-color: transparent;
  outline: none;
}

/* Hide scrollbar */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}

.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Line clamp utility */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
