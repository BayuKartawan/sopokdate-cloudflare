import { ref, computed } from "vue";
import { useAuth } from "~/composables/auth/useAuth";
import { fetchFromApi, postToApi, putToApi, deleteFromApi, uploadPersuratanFile } from "~/utils/api";
import { exportStyledExcel } from "~/utils/excelExport";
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
  keterangan: "",
});

const settingForm = ref<any>({
  event_id: 2,
  is_active: true,
  jenis_ujian: "ASAS GANJIL",
  tahun_pelajaran: "2026/2027",
  semester: "Ganjil",
  deadline: "",
  keterangan: "",
});

// --- Master Data Dari Jadwal Ujian ---
const examEvents = ref<any[]>([]);
const examDetails = ref<any[]>([]);
const alokasiJamList = ref<any[]>([]);
const gtkList = ref<any[]>([]);
const kelasList = ref<any[]>([]);
const kurikulumList = ref<any[]>([]);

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
  catatan_guru: "",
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
const isExporting = ref<boolean>(false);
const searchQuery = ref<string>("");
const selectedTingkatFilter = ref<string>("");
const currentPage = ref<number>(1);
const perPage = 15;

// Filter & Pagination untuk Progres Mapel
const progressSearchQuery = ref<string>("");
const progressStatusFilter = ref<string>("");
const progressTingkatFilter = ref<string>("");
const progressCurrentPage = ref<number>(1);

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
  return str;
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

  // Event Ujian Aktif: Strictly mengikuti apa yang diset Admin (1 agenda aktif)
  const activeExamEvent = computed(() => {
    if (settingData.value?.event_id) {
      const found = examEvents.value.find((e) => Number(e.id) === Number(settingData.value.event_id));
      if (found) return found;
    }
    return examEvents.value[0] || null;
  });

  // Peta Guru Pengampu dari alokasi_jam & data_gtk
  const mapelGuruMap = computed(() => {
    const map: Record<number, Set<string>> = {};
    const gtkNameMap: Record<number, string> = {};

    gtkList.value.forEach((g: any) => {
      if (g.id) gtkNameMap[g.id] = g.nama_lengkap;
    });

    alokasiJamList.value.forEach((a: any) => {
      if (a.mapel_id && a.guru_id) {
        if (!map[a.mapel_id]) map[a.mapel_id] = new Set();
        const name = gtkNameMap[a.guru_id];
        if (name) map[a.mapel_id].add(name);
      }
    });

    return { map, gtkNameMap };
  });

  const mapelGuruIdMap = computed(() => {
    const map: Record<number, Set<number>> = {};
    alokasiJamList.value.forEach((a: any) => {
      if (a.mapel_id && a.guru_id) {
        if (!map[a.mapel_id]) map[a.mapel_id] = new Set();
        map[a.mapel_id].add(Number(a.guru_id));
      }
    });
    return map;
  });

  // Daftar Mapel Ujian Unik dari jadwal_ujian_detail untuk Active Exam Event
  const progressList = computed(() => {
    if (!activeExamEvent.value) return [];
    const eventId = Number(activeExamEvent.value.id);

    const details = examDetails.value.filter((d: any) => Number(d.event_id) === eventId);
    const { map: teacherMap } = mapelGuruMap.value;
    const teacherIdMap = mapelGuruIdMap.value;

    const subjectMap = new Map<string, any>();

    details.forEach((d: any) => {
      const normTingkat = normalizeTingkat(d.tingkat);
      const key = `${d.nama_mapel.trim().toLowerCase()}__${normTingkat}`;

      if (!subjectMap.has(key)) {
        let teacherName = "";
        if (d.mapel_id && teacherMap[d.mapel_id]) {
          teacherName = Array.from(teacherMap[d.mapel_id]).join(", ");
        }

        let isMySubject = false;
        if (currentGtkId.value && d.mapel_id && teacherIdMap[d.mapel_id]) {
          isMySubject = teacherIdMap[d.mapel_id].has(Number(currentGtkId.value));
        }
        if (!isMySubject && userSession.value?.displayName && teacherName.includes(userSession.value.displayName)) {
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
        [item.nama_guru, item.mata_pelajaran, item.tingkat, item.catatan_guru, item.status]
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
    const matched = progressList.value.find(
      (s) => s.nama_mapel === pengirimanForm.value.mata_pelajaran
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
        keterangan: settingForm.value.keterangan || "",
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

  const handleUploadFileSoal = async (file: File) => {
    if (!file) return;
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
      catatan_guru: "",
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
        catatan_guru: pengirimanForm.value.catatan_guru || "",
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
    editingId.value = item.id;

    const matched = activeExamSubjects.value.some((s) => s.nama_mapel === item.mata_pelajaran);
    if (matched) {
      isCustomSubjectInput.value = false;
      customSubjectName.value = "";
    } else {
      isCustomSubjectInput.value = true;
      customSubjectName.value = item.mata_pelajaran;
    }

    pengirimanForm.value = {
      event_id: item.event_id,
      nama_guru: item.nama_guru,
      mata_pelajaran: matched ? item.mata_pelajaran : "__custom__",
      tingkat: item.tingkat,
      file_soal_url: item.file_soal_url || "",
      file_soal_name: item.file_soal_name || "",
      file_kisi_url: item.file_kisi_url || "",
      file_kisi_name: item.file_kisi_name || "",
      catatan_guru: item.catatan_guru || "",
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
    isSavingReview.value = true;
    try {
      await putToApi(TABLE_PENGIRIMAN, reviewingItem.value.id, {
        status: reviewForm.value.status,
        catatan_admin: reviewForm.value.catatan_admin,
      });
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
    if (isKepalaMadrasah.value) return false;
    if (isAdmin.value) return true;
    if (currentGtkId.value && item.gtk_id) {
      return String(item.gtk_id) === String(currentGtkId.value);
    }
    return item.nama_guru === userSession.value?.displayName;
  };

  const handleExportExcel = async () => {
    isExporting.value = true;
    try {
      if (activeTab.value === "progres") {
        const rows = filteredProgressList.value.map((item, idx) => ({
          "No": idx + 1,
          "Tingkat": formatTingkatLabel(item.tingkat),
          "Mata Pelajaran": item.nama_mapel,
          "Guru Pengampu": item.guru_pengampu || "Belum Ditentukan",
          "Naskah Soal": item.kiriman?.file_soal_url ? "Sudah Ada" : "Belum",
          "Kisi-Kisi": item.kiriman?.file_kisi_url ? "Sudah Ada" : "Belum",
          "Status": item.is_submitted ? formatStatusLabel(item.kiriman?.status) : "Belum Kirim",
          "Tgl Kirim": item.kiriman ? formatDate(item.kiriman.created_at) : "-",
        }));

        await exportStyledExcel({
          data: rows,
          filename: `Rekap_Progres_Soal_Kisi_${(activeExamEvent.value?.nama_ujian || 'Ujian').replace(/\s+/g, '_')}.xlsx`,
          sheetName: "Progres Soal & Kisi",
        });
      } else {
        const rows = filteredKiriman.value.map((item, idx) => ({
          "No": idx + 1,
          "Nama Guru": item.nama_guru,
          "Mata Pelajaran": item.mata_pelajaran,
          "Tingkat": item.tingkat,
          "Jenis Ujian": item.jenis_ujian,
          "Tahun Pelajaran": item.tahun_pelajaran,
          "Semester": item.semester,
          "Naskah Soal": item.file_soal_name || (item.file_soal_url ? "Tersedia" : "Tidak Ada"),
          "Kisi-Kisi": item.file_kisi_name || (item.file_kisi_url ? "Tersedia" : "Tidak Ada"),
          "Status": formatStatusLabel(item.status),
          "Tanggal Kirim": formatDate(item.created_at),
          "Catatan Guru": item.catatan_guru || "-",
          "Catatan Admin": item.catatan_admin || "-",
        }));

        await exportStyledExcel({
          data: rows,
          filename: `Rekap_Kiriman_Soal_Kisi_${(activeExamEvent.value?.nama_ujian || 'Ujian').replace(/\s+/g, '_')}.xlsx`,
          sheetName: "Kiriman Soal & Kisi",
        });
      }

      Notify?.success?.("Data berhasil diekspor ke Excel");
    } catch (err: any) {
      console.error("Gagal export excel:", err);
      Notify?.failure?.("Gagal mengekspor data ke Excel");
    } finally {
      isExporting.value = false;
    }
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
    isExporting,
    loadAllData,
    editItem,
    deleteItem,
    canEditItem,
    handleExportExcel,

    // Helper Formatters
    formatTingkatLabel,
    formatStatusLabel,
    getStatusBadgeClass,
    formatDate,
  };
}
