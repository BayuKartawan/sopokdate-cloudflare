<template>
  <div class="min-h-screen">
    <div class="page-layout px-4 sm:px-6 py-4">
      <!-- Header -->
      <UiPageHeader
        title="Pengelola Akses"
        subtitle="Atur menu yang dapat diakses oleh setiap role atau per guru individu"
        :breadcrumbs="breadcrumbs"
      />

      <!-- Tab Switcher -->
      <div class="mt-4">
        <BaseTabs
          v-model="activeTab"
          :items="tabItems"
          variant="segmented"
          full-width
        />
      </div>

      <!-- ======================== TAB: Akses per Role ======================== -->
      <div v-if="activeTab === 'role'" class="mt-5">
        <!-- Role Selector -->
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 mb-5 p-4 rounded-xl border theme-border theme-bg-surface">
          <label class="text-sm font-semibold theme-text-heading">Pilih Role Akses:</label>
          <div class="flex flex-wrap gap-2">
            <BaseButton
              v-for="r in managedRoles"
              :key="r.value"
              :text="r.label"
              :variant="selectedRole === r.value ? 'primary' : 'secondary'"
              size="sm"
              @click="selectRole(r.value)"
            >
              <template #icon>
                <Shield class="w-3.5 h-3.5" />
              </template>
            </BaseButton>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="isLoadingRole" class="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
          <span class="text-sm theme-text-secondary">Memuat pengaturan akses role...</span>
        </div>

        <!-- Menu Access Cards -->
        <div v-else-if="selectedRole" class="space-y-4">
          <!-- Select All Card -->
          <div
            class="flex items-center justify-between p-3.5 sm:p-4 rounded-xl border theme-border bg-slate-50 dark:bg-slate-900/60 shadow-xs"
          >
            <label class="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                :checked="isAllRoleChecked"
                :indeterminate="isRoleIndeterminate"
                @change="toggleAllRole"
                class="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
              />
              <span class="text-sm font-semibold theme-text-heading">Pilih Semua Menu</span>
            </label>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              {{ roleCheckedCount }} / {{ roleMenuFlat.length }} dipilih
            </span>
          </div>

          <!-- Groups -->
          <div class="space-y-3">
            <div
              v-for="group in roleMenuGroups"
              :key="group.label"
              class="rounded-xl border theme-border theme-bg-surface overflow-hidden shadow-xs"
            >
              <!-- Group header -->
              <div
                class="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b theme-border"
              >
                <label class="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    :checked="isGroupRoleChecked(group.label)"
                    :indeterminate="isGroupRoleIndeterminate(group.label)"
                    @change="toggleGroupRole(group.label)"
                    class="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                  />
                  <span class="text-sm font-semibold theme-text-heading">{{ group.label }}</span>
                </label>
                <span class="text-xs theme-text-muted font-medium">
                  {{ getGroupRoleCheckedCount(group.label) }} / {{ group.items.length }}
                </span>
              </div>

              <!-- Group items -->
              <div class="divide-y theme-border">
                <label
                  v-for="item in group.items"
                  :key="item.to"
                  class="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer select-none"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      :checked="roleAccessMap[item.to]"
                      @change="toggleRoleItem(item.to)"
                      class="w-4 h-4 rounded accent-emerald-500 cursor-pointer shrink-0"
                    />
                    <span class="text-sm theme-text truncate">{{ item.label }}</span>
                  </div>
                  <code class="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 theme-text-secondary border theme-border shrink-0 hidden sm:inline-block">
                    {{ item.to }}
                  </code>
                </label>
              </div>
            </div>
          </div>

          <!-- Sticky Bottom Action Bar -->
          <div
            class="sticky bottom-4 z-20 mt-6 p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface/95 backdrop-blur-md shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3"
          >
            <div class="flex items-center gap-2 text-xs sm:text-sm theme-text">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                <Check class="w-3.5 h-3.5" />
                {{ roleCheckedCount }} / {{ roleMenuFlat.length }} Menu Aktif
              </span>
              <span class="theme-text-muted hidden sm:inline">Role: {{ selectedRole === "admin" ? "Admin" : selectedRole === "kepala_madrasah" ? "Kepala Madrasah" : "Guru" }}</span>
            </div>

            <BaseButton
              text="Simpan Pengaturan Role"
              variant="primary"
              size="md"
              :disabled="isSavingRole"
              :loading="isSavingRole"
              class="w-full sm:w-auto"
              @click="saveRoleAccess"
            >
              <template #icon>
                <Save class="w-4 h-4" />
              </template>
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- ======================== TAB: Akses per Guru ======================== -->
      <div v-if="activeTab === 'user'" class="mt-5">
        <!-- Guru Selector Card -->
        <div class="p-4 sm:p-5 rounded-xl border theme-border theme-bg-surface shadow-xs mb-5 space-y-4">
          <div>
            <label class="text-sm theme-text-heading font-semibold mb-2 block">Pilih Guru / Akun:</label>
            <SearchableSelect
              v-model="selectedUserId"
              :options="guruUsersOptions"
              option-label="display_name"
              option-value="id"
              placeholder="-- Pilih Guru / Akun --"
              search-placeholder="Cari nama atau username..."
              class="w-full"
              @change="loadUserAccess"
            />
          </div>

          <!-- Custom / Default Badge & Reset Button -->
          <div
            v-if="selectedUserId && userHasCustom"
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/20"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <Sparkles class="w-4 h-4 text-violet-500 shrink-0" />
              <span class="text-xs sm:text-sm text-violet-700 dark:text-violet-300">
                Guru ini memiliki pengaturan akses <strong>khusus (custom)</strong> yang berbeda dari default role.
              </span>
            </div>
            <BaseButton
              text="Reset ke Default Role"
              variant="secondary"
              size="sm"
              :disabled="isResettingUser"
              :loading="isResettingUser"
              class="shrink-0 text-amber-600 dark:text-amber-400 hover:border-amber-500/40"
              @click="resetUserAccess"
            >
              <template #icon>
                <RotateCcw class="w-3.5 h-3.5 text-amber-500" />
              </template>
            </BaseButton>
          </div>

          <div
            v-else-if="selectedUserId && !userHasCustom && !isLoadingUser"
            class="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border theme-border"
          >
            <Info class="w-4 h-4 text-emerald-500 shrink-0" />
            <span class="text-xs sm:text-sm theme-text-secondary">
              Guru ini saat ini menggunakan pengaturan akses <strong>default role</strong>. Ubah centang menu di bawah untuk mengaktifkan pengaturan khusus bagi guru ini.
            </span>
          </div>
        </div>

        <!-- Loading States -->
        <div v-if="isLoadingUser" class="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
          <span class="text-sm theme-text-secondary">Memuat pengaturan akses guru...</span>
        </div>

        <div v-else-if="isLoadingUsers" class="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 class="w-8 h-8 text-emerald-500 animate-spin" />
          <span class="text-sm theme-text-secondary">Memuat daftar guru...</span>
        </div>

        <!-- Empty: No guru selected -->
        <div
          v-else-if="!selectedUserId"
          class="text-center py-16 px-4 rounded-2xl border theme-border theme-bg-surface shadow-xs"
        >
          <UserCog class="w-14 h-14 mx-auto mb-3 theme-text-muted opacity-40" />
          <h3 class="theme-text-heading text-base font-semibold mb-1">
            Belum Ada Guru Dipilih
          </h3>
          <p class="theme-text-muted text-xs max-w-sm mx-auto">
            Silakan pilih guru dari dropdown di atas untuk melihat dan mengatur hak akses menu individual.
          </p>
        </div>

        <!-- User Menu Access Cards -->
        <div v-else-if="selectedUserId" class="space-y-4">
          <!-- Select All Card -->
          <div
            class="flex items-center justify-between p-3.5 sm:p-4 rounded-xl border theme-border bg-slate-50 dark:bg-slate-900/60 shadow-xs"
          >
            <label class="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                :checked="isAllUserChecked"
                :indeterminate="isUserIndeterminate"
                @change="toggleAllUser"
                class="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
              />
              <span class="text-sm font-semibold theme-text-heading">Pilih Semua Menu</span>
            </label>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              {{ userCheckedCount }} / {{ userMenuFlat.length }} dipilih
            </span>
          </div>

          <!-- Groups -->
          <div class="space-y-3">
            <div
              v-for="group in userMenuGroups"
              :key="group.label"
              class="rounded-xl border theme-border theme-bg-surface overflow-hidden shadow-xs"
            >
              <!-- Group Header -->
              <div
                class="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b theme-border"
              >
                <label class="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    :checked="isGroupUserChecked(group.label)"
                    :indeterminate="isGroupUserIndeterminate(group.label)"
                    @change="toggleGroupUser(group.label)"
                    class="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                  />
                  <span class="text-sm font-semibold theme-text-heading">{{ group.label }}</span>
                </label>
                <span class="text-xs theme-text-muted font-medium">
                  {{ getGroupUserCheckedCount(group.label) }} / {{ group.items.length }}
                </span>
              </div>

              <!-- Group items -->
              <div class="divide-y theme-border">
                <label
                  v-for="item in group.items"
                  :key="item.to"
                  class="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer select-none"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      :checked="userAccessMap[item.to]"
                      @change="toggleUserItem(item.to)"
                      class="w-4 h-4 rounded accent-emerald-500 cursor-pointer shrink-0"
                    />
                    <span class="text-sm theme-text truncate">{{ item.label }}</span>
                  </div>
                  <code class="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 theme-text-secondary border theme-border shrink-0 hidden sm:inline-block">
                    {{ item.to }}
                  </code>
                </label>
              </div>
            </div>
          </div>

          <!-- Sticky Bottom Action Bar -->
          <div
            class="sticky bottom-4 z-20 mt-6 p-3.5 sm:p-4 rounded-2xl border theme-border theme-bg-surface/95 backdrop-blur-md shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3"
          >
            <div class="flex items-center gap-2 text-xs sm:text-sm theme-text">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                <Check class="w-3.5 h-3.5" />
                {{ userCheckedCount }} / {{ userMenuFlat.length }} Menu Aktif
              </span>
              <span v-if="userHasCustom" class="text-xs font-medium text-violet-600 dark:text-violet-400 hidden sm:inline">
                (Pengaturan Custom)
              </span>
              <span v-else class="text-xs theme-text-muted hidden sm:inline">
                (Default Role)
              </span>
            </div>

            <BaseButton
              text="Simpan Pengaturan Guru"
              variant="primary"
              size="md"
              :disabled="isSavingUser"
              :loading="isSavingUser"
              class="w-full sm:w-auto"
              @click="saveUserAccess"
            >
              <template #icon>
                <Save class="w-4 h-4" />
              </template>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from "vue";
