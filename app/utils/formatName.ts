/**
 * app/utils/formatName.ts
 *
 * Helper fungsi untuk standarisasi penulisan nama dan gelar resmi kedinasan
 * berdasarkan kaidah EYD V (Tata Naskah Dinas Kementerian Agama & Kemendikbud).
 */

/**
 * Kamus normalisasi gelar belakang akademis & profesi standar EYD
 * Kunci pencarian: huruf kecil tanpa titik dan tanpa spasi
 */
const GELAR_BELAKANG_MAP: Record<string, string> = {
  // Gelar Sarjana Pendidikan
  spdi: "S.Pd.I.",
  spd: "S.Pd.",
  spdsd: "S.Pd.SD",
  spdk: "S.Pd.K.",

  // Gelar Magister Pendidikan
  mpdi: "M.Pd.I.",
  mpd: "M.Pd.",
  mpdk: "M.Pd.K.",

  // Agama Islam & Keagamaan
  sag: "S.Ag.",
  mag: "M.Ag.",
  sthi: "S.Th.I.",
  ssy: "S.Sy.",
  shi: "S.H.I.",
  mhi: "M.H.I.",

  // Komputer & Teknologi
  skom: "S.Kom.",
  mkom: "M.Kom.",
  st: "S.T.",
  mt: "M.T.",
  ssi: "S.Si.",
  msi: "M.Si.",

  // Ekonomi & Bisnis
  se: "S.E.",
  me: "M.E.",
  mei: "M.E.I.",
  mm: "M.M.",
  mak: "M.Ak.",
  ak: "Ak.",
  ca: "CA",

  // Sosial & Humaniora
  ssos: "S.Sos.",
  msos: "M.Sos.",
  ssosi: "S.Sos.I.",
  sh: "S.H.",
  mh: "M.H.",
  sip: "S.IP",
  mip: "M.IP",
  shum: "S.Hum.",
  mhum: "M.Hum.",
  ss: "S.S.",

  // Pertanian & Peternakan
  sp: "S.P.",
  mp: "M.P.",
  spt: "S.Pt.",
  mpt: "M.Pt.",

  // Kesehatan & Medis
  sfarm: "S.Farm.",
  mfarm: "M.Farm.",
  sked: "S.Ked.",
  skm: "S.KM",
  mkes: "M.Kes.",
  spsi: "S.Psi.",
  mpsi: "M.Psi.",

  // Gelar Keilmuan Lain / Luar Negeri / Profesi
  lc: "Lc.",
  ma: "M.A.",
  ba: "B.A.",
  phd: "Ph.D.",
  gr: "Gr.",
};

/**
 * Kamus gelar depan (awalan kehormatan / akademis)
 */
const GELAR_DEPAN_MAP: Record<string, string> = {
  "drs.": "Drs.",
  "dra.": "Dra.",
  "dr.": "Dr.",
  "prof.": "Prof.",
  "ir.": "Ir.",
  "h.": "H.",
  "hj.": "Hj.",
  "k.h.": "K.H.",
  "kh.": "KH.",
  "ust.": "Ust.",
  "ustadz": "Ustadz",
};

const GELAR_DEPAN_REGEX = /^(drs\.|dra\.|dr\.|prof\.|ir\.|k\.h\.|kh\.|ust\.|ustadz|h\.|hj\.)\s+/i;

/**
 * Format nama lengkap standar kedinasan (Opsi 2):
 * - Gelar depan: Sesuai EYD (Drs., Dra., Dr., Prof., Ir., H., Hj., K.H., Ust.)
 * - Nama pokok: KAPITAL (UPPERCASE)
 * - Gelar belakang: Sesuai EYD baku (S.Pd., S.Pd.I., M.Pd., M.Ag., S.Kom., dll.)
 *
 * Contoh:
 * - "Ahmad Fauzi, S.Pd.I." -> "AHMAD FAUZI, S.Pd.I."
 * - "drs. h. ahmad fauzi, s.pd.i., m.pd." -> "Drs. H. AHMAD FAUZI, S.Pd.I., M.Pd."
 * - "Hj. Siti Aminah, S.Ag" -> "Hj. SITI AMINAH, S.Ag."
 * - "Ahmad, S.PD.I." -> "AHMAD, S.Pd.I."
 */
export function formatNamaGelar(fullName?: string | null): string {
  if (!fullName) return "";
  const trimmed = fullName.trim();
  if (!trimmed) return "";

  // Pisahkan nama utama dan gelar belakang berdasarkan tanda koma
  const parts = trimmed.split(",");
  let namaBagian = parts[0].trim();
  const gelarBelakangList = parts.slice(1).map((g) => g.trim()).filter(Boolean);

  // Deteksi dan format gelar depan berulang (misal "Drs. H.")
  const gelarDepanFound: string[] = [];
  let match: RegExpMatchArray | null;
  while ((match = namaBagian.match(GELAR_DEPAN_REGEX)) !== null) {
    const rawGelar = match[1].toLowerCase();
    gelarDepanFound.push(GELAR_DEPAN_MAP[rawGelar] || match[1]);
    namaBagian = namaBagian.slice(match[0].length).trim();
  }

  // Nama pokok dibuat kapital (UPPERCASE)
  const namaPokokKapital = namaBagian.toUpperCase();

  // Gabungkan gelar depan (jika ada) dengan nama pokok
  const namaLengkapFormatted =
    gelarDepanFound.length > 0
      ? `${gelarDepanFound.join(" ")} ${namaPokokKapital}`
      : namaPokokKapital;

  // Jika tidak memiliki gelar belakang, kembalikan langsung
  if (gelarBelakangList.length === 0) {
    return namaLengkapFormatted;
  }

  // Normalisasi gelar belakang agar selalu sesuai kaidah EYD
  const gelarBelakangFormatted = gelarBelakangList.map((g) => {
    // Normalisasi kunci dengan menghilangkan spasi dan titik, ubah ke lowercase
    const cleanKey = g.toLowerCase().replace(/[\s\.]/g, "");
    if (GELAR_BELAKANG_MAP[cleanKey]) {
      return GELAR_BELAKANG_MAP[cleanKey];
    }
    // Jika tidak ada di kamus namun sudah memiliki huruf kecil (mixed case), pertahankan aslinya
    if (/[a-z]/.test(g)) {
      return g;
    }
    // Jika kapital semua tapi tidak ada di kamus, kembalikan teks aslinya
    return g;
  });

  return `${namaLengkapFormatted}, ${gelarBelakangFormatted.join(", ")}`;
}
