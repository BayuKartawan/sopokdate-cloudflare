<template>
  <PrintPreviewLayout
    config-title="Pengaturan Tata Tertib"
    :preview-title="`Pratinjau Tata Tertib ${jenisTertib === 'siswa' ? 'Peserta' : 'Pengawas'}`"
    paper-format="Format A4 (1 Halaman)"
    config-tab-label="Atur Tata Tertib"
    preview-tab-label="Pratinjau Dokumen"
  >
    <!-- Slot Konfigurasi (Kiri) -->
    <template #config>
      <div class="space-y-4">
        <!-- Target Tata Tertib -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Target Dokumen</label>
          <div class="grid grid-cols-2 p-1 rounded-lg border theme-border theme-bg">
            <button
              type="button"
              @click="jenisTertib = 'siswa'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="jenisTertib === 'siswa'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Peserta (Siswa)
            </button>
            <button
              type="button"
              @click="jenisTertib = 'pengawas'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="jenisTertib === 'pengawas'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Pengawas Ruang
            </button>
          </div>
        </div>

        <!-- Mode Pelaksanaan -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Mode Pelaksanaan Ujian</label>
          <div class="grid grid-cols-2 p-1 rounded-lg border theme-border theme-bg">
            <button
              type="button"
              @click="modeUjian = 'tertulis'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="modeUjian === 'tertulis'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Ujian Tertulis
            </button>
            <button
              type="button"
              @click="modeUjian = 'cbt'"
              class="py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer text-center"
              :class="modeUjian === 'cbt'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'theme-text-secondary hover:theme-text'"
            >
              Ujian CBT
            </button>
          </div>
        </div>

        <!-- Ketua Panitia -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Ketua Panitia</label>
          <UiSearchableSelect
            v-model="ketuaPanitiaGtkId"
            :options="gtkSelectOptions"
            placeholder="-- Pilih Ketua Panitia --"
            search-placeholder="Cari nama guru..."
          />
          <p v-if="nipKetuaPanitia" class="text-[11px] theme-text-muted">
            NIP / NPK: <span class="font-mono text-xs theme-text font-medium">{{ nipKetuaPanitia }}</span>
          </p>
        </div>

        <!-- Tanggal Cetak -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Tanggal Cetak</label>
          <input
            v-model="tanggalCetak"
            type="date"
            class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>

        <!-- Nama / Jenis Ujian -->
        <div class="space-y-1.5">
          <label class="text-xs font-semibold theme-text-secondary">Nama / Jenis Ujian</label>
          <input
            v-model="customNamaUjian"
            type="text"
            :placeholder="defaultNamaUjian"
            class="w-full h-9 px-3 rounded-lg text-xs border theme-border theme-bg theme-text focus:ring-1 focus:ring-emerald-500 outline-none"
          />
          <p class="text-[11px] theme-text-muted">Nama resmi ujian yang tercetak pada dokumen Tata Tertib.</p>
        </div>

        <!-- Tombol Aksi -->
        <div class="flex items-center gap-2 pt-2">
          <button
            type="button"
            @click="resetDefaults"
            class="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg text-xs font-medium border theme-border theme-text-secondary hover:theme-bg transition-colors cursor-pointer"
            title="Kembalikan aturan ke teks default standar Kemenag"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Reset Standar</span>
          </button>

          <button
            type="button"
            @click="handlePrint"
            class="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak Dokumen</span>
          </button>
        </div>
      </div>
    </template>

    <!-- Slot Pratinjau Dokumen (Kanan) -->
    <template #preview>
      <div
        id="print-area"
        class="print-page-sheet bg-white text-black font-sans antialiased mx-auto p-8 sm:p-12 shadow-xl rounded-2xl border border-zinc-200 print:shadow-none print:border-none print:rounded-none print:p-0 print:m-0 print:w-full print:min-w-0 print:max-w-none print:min-h-0 print:h-auto print:block w-[210mm] min-w-[210mm] max-w-[210mm] min-h-[297mm] flex flex-col justify-between shrink-0"
      >
        <div>
          <!-- Kop Surat Resmi -->
          <DocumentKopSurat />

          <!-- =============================================================== -->
          <!-- 1. TATA TERTIB PESERTA UJIAN (SISWA)                            -->
          <!-- =============================================================== -->
          <template v-if="jenisTertib === 'siswa'">
            <div class="mt-6 text-center leading-normal">
              <p class="font-bold text-[12pt] uppercase tracking-wide">
                TATA TERTIB PESERTA UJIAN
              </p>
              <p class="font-bold text-[11pt] uppercase mt-1">
                {{ namaUjianLengkap.toUpperCase() }}
                <span v-if="modeUjian === 'cbt'">(BERBASIS CBT / DIGITAL)</span>
              </p>
              <p class="font-bold text-[11pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}
              </p>
            </div>

            <div class="mt-6 text-[9.5pt] leading-[1.65] space-y-4 text-black">
              <!-- Bagian A: Pra Ujian -->
              <div>
                <p class="font-bold text-[10pt] text-black mb-1.5 block">
                  A. Ketentuan Sebelum Ujian Dimulai:
                </p>
                <ol class="list-decimal pl-6 space-y-1 font-normal text-black">
                  <li v-for="(item, i) in aturanSiswaPra" :key="'pra-' + i">
                    <span class="hidden print:inline text-black">{{ item }}</span>
                    <input
                      v-model="aturanSiswaPra[i]"
                      type="text"
                      class="print:hidden w-full bg-transparent border-b border-zinc-200 focus:border-emerald-500 outline-none text-[9.5pt] py-0.5"
                    />
                  </li>
                </ol>
              </div>

              <!-- Bagian B: Selama Ujian -->
              <div>
                <p class="font-bold text-[10pt] text-black mb-1.5 block">
                  B. Ketentuan Selama Ujian Berlangsung:
                </p>
                <ol class="list-decimal pl-6 space-y-1 font-normal text-black">
                  <li v-for="(item, i) in aturanSiswaSelama" :key="'selama-' + i">
                    <span class="hidden print:inline text-black">{{ item }}</span>
                    <input
                      v-model="aturanSiswaSelama[i]"
                      type="text"
                      class="print:hidden w-full bg-transparent border-b border-zinc-200 focus:border-emerald-500 outline-none text-[9.5pt] py-0.5"
                    />
                  </li>
                </ol>
              </div>

              <!-- Bagian C: Pasca Ujian & Sanksi -->
              <div>
                <p class="font-bold text-[10pt] text-black mb-1.5 block">
                  C. Ketentuan Setelah Ujian Selesai & Sanksi:
                </p>
                <ol class="list-decimal pl-6 space-y-1 font-normal text-black">
                  <li v-for="(item, i) in aturanSiswaSetelah" :key="'setelah-' + i">
                    <span class="hidden print:inline text-black">{{ item }}</span>
                    <input
                      v-model="aturanSiswaSetelah[i]"
                      type="text"
                      class="print:hidden w-full bg-transparent border-b border-zinc-200 focus:border-emerald-500 outline-none text-[9.5pt] py-0.5"
                    />
                  </li>
                </ol>
              </div>
            </div>
          </template>

          <!-- =============================================================== -->
          <!-- 2. TATA TERTIB PENGAWAS RUANG UJIAN                             -->
          <!-- =============================================================== -->
          <template v-else>
            <div class="mt-6 text-center leading-normal">
              <p class="font-bold text-[12pt] uppercase tracking-wide">
                TATA TERTIB PENGAWAS RUANG UJIAN
              </p>
              <p class="font-bold text-[11pt] uppercase mt-1">
                {{ namaUjianLengkap.toUpperCase() }}
                <span v-if="modeUjian === 'cbt'">(BERBASIS CBT / DIGITAL)</span>
              </p>
              <p class="font-bold text-[11pt] uppercase">
                {{ namaMadrasah.toUpperCase() }} TAHUN PELAJARAN {{ selectedTapel }}
              </p>
            </div>

            <div class="mt-6 text-[9.5pt] leading-[1.65] space-y-4 text-black">
              <div>
                <p class="font-bold text-[10pt] text-black mb-1.5 block">
                  Ketentuan dan Kewajiban Pengawas Ruang Ujian:
                </p>
                <ol class="list-decimal pl-6 space-y-1 font-normal text-black">
                  <li v-for="(item, i) in aturanPengawas" :key="'pgws-' + i">
                    <span class="hidden print:inline text-black">{{ item }}</span>
                    <input
                      v-model="aturanPengawas[i]"
                      type="text"
                      class="print:hidden w-full bg-transparent border-b border-zinc-200 focus:border-emerald-500 outline-none text-[9.5pt] py-0.5"
                    />
                  </li>
                </ol>
              </div>
            </div>
          </template>
        </div>

        <!-- Tanda Tangan Resmi (Ketua Panitia & Kepala Madrasah) -->
        <div class="mt-10 flex justify-between text-[10pt] leading-normal">
          <div class="text-center w-56">
            <p class="font-normal">Mengetahui,</p>
            <p class="font-bold">Ketua Panitia Pelaksana,</p>
            <div class="h-20"></div>
            <p class="font-bold uppercase">( {{ namaKetuaPanitia || '........................................' }} )</p>
            <p class="font-normal text-[9.5pt]">NIP. {{ nipKetuaPanitia || '-' }}</p>
          </div>

          <div class="text-center w-56">
            <p class="font-normal">{{ kotaPenetapan }}, {{ formatTanggalIndo(tanggalCetak) }}</p>
            <p class="font-bold">Kepala Madrasah,</p>
            <div class="h-20"></div>
            <p class="font-bold uppercase">{{ kepalaMadrasahName }}</p>
            <p v-if="kepalaMadrasahNip" class="font-normal text-[9.5pt]">NIP. {{ kepalaMadrasahNip }}</p>
          </div>
        </div>
      </div>
    </template>
  </PrintPreviewLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Printer, RotateCcw } from "lucide-vue-next";
