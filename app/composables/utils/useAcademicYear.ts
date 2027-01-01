import { computed } from "vue";
import { useState } from "#imports";

const STORAGE_KEY_TAPEL = "selected-tapel";
const STORAGE_KEY_SEMESTER = "selected-semester";

export type SemesterValue = "Ganjil" | "Genap";

function getSystemAcademicYear(): string {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const startYear = currentMonth >= 7 ? currentYear : currentYear - 1;
  return `${startYear}/${startYear + 1}`;
}

function getSystemSemester(): SemesterValue {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;

  return currentMonth >= 7 ? "Ganjil" : "Genap";
}

function resolveDefaultFromTapelRows(rows: any[]): {
  tapel: string;
  semester: SemesterValue;
} {
  const sysTapel = getSystemAcademicYear();
  const sysSem = getSystemSemester();

  if (!Array.isArray(rows) || rows.length === 0) {
    return { tapel: sysTapel, semester: sysSem };
  }

  const activeRow = rows.find(
    (row: any) =>
      row &&
      (row.is_active === 1 || row.is_active === true || String(row.is_active) === "1") &&
      row.tahun_pelajaran,
  );

  if (!activeRow) {
    return { tapel: sysTapel, semester: sysSem };
  }

  const rawSem = String(activeRow.semester_aktif || "").trim();
  const semester: SemesterValue =
    rawSem === "Ganjil" || rawSem === "Genap" ? rawSem : sysSem;

  return {
    tapel: String(activeRow.tahun_pelajaran).trim(),
    semester,
  };
}

function readStoredPeriod(): { tapel: string | null; semester: SemesterValue | null } {
  if (!import.meta.client) {
    return { tapel: null, semester: null };
  }

  try {
    const storedTapel = localStorage.getItem(STORAGE_KEY_TAPEL)?.trim() || null;
    const rawSem = localStorage.getItem(STORAGE_KEY_SEMESTER)?.trim() || "";
    const storedSem: SemesterValue | null =
      rawSem === "Ganjil" || rawSem === "Genap" ? rawSem : null;

    return {
      tapel: storedTapel && /^\d{4}\/\d{4}$/.test(storedTapel) ? storedTapel : null,
      semester: storedSem,
    };
  } catch {
    return { tapel: null, semester: null };
  }
}

export function useAcademicYear() {
  const pengaturanTapel = useState<any[]>("master-pengaturan-tapel", () => []);

  const defaultActiveTapel = useState<string>("academic-default-tapel", () =>
    getSystemAcademicYear(),
  );
  const defaultActiveSemester = useState<SemesterValue>("academic-default-semester", () =>
    getSystemSemester(),
  );

  const activeTapel = useState<string>("academic-active-tapel", () => {
    const stored = readStoredPeriod();
    return stored.tapel || defaultActiveTapel.value;
  });
  const activeSemester = useState<SemesterValue>("academic-active-semester", () => {
    const stored = readStoredPeriod();
    return stored.semester || defaultActiveSemester.value;
  });

  const systemAcademicYear = computed((): string => getSystemAcademicYear());
  const systemSemester = computed((): SemesterValue => getSystemSemester());

  // Backward-compatible: mengikuti periode aktif resmi madrasah (fallback tanggal sistem)
  const currentAcademicYear = computed((): string => defaultActiveTapel.value);
  const currentSemester = computed((): SemesterValue => defaultActiveSemester.value);

  const isArchiveMode = computed((): boolean => {
    return (
      activeTapel.value !== defaultActiveTapel.value ||
      activeSemester.value !== defaultActiveSemester.value
    );
  });

  const tapelOptions = computed(() => {
    const set = new Set<string>();
    const now = new Date();
    const year = now.getFullYear();
    const start = now.getMonth() + 1 >= 7 ? year : year - 1;

    set.add(`${start - 1}/${start}`);
    set.add(`${start}/${start + 1}`);
    set.add(`${start + 1}/${start + 2}`);

    if (defaultActiveTapel.value) set.add(defaultActiveTapel.value);
    if (activeTapel.value) set.add(activeTapel.value);

    (pengaturanTapel.value || []).forEach((row: any) => {
      if (row?.tahun_pelajaran) {
        set.add(String(row.tahun_pelajaran).trim());
      }
    });

    return Array.from(set)
      .filter((tp) => /^\d{4}\/\d{4}$/.test(tp))
      .sort((a, b) => b.localeCompare(a))
      .map((tp) => ({ label: tp, value: tp }));
  });

  /**
   * Dipanggil oleh useMasterData saat pengaturan_tapel selesai dimuat / di-refresh.
   * Jika user belum memilih override manual di localStorage, active period ikut tersinkron.
   */
  const syncPeriodFromMaster = (rows?: any[]): void => {
    const sourceRows = rows ?? pengaturanTapel.value;
    const resolved = resolveDefaultFromTapelRows(sourceRows);

    defaultActiveTapel.value = resolved.tapel;
    defaultActiveSemester.value = resolved.semester;

    const stored = readStoredPeriod();
    if (!stored.tapel) {
      activeTapel.value = resolved.tapel;
    }
    if (!stored.semester) {
      activeSemester.value = resolved.semester;
    }
  };

  const setActivePeriod = (tapel: string, semester: SemesterValue | string): void => {
    const cleanTapel = String(tapel || "").trim();
    const cleanSem: SemesterValue =
      String(semester || "").trim() === "Genap" ? "Genap" : "Ganjil";

    if (!cleanTapel || !/^\d{4}\/\d{4}$/.test(cleanTapel)) return;

    activeTapel.value = cleanTapel;
    activeSemester.value = cleanSem;

    if (import.meta.client) {
      try {
        localStorage.setItem(STORAGE_KEY_TAPEL, cleanTapel);
        localStorage.setItem(STORAGE_KEY_SEMESTER, cleanSem);
      } catch {
        // Abaikan jika storage penuh / diblokir
      }
    }
  };

  const resetToDefaultPeriod = (): void => {
    activeTapel.value = defaultActiveTapel.value;
    activeSemester.value = defaultActiveSemester.value;

    if (import.meta.client) {
      try {
        localStorage.removeItem(STORAGE_KEY_TAPEL);
        localStorage.removeItem(STORAGE_KEY_SEMESTER);
      } catch {
        // Abaikan jika storage diblokir
      }
    }
  };

  return {
    // Legacy / backward-compatible exports
    currentAcademicYear,
    currentSemester,
    // System date fallback
    systemAcademicYear,
    systemSemester,
    // Global reactive state
    defaultActiveTapel,
    defaultActiveSemester,
    activeTapel,
    activeSemester,
    isArchiveMode,
    tapelOptions,
    // Actions
    syncPeriodFromMaster,
    setActivePeriod,
    resetToDefaultPeriod,
  };
}
