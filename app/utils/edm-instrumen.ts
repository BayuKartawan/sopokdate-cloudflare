// edm-instrumen.ts
// Single Source of Truth - EDM Kemenag Instrumen

export interface EdmPilihan {
  kode: string;       // "1"-"4"
  nama: string;       // "Tingkat 4"
  keterangan: string; // Deskripsi kriteria
  [key: string]: any;
}

export interface EdmBuktiItem {
  no: number;
  judul: string;
  penjelasan?: string;
  wajib: boolean;
  tipe: 'template' | 'contoh' | 'panduan';
  template_url?: string;
  contoh_url?: string;
}

export interface EdmInstrumen {
  kode: string;         // "1"-"26" (nomor global)
  kode_soal: string;    // "A.1", "B.2", dst
  urutan: string;       // Urutan dalam kategori
  pertanyaan: string;
  kategori: string;     // "A"-"E"
  bobot: number;        // 3 atau 4
  bukti: string;        // Daftar bukti fisik
  bukti_items?: EdmBuktiItem[];
  keterangan?: string;
  bukti_note?: string;
  tahun?: number | string;
  pilihan: EdmPilihan[];
  [key: string]: any;
}

export interface EdmKategori {
  kode: string;       // "A"-"E"
  nama: string;       // "Kedisiplinan"
  keterangan: string; // Deskripsi lengkap
  totalBobot: number; // Sum bobot instrumen
  instrumen: EdmInstrumen[];
  [key: string]: any;
}

