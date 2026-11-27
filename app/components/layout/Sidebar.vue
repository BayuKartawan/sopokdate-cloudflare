<template>
  <div>
    <!-- Overlay untuk mobile -->
    <div v-if="isSidebarOpen && isMobileView" @click="closeSidebar"
      class="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300" aria-label="Close sidebar"></div>

    <!-- Sidebar -->
    <aside
      :class="[
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'w-16' : 'w-64'
      ]"
      class="fixed left-0 top-0 h-full z-50 transform transition-all duration-300 ease-in-out flex flex-col border-r theme-border theme-bg-surface shadow-xs"
    >
      <!-- Header Sidebar: App Name + Hide/Show Toggle -->
      <div
        class="h-14 flex items-center shrink-0 border-b theme-border"
        :class="isCollapsed ? 'justify-center px-2' : 'justify-between px-4'"
      >
        <!-- App Name -->
        <span
          v-if="!isCollapsed"
          class="font-semibold text-sm truncate flex items-center gap-2 select-none theme-text-heading"
        >
          {{ appName || 'Sopokdate' }}
        </span>

        <!-- Hide/Show Sidebar Button -->
        <button
          type="button"
          @click="toggleCollapse"
          class="h-8 w-8 flex items-center justify-center rounded-lg transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 theme-text-secondary hover:theme-text cursor-pointer"
          :title="isCollapsed ? 'Tampilkan Sidebar Lengkap' : 'Ciutkan Sidebar (Hanya Ikon)'"
          aria-label="Toggle Sidebar Collapse"
        >
          <PanelLeftOpen v-if="isCollapsed" class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <PanelLeftClose v-else class="w-5 h-5 hover:text-emerald-500" />
        </button>
      </div>

      <!-- Menu Items dengan scroll -->
      <nav class="flex-1 overflow-hidden flex flex-col">
        <div
          class="py-3 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 dark:scrollbar-thumb-zinc-600 dark:hover:scrollbar-thumb-zinc-500"
          :class="isCollapsed ? 'px-2' : 'pl-3 pr-2'"
        >
          <ul class="space-y-0.5">
            <li v-for="menuItem in menuItems" :key="menuItem.to || menuItem.label">
              <!-- Menu tanpa dropdown -->
              <NuxtLink
                v-if="!menuItem.children"
                :to="menuItem.to"
                :class="getLinkClass(menuItem.to, 'flex rounded-xl')"
                :title="isCollapsed ? menuItem.label : undefined"
                @click="handleNavClick"
              >
                <component
                  :is="menuItem.icon"
                  v-if="menuItem.icon"
                  class="w-5 h-5 shrink-0"
                  :class="{ 'mr-3': !isCollapsed }"
                />
                <span v-if="!isCollapsed" class="truncate">{{ menuItem.label }}</span>
              </NuxtLink>

              <!-- Menu dengan dropdown -->
              <div v-else class="relative">
                <button
                  type="button"
                  @click="handleDropdownClick(menuItem)"
                  :class="[
                    'w-full flex transition-all duration-200 rounded-xl cursor-pointer',
                    isCollapsed ? 'justify-center px-0! py-2.5' : 'items-center px-3 py-2 text-left',
                    isParentActive(menuItem)
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-500/15'
                      : 'theme-text-secondary hover:theme-text hover:bg-slate-100/70 dark:hover:bg-slate-800/60',
                  ]"
                  :title="isCollapsed ? menuItem.label : undefined"
                >
                  <component
                    :is="menuItem.icon"
                    v-if="menuItem.icon"
                    class="w-5 h-5 shrink-0"
                    :class="{ 'mr-3': !isCollapsed }"
                  />
                  <span v-if="!isCollapsed" class="flex-1 truncate">{{ menuItem.label }}</span>

                  <ChevronRight
                    v-if="!isCollapsed"
                    :class="[
                      'w-4 h-4 transition-transform duration-200 shrink-0 ml-1',
                      openDropdowns.includes(menuItem.label) ? 'rotate-90' : '',
                    ]"
                  />
                </button>

                <!-- Submenu Dropdown (Hanya tampil saat expanded) -->
                <div
                  v-if="!isCollapsed && openDropdowns.includes(menuItem.label)"
                  class="relative ml-3.25 my-1 space-y-0.5"
                >
                  <!-- Garis Vertikal Presisi -->
                  <span
                    class="absolute left-2 top-1 bottom-1 w-0.5 bg-emerald-500/20 dark:bg-emerald-500/30 rounded-full"
                  />

                  <template v-for="childItem in menuItem.children" :key="childItem.to">
                    <NuxtLink
                      v-if="!(currentUserRole === 'guru' && (childItem.to === '/akademik/gtk' || childItem.label === 'Guru Tendik' || childItem.to === '/profile' || childItem.label === 'Profil Saya'))"
                      :to="childItem.to"
                      @click="handleSubNavClick"
                      :class="[
                        'relative group pl-7! rounded-xl inline-flex items-center px-3 py-2 transition-all duration-200 w-full text-xs sm:text-sm',
                        isActiveRoute(childItem.to)
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-500/15'
                          : 'theme-text-secondary hover:theme-text hover:bg-slate-100/60 dark:hover:bg-slate-800/50'
                      ]"
                    >
                      <!-- Ikon Titik Terhubung Sejajar Presisi Utuh (Tidak Terpotong) -->
                      <span
                        class="absolute left-2.25 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center justify-center w-3.5 h-3.5 rounded-full theme-bg-surface z-10"
                      >
                        <span
                          :class="[
                            'rounded-full transition-all duration-200',
                            isActiveRoute(childItem.to)
                              ? 'w-2 h-2 bg-emerald-500 ring-4 ring-emerald-500/20 scale-100'
                              : 'w-1.5 h-1.5 bg-gray-400 dark:bg-zinc-500 group-hover:bg-emerald-500 group-hover:scale-125'
                          ]"
                        />
                      </span>

                      <component :is="childItem.icon" v-if="childItem.icon" class="w-4 h-4 mr-2.5 shrink-0" />
                      <span class="truncate">{{ childItem.label }}</span>
                    </NuxtLink>
                  </template>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Bottom Section: Profil, Tentang, Keluar -->
      <div class="border-t theme-border p-2 shrink-0 space-y-1">
        <!-- Profil Saya (Khusus user selain admin) -->
        <NuxtLink
          v-if="userRole && userRole !== 'admin'"
          to="/profile"
          :class="[
            'flex rounded-xl transition-all duration-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 active:scale-95',
            isCollapsed ? 'justify-center px-0! py-2.5' : 'items-center gap-3 px-3 py-2',
            isActiveRoute('/profile')
              ? 'text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-500/15'
              : 'theme-text-secondary hover:theme-text'
          ]"
          :title="isCollapsed ? 'Profil Saya' : undefined"
          aria-label="Profil Saya"
        >
          <UserCircle class="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span v-if="!isCollapsed" class="text-xs font-medium truncate">Profil Saya</span>
        </NuxtLink>

        <!-- Tentang -->
        <NuxtLink
          to="/tentang"
          :class="[
            'flex rounded-xl transition-all duration-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 active:scale-95',
            isCollapsed ? 'justify-center px-0! py-2.5' : 'items-center gap-3 px-3 py-2',
            isActiveRoute('/tentang')
              ? 'text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-500/15'
              : 'theme-text-secondary hover:theme-text'
          ]"
          :title="isCollapsed ? 'Tentang' : undefined"
          aria-label="Tentang"
        >
          <Info class="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span v-if="!isCollapsed" class="text-xs font-medium truncate">Tentang</span>
        </NuxtLink>

        <!-- Divider tipis -->
        <div class="border-t theme-border my-1 mx-1"></div>

        <!-- Keluar / Logout -->
        <button
          type="button"
          @click="handleLogout"
          :class="[
            'w-full flex rounded-xl transition-all duration-200 hover:bg-rose-500/10 active:scale-95 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer',
            isCollapsed ? 'justify-center px-0! py-2.5' : 'items-center gap-3 px-3 py-2'
          ]"
          :title="isCollapsed ? 'Keluar' : undefined"
          :disabled="isLoggingOut"
          aria-label="Keluar"
        >
          <Loader2 v-if="isLoggingOut" class="w-5 h-5 animate-spin shrink-0 mx-auto" />
          <template v-else>
            <LogOut class="w-5 h-5 transition-transform duration-200 shrink-0" />
            <span v-if="!isCollapsed" class="text-xs font-medium truncate">Keluar</span>
          </template>
        </button>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import { useMenuConfig } from "~/composables/ui/useMenuConfig.js";
