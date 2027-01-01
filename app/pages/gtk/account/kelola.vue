<template>
  <div class="min-h-screen">
    <div class="page-layout px-4 sm:px-6">
      <!-- Header -->
      <div class="flex flex-col gap-2 mt-4">
        <UiPageHeader
          title="Kelola Akun Guru"
          :breadcrumbs="[
            { label: 'Beranda', to: '/' },
            { label: 'GTK' },
            { label: 'Kelola Akun' },
          ]"
        >
          <template #actions>
            <UiBaseButton
              :text="isSeeding ? 'Membuat...' : 'Buat Akun'"
              :loading="isSeeding"
              title="Buat Akun Otomatis"
              :disabled="isSeeding"
              @click="handleSeedGuru"
            >
              <template #icon>
                <UserPlus class="w-4 h-4 shrink-0" />
              </template>
            </UiBaseButton>

            <UiBaseButton
              text="Ekspor"
              title="Ekspor ke Excel"
              :disabled="filteredUsers.length === 0"
              @click="exportToExcel"
            >
              <template #icon>
                <FileSpreadsheet class="w-4 h-4 shrink-0" />
              </template>
            </UiBaseButton>

            <UiBaseButton
              text="Cetak"
              title="Cetak Akun"
              :disabled="filteredUsers.length === 0"
              @click="printAccounts"
            >
              <template #icon>
                <Printer class="w-4 h-4 shrink-0" />
              </template>
            </UiBaseButton>

            <UiBaseButton
              text="Refresh"
              title="Refresh"
              :disabled="isLoading"
              @click="loadUsers"
            >
              <template #icon>
                <RefreshCw class="w-4 h-4 shrink-0" :class="{ 'animate-spin': isLoading }" />
              </template>
            </UiBaseButton>
          </template>
        </UiPageHeader>

        <!-- Info banner -->
        <div class="p-3 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20">
          <p class="text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm">
            <strong>Info:</strong> Klik "Buat Akun Otomatis" untuk membuat akun
            login bagi semua guru yang ada di Data GTK (menggunakan Peg ID
            sebagai username dan password acak). Password bisa dilihat dan
            direset di tabel di bawah.
          </p>
        </div>

        <!-- Search -->
        <div class="w-full">
          <UiSearch
            v-model="searchQuery"
            placeholder="Cari berdasarkan nama atau username..."
            class="w-full"
          />
        </div>
      </div>

      <!-- Users Table Container -->
      <div class="mt-5">
        <!-- Desktop: UiBaseTable -->
        <div class="hidden md:block">
          <UiBaseTable
            :columns="tableColumns"
            :items="filteredUsers"
            :loading="isLoading"
            :empty-text="searchQuery ? 'Tidak ada akun yang cocok dengan pencarian' : 'Belum ada akun guru'"
            :empty-subtext="searchQuery ? `Hasil pencarian untuk '${searchQuery}' kosong` : 'Klik \'Buat Akun Otomatis\' untuk membuat akun dari data GTK'"
          >
            <!-- Cell No -->
            <template #cell-no="{ index }">
              <span class="theme-text-muted text-xs">{{ index + 1 }}</span>
            </template>

            <!-- Cell Nama -->
            <template #cell-display_name="{ item }">
              <span class="font-medium theme-text-heading text-sm">
                {{ item.display_name || "-" }}
              </span>
            </template>

            <!-- Cell Username -->
            <template #cell-username="{ item }">
              <div class="flex items-center gap-1.5 group/copy">
                <code
                  @click="copyToClipboard(item.username, 'Username')"
                  class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 text-xs font-mono cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border"
                  title="Klik untuk menyalin username"
                >
                  {{ item.username }}
                </code>
                <button
                  type="button"
                  @click="copyToClipboard(item.username, 'Username')"
                  class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 opacity-0 group-hover/copy:opacity-100 transition-opacity p-0.5 cursor-pointer"
                  title="Salin Username"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
              </div>
            </template>

            <!-- Cell Password -->
            <template #cell-password="{ item }">
              <div class="flex items-center gap-2 group/copy">
                <code
                  @click="copyToClipboard(item.password, 'Password')"
                  class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 theme-text-secondary text-xs font-mono cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border"
                  title="Klik untuk menyalin password"
                >
                  {{ showPasswordMap[item.id] ? item.password : "••••••••" }}
                </code>
                <button
                  type="button"
                  @click="toggleShowPassword(item.id)"
                  class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  :title="showPasswordMap[item.id] ? 'Sembunyikan' : 'Tampilkan'"
                >
                  <Eye v-if="!showPasswordMap[item.id]" class="w-3.5 h-3.5" />
                  <EyeOff v-else class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="copyToClipboard(item.password, 'Password')"
                  class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 opacity-0 group-hover/copy:opacity-100 transition-opacity p-0.5 cursor-pointer"
                  title="Salin Password"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
              </div>
            </template>

            <!-- Cell Role -->
            <template #cell-role="{ item }">
              <button
                type="button"
                @click="openRoleModal(item)"
                class="px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-all hover:scale-105 cursor-pointer flex items-center gap-1.5"
                :class="item.role === 'admin'
                  ? 'bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/25'
                  : item.role === 'kepala_madrasah'
                    ? 'bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400 border-violet-500/25'
                    : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                "
                title="Klik untuk ubah role akun"
              >
                <span>{{ item.role === "admin" ? "Admin" : item.role === "kepala_madrasah" ? "Kepala Madrasah" : "Guru" }}</span>
                <UserCog class="w-3 h-3 opacity-60" />
              </button>
            </template>

            <!-- Cell Status -->
            <template #cell-is_active="{ item }">
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                :class="item.is_active
                  ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                  : 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/25'
                "
              >
                {{ item.is_active ? "Aktif" : "Nonaktif" }}
              </span>
            </template>

            <!-- Cell Actions -->
            <template #cell-actions="{ item }">
              <div class="flex items-center justify-center gap-1">
                <UiBaseButton
                  title="QR Login"
                  icon-only
                  size="sm"
                  variant="ghost"
                  @click="openQrModal(item)"
                >
                  <template #icon><QrCode class="w-3.5 h-3.5" /></template>
                </UiBaseButton>

                <UiBaseButton
                  title="Ubah Role"
                  icon-only
                  size="sm"
                  variant="ghost"
                  :disabled="actionLoading === item.id"
                  @click="openRoleModal(item)"
                >
                  <template #icon><UserCog class="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" /></template>
                </UiBaseButton>

                <UiBaseButton
                  title="Edit Password Manual"
                  icon-only
                  size="sm"
                  variant="ghost"
                  :disabled="actionLoading === item.id"
                  @click="openEditPasswordModal(item)"
                >
                  <template #icon><Key class="w-3.5 h-3.5" /></template>
                </UiBaseButton>

                <UiBaseButton
                  title="Reset Password"
                  icon-only
                  size="sm"
                  variant="ghost"
                  :disabled="actionLoading === item.id"
                  @click="resetPassword(item)"
                >
                  <template #icon><RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': actionLoading === item.id }" /></template>
                </UiBaseButton>

                <UiBaseButton
                  :title="item.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                  icon-only
                  size="sm"
                  variant="ghost"
                  :disabled="actionLoading === item.id || item.role === 'admin'"
                  @click="toggleActive(item)"
                >
                  <template #icon>
                    <Ban v-if="item.is_active" class="w-3.5 h-3.5 text-amber-500" />
                    <Check v-else class="w-3.5 h-3.5 text-emerald-500" />
                  </template>
                </UiBaseButton>

                <UiBaseButton
                  title="Hapus Akun"
                  icon-only
                  size="sm"
                  variant="ghost"
                  :disabled="actionLoading === item.id || item.role === 'admin'"
                  @click="deleteUser(item)"
                >
                  <template #icon><Trash2 class="w-3.5 h-3.5 text-rose-500" /></template>
                </UiBaseButton>
              </div>
            </template>
          </UiBaseTable>
        </div>

        <!-- Mobile: Cards View -->
        <div class="md:hidden">
          <div v-if="isLoading" class="flex items-center justify-center py-12">
            <Loader2 class="w-7 h-7 text-emerald-500 animate-spin" />
            <span class="ml-2.5 text-sm theme-text-muted">Memuat data akun...</span>
          </div>

          <div v-else-if="filteredUsers.length === 0" class="text-center py-12 px-4 rounded-xl border theme-border theme-bg-surface">
            <KeyRound class="w-12 h-12 mx-auto mb-3 theme-text-muted opacity-40" />
            <p class="theme-text-muted text-sm font-medium mb-1">
              {{ searchQuery ? "Tidak ada akun yang cocok dengan pencarian" : "Belum ada akun guru" }}
            </p>
            <p v-if="!searchQuery" class="theme-text-muted text-xs opacity-80">
              Klik "Buat Akun Otomatis" untuk membuat akun dari data GTK
            </p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-for="(user, index) in filteredUsers" :key="user.id"
              class="rounded-xl border theme-border theme-bg-surface p-4">
              <!-- Card Header -->
              <div class="flex items-start justify-between gap-3 mb-4">
                <div class="flex items-center gap-3">
                  <div>
                    <h3 class="theme-text-heading font-medium text-sm sm:text-base leading-snug">
                      {{ user.display_name || "-" }}
                    </h3>
                  </div>
                </div>

                <!-- Badges -->
                <div class="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    @click="openRoleModal(user)"
                    class="px-2 py-0.5 rounded-md text-[10px] font-semibold border leading-tight transition-transform active:scale-95 flex items-center gap-1 cursor-pointer" :class="user.role === 'admin'
                      ? 'bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/20 dark:border-amber-500/30'
                      : user.role === 'kepala_madrasah'
                        ? 'bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400 border-violet-500/20 dark:border-violet-500/30'
                        : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 dark:border-emerald-500/30'
                    "
                    title="Klik untuk ubah role"
                  >
                    <span>{{ user.role === "admin" ? "Admin" : user.role === "kepala_madrasah" ? "Kepala M." : "Guru" }}</span>
                    <UserCog class="w-2.5 h-2.5 opacity-60" />
                  </button>
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold leading-tight border" :class="user.is_active
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                      : 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/25'
                    ">
                    {{ user.is_active ? "Aktif" : "Nonaktif" }}
                  </span>
                </div>
              </div>

              <!-- Credentials Section -->
              <div class="space-y-2.5 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border theme-border mb-4 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="theme-text-muted">Username</span>
                  <div class="flex items-center gap-1.5">
                    <code @click="copyToClipboard(user.username, 'Username')"
                      class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-mono cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border"
                      title="Klik untuk menyalin username">
                      {{ user.username }}
                    </code>
                    <button @click="copyToClipboard(user.username, 'Username')"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer" title="Salin Username">
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="theme-text-muted">Password</span>
                  <div class="flex items-center gap-1.5">
                    <code @click="copyToClipboard(user.password, 'Password')"
                      class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 theme-text-secondary font-mono cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors select-all border theme-border"
                      title="Klik untuk menyalin password">
                      {{
                        showPasswordMap[user.id] ? user.password : "••••••••"
                      }}
                    </code>
                    <button @click="toggleShowPassword(user.id)"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer" :title="showPasswordMap[user.id] ? 'Sembunyikan' : 'Tampilkan'
                        ">
                      <Eye v-if="!showPasswordMap[user.id]" class="w-3.5 h-3.5" />
                      <EyeOff v-else class="w-3.5 h-3.5" />
                    </button>
                    <button @click="copyToClipboard(user.password, 'Password')"
                      class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors cursor-pointer" title="Salin Password">
                      <Copy class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Action Section -->
              <div class="pt-3 border-t theme-border">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium theme-text-muted">Aksi Akun</span>
                  <span
                    v-if="actionLoading === user.id"
                    class="text-xs text-amber-500/90 flex items-center gap-1 font-medium"
                  >
                    <RefreshCw class="w-3 h-3 animate-spin shrink-0" />
                    <span>Memproses...</span>
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <!-- QR Code Login -->
                  <UiBaseButton
                    text="QR Login"
                    title="QR Login"
                    size="sm"
                    class="w-full justify-center"
                    @click="openQrModal(user)"
                  >
                    <template #icon><QrCode class="w-3.5 h-3.5 shrink-0" /></template>
                  </UiBaseButton>

                  <!-- Ubah Role -->
                  <UiBaseButton
                    text="Ubah Role"
                    title="Ubah Role Akun"
                    size="sm"
                    class="w-full justify-center"
                    :disabled="actionLoading === user.id"
                    @click="openRoleModal(user)"
                  >
                    <template #icon><UserCog class="w-3.5 h-3.5 shrink-0 text-violet-400" /></template>
                  </UiBaseButton>

                  <!-- Edit Password Manual -->
                  <UiBaseButton
                    text="Edit Sandi"
                    title="Edit Password Manual"
                    size="sm"
                    class="w-full justify-center"
                    :disabled="actionLoading === user.id"
                    @click="openEditPasswordModal(user)"
                  >
                    <template #icon><Key class="w-3.5 h-3.5 shrink-0" /></template>
                  </UiBaseButton>

                  <!-- Reset Password -->
                  <UiBaseButton
                    text="Reset Sandi"
                    title="Reset Password"
                    size="sm"
                    class="w-full justify-center"
                    :disabled="actionLoading === user.id"
                    @click="resetPassword(user)"
                  >
                    <template #icon>
                      <RefreshCw class="w-3.5 h-3.5 shrink-0" :class="{ 'animate-spin': actionLoading === user.id }" />
                    </template>
                  </UiBaseButton>

                  <!-- Toggle Active -->
                  <UiBaseButton
                    :text="user.is_active ? 'Nonaktif' : 'Aktifkan'"
                    :title="user.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                    size="sm"
                    class="col-span-2 w-full justify-center"
                    :disabled="actionLoading === user.id || user.role === 'admin'"
                    @click="toggleActive(user)"
                  >
                    <template #icon>
                      <Ban v-if="user.is_active" class="w-3.5 h-3.5 shrink-0" />
                      <Check v-else class="w-3.5 h-3.5 shrink-0" />
                    </template>
                  </UiBaseButton>

                  <!-- Delete -->
                  <UiBaseButton
                    text="Hapus Akun"
                    title="Hapus Akun"
                    size="sm"
                    class="col-span-2 w-full justify-center text-red-500 hover:text-red-400 hover:border-red-500/30"
                    :disabled="actionLoading === user.id || user.role === 'admin'"
                    @click="deleteUser(user)"
                  >
                    <template #icon><Trash2 class="w-3.5 h-3.5 text-red-500 shrink-0" /></template>
                  </UiBaseButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div v-if="users.length > 0" class="mt-3 text-xs text-zinc-500">
          Total: {{ users.length }} akun ({{
            users.filter((u) => u.role === "guru").length
          }}
          guru, {{users.filter((u) => u.role === "kepala_madrasah").length}} kepala madrasah, {{users.filter((u) =>
            u.role
            === "admin").length }} admin)
        </div>
      </div>

      <!-- QR Code Modal -->
      <div v-if="isQrModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        @click.self="closeQrModal">
        <div
          class="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl transition-all duration-300 transform scale-100">
          <!-- Header -->
          <div class="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
            <h3 class="text-lg font-semibold text-white flex items-center gap-2">
              <QrCode class="w-5 h-5 text-blue-500" />
              <span>QR Code Login</span>
            </h3>
            <button @click="closeQrModal" class="text-zinc-400 hover:text-zinc-200 transition-colors p-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Body -->
          <div class="flex flex-col items-center gap-4 text-center" v-if="selectedUserForQr">
            <div>
              <p class="text-sm font-semibold text-zinc-200">
                {{ selectedUserForQr.display_name || "-" }}
              </p>
              <p class="text-xs text-zinc-500 mt-1">
                Username: <code class="text-emerald-400 font-mono px-1 py-0.5 rounded bg-zinc-800">{{
                  selectedUserForQr.username }}</code>
              </p>
            </div>

            <!-- QR Container -->
            <div class="p-4 bg-white rounded-xl shadow-inner border border-zinc-700 min-h-58 flex items-center justify-center">
              <div v-if="isGeneratingQr" class="w-50 h-50 flex flex-col items-center justify-center text-zinc-500 gap-2">
                <span class="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
                <span class="text-xs">Membuat token QR aman...</span>
              </div>
              <div v-else-if="generatedQrToken" id="qr-code-svg-container">
                <QrcodeVue :value="generatedQrToken" :size="200" level="H" render-as="svg" />
              </div>
              <div v-else class="w-50 h-50 flex flex-col items-center justify-center text-zinc-500 gap-2 px-4">
                <QrCode class="w-10 h-10 opacity-40" />
                <span class="text-xs">Klik "Buat Token QR Baru" untuk menghasilkan QR Code login yang aman.</span>
              </div>
            </div>

            <p v-if="generatedQrToken" class="text-[11px] text-amber-400/90 leading-relaxed">
              Token QR aman (tanpa password) hanya ditampilkan sekali ini. Segera unduh/cetak kartu QR sebelum menutup modal.
            </p>
            <p v-else class="text-xs text-zinc-400">
              Scan QR token resmi pada halaman login aplikasi untuk masuk otomatis tanpa mengekspos password.
            </p>
          </div>

          <!-- Footer -->
          <div class="flex flex-wrap items-center justify-end gap-2 mt-6 pt-3 border-t border-zinc-800">
            <UiBaseButton text="Tutup" @click="closeQrModal" />
            <UiBaseButton
              :text="isGeneratingQr ? 'Membuat...' : 'Buat Token Baru'"
              :disabled="isGeneratingQr"
              @click="generateNewQrToken"
            />
            <UiBaseButton
              text="Unduh SVG"
              :disabled="!generatedQrToken || isGeneratingQr"
              @click="downloadQrCodeSvg"
            />
          </div>
        </div>
      </div>

      <!-- Edit Password Modal -->
      <div v-if="isEditPasswordModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        @click.self="closeEditPasswordModal">
        <div
          class="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl transition-all duration-300 transform scale-100">
          <!-- Header -->
          <div class="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
            <h3 class="text-lg font-semibold text-white flex items-center gap-2">
              <Key class="w-5 h-5 text-emerald-500" />
              <span>Edit Password Manual</span>
            </h3>
            <button @click="closeEditPasswordModal" class="text-zinc-400 hover:text-zinc-200 transition-colors p-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Body -->
          <div class="space-y-4" v-if="selectedUserForPassword">
            <div>
              <p class="text-xs text-zinc-500">Nama Guru / Akun</p>
              <p class="text-sm font-semibold text-zinc-200">
                {{ selectedUserForPassword.display_name || "-" }}
              </p>
            </div>
            <div>
              <p class="text-xs text-zinc-500">Username</p>
              <code class="px-2 py-0.5 rounded bg-zinc-800 text-emerald-400 text-xs font-mono">
          {{ selectedUserForPassword.username }}
        </code>
            </div>

            <!-- Password Input -->
            <div class="space-y-1.5">
              <label class="text-xs text-zinc-400 font-medium">Password Baru</label>
              <div class="relative">
                <input v-model="manualPasswordInput" :type="showManualPassword ? 'text' : 'password'"
                  placeholder="Masukkan password baru..."
                  class="w-full h-10 pl-3 pr-10 rounded-lg border bg-zinc-800/40 text-white placeholder-zinc-500 border-zinc-700/50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all duration-200 text-sm font-mono"
                  @keyup.enter="saveManualPassword" />
                <button type="button" @click="showManualPassword = !showManualPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors">
                  <Eye v-if="!showManualPassword" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
              </div>
              <div class="flex items-center justify-between pt-1">
                <span class="text-[11px] text-zinc-500">Minimal 4 karakter</span>
                <button type="button" @click="generateSuggestedPassword"
                  class="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                  Generate Acak
                </button>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 mt-6 pt-3 border-t border-zinc-800">
            <UiBaseButton
              text="Batal"
              :disabled="isSubmittingManualPassword"
              @click="closeEditPasswordModal"
            />
            <UiBaseButton
              text="Simpan"
              :loading="isSubmittingManualPassword"
              :disabled="isSubmittingManualPassword"
              @click="saveManualPassword"
            />
          </div>
        </div>
      </div>

      <!-- Modal Ubah Role -->
      <div v-if="isRoleModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        @click.self="closeRoleModal">
        <div
          class="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl transition-all duration-300 transform scale-100">
          <!-- Header -->
          <div class="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
            <h3 class="text-lg font-semibold text-white flex items-center gap-2">
              <UserCog class="w-5 h-5 text-violet-400" />
              <span>Ubah Role Akun</span>
            </h3>
            <button @click="closeRoleModal" class="text-zinc-400 hover:text-zinc-200 transition-colors p-1">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="space-y-4" v-if="selectedUserForRole">
            <div>
              <p class="text-xs text-zinc-500">Nama Guru / Akun</p>
              <p class="text-sm font-semibold text-zinc-200">
                {{ selectedUserForRole.display_name || "-" }}
              </p>
            </div>
            <div>
              <p class="text-xs text-zinc-500">Username</p>
              <code class="px-2 py-0.5 rounded bg-zinc-800 text-emerald-400 text-xs font-mono">
                {{ selectedUserForRole.username }}
              </code>
            </div>

            <!-- Role Selector -->
            <div class="space-y-2 pt-1">
              <label class="text-xs text-zinc-400 font-medium">Pilih Role Akses:</label>
              <div class="space-y-2.5">
                <div
                  v-for="roleOpt in roleOptions"
                  :key="roleOpt.value"
                  @click="selectedRoleInput = roleOpt.value"
                  class="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200"
                  :class="selectedRoleInput === roleOpt.value
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-zinc-800 bg-zinc-800/30 hover:border-zinc-700'"
                >
                  <input
                    type="radio"
                    :id="'role-' + roleOpt.value"
                    :value="roleOpt.value"
                    v-model="selectedRoleInput"
                    class="mt-1 accent-emerald-500"
                  />
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-zinc-200">{{ roleOpt.label }}</span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-semibold border" :class="roleOpt.badgeClass">
                        {{ roleOpt.badgeText }}
                      </span>
                    </div>
                    <p class="text-xs text-zinc-400 mt-1 leading-relaxed">{{ roleOpt.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 mt-6 pt-3 border-t border-zinc-800">
            <UiBaseButton
              text="Batal"
              :disabled="isSubmittingRole"
              @click="closeRoleModal"
            />
            <UiBaseButton
              text="Simpan Role"
              :loading="isSubmittingRole"
              :disabled="isSubmittingRole || selectedRoleInput === selectedUserForRole?.role"
              @click="saveRole"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useAuth } from "~/composables/auth/useAuth";
import { useNotiflix } from "~/composables/ui/useFeedback";
import QrcodeVue from "qrcode.vue";
import * as XLSX from "xlsx";
import type { TableColumn } from "~/components/ui/BaseTable.vue";
import {
  UserPlus,
  RefreshCw,
  Loader2,
  Key,
  KeyRound,
  Eye,
  EyeOff,
  Ban,
  Check,
  Trash2,
  FileSpreadsheet,
  Printer,
  QrCode,
  Copy,
  UserCog,
  X,
} from "lucide-vue-next";

definePageMeta({
  requiresAuth: true,
  role: "admin",
});

interface AccountUser {
  id: number | string;
  username: string;
  password?: string;
  display_name?: string | null;
  role?: string;
  is_active?: boolean | number;
  gtk_nuptk?: string | null;
  [key: string]: any;
}
const { Notify, Confirm } = useNotiflix();

const users = ref<AccountUser[]>([]);
const tableColumns: TableColumn[] = [
  { key: "no", label: "No", align: "center", width: "w-14" },
  { key: "display_name", label: "Nama Guru / Akun", nowrap: true },
  { key: "username", label: "Username", nowrap: true },
  { key: "password", label: "Password", nowrap: true },
  { key: "role", label: "Role", nowrap: true },
  { key: "is_active", label: "Status", nowrap: true },
  { key: "actions", label: "Aksi", align: "center", width: "w-48" },
];
const isLoading = ref<boolean>(false);
const isSeeding = ref<boolean>(false);
const actionLoading = ref<number | string | null>(null);
const searchQuery = ref<string>("");
const showPasswordMap = ref<Record<string | number, boolean>>({});

const isEditPasswordModalOpen = ref<boolean>(false);
const selectedUserForPassword = ref<AccountUser | null>(null);
const manualPasswordInput = ref<string>("");
const showManualPassword = ref<boolean>(false);

const isQrModalOpen = ref<boolean>(false);
const selectedUserForQr = ref<AccountUser | null>(null);
const generatedQrToken = ref<string>("");
const isGeneratingQr = ref<boolean>(false);

const isRoleModalOpen = ref<boolean>(false);
const selectedUserForRole = ref<AccountUser | null>(null);
const selectedRoleInput = ref<string>("guru");
const isSubmittingRole = ref<boolean>(false);

const roleOptions = [
  {
    value: "guru",
    label: "Guru",
    badgeText: "Guru",
    badgeClass: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 dark:border-emerald-500/30",
    desc: "Akses akun guru standar (Jadwal mengajar, nilai asesmen, pengisian EDM, kalender pendidikan, dan akun GTK mandiri).",
  },
  {
    value: "kepala_madrasah",
    label: "Kepala Madrasah",
    badgeText: "Kepala Madrasah",
    badgeClass: "bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400 border-violet-500/20 dark:border-violet-500/30",
    desc: "Akses pimpinan madrasah (Melihat seluruh data GTK, Dokumen BOS, monitoring absensi, rekap EDM, dan jadwal ujian).",
  },
  {
    value: "admin",
    label: "Admin",
    badgeText: "Administrator",
    badgeClass: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/20 dark:border-amber-500/30",
    desc: "Akses penuh pengelolaan sistem, master data, akun guru, dan konfigurasi madrasah.",
  },
];

const openRoleModal = (user: AccountUser): void => {
  selectedUserForRole.value = user;
  selectedRoleInput.value = user.role || "guru";
  isRoleModalOpen.value = true;
};

const closeRoleModal = (): void => {
  isRoleModalOpen.value = false;
  selectedUserForRole.value = null;
};

const saveRole = async (): Promise<void> => {
  const user = selectedUserForRole.value;
  if (!user) return;

  const newRole = selectedRoleInput.value;
  if (!newRole) return;

  isSubmittingRole.value = true;
  try {
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "update-user",
        userId: user.id,
        role: newRole,
      }),
    });

    if (!response.ok) {
      throw new Error("Gagal mengubah role akun");
    }

    // Update local state
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], role: newRole };
    }

    const roleName = newRole === "admin" ? "Admin" : newRole === "kepala_madrasah" ? "Kepala Madrasah" : "Guru";
    Notify?.success?.(
      `Role ${user.display_name || user.username} berhasil diubah menjadi ${roleName}`,
    );
    closeRoleModal();
  } catch (err) {
    console.error("Gagal mengubah role:", err);
    Notify?.failure?.("Gagal mengubah role akun");
  } finally {
    isSubmittingRole.value = false;
  }
};