export const EDM_KATEGORI: EdmKategori[] = [
  {
    "kode": "A",
    "tahun": 2025,
    "urutan": 1,
    "nama": "Kedisiplinan",
    "keterangan": "Budaya kedisiplinan bagi warga madrasah",
    "created_by": null,
    "updated_by": null,
    "created_at": "2025-07-08T14:47:46.255Z",
    "updated_at": "2025-07-08T14:47:46.255Z",
    "instrumen": [
      {
        "kode": "1",
        "tahun": 2025,
        "urutan": "1",
        "pertanyaan": "Siswa menunjukkan perilaku religius dalam aktifitas sehari-hari di madrasah",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 4,
        "bukti": "1. Rekapitulasi daftar kehadiran peserta didik dalam aktifitas sholat berjamaah, tadarus bersama, infaq mingguan, dan ibadah rutin lainnya\n2. Jurnal guru pendidikan agama/ PPKn/BK\n3. Rekapitulasi daftar pelanggaran tata tertib",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.1",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap kehadiran kegiatan ibadah rutin siswa",
            "penjelasan": "Tabel persentase keikutsertaan siswa dalam sholat berjamaah, tadarus bersama, dan infaq mingguan selama 2 semester (sertakan alasan jika ada yang tidak hadir).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-ibadah-siswa.xlsx"
          },
          {
            "no": 2,
            "judul": "Jurnal guru PAI / PPKn / BK",
            "penjelasan": "Catatan harian pelaksanaan pembiasaan religius dan pembinaan sikap siswa oleh guru agama, PPKn, atau BK.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/jurnal-guru-agama-ppkn-bk.docx"
          },
          {
            "no": 3,
            "judul": "Rekap pelanggaran tata tertib siswa",
            "penjelasan": "Daftar catatan pelanggaran tata tertib siswa beserta tindak lanjut pembinaan. Jika nihil, tetap unggah lembar rekap bertuliskan NIHIL.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-pelanggaran-tatib.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 2 semester terakhir, 90%-100% siswa mengikuti kegiatan sholat berjamaah, tadarus bersama, infaq mingguan, dan ibadah rutin lainnya.\nAda keterangan alasan ketidakikutsertaan"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 2 semester terakhir, 90%-100% siswa mengikuti kegiatan sholat berjamaah, tadarus bersama, infaq mingguan, dan ibadah rutin lainnya.\nTidak ada keterangan alasan ketidakikutsertaan"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 2 semester terakhir, 70%-<90% siswa mengikuti kegiatan sholat berjamaah, tadarus bersama, infaq mingguan, dan ibadah rutin lainnya."
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 2 semester terakhir, kurang dari 70% siswa mengikuti kegiatan sholat berjamaah, tadarus bersama, infaq mingguan, dan ibadah rutin lainnya."
          }
        ]
      },
      {
        "kode": "2",
        "tahun": 2025,
        "urutan": "2",
        "pertanyaan": "Guru hadir di madrasah melakukan fungsi pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan oleh madrasah baik secara daring maupun luring",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 4,
        "bukti": "1. Rekapitulasi daftar kehadiran guru untuk kegiatan pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan oleh madrasah.\n2. Untuk Kegiatan pembelajaran dilengkapi dengan penjelasan pokok materi yang diberikan. Bisa dilengkapi dengan jurnal kelas yang ditandatangani guru dan ketua kelas (Daftar guru dapat diambil dari data EMIS sedangkan persentase guru mengajar dientri oleh TPM)",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.2",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap kehadiran guru mengajar & membimbing",
            "penjelasan": "Daftar persentase kehadiran seluruh guru selama 2 semester. Sertakan keterangan izin/sakit dan info apakah ada guru pengganti.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-kehadiran-guru.xlsx"
          },
          {
            "no": 2,
            "judul": "Jurnal kelas & pokok materi",
            "penjelasan": "Foto/scan jurnal kelas yang memuat pokok materi pelajaran dan ditandatangani guru serta ketua kelas. Data daftar guru dapat mengambil dari EMIS.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/jurnal-kelas.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 2 semester terakhir, 95%-100% guru hadir di madrasah sesuai kalender akademik untuk melakukan fungsi pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan oleh madrasah\nJika terdapat guru yang tidak dapat hadir di madrasah dikarenakan alasan yang sangat jelas dengan bukti yang akurat, misalnya karena sakit dibuktikan dengan surat dari dokter, cuti melahirkan, haji, dan sejenisnya\nKetidakhadiran guru di kelas tidak mengganggu proses pembelajaran karena dapat diganti dengan guru lainnya"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 2 semester terakhir, 95%-100% guru hadir di madrasah sesuai kalender akademik untuk melakukan fungsi pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan oleh madrasah\nGuru yang tidak hadir tidak digantikan oleh guru lain sehingga mengganggu proses pembelajaran"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 2 semester terakhir, 80%-<95% guru hadir di sekolah untuk melakukan fungsi pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 2 semester terakhir, kurang dari 80% guru hadir di sekolah untuk melakukan fungsi pembelajaran, pembimbingan, dan pelatihan sesuai jadwal dan waktu yang ditetapkan madrasah"
          }
        ]
      },
      {
        "kode": "3",
        "tahun": 2025,
        "urutan": "3",
        "pertanyaan": "Kepala madrasah atau guru senior yang ditugasi dengan Surat Keputusan (SK) melakukan supervisi proses pembelajaran terhadap seluruh guru",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 3,
        "bukti": "1. Program Supervisi yang dilengkapi dengan jadwal dan instrumen supervisi\n2. Laporan hasil supervisi kepala madrasah (guru senior yg ditugasi) terhadap guru sesuai format yang berlaku, resume rapat penyampaian hasil supervisi dan hasil tindak lanjut\n3. SK Tim Supervisi\n4. Laporan Hasil Wawancara TPM dengan para guru",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.3",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Program & jadwal supervisi pembelajaran",
            "penjelasan": "Dokumen rencana supervisi yang berisi jadwal pelaksanaan dan instrumen penilaian yang digunakan supervisor.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/program-supervisi.docx"
          },
          {
            "no": 2,
            "judul": "Laporan hasil supervisi, resume rapat & tindak lanjut",
            "penjelasan": "Rekap hasil supervisi terhadap seluruh guru, ringkasan rapat penyampaian hasil, dan rencana perbaikan/tindak lanjut.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-supervisi.docx"
          },
          {
            "no": 3,
            "judul": "SK Tim Supervisi",
            "penjelasan": "Scan Surat Keputusan resmi Kepala Madrasah yang menugaskan tim/guru senior sebagai supervisor beserta lampiran daftar namanya.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sk-supervisi.pdf"
          },
          {
            "no": 4,
            "judul": "Laporan hasil wawancara TPM dengan guru",
            "penjelasan": "Catatan singkat hasil wawancara Tim Penjaminan Mutu (TPM) dengan perwakilan guru mengenai pelaksanaan supervisi.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 2 semester terakhir, kepala madrasah atau guru senior yang ditugasi melaksanakan supervisi dan menindaklanjuti hasil supervisi kepada semua guru"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 2 semester terakhir, kepala madrasah atau guru senior yang ditugasi melaksanakan supervisi dan menindaklanjuti hasil supervisi terhadap 90%-<100% guru"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 2 semester terakhir, kepala madrasah atau guru senior yang ditugasi melaksanakan supervisi dan menindaklanjuti hasil supervisi terhadap 80%-<90% guru"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 2 semester terakhir, kepala madrasah atau guru senior yang ditugasi melaksanakan supervisi dan menindaklanjuti hasil supervisi terhadap kurang dari 80% guru"
          }
        ]
      },
      {
        "kode": "4",
        "tahun": 2025,
        "urutan": "4",
        "pertanyaan": "Siswa menunjukkan budaya berkomunikasi efektif baik luring ataupun daring, berpikir kritis dan pemecahan masalah, kreatif dan inovatif, serta dapat berkolaborasi dalam aktifitas sehari-hari.",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 4,
        "bukti": "1. Laporan prestasi siswa dari guru kelas/wali kelas\n2. Bukti prestasi siswa dalam berbagai lomba tingkat sekolah hingga internasional dalam bentuk piala, piagam, foto dll\n3. Bukti kegiatan ekstrakurikuler dalam bentuk daftar hadir, foto/video kegiatan, undangan kegiatan, sertifikat keikutsertaan\n4. MoU dengan pihak eksternal",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.4",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Laporan prestasi siswa dari wali kelas",
            "penjelasan": "Daftar rekap capaian prestasi akademik maupun non-akademik siswa selama 2 semester terakhir.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-prestasi-siswa.xlsx"
          },
          {
            "no": 2,
            "judul": "Bukti piagam / sertifikat / piala lomba",
            "penjelasan": "Foto atau scan piagam penghargaan/sertifikat/piala siswa dari lomba tingkat madrasah hingga nasional/internasional.",
            "wajib": false,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-piagam-lomba.pdf"
          },
          {
            "no": 3,
            "judul": "Bukti kegiatan ekstrakurikuler",
            "penjelasan": "Daftar hadir ekskul, undangan, sertifikat, dan foto kegiatan. Jika bukti berupa video, unggah foto tangkapan layar atau PDF berisi tautan video.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-hadir-ekskul.xlsx"
          },
          {
            "no": 4,
            "judul": "MoU / kerja sama dengan pihak eksternal",
            "penjelasan": "Scan Nota Kesepahaman dengan mitra luar (mis. lembaga pelatihan, sanggar, komunitas) bila ada.",
            "wajib": false,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-mou-eksternal.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 2 semester terakhir, 90%-100% Siswa menunjukkan budaya berkomunikasi efektif baik luring ataupun daring, berpikir kritis dan pemecahan masalah, kreatif dan inovatif, serta dapat berkolaborasi dalam aktifitas sehari-hari.\nTerdapat sedikitnya 1 prestasi siswa dalam berbagai lomba akademik dan/non akademik di tingkat internasional dan/atau 3 prestasi siswa di tingkat nasional."
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 2 semester terakhir, 80%-<90% Siswa menunjukkan budaya berkomunikasi efektif baik luring ataupun daring, berpikir kritis dan pemecahan masalah, kreatif dan inovatif, serta dapat berkolaborasi dalam aktifitas sehari-hari"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 2 semester terakhir, 70%-<80% Siswa menunjukkan budaya berkomunikasi efektif baik luring ataupun daring, berpikir kritis dan pemecahan masalah, kreatif dan inovatif, serta dapat berkolaborasi dalam aktifitas sehari-hari"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 2 semester terakhir, kurang dari 70% Siswa menunjukkan budaya berkomunikasi efektif baik luring ataupun daring, berpikir kritis dan pemecahan masalah, kreatif dan inovatif, serta dapat berkolaborasi dalam aktifitas sehari-hari"
          }
        ]
      },
      {
        "kode": "5",
        "tahun": 2025,
        "urutan": "5",
        "pertanyaan": "Siswa aktif membaca/meminjam buku yang tersedia di perpustakaan (termasuk perpustakaan digital/ruang baca/pojok baca)",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 3,
        "bukti": "1. Rekapitulasi daftar kunjungan perpustakaan termasuk perpustakaan digital\n2. Rekapitulasi daftar peminjaman buku perpustakaan",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.5",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap daftar kunjungan perpustakaan",
            "penjelasan": "Catatan kunjungan siswa ke perpustakaan fisik, pojok baca, atau perpustakaan digital selama 2 semester.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-perpustakaan.xlsx"
          },
          {
            "no": 2,
            "judul": "Rekap daftar peminjaman buku",
            "penjelasan": "Catatan buku yang dipinjam siswa (cetak/digital). Bisa menggunakan sheet kedua pada template rekap perpustakaan.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-perpustakaan.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam 2 semester terakhir, 90%-100% siswa membaca/meminjam buku yang tersedia di perpustakaan (termasuk perpustakaan digital/ruang baca/pojok baca)"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam 2 semester terakhir, 80%-<90% siswa membaca/meminjam buku yang tersedia di perpustakaan (termasuk perpustakaan digital/ruang baca/pojok baca)"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam 2 semester terakhir, 70%-<80% siswa membaca/meminjam buku yang tersedia di perpustakaan (termasuk perpustakaan digital/ruang baca/pojok baca)"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam 2 semester terakhir kurang dari 70% siswa membaca/meminjam buku yang tersedia di perpustakaan (termasuk perpustakaan digital/ruang baca/pojok baca) atau madrasah tidak memiliki perpustakaan"
          }
        ]
      },
      {
        "kode": "6",
        "tahun": 2025,
        "urutan": "6",
        "pertanyaan": "Madrasah terbiasa melaksanakan evaluasi terhadap kinerja pendidik dan tenaga kependidikan",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 3,
        "bukti": "1. Rekapitulasi daftar penugasan guru dan tenaga kependidikan dan latar belakang pendidikannya\n2. Rekapitulasi daftar beban kerja guru dan tenaga kependidikan\n3. Rekapitulasi daftar keaktifan guru dan tendik dalam berbagai forum (misalnya KKG/MGMP, Seminar/Webinar dll)\n4. Rekapitulasi daftar pencapaian prestasi guru (misalnya berupa piagam, sertifikat, foto, tangkapan layar, link jurnal, dll)",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.6",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap penugasan & latar belakang pendidikan PTK",
            "penjelasan": "Tabel yang mencocokkan ijazah/jurusan guru dan tendik dengan tugas mengajar atau jabatannya.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-kinerja-ptk.xlsx"
          },
          {
            "no": 2,
            "judul": "Rekap beban kerja guru & tendik",
            "penjelasan": "Daftar jam mengajar (JP) dan tugas tambahan tiap PTK (sheet kedua pada template rekap kinerja PTK).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-kinerja-ptk.xlsx"
          },
          {
            "no": 3,
            "judul": "Rekap keaktifan PTK di forum ilmiah",
            "penjelasan": "Daftar keaktifan guru/tendik dalam KKG, MGMP, seminar, atau webinar (sheet ketiga pada template).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-kinerja-ptk.xlsx"
          },
          {
            "no": 4,
            "judul": "Bukti pencapaian prestasi guru",
            "penjelasan": "Piagam, sertifikat, tangkapan layar, atau PDF berisi tautan karya/jurnal guru bila ada.",
            "wajib": false,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sertifikat-pelatihan.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Madrasah terbiasa melaksanakan evaluasi terhadap kinerja pendidik dan tenaga kependidikan, meliputi 5 aspek sebagai berikut:\n1) Kesesuaian penugasan dengan keahlian\n2) Keseimbangan beban kerja\n3) Keaktifan\n4) Pencapaian prestasi\n5) Keikutsertaan dalam berbagai kompetisi tingkat nasional dan internasional"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Madrasah terbiasa melaksanakan evaluasi terhadap kinerja pendidik dan tenaga kependidikan, meliputi 4 dari 5 aspek sebagai berikut:\n1) Kesesuaian penugasan dengan keahlian\n2) Keseimbangan beban kerja\n3) Keaktifan\n4) Pencapaian prestasi\n5) Keikutsertaan dalam berbagai kompetisi tingkat nasional dan internasional"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Madrasah terbiasa melaksanakan evaluasi terhadap kinerja pendidik dan tenaga kependidikan, meliputi 3 dari 5 aspek sebagai berikut:\n1) Kesesuaian penugasan dengan keahlian\n2) Keseimbangan beban kerja\n3) Keaktifan\n4) Pencapaian prestasi\n5) Keikutsertaan dalam berbagai kompetisi tingkat nasional dan internasional"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Madrasah terbiasa melaksanakan evaluasi terhadap kinerja pendidik dan tenaga kependidikan kurang dari 3 aspek sebagai berikut:\n1) Kesesuaian penugasan dengan keahlian\n2) Keseimbangan beban kerja\n3) Keaktifan\n4) Pencapaian prestasi\n5) Keikutsertaan dalam berbagai kompetisi tingkat nasional dan internasional"
          }
        ]
      },
      {
        "kode": "7",
        "tahun": 2025,
        "urutan": "7",
        "pertanyaan": "Madrasah secara rutin melakukan pertemuan dengan guru dan tenaga kependidikan, komite madrasah/perwakilan orang tua, dan yayasan (khusus madrasah swasta) untuk melakukan evaluasi diri terhadap kinerja madrasah dalam rangka pemenuhan 8 standar Nasional Pendidikan baik secara daring maupun luring",
        "kategori": "A",
        "keterangan": "Budaya kedisiplinan bagi warga madrasah",
        "bobot": 3,
        "bukti": "1. Rekapitulasi daftar hadir rapat guru, tenaga kependidikan, dan komite madrasah\n2. Notulensi rapat pertemuan dengan guru, tenaga kependidikan, komite madrasah/perwakilan ortu, dan yayasan (khusus madrasah swasta)",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "A.7",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar hadir rapat rutin",
            "penjelasan": "Absensi rapat guru, tendik, komite madrasah/perwakilan orang tua, dan yayasan (khusus madrasah swasta).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-hadir-rapat.xlsx"
          },
          {
            "no": 2,
            "judul": "Notulensi rapat evaluasi diri madrasah",
            "penjelasan": "Ringkasan pembahasan dan keputusan rapat terkait evaluasi kinerja madrasah pada 8 Standar Nasional Pendidikan.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/notulensi-rapat.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam 2 semester terakhir, madrasah melakukan pertemuan rutin dengan guru, tenaga kependidikan, dan komite madrasah/perwakilan ortu, dan yayasan (khusus madrasah swasta) 3x atau lebih per tahun"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam 2 semester terakhir, madrasah melakukan pertemuan rutin dengan guru, tenaga kependidikan, dan komite madrasah/perwakilan ortu, dan yayasan (khusus madrasah swasta) 2x per tahun"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam 2 semester terakhir, madrasah melakukan pertemuan rutin dengan guru, tenaga kependidikan, dan komite madrasah/perwakilan orang tua, dan yayasan (khusus madrasah swasta) 1x per tahun"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam 2 semester terakhir, madrasah tidak pernah melakukan pertemuan rutin dengan guru, tenaga kependidikan, dan komite madrasah/perwakilan ortu dan yayasan (khusus madrasah swasta)"
          }
        ]
      }
    ],
    "totalBobot": 24
  },
  {
    "kode": "B",
    "tahun": 2025,
    "urutan": 2,
    "nama": "Pengembangan Diri",
    "keterangan": "Budaya melakukan pengembangan diri bagi guru dan tenaga kependidikan",
    "created_by": null,
    "updated_by": null,
    "created_at": "2025-07-08T14:47:46.255Z",
    "updated_at": "2025-07-08T14:47:46.255Z",
    "instrumen": [
      {
        "kode": "8",
        "tahun": 2025,
        "urutan": "1",
        "pertanyaan": "Kepala Madrasah aktif mengikuti kegiatan pengembangan diri",
        "kategori": "B",
        "keterangan": "Budaya melakukan pengembangan diri bagi guru dan tenaga kependidikan",
        "bobot": 3,
        "bukti": "1. Daftar undangan pelatihan/workshop/pertemuan\n2. Sertifikat keikutsertaan kegiatan lokal/nasional/internasional\n3. Perjanjian Kerjasama/MoU",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "B.1",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Surat undangan pelatihan / workshop",
            "penjelasan": "Surat undangan resmi kegiatan peningkatan kompetensi kepala madrasah (termasuk kegiatan KKM).",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-undangan-pelatihan.pdf"
          },
          {
            "no": 2,
            "judul": "Sertifikat keikutsertaan kepala madrasah",
            "penjelasan": "Scan sertifikat pelatihan/workshop tingkat lokal, nasional, atau internasional yang diikuti dalam 2 semester.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sertifikat-pelatihan.pdf"
          },
          {
            "no": 3,
            "judul": "Perjanjian kerja sama / MoU (jika ada)",
            "penjelasan": "Scan MoU terkait kegiatan pengembangan diri atau kemitraan kepala madrasah bila tersedia.",
            "wajib": false,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-mou-eksternal.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam 2 semester terakhir, kepala madrasah mengikuti kegiatan sejenis pelatihan/workshop/pertemuan (termasuk pada kelompok kerja madrasah) dalam rangka peningkatan kompetensi kepala madrasah minimal 3x per tahun"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam 2 semester terakhir, kepala madrasah mengikuti kegiatan sejenis pelatihan/workshop/pertemuan (termasuk pada kelompok kerja madrasah) dalam rangka peningkatan kompetensi kepala madrasah 2x per tahun"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam 2 semester terakhir, kepala madrasah mengikuti kegiatan sejenis pelatihan/workshop/pertemuan (termasuk pada kelompok kerja madrasah) dalam rangka peningkatan kompetensi kepala madrasah 1x per tahun"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam 2 semester terakhir, kepala madrasah tidak pernah mengikuti kegiatan sejenis pelatihan/workshop/pertemuan (termasuk pada kelompok kerja madrasah) dalam rangka peningkatan kompetensi kepala madrasah"
          }
        ]
      },
      {
        "kode": "9",
        "tahun": 2025,
        "urutan": "2",
        "pertanyaan": "Guru aktif mengikuti KKG/MGMP atau kegiatan sejenis pelatihan/workshop dalam rangka peningkatan kompetensi baik secara daring maupun luring",
        "kategori": "B",
        "keterangan": "Budaya melakukan pengembangan diri bagi guru dan tenaga kependidikan",
        "bobot": 4,
        "bukti": "1. Rekapitulasi Daftar absensi kehadiran guru di KKG/MGMP/Seminar/Workshop\n2. Bukti keaktifan guru mengikuti kegiatan pengembangan diri\n3. Sertifikat pelatihan/seminar/workshop dan sejenisnya",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "B.2",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap absensi guru di KKG/MGMP/workshop",
            "penjelasan": "Tabel rekap seluruh guru yang mengikuti kegiatan peningkatan kompetensi baik daring maupun luring.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-pelatihan-guru.xlsx"
          },
          {
            "no": 2,
            "judul": "Bukti keaktifan guru (foto/tangkapan layar)",
            "penjelasan": "Foto kegiatan luring atau screenshot kehadiran Zoom/Meet saat guru mengikuti pelatihan.",
            "wajib": false,
            "tipe": "panduan"
          },
          {
            "no": 3,
            "judul": "Sertifikat pelatihan / seminar / workshop",
            "penjelasan": "Scan sertifikat peserta. Jika banyak guru, gabungkan beberapa sertifikat menjadi 1 PDF (maks 2 MB).",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sertifikat-pelatihan.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam 2 semester terakhir, 90%-100% guru secara aktif mengikuti kegiatan KKG/MGMP atau kegiatan sejenis pelatihan/workshop dalam rangka peningkatan kompetensi"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam 2 semester terakhir, 80%-<90% guru secara aktif mengikuti kegiatan KKG/MGMP atau kegiatan sejenis pelatihan/workshop dalam rangka peningkatan kompetensi"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam 2 semester terakhir, 70%-<80% guru secara aktif mengikuti kegiatan KKG/MGMP atau kegiatan sejenis pelatihan/workshop dalam rangka peningkatan kompetensi"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam 2 semester terakhir, kurang dari 70% guru secara aktif mengikuti kegiatan KKG/MGMP atau kegiatan sejenis pelatihan/workshop dalam rangka peningkatan kompetensi"
          }
        ]
      },
      {
        "kode": "10",
        "tahun": 2025,
        "urutan": "3",
        "pertanyaan": "Kepala Madrasah membuat perencanaan program peningkatan mutu pembelajaran bagi guru",
        "kategori": "B",
        "keterangan": "Budaya melakukan pengembangan diri bagi guru dan tenaga kependidikan",
        "bobot": 4,
        "bukti": "1. Dokumen perencanaan madrasah (RKA K/L atau RKAM)\n2. Daftar guru yang akan mengikuti program peningkatan mutu pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "B.3",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Dokumen perencanaan madrasah (RKA K/L atau RKAM)",
            "penjelasan": "Cukup unggah halaman RKAM yang menampilkan rencana kegiatan peningkatan mutu guru beserta alokasi biayanya.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-rkam.pdf"
          },
          {
            "no": 2,
            "judul": "Daftar guru peserta program peningkatan mutu",
            "penjelasan": "Daftar nama guru yang direncanakan mengikuti pelatihan/bimtek dalam tahun anggaran berjalan.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-guru-peningkatan-mutu.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam satu tahun anggaran, 80-100% guru direncanakan mengikuti program peningkatan mutu"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam satu tahun anggaran, 65 s.d. < 80% guru direncanakan mengikuti program peningkatan mutu"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam satu tahun anggaran, 50 s.d. < 65% guru direncanakan mengikuti program peningkatan mutu"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam satu tahun anggaran, kurang dari 50% guru direncanakan mengikuti program peningkatan mutu"
          }
        ]
      },
      {
        "kode": "11",
        "tahun": 2025,
        "urutan": "4",
        "pertanyaan": "Tenaga kependidikan di madrasah aktif mengikuti kegiatan sejenis pelatihan/workshop/bimtek dalam rangka peningkatan kompetensi dan keterampilan baik secara daring maupun luring",
        "kategori": "B",
        "keterangan": "Budaya melakukan pengembangan diri bagi guru dan tenaga kependidikan",
        "bobot": 3,
        "bukti": "1. Daftar undangan atau surat dari penyelenggara kegiatan\n2. Bukti keikutsertaan pelatihan/workshop/bintek dalam bentuk sertifikat",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "B.4",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Surat undangan pelatihan / bimtek tendik",
            "penjelasan": "Surat undangan dari penyelenggara kegiatan peningkatan kompetensi tenaga kependidikan (TU, operator, pustakawan, dll.).",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-undangan-pelatihan.pdf"
          },
          {
            "no": 2,
            "judul": "Sertifikat pelatihan / workshop / bimtek tendik",
            "penjelasan": "Scan sertifikat keikutsertaan tenaga kependidikan dalam 2 semester terakhir.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sertifikat-pelatihan.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Dalam 2 semester terakhir, 80% s.d. 100% tenaga kependidikan mengikuti kegiatan pelatihan/workshop/bimtek dalam rangka peningkatan kompetensi dan keterampilan teknis"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Dalam 2 semester terakhir, 65% s.d. < 80% tenaga kependidikan mengikuti kegiatan pelatihan/workshop/bimtek dalam rangka peningkatan kompetensi dan keterampilan teknis"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Dalam 2 semester terakhir, 50% s.d. < 65% tenaga kependidikan mengikuti kegiatan pelatihan/workshop/bimtek dalam rangka peningkatan kompetensi dan keterampilan teknis"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Dalam 2 semester terakhir, kurang dari 50% tenaga kependidikan mengikuti kegiatan pelatihan/workshop/bimtek dalam rangka peningkatan kompetensi dan keterampilan teknis"
          }
        ]
      }
    ],
    "totalBobot": 14
  },
  {
    "kode": "C",
    "tahun": 2025,
    "urutan": 3,
    "nama": "Proses Pembelajaran",
    "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
    "created_by": null,
    "updated_by": null,
    "created_at": "2025-07-08T14:47:46.255Z",
    "updated_at": "2025-07-08T14:47:46.255Z",
    "instrumen": [
      {
        "kode": "12",
        "tahun": 2025,
        "urutan": "1",
        "pertanyaan": "Guru mengembangkan Perangkat Pembelajaran sesuai ketentuan yang berlaku (Prota, Prosem, RPP, Media, dsb.)",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 4,
        "bukti": "1. Rekapitulasi Hasil penilaian kepala madrasah\n2. Perangkat pembelajaran dari guru\n3. Daftar guru yang menyusun Perangkat Pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.1",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Rekap hasil penilaian kepala madrasah",
            "penjelasan": "Rekap pemeriksaan kelengkapan perangkat pembelajaran guru oleh kepala madrasah.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-penilaian-perangkat.xlsx"
          },
          {
            "no": 2,
            "judul": "Contoh perangkat pembelajaran guru",
            "penjelasan": "Unggah sampel Prota, Prosem, RPP/Modul Ajar, atau media ajar dari perwakilan guru dalam bentuk PDF (maks 2 MB).",
            "wajib": true,
            "tipe": "panduan"
          },
          {
            "no": 3,
            "judul": "Daftar guru penyusun perangkat pembelajaran",
            "penjelasan": "Tabel nama guru beserta centang kelengkapan perangkat (bisa digabung dengan template poin 1).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-penilaian-perangkat.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% guru telah mengembangkan perangkat pembelajaran sesuai ketentuan yang berlaku (Prota, Prosem, RPP, Media, dsb.)"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% guru telah mengembangkan perangkat pembelajaran sesuai ketentuan yang berlaku (Prota, Prosem, RPP, Media, dsb.)"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru telah mengembangkan perangkat pembelajaran sesuai ketentuan yang berlaku (Prota, Prosem, RPP, Media, dsb.)"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru telah mengembangkan perangkat pembelajaran sesuai ketentuan yang berlaku (Prota, Prosem, RPP, Media, dsb.)"
          }
        ]
      },
      {
        "kode": "13",
        "tahun": 2025,
        "urutan": "2",
        "pertanyaan": "Guru menggunakan metode pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 4,
        "bukti": "1. Hasil penilaian kepala madrasah\n2. Laporan Hasil wawancara TPM dengan siswa\n3. Rekapitulasi daftar guru yang menggunakan ragam metode pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.2",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Hasil penilaian kepala madrasah (metode ajar)",
            "penjelasan": "Catatan/rekap hasil pemantauan variasi metode pembelajaran yang digunakan guru di kelas.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-metode-pembelajaran.xlsx"
          },
          {
            "no": 2,
            "judul": "Laporan hasil wawancara TPM dengan siswa",
            "penjelasan": "Ringkasan wawancara singkat TPM dengan perwakilan siswa tentang variasi cara mengajar guru.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Daftar guru yang menggunakan ragam metode",
            "penjelasan": "Rekap nama guru dan metode yang diterapkan (ceramah, diskusi, demonstrasi, simulasi, dll.).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-metode-pembelajaran.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Lebih dari 90% guru telah menggunakan metode pembelajaran yang bervariasi sesuai dengan karakteristik siswa dan materi pembelajaran melalui ceramah, demonstrasi, diskusi, belajar mandiri, simulasi, curah pendapat, studi kasus, seminar, tutorial, deduktif, dan induktif"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-90% guru telah menggunakan metode pembelajaran yang bervariasi sesuai dengan karakteristik siswa dan materi pembelajaran melalui ceramah, demonstrasi, diskusi, belajar mandiri, simulasi, curah pendapat, studi kasus, seminar, tutorial, deduktif, dan induktif"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru telah menggunakan metode pembelajaran yang bervariasi sesuai dengan karakteristik siswa dan materi pembelajaran melalui ceramah, demonstrasi, diskusi, belajar mandiri, simulasi, curah pendapat, studi kasus, seminar, tutorial, deduktif, dan induktif"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru telah menggunakan metode pembelajaran sesuai dengan karakteristik siswa dan materi pembelajaran melalui ceramah, demonstrasi, diskusi, belajar mandiri, simulasi, curah pendapat, studi kasus, seminar, tutorial, deduktif, dan induktif"
          }
        ]
      },
      {
        "kode": "14",
        "tahun": 2025,
        "urutan": "3",
        "pertanyaan": "Guru menggunakan media pembelajaran (termasuk media berbasis TIK) yang sesuai karakteristik siswa dan materi pembelajaran",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 3,
        "bukti": "1. Hasil penilaian kepala madrasah\n2. Laporan Hasil wawancara TPM dengan guru dan siswa\n3. Rekapitulasi daftar guru yang menggunakan media pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.3",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Hasil penilaian kepala madrasah (media ajar)",
            "penjelasan": "Rekap hasil pemantauan penggunaan media pembelajaran cetak maupun digital/TIK oleh guru.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-media-pembelajaran.xlsx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru & siswa",
            "penjelasan": "Ringkasan hasil wawancara TPM terkait kesesuaian media pembelajaran dengan materi.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Daftar guru pengguna media pembelajaran",
            "penjelasan": "Tabel nama guru beserta jenis media non-digital dan digital yang digunakan (template sama dengan poin 1).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-media-pembelajaran.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% guru menggunakan media pembelajaran yang sesuai dengan karakteristik siswa dan materi pembelajaran"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% guru menggunakan media pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru menggunakan media pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru menggunakan media pembelajaran yang sesuai karakteristik siswa dan materi pembelajaran"
          }
        ]
      },
      {
        "kode": "15",
        "tahun": 2025,
        "urutan": "4",
        "pertanyaan": "Guru melakukan penilaian otentik dalam proses pembelajaran",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 3,
        "bukti": "1. Catatan hasil supervisi kepala madrasah\n2. Laporan Hasil wawancara TPM dengan guru dan siswa\n3. Daftar guru yang melakukan penilaian otentik dalam proses pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.4",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Catatan hasil supervisi kepala madrasah",
            "penjelasan": "Ringkasan temuan supervisi terkait pelaksanaan penilaian otentik (sikap, pengetahuan, keterampilan).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-supervisi.docx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru & siswa",
            "penjelasan": "Hasil wawancara singkat tentang bagaimana guru menilai proses dan hasil belajar siswa.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Daftar guru pelaku penilaian otentik",
            "penjelasan": "Rekap guru yang melakukan penilaian aspek sikap, pengetahuan, dan keterampilan secara utuh.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-penilaian-otentik.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% guru melakukan penilaian otentik, yaitu menilai kesiapan siswa, proses, dan hasil belajar secara utuh sehingga akan menggambarkan kapasitas, gaya, dan perolehan belajar siswa yang mampu menghasilkan dampak instruksional pada aspek pengetahuan, ketrampilan dan dampak pengiring pada aspek sikap"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% guru melakukan penilaian otentik, yaitu menilai kesiapan siswa, proses, dan hasil belajar secara utuh sehingga akan menggambarkan kapasitas, gaya, dan perolehan belajar siswa yang mampu menghasilkan dampak instruksional pada aspek pengetahuan, ketrampilan dan dampak pengiring pada aspek sikap"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru melakukan penilaian otentik, yaitu menilai kesiapan siswa, proses, dan hasil belajar secara utuh sehingga akan menggambarkan kapasitas, gaya, dan perolehan belajar siswa yang mampu menghasilkan dampak instruksional pada aspek pengetahuan, ketrampilan dan dampak pengiring pada aspek sikap"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru melakukan penilaian otentik, yaitu menilai kesiapan siswa, proses, dan hasil belajar secara utuh sehingga akan menggambarkan kapasitas, gaya, dan perolehan belajar siswa yang mampu menghasilkan dampak instruksional pada aspek pengetahuan, ketrampilan dan dampak pengiring pada aspek sikap"
          }
        ]
      },
      {
        "kode": "16",
        "tahun": 2025,
        "urutan": "5",
        "pertanyaan": "Guru melakukan penilaian terhadap siswa",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 4,
        "bukti": "1. Daftar nilai PH, PTS dan PAS\n2. Daftar catatan guru atas penilaian individu siswa\n3. Rekapitulasi Hasil penilaian kepala madrasah terhadap guru guru yang melakukan penilaian, pengamatan dan penugasan ke siswa",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.5",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar nilai PH, PTS, dan PAS",
            "penjelasan": "Rekap nilai penilaian harian, tengah semester, dan akhir semester (cukup unggah sampel perwakilan mapel/kelas).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-nilai-ph-pts-pas.xlsx"
          },
          {
            "no": 2,
            "judul": "Catatan guru atas penilaian individu siswa",
            "penjelasan": "Kolom catatan perkembangan, pengamatan sikap, atau penugasan per siswa.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-nilai-ph-pts-pas.xlsx"
          },
          {
            "no": 3,
            "judul": "Rekap penilaian kepala madrasah terhadap guru",
            "penjelasan": "Ringkasan pemantauan kepala madrasah atas kelengkapan penilaian & penugasan guru.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-supervisi.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% guru melaksanakan penilaian hasil belajar dalam bentuk: (1) PH, PTS dan PAS, (2) pengamatan, dan (3) penugasan kepada seluruh siswa"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% guru melaksanakan penilaian hasil belajar dalam bentuk: (1) PH, PTS dan PAS, (2) pengamatan, dan (3) penugasan kepada seluruh siswa"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru melaksanakan penilaian hasil belajar dalam bentuk: (1) PH, PTS dan PAS, (2) pengamatan, dan (3) penugasan kepada seluruh siswa"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru melaksanakan penilaian hasil belajar dalam bentuk: (1) PH, PTS dan PAS, (2) pengamatan, dan (3) penugasan kepada seluruh siswa"
          }
        ]
      },
      {
        "kode": "17",
        "tahun": 2025,
        "urutan": "6",
        "pertanyaan": "Guru memanfaatkan hasil penilaian untuk perencanaan program remedial, pengayaan dan perbaikan proses pembelajaran",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 4,
        "bukti": "1. Dokumen perencanaan program remedial, pengayaan, pelayanan konseling dan perbaikan proses pembelajar dari setiap guru\n2. Laporan Hasil wawancara TPM dengan guru dan siswa",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.6",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Dokumen rencana remedial, pengayaan & konseling",
            "penjelasan": "Dokumen perencanaan tindak lanjut hasil penilaian untuk siswa yang butuh bantuan maupun pengayaan.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/program-remedial-pengayaan.docx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru & siswa",
            "penjelasan": "Catatan wawancara TPM bahwa hasil ulangan benar-benar dipakai untuk perbaikan belajar.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% guru memanfaatkan hasil penilaian untuk merencanakan program remedial, pengayaan, dan pelayanan konseling. Selain itu, hasil penilaian dimanfaatkan sebagai bahan untuk memperbaiki proses pembelajaran sesuai Standar Penilaian Pendidikan"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% guru memanfaatkan hasil penilaian untuk merencanakan program remedial, pengayaan, dan pelayanan konseling. Selain itu, hasil penilaian dimanfaatkan sebagai bahan untuk memperbaiki proses pembelajaran sesuai Standar Penilaian Pendidikan"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% guru memanfaatkan hasil penilaian untuk merencanakan program remedial, pengayaan, dan pelayanan konseling. Selain itu, hasil penilaian dimanfaatkan sebagai bahan untuk memperbaiki proses pembelajaran sesuai Standar Penilaian Pendidikan"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% guru memanfaatkan hasil penilaian untuk merencanakan program remedial, pengayaan, dan pelayanan konseling. Selain itu, hasil penilaian dimanfaatkan sebagai bahan untuk memperbaiki proses pembelajaran sesuai Standar Penilaian Pendidikan"
          }
        ]
      },
      {
        "kode": "18",
        "tahun": 2025,
        "urutan": "7",
        "pertanyaan": "Madrasah menyelenggarakan kegiatan remedial dan/atau pengayaan secara rutin",
        "kategori": "C",
        "keterangan": "Budaya guru melakukan penyiapan, pelaksanaan dan penilaian atas proses pembelajaran",
        "bobot": 3,
        "bukti": "1. Jadwal kegiatan remedial dan/atau pengayaan dalam 2 semester terakhir\n2. Daftar peserta remedial dan kehadirannya\n3. Daftar peserta pengayaan dan kehadirannya",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "C.7",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Jadwal kegiatan remedial & pengayaan",
            "penjelasan": "Jadwal pelaksanaan remedial dan/atau pengayaan selama 2 semester terakhir.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/program-remedial-pengayaan.docx"
          },
          {
            "no": 2,
            "judul": "Daftar peserta remedial & kehadirannya",
            "penjelasan": "Daftar siswa yang mengikuti remedial beserta nilai awal, nilai akhir, dan tanda tangan kehadiran.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/program-remedial-pengayaan.docx"
          },
          {
            "no": 3,
            "judul": "Daftar peserta pengayaan & kehadirannya",
            "penjelasan": "Daftar siswa yang mengikuti kegiatan pengayaan beserta kehadirannya.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/program-remedial-pengayaan.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 2 semester terakhir, madrasah menyelenggarakan kegiatan remedial dan/atau pengayaan secara rutin sesuai jadwal yang ditetapkan\n95%-100% siswa mengikuti remedial dan/atau pengayaan sesuai jadwal"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 2 semester terakhir, madrasah menyelenggarakan kegiatan remedial dan/atau pengayaan secara rutin sesuai jadwal yang ditetapkan\n80%-<90% siswa mengikuti remedial dan/atau pengayaan sesuai jadwal"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 2 semester terakhir, madrasah menyelenggarakan kegiatan remedial dan/atau pengayaan secara rutin sesuai jadwal yang ditetapkan\nKurang dari 80% siswa mengikuti remedial dan/atau pengayaan sesuai jadwal"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 2 semester terakhir, madrasah tidak menyelenggarakan kegiatan remedial dan/atau pengayaan sesuai jadwal"
          }
        ]
      }
    ],
    "totalBobot": 25
  },
  {
    "kode": "D",
    "tahun": 2025,
    "urutan": 4,
    "nama": "Sarana dan Prasarana",
    "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
    "created_by": null,
    "updated_by": null,
    "created_at": "2025-07-08T14:47:46.255Z",
    "updated_at": "2025-07-08T14:47:46.255Z",
    "instrumen": [
      {
        "kode": "19",
        "tahun": 2025,
        "urutan": "1",
        "pertanyaan": "Madrasah menyediakan Buku teks dan bacaan, baik cetak maupun digital",
        "kategori": "D",
        "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
        "bobot": 3,
        "bukti": "1. Daftar buku teks dalam bentuk cetakan dan/atau digital di madrasah\n2. Daftar buku bacaan dalam bentuk cetakan dan/atau digital di madrasah",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "D.1",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar buku teks (cetak & digital)",
            "penjelasan": "Inventaris seluruh buku teks mata pelajaran yang dimiliki madrasah (cetak maupun e-book).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-buku.xlsx"
          },
          {
            "no": 2,
            "judul": "Daftar buku bacaan (cetak & digital)",
            "penjelasan": "Inventaris buku bacaan umum/keagamaan/pengayaan (sheet kedua pada template inventaris buku).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-buku.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Semua buku teks dan bacaan mata pelajaran dalam bentuk cetakan dan/atau digital tersedia di madrasah"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "90%-<100% buku teks dan bacaan mata pelajaran dalam bentuk cetakan dan/atau digital tersedia di madrasah"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "80%-<90% buku teks dan bacaan mata pelajaran dalam bentuk cetakan dan/atau digital tersedia di madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 80% buku teks dan bacaan mata pelajaran dalam bentuk cetakan dan/atau digital tersedia di madrasah"
          }
        ]
      },
      {
        "kode": "20",
        "tahun": 2025,
        "urutan": "2",
        "pertanyaan": "Madrasah menyediakan Media/alat peraga/alat bantu proses pembelajaran dalam bentuk non-digital",
        "kategori": "D",
        "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
        "bobot": 3,
        "bukti": "1. Daftar media/alat peraga/alat bantu proses pembelajaran non-digital yang tersedia di madrasah",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "D.2",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar media & alat peraga non-digital",
            "penjelasan": "Inventaris alat peraga fisik seperti globe, peta, torso, alat lab, kartu belajar, beserta kondisinya.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-media-non-digital.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% media/alat peraga/alat bantu proses pembelajaran non-digital tersedia di madrasah"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% media/alat peraga/alat bantu proses pembelajaran non-digital tersedia di madrasah"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% media/alat peraga/alat bantu proses pembelajaran non-digital tersedia di madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% media/alat peraga/alat bantu proses pembelajaran non-digital tersedia di madrasah"
          }
        ]
      },
      {
        "kode": "21",
        "tahun": 2025,
        "urutan": "3",
        "pertanyaan": "Madrasah menyediakan Media/alat peraga/alat bantu proses pembelajaran dalam bentuk digital",
        "kategori": "D",
        "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
        "bobot": 3,
        "bukti": "1. Daftar inventaris media berbasis TIK yang tersedia di madrasah (Perangkat lunak, laman web yang tersedia, dst.)\n2. Tangkapan Layar (Capture) tampilan perangkat lunak dan laman web",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "D.3",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar inventaris media berbasis TIK",
            "penjelasan": "Daftar perangkat lunak, aplikasi, platform e-learning, atau situs web belajar yang digunakan madrasah.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-media-digital.xlsx"
          },
          {
            "no": 2,
            "judul": "Tangkapan layar perangkat lunak / web",
            "penjelasan": "Screenshot tampilan aplikasi atau halaman web pembelajaran yang aktif dipakai (JPG/PNG/PDF).",
            "wajib": true,
            "tipe": "panduan"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "90%-100% media/alat peraga/alat bantu proses pembelajaran digital tersedia di madrasah"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "80%-<90% media/alat peraga/alat bantu proses pembelajaran digital tersedia di madrasah"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "70%-<80% media/alat peraga/alat bantu proses pembelajaran digital tersedia di madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 70% media/alat peraga/alat bantu proses pembelajaran digital tersedia di madrasah"
          }
        ]
      },
      {
        "kode": "22",
        "tahun": 2025,
        "urutan": "4",
        "pertanyaan": "Guru menggunakan buku teks dalam bentuk cetakan dan/atau digital dalam proses pembelajaran",
        "kategori": "D",
        "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
        "bobot": 3,
        "bukti": "1. Daftar buku teks/digital yang digunakan guru\n2. Laporan Hasil wawancara TPM dengan guru\n3. Rekapitulasi daftar guru yang menggunakan buku teks atau buku digital dalam proses pembelajaran",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "D.4",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar buku teks/digital yang digunakan guru",
            "penjelasan": "Inventaris buku pegangan guru (cetak maupun e-book) per mata pelajaran.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-buku.xlsx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru",
            "penjelasan": "Catatan singkat konfirmasi TPM bahwa guru aktif memakai buku teks/digital saat mengajar.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Rekap guru pengguna buku teks/digital",
            "penjelasan": "Daftar guru yang menggunakan buku teks atau digital (dapat ditambahkan kolom di template inventaris buku).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-buku.xlsx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "100% guru menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "95%-<100% guru menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "90%-<95% guru menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 90% guru menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          }
        ]
      },
      {
        "kode": "23",
        "tahun": 2025,
        "urutan": "5",
        "pertanyaan": "Siswa menggunakan buku teks dalam bentuk cetakan dan/atau digital dalam proses pembelajaran",
        "kategori": "D",
        "keterangan": "Budaya madrasah menyediakan sarana belajar untuk guru dan siswa",
        "bobot": 3,
        "bukti": "1. Daftar buku teks yang dimiliki siswa\n2. Laporan Hasil wawancara TPM dengan guru\n3. Laporan Hasil wawancara TPM dengan siswa",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "D.5",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar buku teks yang dimiliki/dipakai siswa",
            "penjelasan": "Daftar ketersediaan buku teks cetak atau digital yang digunakan siswa di kelas.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/inventaris-buku.xlsx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru",
            "penjelasan": "Konfirmasi dari guru terkait penggunaan buku teks oleh siswa dalam pembelajaran.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Laporan wawancara TPM dengan siswa",
            "penjelasan": "Konfirmasi langsung dari perwakilan siswa bahwa buku teks tersedia dan dipakai belajar.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "100% siswa menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "90%-<100% siswa menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "80%-<90% siswa menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Kurang dari 80% siswa menggunakan buku teks dan/atau buku digital dalam proses pembelajaran"
          }
        ]
      }
    ],
    "totalBobot": 15
  },
  {
    "kode": "E",
    "tahun": 2025,
    "urutan": 5,
    "nama": "Pembiayaan",
    "keterangan": "Budaya madrasah melakukan pengelolaan anggaran yang transparan dan berorientasi pada peningkatan mutu",
    "created_by": null,
    "updated_by": null,
    "created_at": "2025-07-08T14:47:46.255Z",
    "updated_at": "2025-07-08T14:47:46.255Z",
    "instrumen": [
      {
        "kode": "24",
        "tahun": 2025,
        "urutan": "1",
        "pertanyaan": "Madrasah menggunakan aplikasi EDM dan e-RKAM dalam menyusun perencanaan kegiatan dan melakukan pengelolaan keuangan madrasah",
        "kategori": "E",
        "keterangan": "Budaya madrasah melakukan pengelolaan anggaran yang transparan dan berorientasi pada peningkatan mutu",
        "bobot": 4,
        "bukti": "1. Daftar hadir pertemuan dalam rangka penyusunan EDM dan RKAM\n2. Laporan hasil wawancara TPM dengan guru, tenaga kependidikan, komite madrasah dan yayasan (bagi madrasah swasta)\n3. Tangkapan layar (Capture) hasil pengisian aplikasi EDM dan e-RKAM",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "E.1",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Daftar hadir rapat penyusunan EDM & RKAM",
            "penjelasan": "Absensi rapat yang melibatkan guru, tendik, komite madrasah, dan yayasan (khusus madrasah swasta).",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/daftar-hadir-rapat.xlsx"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM terkait EDM & RKAM",
            "penjelasan": "Catatan wawancara TPM dengan guru, tendik, komite, dan yayasan mengenai keterlibatan penyusunan.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Tangkapan layar aplikasi EDM & e-RKAM",
            "penjelasan": "Screenshot dashboard aplikasi resmi EDM dan e-RKAM Kemenag yang menampilkan nama madrasah dan status pengisian.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-tangkapan-layar-edm-erkam.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Perencanaan dan pengelolaan keuangan telah disusun menggunakan aplikasi EDM dan e-RKAM dan disahkan oleh kepala madrasah, dan dalam penyusunan EDM dan RKAM melibatkan guru, tenaga kependidikan, komite madrasah dan yayasan (bagi madrasah swasta)"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Perencanaan dan pengelolaan keuangan telah disusun menggunakan aplikasi EDM dan e-RKAM dan disahkan oleh kepala madrasah, dan dalam penyusunan EDM dan RKAM melibatkan guru, tenaga kependidikan, tetapi tidak melibatkan komite madrasah dan yayasan (bagi madrasah swasta)"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Perencanaan dan pengelolaan keuangan telah disusun menggunakan aplikasi EDM dan e-RKAM dan disahkan oleh kepala madrasah, dan dalam penyusunan EDM, madrasah tidak melibatkan guru, tenaga kependidikan dan komite madrasah dan yayasan (bagi madrasah swasta)"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Perencanaan dan pengelolaan keuangan belum disusun menggunakan aplikasi EDM dan e-RKAM"
          }
        ]
      },
      {
        "kode": "25",
        "tahun": 2025,
        "urutan": "2",
        "pertanyaan": "Madrasah menyediakan bantuan biaya bagi guru dan tenaga kependidikan untuk mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah",
        "kategori": "E",
        "keterangan": "Budaya madrasah melakukan pengelolaan anggaran yang transparan dan berorientasi pada peningkatan mutu",
        "bobot": 3,
        "bukti": "1. Laporan penggunaan dana madrasah\n2. Laporan hasil wawancara TPM dengan guru dan tenaga kependidikan\n3. Rekapitulasi daftar guru dan tenaga kependidikan yang memperoleh bantuan untuk kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah\n4. Sertifikat dan laporan guru dan tenaga kependidikan yang mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "E.2",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Laporan penggunaan dana madrasah",
            "penjelasan": "Potongan laporan realisasi/LPJ yang memuat pos biaya pengembangan kapasitas guru & tendik.",
            "wajib": true,
            "tipe": "panduan"
          },
          {
            "no": 2,
            "judul": "Laporan wawancara TPM dengan guru & tendik",
            "penjelasan": "Konfirmasi dari PTK bahwa madrasah memberikan bantuan biaya saat mengikuti pelatihan di luar madrasah.",
            "wajib": false,
            "tipe": "template",
            "template_url": "/templates/edm/laporan-wawancara-tpm.docx"
          },
          {
            "no": 3,
            "judul": "Rekap penerima bantuan biaya penguatan kapasitas",
            "penjelasan": "Tabel daftar nama guru/tendik, nama kegiatan, nominal bantuan, dan sumber dananya.",
            "wajib": true,
            "tipe": "template",
            "template_url": "/templates/edm/rekap-bantuan-biaya-ptk.xlsx"
          },
          {
            "no": 4,
            "judul": "Sertifikat & laporan PTK peserta kegiatan",
            "penjelasan": "Scan sertifikat atau laporan singkat guru/tendik yang telah mengikuti pelatihan di luar madrasah.",
            "wajib": false,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-sertifikat-pelatihan.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Madrasah menyediakan bantuan biaya bagi 90%-100% guru dan tenaga kependidikan yang mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Madrasah menyediakan bantuan biaya kepada 80%-<90% guru dan tenaga kependidikan yang mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Madrasah menyediakan bantuan biaya kepada 70%-<80% guru dan tenaga kependidikan yang mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Madrasah menyediakan bantuan biaya kepada kurang dari 70% guru dan tenaga kependidikan yang mengikuti kegiatan penguatan kapasitas yang dilaksanakan di luar madrasah"
          }
        ]
      },
      {
        "kode": "26",
        "tahun": 2025,
        "urutan": "3",
        "pertanyaan": "Madrasah telah membuat laporan keuangan dan dilaporkan kepada orang tua siswa/masyarakat",
        "kategori": "E",
        "keterangan": "Budaya madrasah melakukan pengelolaan anggaran yang transparan dan berorientasi pada peningkatan mutu",
        "bobot": 3,
        "bukti": "1. Tangkapan layar (Capture) bukti penyampaian laporan keuangan jika disampaikan dalam bentuk elektronik\n2. Dokumentasi (foto/tanda terima/tanda kirim) penyerahan dokumen fisik",
        "bukti_note": "",
        "upload_text": "",
        "kode_soal": "E.3",
        "bukti_items": [
          {
            "no": 1,
            "judul": "Tangkapan layar penyampaian laporan elektronik",
            "penjelasan": "Screenshot pengiriman laporan keuangan melalui grup WhatsApp komite/ortu, email, atau website madrasah.",
            "wajib": true,
            "tipe": "panduan"
          },
          {
            "no": 2,
            "judul": "Dokumentasi penyerahan dokumen fisik",
            "penjelasan": "Foto penyerahan laporan keuangan ke komite, foto tempel papan pengumuman, atau tanda terima tertulis.",
            "wajib": true,
            "tipe": "contoh",
            "contoh_url": "/templates/edm/contoh/contoh-tanda-terima-lapkeu.pdf"
          }
        ],
        "pilihan": [
          {
            "kode": "4",
            "nama": "Tingkat 4",
            "keterangan": "Selama 1 tahun terakhir, madrasah telah membuat laporan keuangan\nMadrasah menyampaikan laporan keuangan kepada orang tua siswa melalui komite madrasah dan masyarakat dalam bentuk elektronik maupun dokumen fisik secara rutin"
          },
          {
            "kode": "3",
            "nama": "Tingkat 3",
            "keterangan": "Selama 1 tahun terakhir madrasah telah membuat laporan keuangan\nMadrasah menyampaikan laporan keuangan kepada orang tua siswa melalui komite madrasah"
          },
          {
            "kode": "2",
            "nama": "Tingkat 2",
            "keterangan": "Selama 1 tahun terakhir madrasah telah membuat laporan keuangan\nMadrasah tidak menyampaikan laporan keuangan kepada orang tua siswa melalui komite madrasah"
          },
          {
            "kode": "1",
            "nama": "Tingkat 1",
            "keterangan": "Selama 1 tahun terakhir madrasah belum membuat laporan keuangan"
          }
        ]
      }
    ],
    "totalBobot": 10
  }
];

export const EDM_BAGIAN_META = EDM_KATEGORI.map((k) => ({
  code: k.kode,
  name: `Bagian ${k.kode}: ${k.keterangan}`,
  title: k.keterangan,
  nama: k.nama,
  totalBobot: k.totalBobot,
  jumlahInstrumen: k.instrumen.length,
}));

export function getKategoriByKode(kode: string): EdmKategori | undefined {
  return EDM_KATEGORI.find((k) => k.kode === kode);
}

export function getAllInstrumen(): EdmInstrumen[] {
  const result: EdmInstrumen[] = [];
  for (const kat of EDM_KATEGORI) {
    result.push(...kat.instrumen);
  }
  return result;
}

export function getInstrumenByKategori(kategori: string): EdmInstrumen[] {
  const kat = getKategoriByKode(kategori);
  return kat ? kat.instrumen : [];
}

export function getInstrumenByKodeSoal(kodeSoal: string): EdmInstrumen | undefined {
  return getAllInstrumen().find((i) => i.kode_soal === kodeSoal);
}
