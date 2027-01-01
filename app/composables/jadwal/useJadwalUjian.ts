import { ref, computed, watch } from "vue";
import { normalizeKelasData, normalizeGtkData } from "~/composables/data/useTableData";
import { useAcademicYear } from "~/composables/utils/useAcademicYear";
import { useNotiflix } from "~/composables/ui/useFeedback";
import { fetchFromApi, postToApi, putToApi, deleteFromApi } from "~/utils/api";

// ============================================================================
// Shared module-level state (Singleton pattern)
// Ensures all tabs, modals, and parent page share the exact same reactive data
// ============================================================================

// Tab & View States
const activeTab = ref<"agenda" | "susun" | "cetak">("agenda");
const selectedEventId = ref<number | string>("");
const selectedKelas = ref<string>("");
const printMode = ref<"master" | "per_hari" | "per_kelas" | "per_pengawas">("master");
const selectedPengawasPrintId = ref<string | number>("all");

// Filter Tapel (Default tahun pelajaran sekarang)
const now = new Date();
const curYear = now.getFullYear();
const curMonth = now.getMonth() + 1;
const defaultStartYear = curMonth >= 7 ? curYear : curYear - 1;
const defaultAcademicYear = `${defaultStartYear}/${defaultStartYear + 1}`;
const selectedTapel = ref<string>(defaultAcademicYear);

// Core Data Tables (Single source of truth)
const eventData = ref<any[]>([]);
const sesiData = ref<any[]>([]);
const detailData = ref<any[]>([]);
const kelasData = ref<any[]>([]);
const kurikulumData = ref<any[]>([]);
const gtkData = ref<any[]>([]);
const alokasiData = ref<any[]>([]);
const jadwalPelajaranData = ref<any[]>([]);
const madrasahList = ref<any[]>([]);
const kalenderData = ref<any[]>([]);
const pengaturanTapelData = ref<any[]>([]);
const isLoading = ref(false);
const isLoaded = ref(false);

// Draft States for Schedule Plotting
const dbDetails = ref<any[]>([]);
const localDetails = ref<any[]>([]);
const isSavingChanges = ref(false);
const selectedMapelForPlacement = ref<any>(null);

// Settings & Generator Configuration
export interface JadwalUjianSettings {
  opsiPengawas: "guru_pengampu" | "bukan_guru_pengampu" | "tanpa_pengawas";
  maxGandaNgawas: number; // 1 (tidak ganda / tanpa bentrok), 2, 3, 99
  fallbackPengawasNetral?: boolean; // default: true (jika guru mapel bentrok/penuh, isi otomatis pengawas pengganti)
  opsiRuang: "ruang_kelas" | "nomor_berurutan" | "kosong";
  formatNomorRuang: string; // "Ruang "
  scopeGenerate: "kelas_aktif" | "semua_kelas";
  overwriteExisting: boolean;
  lewatiHariLibur: boolean; // default: true (otomatis lewati libur kalender & mingguan)
}

const SETTINGS_KEY = "sopokdate_jadwal_ujian_settings";

const getSavedSettings = (): JadwalUjianSettings => {
  const defaults: JadwalUjianSettings = {
    opsiPengawas: "guru_pengampu",
    maxGandaNgawas: 1,
    fallbackPengawasNetral: true,
    opsiRuang: "ruang_kelas",
    formatNomorRuang: "Ruang ",
    scopeGenerate: "kelas_aktif",
    overwriteExisting: false,
    lewatiHariLibur: true,
  };
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch {}
  }
  return defaults;
};

const scheduleSettings = ref<JadwalUjianSettings>(getSavedSettings());

watch(
  scheduleSettings,
  (val) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(val));
      } catch {}
    }
  },
  { deep: true }
);

// Modal 1: Event Modal
const showEventModal = ref(false);
const isEditingEvent = ref(false);
const eventForm = ref({
  id: null as number | null,
  nama_ujian: "",
  jenis_ujian: "asas_ganjil",
  tahun_pelajaran: "",
  semester: "Ganjil",
  tanggal_mulai: "",
  tanggal_selesai: "",
  status: "aktif",
  kalender_id: null as number | null,
});

const isSyncedFromKalender = computed(() => {
  return !!eventForm.value.kalender_id;
});

// Modal 2: Sesi Modal
const showSesiModal = ref(false);
const sesiModalEvent = ref<any>(null);
const tempSesiList = ref<Array<{ id?: number; sesi_ke: number; nama_sesi: string; jam_mulai: string; jam_selesai: string }>>([]);

// Modal 3: Copy Modal
const showCopyModal = ref(false);
const copyTargetKelasList = ref<string[]>([]);

// Modal 4: Pengawas Modal
const showPengawasModal = ref(false);
const editingDetailSlot = ref<any>(null);
const editingPengawasId = ref<number | string | null>(null);
const editingRuang = ref("");

// Modal 5: Pengaturan & Auto-Generate Modal
const showPengaturanModal = ref(false);

// Helper: Extract data whether array or nested
function extractData(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.data)) return res.data;
  if (res && Array.isArray(res.data_gtk)) return res.data_gtk;
  return [];
}

// ============================================================================
// Module-level Computed Properties & Role Authorization
// ============================================================================
const currentUserRole = ref<string>("");

const resolveRole = (): string => {
  if (typeof window === "undefined") return "";
  let role = localStorage.getItem("user-role") || "";
  if (!role) {
    try {
      const rawData = localStorage.getItem("user-data");
      if (rawData) {
        const parsed = JSON.parse(rawData);
        if (parsed?.role) role = parsed.role;
      }
    } catch {}
  }
  if (!role) {
    const token = localStorage.getItem("user-token");
    if (token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
          if (payload?.role) role = payload.role;
        }
      } catch {}
    }
  }
  return role;
};

if (typeof window !== "undefined") {
  currentUserRole.value = resolveRole();
}

const isAdmin = computed(() => {
  if (typeof window === "undefined") return false;
  const role = currentUserRole.value || resolveRole();
  return role === "admin";
});

const refreshUserRole = () => {
  currentUserRole.value = resolveRole();
  if (!isAdmin.value && activeTab.value !== "cetak") {
    activeTab.value = "cetak";
  }
};

const tapelOptions = computed(() => {
  const currentStartYear = defaultStartYear;
  const years = new Set<string>();

  // 1. Selalu sertakan tahun pelajaran saat ini
  years.add(defaultAcademicYear);

  // 2. Sertakan tahun pelajaran sebelumnya HANYA jika ada datanya di eventData
  (eventData.value || []).forEach((e: any) => {
    if (e.tahun_pelajaran && typeof e.tahun_pelajaran === "string") {
      const tapel = e.tahun_pelajaran.trim();
      const start = parseInt(tapel.split("/")[0]);
      // Hanya izinkan tahun sekarang atau sebelumnya yang ada datanya (tidak menampilkan tahun masa depan)
      if (!isNaN(start) && start <= currentStartYear) {
        years.add(tapel);
      }
    }
  });

  return Array.from(years).sort().reverse();
});

watch(
  tapelOptions,
  (options) => {
    if (options.length > 0 && !options.includes(selectedTapel.value)) {
      selectedTapel.value = options[0];
    }
  },
  { immediate: true }
);

const eventList = computed(() => {
  let list = eventData.value || [];
  if (selectedTapel.value) {
    list = list.filter((e: any) => e.tahun_pelajaran === selectedTapel.value);
  }
  return list.slice().sort((a: any, b: any) => b.id - a.id);
});

const onTapelChange = () => {
  const inList = eventList.value.some((e: any) => Number(e.id) === Number(selectedEventId.value));
  if (!inList) {
    selectedEventId.value = eventList.value[0]?.id || "";
    loadCurrentClassDetails();
  }
};

const selectedEvent = computed(() => {
  if (!selectedEventId.value) return null;
  return eventList.value.find((e: any) => Number(e.id) === Number(selectedEventId.value)) || null;
});

const kelasList = computed(() => {
  return (kelasData.value || []).slice().sort((a: any, b: any) => {
    return String(a.nama_kelas || a.id_kelas).localeCompare(String(b.nama_kelas || b.id_kelas));
  });
});

const formatJenisUjian = (val: string, longFormat: boolean = false) => {
  if (!val) return "";
  if (longFormat) {
    const longMap: Record<string, string> = {
      asas_ganjil: "Asesmen Sumatif Akhir Semester Ganjil",
      asas_genap: "Asesmen Sumatif Akhir Semester Genap",
      asts_ganjil: "Asesmen Sumatif Tengah Semester Ganjil",
      asts_genap: "Asesmen Sumatif Tengah Semester Genap",
      ujian_madrasah: "Asesmen Madrasah",
      try_out: "Try Out",
      lainnya: "Ujian Khusus",
    };
    return longMap[val] || val;
  }
  const map: Record<string, string> = {
    asas_ganjil: "ASAS Ganjil",
    asas_genap: "ASAS Genap",
    asts_ganjil: "ASTS Ganjil",
    asts_genap: "ASTS Genap",
    ujian_madrasah: "Ujian Madrasah (UM)",
    try_out: "Try Out",
    lainnya: "Ujian Khusus",
  };
  return map[val] || val;
};

const getNamaUjianLengkap = (evt: any): string => {
  if (!evt) return "Asesmen";
  const nama = typeof evt === "string" ? evt.trim() : (evt.nama_ujian || "").trim();
  if (nama) {
    const lower = nama.toLowerCase();
    if (
      lower === "asas ganjil" ||
      lower === "asas 1" ||
      lower === "asas semester 1" ||
      lower === "asas semester ganjil" ||
      lower === "asas_ganjil"
    ) {
      return "Asesmen Sumatif Akhir Semester Ganjil";
    }
    if (
      lower === "asas genap" ||
      lower === "asas 2" ||
      lower === "asas semester 2" ||
      lower === "asas semester genap" ||
      lower === "asas_genap"
    ) {
      return "Asesmen Sumatif Akhir Semester Genap";
    }
    if (
      lower === "asts ganjil" ||
      lower === "asts 1" ||
      lower === "asts semester 1" ||
      lower === "asts semester ganjil" ||
      lower === "asts_ganjil"
    ) {
      return "Asesmen Sumatif Tengah Semester Ganjil";
    }
    if (
      lower === "asts genap" ||
      lower === "asts 2" ||
      lower === "asts semester 2" ||
      lower === "asts semester genap" ||
      lower === "asts_genap"
    ) {
      return "Asesmen Sumatif Tengah Semester Genap";
    }
    return nama;
  }

  const jenis = typeof evt === "object" ? (evt.jenis_ujian || "") : evt;
  return formatJenisUjian(jenis, true);
};

