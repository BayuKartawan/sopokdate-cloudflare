import { ref, computed, watch } from "vue";
import { useAuth } from "~/composables/auth/useAuth";
import { fetchFromApi, postToApi, putToApi, deleteFromApi, uploadPersuratanFile } from "~/utils/api";
import { clearTableSessionCache } from "~/composables/data/useTableData";
import { useNotiflix } from "~/composables/ui/useFeedback";

const TABLE_SETTING = "soal_kisi_setting";
const TABLE_PENGIRIMAN = "soal_kisi_pengiriman";

// --- Auth State ---
const userRole = ref<string>("");
const currentGtkId = ref<string | null>(null);
const userSession = ref<any>(null);

const isAdmin = computed(() => userRole.value === "admin");
const isGuru = computed(() => userRole.value === "guru");
const isKepalaMadrasah = computed(() => userRole.value === "kepala_madrasah");
const canSendManuscript = computed(() => userRole.value === "guru" || userRole.value === "admin");

// --- Tab State ---
const activeTab = ref<string>("progres");

// --- Modal State ---
const showModalPengiriman = ref<boolean>(false);
const showReviewModal = ref<boolean>(false);

// --- Data Setting & Form Setting ---
const settingData = ref<any>({
  id: 1,
  event_id: 2,
  is_active: 1,
  jenis_ujian: "ASAS GANJIL",
  tahun_pelajaran: "2026/2027",
  semester: "Ganjil",
  deadline: "",
});

const settingForm = ref<any>({
  event_id: 2,
  is_active: true,
  jenis_ujian: "ASAS GANJIL",
  tahun_pelajaran: "2026/2027",
  semester: "Ganjil",
  deadline: "",
});

// --- Master Data Dari Jadwal Ujian ---
const examEvents = ref<any[]>([]);
const examDetails = ref<any[]>([]);
const alokasiJamList = ref<any[]>([]);
const gtkList = ref<any[]>([]);
const kelasList = ref<any[]>([]);
const kurikulumList = ref<any[]>([]);

// Event Ujian Aktif: Strictly mengikuti apa yang diset Admin (1 agenda aktif)
const activeExamEvent = computed(() => {
  if (settingData.value?.event_id) {
    const found = examEvents.value.find((e) => Number(e.id) === Number(settingData.value.event_id));
    if (found) return found;
  }
  return examEvents.value[0] || null;
});

export const TINGKAT_OPTIONS = [
  "Kelas 1",
  "Kelas 2",
  "Kelas 3",
  "Kelas 4",
  "Kelas 5",
  "Kelas 6",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];

// --- Form Pengiriman Guru (Didalam Modal) ---
const pengirimanForm = ref<any>({
  event_id: null,
  nama_guru: "",
  mata_pelajaran: "",
  tingkat: "",
  file_soal_url: "",
  file_soal_name: "",
  file_kisi_url: "",
  file_kisi_name: "",
  catatan_admin: "",
});

const isCustomSubjectInput = ref(false);
const customSubjectName = ref("");
const editingId = ref<number | null>(null);
const isUploadingSoal = ref(false);
const isUploadingKisi = ref(false);
const isSubmittingPengiriman = ref(false);
const isSavingSetting = ref(false);

// --- Review Modal (Admin) ---
const reviewingItem = ref<any>(null);
const reviewForm = ref({ status: "terkirim", catatan_admin: "" });
const isSavingReview = ref(false);

// --- Data Kiriman List ---
const listKiriman = ref<any[]>([]);
const isLoading = ref<boolean>(true);
const isDownloadingJpg = ref<boolean>(false);
const isBackingUpZip = ref<boolean>(false);
const isDeletingArchive = ref<boolean>(false);
const zipProgressPercent = ref<number>(0);
const searchQuery = ref<string>("");
const selectedTingkatFilter = ref<string>("");
const currentPage = ref<number>(1);
const perPage = 15;

// Filter & Pagination untuk Progres Mapel
const progressSearchQuery = ref<string>("");
const progressStatusFilter = ref<string>("");
const progressTingkatFilter = ref<string>("");
const progressCurrentPage = ref<number>(1);

// Reset halaman saat filter / pencarian berubah
watch([searchQuery, selectedTingkatFilter], () => {
  currentPage.value = 1;
});

watch([progressSearchQuery, progressStatusFilter, progressTingkatFilter], () => {
  progressCurrentPage.value = 1;
});

// Kepala Madrasah (untuk cetak tanda tangan)
const kepalaMadrasah = ref<any>(null);

export const normalizeTingkat = (t: string | number | null | undefined): string => {
  if (!t) return "";
  const s = String(t).trim().toUpperCase();
  const romanMap: Record<string, string> = {
    "I": "1", "II": "2", "III": "3", "IV": "4", "V": "5", "VI": "6",
    "VII": "7", "VIII": "8", "IX": "9", "X": "10", "XI": "11", "XII": "12",
  };
  const clean = s.replace(/^(KELAS|TINGKAT)\s+/i, "").trim();
  return romanMap[clean] || clean;
};

export const formatTingkatLabel = (t: string | number | null | undefined): string => {
  if (!t) return "-";
  const str = String(t).trim();
  if (/^kelas/i.test(str)) return str;
  if (/^[1-6]$/.test(str)) return `Kelas ${str}`;
  const romanReverse: Record<string, string> = {
    "7": "VII", "8": "VIII", "9": "IX", "10": "X", "11": "XI", "12": "XII",
  };
  if (romanReverse[str]) return romanReverse[str];
  return str;
};

export const isExcelFile = (nameOrUrl?: string): boolean => {
  if (!nameOrUrl) return false;
  return /\.(xlsx|xls)$/i.test(nameOrUrl.split("?")[0]);
};

