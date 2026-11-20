<template>
  <AccountTable
    title="Akun GTK"
    initialTable="AkunGtk"
    :breadcrumbs="breadcrumbs"
  />
</template>

<script setup lang="ts">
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
</script>
