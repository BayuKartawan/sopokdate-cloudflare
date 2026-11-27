<template>
  <AccountTable
    title="Akun GTK"
    initialTable="AkunGtk"
    :breadcrumbs="breadcrumbs"
    :hide-gtk-name="isGuru"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import AccountTable from "~/components/data/AccountTable.vue";

definePageMeta({
  requiresAuth: true,
  role: ["admin", "guru", "kepala_madrasah"],
});

interface Breadcrumb {
  label: string;
  to?: string;
}

const breadcrumbs: Breadcrumb[] = [
  { label: "Beranda", to: "/" },
  { label: "Akun", to: "/akun/gtk" },
  { label: "Akun GTK" },
];

const userRole = ref<string>("");
onMounted(() => {
  if (typeof window !== "undefined") {
    userRole.value = (localStorage.getItem("user-role") || "").toLowerCase().trim();
  }
});
const isGuru = computed(() => userRole.value === "guru");
</script>