const copyToClipboard = async (text?: string, label?: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text || "");
    Notify?.success?.(`${label || "Teks"} berhasil disalin ke clipboard`);
  } catch (err) {
    console.error("Gagal menyalin:", err);
    Notify?.failure?.("Gagal menyalin ke clipboard");
  }
};

const generateNewQrToken = async (): Promise<void> => {
  if (!selectedUserForQr.value) return;
  isGeneratingQr.value = true;
  generatedQrToken.value = "";
  try {
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "create-qr-token",
        userId: selectedUserForQr.value.id,
        label: `QR Login ${selectedUserForQr.value.username}`,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.qrToken) {
      throw new Error(data.statusMessage || data.error || "Gagal membuat token QR");
    }

    generatedQrToken.value = data.qrToken;
    Notify?.success?.("Token QR baru berhasil dibuat");
  } catch (err: any) {
    console.error("Gagal membuat token QR:", err);
    Notify?.failure?.(err?.message || "Gagal membuat token QR");
  } finally {
    isGeneratingQr.value = false;
  }
};

const openQrModal = async (user: AccountUser): Promise<void> => {
  selectedUserForQr.value = user;
  generatedQrToken.value = "";
  isQrModalOpen.value = true;
  await generateNewQrToken();
};

const closeQrModal = (): void => {
  isQrModalOpen.value = false;
  selectedUserForQr.value = null;
  generatedQrToken.value = "";
};

