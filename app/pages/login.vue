<template>
  <section class="min-h-screen flex flex-col items-center justify-center relative overflow-hidden theme-bg py-8 px-4 sm:px-6">
    <!-- Subtle ambient glow -->
    <div class="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-emerald-500/8 dark:bg-emerald-500/12 blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-40 -right-40 w-80 h-80 rounded-full bg-teal-500/8 dark:bg-teal-500/12 blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-97.5 mx-auto relative z-10">
      <!-- Login Card -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-7 shadow-lg transition-colors duration-200">
        <div class="flex flex-col gap-5">
          <!-- Branding Header -->
          <div class="text-center flex flex-col items-center">
            <div class="inline-flex p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-2.5">
              <LogoSopokdate class="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 class="text-xl font-bold tracking-tight theme-text-heading">
              {{ appName }}
            </h1>
            <p class="text-xs theme-text-muted mt-0.5">
              Sistem Informasi &amp; Administrasi Madrasah
            </p>
          </div>

          <!-- Login Form -->
          <form id="loginForm" class="w-full flex flex-col gap-3.5" @submit.prevent="handleLogin">
            <!-- Username Input -->
            <div>
              <label for="email" class="block text-xs font-medium theme-text-secondary mb-1">
                Username / NIP
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none theme-text-faint">
                  <User class="w-4 h-4" />
                </span>
                <input
                  id="email"
                  v-model="email"
                  type="text"
                  required
                  maxlength="128"
                  autocomplete="username"
                  placeholder="Masukkan username atau NIP"
                  class="w-full h-10.5 pl-9.5 pr-3 rounded-xl border theme-border-input theme-bg-input text-sm theme-text placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <!-- Password Input -->
            <div>
              <label for="password" class="block text-xs font-medium theme-text-secondary mb-1">
                Password
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none theme-text-faint">
                  <Lock class="w-4 h-4" />
                </span>
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  maxlength="256"
                  autocomplete="current-password"
                  placeholder="Masukkan password"
                  class="w-full h-10.5 pl-9.5 pr-9.5 rounded-xl border theme-border-input theme-bg-input text-sm theme-text placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  @keyup="handleCapsLock"
                  @keydown="handleCapsLock"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 theme-text-faint hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none cursor-pointer transition-colors"
                  aria-label="Toggle Password Visibility"
                  @click="togglePasswordVisibility"
                >
                  <IconEye v-if="!showPassword" class="h-4 w-4" />
                  <IconEyeSlash v-else class="h-4 w-4" />
                </button>
              </div>
              <p v-if="capsLockOn" class="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Caps Lock sedang aktif
              </p>
            </div>

            <!-- Error Message -->
            <div
              v-if="errorMessage"
              class="px-3 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60"
            >
              <p class="text-rose-700 dark:text-rose-400 text-xs font-medium flex items-start gap-2">
                <CircleX class="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <span>{{ errorMessage }}</span>
              </p>
            </div>

            <!-- Cloudflare Turnstile Widget (full-width & auto light/dark theme) -->
            <div
              v-if="turnstileSiteKey"
              class="turnstile-wrapper w-full min-h-16.25 flex items-center justify-center rounded-xl overflow-hidden"
            >
              <div ref="turnstileContainer" class="w-full"></div>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="isLoading || (Boolean(turnstileSiteKey) && !turnstileToken)"
              class="w-full h-10.5 rounded-xl px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer flex items-center justify-center shadow-xs"
            >
              <span v-if="isLoading" class="flex items-center justify-center gap-2">
                <Loader2 class="animate-spin h-4 w-4 text-white" />
                <span>Memproses...</span>
              </span>
              <span v-else class="flex items-center justify-center gap-2">
                <LogIn class="w-4 h-4" stroke-width="2" />
                <span>Masuk</span>
              </span>
            </button>

            <!-- Divider -->
            <div class="relative flex items-center py-0.5">
              <div class="grow border-t theme-border"></div>
              <span class="shrink mx-3 text-[10px] uppercase font-semibold tracking-wider theme-text-faint">
                Atau
              </span>
              <div class="grow border-t theme-border"></div>
            </div>

            <!-- Barcode Login Trigger -->
            <button
              type="button"
              :disabled="isLoading"
              class="w-full h-10.5 rounded-xl border theme-border hover:bg-slate-50 dark:hover:bg-slate-800/60 theme-text text-sm font-medium transition-all duration-150 flex items-center justify-center cursor-pointer gap-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
              @click="openScanModal"
            >
              <ScanBarcode class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Scan Barcode / QR</span>
            </button>
          </form>
        </div>
      </div>

      <!-- Footer Info -->
      <p class="mt-5 text-center text-[11px] theme-text-faint">
        © {{ new Date().getFullYear() }} {{ appName }} · Madrasah Digital
      </p>
    </div>

    <!-- Barcode Scanner Modal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showScanModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          @click.self="closeScanModal"
        >
          <div
            class="border theme-border theme-bg-surface rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]"
          >
            <!-- Modal Header -->
            <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border bg-slate-50/70 dark:bg-slate-800/40">
              <h3 class="text-sm font-semibold theme-text-heading flex items-center gap-2">
                <span class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ScanBarcode class="w-4 h-4" />
                </span>
                <span>Scan Barcode / QR</span>
              </h3>
              <button
                type="button"
                class="p-1.5 rounded-lg theme-text-faint hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Tutup Modal"
                @click="closeScanModal"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- Modal Content -->
            <div class="p-5 flex flex-col gap-3 items-center justify-center">
              <div
                class="relative w-full max-w-70 aspect-square overflow-hidden rounded-xl border theme-border bg-black flex items-center justify-center"
              >
                <div id="reader" class="w-full h-full"></div>
              </div>
              <p class="text-xs text-center theme-text-muted px-2 leading-relaxed">
                Posisikan QR Code token kartu identitas resmi di depan kamera.
              </p>
            </div>

            <!-- Modal Footer -->
            <div class="px-5 py-3 border-t theme-border flex justify-end bg-slate-50/50 dark:bg-slate-800/20">
              <BaseButton
                variant="outline"
                size="sm"
                text="Tutup"
                @click="closeScanModal"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { useAuth } from "~/composables/auth/useAuth";