import {
  Shield,
  UserCog,
  Loader2,
  Save,
  RotateCcw,
  Sparkles,
  Info,
  Check,
} from "lucide-vue-next";
import UiPageHeader from "~/components/ui/PageHeader.vue";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import { useAuth } from "~/composables/auth/useAuth";
import { useMenuConfig } from "~/composables/ui/useMenuConfig";
import { useNotiflix } from "~/composables/ui/useFeedback";

definePageMeta({
  requiresAuth: true,
  role: "admin",
});

const breadcrumbs = [
  { label: "Beranda", to: "/" },
  { label: "Akun GTK", to: "/gtk/account" },
  { label: "Pengelola Akses" },
];

interface FlatMenuItem {
  to: string;
  label: string;
  group: string;
}

interface MenuGroup {
  label: string;
  items: FlatMenuItem[];
}

interface ManagedRole {
  value: string;
  label: string;
}

interface GuruUser {
  id: number;
  display_name?: string | null;
  username?: string;
  role?: string;
  [key: string]: any;
}

const { getToken, refreshMenuAccess } = useAuth();
const { getAllMenuKeysFlat } = useMenuConfig();

const { Notify } = useNotiflix();
const showToast = (
  message: string,
  type: "info" | "error" | "failure" | "success" | "warning" = "info",
): void => {
  if (type === "error" || type === "failure") {
    Notify.failure(message);
  } else if (type === "success") {
    Notify.success(message);
  } else if (type === "warning") {
    Notify.warning(message);
  } else {
    Notify.info(message);
  }
};

