import { ref, computed } from "vue";
import { useNotiflix } from "~/composables/ui/useFeedback";
import type {
  EdmInstrumen,
  EdmKategori,
} from "~/utils/edm-instrumen";
import {
  EDM_KATEGORI,
  EDM_BAGIAN_META,
  getAllInstrumen,
  getInstrumenByKategori,
  getInstrumenByKodeSoal,
  getKategoriByKode,
} from "~/utils/edm-instrumen";

export interface TahunAnggaran {
  id: number;
  tahun: number;
  is_active: number;
  juknis_r2_key?: string | null;
  juknis_file_name?: string | null;
  juknis_file_size?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface AnggotaBagian {
  id: number;
  bagian_id: number;
  kelompok_id?: number;
  gtk_id: number;
  nama_lengkap: string;
  mata_pelajaran?: string;
  tugas?: string;
}
export type AnggotaKelompok = AnggotaBagian;

export interface BagianGuru {
  id: number;
  tahun_anggaran_id: number;
  nama_bagian: string; // 'A', 'B', 'C', 'D', 'E'
  nama_kelompok?: string;
  anggota: AnggotaBagian[];
}
export type KelompokGuru = BagianGuru;

export type { EdmInstrumen, EdmKategori, EdmPilihan, EdmBuktiItem } from "~/utils/edm-instrumen";

export const EDM_BAGIAN_LIST = EDM_BAGIAN_META;

export interface JawabanEdm {
  id?: number;
  kode_soal: string;
  gtk_id?: number;
  bagian_id?: number;
  kelompok_id?: number;
  skor?: number | null;
  upload_text?: string | null;
}

export interface BuktiFile {
  id: number;
  jawaban_id?: number;
  kode_soal: string;
  bagian_id: number;
  bukti_no?: number | null;
  r2_key: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  uploaded_by?: number;
  uploader_nama?: string;
  created_at?: string;
}

export interface TemplateOverride {
  id: number;
  tahun_anggaran_id: number;
  kode_soal: string;
  bukti_no: number;
  template_url: string | null;
  contoh_url: string | null;
  updated_at?: string;
}

// ── Global Shared State ──
const _listTahun = ref<TahunAnggaran[]>([]);
const _selectedTahunId = ref<number | null>(null);
let _tahunFetched = false;

if (typeof window !== "undefined") {
  const stored = localStorage.getItem("edm-selected-tahun-id");
  if (stored) _selectedTahunId.value = parseInt(stored);
}

export const getKategoriMutuEdm = (skpm: number, hasAnswers: boolean = true): string => {
  if (!hasAnswers || skpm <= 0) return "Belum Dinilai";
  if (skpm <= 40) return "Kurang";
  if (skpm <= 60) return "Cukup";
  if (skpm <= 80) return "Baik";
  return "Sangat Baik";
};

/**
 * Hitung ulang rekap EDM sesuai Juknis EDM 2022 (Bobot, STM, SPT, SKPM Aspek, dan SKPM Madrasah).
 * Menjamin akurasi perhitungan di frontend walaupun API mengembalikan format lama.
 */
export const normalizeEdmRekapByJuknis = (rawData: any) => {
  if (!rawData) return null;

  const round1 = (val: number) => Math.round(val * 10) / 10;
  const perIndikatorRaw: any[] = Array.isArray(rawData.per_indikator) ? rawData.per_indikator : [];
  const rawBagianList: any[] = Array.isArray(rawData.bagian)
    ? rawData.bagian
    : Array.isArray(rawData.kelompok)
      ? rawData.kelompok
      : [];

  // Map jawaban per kode_soal dari per_indikator
  const jawabanByKode = new Map<string, number | null>();
  for (const ind of perIndikatorRaw) {
    if (ind?.kode_soal) {
      const s = ind.rata_rata_skor !== null && ind.rata_rata_skor !== undefined ? Number(ind.rata_rata_skor) : null;
      jawabanByKode.set(ind.kode_soal, s);
    }
  }

  // Hitung per aspek (A–E) berdasarkan EDM_KATEGORI sebagai single source of truth
  const bagianSummary = EDM_KATEGORI.map((kat) => {
    const existing = rawBagianList.find(
      (b: any) => (b.nama_bagian || b.nama_kelompok) === kat.kode,
    ) || {};

    let jumlahJawaban = 0;
    let totalBobot = 0;
    let spt = 0;

    for (const inst of kat.instrumen) {
      const bobot = Number(inst.bobot || 0);
      totalBobot += bobot;
      const skor = jawabanByKode.get(inst.kode_soal);
      if (skor !== null && skor !== undefined && !Number.isNaN(skor)) {
        jumlahJawaban++;
        spt += skor * bobot;
      }
    }

    const stm = 4 * totalBobot;
    const skpm = stm > 0 ? round1((spt / stm) * 100) : 0;

    return {
      ...existing,
      nama_bagian: kat.kode,
      nama_kelompok: kat.kode,
      jumlah_indikator: kat.instrumen.length,
      jumlah_jawaban: jumlahJawaban,
      total_bobot: totalBobot,
      stm,
      spt,
      skpm,
      kategori_mutu: getKategoriMutuEdm(skpm, jumlahJawaban > 0),
      total_poin_didapat: spt,
      total_poin_maksimal: stm,
      persentase_skor: skpm,
    };
  });

  const totalSpt = bagianSummary.reduce((sum, b) => sum + b.spt, 0);
  const totalStm = bagianSummary.reduce((sum, b) => sum + b.stm, 0);
  const totalJawaban = bagianSummary.reduce((sum, b) => sum + b.jumlah_jawaban, 0);
  const totalSkpmAspek = bagianSummary.reduce((sum, b) => sum + b.skpm, 0);
  const skpmMadrasah = bagianSummary.length > 0 ? round1(totalSkpmAspek / bagianSummary.length) : 0;

  const perIndikator = perIndikatorRaw.map((ind) => {
    const inst = ind?.kode_soal ? getInstrumenByKodeSoal(ind.kode_soal) : undefined;
    const bobot = Number(inst?.bobot ?? ind?.bobot ?? 0);
    const skor = ind?.rata_rata_skor !== null && ind?.rata_rata_skor !== undefined ? Number(ind.rata_rata_skor) : null;
    return {
      ...ind,
      bobot,
      spt: skor !== null ? skor * bobot : null,
    };
  });

  return {
    ...rawData,
    bagian: bagianSummary,
    kelompok: bagianSummary,
    per_indikator: perIndikator,
    overall: {
      ...(rawData.overall || {}),
      total_indikator: getAllInstrumen().length,
      stm_total: totalStm,
      spt_total: totalSpt,
      total_poin_didapat: totalSpt,
      total_poin_maksimal: totalStm,
      skpm_madrasah: skpmMadrasah,
      kategori_mutu: getKategoriMutuEdm(skpmMadrasah, totalJawaban > 0),
      persentase_skor_keseluruhan: skpmMadrasah,
    },
  };
};

export function useEdm() {
  const { Notify } = useNotiflix();
  const isLoading = ref(false);
  const isSaving = ref(false);

  const listTahun = _listTahun;
  const selectedTahunId = _selectedTahunId;

  const activeTahun = computed(() => {
    return listTahun.value.find((t) => t.is_active === 1) || listTahun.value[0] || null;
  });

  const selectedTahunLabel = computed(() => {
    const t = listTahun.value.find((t) => t.id === selectedTahunId.value);
    return t ? `TA ${t.tahun}${t.is_active === 1 ? ' (Aktif)' : ''}` : '—';
  });

  const getAuthToken = (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("user-token");
  };

  /**
   * Fetch daftar Tahun Anggaran
   */
  const fetchTahunAnggaran = async () => {
    if (_tahunFetched && listTahun.value.length > 0) {
      return;
    }
    isLoading.value = true;
    try {
      const token = getAuthToken();
      const res = await fetch("/api/edm/tahun-anggaran", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        listTahun.value = data;
        _tahunFetched = true;

        if (selectedTahunId.value) {
          const exists = data.find((t: TahunAnggaran) => t.id === selectedTahunId.value);
          if (!exists && data.length > 0) {
            const active = data.find((t: TahunAnggaran) => t.is_active === 1);
            selectedTahunId.value = active ? active.id : data[0].id;
          }
        } else if (data.length > 0) {
          const active = data.find((t: TahunAnggaran) => t.is_active === 1);
          selectedTahunId.value = active ? active.id : data[0].id;
        }

        if (selectedTahunId.value && typeof window !== "undefined") {
          localStorage.setItem("edm-selected-tahun-id", String(selectedTahunId.value));
        }
      }
    } catch (err: any) {
      console.error("Gagal memuat tahun anggaran EDM:", err);
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Save / Update Tahun Anggaran
   */
  const saveTahunAnggaran = async (payload: Partial<TahunAnggaran>) => {
    isSaving.value = true;
    try {
      const token = getAuthToken();
      const res = await fetch("/api/edm/tahun-anggaran", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menyimpan");
      Notify?.success?.(data.message || "Berhasil disimpan");
      await fetchTahunAnggaran();
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menyimpan tahun anggaran");
      return false;
    } finally {
      isSaving.value = false;
    }
  };

  /**
   * Delete Tahun Anggaran
   */
  const deleteTahunAnggaran = async (id: number) => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/tahun-anggaran?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menghapus");
      Notify?.success?.("Tahun anggaran berhasil dihapus");
      await fetchTahunAnggaran();
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menghapus tahun anggaran");
      return false;
    }
  };

  /**
   * Fetch Bagian Guru per Tahun Anggaran
   */
  const fetchBagian = async (tahunId: number): Promise<BagianGuru[]> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/bagian?tahun_anggaran_id=${tahunId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return [];
    } catch (err) {
      console.error("Gagal memuat bagian EDM:", err);
      return [];
    }
  };
  const fetchKelompok = fetchBagian;

  /**
   * Simpan Pembagian Bagian
   */
  const saveBagian = async (
    tahunId: number,
    bagianPayload: Array<{ nama_bagian?: string; nama_kelompok?: string; gtk_ids: number[] }>,
  ) => {
    isSaving.value = true;
    try {
      const token = getAuthToken();
      const res = await fetch("/api/edm/bagian", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tahun_anggaran_id: tahunId,
          bagian: bagianPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menyimpan bagian");
      Notify?.success?.("Pembagian bagian berhasil disimpan");
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menyimpan bagian");
      return false;
    } finally {
      isSaving.value = false;
    }
  };
  const saveKelompok = saveBagian;

  /**
   * Get Instrumen (Hardcoded TS module - instant & 0 D1 reads)
   */
  const fetchInstrumen = (kategori?: string): EdmInstrumen[] => {
    if (kategori) {
      return getInstrumenByKategori(kategori);
    }
    return getAllInstrumen();
  };

  // Backward compatible wrapper
  const fetchIndikator = async (tahunId?: number, bagianTarget?: string): Promise<any[]> => {
    const list = fetchInstrumen(bagianTarget);
    return list.map((item) => ({
      id: item.kode_soal,
      kode_soal: item.kode_soal,
      bagian_target: item.kategori,
      kelompok_target: item.kategori,
      nomor_urut: item.kode ? parseInt(item.kode) : 0,
      urutan: item.urutan,
      pertanyaan: item.pertanyaan,
      bukti_yang_diminta: item.bukti,
      bukti_items: item.bukti_items || [],
      bobot: item.bobot,
      pilihan: item.pilihan,
    }));
  };

  /**
   * Fetch Jawaban EDM (Group Synced)
   */
  const fetchJawaban = async (
    tahunId: number,
    bagianTarget?: string,
    bagianId?: number,
  ): Promise<any[]> => {
    try {
      const token = getAuthToken();
      let url = `/api/edm/jawaban?tahun_anggaran_id=${tahunId}`;
      if (bagianTarget) url += `&bagian_target=${bagianTarget}`;
      if (bagianId) url += `&bagian_id=${bagianId}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return [];
    } catch (err) {
      console.error("Gagal memuat jawaban EDM:", err);
      return [];
    }
  };

  /**
   * Save Batch Jawaban
   */
  const saveJawaban = async (payload: {
    bagian_id?: number;
    kelompok_id?: number;
    gtk_id?: number;
    jawaban: Array<{
      kode_soal?: string;
      indikator_id?: number | string;
      skor?: number | null;
      upload_text?: string | null;
    }>;
  }, options?: { silent?: boolean }) => {
    isSaving.value = true;
    try {
      const token = getAuthToken();
      const bodyPayload = {
        ...payload,
        bagian_id: payload.bagian_id || payload.kelompok_id,
        jawaban: payload.jawaban.map((j) => ({
          kode_soal: j.kode_soal || String(j.indikator_id || ""),
          skor: j.skor,
          upload_text: j.upload_text,
        })),
      };
      const res = await fetch("/api/edm/jawaban", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menyimpan jawaban");
      if (!options?.silent) {
        Notify?.success?.("Pengisian EDM berhasil disimpan");
      }
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menyimpan jawaban EDM");
      return false;
    } finally {
      isSaving.value = false;
    }
  };

  /**
   * Fetch Rekap EDM
   */
  const fetchRekap = async (tahunId: number) => {
    isLoading.value = true;
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/rekap?tahun_anggaran_id=${tahunId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const raw = await res.json();
        return normalizeEdmRekapByJuknis(raw);
      }
      return null;
    } catch (err) {
      console.error("Gagal memuat rekap EDM:", err);
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Upload bukti files ke R2
   */
  const uploadBuktiFiles = async (
    files: File[],
    kodeSoal: string | number,
    bagianId: number,
    gtkId?: number,
    options?: { silent?: boolean; buktiNos?: Array<number | null> },
  ): Promise<BuktiFile[]> => {
    try {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append("kode_soal", String(kodeSoal));
      formData.append("bagian_id", String(bagianId));
      if (gtkId) formData.append("gtk_id", String(gtkId));
      if (options?.buktiNos && options.buktiNos.length > 0) {
        formData.append("bukti_nos", JSON.stringify(options.buktiNos));
      }
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/edm/bukti/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal mengupload file");
      if (!options?.silent) {
        Notify?.success?.(data.message || "File berhasil diupload");
      }
      return data.files || [];
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal mengupload file bukti");
      return [];
    }
  };

  /**
   * Fetch daftar bukti file per instrumen
   */
  const fetchBuktiFiles = async (
    kodeSoal: string | number,
    bagianId: number,
  ): Promise<BuktiFile[]> => {
    try {
      const token = getAuthToken();
      const res = await fetch(
        `/api/edm/bukti?kode_soal=${encodeURIComponent(String(kodeSoal))}&bagian_id=${bagianId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return [];
    } catch (err) {
      console.error("Gagal memuat bukti file:", err);
      return [];
    }
  };

  /**
   * Hapus bukti file
   */
  const deleteBuktiFile = async (fileId: number, options?: { silent?: boolean }): Promise<boolean> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/bukti/${fileId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menghapus file");
      if (!options?.silent) {
        Notify?.success?.(data.message || "File berhasil dihapus");
      }
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menghapus file bukti");
      return false;
    }
  };

  /**
   * Update tag nomor poin bukti pada file yang sudah terunggah
   */
  const updateBuktiFileTag = async (
    fileId: number,
    buktiNo: number | null,
    options?: { silent?: boolean },
  ): Promise<boolean> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/bukti/${fileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bukti_no: buktiNo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal memperbarui tag file");
      if (!options?.silent) {
        Notify?.success?.("Tag poin bukti diperbarui");
      }
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal memperbarui tag file bukti");
      return false;
    }
  };

  /**
   * Fetch override tautan template/contoh per tahun anggaran
   */
  const fetchTemplateOverrides = async (tahunId: number): Promise<TemplateOverride[]> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/templates?tahun_anggaran_id=${tahunId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return [];
    } catch (err) {
      console.error("Gagal memuat override template EDM:", err);
      return [];
    }
  };

