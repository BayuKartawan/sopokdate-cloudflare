<template>
  <section class="min-h-screen flex flex-col items-center justify-center relative overflow-hidden theme-bg py-12 px-4">
    <!-- Ambient background glows -->
    <div class="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-teal-500/10 dark:bg-teal-500/15 blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-100 mx-auto relative z-10">
      <!-- Card Login -->
      <div class="rounded-2xl border theme-border theme-bg-surface p-6 sm:p-8 shadow-xl relative overflow-hidden backdrop-blur-xs transition-all duration-300">
        <div class="flex flex-col items-stretch gap-6">
          <!-- Branding Header -->
          <div class="text-center flex flex-col items-center">
            <div class="inline-flex p-3 rounded-2xl bg-linear-to-tr from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/20 shadow-xs mb-3">
              <LogoSopokdate class="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {{ appName }}
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Sistem Informasi &amp; Administrasi Madrasah
            </p>
          </div>

          <!-- Login Form -->
          <form id="loginForm" class="w-full flex flex-col gap-4" @submit.prevent="handleLogin">
            <!-- Username Input -->
            <div>
              <label for="email" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Username / Email
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <User class="w-4 h-4" />
                </span>
                <input
                  id="email"
                  v-model="email"
                  type="text"
                  required
                  autocomplete="username"
                  placeholder="Masukkan username atau NIP"
                  class="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <!-- Password Input -->
            <div>
              <label for="password" class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <Lock class="w-4 h-4" />
                </span>
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autocomplete="current-password"
                  placeholder="Masukkan password"
                  class="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 focus:outline-none cursor-pointer transition-colors"
                  aria-label="Toggle Password Visibility"
                  @click="togglePasswordVisibility"
                >
                  <IconEye v-if="!showPassword" class="h-4 w-4" />
                  <IconEyeSlash v-else class="h-4 w-4" />
                </button>
              </div>
            </div>

            <!-- Error Message -->
            <div
              v-if="errorMessage"
              class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 transition-all duration-300"
            >
              <p class="text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium flex items-center gap-2">
                <CircleX class="w-4 h-4 shrink-0 text-rose-500" />
                <span>{{ errorMessage }}</span>
              </p>
            </div>

            <!-- Submit Button -->
            <div class="mt-1">
              <button
                type="submit"
                :disabled="isLoading"
                class="w-full h-11 rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer flex items-center justify-center shadow-xs"
              >
                <span v-if="isLoading" class="flex items-center justify-center gap-2">
                  <Loader2 class="animate-spin h-4 w-4 text-white" />
                  <span>Memproses...</span>
                </span>
                <span v-else class="flex items-center justify-center gap-2">
                  <LogIn class="w-4 h-4" stroke-width="2" />
                  <span>Masuk ke Sistem</span>
                </span>
              </button>
            </div>

            <!-- Divider -->
            <div class="relative flex py-1 items-center">
              <div class="grow border-t theme-border"></div>
              <span class="shrink mx-3 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Atau
              </span>
              <div class="grow border-t theme-border"></div>
            </div>

            <!-- Barcode Login Trigger -->
            <div>
              <button
                type="button"
                class="w-full h-11 rounded-xl border theme-border hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-all duration-200 flex items-center justify-center cursor-pointer gap-2 active:scale-[0.98]"
                @click="openScanModal"
              >
                <ScanBarcode class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Scan Barcode / QR</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Footer Info -->
      <div class="mt-8 text-center text-xs text-slate-400 dark:text-slate-500 space-y-1">
        <p>© {{ new Date().getFullYear() }} {{ appName }} · Madrasah Digital</p>
      </div>
    </div>

    <!-- Barcode Scanner Modal with Teleport & Transition -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showScanModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          @click.self="closeScanModal"
        >
          <div
            class="border theme-border theme-bg-surface rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh] transition-all"
          >
            <!-- Modal Header -->
            <div class="flex items-center justify-between px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-800/40">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ScanBarcode class="w-4 h-4" />
                </span>
                <span>Masuk dengan Barcode / QR</span>
              </h3>
              <button
                type="button"
                class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Tutup Modal"
                @click="closeScanModal"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- Modal Content -->
            <div class="p-5 flex flex-col gap-4 items-center justify-center">
              <div
                class="relative w-full max-w-70 aspect-square overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-black flex items-center justify-center"
              >
                <div id="reader" class="w-full h-full"></div>
              </div>
              <p class="text-xs text-center text-slate-500 dark:text-slate-400 px-2 leading-relaxed">
                Posisikan QR Code atau Barcode pada kartu identitas di depan kamera.
              </p>
            </div>

            <!-- Modal Footer -->
            <div class="px-5 py-3 border-t theme-border flex justify-end bg-slate-50/50 dark:bg-slate-800/20">
              <BaseButton
                variant="outline"
                size="sm"
                text="Batal / Tutup"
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
import { ref, nextTick, onBeforeUnmount } from "vue";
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