// ======================== SHARED ========================
const activeTab = ref<"role" | "user">("role");
const tabItems = [
  { key: "role", label: "Akses per Role", icon: Shield },
  { key: "user", label: "Akses per Guru", icon: UserCog },
];
const allMenuFlat = computed<FlatMenuItem[]>(() => getAllMenuKeysFlat());

// Helper to group flat menu items
const groupMenuItems = (flatItems: FlatMenuItem[]): MenuGroup[] => {
  const groups: Record<string, MenuGroup> = {};
  flatItems.forEach((item) => {
    if (!groups[item.group]) {
      groups[item.group] = { label: item.group, items: [] };
    }
    groups[item.group].items.push(item);
  });
  return Object.values(groups);
};

const managedRoles: ManagedRole[] = [
  { value: "guru", label: "Guru" },
  { value: "kepala_madrasah", label: "Kepala Madrasah" },
];

// ======================== TAB: ROLE ========================
const selectedRole = ref<string>("guru");
const isLoadingRole = ref<boolean>(false);
const isSavingRole = ref<boolean>(false);
const roleAccessMap = reactive<Record<string, boolean>>({});

// Filtered menu list for the currently selected role
const roleMenuFlat = computed<FlatMenuItem[]>(() => getAllMenuKeysFlat(selectedRole.value));
const roleMenuGroups = computed<MenuGroup[]>(() => groupMenuItems(roleMenuFlat.value));

