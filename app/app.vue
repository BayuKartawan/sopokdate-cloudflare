<template>
  <div class="theme-bg">
    <NuxtLoadingIndicator :height="3" color="linear-gradient(to right, #34d399 0%, #059669 100%)" :throttle="100" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <!-- Scroll To Top (Inlined) -->
    <button
      v-show="isScrollVisible"
      @click="scrollToTop"
      class="fixed bottom-20 right-6 z-50 p-2.5 rounded-full shadow-lg transition-all duration-200 border theme-border theme-bg-surface text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 lg:bottom-6 cursor-pointer focus:outline-hidden"
      aria-label="Kembali ke atas"
    >
      <ArrowUp class="w-5 h-5" />
    </button>

    <!-- Toast Notification (Inlined) -->
    <Teleport to="body">
      <div
        class="fixed top-4 inset-x-4 max-w-sm mx-auto sm:inset-x-auto sm:right-5 sm:top-5 sm:max-w-md w-full z-99999 pointer-events-none"
        aria-live="polite"
        aria-atomic="false"
      >
        <TransitionGroup name="toast" tag="div" class="flex flex-col gap-2.5">
          <div
            v-for="toast in toasts"
            :key="toast.id"
            :class="[
              'relative flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border shadow-xl backdrop-blur-md pointer-events-auto overflow-hidden transition-all bg-white/95 dark:bg-slate-900/95',
              toast.type === 'success'
                ? 'border-emerald-500/30 dark:border-emerald-500/40'
                : toast.type === 'failure' || toast.type === 'error'
                ? 'border-red-500/30 dark:border-red-500/40'
                : toast.type === 'warning'
                ? 'border-amber-500/30 dark:border-amber-500/40'
                : 'border-blue-500/30 dark:border-blue-500/40'
            ]"
            role="alert"
          >
            <!-- Toast Icon -->
            <div class="shrink-0 mt-0.5">
              <div
                v-if="toast.type === 'success'"
                class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"
              >
                <CheckCircle2 class="w-4.5 h-4.5" />
              </div>
              <div
                v-else-if="toast.type === 'failure' || toast.type === 'error'"
                class="w-7 h-7 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center"
              >
                <CircleX class="w-4.5 h-4.5" />
              </div>
              <div
                v-else-if="toast.type === 'warning'"
                class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center"
              >
                <TriangleAlert class="w-4.5 h-4.5" />
              </div>
              <div
                v-else
                class="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center"
              >
                <Info class="w-4.5 h-4.5" />
              </div>
            </div>

            <!-- Toast Content -->
            <p class="flex-1 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug pt-0.5">
              {{ toast.message }}
            </p>

            <!-- Close Button -->
            <button
              class="p-1 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              @click="removeToast(toast.id)"
              aria-label="Tutup"
            >
              <X class="w-4 h-4" />
            </button>

            <!-- Progress Bar -->
            <div
              :class="[
                'toast-progress-bar absolute bottom-0 left-0 h-0.5 rounded-b-xl',
                toast.type === 'success'
                  ? 'bg-emerald-500'
                  : toast.type === 'failure' || toast.type === 'error'
                  ? 'bg-red-500'
                  : toast.type === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-blue-500'
              ]"
              :style="{ animationDuration: `${toast.timeout}ms` }"
            ></div>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>

    <!-- Confirm Dialog (Inlined) -->
    <Teleport to="body">
      <Transition name="confirm">
        <div
          v-if="isConfirmVisible"
          class="fixed inset-0 z-10000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="confirmCancel"
        >
          <div
            class="relative w-full max-w-sm rounded-2xl border theme-border theme-bg-surface p-6 shadow-2xl text-center overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <!-- Dynamic Contextual Icon -->
            <div
              :class="[
                'mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border mb-4',
                confirmType === 'danger'
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                  : confirmType === 'warning'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
              ]"
            >
              <Trash2 v-if="confirmType === 'danger'" class="w-6 h-6" aria-hidden="true" />
              <TriangleAlert v-else-if="confirmType === 'warning'" class="w-6 h-6" aria-hidden="true" />
              <CheckCircle2 v-else class="w-6 h-6" aria-hidden="true" />
            </div>

            <!-- Title & Message -->
            <h2 id="confirm-dialog-title" class="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2">
              {{ confirmTitle }}
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
              {{ confirmMessage }}
            </p>

            <!-- Actions using BaseButton -->
            <div class="flex items-center gap-3 justify-center">
              <BaseButton
                :text="confirmCancelText"
                variant="secondary"
                size="md"
                class="flex-1 justify-center"
                @click="confirmCancel"
              />
              <BaseButton
                :text="confirmOkText"
                :variant="confirmType === 'danger' ? 'danger' : (confirmType === 'warning' ? 'warning' : 'primary')"
                size="md"
                class="flex-1 justify-center"
                @click="confirmOk"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Loading Overlay (Inlined) -->
    <Teleport to="body">
      <Transition name="loading">
        <div
          v-if="isLoadingVisible"
          class="fixed inset-0 z-10001 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div
            class="flex flex-col items-center gap-3.5 p-6 sm:p-7 rounded-2xl border theme-border theme-bg-surface shadow-2xl max-w-xs w-full text-center"
          >
            <Loader2 class="w-10 h-10 text-emerald-600 dark:text-emerald-400 animate-spin" />
            <p
              v-if="loadingMessage"
              class="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed"
            >
              {{ loadingMessage }}
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import {
  ArrowUp,
  CheckCircle2,
  CircleX,
  TriangleAlert,
  Info,
  Trash2,
  X,
  Loader2,
} from "lucide-vue-next";
import { useToast, useConfirm, useLoading } from "~/composables/ui/useFeedback";
import BaseButton from "~/components/ui/BaseButton.vue";

const { toasts, remove: removeToast } = useToast();
const {
  isVisible: isConfirmVisible,
  title: confirmTitle,
  message: confirmMessage,
  okText: confirmOkText,
  cancelText: confirmCancelText,
  type: confirmType,
  confirmOk,
  confirmCancel,
} = useConfirm();
const { isVisible: isLoadingVisible, message: loadingMessage } = useLoading();

const isScrollVisible = ref<boolean>(false);
const handleScroll = (): void => {
  isScrollVisible.value = window.scrollY > 200;
};
const scrollToTop = (): void => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
/* Toast Progress Animation */
.toast-progress-bar {
  animation: progress-shrink linear forwards;
  transform-origin: left;
}

@keyframes progress-shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}

/* Toast Transitions */
.toast-enter-active {
  transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-leave-active {
  transition: all 0.2s ease-in;
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-12px) scale(0.94);
}

.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

.toast-move {
  transition: transform 0.25s ease;
}

/* Confirm Transitions */
.confirm-enter-active {
  transition: all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.confirm-leave-active {
  transition: all 0.16s ease-in;
}

.confirm-enter-from {
  opacity: 0;
  transform: scale(0.92);
}

.confirm-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

/* Loading Transitions */
.loading-enter-active,
.loading-leave-active {
  transition: opacity 0.2s ease;
}

.loading-enter-from,
.loading-leave-to {
  opacity: 0;
}
</style>