import UiSearchableSelect from "~/components/ui/SearchableSelect.vue";
import PrintPreviewLayout from "~/components/ui/PrintPreviewLayout.vue";
import DocumentKopSurat from "~/components/document/KopSurat.vue";
import { useJadwalUjian } from "~/composables/jadwal/useJadwalUjian";

const {
  selectedEvent,
  selectedTapel,
  gtkList,
  madrasahData,
  kepalaMadrasahName,
  kepalaMadrasahNip,
  getCityName,
  formatJenisUjian,
  getNamaUjianLengkap,
} = useJadwalUjian();

const jenisTertib = ref<"siswa" | "pengawas">("siswa");
const modeUjian = ref<"tertulis" | "cbt">("tertulis");

const ketuaPanitiaGtkId = ref<string | number>("");
const tanggalCetak = ref<string>(new Date().toISOString().slice(0, 10));
const customNamaUjian = ref<string>("");

const defaultNamaUjian = computed(() => {
  if (!selectedEvent.value) return "Asesmen";
  return getNamaUjianLengkap(selectedEvent.value);
});

const namaUjianLengkap = computed(() => {
  return customNamaUjian.value.trim() || defaultNamaUjian.value;
});

const gtkSelectOptions = computed(() => {
  const options = (gtkList.value || []).map((g: any) => ({
    label: `${g.nama_lengkap || g.title} (${g.tugas || "Guru"})`,
    value: g.id,
  }));
  return [
    { label: "-- Kosongkan (Manual) --", value: "" },
    ...options,
  ];
});