const roleCheckedCount = computed<number>(() => {
  return roleMenuFlat.value.filter((item) => roleAccessMap[item.to]).length;
});

const isAllRoleChecked = computed<boolean>(() => {
  return roleMenuFlat.value.length > 0 && roleCheckedCount.value === roleMenuFlat.value.length;
});

const isRoleIndeterminate = computed<boolean>(() => {
  return roleCheckedCount.value > 0 && roleCheckedCount.value < roleMenuFlat.value.length;
});

const isGroupRoleChecked = (groupLabel: string): boolean => {
  const group = roleMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return false;
  return group.items.every((item) => roleAccessMap[item.to]);
};

const isGroupRoleIndeterminate = (groupLabel: string): boolean => {
  const group = roleMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return false;
  const checked = group.items.filter((item) => roleAccessMap[item.to]).length;
  return checked > 0 && checked < group.items.length;
};

const getGroupRoleCheckedCount = (groupLabel: string): number => {
  const group = roleMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return 0;
  return group.items.filter((item) => roleAccessMap[item.to]).length;
};

const toggleAllRole = (): void => {
  const newVal = !isAllRoleChecked.value;
  roleMenuFlat.value.forEach((item) => {
    roleAccessMap[item.to] = newVal;
  });
};

const toggleGroupRole = (groupLabel: string): void => {
  const group = roleMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return;
  const newVal = !isGroupRoleChecked(groupLabel);
  group.items.forEach((item) => {
    roleAccessMap[item.to] = newVal;
  });
};

const toggleRoleItem = (menuKey: string): void => {
  roleAccessMap[menuKey] = !roleAccessMap[menuKey];
};

const selectRole = async (role: string): Promise<void> => {
  selectedRole.value = role;
  await loadRoleAccess();
};

const loadRoleAccess = async (): Promise<void> => {
  if (!selectedRole.value) return;
  isLoadingRole.value = true;

  try {
    const token = getToken();
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "get-menu-akses-role",
        role: selectedRole.value,
      }),
    });

    const result = await response.json();

    // Reset all to unchecked first (only role-relevant menus)
    roleMenuFlat.value.forEach((item) => {
      roleAccessMap[item.to] = false;
    });

    if (result.success && result.menu_akses) {
      if (result.menu_akses.length === 0) {
        // Belum ada pengaturan: default semua aktif
        roleMenuFlat.value.forEach((item) => {
          roleAccessMap[item.to] = true;
        });
      } else {
        // Build a set of allowed keys for this role
        const roleKeys = new Set(roleMenuFlat.value.map((i) => i.to));
        result.menu_akses.forEach((akses: any) => {
          if (roleKeys.has(akses.menu_key)) {
            roleAccessMap[akses.menu_key] = akses.is_allowed === 1;
          }
        });
      }
    } else {
      // Default semua aktif jika belum diatur
      roleMenuFlat.value.forEach((item) => {
        roleAccessMap[item.to] = true;
      });
    }
  } catch (err) {
    console.error("Gagal memuat akses role:", err);
    showToast("Gagal memuat pengaturan akses role", "error");
  } finally {
    isLoadingRole.value = false;
  }
};

