<template>
  <!-- Floating Dock Header / Navbar Container (Khusus Mobile) -->
  <header
    class="fixed z-40 transition-all duration-300 ease-in-out bottom-3 inset-x-3 max-w-sm sm:max-w-md mx-auto rounded-3xl border theme-border theme-bg-surface shadow-2xl lg:hidden"
    :class="isNavbarVisible ? 'translate-y-0' : 'translate-y-28'"
  >
    <!-- MOBILE VIEW (Floating Dock with Beranda, Akun, Menu) -->
    <div class="flex items-center justify-around gap-1 p-1.5 h-15">
      <!-- 1. Beranda -->
      <NuxtLink
        to="/"
        @click="handleHomeClick"
        class="flex-1 flex flex-col items-center justify-center py-1 px-2 rounded-2xl border transition-all duration-200 active:scale-95 select-none"
        :class="isHomeActive
          ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs'
          : 'border-transparent theme-text-secondary hover:theme-text hover:bg-slate-100 dark:hover:bg-slate-800/80'"
        aria-label="Beranda"
      >
        <Home class="w-5 h-5 transition-transform duration-200" :class="{ 'scale-110': isHomeActive }" />
        <span class="text-[10px] sm:text-[11px] leading-tight mt-0.5 font-medium">Beranda</span>
      </NuxtLink>

      <!-- 2. Akun (with dropdown) -->
      <div class="flex-1 relative flex justify-center" ref="mobileUserDropdownRef">
        <button
          type="button"
          @click="toggleUserDropdown"
          class="w-full flex flex-col items-center justify-center py-1 px-2 rounded-2xl border transition-all duration-200 active:scale-95 select-none cursor-pointer"
          :class="isUserDropdownOpen || isAccountRouteActive
            ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs'
            : 'border-transparent theme-text-secondary hover:theme-text hover:bg-slate-100 dark:hover:bg-slate-800/80'"
          aria-label="Menu Akun"
        >
          <UserCircle class="w-5 h-5 transition-transform duration-200" :class="{ 'scale-110': isUserDropdownOpen || isAccountRouteActive }" />
          <span class="text-[10px] sm:text-[11px] leading-tight mt-0.5 font-medium">Akun</span>
        </button>

        <!-- Mobile User Dropdown Popover -->
        <Transition name="dropdown-slide-up">
          <div
            v-if="isUserDropdownOpen"
            class="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-48 sm:w-52 rounded-2xl shadow-2xl border theme-border theme-bg-surface z-50 p-1.5"
          >
            <div class="flex flex-col gap-1">
              <!-- Profil Button (Khusus user selain admin) -->
              <NuxtLink
                v-if="userRole && userRole !== 'admin'"
                to="/profile"
                @click="isUserDropdownOpen = false"
                class="flex w-full items-center gap-3 px-3 py-2 rounded-xl border cursor-pointer transition-all duration-200 active:scale-95"
                :class="route.path === '/profile'
                  ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'border-transparent theme-text hover:bg-slate-100 dark:hover:bg-slate-800/80'"
                aria-label="Profil Saya"
              >
                <UserCircle class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span class="text-xs font-medium">Profil Saya</span>
              </NuxtLink>

              <!-- Tentang -->
              <NuxtLink
                to="/tentang"
                @click="isUserDropdownOpen = false"
                class="flex w-full items-center gap-3 px-3 py-2 rounded-xl border cursor-pointer transition-all duration-200 active:scale-95"
                :class="route.path === '/tentang'
                  ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'border-transparent theme-text hover:bg-slate-100 dark:hover:bg-slate-800/80'"
                aria-label="Tentang"
              >
                <Info class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span class="text-xs font-medium whitespace-nowrap">Tentang</span>
              </NuxtLink>

              <!-- Divider -->
              <div class="border-t theme-border-subtle my-0.5 mx-1"></div>

              <!-- Logout Button -->
              <button
                type="button"
                @click="handleLogout"
                class="flex w-full items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all duration-200 hover:bg-red-500/10 active:scale-95 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300"
                aria-label="Logout"
                :disabled="isLoggingOut"
              >
                <Loader2 v-if="isLoggingOut" class="w-5 h-5 animate-spin mx-auto" />
                <template v-else>
                  <SignOut class="w-5 h-5 transition-transform duration-200" />
                  <span class="text-xs font-medium">Keluar</span>
                </template>
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <!-- 3. Menu (Modal Toggle) -->
      <button
        type="button"
        @click="toggleSidebar"
        class="flex-1 flex flex-col items-center justify-center py-1 px-2 rounded-2xl border transition-all duration-200 active:scale-95 select-none cursor-pointer"
        :class="isSidebarOpen
          ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs'
          : 'border-transparent theme-text-secondary hover:theme-text hover:bg-slate-100 dark:hover:bg-slate-800/80'"
        :aria-label="isSidebarOpen ? 'Tutup Menu' : 'Buka Menu'"
      >
        <Menu v-if="!isSidebarOpen" class="w-5 h-5 transition-transform duration-200 hover:scale-105" />
        <X v-else class="w-5 h-5 transition-transform duration-200 rotate-90 scale-105" />
        <span class="text-[10px] sm:text-[11px] leading-tight mt-0.5 font-medium">
          {{ isSidebarOpen ? 'Tutup' : 'Menu' }}
        </span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import {
  Home,
  UserCircle,
  Menu,
  X,
  LogOut as SignOut,
  Loader2,
  Info,
} from "lucide-vue-next";
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useAuth } from "~/composables/auth/useAuth";
import { useNotiflix } from "~/composables/ui/useFeedback";

