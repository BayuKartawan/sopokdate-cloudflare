<template>
  <AccountTable
    title="Daftar Akun Madrasah"
    initialTable="Operator"
    :is-akun-madrasah="true"
    :breadcrumbs="breadcrumbs"
    showEmptyStateDetails
  />
</template>

<script setup lang="ts">
import AccountTable from "~/components/data/AccountTable.vue";

definePageMeta({
  requiresAuth: true,
  role: "admin",
});

interface Breadcrumb {
  label: string;
  to?: string;
}

const breadcrumbs: Breadcrumb[] = [
  { label: "Beranda", to: "/" },
  { label: "Akun", to: "/akun/madrasah" },
  { label: "Akun Madrasah" },
];
</script>