const saveRoleAccess = async (): Promise<void> => {
  if (!selectedRole.value) return;
  isSavingRole.value = true;

  try {
    const token = getToken();
    // Build a set of role-relevant keys
    const roleKeys = new Set(roleMenuFlat.value.map((i) => i.to));
    // Send all menu keys, but force is_allowed=0 for menus outside this role
    const items = allMenuFlat.value.map((item) => ({
      menu_key: item.to,
      is_allowed: roleKeys.has(item.to) && roleAccessMap[item.to] ? 1 : 0,
    }));

    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "save-menu-akses-role",
        role: selectedRole.value,
        items,
      }),
    });

    const result = await response.json();

    if (result.success) {
      await refreshMenuAccess(true);
      showToast(`Pengaturan akses untuk role "${selectedRole.value}" berhasil disimpan`, "success");
    } else {
      throw new Error(result.error || "Gagal menyimpan");
    }
  } catch (err) {
    console.error("Gagal menyimpan akses role:", err);
    showToast("Gagal menyimpan pengaturan akses", "error");
  } finally {
    isSavingRole.value = false;
  }
};

// ======================== TAB: USER (PER GURU) ========================
const selectedUserId = ref<string | number>("");
const isLoadingUser = ref<boolean>(false);
const isLoadingUsers = ref<boolean>(false);
const isSavingUser = ref<boolean>(false);
const isResettingUser = ref<boolean>(false);
const userHasCustom = ref<boolean>(false);
const userAccessMap = reactive<Record<string, boolean>>({});
const guruUsers = ref<GuruUser[]>([]);

// Format untuk SearchableSelect: tampilkan nama dan username
const guruUsersOptions = computed(() => {
  return guruUsers.value.map((u) => ({
    ...u,
    display_name: u.display_name
      ? `${u.display_name} (${u.username || "guru"})`
      : u.username || `User #${u.id}`,
  }));
});

// Get the role of the currently selected user
const selectedUserRole = computed<string>(() => {
  if (!selectedUserId.value) return "guru";
  const user = guruUsers.value.find((u) => Number(u.id) === Number(selectedUserId.value));
  return user?.role || "guru";
});

// Filtered menu list for the selected user's role
const userMenuFlat = computed<FlatMenuItem[]>(() => getAllMenuKeysFlat(selectedUserRole.value));
const userMenuGroups = computed<MenuGroup[]>(() => groupMenuItems(userMenuFlat.value));

const userCheckedCount = computed<number>(() => {
  return userMenuFlat.value.filter((item) => userAccessMap[item.to]).length;
});

const isAllUserChecked = computed<boolean>(() => {
  return userMenuFlat.value.length > 0 && userCheckedCount.value === userMenuFlat.value.length;
});

const isUserIndeterminate = computed<boolean>(() => {
  return userCheckedCount.value > 0 && userCheckedCount.value < userMenuFlat.value.length;
});

const isGroupUserChecked = (groupLabel: string): boolean => {
  const group = userMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return false;
  return group.items.every((item) => userAccessMap[item.to]);
};

const isGroupUserIndeterminate = (groupLabel: string): boolean => {
  const group = userMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return false;
  const checked = group.items.filter((item) => userAccessMap[item.to]).length;
  return checked > 0 && checked < group.items.length;
};

const getGroupUserCheckedCount = (groupLabel: string): number => {
  const group = userMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return 0;
  return group.items.filter((item) => userAccessMap[item.to]).length;
};

const toggleAllUser = (): void => {
  const newVal = !isAllUserChecked.value;
  userMenuFlat.value.forEach((item) => {
    userAccessMap[item.to] = newVal;
  });
};

const toggleGroupUser = (groupLabel: string): void => {
  const group = userMenuGroups.value.find((g) => g.label === groupLabel);
  if (!group) return;
  const newVal = !isGroupUserChecked(groupLabel);
  group.items.forEach((item) => {
    userAccessMap[item.to] = newVal;
  });
};

const toggleUserItem = (menuKey: string): void => {
  userAccessMap[menuKey] = !userAccessMap[menuKey];
};

const loadGuruUsers = async (): Promise<void> => {
  isLoadingUsers.value = true;

  try {
    const token = getToken();
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "get-users" }),
    });

    const result = await response.json();

    if (Array.isArray(result)) {
      guruUsers.value = result.filter(
        (u: any) => u.role === "guru" || u.role === "kepala_madrasah",
      );
    }
  } catch (err) {
    console.error("Gagal memuat daftar guru:", err);
    showToast("Gagal memuat daftar guru", "error");
  } finally {
    isLoadingUsers.value = false;
  }
};