import LogoSopokdate from "~/assets/logo-sopokdate.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import {
  User,
  Lock,
  Eye as IconEye,
  EyeOff as IconEyeSlash,
  Loader2,
  LogIn,
  CircleX,
  ScanBarcode,
  X,
} from "lucide-vue-next";

definePageMeta({
  layout: "auth",
  requiresAuth: false,
});

const config = useRuntimeConfig();
const appName = config.public.appName || "SopokDate";
const turnstileSiteKey = (config.public.turnstileSiteKey as string) || "";

const notiflixInstance = useNotiflix();
const router = useRouter();
const { login, loginQr, isLoading, errorMessage } = useAuth();

// Form data
const email = ref<string>("");
const password = ref<string>("");
const showPassword = ref<boolean>(false);
const capsLockOn = ref<boolean>(false);

// Turnstile state
const turnstileContainer = ref<HTMLElement | null>(null);
const turnstileToken = ref<string>("");
let turnstileWidgetId: string | null = null;
let colorSchemeMedia: MediaQueryList | null = null;

// Scanner states
const showScanModal = ref<boolean>(false);
let html5QrcodeInstance: any = null;
let isHandlingScan = false;

const togglePasswordVisibility = (): void => {
  showPassword.value = !showPassword.value;
};

const handleCapsLock = (event: KeyboardEvent): void => {
  capsLockOn.value = Boolean(event.getModifierState?.("CapsLock"));
};