const eventOptions = computed(() => {
  return (eventList.value || []).map((evt: any) => ({
    label: getNamaUjianLengkap(evt) || evt.nama_ujian,
    value: evt.id,
  }));
});

const kelasOptions = computed(() => {
  return (kelasList.value || []).map((k: any) => ({
    label: k.nama_kelas || k.id_kelas,
    value: k.id_kelas,
  }));
});

const pengawasOptions = computed(() => {
  const list: Array<{ label: string; value: number | string | null }> = [
    { label: "-- Tanpa Pengawas --", value: "" },
  ];
  (gtkList.value || []).forEach((g: any) => {
    list.push({
      label: `${g.nama_lengkap} (${g.tugas || 'Guru'})`,
      value: g.id,
    });
  });
  return list;
});

const jenisUjianOptions = [
  { label: "Asesmen Sumatif Akhir Semester (ASAS) Ganjil", value: "asas_ganjil" },
  { label: "Asesmen Sumatif Akhir Semester (ASAS) Genap", value: "asas_genap" },
  { label: "Asesmen Sumatif Tengah Semester (ASTS) Ganjil", value: "asts_ganjil" },
  { label: "Asesmen Sumatif Tengah Semester (ASTS) Genap", value: "asts_genap" },
  { label: "Asesmen Madrasah (AM / UM)", value: "ujian_madrasah" },
  { label: "Try Out", value: "try_out" },
  { label: "Lainnya / Ujian Khusus", value: "lainnya" },
];

const semesterOptions = [
  { label: "Ganjil", value: "Ganjil" },
  { label: "Genap", value: "Genap" },
];

const currentClassObj = computed(() => {
  if (!selectedKelas.value) return null;
  return kelasList.value.find((k: any) => k.id_kelas === selectedKelas.value) || null;
});

const currentClassTingkat = computed(() => {
  return currentClassObj.value?.tingkat || "";
});

const gtkList = computed(() => {
  return (gtkData.value || []).slice().sort((a: any, b: any) => {
    return String(a.nama_lengkap || "").localeCompare(String(b.nama_lengkap || ""));
  });
});

const madrasahData = computed(() => {
  return (madrasahList.value && madrasahList.value[0]) || null;
});

const getGtkId = (g: any): string => {
  if (!g) return "";
  const nuptk = g.nuptk || g.NUPTK;
  if (nuptk && String(nuptk).trim() && String(nuptk).trim() !== "-") return String(nuptk).trim();
  const pegId = g.peg_id || g.PegID || g.pegid;
  if (pegId && String(pegId).trim() && String(pegId).trim() !== "-") return String(pegId).trim();
  const npk = g.npk || g.NPK;
  if (npk && String(npk).trim() && String(npk).trim() !== "-") return String(npk).trim();
  const nip = g.nip || g.NIP;
  if (nip && String(nip).trim() && String(nip).trim() !== "-") return String(nip).trim();
  return "";
};

const getGtkIdLabel = (g: any): string => {
  if (!g) return "NUPTK/PegID";
  if (g.nip && String(g.nip).trim() && String(g.nip).trim() !== "-") return "NIP";
  if (g.nuptk && String(g.nuptk).trim() && String(g.nuptk).trim() !== "-") return "NUPTK";
  const pegId = g.peg_id || g.PegID || g.pegid;
  if (pegId && String(pegId).trim() && String(pegId).trim() !== "-") return "PegID";
  if (g.npk && String(g.npk).trim() && String(g.npk).trim() !== "-") return "NPK";
  return "NUPTK/PegID";
};

const kepalaMadrasahObj = computed(() => {
  return gtkList.value.find((g: any) => String(g.tugas || "").toLowerCase().includes("kepala")) || null;
});

const kepalaMadrasahName = computed(() => {
  return kepalaMadrasahObj.value?.nama_lengkap || "ABDUL HALIM, S.Pd.I.";
});

const kepalaMadrasahId = computed(() => {
  return getGtkId(kepalaMadrasahObj.value);
});

const kepalaMadrasahIdLabel = computed(() => {
  return getGtkIdLabel(kepalaMadrasahObj.value);
});

const kepalaMadrasahNip = computed(() => {
  return kepalaMadrasahId.value || kepalaMadrasahObj.value?.nip || "";
});

const getCityName = computed(() => "Penyenggir");

// Sesi for Selected Event
const currentEventSesiList = computed(() => {
  if (!selectedEvent.value) return [];
  const sList = (sesiData.value || []).filter((s: any) => Number(s.event_id) === Number(selectedEvent.value.id));
  return sList.sort((a: any, b: any) => Number(a.sesi_ke) - Number(b.sesi_ke));
});

// Helper Formatters & Lookup Functions (Module Scope)
const getKelasName = (idKelas: string) => {
  const k = (kelasList.value || []).find((item: any) => item.id_kelas === idKelas);
  return k?.nama_kelas || idKelas || "-";
};

const getPengawasName = (idPengawas: any) => {
  if (!idPengawas) return "";
  const g = (gtkList.value || []).find((item: any) => Number(item.id) === Number(idPengawas));
  return g?.nama_lengkap || (idPengawas ? `Pengawas ${idPengawas}` : "");
};

/**
 * Mendapatkan Kode Abreviasi mapel (singkatan) dari kurikulum.
 * Mendukung pencarian via ID mapel, object detail, atau nama mapel.
 * Jika belum ada di kurikulum, fallback ke singkatan otomatis yang bersih.
 */
const getMapelKode = (detailOrMapel: any): string => {
  if (!detailOrMapel) return "-";

  // 1. Jika input berupa ID kurikulum (angka atau string angka)
  if (
    typeof detailOrMapel === "number" ||
    (typeof detailOrMapel === "string" && /^\d+$/.test(detailOrMapel.trim()))
  ) {
    const k = (kurikulumData.value || []).find(
      (item: any) => Number(item.id) === Number(detailOrMapel)
    );
    if (k?.kode_mapel && String(k.kode_mapel).trim()) {
      return String(k.kode_mapel).trim().toUpperCase();
    }
    if (k?.nama_mapel) return getMapelKode({ nama_mapel: k.nama_mapel });
    return "-";
  }

  // 2. Jika input berupa objek (detail ujian atau mapel kurikulum)
  const mapelId = detailOrMapel.mapel_id ?? detailOrMapel.id;
  if (mapelId) {
    const k = (kurikulumData.value || []).find(
      (item: any) => Number(item.id) === Number(mapelId)
    );
    if (k?.kode_mapel && String(k.kode_mapel).trim()) {
      return String(k.kode_mapel).trim().toUpperCase();
    }
  }

  // 3. Pencarian nama mapel yang cocok di kurikulumData
  const nama = detailOrMapel.nama_mapel || detailOrMapel.nama || "";
  if (nama) {
    const trimmed = String(nama).trim().toLowerCase();
    const k = (kurikulumData.value || []).find(
      (item: any) =>
        item.nama_mapel && String(item.nama_mapel).trim().toLowerCase() === trimmed
    );
    if (k?.kode_mapel && String(k.kode_mapel).trim()) {
      return String(k.kode_mapel).trim().toUpperCase();
    }
  }

  // 4. Jika objek detail sendiri membawa kode_mapel
  if (detailOrMapel.kode_mapel && String(detailOrMapel.kode_mapel).trim()) {
    return String(detailOrMapel.kode_mapel).trim().toUpperCase();
  }

  // 5. Fallback otomatis jika belum diisi di referensi kurikulum
  if (!nama) return "-";
  const strName = String(nama).trim();
  if (strName.length <= 5 && !strName.includes(" ")) {
    return strName.toUpperCase();
  }
  const words = strName.split(/[\s,/-]+/).filter(Boolean);
  if (words.length > 1) {
    return words.map((w: string) => w[0].toUpperCase()).join("");
  }
  return strName.substring(0, 3).toUpperCase();
};

const formatDateIndo = (dateStr: string) => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
};

// Jadwal Tugas Pengawas untuk Mode Format Cetak per Pengawas
const proctorScheduleList = computed(() => {
  if (!selectedEventId.value) return [];
  const evId = Number(selectedEventId.value);
  const eventDetails = (detailData.value || []).filter(
    (d: any) => Number(d.event_id) === evId && d.pengawas_id
  );

  // Group by pengawas_id
  const map = new Map<number, any[]>();
  eventDetails.forEach((d: any) => {
    const pid = Number(d.pengawas_id);
    if (!map.has(pid)) map.set(pid, []);
    map.get(pid)!.push(d);
  });

  const result: Array<{
    pengawasId: number;
    namaPengawas: string;
    nip: string;
    tugas: string;
    slots: Array<{
      id: number;
      tanggal: string;
      hari: string;
      formattedDate: string;
      sesiId: number;
      namaSesi: string;
      jamMulai: string;
      jamSelesai: string;
      kelasId: string;
      namaKelas: string;
      ruang: string;
      mapelId: number;
      namaMapel: string;
    }>;
  }> = [];

  map.forEach((slots, pid) => {
    const g = (gtkList.value || []).find((item: any) => Number(item.id) === pid);
    const namaPengawas = g?.nama_lengkap || getPengawasName(pid) || (pid ? `Pengawas ${pid}` : "Pengawas");
    const idPegawai = getGtkId(g) || "-";
    const idLabel = getGtkIdLabel(g);
    const nip = idPegawai;
    const tugas = g?.tugas || "Guru";

    const formattedSlots = slots.map((s: any) => {
      const sesi = (currentEventSesiList.value || []).find(
        (item: any) => Number(item.id) === Number(s.sesi_id)
      );
      const namaKelas = getKelasName(s.kelas_id);
      const ruang = s.ruang || (namaKelas.toLowerCase().startsWith("ruang") ? namaKelas : `Ruang ${namaKelas}`);
      return {
        id: s.id,
        tanggal: s.tanggal,
        hari: s.hari,
        formattedDate: formatDateIndo(s.tanggal),
        sesiId: Number(s.sesi_id),
        namaSesi: sesi?.nama_sesi || `Sesi ${s.sesi_id}`,
        jamMulai: sesi?.jam_mulai || "-",
        jamSelesai: sesi?.jam_selesai || "-",
        kelasId: s.kelas_id,
        namaKelas,
        ruang,
        mapelId: Number(s.mapel_id),
        namaMapel: s.nama_mapel,
      };
    });

    // Urutkan jadwal tugas berdasarkan tanggal ASC, lalu sesiId ASC
    formattedSlots.sort((a, b) => {
      if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
      return a.sesiId - b.sesiId;
    });

    result.push({
      pengawasId: pid,
      namaPengawas,
      idPegawai,
      idLabel,
      nip,
      tugas,
      slots: formattedSlots,
    });
  });

  // Urutkan pengawas secara alfabetis berdasarkan nama
  result.sort((a, b) => a.namaPengawas.localeCompare(b.namaPengawas));
  return result;
});