// Inject tema dari runtimeConfig
const config = useRuntimeConfig();
const appName = config.public.appName || "Sopokdate";

// Membuat instance notiflix
const notiflixInstance = useNotiflix();

// Router instance
const router = useRouter();

// Menggunakan composable useAuth
const { login, isLoading, errorMessage } = useAuth();

// Form data
const email = ref<string>("");
const password = ref<string>("");
const showPassword = ref<boolean>(false);

// Scanner states
const showScanModal = ref<boolean>(false);
let html5QrcodeInstance: any = null;

// Toggle visibilitas password
const togglePasswordVisibility = (): void => {
  showPassword.value = !showPassword.value;
};

// Handle login form submission
const handleLogin = async (): Promise<void> => {
  try {
    await login(email.value, password.value, router, notiflixInstance.Notify);

    // Reset form setelah login sukses
    email.value = "";
    password.value = "";
  } catch {
    if (notiflixInstance && notiflixInstance.Notify) {
      notiflixInstance.Notify.failure("Terjadi kesalahan saat login");
    }
  }
};

// Scanner methods
const openScanModal = (): void => {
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
        qrbox: (width: number, height: number) => {
          return {
            width: Math.min(width * 0.8, 240),
            height: Math.min(height * 0.8, 240),
          };
        },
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
    if (notiflixInstance && notiflixInstance.Notify) {
      notiflixInstance.Notify.failure("Gagal mengakses kamera");
    }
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

const handleScanSuccess = async (decodedText: string): Promise<void> => {
  closeScanModal();

  let parsedEmail = "";
  let parsedPassword = "";

  try {
    const textTrimmed = decodedText.trim();
    if (textTrimmed.startsWith("{") && textTrimmed.endsWith("}")) {
      const data = JSON.parse(textTrimmed);
      parsedEmail = data.email || data.username || "";
      parsedPassword = data.password || "";
    } else {
      const separators = ["|", ":", ";", ","];
      let parts = [textTrimmed];

      for (const sep of separators) {
        if (textTrimmed.includes(sep)) {
          parts = textTrimmed.split(sep);
          break;
        }
      }

      if (parts.length >= 2) {
        parsedEmail = parts[0].trim();
        parsedPassword = parts[1].trim();
      }
    }
  } catch (e) {
    console.error("Gagal memproses barcode data:", e);
  }

  if (parsedEmail && parsedPassword) {
    email.value = parsedEmail;
    password.value = parsedPassword;

    if (notiflixInstance && notiflixInstance.Notify) {
      notiflixInstance.Notify.success(
        "Barcode berhasil terbaca, memproses login...",
      );
    }

    await handleLogin();
  } else {
    if (notiflixInstance && notiflixInstance.Notify) {
      notiflixInstance.Notify.failure("Format barcode tidak valid");
    }
  }
};

// Clean up scanner on unmount
onBeforeUnmount(() => {
  stopCameraScanner();
});
</script>

<style scoped>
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