const getResolvedTurnstileTheme = (): "dark" | "light" => {
  if (typeof window === "undefined") return "light";
  if (document.documentElement.classList.contains("dark")) return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const removeTurnstile = (): void => {
  const win = window as any;
  if (win.turnstile && turnstileWidgetId !== null) {
    try {
      win.turnstile.remove(turnstileWidgetId);
    } catch {
      // Ignore cleanup errors
    }
    turnstileWidgetId = null;
  }
  turnstileToken.value = "";
};

const resetTurnstile = (): void => {
  turnstileToken.value = "";
  const win = window as any;
  if (win.turnstile && turnstileWidgetId !== null) {
    try {
      win.turnstile.reset(turnstileWidgetId);
    } catch {
      // Ignore reset errors
    }
  }
};

const renderTurnstileWidget = (): void => {
  const win = window as any;
  if (!win.turnstile || !turnstileContainer.value) return;

  removeTurnstile();

  turnstileWidgetId = win.turnstile.render(turnstileContainer.value, {
    sitekey: turnstileSiteKey,
    theme: getResolvedTurnstileTheme(),
    size: "flexible",
    language: "id",
    callback: (token: string) => {
      turnstileToken.value = token;
    },
    "expired-callback": () => {
      turnstileToken.value = "";
    },
    "error-callback": () => {
      turnstileToken.value = "";
    },
  });
};

const mountTurnstile = (): void => {
  if (!turnstileSiteKey || !turnstileContainer.value) return;
  const win = window as any;

  if (win.turnstile) {
    renderTurnstileWidget();
    return;
  }

  const existingScript = document.querySelector(
    'script[src*="challenges.cloudflare.com/turnstile"]',
  );
  if (existingScript) {
    existingScript.addEventListener("load", renderTurnstileWidget, { once: true });
    return;
  }

  const script = document.createElement("script");
  script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  script.async = true;
  script.defer = true;
  script.onload = renderTurnstileWidget;
  document.head.appendChild(script);
};

const handleColorSchemeChange = (): void => {
  if (turnstileSiteKey) {
    renderTurnstileWidget();
  }
};

// Handle login form submission
const handleLogin = async (): Promise<void> => {
  try {
    const ok = await login(
      email.value,
      password.value,
      router,
      notiflixInstance.Notify,
      turnstileToken.value || null,
    );

    if (ok) {
      email.value = "";
      password.value = "";
    } else {
      resetTurnstile();
    }
  } catch {
    resetTurnstile();
    notiflixInstance?.Notify?.failure("Terjadi kesalahan saat login");
  }
};

// Scanner methods
const openScanModal = (): void => {
  if (isLoading.value) return;
  isHandlingScan = false;
  showScanModal.value = true;
  nextTick(() => {
    startCameraScanner();
  });
};

const closeScanModal = (): void => {
  stopCameraScanner();
  showScanModal.value = false;
};

const startCameraScanner = async (): Promise<void> => {
  try {
    const { Html5Qrcode } = await import("html5-qrcode");

    if (!html5QrcodeInstance) {
      html5QrcodeInstance = new Html5Qrcode("reader");
    }

    if (html5QrcodeInstance.isScanning) {
      return;
    }

    await html5QrcodeInstance.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: (width: number, height: number) => ({
          width: Math.min(width * 0.8, 240),
          height: Math.min(height * 0.8, 240),
        }),
      },
      (decodedText: string) => {
        handleScanSuccess(decodedText);
      },
      () => {
        // Quiet scanner verbose logs
      },
    );
  } catch (err) {
    console.error("Gagal memulai kamera scanner:", err);
    notiflixInstance?.Notify?.failure("Gagal mengakses kamera");
  }
};

const stopCameraScanner = async (): Promise<void> => {
  if (html5QrcodeInstance && html5QrcodeInstance.isScanning) {
    try {
      await html5QrcodeInstance.stop();
    } catch (err) {
      console.error("Gagal menghentikan kamera scanner:", err);
    }
  }
};

/**
 * Login QR aman menggunakan opaque token (prefix sqt_).
 * Kredensial plaintext (username|password / JSON) ditolak.
 */
const handleScanSuccess = async (decodedText: string): Promise<void> => {
  if (isHandlingScan || isLoading.value) return;
  isHandlingScan = true;
  closeScanModal();

  const textTrimmed = decodedText.trim();
  if (!textTrimmed.startsWith("sqt_") || textTrimmed.length > 200) {
    notiflixInstance?.Notify?.failure(
      "Format kode QR tidak didukung. Gunakan kartu QR token resmi terbaru.",
    );
    isHandlingScan = false;
    return;
  }

  notiflixInstance?.Notify?.success("Kode QR terbaca, memverifikasi token...");

  const ok = await loginQr(
    textTrimmed,
    router,
    notiflixInstance.Notify,
    turnstileToken.value || null,
  );
  if (!ok) {
    resetTurnstile();
  }
  isHandlingScan = false;
};

onMounted(() => {
  if (turnstileSiteKey) {
    mountTurnstile();
    if (window.matchMedia) {
      colorSchemeMedia = window.matchMedia("(prefers-color-scheme: dark)");
      colorSchemeMedia.addEventListener?.("change", handleColorSchemeChange);
    }
  }
});

onBeforeUnmount(() => {
  stopCameraScanner();
  if (colorSchemeMedia) {
    colorSchemeMedia.removeEventListener?.("change", handleColorSchemeChange);
  }
  removeTurnstile();
});
</script>

<style scoped>
.turnstile-wrapper :deep(iframe) {
  width: 100% !important;
  max-width: 100% !important;
  border-radius: 0.75rem;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