const getNamaGtk = (gtkId: string | number) => {
  if (!gtkId) return "";
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(gtkId));
  return g?.nama_lengkap || g?.title || "";
};

const getNipGtk = (gtkId: string | number) => {
  if (!gtkId) return "";
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(gtkId));
  return g?.nip || g?.npk || "";
};

const namaKetuaPanitia = computed(() => {
  return getNamaGtk(ketuaPanitiaGtkId.value);
});

const nipKetuaPanitia = computed(() => {
  return getNipGtk(ketuaPanitiaGtkId.value);
});

const formatTanggalIndo = (dateStr: string) => {
  if (!dateStr) return "................................";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "................................";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const getKetuaPanitiaFromSkPanitia = () => {
  if (!selectedEvent.value || typeof window === "undefined") return "";
  try {
    const stored = localStorage.getItem("sopokdate_admin_ujian_panitia");
    if (stored) {
      const allData = JSON.parse(stored);
      const eventData = allData[selectedEvent.value.id];
      if (eventData?.panitia && Array.isArray(eventData.panitia)) {
        const ketua = eventData.panitia.find((p: any) =>
          (p.jabatan_panitia || "").toLowerCase().includes("ketua")
        );
        if (ketua?.gtk_id) return ketua.gtk_id;
      }
    }
  } catch {}
  return "";
};

const namaMadrasah = computed(() => {
  return madrasahData.value?.nama_madrasah || "MI NW Penyenggir";
});

const kotaPenetapan = computed(() => {
  return getCityName.value || "Penyenggir";
});

// Default Rules Siswa - Tertulis
const defaultSiswaPraTertulis = [
  "Peserta harus hadir di ruang ujian paling lambat 15 menit sebelum bel masuk berbunyi.",
  "Peserta wajib mengenakan pakaian seragam madrasah yang bersih, rapi, dan sesuai jadwal.",
  "Peserta wajib membawa kartu tanda peserta ujian dan meletakkannya di atas meja ujian.",
  "Peserta membawa alat tulis sendiri (pensil, pulpen, penghapus, penggaris) dan dilarang saling meminjam.",
  "Peserta dilarang membawa buku, catatan, kalkulator, atau alat komunikasi (HP/Smartwatch) ke dalam ruang.",
  "Peserta menempati tempat duduk yang telah ditentukan sesuai dengan nomor peserta masing-masing.",
];

const defaultSiswaSelamaTertulis = [
  "Peserta mulai mengerjakan soal ujian setelah tanda bel mulai dibunyikan atau dipersilakan pengawas.",
  "Peserta mengisi identitas lembar jawaban dengan teliti, benar, dan bersih.",
  "Peserta wajib bersikap jujur dan tertib, dilarang mencontek, bekerja sama, atau memberi bantuan kepada orang lain.",
  "Peserta yang membutuhkan penjelasan hanya boleh bertanya kepada pengawas dengan mengangkat tangan terlebih dahulu.",
  "Peserta yang hendak meninggalkan ruang ujian karena keperluan mendesak harus meminta izin kepada pengawas.",
  "Peserta dilarang membuat gaduh, mengobrol, atau mengganggu ketenangan jalannya ujian.",
];

const defaultSiswaSetelahTertulis = [
  "Peserta berhenti mengerjakan soal setelah tanda bel selesai dibunyikan oleh panitia.",
  "Peserta merapikan lembar jawaban dan meletakkannya di atas meja masing-masing untuk dikumpulkan pengawas.",
  "Peserta meninggalkan ruang ujian dengan tertib setelah seluruh lembar jawaban diperiksa pengawas.",
  "Peserta yang melanggar tata tertib akan diberikan peringatan lisan hingga pembatalan nilai ujian.",
];

// Default Rules Siswa - CBT
const defaultSiswaPraCbt = [
  "Peserta harus hadir di laboratorium / ruang CBT paling lambat 15 menit sebelum sesi dimulai.",
  "Peserta wajib membawa kartu tanda peserta ujian yang memuat username dan password akun ujian.",
  "Peserta wajib mengenakan seragam madrasah yang bersih, rapi, dan sesuai ketentuan.",
  "Peserta dilarang membawa HP pribadi, flashdisk, buku, atau catatan ke ruang ujian CBT.",
  "Peserta duduk di depan komputer / meja yang telah ditentukan oleh proktor ruang.",
  "Peserta tidak diperkenankan menyalakan atau mengoperasikan komputer sebelum ada instruksi proktor/pengawas.",
];

const defaultSiswaSelamaCbt = [
  "Peserta login ke aplikasi ujian menggunakan username dan password resmi masing-masing.",
  "Peserta memeriksa kesesuaian identitas dan mata pelajaran pada layar monitor.",
  "Peserta wajib mengerjakan soal secara mandiri, jujur, dan tidak membuka tab browser atau aplikasi lain.",
  "Peserta yang mengalami kendala teknis (gangguan jaringan/perangkat) segera melapor dengan mengangkat tangan.",
  "Peserta dilarang mengklik tombol logout atau selesai sebelum memastikan seluruh soal terjawab.",
];

const defaultSiswaSetelahCbt = [
  "Peserta memastikan status ujian telah tersimpan (submitted) sebelum meninggalkan ruangan.",
  "Peserta melakukan logout dari akun aplikasi ujian di bawah pantauan pengawas/proktor.",
  "Peserta meninggalkan ruang CBT dengan tertib dan tenang.",
  "Pelanggaran seperti membuka aplikasi terlarang atau kecurangan CBT berakibat diskualifikasi nilai.",
];

// Default Rules Pengawas - Tertulis
const defaultPengawasTertulis = [
  "Hadir di ruang panitia ujian 30 menit sebelum ujian dimulai untuk menerima naskah dan arahan.",
  "Memasuki ruang ujian 15 menit sebelum bel masuk untuk memeriksa kesiapan dan kebersihan ruang.",
  "Memeriksa kehadiran peserta, memeriksa kartu ujian, dan mengedarkan daftar hadir peserta.",
  "Membagikan lembar jawaban dan naskah soal dalam keadaan tersegel di depan peserta ujian.",
  "Membacakan tata tertib peserta ujian secara singkat dan jelas sebelum ujian dimulai.",
  "Mengawasi jalannya ujian dengan seksama, penuh tanggung jawab, berdiri, atau berkeliling ruang secara wajar.",
  "Dilarang merokok, membaca buku/koran, tidur, atau mengoperasikan handphone (HP) selama mengawas.",
  "Dilarang memberi petunjuk atau jawaban yang berkaitan dengan materi soal kepada peserta ujian.",
  "Mengisi dan menandatangani Berita Acara Pelaksanaan Ujian Ruang dengan lengkap dan benar.",
  "Mengumpulkan, menghitung, dan menyerahkan lembar jawaban kepada panitia ujian tepat waktu.",
];

// Default Rules Pengawas - CBT
const defaultPengawasCbt = [
  "Hadir di ruang panitia / ruang CBT 30 menit sebelum sesi dimulai untuk berkoordinasi dengan Proktor dan Teknisi.",
  "Memeriksa kesiapan perangkat komputer, jaringan, dan kelayakan ruang CBT bersama Proktor.",
  "Mengedarkan daftar hadir peserta dan memeriksa kecocokan identitas peserta dengan kartu ujian.",
  "Membimbing peserta saat proses memasukkan token ujian yang telah dirilis panitia.",
  "Mengawasi jalannya ujian CBT secara ketat guna mencegah kecurangan layar atau pembukaan aplikasi lain.",
  "Tidak diperkenankan mengoperasikan handphone pribadi selama sesi pengawasan berlangsung.",
  "Membantu mencatat kendala teknis yang dialami peserta dan berkoordinasi langsung dengan Proktor/Teknisi.",
  "Memastikan seluruh peserta telah mengklik tombol submit / selesai sebelum logout dari sistem.",
  "Mengisi dan menandatangani Berita Acara Ruang CBT bersama Proktor dan menyerahkannya ke panitia.",
];

const aturanSiswaPra = ref<string[]>([]);
const aturanSiswaSelama = ref<string[]>([]);
const aturanSiswaSetelah = ref<string[]>([]);
const aturanPengawas = ref<string[]>([]);

const resetDefaults = () => {
  if (modeUjian.value === "tertulis") {
    aturanSiswaPra.value = [...defaultSiswaPraTertulis];
    aturanSiswaSelama.value = [...defaultSiswaSelamaTertulis];
    aturanSiswaSetelah.value = [...defaultSiswaSetelahTertulis];
    aturanPengawas.value = [...defaultPengawasTertulis];
  } else {
    aturanSiswaPra.value = [...defaultSiswaPraCbt];
    aturanSiswaSelama.value = [...defaultSiswaSelamaCbt];
    aturanSiswaSetelah.value = [...defaultSiswaSetelahCbt];
    aturanPengawas.value = [...defaultPengawasCbt];
  }
};

const handlePrint = () => {
  window.print();
};

// Storage Persistence
const STORAGE_KEY = "sopokdate_admin_ujian_tatib";

const saveToStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allData = stored ? JSON.parse(stored) : {};
    const key = `${selectedEvent.value.id}_${modeUjian.value}`;
    allData[key] = {
      aturanSiswaPra: aturanSiswaPra.value,
      aturanSiswaSelama: aturanSiswaSelama.value,
      aturanSiswaSetelah: aturanSiswaSetelah.value,
      aturanPengawas: aturanPengawas.value,
    };
    allData[`config_${selectedEvent.value.id}`] = {
      ketuaPanitiaGtkId: ketuaPanitiaGtkId.value,
      tanggalCetak: tanggalCetak.value,
      customNamaUjian: customNamaUjian.value,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (err) {
    console.error("Gagal simpan storage:", err);
  }
};

const loadFromStorage = () => {
  if (!selectedEvent.value || typeof window === "undefined") {
    resetDefaults();
    return;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const allData = JSON.parse(stored);
      const config = allData[`config_${selectedEvent.value.id}`];
      if (config) {
        ketuaPanitiaGtkId.value = config.ketuaPanitiaGtkId !== undefined ? config.ketuaPanitiaGtkId : getKetuaPanitiaFromSkPanitia();
        tanggalCetak.value = config.tanggalCetak || new Date().toISOString().slice(0, 10);
        customNamaUjian.value = config.customNamaUjian || "";
      } else {
        ketuaPanitiaGtkId.value = getKetuaPanitiaFromSkPanitia();
        tanggalCetak.value = new Date().toISOString().slice(0, 10);
        customNamaUjian.value = "";
      }

      const key = `${selectedEvent.value.id}_${modeUjian.value}`;
      const data = allData[key];
      if (data) {
        aturanSiswaPra.value = data.aturanSiswaPra || [];
        aturanSiswaSelama.value = data.aturanSiswaSelama || [];
        aturanSiswaSetelah.value = data.aturanSiswaSetelah || [];
        aturanPengawas.value = data.aturanPengawas || [];
        return;
      }
    } else {
      ketuaPanitiaGtkId.value = getKetuaPanitiaFromSkPanitia();
      tanggalCetak.value = new Date().toISOString().slice(0, 10);
      customNamaUjian.value = "";
    }
  } catch (err) {
    console.error("Gagal load storage:", err);
  }
  resetDefaults();
};

watch(
  [aturanSiswaPra, aturanSiswaSelama, aturanSiswaSetelah, aturanPengawas, ketuaPanitiaGtkId, tanggalCetak, customNamaUjian],
  saveToStorage,
  { deep: true }
);
watch([() => selectedEvent.value?.id, modeUjian], () => {
  customNamaUjian.value = "";
  loadFromStorage();
}, { immediate: true });
</script>

<style scoped>
#print-area,
#print-area * {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
}
</style>