export const getFormattedFileName = (type: "soal" | "kisi", item: any): string => {
  if (!item) return `${type}_naskah`;

  const mapel = (item.mata_pelajaran || item.nama_mapel || "Mapel").trim();
  const tingkat = formatTingkatLabel(item.tingkat || "").trim();

  // Nama ujian
  let namaUjian = (
    item.jenis_ujian ||
    item.nama_ujian ||
    activeExamEvent.value?.nama_ujian ||
    settingData.value?.jenis_ujian ||
    "Ujian"
  ).trim();
  namaUjian = namaUjian.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();

  // Tahun pelajaran
  let tahunPelajaran = (
    item.tahun_pelajaran ||
    activeExamEvent.value?.tahun_pelajaran ||
    settingData.value?.tahun_pelajaran ||
    ""
  ).trim();
  tahunPelajaran = tahunPelajaran.replace(/\//g, "-").replace(/[\\:*?"<>|]/g, "-").replace(/\s+/g, " ").trim();

  // Ekstensi asli dari file_name atau file_url
  const rawFileName = type === "soal"
    ? (item.file_soal_name || item.kiriman?.file_soal_name || item.file_soal_url || item.kiriman?.file_soal_url || "")
    : (item.file_kisi_name || item.kiriman?.file_kisi_name || item.file_kisi_url || item.kiriman?.file_kisi_url || "");

  let ext = "";
  if (rawFileName) {
    const cleanName = rawFileName.split("?")[0];
    const dotIdx = cleanName.lastIndexOf(".");
    if (dotIdx !== -1) {
      ext = cleanName.substring(dotIdx);
    }
  }
  if (!ext) {
    ext = type === "soal" ? ".docx" : (isExcelFile(rawFileName) ? ".xlsx" : ".docx");
  }

  const cleanMapel = mapel.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
  const cleanTingkat = tingkat.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();

  // Format: soal_Bahasa Arab_Kelas 5_Asesmen Sumatif Akhir Semester Ganjil_2026-2027.docx
  const parts = [type, cleanMapel, cleanTingkat, namaUjian, tahunPelajaran].filter(Boolean);
  return `${parts.join("_")}${ext}`;
};

export const getFileDownloadUrl = (url?: string, customFilename?: string): string => {
  if (!url) return "";
  const token = typeof window !== "undefined" ? localStorage.getItem("user-token") : null;
  const separator = url.includes("?") ? "&" : "?";
  let fullUrl = url;
  if (token) {
    fullUrl += `${separator}token=${encodeURIComponent(token)}`;
  }
  if (customFilename) {
    const sep2 = fullUrl.includes("?") ? "&" : "?";
    fullUrl += `${sep2}filename=${encodeURIComponent(customFilename)}`;
  }
  return fullUrl;
};

// State pelacak berkas yang sedang diunduh
const downloadingFileMap = ref<Record<string, boolean>>({});

export const isFileDownloading = (keyOrUrl: string): boolean => {
  return !!downloadingFileMap.value[keyOrUrl];
};

export const downloadSoalKisiFile = async (url: string, filename: string, key?: string) => {
  if (!url) return;
  const downloadKey = key || url;
  downloadingFileMap.value[downloadKey] = true;
  try {
    const fullUrl = getFileDownloadUrl(url, filename);
    const token = typeof window !== "undefined" ? localStorage.getItem("user-token") : null;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(fullUrl, { headers });
    if (!res.ok) {
      throw new Error(`Gagal mengunduh file (HTTP ${res.status})`);
    }

    const blob = await res.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  } catch (err: any) {
    console.error("Gagal mengunduh file soal/kisi:", err);
    try {
      const fallbackUrl = getFileDownloadUrl(url, filename);
      window.open(fallbackUrl, "_blank");
    } catch {}
  } finally {
    delete downloadingFileMap.value[downloadKey];
  }
};

export const formatStatusLabel = (status: string | null | undefined): string => {
  switch (status) {
    case "diterima":
      return "Disetujui";
    case "perlu_revisi":
      return "Perlu Revisi";
    case "terkirim":
    default:
      return "Menunggu Review";
  }
};

export const getStatusBadgeClass = (status: string | null | undefined): string => {
  switch (status) {
    case "diterima":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "perlu_revisi":
      return "bg-rose-500/10 text-rose-500";
    case "terkirim":
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
};

export const formatDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export function useSoalKisi() {
  const { getUserRole, getUserData, getGtkId } = useAuth();
  const { Notify, Confirm } = useNotiflix();

  const kepalaMadrasahName = computed(() => {
    return kepalaMadrasah.value?.nama_lengkap || "_________________________";
  });

  const kepalaMadrasahNIP = computed(() => {
    return kepalaMadrasah.value?.nip || kepalaMadrasah.value?.nuptk || "-";
  });

  const currentFormattedDate = computed(() => {
    return new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  });

  // Peta Guru Pengampu dari alokasi_jam, data_kelas, kurikulum & data_gtk
  const mapelGuruMap = computed(() => {
    const gtkNameMap: Record<number, string> = {};
    gtkList.value.forEach((g: any) => {
      if (g.id) gtkNameMap[g.id] = g.nama_lengkap;
    });

    const kelasTingkatMap: Record<string, string> = {};
    kelasList.value.forEach((k: any) => {
      if (k.id_kelas) {
        kelasTingkatMap[k.id_kelas] = normalizeTingkat(k.tingkat);
      }
    });

    const kurikulumMap: Record<number, { nama_mapel: string; norm_tingkat: string }> = {};
    kurikulumList.value.forEach((km: any) => {
      if (km.id) {
        kurikulumMap[km.id] = {
          nama_mapel: km.nama_mapel || "",
          norm_tingkat: normalizeTingkat(km.tingkat),
        };
      }
    });

    const mapByMapelIdTingkat: Record<string, Set<string>> = {};
    const mapByMapelNameTingkat: Record<string, Set<string>> = {};
    const fallbackMapByMapelId: Record<number, Set<string>> = {};

    const idMapByMapelIdTingkat: Record<string, Set<number>> = {};
    const idMapByMapelNameTingkat: Record<string, Set<number>> = {};
    const fallbackIdMapByMapelId: Record<number, Set<number>> = {};

    alokasiJamList.value.forEach((a: any) => {
      if (!a.guru_id) return;
      const gId = Number(a.guru_id);
      const gName = gtkNameMap[gId] || "";
      const normTingkat = kelasTingkatMap[a.kelas_id] || kurikulumMap[a.mapel_id]?.norm_tingkat || "";
      const mapelName = (kurikulumMap[a.mapel_id]?.nama_mapel || "").trim().toLowerCase();

      if (a.mapel_id) {
        const mId = Number(a.mapel_id);
        if (!fallbackMapByMapelId[mId]) fallbackMapByMapelId[mId] = new Set();
        if (gName) fallbackMapByMapelId[mId].add(gName);

        if (!fallbackIdMapByMapelId[mId]) fallbackIdMapByMapelId[mId] = new Set();
        fallbackIdMapByMapelId[mId].add(gId);

        if (normTingkat) {
          const keyId = `${mId}__${normTingkat}`;
          if (!mapByMapelIdTingkat[keyId]) mapByMapelIdTingkat[keyId] = new Set();
          if (gName) mapByMapelIdTingkat[keyId].add(gName);

          if (!idMapByMapelIdTingkat[keyId]) idMapByMapelIdTingkat[keyId] = new Set();
          idMapByMapelIdTingkat[keyId].add(gId);
        }
      }

      if (mapelName && normTingkat) {
        const keyName = `${mapelName}__${normTingkat}`;
        if (!mapByMapelNameTingkat[keyName]) mapByMapelNameTingkat[keyName] = new Set();
        if (gName) mapByMapelNameTingkat[keyName].add(gName);

        if (!idMapByMapelNameTingkat[keyName]) idMapByMapelNameTingkat[keyName] = new Set();
        idMapByMapelNameTingkat[keyName].add(gId);
      }
    });

    const activeExamEventParams = computed(() => {
    const eventId = activeExamEvent.value?.id
      ? Number(activeExamEvent.value.id)
      : (settingData.value?.event_id ? Number(settingData.value.event_id) : null);
    const jenisUjian = String(activeExamEvent.value?.nama_ujian || settingData.value?.jenis_ujian || "").trim();
    const tahunPelajaran = String(activeExamEvent.value?.tahun_pelajaran || settingData.value?.tahun_pelajaran || "").trim();
    const semester = String(activeExamEvent.value?.semester || settingData.value?.semester || "").trim();
    return { eventId, jenisUjian, tahunPelajaran, semester };
  });

  const activeEventKirimanList = computed(() => {
    const { eventId, jenisUjian, tahunPelajaran } = activeExamEventParams.value;
    if (!eventId && (!jenisUjian || !tahunPelajaran)) return [];

    return listKiriman.value.filter((k: any) => {
      if (k.event_id && eventId) {
        return Number(k.event_id) === eventId;
      }
      return (
        String(k.jenis_ujian || "").trim() === jenisUjian &&
        String(k.tahun_pelajaran || "").trim() === tahunPelajaran
      );
    });
  });

  const activeEventArchiveFileCount = computed(() => {
    let count = 0;
    activeEventKirimanList.value.forEach((k: any) => {
      if (k.file_soal_url) count++;
      if (k.file_kisi_url) count++;
    });
    return count;
  });

  const handleDeleteAllArchiveFiles = () => {
    if (!isAdmin.value) {
      Notify?.warning?.("Hanya Administrator yang dapat menghapus semua berkas arsip");
      return;
    }

    const { eventId, jenisUjian, tahunPelajaran, semester } = activeExamEventParams.value;
    if (!eventId && (!jenisUjian || !tahunPelajaran)) {
      Notify?.warning?.("Event ujian aktif belum dipilih");
      return;
    }

    const targetKiriman = activeEventKirimanList.value;
    const fileCount = activeEventArchiveFileCount.value;

    if (targetKiriman.length === 0 && fileCount === 0) {
      Notify?.warning?.("Belum ada berkas arsip soal atau kisi-kisi pada event ujian ini untuk dihapus");
      return;
    }

    const eventLabel = `${jenisUjian || "Ujian Ini"}${tahunPelajaran ? ` (TP. ${tahunPelajaran}${semester ? ` - ${semester}` : ""})` : ""}`;

    Confirm?.danger?.(
      "Hapus Semua Berkas Arsip?",
      `Anda akan menghapus ${fileCount} berkas (${targetKiriman.length} kiriman) soal & kisi-kisi pada event "${eventLabel}" dari penyimpanan R2 untuk menghemat ruang. Pastikan Anda sudah menjalankan Backup ZIP terlebih dahulu karena berkas dan data kiriman pada event ini akan dihapus permanen.`,
      "Ya, Hapus Semua",
      "Batal",
      async () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("user-token") : null;
        if (!token) {
          Notify?.failure?.("Sesi login tidak ditemukan, silakan login kembali");
          return;
        }

        isDeletingArchive.value = true;
        try {
          const res = await fetch("/api/persuratan/soal-kisi-archive", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              event_id: eventId,
              jenis_ujian: jenisUjian,
              tahun_pelajaran: tahunPelajaran,
            }),
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.statusMessage || errData.error || "Gagal menghapus berkas arsip");
          }

          const result = await res.json();
          clearTableSessionCache(TABLE_PENGIRIMAN);
          await loadKiriman();

          Notify?.success?.(
            result?.message || `Berhasil menghapus ${fileCount} berkas arsip soal & kisi-kisi dari R2`
          );
        } catch (err: any) {
          console.error("Gagal menghapus semua berkas arsip:", err);
          Notify?.failure?.(err.message || "Gagal menghapus semua berkas arsip soal & kisi-kisi");
        } finally {
          isDeletingArchive.value = false;
        }
      }
    );
  };

  return {
      mapByMapelIdTingkat,
      mapByMapelNameTingkat,
      fallbackMapByMapelId,
      idMapByMapelIdTingkat,
      idMapByMapelNameTingkat,
      fallbackIdMapByMapelId,
      gtkNameMap,
      kelasTingkatMap,
    };
  });

  // Daftar Mapel Ujian Unik dari jadwal_ujian_detail untuk Active Exam Event
  const progressList = computed(() => {
    if (!activeExamEvent.value) return [];
    const eventId = Number(activeExamEvent.value.id);

    const details = examDetails.value.filter((d: any) => Number(d.event_id) === eventId);
    const teacherInfo = mapelGuruMap.value;

    const subjectMap = new Map<string, any>();

    details.forEach((d: any) => {
      const normTingkat = normalizeTingkat(d.tingkat) || teacherInfo.kelasTingkatMap[d.kelas_id] || "";
      const key = `${d.nama_mapel.trim().toLowerCase()}__${normTingkat}`;

      if (!subjectMap.has(key)) {
        let teacherNames: string[] = [];
        let teacherIds: number[] = [];

        const keyId = d.mapel_id && normTingkat ? `${Number(d.mapel_id)}__${normTingkat}` : "";
        const keyName = normTingkat ? `${d.nama_mapel.trim().toLowerCase()}__${normTingkat}` : "";

        if (keyId && teacherInfo.mapByMapelIdTingkat[keyId]) {
          teacherNames = Array.from(teacherInfo.mapByMapelIdTingkat[keyId]);
          teacherIds = Array.from(teacherInfo.idMapByMapelIdTingkat[keyId] || []);
        } else if (keyName && teacherInfo.mapByMapelNameTingkat[keyName]) {
          teacherNames = Array.from(teacherInfo.mapByMapelNameTingkat[keyName]);
          teacherIds = Array.from(teacherInfo.idMapByMapelNameTingkat[keyName] || []);
        } else if (d.mapel_id && teacherInfo.fallbackMapByMapelId[Number(d.mapel_id)]) {
          teacherNames = Array.from(teacherInfo.fallbackMapByMapelId[Number(d.mapel_id)]);
          teacherIds = Array.from(teacherInfo.fallbackIdMapByMapelId[Number(d.mapel_id)] || []);
        }

        const teacherName = teacherNames.join(", ");

        let isMySubject = false;
        if (currentGtkId.value && teacherIds.includes(Number(currentGtkId.value))) {
          isMySubject = true;
        }
        if (!isMySubject && userSession.value?.displayName && teacherName && teacherName.includes(userSession.value.displayName)) {
          isMySubject = true;
        }

        const matchedKiriman = listKiriman.value.find((k: any) => {
          const matchEvent = k.event_id
            ? Number(k.event_id) === eventId
            : (k.jenis_ujian === activeExamEvent.value.nama_ujian && k.tahun_pelajaran === activeExamEvent.value.tahun_pelajaran);
          return matchEvent &&
            k.mata_pelajaran.trim().toLowerCase() === d.nama_mapel.trim().toLowerCase() &&
            normalizeTingkat(k.tingkat) === normTingkat;
        });

        subjectMap.set(key, {
          key,
          event_id: eventId,
          mapel_id: d.mapel_id,
          nama_mapel: d.nama_mapel,
          tingkat: d.tingkat,
          norm_tingkat: normTingkat,
          guru_pengampu: teacherName,
          is_my_subject: isMySubject,
          kiriman: matchedKiriman || null,
          is_submitted: !!matchedKiriman,
        });
      }
    });

    // Masukkan juga kiriman yang diunggah secara mandiri/custom pada ujian ini
    listKiriman.value.forEach((k: any) => {
      const matchEvent = k.event_id
        ? Number(k.event_id) === eventId
        : (k.jenis_ujian === activeExamEvent.value.nama_ujian && k.tahun_pelajaran === activeExamEvent.value.tahun_pelajaran);

      if (matchEvent) {
        const normTingkat = normalizeTingkat(k.tingkat) || "";
        const key = `${k.mata_pelajaran.trim().toLowerCase()}__${normTingkat}`;

        if (!subjectMap.has(key)) {
          let isMySubject = false;
          if (currentGtkId.value && k.gtk_id && Number(k.gtk_id) === Number(currentGtkId.value)) {
            isMySubject = true;
          }
          if (!isMySubject && userSession.value?.displayName && k.nama_guru === userSession.value.displayName) {
            isMySubject = true;
          }

          subjectMap.set(key, {
            key,
            event_id: eventId,
            mapel_id: null,
            nama_mapel: k.mata_pelajaran,
            tingkat: k.tingkat,
            norm_tingkat: normTingkat,
            guru_pengampu: k.nama_guru,
            is_my_subject: isMySubject,
            kiriman: k,
            is_submitted: true,
          });
        }
      }
    });

    return Array.from(subjectMap.values()).sort((a, b) => {
      if (a.norm_tingkat !== b.norm_tingkat) {
        return a.norm_tingkat.localeCompare(b.norm_tingkat, undefined, { numeric: true });
      }
      return a.nama_mapel.localeCompare(b.nama_mapel);
    });
  });

  const activeExamSubjects = computed(() => {
    return progressList.value;
  });

  const uniqueTingkatInExam = computed(() => {
    const set = new Set(progressList.value.map((i) => i.tingkat).filter(Boolean));
    return Array.from(set).sort();
  });

  const myAssignedProgressList = computed(() => {
    return progressList.value.filter((i) => i.is_my_subject);
  });

  const myAssignedSubmittedCount = computed(() => {
    return myAssignedProgressList.value.filter((i) => i.is_submitted).length;
  });

  const progressSubmittedCount = computed(() => {
    return progressList.value.filter((i) => i.is_submitted).length;
  });

  const progressPercentage = computed(() => {
    if (progressList.value.length === 0) return 0;
    return Math.round((progressSubmittedCount.value / progressList.value.length) * 100);
  });

  const filteredProgressList = computed(() => {
    let list = progressList.value;

    if (progressStatusFilter.value) {
      if (progressStatusFilter.value === "belum_kirim") {
        list = list.filter((i) => !i.is_submitted);
      } else if (progressStatusFilter.value === "sudah_kirim") {
        list = list.filter((i) => i.is_submitted);
      } else {
        list = list.filter((i) => i.kiriman?.status === progressStatusFilter.value);
      }
    }

    if (progressTingkatFilter.value) {
      list = list.filter((i) => normalizeTingkat(i.tingkat) === normalizeTingkat(progressTingkatFilter.value));
    }

    if (progressSearchQuery.value) {
      const q = progressSearchQuery.value.toLowerCase().trim();
      list = list.filter((i) =>
        [i.nama_mapel, i.tingkat, i.guru_pengampu]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q))
      );
    }

    return list;
  });

  const paginatedProgressList = computed(() => {
    const start = (progressCurrentPage.value - 1) * perPage;
    return filteredProgressList.value.slice(start, start + perPage);
  });

  // Kiriman khusus guru yang login
  const myKirimanList = computed(() => {
    if (!currentGtkId.value && !userSession.value?.displayName) return listKiriman.value;
    return listKiriman.value.filter((item: any) => {
      if (currentGtkId.value && item.gtk_id) {
        return String(item.gtk_id) === String(currentGtkId.value);
      }
      return item.nama_guru === userSession.value?.displayName;
    });
  });

  const currentViewList = computed(() => {
    return isAdmin.value || isKepalaMadrasah.value ? listKiriman.value : myKirimanList.value;
  });

  const filteredKiriman = computed(() => {
    let list = currentViewList.value;

    if (selectedTingkatFilter.value) {
      list = list.filter((item) => item.tingkat === selectedTingkatFilter.value);
    }

    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim();
      list = list.filter((item) =>
        [item.nama_guru, item.mata_pelajaran, item.tingkat, item.catatan_admin, item.status]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q))
      );
    }

    return list;
  });

  const paginatedKiriman = computed(() => {
    const start = (currentPage.value - 1) * perPage;
    return filteredKiriman.value.slice(start, start + perPage);
  });

  // --- Actions ---

  const openPengirimanModal = (item?: any) => {
    if (!canSendManuscript.value) {
      Notify?.warning?.("Role Kepala Madrasah hanya memiliki akses pemantauan dan rekap.");
      return;
    }
    if (!settingData.value.is_active && !isAdmin.value) {
      Notify?.warning?.("Pengiriman naskah sedang ditutup oleh administrator");
      return;
    }

    resetPengirimanForm();

    if (item) {
      if (item.kiriman) {
        if (!canEditItem(item.kiriman)) {
          Notify?.warning?.("Admin tidak memiliki hak akses untuk mengedit naskah unggahan guru");
          return;
        }
        editItem(item.kiriman);
        return;
      }
      pengirimanForm.value.mata_pelajaran = item.nama_mapel;
      pengirimanForm.value.tingkat = formatTingkatLabel(item.tingkat);
      pengirimanForm.value.event_id = item.event_id;
    }

    showModalPengiriman.value = true;
  };

  const selectExamEvent = (ev: any) => {
    settingForm.value.event_id = ev.id;
    settingForm.value.jenis_ujian = ev.nama_ujian;
    settingForm.value.tahun_pelajaran = ev.tahun_pelajaran;
    settingForm.value.semester = ev.semester;
  };

  const onSubjectSelectChange = () => {
    if (pengirimanForm.value.mata_pelajaran === "__custom__") {
      isCustomSubjectInput.value = true;
      pengirimanForm.value.mata_pelajaran = "";
      return;
    }
    isCustomSubjectInput.value = false;
    const normTingkat = normalizeTingkat(pengirimanForm.value.tingkat);
    const matched = progressList.value.find(
      (s) =>
        s.nama_mapel === pengirimanForm.value.mata_pelajaran &&
        (!normTingkat || normalizeTingkat(s.tingkat) === normTingkat)
    );
    if (matched && matched.tingkat) {
      pengirimanForm.value.tingkat = formatTingkatLabel(matched.tingkat);
    }
  };

  const loadSetting = async () => {
    try {
      const res = await fetchFromApi(TABLE_SETTING, true);
      let row: any = null;
      if (Array.isArray(res) && res.length > 0) {
        row = res[0];
      } else if (res && typeof res === "object") {
        row = res;
      }

      if (row) {
        settingData.value = {
          ...row,
          is_active: Number(row.is_active) === 1,
        };
        settingForm.value = {
          ...row,
          is_active: Number(row.is_active) === 1,
        };
      }
    } catch (err: any) {
      console.warn("Gagal memuat setting soal_kisi:", err);
    }
  };

  const saveSetting = async () => {
    isSavingSetting.value = true;
    try {
      const payload = {
        event_id: settingForm.value.event_id ? Number(settingForm.value.event_id) : null,
        is_active: settingForm.value.is_active ? 1 : 0,
        jenis_ujian: settingForm.value.jenis_ujian,
        tahun_pelajaran: settingForm.value.tahun_pelajaran,
        semester: settingForm.value.semester,
        deadline: settingForm.value.deadline || "",
      };

      if (settingData.value.id) {
        await putToApi(TABLE_SETTING, settingData.value.id, payload);
      } else {
        await postToApi(TABLE_SETTING, payload);
      }

      settingData.value = { ...settingForm.value };
      Notify?.success?.("Pengaturan pengiriman berhasil disimpan");
    } catch (err: any) {
      console.error("Gagal simpan setting:", err);
      Notify?.failure?.(err.message || "Gagal menyimpan pengaturan");
    } finally {
      isSavingSetting.value = false;
    }
  };

  const loadKiriman = async () => {
    try {
      const queryParams: Record<string, any> = {};
      if (isAdmin.value || isKepalaMadrasah.value) {
        queryParams.all = "true";
      }

      const res = await fetchFromApi(TABLE_PENGIRIMAN, true, null, queryParams);
      listKiriman.value = Array.isArray(res) ? res : [];
    } catch (err: any) {
      console.error("Gagal memuat daftar kiriman soal & kisi:", err);
    }
  };

  const loadKepalaMadrasah = async () => {
    try {
      const res = await fetchFromApi("data_gtk", true, null, { fields: "light" });
      if (Array.isArray(res)) {
        const found = res.find(
          (g: any) =>
            g.tugas_tambahan?.toLowerCase?.().includes("kepala madrasah") ||
            g.jabatan?.toLowerCase?.().includes("kepala madrasah")
        );
        kepalaMadrasah.value = found || res[0] || null;
      }
    } catch (err) {
      console.warn("Gagal memuat data kepala madrasah:", err);
    }
  };

  const loadMasterJadwalData = async () => {
    try {
      const [eventsRes, detailsRes, alokasiRes, gtkRes, kelasRes, kurikulumRes] = await Promise.all([
        fetchFromApi("jadwal_ujian_event", true).catch(() => []),
        fetchFromApi("jadwal_ujian_detail", true).catch(() => []),
        fetchFromApi("alokasi_jam", true).catch(() => []),
        fetchFromApi("data_gtk", true, null, { fields: "light" }).catch(() => []),
        fetchFromApi("data_kelas", true).catch(() => []),
        fetchFromApi("kurikulum", true).catch(() => []),
      ]);

      examEvents.value = Array.isArray(eventsRes) ? eventsRes : [];
      examDetails.value = Array.isArray(detailsRes) ? detailsRes : [];
      alokasiJamList.value = Array.isArray(alokasiRes) ? alokasiRes : [];
      gtkList.value = Array.isArray(gtkRes) ? gtkRes : [];
      kelasList.value = Array.isArray(kelasRes) ? kelasRes : [];
      kurikulumList.value = Array.isArray(kurikulumRes) ? kurikulumRes : [];

      if (examEvents.value.length > 0 && !settingForm.value.event_id) {
        const activeEv = examEvents.value.find((e) => e.status === "aktif") || examEvents.value[0];
        selectExamEvent(activeEv);
      }
    } catch (err) {
      console.error("Gagal memuat master jadwal ujian:", err);
    }
  };

  const loadAllData = async () => {
    isLoading.value = true;
    userRole.value = getUserRole() || "";
    currentGtkId.value = getGtkId();
    userSession.value = getUserData();

    if (!pengirimanForm.value.nama_guru && userSession.value?.displayName) {
      pengirimanForm.value.nama_guru = userSession.value.displayName;
    }

    await Promise.all([
      loadSetting(),
      loadKiriman(),
      loadKepalaMadrasah(),
      loadMasterJadwalData(),
    ]);

    isLoading.value = false;
  };

  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

  const handleUploadFileSoal = async (file: File) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      Notify?.warning?.("Ukuran file naskah soal melebihi batas maksimal 2MB");
      return;
    }
    isUploadingSoal.value = true;
    try {
      const res = await uploadPersuratanFile(file, "soal");
      pengirimanForm.value.file_soal_url = res.file_url;
      pengirimanForm.value.file_soal_name = res.file_name;
      Notify?.success?.("File naskah soal berhasil diunggah");
    } catch (err: any) {
      console.error("Gagal upload soal:", err);
      Notify?.failure?.(err.message || "Gagal mengunggah file naskah soal");
    } finally {
      isUploadingSoal.value = false;
    }
  };

  const handleUploadFileKisi = async (file: File) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      Notify?.warning?.("Ukuran file kisi-kisi melebihi batas maksimal 2MB");
      return;
    }
    isUploadingKisi.value = true;
    try {
      const res = await uploadPersuratanFile(file, "kisi");
      pengirimanForm.value.file_kisi_url = res.file_url;
      pengirimanForm.value.file_kisi_name = res.file_name;
      Notify?.success?.("File kisi-kisi berhasil diunggah");
    } catch (err: any) {
      console.error("Gagal upload kisi:", err);
      Notify?.failure?.(err.message || "Gagal mengunggah file kisi-kisi");
    } finally {
      isUploadingKisi.value = false;
    }
  };

  const removeFileSoal = () => {
    pengirimanForm.value.file_soal_url = "";
    pengirimanForm.value.file_soal_name = "";
  };

  const removeFileKisi = () => {
    pengirimanForm.value.file_kisi_url = "";
    pengirimanForm.value.file_kisi_name = "";
  };

  const resetPengirimanForm = () => {
    editingId.value = null;
    isCustomSubjectInput.value = false;
    customSubjectName.value = "";
    pengirimanForm.value = {
      event_id: activeExamEvent.value?.id || null,
      nama_guru: userSession.value?.displayName || "",
      mata_pelajaran: "",
      tingkat: "",
      file_soal_url: "",
      file_soal_name: "",
      file_kisi_url: "",
      file_kisi_name: "",
      catatan_admin: "",
    };
  };

  const submitPengiriman = async () => {
    if (!canSendManuscript.value) {
      Notify?.warning?.("Role Anda tidak memiliki izin untuk mengirim naskah");
      return;
    }

    if (!settingData.value.is_active && !isAdmin.value) {
      Notify?.warning?.("Pengiriman naskah sedang ditutup oleh administrator");
      return;
    }

    const mapel = isCustomSubjectInput.value ? customSubjectName.value : pengirimanForm.value.mata_pelajaran;

    if (!mapel) {
      Notify?.warning?.("Mata pelajaran wajib dipilih atau diisi");
      return;
    }

    if (!pengirimanForm.value.tingkat) {
      Notify?.warning?.("Tingkat kelas wajib dipilih");
      return;
    }

    if (!pengirimanForm.value.file_soal_url) {
      Notify?.warning?.("File naskah soal wajib diunggah");
      return;
    }

    if (!pengirimanForm.value.file_kisi_url) {
      Notify?.warning?.("File kisi-kisi wajib diunggah");
      return;
    }

    isSubmittingPengiriman.value = true;
    try {
      const payload = {
        event_id: activeExamEvent.value?.id || settingData.value.event_id || null,
        gtk_id: currentGtkId.value ? Number(currentGtkId.value) : null,
        nama_guru: pengirimanForm.value.nama_guru,
        jenis_ujian: activeExamEvent.value?.nama_ujian || settingData.value.jenis_ujian,
        tahun_pelajaran: activeExamEvent.value?.tahun_pelajaran || settingData.value.tahun_pelajaran,
        semester: activeExamEvent.value?.semester || settingData.value.semester,
        mata_pelajaran: mapel,
        tingkat: pengirimanForm.value.tingkat,
        file_soal_url: pengirimanForm.value.file_soal_url,
        file_soal_name: pengirimanForm.value.file_soal_name,
        file_kisi_url: pengirimanForm.value.file_kisi_url,
        file_kisi_name: pengirimanForm.value.file_kisi_name,
        status: "terkirim",
      };

      if (editingId.value) {
        await putToApi(TABLE_PENGIRIMAN, editingId.value, payload);
        Notify?.success?.("Naskah soal & kisi-kisi berhasil diperbarui");
      } else {
        await postToApi(TABLE_PENGIRIMAN, payload);
        Notify?.success?.("Naskah soal & kisi-kisi berhasil dikirimkan");
      }

      resetPengirimanForm();
      showModalPengiriman.value = false;
      await loadKiriman();
    } catch (err: any) {
      console.error("Gagal kirim naskah:", err);
      Notify?.failure?.(err.message || "Gagal menyimpan pengiriman naskah");
    } finally {
      isSubmittingPengiriman.value = false;
    }
  };

  const editItem = (item: any) => {
    if (!canSendManuscript.value) return;
    if (!canEditItem(item)) {
      Notify?.warning?.("Admin tidak memiliki hak akses untuk mengedit naskah unggahan guru");
      return;
    }
    editingId.value = item.id;

    const normTingkat = normalizeTingkat(item.tingkat);
    const matched = activeExamSubjects.value.find(
      (s) =>
        s.nama_mapel.trim().toLowerCase() === item.mata_pelajaran.trim().toLowerCase() &&
        normalizeTingkat(s.tingkat) === normTingkat
    );
    if (matched) {
      isCustomSubjectInput.value = false;
      customSubjectName.value = "";
    } else {
      isCustomSubjectInput.value = true;
      customSubjectName.value = item.mata_pelajaran;
    }

    pengirimanForm.value = {
      event_id: item.event_id || activeExamEvent.value?.id || null,
      nama_guru: item.nama_guru,
      mata_pelajaran: item.mata_pelajaran,
      tingkat: formatTingkatLabel(item.tingkat),
      file_soal_url: item.file_soal_url || "",
      file_soal_name: item.file_soal_name || "",
      file_kisi_url: item.file_kisi_url || "",
      file_kisi_name: item.file_kisi_name || "",
      catatan_admin: item.catatan_admin || "",
    };

    showModalPengiriman.value = true;
  };

  const deleteItem = async (item: any) => {
    Confirm?.show?.(
      "Konfirmasi Hapus",
      `Apakah Anda yakin ingin menghapus kiriman naskah soal "${item.mata_pelajaran}" oleh ${item.nama_guru}?`,
      "Ya, Hapus",
      "Batal",
      async () => {
        try {
          await deleteFromApi(TABLE_PENGIRIMAN, item.id);
          Notify?.success?.("Kiriman berhasil dihapus");
          await loadKiriman();
        } catch (err: any) {
          console.error("Gagal hapus kiriman:", err);
          Notify?.failure?.(err.message || "Gagal menghapus kiriman");
        }
      }
    );
  };

  const openReviewModal = (item: any) => {
    reviewingItem.value = item;
    reviewForm.value = {
      status: item.status || "terkirim",
      catatan_admin: item.catatan_admin || "",
    };
    showReviewModal.value = true;
  };

  const saveReview = async () => {
    if (!reviewingItem.value) return;

    if (reviewForm.value.status === "perlu_revisi" && !reviewForm.value.catatan_admin?.trim()) {
      Notify?.warning?.("Catatan koreksi wajib diisi jika status dipilih Revisi");
      return;
    }

    isSavingReview.value = true;
    try {
      const payload: { status: string; catatan_admin: string | null } = {
        status: reviewForm.value.status,
        catatan_admin: reviewForm.value.status === "perlu_revisi"
          ? reviewForm.value.catatan_admin?.trim() || null
          : null,
      };

      await putToApi(TABLE_PENGIRIMAN, reviewingItem.value.id, payload);
      Notify?.success?.("Status verifikasi berhasil disimpan");
      showReviewModal.value = false;
      await loadKiriman();
    } catch (err: any) {
      console.error("Gagal simpan review:", err);
      Notify?.failure?.(err.message || "Gagal menyimpan review");
    } finally {
      isSavingReview.value = false;
    }
  };

  const canEditItem = (item: any) => {
    if (!item) return false;
    if (isKepalaMadrasah.value) return false;
    // Admin tidak bisa aksi edit unggahan guru (hanya verifikasi naskah / hapus)
    if (isAdmin.value) return false;
    if (currentGtkId.value && item.gtk_id) {
      return String(item.gtk_id) === String(currentGtkId.value);
    }
    if (userSession.value?.displayName && item.nama_guru) {
      return item.nama_guru.trim().toLowerCase() === userSession.value.displayName.trim().toLowerCase();
    }
    return false;
  };

  const handleDownloadJpg = async () => {
    const printableEl = document.getElementById("print-area");
    if (!printableEl) {
      Notify?.failure?.("Area cetak rekap tidak ditemukan");
      return;
    }

    isDownloadingJpg.value = true;
    const examName = (activeExamEvent.value?.nama_ujian || settingData.value?.jenis_ujian || "Ujian").replace(/[^a-zA-Z0-9]/g, "_");
    const tapel = (activeExamEvent.value?.tahun_pelajaran || settingData.value?.tahun_pelajaran || "").replace(/[^a-zA-Z0-9]/g, "-");
    const filename = `Rekap_Soal_Kisi_${examName}_${tapel}.jpg`;

    const tempContainer = document.createElement("div");
    tempContainer.style.cssText =
      "position:fixed;left:0;top:0;z-index:-9999;opacity:1;width:1100px;overflow:hidden;pointer-events:none;";
    const clonedEl = printableEl.cloneNode(true) as HTMLElement;
    clonedEl.classList.remove("hidden");
    clonedEl.classList.remove("print:block");
    clonedEl.style.cssText =
      "position:static;left:auto;top:auto;width:1100px;background:#ffffff;padding:24px;display:block;";
    tempContainer.appendChild(clonedEl);
    document.body.appendChild(tempContainer);

    try {
      const { toJpeg } = await import("html-to-image");

      const imgPromises = Array.from(clonedEl.querySelectorAll("img")).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      });

      await Promise.all([
        Promise.all(imgPromises),
        new Promise((r) => setTimeout(r, 150)),
      ]);

      const dataUrl = await toJpeg(clonedEl, {
        quality: 0.95,
        backgroundColor: "#ffffff",
        pixelRatio: 2,
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: "",
      });

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      Notify?.success?.("Rekap JPG berhasil didownload");
    } catch (err: any) {
      console.error("Gagal download JPG:", err);
      Notify?.failure?.("Gagal mengambil gambar rekapitulasi");
    } finally {
      if (tempContainer.parentNode) {
        document.body.removeChild(tempContainer);
      }
      isDownloadingJpg.value = false;
    }
  };

  const handleBackupZip = async () => {
    // Kumpulkan seluruh berkas terunggah yang akan dibackup
    // Utamakan client-side zipping dengan JSZip untuk menghemat kuota Fast Origin Transfer Vercel
    const sourceList = isGuru.value ? myAssignedProgressList.value : progressList.value;

    const downloadQueue: Array<{
      type: "soal" | "kisi";
      url: string;
      filename: string;
      tingkatFolder: string;
    }> = [];

    sourceList.forEach((item: any) => {
      if (!item.is_submitted || !item.kiriman) return;
      const folder = formatTingkatLabel(item.tingkat) || "Umum";

      if (item.kiriman.file_soal_url) {
        downloadQueue.push({
          type: "soal",
          url: item.kiriman.file_soal_url,
          filename: getFormattedFileName("soal", item.kiriman || item),
          tingkatFolder: folder,
        });
      }

      if (item.kiriman.file_kisi_url) {
        downloadQueue.push({
          type: "kisi",
          url: item.kiriman.file_kisi_url,
          filename: getFormattedFileName("kisi", item.kiriman || item),
          tingkatFolder: folder,
        });
      }
    });

    if (downloadQueue.length === 0) {
      Notify?.warning?.("Belum ada berkas naskah soal atau kisi-kisi yang dapat dibackup");
      return;
    }

    isBackingUpZip.value = true;
    zipProgressPercent.value = 0;
    Notify?.info?.(`Mempersiapkan backup ${downloadQueue.length} berkas ke ZIP...`);

    try {
      const { default: JSZip } = await import("jszip");
      const { saveAs } = await import("file-saver");
      const zip = new JSZip();

      const token = typeof window !== "undefined" ? localStorage.getItem("user-token") : null;
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let completed = 0;
      const total = downloadQueue.length;

      // Batch unduh dengan concurrency 3 untuk kestabilan browser
      const BATCH_SIZE = 3;
      for (let i = 0; i < total; i += BATCH_SIZE) {
        const batch = downloadQueue.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (fileItem) => {
            try {
              const fullUrl = getFileDownloadUrl(fileItem.url, fileItem.filename);
              const res = await fetch(fullUrl, { headers });
              if (res.ok) {
                const blob = await res.blob();
                // Simpan berkas terkelompok rapi dalam folder per tingkat di dalam ZIP
                zip.folder(fileItem.tingkatFolder)?.file(fileItem.filename, blob);
              }
            } catch (fetchErr) {
              console.warn(`Gagal mengunduh berkas ${fileItem.filename}:`, fetchErr);
            } finally {
              completed++;
              zipProgressPercent.value = Math.min(92, Math.round((completed / total) * 90));
            }
          })
        );
      }

      zipProgressPercent.value = 95;

      const examName = (activeExamEvent.value?.nama_ujian || settingData.value?.jenis_ujian || "Ujian").replace(/[^a-zA-Z0-9]/g, "_");
      const tapel = (activeExamEvent.value?.tahun_pelajaran || settingData.value?.tahun_pelajaran || "").replace(/[^a-zA-Z0-9]/g, "-");
      const zipFilename = `Backup_Naskah_${examName}_${tapel}.zip`;

      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: {
          level: 6,
        },
      });

      zipProgressPercent.value = 100;
      saveAs(zipBlob, zipFilename);
      Notify?.success?.(`Berhasil membackup ${completed} berkas ke "${zipFilename}"`);
    } catch (err: any) {
      console.error("Gagal membuat backup ZIP:", err);
      Notify?.failure?.(err.message || "Gagal membuat arsip backup ZIP");
    } finally {
      isBackingUpZip.value = false;
      zipProgressPercent.value = 0;
    }
  };

  const activeExamEventParams = computed(() => {
    const eventId = activeExamEvent.value?.id
      ? Number(activeExamEvent.value.id)
      : (settingData.value?.event_id ? Number(settingData.value.event_id) : null);
    const jenisUjian = String(activeExamEvent.value?.nama_ujian || settingData.value?.jenis_ujian || "").trim();
    const tahunPelajaran = String(activeExamEvent.value?.tahun_pelajaran || settingData.value?.tahun_pelajaran || "").trim();
    const semester = String(activeExamEvent.value?.semester || settingData.value?.semester || "").trim();
    return { eventId, jenisUjian, tahunPelajaran, semester };
  });

  const activeEventKirimanList = computed(() => {
    const { eventId, jenisUjian, tahunPelajaran } = activeExamEventParams.value;
    if (!eventId && (!jenisUjian || !tahunPelajaran)) return [];

    return listKiriman.value.filter((k: any) => {
      if (k.event_id && eventId) {
        return Number(k.event_id) === eventId;
      }
      return (
        String(k.jenis_ujian || "").trim() === jenisUjian &&
        String(k.tahun_pelajaran || "").trim() === tahunPelajaran
      );
    });
  });

  const activeEventArchiveFileCount = computed(() => {
    let count = 0;
    activeEventKirimanList.value.forEach((k: any) => {
      if (k.file_soal_url) count++;
      if (k.file_kisi_url) count++;
    });
    return count;
  });

  const handleDeleteAllArchiveFiles = () => {
    if (!isAdmin.value) {
      Notify?.warning?.("Hanya Administrator yang dapat menghapus semua berkas arsip");
      return;
    }

    const { eventId, jenisUjian, tahunPelajaran, semester } = activeExamEventParams.value;
    if (!eventId && (!jenisUjian || !tahunPelajaran)) {
      Notify?.warning?.("Event ujian aktif belum dipilih");
      return;
    }

    const targetKiriman = activeEventKirimanList.value;
    const fileCount = activeEventArchiveFileCount.value;

    if (targetKiriman.length === 0 && fileCount === 0) {
      Notify?.warning?.("Belum ada berkas arsip soal atau kisi-kisi pada event ujian ini untuk dihapus");
      return;
    }

    const eventLabel = `${jenisUjian || "Ujian Ini"}${tahunPelajaran ? ` (TP. ${tahunPelajaran}${semester ? ` - ${semester}` : ""})` : ""}`;

    Confirm?.danger?.(
      "Hapus Semua Berkas Arsip?",
      `Anda akan menghapus ${fileCount} berkas (${targetKiriman.length} kiriman) soal & kisi-kisi pada event "${eventLabel}" dari penyimpanan R2 untuk menghemat ruang. Pastikan Anda sudah menjalankan Backup ZIP terlebih dahulu karena berkas dan data kiriman pada event ini akan dihapus permanen.`,
      "Ya, Hapus Semua",
      "Batal",
      async () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("user-token") : null;
        if (!token) {
          Notify?.failure?.("Sesi login tidak ditemukan, silakan login kembali");
          return;
        }

        isDeletingArchive.value = true;
        try {
          const res = await fetch("/api/persuratan/soal-kisi-archive", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              event_id: eventId,
              jenis_ujian: jenisUjian,
              tahun_pelajaran: tahunPelajaran,
            }),
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.statusMessage || errData.error || "Gagal menghapus berkas arsip");
          }

          const result = await res.json();
          clearTableSessionCache(TABLE_PENGIRIMAN);
          await loadKiriman();

          Notify?.success?.(
            result?.message || `Berhasil menghapus ${fileCount} berkas arsip soal & kisi-kisi dari R2`
          );
        } catch (err: any) {
          console.error("Gagal menghapus semua berkas arsip:", err);
          Notify?.failure?.(err.message || "Gagal menghapus semua berkas arsip soal & kisi-kisi");
        } finally {
          isDeletingArchive.value = false;
        }
      }
    );
  };

  return {
    // Auth & Roles
    userRole,
    isAdmin,
    isGuru,
    isKepalaMadrasah,
    canSendManuscript,

    // Tabs & Modals
    activeTab,
    showModalPengiriman,
    showReviewModal,

    // Setting Data
    settingData,
    settingForm,
    isSavingSetting,
    saveSetting,

    // Master Data
    examEvents,
    activeExamEvent,
    activeExamSubjects,
    uniqueTingkatInExam,
    tingkatOptions: TINGKAT_OPTIONS,
    selectExamEvent,

    // Form Pengiriman
    pengirimanForm,
    isCustomSubjectInput,
    customSubjectName,
    editingId,
    isUploadingSoal,
    isUploadingKisi,
    isSubmittingPengiriman,
    openPengirimanModal,
    onSubjectSelectChange,
    handleUploadFileSoal,
    handleUploadFileKisi,
    removeFileSoal,
    removeFileKisi,
    resetPengirimanForm,
    submitPengiriman,

    // Review Modal
    reviewingItem,
    reviewForm,
    isSavingReview,
    openReviewModal,
    saveReview,

    // List & Filtering (Progres Tab)
    progressList,
    filteredProgressList,
    paginatedProgressList,
    progressSearchQuery,
    progressStatusFilter,
    progressTingkatFilter,
    progressCurrentPage,
    progressPercentage,
    progressSubmittedCount,
    myAssignedProgressList,
    myAssignedSubmittedCount,

    // List & Filtering (Berkas Tab)
    listKiriman,
    currentViewList,
    filteredKiriman,
    paginatedKiriman,
    searchQuery,
    selectedTingkatFilter,
    currentPage,
    perPage,

    // Kepala Madrasah & Print
    kepalaMadrasahName,
    kepalaMadrasahNIP,
    currentFormattedDate,

    // General States & Methods
    isLoading,
    isDownloadingJpg,
    isBackingUpZip,
    isDeletingArchive,
    zipProgressPercent,
    activeEventArchiveFileCount,
    loadAllData,
    editItem,
    deleteItem,
    canEditItem,
    handleDownloadJpg,
    handleBackupZip,
    handleDeleteAllArchiveFiles,

    // Helper Formatters & Utilities
    isExcelFile,
    getFormattedFileName,
    normalizeTingkat,
    formatTingkatLabel,
    formatStatusLabel,
    getStatusBadgeClass,
    formatDate,
    getFileDownloadUrl,
    downloadingFileMap,
    isFileDownloading,
    downloadSoalKisiFile,
  };
}