const proctorPrintOptions = computed(() => {
  const options: Array<{ label: string; value: string | number }> = [
    {
      label: "Semua Pengawas",
      value: "all",
    },
  ];

  proctorScheduleList.value.forEach((ps) => {
    options.push({
      label: ps.namaPengawas,
      value: ps.pengawasId,
    });
  });

  return options;
});

const displayedProctorSchedules = computed(() => {
  if (selectedPengawasPrintId.value === "all") {
    return proctorScheduleList.value;
  }
  return proctorScheduleList.value.filter(
    (ps) => Number(ps.pengawasId) === Number(selectedPengawasPrintId.value)
  );
});

// Mapel List for Current Class Tingkat
const availableMapelList = computed(() => {
  const tingkat = currentClassTingkat.value;
  let list = (kurikulumData.value || []);
  if (tingkat) {
    list = list.filter((m: any) => !m.tingkat || String(m.tingkat) === String(tingkat));
  }
  return list.sort((a: any, b: any) => String(a.nama_mapel).localeCompare(String(b.nama_mapel)));
});

// Set of Mapel IDs that are already scheduled in current class for this event
const scheduledMapelIds = computed(() => {
  const set = new Set<number>();
  localDetails.value.forEach((d: any) => {
    if (d.mapel_id) set.add(Number(d.mapel_id));
  });
  return set;
});

export interface ExamDateItem {
  dateStr: string;
  hari: string;
  formattedDate: string;
}

export interface SkippedHolidayItem {
  dateStr: string;
  hari: string;
  formattedDate: string;
  keterangan: string;
  tipe: "libur_kalender" | "libur_mingguan";
}

// Hari libur mingguan dari pengaturan tapel (0 = Minggu, 5 = Jumat, dst.)
const hariLiburMingguan = computed(() => {
  const tapel = selectedTapel.value || currentTapel.value;
  const match = (pengaturanTapelData.value || []).find(
    (item: any) => item.tahun_pelajaran === tapel
  );
  if (match && match.hari_libur_mingguan !== undefined && match.hari_libur_mingguan !== null) {
    return Number(match.hari_libur_mingguan);
  }
  return 0; // Default: 0 (Minggu)
});

// Analisis rentang tanggal ujian: memisahkan hari efektif ujian dan hari libur yang dilewati
const examRangeAnalysis = computed(() => {
  if (!selectedEvent.value?.tanggal_mulai || !selectedEvent.value?.tanggal_selesai) {
    return { activeDates: [] as ExamDateItem[], skippedHolidays: [] as SkippedHolidayItem[] };
  }

  const activeDates: ExamDateItem[] = [];
  const skippedHolidays: SkippedHolidayItem[] = [];
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  const start = new Date(selectedEvent.value.tanggal_mulai);
  const end = new Date(selectedEvent.value.tanggal_selesai);
  const cur = new Date(start);

  const shouldSkip = scheduleSettings.value.lewatiHariLibur !== false;
  const weeklyOff = hariLiburMingguan.value;

  // Daftar seluruh agenda ber-tipe 'libur' dari kalender_pendidikan
  const holidays = (kalenderData.value || []).filter((k: any) => k.tipe === "libur");

  while (cur <= end) {
    const dayOfWeek = cur.getDay();
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, "0");
    const dd = String(cur.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const hari = dayNames[dayOfWeek];
    const formattedDate = cur.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const isWeeklyOff = dayOfWeek === weeklyOff;

    // Cek apakah tanggal berada dalam rentang salah satu agenda libur di kalender
    const matchedHoliday = holidays.find((h: any) => {
      const hStart = h.tanggal_mulai;
      const hEnd = h.tanggal_selesai || h.tanggal_mulai;
      return dateStr >= hStart && dateStr <= hEnd;
    });

    if (isWeeklyOff) {
      skippedHolidays.push({
        dateStr,
        hari,
        formattedDate,
        keterangan: `Libur Mingguan (${hari})`,
        tipe: "libur_mingguan",
      });
    } else if (shouldSkip && matchedHoliday) {
      skippedHolidays.push({
        dateStr,
        hari,
        formattedDate,
        keterangan: matchedHoliday.keterangan || "Libur Sekolah",
        tipe: "libur_kalender",
      });
    } else {
      activeDates.push({ dateStr, hari, formattedDate });
    }

    cur.setDate(cur.getDate() + 1);
  }

  return { activeDates, skippedHolidays };
});

const examDateList = computed(() => examRangeAnalysis.value.activeDates);
const skippedHolidayList = computed(() => examRangeAnalysis.value.skippedHolidays);

// Deteksi jika terdapat mapel yang sebelumnya terlanjur ditempatkan di tanggal hari libur kalender
const orphanedHolidayDetails = computed(() => {
  if (skippedHolidayList.value.length === 0) return [];
  const skippedDates = new Set(
    skippedHolidayList.value
      .filter((s) => s.tipe === "libur_kalender")
      .map((s) => s.dateStr)
  );
  return localDetails.value.filter((d: any) => skippedDates.has(d.tanggal));
});

const removeOrphanedHolidaySlots = () => {
  if (orphanedHolidayDetails.value.length === 0) return;
  const skippedDates = new Set(
    skippedHolidayList.value
      .filter((s) => s.tipe === "libur_kalender")
      .map((s) => s.dateStr)
  );
  localDetails.value = localDetails.value.filter(
    (d: any) => !skippedDates.has(d.tanggal)
  );
  Notify.success("Slot pada hari libur berhasil dibersihkan dari jadwal draft.");
};

// Classes with same level / all other classes for copying
const parallelClasses = computed(() => {
  if (!selectedKelas.value) return [];
  return kelasList.value.filter((k: any) => k.id_kelas !== selectedKelas.value);
});

// Unsaved changes check
const hasChanges = computed(() => {
  if (dbDetails.value.length !== localDetails.value.length) return true;
  for (const loc of localDetails.value) {
    if (String(loc.id).startsWith("temp_")) return true;
    const dbItem = dbDetails.value.find((d: any) => Number(d.id) === Number(loc.id));
    if (!dbItem) return true;
    if (
      dbItem.mapel_id !== loc.mapel_id ||
      dbItem.tanggal !== loc.tanggal ||
      dbItem.sesi_id !== loc.sesi_id ||
      dbItem.pengawas_id !== loc.pengawas_id ||
      dbItem.ruang !== loc.ruang
    ) {
      return true;
    }
  }
  return false;
});

// Sync Local Details from DB for Selected Event & Class
const loadCurrentClassDetails = () => {
  if (!selectedEventId.value || !selectedKelas.value) {
    dbDetails.value = [];
    localDetails.value = [];
    selectedMapelForPlacement.value = null;
    return;
  }

  const filtered = (detailData.value || []).filter(
    (d: any) =>
      Number(d.event_id) === Number(selectedEventId.value) &&
      d.kelas_id === selectedKelas.value
  );

  dbDetails.value = JSON.parse(JSON.stringify(filtered));
  localDetails.value = JSON.parse(JSON.stringify(filtered));
  selectedMapelForPlacement.value = null;
};

// ============================================================================
// Data Refresh & Fetchers
// ============================================================================
const refreshEvents = async () => {
  try {
    const res = await fetchFromApi("jadwal_ujian_event", true);
    eventData.value = extractData(res);
  } catch (err) {
    console.error("Gagal refresh agenda ujian:", err);
  }
};

const refreshSesi = async () => {
  try {
    const res = await fetchFromApi("jadwal_ujian_sesi", true);
    sesiData.value = extractData(res);
  } catch (err) {
    console.error("Gagal refresh sesi ujian:", err);
  }
};

const refreshDetails = async () => {
  try {
    const res = await fetchFromApi("jadwal_ujian_detail", true);
    detailData.value = extractData(res);
    loadCurrentClassDetails();
  } catch (err) {
    console.error("Gagal refresh detail jadwal ujian:", err);
  }
};

