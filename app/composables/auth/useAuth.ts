import { ref } from "vue";
import { clearUserAndRole } from "~/middleware/auth.global";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { clearSessionCache } from "~/composables/data/useTableData";
import { useMenuConfig } from "~/composables/ui/useMenuConfig";

interface UserData {
  email: string;
  displayName: string;
  role: string;
  gtkId: number | null;
  userId: number | null;
  loginTime: number;
}

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 jam (selaras dengan HttpOnly cookie)

export function isSafeInternalRedirect(target: unknown): target is string {
  return (
    typeof target === "string" &&
    target.startsWith("/") &&
    !target.startsWith("//") &&
    !target.includes("://")
  );
}

export function useAuth() {
  const isLoading = ref(false);
  const errorMessage = ref("");
  useNotiflix();
  const { setAllowedMenus } = useMenuConfig();

  const userDataCache = ref(
    new Map<string, { role: string; displayName: string }>(),
  );

  const isSessionExpired = (): boolean => {
    const expiry = localStorage.getItem("sessionExpiry");
    if (!expiry) return true;
    const expiryTime = parseInt(expiry, 10);
    return !Number.isFinite(expiryTime) || Date.now() >= expiryTime;
  };

  const isTokenValid = (): boolean => {
    return Boolean(localStorage.getItem("user-data")) && !isSessionExpired();
  };

  /**
   * Hanya simpan metadata tampilan non-sensitif di localStorage.
   * Token sesi asli disimpan di cookie HttpOnly oleh server (/api/auth-proxy).
   */
  const saveUserToStorage = ({
    email,
    role,
    displayName,
    gtkId,
    userId,
    expiresAt,
  }: {
    email: string;
    token?: string;
    role: string;
    displayName?: string | null;
    gtkId?: number | string | null;
    userId?: number | string | null;
    expiresAt?: string | number | null;
  }): void => {
    const finalDisplayName = displayName || email;

    // Pastikan tidak ada sisa token lama di localStorage
    localStorage.removeItem("user-token");

    localStorage.setItem(
      "user-data",
      JSON.stringify({
        email,
        displayName: finalDisplayName,
        role,
        gtkId: gtkId ? Number(gtkId) : null,
        userId: userId ? Number(userId) : null,
        loginTime: Date.now(),
      } as UserData),
    );
    localStorage.setItem("user-role", role);
    localStorage.setItem("user-displayName", finalDisplayName);

    if (gtkId) {
      localStorage.setItem("user-gtk-id", String(gtkId));
    }
    if (userId) {
      localStorage.setItem("user-id", String(userId));
    }

    const parsedExpiry =
      typeof expiresAt === "number"
        ? expiresAt
        : expiresAt
          ? new Date(expiresAt).getTime()
          : NaN;
    const expiryTime = Number.isFinite(parsedExpiry)
      ? parsedExpiry
      : Date.now() + SESSION_DURATION_MS;
    localStorage.setItem("sessionExpiry", String(expiryTime));
  };

  const clearUserStorage = (): void => {
    clearUserAndRole();
    clearSessionCache();
    setAllowedMenus(null);

    const sessionKeys = [
      "user-token",
      "user-data",
      "user-role",
      "user-displayName",
      "user-gtk-id",
      "user-id",
      "sessionExpiry",
      "user-menu-akses",
    ];

    sessionKeys.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
    userDataCache.value.clear();
  };

  const resetAllLocalStorage = (): void => {
    clearSessionCache();
    localStorage.clear();
    sessionStorage.clear();
    userDataCache.value.clear();
  };

  const getErrorMessage = (error: any): string => {
    let errorMsg = "Gagal login. Silakan coba lagi.";

    if (error?.message) {
      const msg = String(error.message).toLowerCase();

      if (
        msg.includes("email atau password salah") ||
        msg.includes("username atau password salah")
      ) {
        errorMsg = "Username atau password salah.";
      } else if (
        msg.includes("verifikasi keamanan") ||
        msg.includes("turnstile")
      ) {
        errorMsg = "Verifikasi keamanan gagal. Silakan coba lagi.";
      } else if (
        msg.includes("terlalu banyak percobaan") ||
        msg.includes("too many requests") ||
        msg.includes("429")
      ) {
        errorMsg =
          "Terlalu banyak percobaan login gagal. Silakan coba lagi dalam 15 menit.";
      } else if (msg.includes("unauthorized") || msg.includes("login gagal")) {
        errorMsg = "Username atau password salah.";
      } else if (msg.includes("network") || msg.includes("fetch")) {
        errorMsg = "Koneksi gagal. Periksa internet Anda.";
      } else if (msg.includes("timeout")) {
        errorMsg = "Waktu request habis. Coba lagi.";
      } else if (msg.includes("tidak aktif")) {
        errorMsg = "Akun tidak aktif. Hubungi admin.";
      } else {
        errorMsg = error.message;
      }
    }

    return errorMsg;
  };

  const redirectBasedOnRole = (router: any): void => {
    try {
      const route = router?.currentRoute?.value;
      const redirectParam = route?.query?.redirect;
      const target = isSafeInternalRedirect(redirectParam) ? redirectParam : "/";
      router.push(target);
    } catch {
      window.location.href = "/";
    }
  };

  const finalizeLogin = async (
    result: any,
    fallbackUsername: string,
    router?: any,
    Notify?: any,
  ): Promise<boolean> => {
    if (!result?.success || !result?.user) {
      throw new Error("Login gagal. Silakan coba lagi.");
    }

    const user = result.user;
    const username = user.username || fallbackUsername;
    const role = user.role || "guru";
    const displayName = user.display_name || username;

    saveUserToStorage({
      email: username,
      role,
      displayName,
      gtkId: user.gtk_id,
      userId: user.id,
      expiresAt: result.expiresAt,
    });

    userDataCache.value.set(username, { role, displayName });

    // Fetch akses menu dari database (cookie HttpOnly dikirim otomatis)
    try {
      const menuResponse = await fetch("/api/auth-proxy", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "get-my-menu-akses" }),
      });

      if (menuResponse.ok) {
        const menuResult = await menuResponse.json();
        if (menuResult.success && menuResult.allowed_menus) {
          setAllowedMenus(menuResult.allowed_menus);
        }
      }
    } catch (menuErr) {
      console.warn("Gagal memuat pengaturan akses menu:", menuErr);
    }

    Notify?.success?.(`Login berhasil, selamat datang ${displayName}!`, {
      timeout: 3000,
    });

    setTimeout(() => {
      redirectBasedOnRole(router);
    }, 600);

    return true;
  };

  /**
   * Login dengan username & password + verifikasi Turnstile
   */
  const login = async (
    username?: string,
    password?: string,
    router?: any,
    Notify?: any,
    turnstileToken?: string | null,
  ): Promise<boolean> => {
    isLoading.value = true;
    errorMessage.value = "";

    try {
      const cleanUsername = username?.trim() || "";
      if (!cleanUsername || !password) {
        throw new Error("Username dan password diperlukan");
      }

      const response = await fetch("/api/auth-proxy", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login",
          username: cleanUsername,
          password,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.statusMessage ||
            errData.error ||
            "Username atau password salah.",
        );
      }

      const result = await response.json();
      return await finalizeLogin(result, cleanUsername, router, Notify);
    } catch (err) {
      userDataCache.value.clear();
      const msg = getErrorMessage(err);
      errorMessage.value = msg;
      Notify?.failure?.(msg, {
        timeout: 4000,
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Login dengan opaque QR token (revocable, tanpa password plaintext)
   */
  const loginQr = async (
    qrToken: string,
    router?: any,
    Notify?: any,
    turnstileToken?: string | null,
  ): Promise<boolean> => {
    isLoading.value = true;
    errorMessage.value = "";

    try {
      const cleanToken = qrToken?.trim() || "";
      if (!cleanToken) {
        throw new Error("Format kode QR tidak valid");
      }

      const response = await fetch("/api/auth-proxy", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login-qr",
          qrToken: cleanToken,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.statusMessage ||
            errData.error ||
            "Kode QR tidak valid atau sudah dicabut.",
        );
      }

      const result = await response.json();
      return await finalizeLogin(result, "", router, Notify);
    } catch (err) {
      userDataCache.value.clear();
      const msg = getErrorMessage(err);
      errorMessage.value = msg;
      Notify?.failure?.(msg, {
        timeout: 4000,
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const revokeServerSession = async (): Promise<void> => {
    try {
      await fetch("/api/auth-proxy", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "logout" }),
      });
    } catch {
      // Tetap bersihkan state lokal meski server unreachable
    }
  };

  const logout = ({
    router,
    notiflix,
    onStart,
    onFinish,
  }: {
    router: any;
    notiflix: any;
    onStart?: () => void;
    onFinish?: () => void;
  }): void => {
    if (!notiflix || !notiflix.Confirm) {
      return;
    }

    notiflix.Confirm.show(
      "Konfirmasi Keluar",
      "Apakah Anda yakin ingin keluar?",
      "Ya, Keluar",
      "Batal",
      async () => {
        isLoading.value = true;
        onStart?.();

        try {
          notiflix.Loading?.standard?.("Sedang keluar...", {
            backgroundColor: "#18181b",
            messageColor: "#f4f4f5",
          });

          await revokeServerSession();
          clearUserStorage();

          notiflix.Loading?.remove?.();
          notiflix.Notify?.success?.("Berhasil keluar", {
            position: "right-top",
            timeout: 2000,
          });

          await router.push("/login");
        } catch {
          notiflix.Loading?.remove?.();
          notiflix.Notify?.failure?.("Gagal keluar, silakan coba lagi", {
            position: "right-top",
            timeout: 3000,
          });
        } finally {
          isLoading.value = false;
          onFinish?.();
        }
      },
      () => {},
    );
  };

  const logoutDirect = async (router: any, notiflix?: any): Promise<boolean> => {
    isLoading.value = true;

    try {
      notiflix?.Loading?.standard?.("Sedang keluar...", {
        backgroundColor: "#18181b",
        messageColor: "#f4f4f5",
      });

      await revokeServerSession();
      clearUserStorage();

      notiflix?.Loading?.remove?.();
      await router.push("/login");
      return true;
    } catch {
      notiflix?.Loading?.remove?.();
      notiflix?.Notify?.failure?.("Gagal keluar, silakan coba lagi", {
        position: "right-top",
        timeout: 3000,
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const getUserRole = (): string | null => {
    return localStorage.getItem("user-role");
  };

  const getUserData = (): UserData | null => {
    try {
      const userData = localStorage.getItem("user-data");
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  };

  const getGtkId = (): string | null => {
    return localStorage.getItem("user-gtk-id");
  };

  const getToken = (): string | null => {
    // Token disimpan di HttpOnly cookie sehingga tidak dapat dibaca JavaScript
    return null;
  };

  const clearError = (): void => {
    errorMessage.value = "";
  };

  const clearCache = (): void => {
    userDataCache.value.clear();
  };

  const isSessionValid = (): boolean => {
    return isTokenValid();
  };

  // --- Throttled refresh of menu access ---
  let _lastMenuRefresh = 0;
  const MENU_REFRESH_INTERVAL = 30_000;

  const refreshMenuAccess = async (force = false): Promise<void> => {
    const now = Date.now();
    if (!force && now - _lastMenuRefresh < MENU_REFRESH_INTERVAL) return;
    _lastMenuRefresh = now;

    try {
      if (!isSessionValid()) return;

      const response = await fetch("/api/auth-proxy", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "get-my-menu-akses" }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.allowed_menus) {
          setAllowedMenus(result.allowed_menus);
        }
      }
    } catch (err) {
      console.warn("Gagal refresh menu akses:", err);
    }
  };

  return {
    isLoading,
    errorMessage,

    login,
    loginQr,
    logout,
    logoutDirect,
    getUserRole,
    getUserData,
    getGtkId,
    getToken,
    saveUserToStorage,
    clearUserStorage,
    resetAllLocalStorage,

    getErrorMessage,
    redirectBasedOnRole,
    isTokenValid,
    isSessionValid,
    clearError,
    clearCache,
    refreshMenuAccess,
  };
}
