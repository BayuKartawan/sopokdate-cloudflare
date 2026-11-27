<template>
  <div class="page-layout pb-28 lg:pb-12">
    <!-- Header Page -->
    <PageHeader
      title="Profil Saya"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'Akun' },
        { label: 'Profil Saya' },
      ]"
    >
      <template #actions>
        <!-- Tombol Unduh QR Code SVG -->
        <BaseButton
          v-if="userAccount?.username && userAccount?.password"
          text="Unduh QR Login"
          title="Unduh QR Code Login sebagai file gambar SVG"
          @click="downloadQrCodeSvg"
        >
          <template #icon>
            <QrCode class="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>

        <!-- Tombol Cetak Kartu Digital Profil GTK -->
        <PrintButton documentTitle="Kartu Identitas GTK">
          <div class="w-full max-w-xl mx-auto p-6 bg-white text-black print:p-0">
            <KopSurat class="mb-4" />
            <div class="text-center mb-5">
              <h2 class="text-base font-bold uppercase tracking-wider">KARTU IDENTITAS DIGITAL GTK</h2>
              <p class="text-xs text-gray-600">Sistem Informasi Madrasah - SopokDate</p>
            </div>

            <!-- Card Layout Cetak -->
            <div class="border-2 border-emerald-600 rounded-2xl p-5 mb-6 bg-emerald-50/30">
              <div class="flex items-start gap-5">
                <!-- Avatar & QR -->
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <div class="w-24 h-24 rounded-xl border-2 border-emerald-500 bg-white flex items-center justify-center p-1.5 shadow-sm">
                    <QrcodeVue
                      v-if="userAccount?.username && userAccount?.password"
                      :value="`${userAccount.username}|${userAccount.password}`"
                      :size="84"
                      level="H"
                      render-as="svg"
                    />
                    <ProfileLineartPria v-if="isPria" class="w-16 h-16 text-emerald-600" />
                    <ProfileLineartWanita v-else-if="isWanita" class="w-16 h-16 text-emerald-600" />
                    <UserCircle v-else class="w-16 h-16 text-emerald-600" />
                  </div>
                  <span class="text-[10px] font-mono text-gray-500 text-center uppercase tracking-wide">
                    QR Login Sopokdate
                  </span>
                </div>

                <!-- Info Biodata -->
                <div class="grow min-w-0 space-y-1.5 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-500 uppercase tracking-wide">Nama Lengkap</span>
                    <p class="font-bold text-sm text-gray-900">{{ gtkData?.title || userAccount?.display_name || '-' }}</p>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">NUPTK</span>
                      <p class="font-semibold">{{ gtkData?.NUPTK || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">NIP</span>
                      <p class="font-semibold">{{ gtkData?.NIP || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">Tugas / Jabatan</span>
                      <p class="font-semibold">{{ gtkData?.Tugas || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">Mata Pelajaran</span>
                      <p class="font-semibold">{{ gtkData?.MataPelajaran || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">Username</span>
                      <p class="font-mono font-bold text-emerald-700">{{ userAccount?.username || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-[10px] text-gray-500 uppercase">Status Akun</span>
                      <p class="font-semibold text-emerald-600">{{ userAccount?.is_active ? 'Aktif' : 'Non-aktif' }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tanda Tangan Cetak -->
            <div class="flex justify-between items-end mt-6 text-xs">
              <div class="text-left text-gray-600 text-[10px]">
                <p class="italic">Dicetak dari SopokDate pada {{ currentFormattedDate }}</p>
                <p>Kartu resmi untuk identitas & login otomatis aplikasi.</p>
              </div>
              <div class="text-center w-48 flex flex-col items-center">
                <p class="mb-1">Kepala Madrasah</p>
                <div class="h-14"></div>
                <p class="font-bold underline">{{ kepalaMadrasahName }}</p>
                <p class="text-[11px]">NUPTK: {{ kepalaMadrasahNIP }}</p>
              </div>
            </div>
          </div>
        </PrintButton>

        <!-- Tombol Refresh -->
        <BaseButton
          text="Segarkan"
          title="Muat ulang data profil"
          :disabled="isLoading"
          @click="loadProfileData"
        >
          <template #icon>
            <RefreshCw class="w-4 h-4 shrink-0" :class="{ 'animate-spin': isLoading }" />
          </template>
        </BaseButton>
      </template>
    </PageHeader>

    <!-- Notifikasi Khusus jika Admin membuka halaman ini -->
    <div
      v-if="userRole === 'admin'"
      class="mb-6 p-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
    >
      <div class="flex items-center gap-2.5">
        <ShieldAlert class="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <span class="text-xs sm:text-sm">
          Anda masuk sebagai <strong>Administrator</strong>. Halaman ini dirancang khusus untuk profil guru / tenaga kependidikan (non-admin). Untuk mengelola seluruh akun guru, silakan buka halaman Kelola Akun.
        </span>
      </div>
      <BaseButton
        text="Kelola Akun GTK"
        variant="warning"
        size="sm"
        to="/akun/gtk/kelola"
        title="Buka halaman Kelola Akun GTK"
        class="shrink-0"
      />
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex flex-col justify-center items-center py-20 gap-3">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      <p class="text-xs theme-text-muted">Memuat data profil & akun Sopokdate...</p>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">
      <!-- 1. Header Card Identitas Utama -->
      <div class="rounded-2xl border p-5 sm:p-6 theme-bg theme-border shadow-xs">
        <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <!-- Avatar Icon -->
          <div class="relative shrink-0">
            <div class="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-linear-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-md flex items-center justify-center">
              <div class="w-full h-full rounded-[14px] theme-bg flex items-center justify-center text-emerald-600 dark:text-emerald-400 p-2 overflow-hidden">
                <ProfileLineartPria v-if="isPria" class="w-full h-full" />
                <ProfileLineartWanita v-else-if="isWanita" class="w-full h-full" />
                <UserCircle v-else class="w-14 h-14" />
              </div>
            </div>
            <div
              class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white ring-2 ring-(--bg-primary) text-[10px]"
              :class="userAccount?.is_active ? 'bg-emerald-500' : 'bg-red-500'"
              :title="userAccount?.is_active ? 'Akun Aktif' : 'Akun Non-aktif'"
            >
              <Check v-if="userAccount?.is_active" class="w-3.5 h-3.5 stroke-3" />
              <X v-else class="w-3.5 h-3.5 stroke-3" />
            </div>
          </div>

          <!-- Info Ringkas -->
          <div class="grow text-center sm:text-left min-w-0">
            <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 justify-center sm:justify-start">
              <h1 class="text-lg sm:text-xl font-bold theme-text-heading truncate">
                {{ gtkData?.title || userAccount?.display_name || userSession?.displayName || 'Profil Pengguna' }}
              </h1>
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider self-center sm:self-auto"
                :class="getRoleBadgeClass(userAccount?.role || userRole)"
              >
                <ShieldCheck class="w-3.5 h-3.5" />
                {{ formatRole(userAccount?.role || userRole) }}
              </span>
            </div>

            <p class="text-sm theme-text-secondary mt-1 font-medium">
              {{ gtkData?.Tugas || 'Guru / Tenaga Kependidikan' }}
              <span v-if="gtkData?.MataPelajaran" class="text-xs theme-text-muted">
                — Mapel: {{ gtkData.MataPelajaran }}
              </span>
            </p>

            <!-- Badges Baris 2 -->
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3 text-xs">
              <div v-if="gtkData?.NUPTK" class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border theme-border theme-bg-secondary theme-text">
                <span class="text-[10px] theme-text-muted uppercase">NUPTK:</span>
                <span class="font-mono font-semibold">{{ gtkData.NUPTK }}</span>
              </div>
              <div v-if="gtkData?.NIP" class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border theme-border theme-bg-secondary theme-text">
                <span class="text-[10px] theme-text-muted uppercase">NIP:</span>
                <span class="font-mono font-semibold">{{ gtkData.NIP }}</span>
              </div>
              <div v-if="gtkData?.StatusKepegawaian" class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border theme-border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                <BadgeCheck class="w-3.5 h-3.5" />
                <span>{{ gtkData.StatusKepegawaian }}</span>
              </div>
              <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border theme-border theme-bg-secondary theme-text-muted">
                <KeyRound class="w-3.5 h-3.5 text-violet-500" />
                <span>Username: <strong class="font-mono theme-text">{{ userAccount?.username || '-' }}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Grid Dua Kolom: Akun Sopokdate & QR Code Login -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Kolom Kiri (7/12): Akun Sopokdate Info & Kredensial -->
        <div class="lg:col-span-7 space-y-6">
          <div class="rounded-2xl border theme-bg theme-border shadow-xs overflow-hidden">
            <!-- Card Header -->
            <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border theme-bg-secondary">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <KeyRound class="w-4 h-4" />
                </div>
                <div>
                  <h2 class="text-sm font-bold theme-text-heading">Akun Sopokdate</h2>
                  <p class="text-[11px] theme-text-muted">Kredensial login ke aplikasi Sopokdate</p>
                </div>
              </div>
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                :class="userAccount?.is_active ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/15 text-red-500'"
              >
                {{ userAccount?.is_active ? 'Aktif' : 'Non-aktif' }}
              </span>
            </div>

            <!-- Card Body Fields -->
            <div class="p-5 space-y-4">
              <!-- Username Field -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border theme-border theme-bg-secondary gap-2">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">Username / Peg ID</span>
                  <div class="text-sm font-mono font-bold theme-text mt-0.5">
                    {{ userAccount?.username || '-' }}
                  </div>
                </div>
                <button
                  v-if="userAccount?.username"
                  @click="copyText(userAccount.username, 'Username')"
                  class="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border theme-border hover:theme-bg theme-text-secondary hover:theme-text transition-colors cursor-pointer"
                  title="Salin username"
                >
                  <Copy class="w-3.5 h-3.5" />
                  <span>Salin</span>
                </button>
              </div>

              <!-- Password Field with Reveal Toggle -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border theme-border theme-bg-secondary gap-2">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">Password Login</span>
                  <div class="text-sm font-mono font-bold theme-text mt-0.5 flex items-center gap-2">
                    <span>{{ showPassword ? (userAccount?.password || '-') : '••••••••••••' }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 self-start sm:self-auto">
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border theme-border hover:theme-bg theme-text-secondary hover:theme-text transition-colors cursor-pointer"
                    :title="showPassword ? 'Sembunyikan password' : 'Lihat password'"
                  >
                    <component :is="showPassword ? EyeOff : Eye" class="w-3.5 h-3.5" />
                    <span>{{ showPassword ? 'Tutup' : 'Lihat' }}</span>
                  </button>
                  <button
                    v-if="userAccount?.password"
                    @click="copyText(userAccount.password, 'Password')"
                    class="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border theme-border hover:theme-bg theme-text-secondary hover:theme-text transition-colors cursor-pointer"
                    title="Salin password"
                  >
                    <Copy class="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </button>
                </div>
              </div>

              <!-- Role & Tipe Hak Akses -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div class="p-3 rounded-xl border theme-border theme-bg-secondary">
                  <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">Hak Akses / Role</span>
                  <p class="text-xs font-semibold theme-text mt-0.5 capitalize">
                    {{ formatRole(userAccount?.role || userRole) }}
                  </p>
                </div>
                <div class="p-3 rounded-xl border theme-border theme-bg-secondary">
                  <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">ID Terhubung (GTK ID)</span>
                  <p class="text-xs font-mono font-semibold theme-text mt-0.5">
                    #{{ userAccount?.gtk_id || gtkData?.id || '-' }}
                  </p>
                </div>
              </div>

              <!-- Info Box Petunjuk -->
              <div class="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs flex items-start gap-2.5">
                <Info class="w-4 h-4 shrink-0 mt-0.5" />
                <div class="leading-relaxed">
                  Akun ini digunakan untuk login ke Sopokdate. Jaga kerahasiaan password Anda. Anda juga dapat masuk secara instan tanpa mengetik dengan memindai <strong>QR Code</strong> di samping.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Kolom Kanan (5/12): QR Code Login Card -->
        <div class="lg:col-span-5">
          <div class="rounded-2xl border theme-bg theme-border shadow-xs overflow-hidden h-full flex flex-col">
            <!-- Card Header -->
            <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border theme-bg-secondary">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <QrCode class="w-4 h-4" />
                </div>
                <div>
                  <h2 class="text-sm font-bold theme-text-heading">QR Code Login</h2>
                  <p class="text-[11px] theme-text-muted">Masuk instan via scan kamera</p>
                </div>
              </div>
            </div>

            <!-- Card Body QR Center -->
            <div class="p-6 flex flex-col items-center justify-center grow text-center">
              <!-- QR Code Container -->
              <div
                id="qr-code-profile-container"
                class="p-4 bg-white rounded-2xl shadow-md border-2 border-emerald-500/20 inline-block transition-transform hover:scale-[1.02] duration-200"
              >
                <QrcodeVue
                  v-if="userAccount?.username && userAccount?.password"
                  :value="`${userAccount.username}|${userAccount.password}`"
                  :size="180"
                  level="H"
                  render-as="svg"
                />
                <div v-else class="w-44 h-44 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <QrCode class="w-12 h-12 opacity-40" />
                  <span class="text-xs">QR tidak tersedia</span>
                </div>
              </div>

              <!-- Keterangan Scan -->
              <div class="mt-4 max-w-xs">
                <p class="text-xs font-semibold theme-text">
                  Arahkan kamera ke QR Code ini
                </p>
                <p class="text-[11px] theme-text-muted mt-1 leading-relaxed">
                  Pada layar Login, pilih tombol <strong>Scan Barcode</strong> lalu arahkan kamera ke QR di atas untuk login otomatis.
                </p>
              </div>

              <!-- Tombol Aksi QR -->
              <div class="mt-5 flex items-center gap-2">
                <BaseButton
                  text="Unduh File SVG"
                  variant="primary"
                  size="sm"
                  title="Unduh QR Code Login sebagai file gambar SVG"
                  :disabled="!userAccount?.username || !userAccount?.password"
                  @click="downloadQrCodeSvg"
                >
                  <template #icon><Download class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Biodata Lengkap GTK (Tabel / Rincian Informasi) -->
      <div class="rounded-2xl border theme-bg theme-border shadow-xs overflow-hidden">
        <!-- Card Header -->
        <div class="flex items-center justify-between px-5 py-3.5 border-b theme-border theme-bg-secondary">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <UserCheck class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm font-bold theme-text-heading">Data GTK (Biodata Lengkap)</h2>
              <p class="text-[11px] theme-text-muted">Rincian data kepegawaian & data pribadi pendidik</p>
            </div>
          </div>
          <span v-if="gtkData?.Tugas" class="text-xs font-medium px-2.5 py-1 rounded-lg border theme-border theme-bg">
            {{ gtkData.Tugas }}
          </span>
        </div>

        <!-- Biodata Sections Grid -->
        <div class="p-5 sm:p-6 space-y-6">
          <!-- Sub-kategori: Data Kepegawaian & Tugas -->
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
              <Briefcase class="w-3.5 h-3.5" />
              <span>Data Kepegawaian & Penugasan</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div
                v-for="field in kepegawaianFields"
                :key="field.label"
                class="p-3 rounded-xl border theme-border theme-bg-secondary flex flex-col justify-between"
              >
                <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">{{ field.label }}</span>
                <div class="flex items-center justify-between gap-1 mt-1">
                  <span class="text-xs font-semibold theme-text truncate select-all">{{ field.value || '-' }}</span>
                  <button
                    v-if="field.value && field.value !== '-'"
                    @click="copyText(field.value, field.label)"
                    class="p-1 text-zinc-400 hover:text-emerald-500 transition-colors shrink-0"
                    :title="'Salin ' + field.label"
                  >
                    <Copy class="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Sub-kategori: Data Pribadi & Identitas Kependudukan -->
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
              <Fingerprint class="w-3.5 h-3.5" />
              <span>Identitas Kependudukan & Pribadi</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div
                v-for="field in identitasPribadiFields"
                :key="field.label"
                class="p-3 rounded-xl border theme-border theme-bg-secondary flex flex-col justify-between"
              >
                <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">{{ field.label }}</span>
                <div class="flex items-center justify-between gap-1 mt-1">
                  <span class="text-xs font-semibold theme-text truncate select-all">{{ field.value || '-' }}</span>
                  <button
                    v-if="field.value && field.value !== '-'"
                    @click="copyText(field.value, field.label)"
                    class="p-1 text-zinc-400 hover:text-emerald-500 transition-colors shrink-0"
                    :title="'Salin ' + field.label"
                  >
                    <Copy class="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Sub-kategori: Pendidikan & Kontak -->
          <div>
            <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
              <GraduationCap class="w-3.5 h-3.5" />
              <span>Pendidikan & Kontak</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div
                v-for="field in pendidikanKontakFields"
                :key="field.label"
                class="p-3 rounded-xl border theme-border theme-bg-secondary flex flex-col justify-between"
              >
                <span class="text-[10px] font-bold uppercase tracking-wider theme-text-muted">{{ field.label }}</span>
                <div class="flex items-center justify-between gap-1 mt-1">
                  <span class="text-xs font-semibold theme-text truncate select-all">{{ field.value || '-' }}</span>
                  <button
                    v-if="field.value && field.value !== '-'"
                    @click="copyText(field.value, field.label)"
                    class="p-1 text-zinc-400 hover:text-emerald-500 transition-colors shrink-0"
                    :title="'Salin ' + field.label"
                  >
                    <Copy class="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import QrcodeVue from "qrcode.vue";
import {
  UserCircle,
  KeyRound,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Copy,
  Eye,
  EyeOff,
  Download,
  RefreshCw,
  BadgeCheck,
  Briefcase,
  Fingerprint,
  GraduationCap,
  Info,
  Check,
  X,
} from "lucide-vue-next";
import { useAuth } from "~/composables/auth/useAuth";
import { useTableData, normalizeGtkData } from "~/composables/data/useTableData";
import { fetchFromApi } from "~/utils/api";
import { useNotiflix } from "~/composables/ui/useFeedback";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import PrintButton from "~/components/ui/PrintButton.vue";
import KopSurat from "~/components/document/KopSurat.vue";

definePageMeta({ requiresAuth: true });
useHead({
  title: "Profil Pengguna - Sopokdate",
  meta: [{ name: "description", content: "Profil pengguna, data GTK, dan akun Sopokdate" }],
});

const { getUserRole, getUserData, getToken } = useAuth();
const { Notify } = useNotiflix();

// --- State ---
const isLoading = ref<boolean>(true);
const showPassword = ref<boolean>(false);
const userSession = ref<any>(null);
const userRole = ref<string>("");

// User account dari table users (username, password, role, is_active, created_at)
const userAccount = ref<any>(null);

// GTK Data dari table data_gtk
const gtkData = ref<any>(null);

// Kepala Madrasah (untuk cetak kartu)
const kepalaMadrasah = ref<any>(null);

const currentFormattedDate = computed(() => {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasah.value?.nama_lengkap || "_________________________";
});

const kepalaMadrasahNIP = computed(() => {
  return kepalaMadrasah.value?.nip || kepalaMadrasah.value?.nuptk || "-";
});

// Deteksi Gender untuk Avatar Kontekstual
const isPria = computed(() => {
  const jk = String(gtkData.value?.JenisKelamin || "").toLowerCase();
  return jk.includes("laki") || jk === "l";
});

const isWanita = computed(() => {
  const jk = String(gtkData.value?.JenisKelamin || "").toLowerCase();
  return jk.includes("perempuan") || jk.includes("wanita") || jk === "p";
});

// --- Biodata Fields Mappings ---
const kepegawaianFields = computed(() => {
  if (!gtkData.value) return [];
  const g = gtkData.value;
  return [
    { label: "Tugas / Jabatan", value: g.Tugas },
    { label: "Mata Pelajaran", value: g.MataPelajaran },
    { label: "Wali Kelas", value: g.WaliKelas },
    { label: "Status Kepegawaian", value: g.StatusKepegawaian },
    { label: "NUPTK", value: g.NUPTK },
    { label: "Peg ID", value: g.PegID },
    { label: "NPK", value: g.NPK },
    { label: "NRG", value: g.NRG },
    { label: "NIP", value: g.NIP },
  ];
});

const identitasPribadiFields = computed(() => {
  if (!gtkData.value) return [];
  const g = gtkData.value;
  return [
    { label: "Nama Lengkap", value: g.title || g.nama_lengkap },
    { label: "NIK", value: g.NIK },
    { label: "No. Kartu Keluarga", value: g.NoKK },
    { label: "Jenis Kelamin", value: g.JenisKelamin },
    { label: "Tempat Lahir", value: g.TempatLahir },
    { label: "Tanggal Lahir", value: formatDateDisplay(g.TanggalLahir) },
  ];
});

const pendidikanKontakFields = computed(() => {
  if (!gtkData.value) return [];
  const g = gtkData.value;
  return [
    { label: "Pendidikan Terakhir", value: g.PendTerakhir },
    { label: "Jurusan", value: g.Jurusan },
    { label: "No. HP / WhatsApp", value: g.NomorHp },
    { label: "Email", value: g.Email },
    { label: "No. Rekening Bank", value: g.NoRek },
  ];
});

// --- Helper Functions ---
const formatRole = (role?: string) => {
  if (!role) return "-";
  if (role === "admin") return "Administrator";
  if (role === "kepala_madrasah") return "Kepala Madrasah";
  if (role === "guru") return "Guru / Pendidik";
  return role;
};

const getRoleBadgeClass = (role?: string) => {
  if (role === "admin") return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20";
  if (role === "kepala_madrasah") return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20";
  return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20";
};

const formatDateDisplay = (dateStr?: string) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const copyText = (val: string, label: string) => {
  if (!val) return;
  navigator.clipboard.writeText(val);
  Notify?.success?.(`${label} berhasil disalin`);
};

// --- Download QR Code SVG ---
const downloadQrCodeSvg = () => {
  const container = document.getElementById("qr-code-profile-container");
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) {
    Notify?.failure?.("Elemen QR Code tidak ditemukan");
    return;
  }

  const svgData = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  const downloadLink = document.createElement("a");
  downloadLink.href = svgUrl;
  downloadLink.download = `QR_Login_${userAccount.value?.username || "user"}.svg`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(svgUrl);

  Notify?.success?.("QR Code berhasil diunduh");
};

// --- Load Data ---
const loadProfileData = async () => {
  isLoading.value = true;
  userRole.value = getUserRole() || "";
  userSession.value = getUserData();

  try {
    const token = getToken();

    // 1. Ambil data profil akun & GTK via auth-proxy (action: get-my-profile)
    const res = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "get-my-profile" }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        userAccount.value = data.user;
      }
      if (data.gtk) {
        const normalized = normalizeGtkData([data.gtk]);
        gtkData.value = normalized[0] || data.gtk;
      }
    }

    // 2. Jika GTK belum terisi, coba ambil dari data_gtk menggunakan filter
    if (!gtkData.value) {
      const gtkRes = await fetchFromApi("data_gtk", false);
      if (Array.isArray(gtkRes) && gtkRes.length > 0) {
        gtkData.value = gtkRes[0];
      }
    }

    // 3. Muat data Kepala Madrasah untuk keperluan cetak tanda tangan
    await loadKepalaMadrasah();
  } catch (err: any) {
    console.error("Gagal memuat profil pengguna:", err);
    Notify?.failure?.("Gagal memuat data profil");
  } finally {
    isLoading.value = false;
  }
};

const loadKepalaMadrasah = async () => {
  try {
    const storedGtk = localStorage.getItem("data_gtk");
    if (storedGtk) {
      const parsed = JSON.parse(storedGtk);
      if (Array.isArray(parsed)) {
        const kamad = parsed.find(
          (guru: any) =>
            guru.tugas && String(guru.tugas).toLowerCase().includes("kepala madrasah"),
        );
        if (kamad) {
          kepalaMadrasah.value = kamad;
          return;
        }
      }
    }

    const response = await fetchFromApi("data_gtk", false, null, {
      filter_col: "tugas",
      filter_val: "Kepala Madrasah",
    });
    if (Array.isArray(response) && response.length > 0) {
      kepalaMadrasah.value = response[0];
    }
  } catch (err) {
    console.error("Gagal memuat data Kepala Madrasah:", err);
  }
};

onMounted(() => {
  loadProfileData();
});
</script>
