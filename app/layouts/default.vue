<template>
  <div>
    <!-- Navigation components (conditional based on login status) -->
    <template v-if="isLoggedIn">
      <!-- Navbar (Khusus Mobile Floating Dock) -->
      <Navbar v-if="isMobileView" :isSidebarOpen="isSidebarOpen" @toggleSidebar="toggleSidebar" @closeSidebar="closeSidebar"
        class="transition-all duration-300" />

      <!-- Sidebar (Desktop) -->
      <Sidebar v-if="!isMobileView" :isSidebarOpen="isSidebarOpen" :isCollapsed="isSidebarCollapsed"
        @toggleCollapse="toggleSidebarCollapse" @closeSidebar="closeSidebar" />

      <!-- Mobile Menu Modal (Mobile) -->
      <MobileMenuModal v-else :isOpen="isSidebarOpen" @close="closeSidebar" />
    </template>

    <!-- Main content -->
    <main :class="[
      isLoggedIn ? 'pt-0 pb-16 lg:pt-0 lg:pb-0 safe-area-main' : '',
      {
        'lg:pl-64': isSidebarOpen && !isSidebarCollapsed && !isMobileView && isLoggedIn,
        'lg:pl-16': isSidebarOpen && isSidebarCollapsed && !isMobileView && isLoggedIn,
      },
    ]" class="grow transition-all duration-300 min-h-screen">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useAuth } from "~/composables/auth/useAuth";

import Navbar from "~/components/layout/Navbar.vue";
import Sidebar from "~/components/layout/Sidebar.vue";
import MobileMenuModal from "~/components/layout/MobileMenuModal.vue";

interface User {
  email: string;
  role: string;
}

const router = useRouter();
const { logoutDirect, isTokenValid, decodeJWT, resetAllLocalStorage, refreshMenuAccess } =
  useAuth();

// --- State
const user = ref < User | null > (null);
const isSidebarOpen = ref < boolean > (false);
const isMobileView = ref < boolean > (false);
const isSidebarCollapsed = ref < boolean > (false);

const toggleSidebarCollapse = (): void => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
  if (typeof window !== "undefined") {
    localStorage.setItem("sidebar-collapsed", String(isSidebarCollapsed.value));
  }
};

// --- Computed Properties
const isLoggedIn = computed < boolean > (() => !!user.value);

// --- Functions

/**
 * Check apakah user sedang login dengan validasi JWT
 */
const checkUserAuth = (): void => {
  const token = localStorage.getItem("user-token");

  if (!token) {
    user.value = null;
    return;
  }

  // Validasi token dengan decode JWT
  if (isTokenValid()) {
    const payload = decodeJWT(token);

    if (payload) {
      // Set user dari JWT payload
      user.value = {
        email: payload.sub,
        role: payload.role,
      };
    } else {
      user.value = null;
    }
  } else {
    user.value = null;
  }
};

/**
 * Check session expiry dan logout jika expired
 */
const checkSessionExpiry = (): boolean => {
  const userToken = localStorage.getItem("user-token");
  const expiryTime = localStorage.getItem("sessionExpiry");

  if (userToken && expiryTime && Date.now() > parseInt(expiryTime, 10)) {
    logoutDirect(router);
    user.value = null;
    return false;
  }

  return true;
};

/**
 * Check last visit and reset storage if > 1 week
 */
const checkLastVisit = (): boolean => {
  const lastVisit = localStorage.getItem("lastVisit");
  const currentTime = Date.now();
  const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;

  if (lastVisit) {
    const timeDiff = currentTime - parseInt(lastVisit, 10);
    if (timeDiff > thirtyDaysInMs) {
      resetAllLocalStorage();
      window.location.reload();
      return false;
    }
  }

  // Update last visit
  localStorage.setItem("lastVisit", currentTime.toString());
  return true;
};

/**
 * Check viewport size untuk responsive sidebar
 */
const checkViewport = (): void => {
  isMobileView.value = window.innerWidth < 1024;
  isSidebarOpen.value = !isMobileView.value;
};

/**
 * Toggle sidebar open/close
 */
const toggleSidebar = (): void => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

/**
 * Close sidebar (untuk mobile)
 */
const closeSidebar = (): void => {
  isSidebarOpen.value = false;
};

/**
 * Handle window resize
 */
const handleResize = (): void => {
  checkViewport();
  if (isMobileView.value && isSidebarOpen.value) {
    closeSidebar();
  } else if (!isMobileView.value && !isSidebarOpen.value) {
    isSidebarOpen.value = true;
  }
};

// --- Lifecycle Hooks

onMounted(() => {
  // 0. Check last visit (1 week inactivity reset)
  const isVisitValid = checkLastVisit();
  if (!isVisitValid) return;

  // 1. Check session expiry dulu
  const isSessionValid = checkSessionExpiry();

  if (!isSessionValid) {
    // Jika session expired, stop execution
    return;
  }

  // 2. Check user authentication dengan JWT
  checkUserAuth();

  // 3. Check viewport & collapsed state
  checkViewport();
  if (typeof window !== "undefined") {
    const savedCollapsed = localStorage.getItem("sidebar-collapsed");
    if (savedCollapsed !== null) {
      isSidebarCollapsed.value = savedCollapsed === "true";
    }
  }

  // 4. Add resize listener
  window.addEventListener("resize", handleResize);

  // 5. Re-check auth on route changes and refresh menu access
  const stopWatchRoute = router.afterEach(() => {
    checkUserAuth();
    refreshMenuAccess();
    if (isMobileView.value && isSidebarOpen.value) {
      closeSidebar();
    }
  });

  // 6. Listen to storage events (untuk multi-tab logout sync)
  const handleStorageChange = (e: StorageEvent): void => {
    if (e.key === "user-token" && !e.newValue) {
      user.value = null;
      router.push("/login");
    } else if (e.key === "user-token" && e.newValue) {
      checkUserAuth();
    }
  };
  window.addEventListener("storage", handleStorageChange);

  // 7. Initial menu access refresh
  refreshMenuAccess(true);

  // Cleanup on unmount
  onUnmounted(() => {
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("storage", handleStorageChange);
    stopWatchRoute();
  });
});
</script>