const router = useRouter();
const route = useRoute();
const { Notify, Loading, Confirm } = useNotiflix();
const { logout, isLoading: authLoading, getUserRole, getGtkId } = useAuth();

const isLoggingOut = ref(false);
const userRole = ref<string | null>("");
const gtkId = ref<string | number | null>(null);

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

// Props dan Emits untuk mobile menu modal
const props = defineProps({
  isSidebarOpen: {
    type: Boolean,
    required: true,
  },
});

const emit = defineEmits<{
  (e: "toggleSidebar"): void;
  (e: "closeSidebar"): void;
}>();

const toggleSidebar = () => {
  if (isUserDropdownOpen.value) {
    isUserDropdownOpen.value = false;
  }
  emit("toggleSidebar");
};

// Handle Home link click in mobile dock
const handleHomeClick = () => {
  if (isUserDropdownOpen.value) {
    isUserDropdownOpen.value = false;
  }
  if (props.isSidebarOpen) {
    emit("closeSidebar");
  }
};

// Active state for Home & Account routes
const isHomeActive = computed(() => route.path === "/");
const isAccountRouteActive = computed(() => route.path === "/profile" || route.path === "/tentang");

// User Dropdown State & Refs
const isUserDropdownOpen = ref(false);
const mobileUserDropdownRef = ref<HTMLDivElement | null>(null);

// Toggle user dropdown
const toggleUserDropdown = () => {
  if (props.isSidebarOpen) {
    emit("closeSidebar");
  }
  isUserDropdownOpen.value = !isUserDropdownOpen.value;
};

// Close dropdown when clicking outside
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node;
  const isInsideMobile = mobileUserDropdownRef.value?.contains(target);
  if (!isInsideMobile) {
    isUserDropdownOpen.value = false;
  }
};

// Close dropdown on route change
watch(
  () => route.path,
  () => {
    isUserDropdownOpen.value = false;
  }
);

const isNavbarVisible = ref(true);
let lastScrollY = 0;

const handleScroll = () => {
  if (window.innerWidth >= 1024) {
    isNavbarVisible.value = true;
    return;
  }

  const currentScrollY = window.scrollY;

  if (isUserDropdownOpen.value) {
    isUserDropdownOpen.value = false;
  }

  if (currentScrollY <= 10) {
    isNavbarVisible.value = true;
    lastScrollY = currentScrollY;
    return;
  }

  const diff = currentScrollY - lastScrollY;
  if (Math.abs(diff) > 10) {
    if (diff > 0) {
      isNavbarVisible.value = false;
    } else {
      isNavbarVisible.value = true;
    }
    lastScrollY = currentScrollY;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  window.addEventListener("scroll", handleScroll, { passive: true });
  userRole.value = getUserRole();
  gtkId.value = getGtkId();
  lastScrollY = window.scrollY;
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
/* Dropdown popover animation for mobile */
.dropdown-slide-up-enter-active,
.dropdown-slide-up-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-slide-up-enter-from,
.dropdown-slide-up-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px) scale(0.96);
}
</style>