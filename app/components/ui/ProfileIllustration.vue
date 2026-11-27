<template>
  <div
    class="relative w-full h-full flex items-center justify-center select-none"
    :class="[interactive ? 'cursor-pointer' : '']"
    @click="handleClick"
  >
    <Transition name="fade-illustration" mode="out-in">
      <ProfileLineartWanita
        v-if="isWanita"
        key="wanita"
        class="w-full h-full object-contain"
        v-bind="$attrs"
      />
      <ProfileLineartPria
        v-else
        key="pria"
        class="w-full h-full object-contain"
        v-bind="$attrs"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import ProfileLineartPria from "./ProfileLineartPria.vue";
import ProfileLineartWanita from "./ProfileLineartWanita.vue";

const props = defineProps({
  gender: {
    type: String,
    default: "pria",
  },
  interactive: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits<{
  (e: "toggle", newGender: "pria" | "wanita"): void;
  (e: "update:gender", newGender: "pria" | "wanita"): void;
}>();

const currentGender = ref<string>(props.gender || "pria");

watch(
  () => props.gender,
  (val) => {
    if (val) {
      currentGender.value = val;
    }
  },
  { immediate: true },
);

const isWanita = computed(() => {
  const g = (currentGender.value || "").toLowerCase();
  return g === "wanita" || g === "perempuan" || g === "p" || g === "female";
});

const handleClick = () => {
  if (!props.interactive) return;
  const next = isWanita.value ? "pria" : "wanita";
  currentGender.value = next;
  emit("toggle", next);
  emit("update:gender", next);
};
</script>

<style scoped>
.fade-illustration-enter-active,
.fade-illustration-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-illustration-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.fade-illustration-leave-to {
  opacity: 0;
  transform: scale(1.05);
}
</style>