const downloadQrCodeSvg = (): void => {
  const container = document.getElementById("qr-code-svg-container");
  if (!container) return;
  const svgEl = container.querySelector("svg");
  if (!svgEl) return;

  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgEl);

  if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!source.match(/^<svg[^>]+xmlns:xlink="http:\/\/www\.w3\.org\/1999\/xlink"/)) {
    source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  }

  source = '<?xml version="1.0" standalone="no"?>\r\n' + source;

  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = `QR_Login_${selectedUserForQr.value?.username || "user"}.svg`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  Notify?.success?.("QR Code berhasil diunduh");
};

const exportToExcel = (): void => {
  try {
    const dataToExport = filteredUsers.value.map((user, idx) => ({
      No: idx + 1,
      Nama: user.display_name || "-",
      Username: user.username,
      Password: user.password || "-",
      Role: user.role === "admin" ? "Admin" : user.role === "kepala_madrasah" ? "Kepala Madrasah" : "Guru",
      Status: user.is_active ? "Aktif" : "Nonaktif",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Akun");

    worksheet["!cols"] = [
      { wch: 5 },  // No
      { wch: 30 }, // Nama
      { wch: 20 }, // Username
      { wch: 20 }, // Password
      { wch: 20 }, // Role
      { wch: 15 }, // Status
    ];

    XLSX.writeFile(workbook, "Daftar_Akun_Guru.xlsx");
    Notify?.success?.("Berhasil mengekspor data akun ke Excel");
  } catch (err) {
    console.error("Gagal ekspor excel:", err);
    Notify?.failure?.("Gagal mengekspor data ke Excel");
  }
};

const printAccounts = (): void => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    Notify?.failure?.("Gagal membuka jendela cetak. Pastikan pop-up tidak diblokir.");
    return;
  }

  const htmlContent = `
    <html>
      <head>
        <title>Daftar Akun Guru - ${new Date().toLocaleDateString('id-ID')}</title>
        <style>
          body { font-family: sans-serif; padding: 20px; color: #333; }
          h1 { text-align: center; font-size: 20px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ccc; padding: 8px 12px; text-align: left; font-size: 13px; }
          th { background-color: #f4f4f4; }
          tr:nth-child(even) { background-color: #fafafa; }
        </style>
      </head>
      <body>
        <h1>Daftar Akun Guru / Staff</h1>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>Username</th>
              <th>Password</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${filteredUsers.value.map((user, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${user.display_name || "-"}</td>
                <td><code>${user.username}</code></td>
                <td><code>${user.password}</code></td>
                <td>${user.role === 'admin' ? 'Admin' : user.role === 'kepala_madrasah' ? 'Kepala Madrasah' : 'Guru'}</td>
                <td>${user.is_active ? 'Aktif' : 'Nonaktif'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() { window.close(); };
          };
        <\/script>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};

const filteredUsers = computed<AccountUser[]>(() => {
  if (!searchQuery.value) return users.value;
  const q = searchQuery.value.toLowerCase();
  return users.value.filter(
    (u) =>
      (u.display_name && u.display_name.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.gtk_nuptk && u.gtk_nuptk.toLowerCase().includes(q)),
  );
});

const toggleShowPassword = (userId: string | number): void => {
  showPasswordMap.value = {
    ...showPasswordMap.value,
    [userId]: !showPasswordMap.value[userId],
  };
};

/**
 * Fetch semua akun dari server
 */
const loadUsers = async (): Promise<void> => {
  isLoading.value = true;
  try {
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "get-users" }),
    });

    if (!response.ok) {
      throw new Error("Gagal memuat daftar akun");
    }

    const data = await response.json();
    users.value = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Gagal memuat akun:", err);
    Notify?.failure?.("Gagal memuat daftar akun");
  } finally {
    isLoading.value = false;
  }
};

/**
 * Buat akun guru otomatis dari data GTK
 */
const handleSeedGuru = async (): Promise<void> => {
  Confirm?.show(
    "Buat Akun Otomatis",
    "Akan membuat akun login untuk semua guru di Data GTK yang belum memiliki akun. Username menggunakan Peg ID dan password akan diacak.",
    "Ya, Buat",
    "Batal",
    async () => {
      isSeeding.value = true;
      try {
        const response = await fetch("/api/auth-proxy", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "seed-guru" }),
        });

        if (!response.ok) {
          throw new Error("Gagal membuat akun guru");
        }

        const result = await response.json();
        Notify?.success?.(
          result.message || `Berhasil membuat ${result.created} akun guru`,
        );

        // Reload users
        await loadUsers();
      } catch (err) {
        console.error("Gagal seed guru:", err);
        Notify?.failure?.("Gagal membuat akun guru otomatis");
      } finally {
        isSeeding.value = false;
      }
    },
    () => { },
  );
};

/**
 * Reset password akun
 */
const resetPassword = async (user: AccountUser): Promise<void> => {
  Confirm?.show(
    "Reset Password",
    `Apakah Anda yakin ingin mereset password untuk ${user.display_name || user.username}? Password baru akan diacak.`,
    "Ya, Reset",
    "Batal",
    async () => {
      actionLoading.value = user.id;
      try {
        // Generate random password
        const chars = "abcdefghjkmnpqrstuvwxyz23456789";
        let newPassword = "";
        for (let i = 0; i < 8; i++) {
          newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        const response = await fetch("/api/auth-proxy", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "update-user",
            userId: user.id,
            password: newPassword,
          }),
        });

        if (!response.ok) {
          throw new Error("Gagal mereset password");
        }

        // Update local state
        const idx = users.value.findIndex((u) => u.id === user.id);
        if (idx !== -1) {
          users.value[idx] = { ...users.value[idx], password: newPassword };
        }

        // Auto-show new password
        showPasswordMap.value = {
          ...showPasswordMap.value,
          [user.id]: true,
        };

        Notify?.success?.(
          `Password ${user.display_name || user.username} berhasil direset`,
        );
      } catch (err) {
        console.error("Gagal reset password:", err);
        Notify?.failure?.("Gagal mereset password");
      } finally {
        actionLoading.value = null;
      }
    },
    () => { },
  );
};

/**
 * Membuka modal edit password manual
 */
const openEditPasswordModal = (user: AccountUser): void => {
  selectedUserForPassword.value = user;
  manualPasswordInput.value = "";
  showManualPassword.value = false;
  isEditPasswordModalOpen.value = true;
};

/**
 * Menutup modal edit password manual
 */
const closeEditPasswordModal = (): void => {
  isEditPasswordModalOpen.value = false;
  selectedUserForPassword.value = null;
  manualPasswordInput.value = "";
};

/**
 * Generate password acak 8 karakter di input manual
 */
const generateSuggestedPassword = (): void => {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let newPassword = "";
  for (let i = 0; i < 8; i++) {
    newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  manualPasswordInput.value = newPassword;
  showManualPassword.value = true;
};

/**
 * Menyimpan password manual
 */
const isSubmittingManualPassword = ref<boolean>(false);
const saveManualPassword = async (): Promise<void> => {
  const user = selectedUserForPassword.value;
  if (!user) return;

  const password = manualPasswordInput.value.trim();
  if (!password) {
    Notify?.warning?.("Password tidak boleh kosong");
    return;
  }

  if (password.length < 4) {
    Notify?.warning?.("Password minimal terdiri dari 4 karakter");
    return;
  }

  isSubmittingManualPassword.value = true;
  try {
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "update-user",
        userId: user.id,
        password: password,
      }),
    });

    if (!response.ok) {
      throw new Error("Gagal menyimpan password baru");
    }

    // Update local state
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], password: password };
    }

    // Auto-show password di list utama
    showPasswordMap.value = {
      ...showPasswordMap.value,
      [user.id]: true,
    };

    Notify?.success?.(
      `Password untuk ${user.display_name || user.username} berhasil diperbarui`,
    );
    closeEditPasswordModal();
  } catch (err) {
    console.error("Gagal menyimpan password manual:", err);
    Notify?.failure?.("Gagal menyimpan password baru");
  } finally {
    isSubmittingManualPassword.value = false;
  }
};

/**
 * Toggle status aktif/nonaktif
 */
const toggleActive = async (user: AccountUser): Promise<void> => {
  const newStatus = !user.is_active;
  const statusText = newStatus ? "mengaktifkan" : "menonaktifkan";

  actionLoading.value = user.id;
  try {
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "update-user",
        userId: user.id,
        is_active: newStatus,
      }),
    });

    if (!response.ok) {
      throw new Error(`Gagal ${statusText} akun`);
    }

    // Update local state
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users.value[idx] = {
        ...users.value[idx],
        is_active: newStatus ? 1 : 0,
      };
    }

    Notify?.success?.(
      `Akun ${user.display_name || user.username} berhasil di${newStatus ? "aktifkan" : "nonaktifkan"}`,
    );
  } catch (err) {
    console.error(`Gagal ${statusText}:`, err);
    Notify?.failure?.(`Gagal ${statusText} akun`);
  } finally {
    actionLoading.value = null;
  }
};

/**
 * Hapus akun
 */
const deleteUser = async (user: AccountUser): Promise<void> => {
  if (user.role === "admin") return;

  Confirm?.show(
    "Hapus Akun",
    `Apakah Anda yakin ingin menghapus akun ${user.display_name || user.username}? Tindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus",
    "Batal",
    async () => {
      actionLoading.value = user.id;
      try {
        const response = await fetch("/api/auth-proxy", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "delete-user",
            userId: user.id,
          }),
        });

        if (!response.ok) {
          throw new Error("Gagal menghapus akun");
        }

        // Remove from local state
        users.value = users.value.filter((u) => u.id !== user.id);

        Notify?.success?.(
          `Akun ${user.display_name || user.username} berhasil dihapus`,
        );
      } catch (err) {
        console.error("Gagal menghapus:", err);
        Notify?.failure?.("Gagal menghapus akun");
      } finally {
        actionLoading.value = null;
      }
    },
    () => { },
  );
};

onMounted(() => {
  loadUsers();
});
</script>