// Main loader function
const loadAllData = async (force: boolean = true) => {
  refreshUserRole();
  isLoading.value = true;
  try {
    const { activeTapel, activeSemester } = useAcademicYear();
    const periodParams = {
      tahun_pelajaran: activeTapel.value,
      semester: activeSemester.value,
    };
    const [events, sesi, details, kelas, kurikulum, gtk, alokasi, jadwalPelajaran, madrasah, kalender, tapelSettings] = await Promise.all([
      fetchFromApi("jadwal_ujian_event", force).catch(() => []),
      fetchFromApi("jadwal_ujian_sesi", force).catch(() => []),
      fetchFromApi("jadwal_ujian_detail", force).catch(() => []),
      fetchFromApi("data_kelas", force).catch(() => []),
      fetchFromApi("kurikulum", force, null, periodParams).catch(() => []),
      fetchFromApi("data_gtk", force, null, { fields: "light" }).catch(() => []),
      fetchFromApi("alokasi_jam", force, null, periodParams).catch(() => []),
      fetchFromApi("jadwal_pelajaran", force, null, periodParams).catch(() => []),
      fetchFromApi("data_madrasah", force).catch(() => []),
      fetchFromApi("kalender_pendidikan", force).catch(() => []),
      fetchFromApi("pengaturan_tapel", force).catch(() => []),
    ]);

    eventData.value = extractData(events);
    sesiData.value = extractData(sesi);
    detailData.value = extractData(details);
    kelasData.value = normalizeKelasData(extractData(kelas));
    kurikulumData.value = extractData(kurikulum);
    gtkData.value = normalizeGtkData(extractData(gtk));
    alokasiData.value = extractData(alokasi);
    jadwalPelajaranData.value = extractData(jadwalPelajaran);
    madrasahList.value = extractData(madrasah);
    kalenderData.value = extractData(kalender);
    pengaturanTapelData.value = extractData(tapelSettings);
    isLoaded.value = true;

    // Default event selection if none selected or not in filtered tapel list
    if (eventList.value.length > 0) {
      const inList = eventList.value.some((e: any) => Number(e.id) === Number(selectedEventId.value));
      if (!inList) {
        selectedEventId.value = eventList.value[0].id;
      }
    } else {
      selectedEventId.value = "";
    }
    // Default class selection if none selected
    if (kelasData.value.length > 0 && !selectedKelas.value) {
      selectedKelas.value = kelasData.value[0].id_kelas;
    }

    loadCurrentClassDetails();
  } catch (err: any) {
    console.error("Gagal memuat seluruh data jadwal ujian:", err);
  } finally {
    isLoading.value = false;
  }
};

