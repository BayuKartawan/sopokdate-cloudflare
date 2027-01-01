// middleware/auth.global.ts
// Global middleware untuk guard rute SPA.
// Keamanan sesungguhnya ditegakkan oleh HttpOnly cookie bertanda tangan HS256 di server.
import { useMenuConfig } from "~/composables/ui/useMenuConfig";

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;

  const requiresAuth = to.meta.requiresAuth !== false;
  const requiredRole = to.meta.role as string | string[] | undefined;

  try {
    const currentUser = getCurrentUser();

    // 1. Jika user sudah login tapi mencoba akses /login, redirect ke home
    if (to.path === "/login" && currentUser) {
      return navigateTo("/");
    }

    // 2. Logika untuk rute yang memerlukan otentikasi
    if (requiresAuth) {
      if (!currentUser) {
        return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
      }

      if (requiredRole) {
        const userRole = getUserRole(currentUser.email);
        const hasAccess = Array.isArray(requiredRole)
          ? requiredRole.includes(userRole || "")
          : userRole === requiredRole;

        if (!hasAccess) {
          alert("Anda tidak memiliki akses ke halaman ini.");
          return navigateTo("/");
        }
      }

      const userRoleForAccess = getUserRole(currentUser.email);
      if (userRoleForAccess && userRoleForAccess !== "admin" && to.path !== "/") {
        const { hasRouteAccess } = useMenuConfig();
        if (!hasRouteAccess(to.path, userRoleForAccess)) {
          alert("Anda tidak memiliki akses ke halaman ini.");
          return navigateTo("/");
        }
      }
    }
  } catch {
    clearUserAndRole();
    return navigateTo("/login");
  }
});

// --- Helper Functions ---

const userRoleCache = new Map<string, string>();
const ROLE_STORAGE_KEY = "user-role";

interface UserProfile {
  email: string;
  role: string;
  gtkId: any;
  userId: any;
}

/**
 * Cek metadata user lokal & masa berlaku sesi.
 * Validasi kriptografis selalu dilakukan oleh server pada setiap API call.
 */
function getCurrentUser(): UserProfile | null {
  const expiry = localStorage.getItem("sessionExpiry");
  const rawUserData = localStorage.getItem("user-data");

  if (!expiry || !rawUserData) {
    return null;
  }

  const expiryTime = parseInt(expiry, 10);
  if (!Number.isFinite(expiryTime) || Date.now() >= expiryTime) {
    clearUserAndRole();
    return null;
  }

  try {
    const data = JSON.parse(rawUserData);
    if (!data?.email || !data?.role) {
      clearUserAndRole();
      return null;
    }

    return {
      email: data.email,
      role: data.role,
      gtkId: data.gtkId || null,
      userId: data.userId || null,
    };
  } catch {
    clearUserAndRole();
    return null;
  }
}

function getUserRole(email?: string | null): string | null {
  if (!email) return null;

  if (userRoleCache.has(email)) {
    return userRoleCache.get(email)!;
  }

  const roleFromLocalStorage = localStorage.getItem(ROLE_STORAGE_KEY);
  if (roleFromLocalStorage) {
    userRoleCache.set(email, roleFromLocalStorage);
    return roleFromLocalStorage;
  }

  return null;
}

export function clearUserAndRole(): void {
  userRoleCache.clear();
  localStorage.removeItem(ROLE_STORAGE_KEY);
  localStorage.removeItem("user-token");
  localStorage.removeItem("user-data");
  localStorage.removeItem("user-displayName");
  localStorage.removeItem("user-gtk-id");
  localStorage.removeItem("user-id");
  localStorage.removeItem("sessionExpiry");
  localStorage.removeItem("user-menu-akses");
}