const loadUserAccess = async (): Promise<void> => {
  if (!selectedUserId.value) return;
  isLoadingUser.value = true;

  try {
    const token = getToken();
    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "get-menu-akses-user",
        userId: selectedUserId.value,
      }),
    });

    const result = await response.json();

    // Reset all (only user-role-relevant menus)
    const userRoleKeys = new Set(userMenuFlat.value.map((i) => i.to));
    userMenuFlat.value.forEach((item) => {
      userAccessMap[item.to] = false;
    });

    if (result.success) {
      userHasCustom.value = result.has_custom;

      if (result.has_custom && result.menu_akses) {
        // User memiliki custom akses
        result.menu_akses.forEach((akses: any) => {
          if (userRoleKeys.has(akses.menu_key)) {
            userAccessMap[akses.menu_key] = akses.is_allowed === 1;
          }
        });
      } else {
        // User mengikuti default role — ambil data role
        const userRole = selectedUserRole.value;

        const roleResponse = await fetch("/api/auth-proxy", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "get-menu-akses-role",
            role: userRole,
          }),
        });

        const roleResult = await roleResponse.json();

        if (roleResult.success && roleResult.menu_akses && roleResult.menu_akses.length > 0) {
          roleResult.menu_akses.forEach((akses: any) => {
            if (userRoleKeys.has(akses.menu_key)) {
              userAccessMap[akses.menu_key] = akses.is_allowed === 1;
            }
          });
        } else {
          // Default: semua aktif
          userMenuFlat.value.forEach((item) => {
            userAccessMap[item.to] = true;
          });
        }
      }
    }
  } catch (err) {
    console.error("Gagal memuat akses user:", err);
    showToast("Gagal memuat pengaturan akses guru", "error");
  } finally {
    isLoadingUser.value = false;
  }
};

const saveUserAccess = async (): Promise<void> => {
  if (!selectedUserId.value) return;
  isSavingUser.value = true;

  try {
    const token = getToken();
    // Build a set of user-role-relevant keys
    const userRoleKeys = new Set(userMenuFlat.value.map((i) => i.to));
    // Send all menu keys, but force is_allowed=0 for menus outside the user's role
    const items = allMenuFlat.value.map((item) => ({
      menu_key: item.to,
      is_allowed: userRoleKeys.has(item.to) && userAccessMap[item.to] ? 1 : 0,
    }));

    const response = await fetch("/api/auth-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "save-menu-akses-user",
        userId: selectedUserId.value,
        items,
      }),
    });

    const result = await response.json();

    if (result.success) {
      userHasCustom.value = true;
      await refreshMenuAccess(true);
      showToast("Pengaturan akses guru berhasil disimpan", "success");
    } else {
      throw new Error(result.error || "Gagal menyimpan");
    }
  } catch (err) {
    console.error("Gagal menyimpan akses user:", err);
    showToast("Gagal menyimpan pengaturan akses", "error");
  } finally {
    isSavingUser.value = false;
  }
};

const resetUserAccess = async (): Promise<void> => {
  if (!selectedUserId.value) return;

  const { Confirm } = useNotiflix();
  Confirm.show(
    "Reset Akses Guru",
    "Apakah Anda yakin ingin mereset akses guru ini kembali ke pengaturan default role?",
    "Ya, Reset",
    "Batal",
    async () => {
      isResettingUser.value = true;

      try {
        const token = getToken();
        const response = await fetch("/api/auth-proxy", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "reset-menu-akses-user",
            userId: selectedUserId.value,
          }),
        });

        const result = await response.json();

        if (result.success) {
          await refreshMenuAccess(true);
          showToast("Akses guru berhasil direset ke default", "success");
          await loadUserAccess();
        } else {
          throw new Error(result.error || "Gagal mereset");
        }
      } catch (err) {
        console.error("Gagal mereset akses user:", err);
        showToast("Gagal mereset pengaturan akses", "error");
      } finally {
        isResettingUser.value = false;
      }
    },
    () => {},
  );
};

// ======================== LIFECYCLE ========================
onMounted(async () => {
  await Promise.all([loadRoleAccess(), loadGuruUsers()]);
});
</script>