// ============================================================================
// Main Composable Export
// ============================================================================
export function useJadwalUjian() {
  const { Notify, Confirm } = useNotiflix();
  const { activeTapel, defaultActiveTapel } = useAcademicYear();

  const currentTapel = computed(() => activeTapel.value || defaultActiveTapel.value || "2026/2027");

  // Helper Functions
  const getEventSesi = (eventId: number) => {
    return (sesiData.value || []).filter((s: any) => Number(s.event_id) === Number(eventId));
  };

  const isMapelScheduled = (mapelId: number) => {
    return scheduledMapelIds.value.has(Number(mapelId));
  };

  const getScheduledInfo = (mapelId: number) => {
    const item = localDetails.value.find((d: any) => Number(d.mapel_id) === Number(mapelId));
    if (!item) return "";
    const sesi = currentEventSesiList.value.find((s: any) => Number(s.id) === Number(item.sesi_id));
    return `${item.hari}, ${sesi?.nama_sesi || 'Sesi'}`;
  };

  const getDetailAt = (tanggal: string, sesiId: number) => {
    return localDetails.value.find(
      (d: any) => d.tanggal === tanggal && Number(d.sesi_id) === Number(sesiId)
    );
  };

  const getDetailForPrint = (tanggal: string, sesiId: number | string, kelasId: string) => {
    return (detailData.value || []).find(
      (d: any) =>
        Number(d.event_id) === Number(selectedEventId.value) &&
        d.tanggal === tanggal &&
        Number(d.sesi_id) === Number(sesiId) &&
        String(d.kelas_id) === String(kelasId)
    );
  };

  const namaUjianLengkap = computed(() => {
    if (!selectedEvent.value) return "Asesmen";
    return getNamaUjianLengkap(selectedEvent.value);
  });

  const getJenisBadgeClass = (val: string) => {
    if (val.includes("asas")) return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
    if (val.includes("asts")) return "bg-sky-500/20 text-sky-400 border border-sky-500/30";
    if (val.includes("madrasah")) return "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30";
    return "bg-amber-500/20 text-amber-400 border border-amber-500/30";
  };

  const onEventChange = async () => {
    loadCurrentClassDetails();
    await refreshDetails();
  };

  // Sinkronisasi reaktif data jadwal saat tab berpindah atau pemilihan berubah
  watch(activeTab, async (newTab) => {
    if (typeof window !== "undefined" && !isAdmin.value && newTab !== "cetak") {
      activeTab.value = "cetak";
      return;
    }
    if (newTab === "cetak" || newTab === "susun") {
      await refreshDetails();
      loadCurrentClassDetails();
    }
  });

  refreshUserRole();

  // Pastikan user biasa (non-admin) langsung diarahkan ke tab cetak
  if (typeof window !== "undefined" && !isAdmin.value) {
    activeTab.value = "cetak";
  }

  watch(isAdmin, (adminVal) => {
    if (!adminVal && activeTab.value !== "cetak") {
      activeTab.value = "cetak";
    }
  });

  watch(selectedEventId, async () => {
    loadCurrentClassDetails();
    await refreshDetails();
  });

  watch(selectedKelas, () => {
    loadCurrentClassDetails();
  });

  const onKelasChange = () => {
    if (hasChanges.value) {
      Confirm.show(
        "Perubahan Belum Disimpan",
        "Anda memiliki perubahan jadwal yang belum disimpan di kelas ini. Yakin ingin berpindah kelas?",
        "Ya, Pindah",
        "Batal",
        () => {
          loadCurrentClassDetails();
        },
        () => {}
      );
    } else {
      loadCurrentClassDetails();
    }
  };

  const selectAndGoToSusun = (evt: any) => {
    if (!isAdmin.value) return;
    selectedEventId.value = evt.id;
    activeTab.value = "susun";
    if (kelasList.value.length > 0 && !selectedKelas.value) {
      selectedKelas.value = kelasList.value[0].id_kelas;
    }
    loadCurrentClassDetails();
  };

  // Helper Rules & Auto-Scheduling Functions
  const getGuruPengampu = (kelasId: string, mapelId: number | string): number | null => {
    if (!kelasId || !mapelId) return null;
    const targetMapelId = Number(mapelId);

    // 1. Direct match in regular schedule (jadwal_pelajaran)
    const jpMatch = (jadwalPelajaranData.value || []).find(
      (j: any) =>
        String(j.kelas_id) === String(kelasId) &&
        Number(j.mapel_id) === targetMapelId &&
        j.guru_id
    );
    if (jpMatch?.guru_id) return Number(jpMatch.guru_id);

    // 2. Direct match in allocation (alokasi_jam)
    const ajMatch = (alokasiData.value || []).find(
      (a: any) =>
        String(a.kelas_id) === String(kelasId) &&
        Number(a.mapel_id) === targetMapelId &&
        a.guru_id
    );
    if (ajMatch?.guru_id) return Number(ajMatch.guru_id);

    // 3. Fallback match by mapel name across kurikulum if IDs differ per tingkat
    const mapelObj = (kurikulumData.value || []).find(
      (m: any) => Number(m.id) === targetMapelId
    );
    const targetName = (mapelObj?.nama_mapel || "").trim().toLowerCase();

    if (targetName) {
      const jpByName = (jadwalPelajaranData.value || []).find((j: any) => {
        if (String(j.kelas_id) !== String(kelasId) || !j.guru_id) return false;
        const m = (kurikulumData.value || []).find((k: any) => Number(k.id) === Number(j.mapel_id));
        return (m?.nama_mapel || "").trim().toLowerCase() === targetName;
      });
      if (jpByName?.guru_id) return Number(jpByName.guru_id);

      const ajByName = (alokasiData.value || []).find((a: any) => {
        if (String(a.kelas_id) !== String(kelasId) || !a.guru_id) return false;
        const m = (kurikulumData.value || []).find((k: any) => Number(k.id) === Number(a.mapel_id));
        return (m?.nama_mapel || "").trim().toLowerCase() === targetName;
      });
      if (ajByName?.guru_id) return Number(ajByName.guru_id);
    }

    return null;
  };

  const getRuangName = (kelasId: string, classIndex?: number): string => {
    const opsi = scheduleSettings.value.opsiRuang;
    if (opsi === "kosong") return "";

    if (opsi === "ruang_kelas") {
      const k = (kelasList.value || []).find((item: any) => item.id_kelas === kelasId);
      const nama = k?.nama_kelas || kelasId || "";
      if (!nama) return "";
      return nama.toLowerCase().startsWith("ruang") ? nama : `Ruang ${nama}`;
    }

    if (opsi === "nomor_berurutan") {
      let idx = classIndex !== undefined ? classIndex : -1;
      if (idx === -1) {
        idx = (kelasList.value || []).findIndex((item: any) => item.id_kelas === kelasId);
      }
      const num = idx >= 0 ? idx + 1 : 1;
      const prefix = scheduleSettings.value.formatNomorRuang || "Ruang ";
      return `${prefix}${String(num).padStart(2, "0")}`;
    }

    return "";
  };

  const getPengawasSessionCount = (
    tanggal: string,
    sesiId: number | string,
    pengawasId: number | string,
    excludeDetailId?: any,
    currentClassId?: string
  ): number => {
    if (!pengawasId) return 0;
    const targetPid = Number(pengawasId);
    const targetSesi = Number(sesiId);
    const activeClass = currentClassId || selectedKelas.value;

    let count = 0;

    // 1. Saved details for other classes in the same event
    (detailData.value || []).forEach((d: any) => {
      if (
        Number(d.event_id) === Number(selectedEventId.value) &&
        d.tanggal === tanggal &&
        Number(d.sesi_id) === targetSesi &&
        Number(d.pengawas_id) === targetPid &&
        String(d.kelas_id) !== String(activeClass) &&
        d.id !== excludeDetailId
      ) {
        count++;
      }
    });

    // 2. Current class local draft (excluding the slot being modified)
    (localDetails.value || []).forEach((d: any) => {
      if (
        d.tanggal === tanggal &&
        Number(d.sesi_id) === targetSesi &&
        Number(d.pengawas_id) === targetPid &&
        d.id !== excludeDetailId
      ) {
        count++;
      }
    });

    return count;
  };

  const selectPengawasForSlot = (
    kelasId: string,
    mapelId: number | string,
    tanggal: string,
    sesiId: number | string,
    extraCountTracker?: Record<string, number>,
    options?: {
      excludeDetailId?: any;
      isBatchAllClasses?: boolean;
      cumulativeTracker?: Record<number, number>;
    }
  ): number | null => {
    const opsi = scheduleSettings.value.opsiPengawas;
    const maxLimit = scheduleSettings.value.maxGandaNgawas;

    if (opsi === "tanpa_pengawas") {
      return null;
    }

    const getTrackerCount = (pid: number) => {
      const key = `${tanggal}_${sesiId}_${pid}`;
      const extra = extraCountTracker ? extraCountTracker[key] || 0 : 0;
      if (options?.isBatchAllClasses) {
        // Pada generate / terapkan massal seluruh kelas, gunakan tracker batch bersih
        return extra;
      }
      const base = getPengawasSessionCount(tanggal, sesiId, pid, options?.excludeDetailId, kelasId);
      return base + extra;
    };

    const pickBestNeutralCandidate = (excludedTeacherId: number | null): number | null => {
      const candidates = (gtkList.value || []).filter((g: any) => {
        const gid = Number(g.id);
        if (excludedTeacherId && gid === excludedTeacherId) return false;
        return true;
      });

      let bestCandidate: any = null;
      let minCumulative = Infinity;

      for (const cand of candidates) {
        const cid = Number(cand.id);
        const cCount = getTrackerCount(cid);
        if (maxLimit < 99 && cCount >= maxLimit) continue;

        // Distribusikan beban merata berdasarkan total sesi yang telah ditugaskan
        const cum = options?.cumulativeTracker ? options.cumulativeTracker[cid] || 0 : 0;
        if (cum < minCumulative) {
          minCumulative = cum;
          bestCandidate = cand;
        }
      }

      return bestCandidate ? Number(bestCandidate.id) : null;
    };

    if (opsi === "guru_pengampu") {
      const guruPengampuId = getGuruPengampu(kelasId, mapelId);
      if (guruPengampuId) {
        const currentAssigned = getTrackerCount(guruPengampuId);
        if (maxLimit >= 99 || currentAssigned < maxLimit) {
          return guruPengampuId;
        }
      }

      // Jika guru pengampu bentrok/mencapai kuota maksimal ruang, gunakan pengawas pengganti jika opsi aktif
      if (scheduleSettings.value.fallbackPengawasNetral !== false) {
        return pickBestNeutralCandidate(guruPengampuId);
      }
      return null;
    }

    if (opsi === "bukan_guru_pengampu") {
      const guruPengampuId = getGuruPengampu(kelasId, mapelId);
      return pickBestNeutralCandidate(guruPengampuId);
    }

    return null;
  };

  // Slot Interactions (Plotting Mapel)
  const selectMapelForPlacement = (mapel: any) => {
    if (selectedMapelForPlacement.value?.id === mapel.id) {
      selectedMapelForPlacement.value = null;
    } else {
      selectedMapelForPlacement.value = mapel;
    }
  };

  const handleSlotClick = (tgl: any, sesi: any) => {
    if (!isAdmin.value) return;

    if (!selectedMapelForPlacement.value) {
      Notify.info("Pilih salah satu mapel di panel sebelah kiri terlebih dahulu untuk ditempatkan.");
      return;
    }

    const mapel = selectedMapelForPlacement.value;

    // Rule: Mapel 1 Kali Muncul
    if (scheduledMapelIds.value.has(Number(mapel.id))) {
      Notify.warning(`Mapel ${mapel.nama_mapel} sudah dijadwalkan! Setiap mapel hanya boleh 1 kali muncul.`);
      return;
    }

    // Remove any subject currently occupying this slot
    localDetails.value = localDetails.value.filter(
      (d: any) => !(d.tanggal === tgl.dateStr && Number(d.sesi_id) === Number(sesi.id))
    );

    // Auto-populate default ruang & pengawas according to scheduleSettings
    const defaultRuang = getRuangName(selectedKelas.value);
    const defaultPengawasId = selectPengawasForSlot(
      selectedKelas.value,
      mapel.id,
      tgl.dateStr,
      sesi.id
    );

    // Add new item to draft
    localDetails.value.push({
      id: `temp_${Date.now()}_${Math.random()}`,
      event_id: Number(selectedEventId.value),
      tanggal: tgl.dateStr,
      hari: tgl.hari,
      sesi_id: Number(sesi.id),
      tingkat: currentClassTingkat.value,
      kelas_id: selectedKelas.value,
      mapel_id: Number(mapel.id),
      nama_mapel: mapel.nama_mapel,
      pengawas_id: defaultPengawasId,
      ruang: defaultRuang,
    });

    Notify.success(`Mapel ${mapel.nama_mapel} ditempatkan pada ${tgl.hari}, ${sesi.nama_sesi}.`);
    selectedMapelForPlacement.value = null;
  };

  const handleRemoveSlot = (slotOrTgl: any, maybeSesi?: any) => {
    if (!isAdmin.value) return;
    if (maybeSesi && slotOrTgl?.dateStr) {
      localDetails.value = localDetails.value.filter(
        (d: any) => !(d.tanggal === slotOrTgl.dateStr && Number(d.sesi_id) === Number(maybeSesi.id))
      );
    } else if (slotOrTgl?.tanggal && slotOrTgl?.sesi_id) {
      localDetails.value = localDetails.value.filter(
        (d: any) => !(d.tanggal === slotOrTgl.tanggal && Number(d.sesi_id) === Number(slotOrTgl.sesi_id))
      );
    } else if (slotOrTgl?.id) {
      localDetails.value = localDetails.value.filter((d: any) => d.id !== slotOrTgl.id);
    }
    Notify.info("Mata pelajaran dihapus dari slot jadwal draft.");
  };

  const discardChanges = () => {
    Confirm.show(
      "Batalkan Perubahan",
      "Apakah Anda yakin ingin membatalkan semua perubahan yang belum disimpan pada kelas ini?",
      "Ya, Batalkan",
      "Tidak",
      () => {
        localDetails.value = JSON.parse(JSON.stringify(dbDetails.value));
        selectedMapelForPlacement.value = null;
        Notify.info("Perubahan draft dibatalkan.");
      },
      () => {}
    );
  };

  const saveChanges = async () => {
    if (!selectedEventId.value || !selectedKelas.value) return;

    isSavingChanges.value = true;
    try {
      // 1. Deletions
      const deletedFromDb = dbDetails.value.filter(
        (dbItem: any) => !localDetails.value.some((loc: any) => Number(loc.id) === Number(dbItem.id))
      );
      for (const del of deletedFromDb) {
        await deleteFromApi("jadwal_ujian_detail", del.id);
      }

      // 2. Insertions (new temporary items)
      const inserts = localDetails.value.filter((loc: any) => String(loc.id).startsWith("temp_"));
      for (const ins of inserts) {
        await postToApi("jadwal_ujian_detail", {
          event_id: Number(selectedEventId.value),
          tanggal: ins.tanggal,
          hari: ins.hari,
          sesi_id: Number(ins.sesi_id),
          tingkat: currentClassTingkat.value,
          kelas_id: ins.kelas_id,
          mapel_id: Number(ins.mapel_id),
          nama_mapel: ins.nama_mapel,
          pengawas_id: ins.pengawas_id ? Number(ins.pengawas_id) : null,
          ruang: ins.ruang || "",
        });
      }

      // 3. Updates (modified pengawas/ruang)
      const updates = localDetails.value.filter((loc: any) => {
        if (String(loc.id).startsWith("temp_")) return false;
        const dbItem = dbDetails.value.find((d: any) => Number(d.id) === Number(loc.id));
        return (
          dbItem &&
          (dbItem.pengawas_id !== loc.pengawas_id || dbItem.ruang !== loc.ruang)
        );
      });

      for (const up of updates) {
        await putToApi("jadwal_ujian_detail", up.id, {
          pengawas_id: up.pengawas_id ? Number(up.pengawas_id) : null,
          ruang: up.ruang || "",
        });
      }

      Notify.success("Semua perubahan jadwal ujian berhasil disimpan!");
      await refreshDetails();
    } catch (err: any) {
      console.error("Gagal menyimpan jadwal ujian:", err);
      Notify.failure(err.message || "Gagal menyimpan jadwal ujian.");
    } finally {
      isSavingChanges.value = false;
    }
  };

  // Agenda Ujian Management (Modal 1)
  const openAddEventModal = () => {
    if (!isAdmin.value) return;
    isEditingEvent.value = false;
    eventForm.value = {
      id: null,
      nama_ujian: "",
      jenis_ujian: "asas_ganjil",
      tahun_pelajaran: currentTapel.value,
      semester: "Ganjil",
      tanggal_mulai: "",
      tanggal_selesai: "",
      status: "aktif",
      kalender_id: null,
    };
    showEventModal.value = true;
  };

  const openEditEventModal = (evt: any) => {
    if (!isAdmin.value) return;
    isEditingEvent.value = true;
    eventForm.value = {
      id: evt.id,
      nama_ujian: evt.nama_ujian,
      jenis_ujian: evt.jenis_ujian,
      tahun_pelajaran: evt.tahun_pelajaran || currentTapel.value,
      semester: evt.semester,
      tanggal_mulai: evt.tanggal_mulai,
      tanggal_selesai: evt.tanggal_selesai,
      status: evt.status || "aktif",
      kalender_id: evt.kalender_id || null,
    };
    showEventModal.value = true;
  };

  const saveEvent = async () => {
    try {
      const { id, ...payload } = eventForm.value;

      if (isEditingEvent.value && id) {
        if (!payload.tahun_pelajaran) {
          payload.tahun_pelajaran = currentTapel.value;
        }
        await putToApi("jadwal_ujian_event", id, payload);
        Notify.success("Agenda ujian berhasil diperbarui.");
      } else {
        payload.tahun_pelajaran = currentTapel.value;
        await postToApi("jadwal_ujian_event", payload);
        Notify.success("Agenda ujian berhasil ditambahkan.");

        // Otomatis buat 2 sesi seragam default
        await refreshEvents();
        const newest = (eventData.value || []).slice().sort((a: any, b: any) => b.id - a.id)[0];
        if (newest?.id) {
          await postToApi("jadwal_ujian_sesi", {
            event_id: newest.id,
            sesi_ke: 1,
            nama_sesi: "Sesi 1",
            jam_mulai: "07:30",
            jam_selesai: "09:00",
          });
          await postToApi("jadwal_ujian_sesi", {
            event_id: newest.id,
            sesi_ke: 2,
            nama_sesi: "Sesi 2",
            jam_mulai: "09:30",
            jam_selesai: "11:00",
          });
          await refreshSesi();
        }
      }

      showEventModal.value = false;
      await refreshEvents();
      if (!isEditingEvent.value) {
        selectedTapel.value = currentTapel.value;
      }
      if (!selectedEventId.value && eventList.value.length > 0) {
        selectedEventId.value = eventList.value[0].id;
        loadCurrentClassDetails();
      }
    } catch (err: any) {
      Notify.failure(err.message || "Gagal menyimpan agenda ujian.");
    }
  };

  const handleDeleteEvent = (evt: any) => {
    const isFromKalender = !!evt.kalender_id;
    const title = isFromKalender ? "Hapus Agenda Ujian (Tersinkron Kalender)" : "Hapus Agenda Ujian";
    const message = isFromKalender
      ? `Agenda "${evt.nama_ujian}" terhubung dengan Kalender Pendidikan. Menghapus agenda ini akan sekaligus menghapus agenda terkait di Kalender Pendidikan dan seluruh sesi jadwal ujian. Lanjutkan?`
      : `Apakah Anda yakin ingin menghapus agenda "${evt.nama_ujian}"? Seluruh sesi dan jadwal ujian di agenda ini akan ikut terhapus.`;

    Confirm.show(
      title,
      message,
      "Ya, Hapus",
      "Batal",
      async () => {
        try {
          await deleteFromApi("jadwal_ujian_event", evt.id);
          Notify.success("Agenda ujian berhasil dihapus.");
          if (Number(selectedEventId.value) === Number(evt.id)) {
            selectedEventId.value = "";
            loadCurrentClassDetails();
          }
          await refreshEvents();
          if (eventList.value.length > 0) {
            selectedEventId.value = eventList.value[0].id;
            loadCurrentClassDetails();
          }
        } catch (err: any) {
          Notify.failure(err.message || "Gagal menghapus agenda ujian.");
        }
      },
      () => {}
    );
  };

  // Sesi Jam Seragam Management (Modal 2)
  const openSesiModal = (evt: any) => {
    if (!isAdmin.value) return;
    sesiModalEvent.value = evt;
    const existing = (sesiData.value || [])
      .filter((s: any) => Number(s.event_id) === Number(evt.id))
      .sort((a: any, b: any) => Number(a.sesi_ke) - Number(b.sesi_ke));

    if (existing.length > 0) {
      tempSesiList.value = JSON.parse(JSON.stringify(existing));
    } else {
      // Default 2 sesi
      tempSesiList.value = [
        { sesi_ke: 1, nama_sesi: "Sesi 1", jam_mulai: "07:30", jam_selesai: "09:00" },
        { sesi_ke: 2, nama_sesi: "Sesi 2", jam_mulai: "09:30", jam_selesai: "11:00" },
      ];
    }

    showSesiModal.value = true;
  };

  const addTempSesi = () => {
    const nextKe = tempSesiList.value.length + 1;
    tempSesiList.value.push({
      sesi_ke: nextKe,
      nama_sesi: `Sesi ${nextKe}`,
      jam_mulai: "11:15",
      jam_selesai: "12:30",
    });
  };

  const removeTempSesi = (idx: number) => {
    tempSesiList.value.splice(idx, 1);
    tempSesiList.value.forEach((s, i) => {
      s.sesi_ke = i + 1;
      if (s.nama_sesi.startsWith("Sesi ")) s.nama_sesi = `Sesi ${i + 1}`;
    });
  };

  const saveEventSesi = async () => {
    if (!sesiModalEvent.value) return;
    const evtId = sesiModalEvent.value.id;

    try {
      const existing = (sesiData.value || []).filter((s: any) => Number(s.event_id) === Number(evtId));

      // Delete removed sesi
      for (const ex of existing) {
        const match = tempSesiList.value.find((t: any) => t.id && Number(t.id) === Number(ex.id));
        if (!match) {
          await deleteFromApi("jadwal_ujian_sesi", ex.id);
        }
      }

      // Insert or update sesi
      for (const t of tempSesiList.value) {
        if (t.id) {
          await putToApi("jadwal_ujian_sesi", t.id, {
            nama_sesi: t.nama_sesi,
            jam_mulai: t.jam_mulai,
            jam_selesai: t.jam_selesai,
            sesi_ke: Number(t.sesi_ke),
          });
        } else {
          await postToApi("jadwal_ujian_sesi", {
            event_id: Number(evtId),
            sesi_ke: Number(t.sesi_ke),
            nama_sesi: t.nama_sesi,
            jam_mulai: t.jam_mulai,
            jam_selesai: t.jam_selesai,
          });
        }
      }

      Notify.success("Sesi jam seragam berhasil disimpan!");
      showSesiModal.value = false;
      await refreshSesi();
    } catch (err: any) {
      Notify.failure(err.message || "Gagal menyimpan sesi jam.");
    }
  };

  // Copy Schedule to Parallel Classes (Modal 3)
  const openCopyModal = () => {
    if (!isAdmin.value) return;
    copyTargetKelasList.value = [];
    showCopyModal.value = true;
  };

  const executeCopySchedule = async () => {
    if (copyTargetKelasList.value.length === 0) return;

    Confirm.show(
      "Konfirmasi Salin Jadwal",
      `Apakah Anda yakin ingin menyalin jadwal mapel ini ke ${copyTargetKelasList.value.length} kelas target? Susunan mapel akan otomatis disesuaikan dengan jenjang kelas target (mapel yang tidak ada di jenjang target dilewati, pengawas & ruangan dikosongkan).`,
      "Ya, Salin",
      "Batal",
      async () => {
        try {
          isLoading.value = true;
          const normalize = (str: string) => String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");

          let totalCopied = 0;
          let totalSkipped = 0;
          const allSkippedNames = new Set<string>();

          for (const targetKelasId of copyTargetKelasList.value) {
            // Dapatkan tingkat dari kelas target
            const targetKelasObj = (kelasList.value || []).find((k: any) => k.id_kelas === targetKelasId);
            const targetTingkat = targetKelasObj?.tingkat || currentClassTingkat.value;

            // Dapatkan seluruh mapel yang valid di tingkat kelas target
            const targetClassMapels = (kurikulumData.value || []).filter((m: any) => {
              if (!targetTingkat) return true;
              return !m.tingkat || String(m.tingkat) === String(targetTingkat);
            });

            // 1. Delete existing for target class
            const existingTargetDetails = (detailData.value || []).filter(
              (d: any) =>
                Number(d.event_id) === Number(selectedEventId.value) &&
                d.kelas_id === targetKelasId
            );

            for (const d of existingTargetDetails) {
              await deleteFromApi("jadwal_ujian_detail", d.id);
            }

            // 2. Insert copy from current localDetails (hanya mapel yang valid pada jenjang target)
            for (const item of localDetails.value) {
              const itemNorm = normalize(item.nama_mapel);
              const matchInTarget = targetClassMapels.find((m: any) => {
                if (String(targetTingkat) === String(currentClassTingkat.value) && Number(m.id) === Number(item.mapel_id)) {
                  return true;
                }
                return normalize(m.nama_mapel) === itemNorm;
              });

              if (!matchInTarget) {
                // Mapel tidak ada pada kurikulum jenjang kelas target (contoh: IPAS ke kelas 1) -> LEWATI
                totalSkipped++;
                allSkippedNames.add(item.nama_mapel);
                continue;
              }

              await postToApi("jadwal_ujian_detail", {
                event_id: Number(selectedEventId.value),
                tanggal: item.tanggal,
                hari: item.hari,
                sesi_id: Number(item.sesi_id),
                tingkat: targetTingkat,
                kelas_id: targetKelasId,
                mapel_id: Number(matchInTarget.id),
                nama_mapel: matchInTarget.nama_mapel || item.nama_mapel,
                pengawas_id: null,
                ruang: "",
              });
              totalCopied++;
            }
          }

          let msg = `Jadwal mata pelajaran berhasil disalin ke ${copyTargetKelasList.value.length} kelas target (${totalCopied} slot tersalin).`;
          if (allSkippedNames.size > 0) {
            msg += ` Catatan: ${allSkippedNames.size} mapel dilewati karena tidak ada pada jenjang target (${Array.from(allSkippedNames).join(", ")}).`;
          }

          Notify.success(msg);
          showCopyModal.value = false;
          await refreshDetails();
        } catch (err: any) {
          Notify.failure(err.message || "Gagal menyalin jadwal.");
        } finally {
          isLoading.value = false;
        }
      },
      () => {}
    );
  };

  // Reset Jadwal Kelas Terpilih
  const handleResetSchedule = () => {
    if (!isAdmin.value) return;

    if (!selectedEvent.value) {
      Notify.warning("Pilih agenda ujian terlebih dahulu.");
      return;
    }

    if (!selectedKelas.value) {
      Notify.warning("Pilih kelas yang ingin direset terlebih dahulu.");
      return;
    }

    const kelasName = getKelasName(selectedKelas.value);
    const eventName = selectedEvent.value?.nama_ujian || "Agenda Ujian";

    // Cek apakah ada jadwal pada kelas aktif (tersimpan di database atau di draft lokal)
    const savedInDb = (detailData.value || []).filter(
      (d: any) =>
        Number(d.event_id) === Number(selectedEventId.value) &&
        String(d.kelas_id) === String(selectedKelas.value)
    );

    if (localDetails.value.length === 0 && savedInDb.length === 0) {
      Notify.info(`Jadwal ujian untuk kelas ${kelasName} sudah dalam keadaan kosong.`);
      return;
    }

    Confirm.show(
      "Konfirmasi Reset Jadwal",
      `Apakah Anda yakin ingin mereset seluruh jadwal ujian kelas "${kelasName}" pada agenda "${eventName}"? Seluruh mata pelajaran, pengawas, dan ruangan pada kelas ini akan dikosongkan.`,
      "Ya, Reset Jadwal",
      "Batal",
      async () => {
        try {
          isLoading.value = true;

          // 1. Hapus dari database jika sudah ada yang tersimpan
          for (const d of savedInDb) {
            await deleteFromApi("jadwal_ujian_detail", d.id);
          }

          // 2. Kosongkan draft lokal
          localDetails.value = [];
          dbDetails.value = [];
          selectedMapelForPlacement.value = null;

          // 3. Muat ulang detail
          await refreshDetails();

          Notify.success(`Jadwal ujian kelas ${kelasName} berhasil direset dan dikosongkan.`);
        } catch (err: any) {
          console.error("Gagal mereset jadwal ujian:", err);
          Notify.failure(err.message || "Gagal mereset jadwal ujian.");
        } finally {
          isLoading.value = false;
        }
      },
      () => {}
    );
  };

  // Pengawas & Ruang Slot (Modal 4)
  const openEditPengawasModal = (slot: any) => {
    if (!isAdmin.value) return;
    editingDetailSlot.value = slot;
    editingPengawasId.value = slot.pengawas_id || null;
    editingRuang.value = slot.ruang || "";
    showPengawasModal.value = true;
  };

  const savePengawasSlot = () => {
    if (!editingDetailSlot.value) return;
    const target = localDetails.value.find((d: any) => d.id === editingDetailSlot.value.id);
    if (target) {
      target.pengawas_id = editingPengawasId.value;
      target.ruang = editingRuang.value;
    }
    showPengawasModal.value = false;
    Notify.success("Pengawas dan ruang berhasil diatur di draft.");
  };

  // Pengaturan & Pembuatan Jadwal Otomatis (Modal 5)
  const openPengaturanModal = () => {
    if (!isAdmin.value) return;
    showPengaturanModal.value = true;
  };

  const terapkanPengawasDanRuang = async () => {
    if (!selectedEvent.value) {
      Notify.failure("Silakan pilih agenda ujian terlebih dahulu.");
      return;
    }

    const scope = scheduleSettings.value.scopeGenerate;

    if (scope === "kelas_aktif") {
      if (!selectedKelas.value) {
        Notify.failure("Silakan pilih kelas terlebih dahulu.");
        return;
      }
      if (localDetails.value.length === 0) {
        Notify.warning("Belum ada mata pelajaran yang ditempatkan pada jadwal kelas ini.");
        return;
      }

      const tracker: Record<string, number> = {};
      const cumulativeTracker: Record<number, number> = {};
      let appliedCount = 0;
      let pengampuCount = 0;
      let fallbackCount = 0;

      localDetails.value.forEach((slot: any) => {
        // 1. Ruang
        slot.ruang = getRuangName(selectedKelas.value);

        // 2. Pengawas
        const pid = selectPengawasForSlot(
          selectedKelas.value,
          slot.mapel_id,
          slot.tanggal,
          slot.sesi_id,
          tracker,
          {
            excludeDetailId: slot.id,
            isBatchAllClasses: false,
            cumulativeTracker,
          }
        );
        slot.pengawas_id = pid;
        if (pid) {
          const key = `${slot.tanggal}_${slot.sesi_id}_${pid}`;
          tracker[key] = (tracker[key] || 0) + 1;
          cumulativeTracker[pid] = (cumulativeTracker[pid] || 0) + 1;

          const gpId = getGuruPengampu(selectedKelas.value, slot.mapel_id);
          if (gpId && Number(pid) === Number(gpId)) {
            pengampuCount++;
          } else {
            fallbackCount++;
          }
        }
        appliedCount++;
      });

      const detailMsg =
        pengampuCount > 0 && fallbackCount > 0
          ? ` (${pengampuCount} guru mapel, ${fallbackCount} pengawas cadangan)`
          : pengampuCount > 0
          ? ` (${pengampuCount} guru mapel)`
          : "";

      Notify.success(
        `Pengawas & ruang berhasil diterapkan ke ${appliedCount} slot jadwal draft kelas ${getKelasName(
          selectedKelas.value
        )}${detailMsg}. Klik "Simpan Perubahan" untuk menyimpan ke server.`
      );
      showPengaturanModal.value = false;
    } else {
      // Scope: semua_kelas
      Confirm.show(
        "Terapkan Pengawas & Ruang Seluruh Kelas",
        `Apakah Anda yakin ingin menerapkan aturan pengawas dan ruang pada seluruh jadwal yang sudah diplot di semua ${kelasList.value.length} kelas?`,
        "Ya, Terapkan",
        "Batal",
        async () => {
          try {
            isLoading.value = true;
            const targetDetails = (detailData.value || []).filter(
              (d: any) => Number(d.event_id) === Number(selectedEventId.value)
            );

            if (targetDetails.length === 0) {
              Notify.warning("Belum ada jadwal yang tersimpan di agenda ujian ini.");
              return;
            }

            // Urutkan per tanggal, sesi, kelas agar penugasan slot teratur
            targetDetails.sort((a: any, b: any) => {
              if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
              if (Number(a.sesi_id) !== Number(b.sesi_id)) return Number(a.sesi_id) - Number(b.sesi_id);
              return String(a.kelas_id).localeCompare(String(b.kelas_id));
            });

            const tracker: Record<string, number> = {};
            const cumulativeTracker: Record<number, number> = {};
            let pengampuCount = 0;
            let fallbackCount = 0;
            let unassignedCount = 0;

            for (const d of targetDetails) {
              const kIdx = kelasList.value.findIndex((k: any) => k.id_kelas === d.kelas_id);
              const ruang = getRuangName(d.kelas_id, kIdx >= 0 ? kIdx : undefined);
              const pid = selectPengawasForSlot(
                d.kelas_id,
                d.mapel_id,
                d.tanggal,
                d.sesi_id,
                tracker,
                {
                  isBatchAllClasses: true,
                  cumulativeTracker,
                }
              );
              if (pid) {
                const key = `${d.tanggal}_${d.sesi_id}_${pid}`;
                tracker[key] = (tracker[key] || 0) + 1;
                cumulativeTracker[pid] = (cumulativeTracker[pid] || 0) + 1;

                const gpId = getGuruPengampu(d.kelas_id, d.mapel_id);
                if (gpId && Number(pid) === Number(gpId)) {
                  pengampuCount++;
                } else {
                  fallbackCount++;
                }
              } else {
                unassignedCount++;
              }

              await putToApi("jadwal_ujian_detail", d.id, {
                ruang,
                pengawas_id: pid,
              });
            }

            const detailMsg =
              pengampuCount > 0 && fallbackCount > 0
                ? ` (${pengampuCount} guru mapel, ${fallbackCount} pengawas cadangan)`
                : pengampuCount > 0
                ? ` (${pengampuCount} guru mapel)`
                : "";

            Notify.success(
              `Pengawas dan ruang berhasil diperbarui di seluruh kelas (${targetDetails.length} slot)${detailMsg}!`
            );
            if (unassignedCount > 0) {
              Notify.warning(`${unassignedCount} slot tidak terisi pengawas karena batas kapasitas ruang.`);
            }
            showPengaturanModal.value = false;
            await refreshDetails();
          } catch (err: any) {
            Notify.failure(err.message || "Gagal menerapkan pengawas dan ruang.");
          } finally {
            isLoading.value = false;
          }
        },
        () => {}
      );
    }
  };

  const generateJadwalOtomatis = async () => {
    if (!selectedEvent.value) {
      Notify.failure("Silakan pilih agenda ujian terlebih dahulu.");
      return;
    }

    if (examDateList.value.length === 0 || currentEventSesiList.value.length === 0) {
      Notify.failure("Agenda ujian harus memiliki tanggal pelaksanaan dan sesi jam terlebih dahulu.");
      return;
    }

    const scope = scheduleSettings.value.scopeGenerate;
    const overwrite = scheduleSettings.value.overwriteExisting;

    if (scope === "kelas_aktif") {
      if (!selectedKelas.value) {
        Notify.failure("Silakan pilih kelas terlebih dahulu.");
        return;
      }

      const availableMapels = availableMapelList.value;
      if (availableMapels.length === 0) {
        Notify.warning("Tidak ada mata pelajaran yang ditemukan untuk tingkat kelas ini.");
        return;
      }

      const allSlots: Array<{ dateStr: string; hari: string; sesiId: number }> = [];
      examDateList.value.forEach((tgl) => {
        currentEventSesiList.value.forEach((sesi) => {
          allSlots.push({
            dateStr: tgl.dateStr,
            hari: tgl.hari,
            sesiId: sesi.id,
          });
        });
      });

      let draftList: any[] = [];
      if (!overwrite) {
        draftList = JSON.parse(JSON.stringify(localDetails.value));
      }

      const alreadyScheduledIds = new Set<number>(
        draftList.map((d: any) => Number(d.mapel_id))
      );

      const mapelsToSchedule = availableMapels.filter(
        (m: any) => !alreadyScheduledIds.has(Number(m.id))
      );

      if (mapelsToSchedule.length === 0 && !overwrite) {
        Notify.info("Semua mata pelajaran sudah dijadwalkan pada kelas ini.");
        showPengaturanModal.value = false;
        return;
      }

      const tracker: Record<string, number> = {};
      const cumulativeTracker: Record<number, number> = {};
      draftList.forEach((d: any) => {
        if (d.pengawas_id) {
          const key = `${d.tanggal}_${d.sesi_id}_${d.pengawas_id}`;
          tracker[key] = (tracker[key] || 0) + 1;
          cumulativeTracker[d.pengawas_id] = (cumulativeTracker[d.pengawas_id] || 0) + 1;
        }
      });

      let mapelIdx = 0;
      let pengampuCount = 0;
      let fallbackCount = 0;
      const ruang = getRuangName(selectedKelas.value);

      for (const slot of allSlots) {
        if (mapelIdx >= mapelsToSchedule.length) break;

        const isOccupied = draftList.some(
          (d: any) => d.tanggal === slot.dateStr && Number(d.sesi_id) === Number(slot.sesiId)
        );
        if (isOccupied && !overwrite) continue;

        const mapel = mapelsToSchedule[mapelIdx];
        const pid = selectPengawasForSlot(
          selectedKelas.value,
          mapel.id,
          slot.dateStr,
          slot.sesiId,
          tracker,
          {
            cumulativeTracker,
          }
        );
        if (pid) {
          const key = `${slot.dateStr}_${slot.sesiId}_${pid}`;
          tracker[key] = (tracker[key] || 0) + 1;
          cumulativeTracker[pid] = (cumulativeTracker[pid] || 0) + 1;

          const gpId = getGuruPengampu(selectedKelas.value, mapel.id);
          if (gpId && Number(pid) === Number(gpId)) {
            pengampuCount++;
          } else {
            fallbackCount++;
          }
        }

        draftList.push({
          id: `temp_${Date.now()}_${Math.random()}`,
          event_id: Number(selectedEventId.value),
          tanggal: slot.dateStr,
          hari: slot.hari,
          sesi_id: slot.sesiId,
          tingkat: currentClassTingkat.value,
          kelas_id: selectedKelas.value,
          mapel_id: Number(mapel.id),
          nama_mapel: mapel.nama_mapel,
          pengawas_id: pid,
          ruang: ruang,
        });

        mapelIdx++;
      }

      localDetails.value = draftList;
      showPengaturanModal.value = false;

      const detailMsg =
        pengampuCount > 0 && fallbackCount > 0
          ? ` (${pengampuCount} guru mapel, ${fallbackCount} pengawas cadangan)`
          : pengampuCount > 0
          ? ` (${pengampuCount} guru mapel)`
          : "";

      Notify.success(
        `Jadwal otomatis berhasil disusun di draft (${mapelIdx} mapel ditempatkan${detailMsg}). Klik "Simpan Perubahan" untuk menyimpan ke server.`
      );
    } else {
      // Scope: semua_kelas
      Confirm.show(
        "Buat Jadwal Otomatis Seluruh Kelas",
        `Apakah Anda yakin ingin membuat jadwal ujian otomatis untuk seluruh ${kelasList.value.length} rombel/kelas? ${
          overwrite ? "Jadwal lama yang sudah ada akan dihapus/direset." : "Hanya slot/mapel yang belum dijadwalkan yang akan diisi."
        }`,
        "Ya, Buat Jadwal",
        "Batal",
        async () => {
          try {
            isLoading.value = true;
            const allSlots: Array<{ dateStr: string; hari: string; sesiId: number }> = [];
            examDateList.value.forEach((tgl) => {
              currentEventSesiList.value.forEach((sesi) => {
                allSlots.push({
                  dateStr: tgl.dateStr,
                  hari: tgl.hari,
                  sesiId: sesi.id,
                });
              });
            });

            const tracker: Record<string, number> = {};
            const cumulativeTracker: Record<number, number> = {};
            let totalCreated = 0;
            let pengampuCount = 0;
            let fallbackCount = 0;

            for (let kIdx = 0; kIdx < kelasList.value.length; kIdx++) {
              const k = kelasList.value[kIdx];
              const kId = k.id_kelas;
              const tingkat = k.tingkat;
              const ruang = getRuangName(kId, kIdx);

              let mapelForClass = (kurikulumData.value || []).slice();
              if (tingkat) {
                mapelForClass = mapelForClass.filter((m: any) => !m.tingkat || String(m.tingkat) === String(tingkat));
              }
              mapelForClass.sort((a: any, b: any) => String(a.nama_mapel).localeCompare(String(b.nama_mapel)));

              if (overwrite) {
                const existing = (detailData.value || []).filter(
                  (d: any) =>
                    Number(d.event_id) === Number(selectedEventId.value) &&
                    d.kelas_id === kId
                );
                for (const ex of existing) {
                  await deleteFromApi("jadwal_ujian_detail", ex.id);
                }
              }

              const existingInDb = overwrite
                ? []
                : (detailData.value || []).filter(
                    (d: any) =>
                      Number(d.event_id) === Number(selectedEventId.value) &&
                      d.kelas_id === kId
                  );
              const scheduledIds = new Set<number>(existingInDb.map((d: any) => Number(d.mapel_id)));
              const mapelsToSchedule = mapelForClass.filter((m: any) => !scheduledIds.has(Number(m.id)));

              let mIdx = 0;
              for (const slot of allSlots) {
                if (mIdx >= mapelsToSchedule.length) break;

                const isOccupied = existingInDb.some(
                  (d: any) => d.tanggal === slot.dateStr && Number(d.sesi_id) === Number(slot.sesiId)
                );
                if (isOccupied && !overwrite) continue;

                const mapel = mapelsToSchedule[mIdx];
                const pid = selectPengawasForSlot(
                  kId,
                  mapel.id,
                  slot.dateStr,
                  slot.sesiId,
                  tracker,
                  {
                    isBatchAllClasses: true,
                    cumulativeTracker,
                  }
                );
                if (pid) {
                  const key = `${slot.dateStr}_${slot.sesiId}_${pid}`;
                  tracker[key] = (tracker[key] || 0) + 1;
                  cumulativeTracker[pid] = (cumulativeTracker[pid] || 0) + 1;

                  const gpId = getGuruPengampu(kId, mapel.id);
                  if (gpId && Number(pid) === Number(gpId)) {
                    pengampuCount++;
                  } else {
                    fallbackCount++;
                  }
                }

                await postToApi("jadwal_ujian_detail", {
                  event_id: Number(selectedEventId.value),
                  tanggal: slot.dateStr,
                  hari: slot.hari,
                  sesi_id: slot.sesiId,
                  tingkat: tingkat,
                  kelas_id: kId,
                  mapel_id: Number(mapel.id),
                  nama_mapel: mapel.nama_mapel,
                  pengawas_id: pid,
                  ruang: ruang,
                });

                mIdx++;
                totalCreated++;
              }
            }

            const detailMsg =
              pengampuCount > 0 && fallbackCount > 0
                ? ` (${pengampuCount} guru mapel, ${fallbackCount} pengawas cadangan)`
                : pengampuCount > 0
                ? ` (${pengampuCount} guru mapel)`
                : "";

            Notify.success(`Jadwal ujian untuk seluruh rombel berhasil dibuat otomatis (${totalCreated} slot${detailMsg})!`);
            showPengaturanModal.value = false;
            await refreshDetails();
          } catch (err: any) {
            Notify.failure(err.message || "Gagal membuat jadwal otomatis.");
          } finally {
            isLoading.value = false;
          }
        },
        () => {}
      );
    }
  };

  // Print Action
  const handlePrint = () => {
    window.print();
  };

  return {
    isAdmin,
    isLoading,
    isLoaded,
    currentTapel,
    selectedTapel,
    tapelOptions,
    onTapelChange,
    activeTab,
    selectedEventId,
    selectedKelas,
    printMode,
    dbDetails,
    localDetails,
    isSavingChanges,
    selectedMapelForPlacement,
    showEventModal,
    isEditingEvent,
    isSyncedFromKalender,
    eventForm,
    showSesiModal,
    sesiModalEvent,
    tempSesiList,
    showCopyModal,
    copyTargetKelasList,
    showPengawasModal,
    editingDetailSlot,
    editingPengawasId,
    editingRuang,
    eventList,
    selectedEvent,
    kelasList,
    currentClassObj,
    currentClassTingkat,
    gtkList,
    eventOptions,
    kelasOptions,
    pengawasOptions,
    jenisUjianOptions,
    semesterOptions,
    madrasahData,
    kepalaMadrasahName,
    kepalaMadrasahNip,
    getCityName,
    currentEventSesiList,
    availableMapelList,
    scheduledMapelIds,
    examDateList,
    skippedHolidayList,
    orphanedHolidayDetails,
    removeOrphanedHolidaySlots,
    hariLiburMingguan,
    kalenderData,
    parallelClasses,
    hasChanges,
    getEventSesi,
    getKelasName,
    getPengawasName,
    getMapelKode,
    kurikulumData,
    detailData,
    isMapelScheduled,
    getScheduledInfo,
    getDetailAt,
    getDetailForPrint,
    formatDateIndo,
    formatJenisUjian,
    getNamaUjianLengkap,
    namaUjianLengkap,
    getJenisBadgeClass,
    loadCurrentClassDetails,
    onEventChange,
    onKelasChange,
    selectAndGoToSusun,
    selectMapelForPlacement,
    handleSlotClick,
    handleRemoveSlot,
    discardChanges,
    saveChanges,
    openAddEventModal,
    openEditEventModal,
    saveEvent,
    handleDeleteEvent,
    openSesiModal,
    addTempSesi,
    removeTempSesi,
    saveEventSesi,
    openCopyModal,
    executeCopySchedule,
    handleResetSchedule,
    scheduleSettings,
    showPengaturanModal,
    openPengaturanModal,
    getGuruPengampu,
    getRuangName,
    getPengawasSessionCount,
    selectPengawasForSlot,
    generateJadwalOtomatis,
    terapkanPengawasDanRuang,
    openEditPengawasModal,
    savePengawasSlot,
    selectedPengawasPrintId,
    proctorScheduleList,
    proctorPrintOptions,
    displayedProctorSchedules,
    handlePrint,
    loadAllData,
    refreshUserRole,
    currentUserRole,
    refreshEvents,
    refreshSesi,
    refreshDetails,
    getGtkId,
    getGtkIdLabel,
    kepalaMadrasahId,
    kepalaMadrasahIdLabel,
  };
}