  /**
   * Simpan atau reset override tautan template/contoh
   */
  const saveTemplateOverride = async (payload: {
    tahun_anggaran_id: number;
    kode_soal: string;
    bukti_no: number;
    template_url?: string | null;
    contoh_url?: string | null;
  }): Promise<{ ok: boolean; data?: TemplateOverride | null; deleted?: boolean }> => {
    try {
      const token = getAuthToken();
      const res = await fetch("/api/edm/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menyimpan tautan");
      Notify?.success?.(data.message || "Tautan template/contoh berhasil disimpan");
      return { ok: true, data: data.data || null, deleted: Boolean(data.deleted) };
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menyimpan tautan template/contoh");
      return { ok: false };
    }
  };

  /**
   * Hapus override tautan template/contoh (reset ke default)
   */
  const deleteTemplateOverride = async (id: number): Promise<boolean> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/templates/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal mereset tautan");
      Notify?.success?.(data.message || "Tautan dikembalikan ke default");
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal mereset tautan template/contoh");
      return false;
    }
  };

  /**
   * Upload file PDF Juknis EDM ke R2
   */
  const uploadJuknisPdf = async (tahunId: number, file: File): Promise<boolean> => {
    try {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append("tahun_anggaran_id", String(tahunId));
      formData.append("file", file);

      const res = await fetch("/api/edm/juknis/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal mengunggah Juknis PDF");
      Notify?.success?.(data.message || "File Juknis PDF berhasil diunggah");
      await refetchTahunAnggaran();
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal mengunggah file Juknis PDF");
      return false;
    }
  };

  /**
   * Hapus file PDF Juknis EDM dari R2
   */
  const deleteJuknisPdf = async (tahunId: number): Promise<boolean> => {
    try {
      const token = getAuthToken();
      const res = await fetch(`/api/edm/juknis/${tahunId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.statusMessage || data.error || "Gagal menghapus Juknis PDF");
      Notify?.success?.(data.message || "File Juknis PDF berhasil dihapus");
      await refetchTahunAnggaran();
      return true;
    } catch (err: any) {
      Notify?.failure?.(err.message || "Gagal menghapus file Juknis PDF");
      return false;
    }
  };

  /**
   * Get download/preview URL for Juknis PDF (stored in R2)
   */
  const getJuknisDownloadUrl = (r2Key: string): string => {
    const token = getAuthToken();
    return `/api/edm/bukti/download/${r2Key}${token ? `?token=${token}` : ""}`;
  };

  /**
   * Get download/preview URL for bukti file
   */
  const getBuktiDownloadUrl = (r2Key: string): string => {
    return `/api/edm/bukti/download/${r2Key}`;
  };

  /**
   * Set selected tahun and persist to localStorage
   */
  const setSelectedTahunId = (id: number | null) => {
    selectedTahunId.value = id;
    if (id && typeof window !== "undefined") {
      localStorage.setItem("edm-selected-tahun-id", String(id));
    }
  };

  /**
   * Force re-fetch tahun
   */
  const refetchTahunAnggaran = async () => {
    _tahunFetched = false;
    await fetchTahunAnggaran();
  };

  return {
    isLoading,
    isSaving,
    listTahun,
    selectedTahunId,
    activeTahun,
    selectedTahunLabel,
    setSelectedTahunId,

    fetchTahunAnggaran,
    refetchTahunAnggaran,
    saveTahunAnggaran,
    deleteTahunAnggaran,
    fetchBagian,
    fetchKelompok,
    saveBagian,
    saveKelompok,
    fetchInstrumen,
    fetchIndikator,
    fetchJawaban,
    saveJawaban,
    fetchRekap,

    // Juknis PDF R2
    uploadJuknisPdf,
    deleteJuknisPdf,
    getJuknisDownloadUrl,

    // Bukti File R2
    uploadBuktiFiles,
    fetchBuktiFiles,
    updateBuktiFileTag,
    deleteBuktiFile,
    getBuktiDownloadUrl,

    // Template & Contoh Override
    fetchTemplateOverrides,
    saveTemplateOverride,
    deleteTemplateOverride,
  };
}