import { useAuth } from "~/composables/auth/useAuth";
import { useNotiflix } from "~/composables/ui/useFeedback";
import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle,
  Info,
  LogOut,
  Loader2,
} from "lucide-vue-next";

// --- Props & Emits ---
const props = defineProps({
  isSidebarOpen: {
    type: Boolean,
    required: true,
  },
  isCollapsed: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits<{
  (e: "closeSidebar"): void;
  (e: "toggleCollapse"): void;
}>();

// --- Composables & Config ---
const router = useRouter();
const route = useRoute();
const appName = useRuntimeConfig().public.appName;
const { menuItems, getCurrentUserRole } = useMenuConfig();
const { Notify, Loading, Confirm } = useNotiflix();
const { logout, isLoading: authLoading, getUserRole } = useAuth();

// --- State ---
const openDropdowns = ref<string[]>([]);
const isMobileView = ref<boolean>(false);
const isLoggingOut = ref(false);
const userRole = ref<string | null>("");

const currentUserRole = computed(() => getCurrentUserRole() || userRole.value);

// --- Logout ---
const handleLogout = () => {
  if (isLoggingOut.value || authLoading.value) return;

  logout({
    router,
    notiflix: { Notify, Loading, Confirm },
    onStart: () => {
      isLoggingOut.value = true;
    },
    onFinish: () => {
      isLoggingOut.value = false;
    },
  });
};

// --- Helper Functions ---
const activeChildPath = computed(() => {
  const currentPath = route.path;
  if (currentPath === "/") return "/";

  const allPaths: string[] = [];
  menuItems.value?.forEach((item: any) => {
    if (item.to) allPaths.push(item.to);
    if (item.children) {
      item.children.forEach((c: any) => {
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

const isParentActive = (menuItem: any): boolean => {
  if (!menuItem.children) return false;
  return menuItem.children.some((child: any) => isActiveRoute(child.to));
};

const getLinkClass = (toPath?: string, additionalClass: string = ""): string => {
  const baseClass =
    "inline-flex transition-all duration-200 outline-none focus:outline-none focus:ring-0 w-full";
  const paddingClass = props.isCollapsed
    ? "justify-center px-0! py-2.5"
    : "items-center px-3 py-2";
  const activeClass = isActiveRoute(toPath)
    ? "text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 dark:bg-emerald-500/15"
    : "theme-text-secondary hover:theme-text hover:bg-slate-100/70 dark:hover:bg-slate-800/60";
  return `${baseClass} ${paddingClass} ${activeClass} ${additionalClass}`;
};

// --- Methods & Actions ---
const closeSidebar = () => {
  emit("closeSidebar");
};

const toggleCollapse = () => {
  emit("toggleCollapse");
};

const toggleDropdown = (menuLabel: string) => {
  const index = openDropdowns.value.indexOf(menuLabel);
  if (index > -1) {
    openDropdowns.value = [];
  } else {
    openDropdowns.value = [menuLabel];
  }
};

const handleDropdownClick = (menuItem: any) => {
  if (props.isCollapsed) {
    emit("toggleCollapse");
    openDropdowns.value = [menuItem.label];
    return;
  }
  toggleDropdown(menuItem.label);
};

const autoExpandActiveDropdown = () => {
  if (!menuItems.value || props.isCollapsed) return;

  let activeMenuLabel: string | null = null;
  menuItems.value.forEach((menuItem: any) => {
    if (menuItem.children) {
      const hasActiveChild = menuItem.children.some((child: any) =>
        isActiveRoute(child.to),
      );
      if (hasActiveChild) {
        activeMenuLabel = menuItem.label;
      }
    }
  });

  if (activeMenuLabel) {
    openDropdowns.value = [activeMenuLabel];
  } else {
    openDropdowns.value = [];
  }
};

const checkViewport = () => {
  isMobileView.value = window.innerWidth < 1024;
};

const handleNavClick = () => {
  if (isMobileView.value) {
    emit("closeSidebar");
  }
};

const handleSubNavClick = () => {
  if (isMobileView.value) {
    emit("closeSidebar");
  }
};

// --- Watchers ---
watch(
  [() => route.path, () => menuItems.value],
  () => {
    autoExpandActiveDropdown();
  },
  { immediate: true, deep: true },
);

// --- Lifecycle Hooks ---
onMounted(() => {
  checkViewport();
  userRole.value = getUserRole();
  window.addEventListener("resize", checkViewport);
});

onUnmounted(() => {
  window.removeEventListener("resize", checkViewport);
});
</script>

<style scoped>
a {
  -webkit-tap-highlight-color: transparent;
}

a:focus {
  box-shadow: none;
}

/* Custom scrollbar untuk webkit browsers */
.scrollbar-thin::-webkit-scrollbar {
  width: 6px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb);
  border-radius: 3px;
}

.scrollbar-thin:hover::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb-hover);
}

/* Fallback untuk Firefox */
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-thumb) transparent;
}
</style>
