<template>
  <ResourceTable
    title="Berkas Madrasah"
    subtitle="Kumpulan berkas dokumen, panduan, format surat, dan arsip madrasah"
    tableName="Berkas"
    resourceType="berkas"
    emptyMessage="Tidak ada file atau berkas yang ditemukan"
    searchPlaceholder="Cari judul berkas, dokumen, atau tautan..."
    :initialVisibleCount="15"
    :breadcrumbs="[
      { label: 'Beranda', to: '/' },
      { label: 'Madrasah', to: '/madrasah/data' },
      { label: 'Berkas Madrasah' },
    ]"
  >
    <template #empty-icon>
      <FileX
        class="w-16 h-16 mx-auto mb-4 transition-colors duration-300 text-zinc-400 dark:text-zinc-600"
        stroke-width="1.5"
      />
    </template>
  </ResourceTable>
</template>

<script setup lang="ts">
import { FileX } from "lucide-vue-next";
import ResourceTable from "~/components/data/ResourceTable.vue";

definePageMeta({
  requiresAuth: true,
});

useHead({
  title: "Berkas Madrasah - Sopokdate",
  meta: [
    {
      name: "description",
      content: "Kumpulan berkas dokumen, panduan, format surat, dan arsip madrasah",
    },
  ],
});
</script>
