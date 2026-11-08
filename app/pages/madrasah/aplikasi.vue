<template>
  <ResourceTable
    title="Aplikasi Madrasah"
    subtitle="Kumpulan tautan aplikasi operasional dan portal layanan madrasah"
    tableName="Aplikasi"
    resourceType="aplikasi"
    emptyMessage="Tidak ada aplikasi yang ditemukan"
    searchPlaceholder="Cari nama aplikasi, layanan, atau tautan..."
    :initialVisibleCount="15"
    :breadcrumbs="[
      { label: 'Beranda', to: '/' },
      { label: 'Madrasah', to: '/madrasah/data' },
      { label: 'Aplikasi Madrasah' },
    ]"
  />
</template>

<script setup lang="ts">
import ResourceTable from "~/components/data/ResourceTable.vue";

definePageMeta({
  requiresAuth: true,
});

useHead({
  title: "Aplikasi Madrasah - Sopokdate",
  meta: [
    {
      name: "description",
      content: "Daftar tautan aplikasi operasional dan portal layanan madrasah",
    },
  ],
});
</script>
