<!-- \src\views\madrasah\DataMadrasahView.vue -->
<template>
  <div class="min-h-screen">
    <div class="page-layout">
      <!-- dataMadrasah Section with New Layout -->
      <section>
        <div class="rounded-lg shadow-sm border overflow-hidden transition-all duration-300 theme-bg theme-border">
          <!-- Section Header -->
          <div class="px-6 md:px-8 py-6 transition-all duration-300 theme-bg-secondary">
            <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div class="flex items-center gap-3">
                <div>
                  <h2 class="text-2xl md:text-3xl theme-text-heading">Data Madrasah</h2>
                  <p class="text-sm mt-1 transition-colors duration-300 theme-text-secondary">
                    Kumpulan data madrasah dan informasi akreditasi
                  </p>
                </div>
              </div>

              <!-- Admin Actions -->
              <div v-if="isAdmin" class="flex items-center gap-2">
                <BaseButton text="Edit Data" title="Edit data madrasah" @click="openEditModal">
                  <template #icon>
                    <Pencil class="w-4 h-4" />
                  </template>
                </BaseButton>
              </div>
            </div>
          </div>

          <!-- dataMadrasah Content - New Layout Format -->
          <div class="p-6">
            <div v-if="dataMadrasah.length === 0" class="text-center py-12">
              <Database class="w-16 h-16 mx-auto mb-4 transition-colors duration-300 theme-text-muted"
                stroke-width="1.5" />
              <p class="transition-colors duration-300 theme-text-muted">
                Tidak ada data madrasah yang ditemukan
              </p>
            </div>

            <!-- New Layout using the template style -->
            <div v-else class="space-y-6">
              <div v-for="(item, index) in visibleDataMadrasahItems" :key="index"
                class="overflow-hidden transition-all duration-300">
                <div class="flow-root">
                  <dl class="text-sm transition-colors duration-300"> <!-- Dynamic Fields -->
                    <div v-for="(field, fieldIndex) in tableFields" :key="field.key"
                      class="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4 transition-colors duration-300"
                      :class="fieldIndex % 2 === 0 ? 'theme-bg' : 'theme-bg-secondary'">
                      <dt class="font-medium transition-colors duration-300 theme-text">
                        {{ field.label }}
                      </dt>
                      <dd
                        class="sm:col-span-2 transition-colors duration-300 theme-text-secondary cursor-pointer hover:text-emerald-500 select-all flex items-center justify-between sm:justify-start gap-2"
                        @click="copyToClipboard(item[field.key] || (field.key === 'website' ? item.link_web : '') || '-')" title="Klik untuk menyalin">
                        <span class="break-all">{{ item[field.key] || (field.key === 'website' ? item.link_web : null) || "-" }}</span>
                        <a v-if="field.key === 'website' && (item[field.key] || item.link_web)"
                          :href="formatUrl(item[field.key] || item.link_web)"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center text-emerald-500 hover:text-emerald-600 p-0.5"
                          title="Buka website di tab baru"
                          @click.stop>
                          <ExternalLink class="w-4 h-4" />
                        </a>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CRUD Modal -->
      <CrudModal :show="showModal" mode="edit" title="Edit Data Madrasah" :fields="madrasahFields"
        :initialData="editingItem" :isSaving="isSaving" @submit="handleFormSubmit" @close="showModal = false" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { Database, Pencil, ExternalLink } from "lucide-vue-next";
import { useTableData } from "~/composables/data/useTableData";
import { useCrud } from "~/composables/data/useCrud";
import { useNotiflix } from "~/composables/ui/useFeedback";
import CrudModal from "~/components/ui/CrudModal.vue";
import BaseButton from "~/components/ui/BaseButton.vue";

const { cardData: dataMadrasah, loadData, refreshData } = useTableData();
const { Notify } = useNotiflix();
const { isAdmin, isSaving, updateItem } = useCrud("data_madrasah", () =>
  refreshData("data_madrasah"),
);

const searchKeyword = ref({ dataGtk: "", dataMadrasah: "" });
const visibleCount = ref({ dataGtk: 4, dataMadrasah: 12 });

// CRUD Modal state
const showModal = ref(false);
const editingItem = ref({});

// Define table fields configuration
const tableFields = [
  { key: "madrasah", label: "Nama Madrasah" },
  { key: "nsm", label: "NSM" },
  { key: "npsn", label: "NPSN" },
  { key: "akreditasi", label: "Akreditasi" },
  { key: "nomor_akreditasi", label: "Nomor Akreditasi" },
  { key: "no_hp_kamad", label: "NoHp Kamad" },
  { key: "siap_id", label: "SiapID" },
  { key: "website", label: "Link Web Madrasah" },
];

// Field configuration for Madrasah edit form
const madrasahFields = [
  { key: "madrasah", label: "Nama Madrasah", required: true },
  { key: "nsm", label: "NSM" },
  { key: "npsn", label: "NPSN" },
  { key: "akreditasi", label: "Akreditasi" },
  { key: "nomor_akreditasi", label: "Nomor Akreditasi" },
  { key: "no_hp_kamad", label: "NoHp Kamad" },
  { key: "siap_id", label: "SiapID" },
  { key: "website", label: "Link Web Madrasah", placeholder: "https://minwpenyenggir.vercel.app" },
];

const openEditModal = () => {
  if (Array.isArray(dataMadrasah.value) && dataMadrasah.value.length > 0) {
    const item = dataMadrasah.value[0];
    editingItem.value = {
      _id: item.id || item._id,
      madrasah: item.madrasah || "",
      nsm: item.nsm || "",
      npsn: item.npsn || "",
      akreditasi: item.akreditasi || "",
      nomor_akreditasi: item.nomor_akreditasi || "",
      no_hp_kamad: item.no_hp_kamad || "",
      siap_id: item.siap_id || "",
      website: item.website || item.link_web || "",
    };
    showModal.value = true;
  }
};

const handleFormSubmit = async (formData) => {
  const id = editingItem.value._id;
  const success = await updateItem(id, formData);
  if (success) {
    showModal.value = false;
  }
};

const formatUrl = (url) => {
  if (!url) return "#";
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

onMounted(() => {
  loadData("data_madrasah");
});

const filteredDataMadrasah = computed(() => {
  if (!Array.isArray(dataMadrasah.value)) {
    return [];
  }

  const keyword = (searchKeyword.value.dataMadrasah || "").toLowerCase();
  if (!keyword) {
    return dataMadrasah.value;
  }

  return dataMadrasah.value.filter(
    (item) =>
      (item.madrasah && item.madrasah.toLowerCase().includes(keyword)) ||
      (item.nsm && String(item.nsm).toLowerCase().includes(keyword)) ||
      (item.npsn && String(item.npsn).toLowerCase().includes(keyword)) ||
      (item.website && String(item.website).toLowerCase().includes(keyword)) ||
      (item.link_web && String(item.link_web).toLowerCase().includes(keyword)),
  );
});

// Fungsi untuk menyalin teks ke clipboard
const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    Notify.success("Teks berhasil disalin!");
  } catch {
    Notify.failure("Gagal menyalin!");
  }
};

const visibleDataMadrasahItems = computed(() => {
  // Pastikan filteredDataMadrasah adalah array sebelum di-slice
  if (!Array.isArray(filteredDataMadrasah.value)) return [];
  return filteredDataMadrasah.value.slice(0, visibleCount.value.dataMadrasah);
});
</script>
