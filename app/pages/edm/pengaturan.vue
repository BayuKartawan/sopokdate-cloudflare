<template>
  <div class="page-layout px-4 sm:px-6 space-y-6 pt-6 pb-28 lg:pb-12 min-h-screen theme-bg">
    <!-- Header -->
    <PageHeader
      title="Pengaturan EDM"
      subtitle="Konfigurasi tahun anggaran, SK Tim Penjamin Mutu, dan pembagian guru penilai"
      :breadcrumbs="[
        { label: 'Beranda', to: '/' },
        { label: 'EDM' },
        { label: 'Pengaturan' },
      ]"
    >
      <template #actions>
        <!-- Tombol Setting Tahun Anggaran -->
        <BaseButton text="Tahun Anggaran" variant="secondary" size="sm" @click="showTahunSettingModal = true">
          <template #icon>
            <CalendarDays class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>

        <!-- Tombol Setting Juknis EDM -->
        <BaseButton text="Juknis EDM" variant="secondary" size="sm" @click="showJuknisModal = true">
          <template #icon>
            <FileText class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>

        <!-- Tombol Kelola Template & Contoh Bukti -->
        <BaseButton
          v-if="selectedTahunId"
          text="Template & Contoh"
          variant="secondary"
          size="sm"
          @click="openTemplateModal"
        >
          <template #icon>
            <Link2 class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </template>
        </BaseButton>

        <!-- Tombol Cetak Dokumen SK TPM -->
        <PrintButton :documentTitle="`SK TPM EDM ${selectedTahunLabel}`">
          <div class="flex flex-col items-center w-full bg-white text-black font-['Arial',sans-serif] text-[12pt]">
            <!-- PAGE 1 -->
            <div class="sk-page w-[210mm] min-h-[297mm] p-[15mm_20mm] bg-white text-black relative box-border">
              <KopSurat class="mb-4" />
              <div class="text-center my-4 uppercase space-y-0.5">
                <div class="tracking-wide">KEPUTUSAN</div>
                <div>KEPALA MADRASAH IBTIDA'IYAH NAHDLATUL WATHAN PENYENGGIR</div>
                <div class="my-0.5">NOMOR: {{ nomorSk }}</div>
                <div class="mt-2.5 tracking-wide">TENTANG</div>
                <div>PEMBENTUKAN TIM PENJAMIN MUTU MADRASAH (TPM)</div>
                <div>MADRASAH IBTIDA'IYAH NAHDLATUL WATHAN PENYENGGIR</div>
                <div>TAHUN ANGGARAN {{ tahunAnggaranVal }}</div>
                <div class="mt-3.5 tracking-wide">DENGAN RAHMAT TUHAN YANG MAHA ESA</div>
                <div class="mt-2.5">Kepala Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir</div>
              </div>

              <div class="flex items-start mb-1.5 text-justify">
                <div class="w-24 shrink-0 font-normal">Menimbang</div>
                <div class="w-4 shrink-0">:</div>
                <div class="flex-1 space-y-1">
                  <div class="flex items-start gap-1">
                    <span class="w-5 shrink-0">a.</span>
                    <span class="flex-1">bahwa untuk memastikan seluruh proses penyelenggaraan pendidikan telah sesuai
                      dengan standar mutu dan aturan yang telah ditetapkan;</span>
                  </div>
                  <div class="flex items-start gap-1">
                    <span class="w-5 shrink-0">b.</span>
                    <span class="flex-1">bahwa untuk dapat melakukan penjaminan mutu pendidikan dengan baik diperlukan
                      adanya Sistem Penjaminan Mutu di Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir;</span>
                  </div>
                  <div class="flex items-start gap-1">
                    <span class="w-5 shrink-0">c.</span>
                    <span class="flex-1">bahwa untuk maksud pada poin (b) tersebut di atas, perlu ditetapkan Tim
                      Penjamin Mutu Madrasah (TPM) Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir Tahun Anggaran {{
                      tahunAnggaranVal }};</span>
                  </div>
                  <div class="flex items-start gap-1">
                    <span class="w-5 shrink-0">d.</span>
                    <span class="flex-1">bahwa berdasarkan pertimbangan sebagaimana dimaksud pada poin (b) dan poin
                      (c) di atas perlu ditetapkan dengan Surat Keputusan Kepala Madrasah;</span>
                  </div>
                </div>
              </div>

              <div class="flex items-start mt-2 text-justify">
                <div class="w-24 shrink-0 font-normal">Mengingat</div>
                <div class="w-4 shrink-0">:</div>
                <div class="flex-1 space-y-1">
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">1.</span><span class="flex-1">Undang
                      – Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;</span></div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">2.</span><span
                      class="flex-1">Peraturan Pemerintah Nomor 19 Tahun 2005 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 32 Tahun 2015 dan Nomor 13 Tahun 2015 tentang Perubahan kedua Peraturan Pemerintah Nomor 19 Tahun 2005 Tentang Standar Nasional Pendidikan;</span></div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">3.</span><span
                      class="flex-1">Peraturan Pemerintah Nomor 17 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 66 Tahun 2010 tentang Pengelolaan dan Penyelenggaraan Pendidikan;</span>
                  </div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">4.</span><span
                      class="flex-1">Permendikbud Nomor 22 Tahun 2016 tentang Standar Proses Pendidikan Dasar dan Menengah;</span></div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">5.</span><span
                      class="flex-1">Permendikbud Nomor 23 Tahun 2016 tentang Standar Penilaian Pendidikan;</span></div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">6.</span><span
                      class="flex-1">Permendikbud Nomor 28 Tahun 2016 tentang Sistem Penjaminan Mutu Pendidikan Dasar dan Menengah;</span></div>
                </div>
              </div>
            </div>

            <!-- PAGE 2 -->
            <div class="sk-page w-[210mm] min-h-[297mm] p-[15mm_20mm] bg-white text-black relative box-border">
              <div class="flex items-start text-justify mb-4">
                <div class="w-24 shrink-0"></div>
                <div class="w-4 shrink-0"></div>
                <div class="flex-1 space-y-1">
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">7.</span><span
                      class="flex-1">Peraturan Menteri Agama No 90 Tahun 2013 Tentang penyelenggaraan Pendidikan madrasah sebagaimana telah diubah dengan PMA No. 60 Tahun 2015;</span></div>
                  <div class="flex items-start gap-1"><span class="w-5 shrink-0">8.</span><span
                      class="flex-1">Peraturan Menteri Agama No 58 Tahun 2017 pasal 5 bahwa kepala madrasah bertanggung jawab Menyusun RKJM dan RKTM;</span>
                  </div>
                </div>
              </div>

              <div class="text-center uppercase my-4 tracking-wider font-bold">MEMUTUSKAN</div>

              <div class="space-y-2.5">
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">Menetapkan</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1 uppercase font-bold">KEPUTUSAN KEPALA MADRASAH IBTIDA'IYAH NAHDLATUL WATHAN
                    PENYENGGIR TENTANG TIM PENJAMIN MUTU MADRASAH (TPM) MADRASAH IBTIDA'IYAH NAHDLATUL WATHAN PENYENGGIR TAHUN
                    ANGGARAN {{ tahunAnggaranVal }}</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">PERTAMA</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Membentuk Tim Penjamin Mutu Madrasah (TPM)</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">KEDUA</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Nama – nama yang tercantum dalam lampiran surat keputusan ini sebagai Tim
                    Penjamin Mutu Madrasah (TPM) Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir;</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">KETIGA</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Tim Evaluasi Diri Madrasah dimaksud melaksanakan tugas – tugas sebagaimana
                    tertuang pada lampiran surat keputusan ini;</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">KEEMPAT</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Dalam melaksanakan tugasnya, Tim Penjamin Mutu Madrasah dimaksud bertanggung
                    jawab kepada Kepala Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir;</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">KELIMA</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Segala biaya yang timbul akibat Pelaksanaan Keputusan ini dibebankan pada
                    Rencana Kegiatan Anggaran Madrasah (RKAM) Tahun {{ tahunAnggaranVal }};</div>
                </div>
                <div class="flex items-start text-justify">
                  <div class="w-24 shrink-0 font-normal">KEENAM</div>
                  <div class="w-4 shrink-0">:</div>
                  <div class="flex-1">Keputusan ini mulai berlaku sejak tanggal ditetapkan dengan ketentuan apabila
                    dikemudian hari ternyata terdapat kekeliruan di dalam penetapannya akan diadakan perubahan dan perbaikan
                    sebagaimana mestinya;</div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4 items-start mt-8">
                <div class="text-left">
                  <div class="mb-1 font-normal">Tembusan:</div>
                  <ol class="space-y-0.5 pl-1 text-[11pt]">
                    <li class="flex items-start gap-1.5"><span class="shrink-0">1.</span><span>Kepala Kantor Kementerian Agama Kab/Kota Lombok Timur;</span></li>
                    <li class="flex items-start gap-1.5"><span class="shrink-0">2.</span><span>Ketua Yayasan Nurul Falah Penyenggir;</span></li>
                    <li class="flex items-start gap-1.5"><span class="shrink-0">3.</span><span>Pengawas Pembina;</span></li>
                    <li class="flex items-start gap-1.5"><span class="shrink-0">4.</span><span>Yang bersangkutan untuk diketahui dan dilaksanakan sebagaimana mestinya;</span></li>
                    <li class="flex items-start gap-1.5"><span class="shrink-0">5.</span><span>Arsip.</span></li>
                  </ol>
                </div>
                <div class="text-center">
                  <div>Ditetapkan di Penyenggir</div>
                  <div>pada tanggal {{ tanggalSk }}</div>
                  <div class="mt-2">Kepala Madrasah,</div>
                  <div class="my-2 flex justify-center">
                    <QrcodeVue :value="qrCodeText" :size="105" render-as="svg" />
                  </div>
                  <div class="font-bold">{{ namaKepala }}</div>
                </div>
              </div>
            </div>

            <!-- PAGE 3 -->
            <div class="sk-page w-[210mm] min-h-[297mm] p-[15mm_20mm] bg-white text-black relative box-border">
              <div class="mb-4 leading-relaxed">
                <div class="flex"><span class="w-24 shrink-0">Lampiran I</span><span
                    class="w-3 shrink-0">:</span><span>Keputusan Kepala Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir</span>
                </div>
                <div class="flex"><span class="w-24 shrink-0">Nomor</span><span class="w-3 shrink-0">:</span><span>{{ nomorSk }}</span></div>
                <div class="flex"><span class="w-24 shrink-0">Tanggal</span><span class="w-3 shrink-0">:</span><span>{{ tanggalSk }}</span></div>
                <div class="flex"><span class="w-24 shrink-0">Tentang</span><span class="w-3 shrink-0">:</span><span>Pembentukan Tim Penjamin Mutu Madrasah (TPM).</span></div>
              </div>
              <div class="text-center uppercase mb-6 leading-tight font-bold">
                <div>TIM PENJAMIN MUTU MADRASAH (TPM)</div>
                <div>TAHUN ANGGARAN {{ tahunAnggaranVal }}</div>
              </div>
              <div class="my-6">
                <table class="w-full border-collapse border border-black text-sm">
                  <thead>
                    <tr class="bg-gray-100 text-center border-b border-black font-bold">
                      <th class="border border-black px-3 py-2 w-12 text-center">No</th>
                      <th class="border border-black px-3 py-2 text-center">Nama</th>
                      <th class="border border-black px-3 py-2 text-center">Bagian</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="tpmTableData.length === 0">
                      <td colspan="3" class="border border-black px-3 py-4 text-center text-gray-500 italic">
                        Belum ada anggota tim yang ditambahkan
                      </td>
                    </tr>
                    <tr v-else v-for="item in tpmTableData" :key="item.no">
                      <td class="border border-black px-3 py-2 text-center">{{ item.no }}</td>
                      <td class="border border-black px-3 py-2 capitalize">{{ item.nama ? item.nama.toLowerCase() : '' }}</td>
                      <td class="border border-black px-3 py-2">{{ item.bagian }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="flex justify-end mt-12">
                <div class="text-center min-w-55">
                  <div>Kepala Madrasah,</div>
                  <div class="my-2 flex justify-center">
                    <QrcodeVue :value="qrCodeText" :size="105" render-as="svg" />
                  </div>
                  <div class="font-bold">{{ namaKepala }}</div>
                </div>
              </div>
            </div>

            <!-- PAGE 4 -->
            <div class="sk-page w-[210mm] min-h-[297mm] p-[15mm_20mm] bg-white text-black relative box-border">
              <div class="mb-4 leading-relaxed">
                <div class="flex"><span class="w-24 shrink-0">Lampiran II</span><span
                    class="w-3 shrink-0">:</span><span>Keputusan Kepala Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir</span>
                </div>
                <div class="flex"><span class="w-24 shrink-0">Nomor</span><span class="w-3 shrink-0">:</span><span>{{ nomorSk }}</span></div>
                <div class="flex"><span class="w-24 shrink-0">Tanggal</span><span class="w-3 shrink-0">:</span><span>{{ tanggalSk }}</span></div>
                <div class="flex"><span class="w-24 shrink-0">Tentang</span><span class="w-3 shrink-0">:</span><span>Pembentukan Tim Penjamin Mutu Madrasah (TPM).</span></div>
              </div>
              <div class="text-center uppercase mb-6 leading-tight font-bold">
                <div>Uraian tugas Tim Penjamin Mutu Madrasah (TPM)</div>
                <div>Madrasah Ibtida'iyah Nahdlatul Wathan Penyenggir</div>
              </div>
              <div class="space-y-2.5 text-justify leading-relaxed">
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">1.</span><span class="flex-1">TPM Melakukan analisis terhadap indikator pada setiap aspek budaya mutu madrasah</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">2.</span><span class="flex-1">TPM mengumpulkan data, informasi dan bukti fisik dari berbagai sumber yang relevan untuk dasar penilaian indikator yang ada dalam Instrumen</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">3.</span><span class="flex-1">TPM mendiskusikan dan menetapkan level setiap indikator berdasarkan data, informasi dan bukti fisik</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">4.</span><span class="flex-1">TPM dibantu oleh operator madrasah mengisi instrumen yang tersedia secara online berdasarkan data, informasi dan bukti fisik yang dikumpulkan</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">5.</span><span class="flex-1">TPM mengirim hasil pengisian EDM yang sudah disetujui oleh Kepala Madrasah</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">6.</span><span class="flex-1">TPM melakukan rapat penentuan rencana kegiatan sesuai dengan hasil isian pada EDM</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">7.</span><span class="flex-1">TPM melakukan distribusi penugasan penanggung jawab indikator dan penanggung jawab kegiatan</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">8.</span><span class="flex-1">TPM melakukan distribusi rencana pendanaan pengembangan dan operasional</span></div>
                <div class="flex items-start gap-1"><span class="w-5 shrink-0">9.</span><span class="flex-1">TPM Menyusun RKAM berdasarkan skala prioritas indikator yang belum memenuhi acuan yang ditetapkan</span></div>
              </div>
              <div class="flex justify-end mt-16">
                <div class="text-center min-w-55">
                  <div>Kepala Madrasah,</div>
                  <div class="my-2 flex justify-center">
                    <QrcodeVue :value="qrCodeText" :size="105" render-as="svg" />
                  </div>
                  <div class="font-bold">{{ namaKepala }}</div>
                </div>
              </div>
            </div>
          </div>
        </PrintButton>
      </template>
    </PageHeader>

    <!-- Loading -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 rounded-2xl border theme-border theme-bg-surface">
      <Loader2 class="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400 mb-2.5" />
      <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">Memuat data pengaturan EDM...</p>
    </div>

    <template v-else>
      <!-- Empty State: No Tahun -->
      <div v-if="listTahun.length === 0" class="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border theme-border theme-bg-surface">
        <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
          <CalendarDays class="w-7 h-7" />
        </div>
        <p class="font-bold text-base text-slate-900 dark:text-white mb-1">Belum Ada Tahun Anggaran</p>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5 max-w-md">
          Buat tahun anggaran EDM terlebih dahulu untuk memulai evaluasi diri madrasah.
        </p>
        <BaseButton text="Buat Tahun Anggaran" variant="primary" size="md" @click="showTahunSettingModal = true; showAddTahunForm = true;">
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </BaseButton>
      </div>

      <template v-if="selectedTahunId">
        <!-- Card Pengaturan Metadata SK -->
        <div class="rounded-2xl border theme-border theme-bg-surface p-5 sm:p-6 shadow-xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b theme-border">
            <h2 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Pengaturan Dokumen SK Tim Penjamin Mutu
            </h2>
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-mono">
              {{ selectedTahunLabel }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label class="block font-semibold mb-1.5 text-slate-700 dark:text-slate-300">Nomor SK Kepala Madrasah</label>
              <input
                v-model="nomorSk"
                class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="001/MI-B/087/I/2026"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1.5 text-slate-700 dark:text-slate-300">Tanggal Penetapan SK</label>
              <input
                v-model="tanggalSk"
                class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="1 Januari 2026"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1.5 text-slate-700 dark:text-slate-300">Nama Kepala Madrasah</label>
              <input
                v-model="namaKepala"
                class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="Nama Lengkap & Gelar"
              />
            </div>
          </div>
        </div>

        <!-- Section Title & Action Button Pembagian Bagian / Tim EDM -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Pembagian Tim Evaluator EDM (5 Budaya Mutu)
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kelompokkan guru penilai ke masing-masing bidang evaluasi mutu madrasah
            </p>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <!-- Status perubahan / tersimpan -->
            <span
              v-if="isDirty"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 animate-pulse"
            >
              <AlertCircle class="w-3.5 h-3.5" />
              Perubahan Belum Disimpan
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              Tersimpan
            </span>

            <!-- Tombol Simpan Pembagian Tim -->
            <BaseButton
              :text="isSaving ? 'Menyimpan...' : 'Simpan Pembagian'"
              variant="primary"
              size="md"
              title="Simpan pembagian guru ke dalam bagian EDM"
              :loading="isSaving"
              :disabled="isSaving || !isDirty"
              @click="handleSave"
            >
              <template #icon>
                <Save class="w-4 h-4" />
              </template>
            </BaseButton>
          </div>
        </div>

        <!-- 5 Bagian Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="b in localBagian"
            :key="b.nama_bagian"
            class="rounded-2xl border theme-border theme-bg-surface p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 transition-all flex flex-col justify-between"
          >
            <div>
              <!-- Header Bagian -->
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <span
                  class="inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs shrink-0"
                  :class="bagianColor(b.nama_bagian)"
                >
                  Bagian {{ b.nama_bagian }}
                </span>
                <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border theme-border">
                  {{ b.gtk_ids.length }} guru
                </span>
              </div>

              <!-- Judul Bagian -->
              <h3 class="text-xs sm:text-sm font-bold mb-3 leading-snug text-slate-900 dark:text-white">
                {{ getBagianTitle(b.nama_bagian) }}
              </h3>

              <!-- Daftar Anggota -->
              <div class="space-y-1.5 min-h-15 mb-3">
                <div
                  v-if="b.gtk_ids.length === 0"
                  class="flex flex-col items-center justify-center py-6 text-center rounded-xl border border-dashed theme-border text-slate-400"
                >
                  <Users class="w-5 h-5 mb-1 opacity-50" />
                  <p class="text-xs font-medium">Belum ada anggota tim</p>
                </div>

                <div
                  v-else
                  v-for="gtkId in b.gtk_ids"
                  :key="gtkId"
                  class="flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors bg-slate-50/70 dark:bg-slate-900/40 border theme-border group"
                >
                  <span class="font-semibold truncate text-slate-800 dark:text-slate-200 pr-2">
                    {{ getGuruName(gtkId) }}
                  </span>
                  <button
                    @click="removeFromBagian(b, gtkId)"
                    type="button"
                    class="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-500/10 shrink-0 cursor-pointer"
                    title="Hapus dari bagian"
                  >
                    <X class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Select Add Guru -->
            <div class="pt-3 border-t theme-border">
              <label class="block text-[11px] font-bold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-slate-400">
                Tambah Anggota Tim
              </label>
              <SearchableSelect
                v-model="selectedGuruMap[b.nama_bagian]"
                :options="getAvailableGuruOptions(b)"
                option-label="label"
                option-value="value"
                placeholder="Pilih guru..."
                search-placeholder="Cari nama guru..."
                @change="(opt) => addGuruToBagian(b, opt)"
                class="w-full"
              />
            </div>
          </div>
        </div>
      </template>
    </template>

    <!-- Modal: Setting Tahun Anggaran -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showTahunSettingModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="showTahunSettingModal = false"
        >
          <div
            class="relative w-full max-w-lg rounded-2xl border theme-border theme-bg-surface p-6 shadow-2xl space-y-5 overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Header Modal -->
            <div class="flex items-center justify-between pb-3 border-b theme-border">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <CalendarDays class="w-5 h-5" />
                </div>
                <div>
                  <h3 class="text-base font-bold text-slate-900 dark:text-white">
                    Pengaturan Tahun Anggaran EDM
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Kelola dan aktifkan tahun evaluasi diri madrasah
                  </p>
                </div>
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showTahunSettingModal = false">
                <template #icon>
                  <X class="w-4 h-4 text-slate-400" />
                </template>
              </BaseButton>
            </div>

            <!-- Pilih Tahun Anggaran Aktif -->
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-600 dark:text-slate-400">
                Pilih Tahun Anggaran
              </label>
              <SearchableSelect
                v-model="selectedTahunId"
                :options="tahunOptions"
                option-label="label"
                option-value="value"
                placeholder="Pilih Tahun Anggaran..."
                search-placeholder="Cari tahun..."
                @change="onTahunChange"
                class="w-full"
              />
            </div>

            <!-- Toggle / Form Tambah Tahun Anggaran -->
            <div class="pt-3 border-t theme-border">
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Tambah Tahun Baru
                </span>
                <button
                  type="button"
                  @click="showAddTahunForm = !showAddTahunForm"
                  class="text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus class="w-3.5 h-3.5" />
                  {{ showAddTahunForm ? 'Tutup Form' : 'Tambah Tahun Anggaran' }}
                </button>
              </div>

              <!-- Form Tambah Baru -->
              <div
                v-if="showAddTahunForm"
                class="p-4 rounded-xl space-y-3 bg-slate-50/70 dark:bg-slate-900/40 border theme-border"
              >
                <div>
                  <label class="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">Tahun Anggaran</label>
                  <input
                    v-model.number="formTahun.tahun"
                    type="number"
                    min="2020"
                    max="2050"
                    class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    placeholder="2026"
                  />
                </div>

                <div class="flex items-center gap-3">
                  <button
                    @click="formTahun.is_active = formTahun.is_active === 1 ? 0 : 1"
                    type="button"
                    class="relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none cursor-pointer"
                    :class="formTahun.is_active === 1 ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'"
                  >
                    <span
                      class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200"
                      :class="formTahun.is_active === 1 ? 'translate-x-5' : ''"
                    ></span>
                  </button>
                  <span class="text-xs font-medium text-slate-700 dark:text-slate-300">Setel sebagai Tahun Anggaran Aktif</span>
                </div>

                <div class="flex justify-end pt-1">
                  <BaseButton
                    :text="isSaving ? 'Menyimpan...' : 'Simpan Tahun'"
                    variant="primary"
                    size="sm"
                    :loading="isSaving"
                    @click="handleSaveTahun"
                  >
                    <template #icon>
                      <Save class="w-3.5 h-3.5" />
                    </template>
                  </BaseButton>
                </div>
              </div>
            </div>

            <!-- Footer Modal -->
            <div class="flex justify-end pt-3 border-t theme-border">
              <BaseButton text="Tutup" variant="secondary" size="md" @click="showTahunSettingModal = false" />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal: Setting Juknis EDM (PDF R2) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showJuknisModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          @click.self="showJuknisModal = false"
        >
          <div
            class="relative w-full max-w-xl rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Header Modal -->
            <div class="flex items-center justify-between gap-3 px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <FileText class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-base font-bold text-slate-900 dark:text-white truncate">
                    Petunjuk Teknis (Juknis) EDM
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    Unggah file PDF Juknis untuk {{ selectedTahunLabel }} (disimpan di Cloudflare R2)
                  </p>
                </div>
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showJuknisModal = false">
                <template #icon>
                  <X class="w-4 h-4 text-slate-400" />
                </template>
              </BaseButton>
            </div>

            <!-- Content -->
            <div class="p-5 space-y-4">
              <!-- File PDF saat ini -->
              <div
                v-if="currentTahun?.juknis_r2_key"
                class="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5"
              >
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <FileText class="w-5 h-5" />
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {{ currentTahun.juknis_file_name || 'Juknis EDM.pdf' }}
                    </p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {{ formatJuknisSize(currentTahun.juknis_file_size) }} · Tersimpan di R2
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <BaseButton
                    :href="getJuknisDownloadUrl(currentTahun.juknis_r2_key)"
                    target="_blank"
                    variant="soft"
                    size="sm"
                    text="Lihat PDF"
                  >
                    <template #icon><ExternalLink class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                  <BaseButton
                    icon-only
                    variant="danger-soft"
                    size="sm"
                    title="Hapus file Juknis PDF"
                    :disabled="isSavingJuknis"
                    @click="handleDeleteJuknis"
                  >
                    <template #icon><Trash2 class="w-3.5 h-3.5" /></template>
                  </BaseButton>
                </div>
              </div>

              <!-- Dropzone Upload PDF -->
              <div
                class="relative rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer group"
                :class="isDraggingJuknis
                  ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/30 hover:border-emerald-500/60 hover:bg-emerald-500/5'"
                @dragover.prevent="isDraggingJuknis = true"
                @dragleave.prevent="isDraggingJuknis = false"
                @drop.prevent="handleJuknisDrop"
                @click="juknisFileInputRef?.click()"
              >
                <input
                  ref="juknisFileInputRef"
                  type="file"
                  accept="application/pdf,.pdf"
                  class="hidden"
                  @change="handleJuknisFileSelect"
                >
                <div class="flex flex-col items-center gap-2">
                  <div class="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Upload class="w-5 h-5" />
                  </div>
                  <p class="text-sm font-semibold text-slate-900 dark:text-white">
                    <span v-if="pendingJuknisFile">{{ pendingJuknisFile.name }}</span>
                    <span v-else-if="currentTahun?.juknis_r2_key">Pilih PDF baru untuk mengganti Juknis</span>
                    <span v-else>Tarik & lepas file PDF di sini, atau <span class="text-emerald-600 dark:text-emerald-400 underline decoration-2">pilih file</span></span>
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    <span v-if="pendingJuknisFile">{{ formatJuknisSize(pendingJuknisFile.size) }} · Siap diunggah</span>
                    <span v-else>Hanya format PDF · Maksimal 10 MB</span>
                  </p>
                </div>
              </div>
            </div>

            <!-- Footer Modal -->
            <div class="flex justify-end gap-2.5 px-5 py-3.5 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40">
              <BaseButton text="Tutup" variant="secondary" size="md" @click="closeJuknisModal" />
              <BaseButton
                :text="isSavingJuknis ? 'Mengunggah...' : 'Unggah Juknis'"
                variant="primary"
                size="md"
                :loading="isSavingJuknis"
                :disabled="!pendingJuknisFile || isSavingJuknis"
                @click="handleSaveJuknisModal"
              >
                <template #icon>
                  <Upload class="w-4 h-4" />
                </template>
              </BaseButton>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
    <!-- Modal: Kelola Template & Contoh Bukti Fisik -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="showTemplateModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
          @click.self="showTemplateModal = false"
        >
          <div
            class="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border theme-border theme-bg-surface shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <!-- Header -->
            <div class="flex items-center justify-between gap-3 px-5 py-4 border-b theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <Link2 class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-base font-bold text-slate-900 dark:text-white truncate">
                    Kelola Template & Contoh Bukti Fisik
                  </h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    Override tautan (Google Drive / R2 / path lokal) untuk {{ selectedTahunLabel }}. Kosongkan untuk memakai bawaan.
                  </p>
                </div>
              </div>
              <BaseButton icon-only size="sm" variant="ghost" title="Tutup" @click="showTemplateModal = false">
                <template #icon>
                  <X class="w-4 h-4 text-slate-400" />
                </template>
              </BaseButton>
            </div>

            <!-- Tabs Bagian A-E -->
            <div class="px-5 py-3 border-b theme-border bg-white dark:bg-slate-900/20 shrink-0 overflow-x-auto">
              <BaseTabs
                v-model="activeTemplateBagian"
                :tabs="templateBagianTabs"
                variant="pills"
              />
            </div>

            <!-- Body -->
            <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              <div v-if="isLoadingTemplates" class="flex flex-col items-center justify-center py-12">
                <Loader2 class="w-7 h-7 animate-spin text-emerald-600 dark:text-emerald-400 mb-2" />
                <p class="text-xs text-slate-500 dark:text-slate-400">Memuat daftar tautan template...</p>
              </div>

              <div
                v-else
                v-for="inst in activeTemplateInstrumen"
                :key="inst.kode_soal"
                class="rounded-2xl border theme-border bg-slate-50/60 dark:bg-slate-900/30 p-4 space-y-3"
              >
                <div class="flex items-start gap-2.5">
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shrink-0">
                    {{ inst.kode_soal }}
                  </span>
                  <p class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {{ inst.pertanyaan }}
                  </p>
                </div>

                <div class="space-y-3">
                  <div
                    v-for="b in (inst.bukti_items || [])"
                    :key="`${inst.kode_soal}-${b.no}`"
                    class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-3.5 space-y-2.5"
                  >
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-2 min-w-0">
                        <span class="text-xs font-bold text-slate-900 dark:text-white">
                          Poin {{ b.no }}: {{ b.judul }}
                        </span>
                        <span
                          v-if="hasTemplateOverride(inst.kode_soal, b.no)"
                          class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                        >
                          Custom
                        </span>
                        <span
                          v-else
                          class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border theme-border"
                        >
                          Default
                        </span>
                      </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div class="space-y-1">
                        <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          URL Template (.docx / .xlsx / Drive)
                        </label>
                        <input
                          v-model="getTemplateDraft(inst.kode_soal, b.no).template_url"
                          type="text"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          :placeholder="b.template_url || 'https://...'"
                        />
                      </div>
                      <div class="space-y-1">
                        <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          URL Contoh (PDF / Gambar / Drive)
                        </label>
                        <input
                          v-model="getTemplateDraft(inst.kode_soal, b.no).contoh_url"
                          type="text"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          :placeholder="b.contoh_url || 'https://...'"
                        />
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <BaseButton
                        v-if="hasTemplateOverride(inst.kode_soal, b.no)"
                        text="Reset Default"
                        variant="ghost"
                        size="sm"
                        :disabled="savingTemplateKey === `${inst.kode_soal}_${b.no}`"
                        @click="handleResetTemplateItem(inst.kode_soal, b.no)"
                      >
                        <template #icon><RotateCcw class="w-3.5 h-3.5 text-slate-500" /></template>
                      </BaseButton>
                      <BaseButton
                        :text="savingTemplateKey === `${inst.kode_soal}_${b.no}` ? 'Menyimpan...' : 'Simpan'"
                        variant="primary"
                        size="sm"
                        :loading="savingTemplateKey === `${inst.kode_soal}_${b.no}`"
                        :disabled="savingTemplateKey === `${inst.kode_soal}_${b.no}`"
                        @click="handleSaveTemplateItem(inst.kode_soal, b.no)"
                      >
                        <template #icon><Save class="w-3.5 h-3.5" /></template>
                      </BaseButton>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="flex justify-end px-5 py-3.5 border-t theme-border bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <BaseButton text="Tutup" variant="secondary" size="md" @click="showTemplateModal = false" />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { onBeforeRouteLeave } from "vue-router";
import type { NavigationGuardNext } from "vue-router";
import QrcodeVue from "qrcode.vue";
import { useEdm, EDM_BAGIAN_LIST } from "~/composables/edm/useEdm";
import type { TahunAnggaran, TemplateOverride } from "~/composables/edm/useEdm";
import { getInstrumenByKategori } from "~/utils/edm-instrumen";
import BaseTabs from "~/components/ui/BaseTabs.vue";
import { fetchFromApi } from "~/utils/api";
import SearchableSelect from "~/components/ui/SearchableSelect.vue";
import PageHeader from "~/components/ui/PageHeader.vue";
import BaseButton from "~/components/ui/BaseButton.vue";
import { Save, X, FileText, Plus, CalendarDays, Users, AlertCircle, CheckCircle2, Loader2, Link2, RotateCcw, Upload, Trash2, ExternalLink } from "lucide-vue-next";
import KopSurat from "~/components/document/KopSurat.vue";
import PrintButton from "~/components/ui/PrintButton.vue";

interface LocalBagian {
  nama_bagian: string;
  gtk_ids: number[];
}

interface GuruData {
  id: number;
  nama_lengkap: string;
  [key: string]: any;
}

interface SelectOption {
  [key: string]: unknown;
  label?: string;
  value?: string | number;
}

interface TpmRow {
  no: number;
  nama: string;
  bagian: string;
}

const {
  isLoading, isSaving, selectedTahunId, listTahun, selectedTahunLabel,
  fetchTahunAnggaran, refetchTahunAnggaran, saveTahunAnggaran,
  setSelectedTahunId, fetchBagian, saveBagian,
  fetchTemplateOverrides, saveTemplateOverride, deleteTemplateOverride,
  uploadJuknisPdf, deleteJuknisPdf, getJuknisDownloadUrl,
} = useEdm();

// --- Modals State ---
const showTahunSettingModal = ref<boolean>(false);
const showAddTahunForm = ref<boolean>(false);
const showJuknisModal = ref<boolean>(false);
const showTemplateModal = ref<boolean>(false);

// --- Template & Contoh Override Manager ---
const activeTemplateBagian = ref<string>("A");
const isLoadingTemplates = ref<boolean>(false);
const savingTemplateKey = ref<string | null>(null);
const templateOverridesList = ref<TemplateOverride[]>([]);
const templateDrafts = ref<Record<string, { template_url: string; contoh_url: string }>>({});

const templateBagianTabs = computed(() =>
  BAGIAN_NAMES.map((code) => ({
    key: code,
    label: `Bagian ${code}`,
  })),
);

const activeTemplateInstrumen = computed(() =>
  getInstrumenByKategori(activeTemplateBagian.value),
);

const getTemplateKey = (kodeSoal: string, buktiNo: number): string =>
  `${kodeSoal}_${buktiNo}`;

const getTemplateOverride = (kodeSoal: string, buktiNo: number): TemplateOverride | undefined =>
  templateOverridesList.value.find(
    (o) => o.kode_soal === kodeSoal && Number(o.bukti_no) === Number(buktiNo),
  );

const hasTemplateOverride = (kodeSoal: string, buktiNo: number): boolean =>
  Boolean(getTemplateOverride(kodeSoal, buktiNo));

const getTemplateDraft = (kodeSoal: string, buktiNo: number) => {
  const key = getTemplateKey(kodeSoal, buktiNo);
  if (!templateDrafts.value[key]) {
    const ov = getTemplateOverride(kodeSoal, buktiNo);
    templateDrafts.value[key] = {
      template_url: ov?.template_url || "",
      contoh_url: ov?.contoh_url || "",
    };
  }
  return templateDrafts.value[key];
};

const loadTemplateOverrides = async (): Promise<void> => {
  if (!selectedTahunId.value) return;
  isLoadingTemplates.value = true;
  try {
    const list = await fetchTemplateOverrides(selectedTahunId.value);
    templateOverridesList.value = list;
    const nextDrafts: Record<string, { template_url: string; contoh_url: string }> = {};
    for (const ov of list) {
      nextDrafts[getTemplateKey(ov.kode_soal, ov.bukti_no)] = {
        template_url: ov.template_url || "",
        contoh_url: ov.contoh_url || "",
      };
    }
    templateDrafts.value = nextDrafts;
  } finally {
    isLoadingTemplates.value = false;
  }
};

const openTemplateModal = async (): Promise<void> => {
  showTemplateModal.value = true;
  await loadTemplateOverrides();
};

const handleSaveTemplateItem = async (kodeSoal: string, buktiNo: number): Promise<void> => {
  if (!selectedTahunId.value) return;
  const key = getTemplateKey(kodeSoal, buktiNo);
  const draft = getTemplateDraft(kodeSoal, buktiNo);
  savingTemplateKey.value = key;
  try {
    const res = await saveTemplateOverride({
      tahun_anggaran_id: selectedTahunId.value,
      kode_soal: kodeSoal,
      bukti_no: buktiNo,
      template_url: draft.template_url.trim() || null,
      contoh_url: draft.contoh_url.trim() || null,
    });
    if (res.ok) {
      await loadTemplateOverrides();
    }
  } finally {
    savingTemplateKey.value = null;
  }
};

const handleResetTemplateItem = async (kodeSoal: string, buktiNo: number): Promise<void> => {
  const ov = getTemplateOverride(kodeSoal, buktiNo);
  if (!ov) return;
  const key = getTemplateKey(kodeSoal, buktiNo);
  savingTemplateKey.value = key;
  try {
    const ok = await deleteTemplateOverride(ov.id);
    if (ok) {
      await loadTemplateOverrides();
    }
  } finally {
    savingTemplateKey.value = null;
  }
};

// --- Unsaved Changes Tracking ---
const initialStateJson = ref<string>("");

const snapshotState = (): void => {
  initialStateJson.value = JSON.stringify(
    localBagian.value.map((b) => ({
      nama_bagian: b.nama_bagian,
      gtk_ids: [...b.gtk_ids].sort((a, b) => a - b),
    }))
  );
};

const isDirty = computed<boolean>(() => {
  if (!initialStateJson.value || localBagian.value.length === 0) return false;
  const currentJson = JSON.stringify(
    localBagian.value.map((b) => ({
      nama_bagian: b.nama_bagian,
      gtk_ids: [...b.gtk_ids].sort((a, b) => a - b),
    }))
  );
  return currentJson !== initialStateJson.value;
});

// Guard when leaving route via Nuxt Router
onBeforeRouteLeave((_to, _from, next: NavigationGuardNext) => {
  if (isDirty.value) {
    const confirmLeave = window.confirm(
      "Ada perubahan pembagian tim EDM yang belum disimpan. Apakah Anda yakin ingin meninggalkan halaman ini?"
    );
    if (confirmLeave) {
      next();
    } else {
      next(false);
    }
  } else {
    next();
  }
});

const handleBeforeUnload = (e: BeforeUnloadEvent): string | void => {
  if (isDirty.value) {
    e.preventDefault();
    e.returnValue = "Ada perubahan pembagian tim yang belum disimpan.";
    return e.returnValue;
  }
};

// --- Tahun Anggaran ---
const currentTahun = computed<TahunAnggaran | null>(() => {
  return listTahun.value.find((t) => t.id === selectedTahunId.value) || null;
});

const tahunOptions = computed<SelectOption[]>(() => {
  return listTahun.value.map((t) => ({
    label: `Tahun Anggaran ${t.tahun}${t.is_active === 1 ? ' (Aktif)' : ''}`,
    value: t.id,
  }));
});

const editingTahun = ref<TahunAnggaran | null>(null);
const formTahun = ref<{ tahun: number; is_active: number; id?: number }>({ tahun: new Date().getFullYear(), is_active: 1 });

const handleSaveTahun = async (): Promise<void> => {
  const payload: { tahun: number; is_active: number; id?: number } = { ...formTahun.value };
  if (editingTahun.value) {
    payload.id = editingTahun.value.id;
  }
  const ok = await saveTahunAnggaran(payload);
  if (ok) {
    showAddTahunForm.value = false;
    editingTahun.value = null;
    formTahun.value = { tahun: new Date().getFullYear(), is_active: 1 };
    await refetchTahunAnggaran();
    await loadData();
  }
};

const onTahunChange = (): void => {
  if (isDirty.value) {
    const confirmChange = window.confirm(
      "Ada perubahan pembagian tim pada tahun ini yang belum disimpan. Ganti tahun anggaran?"
    );
    if (!confirmChange) {
      return;
    }
  }
  setSelectedTahunId(selectedTahunId.value);
  loadData();
};

// --- Juknis PDF (R2) ---
const isSavingJuknis = ref<boolean>(false);
const isDraggingJuknis = ref<boolean>(false);
const pendingJuknisFile = ref<File | null>(null);
const juknisFileInputRef = ref<HTMLInputElement | null>(null);

const formatJuknisSize = (bytes?: number | null): string => {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const selectJuknisFile = (file: File): void => {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    window.alert("File Juknis harus berformat PDF (.pdf).");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    window.alert("Ukuran file PDF maksimal 10 MB.");
    return;
  }
  pendingJuknisFile.value = file;
};

const handleJuknisFileSelect = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) selectJuknisFile(file);
  if (juknisFileInputRef.value) juknisFileInputRef.value.value = "";
};

const handleJuknisDrop = (event: DragEvent): void => {
  isDraggingJuknis.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) selectJuknisFile(file);
};

const closeJuknisModal = (): void => {
  pendingJuknisFile.value = null;
  showJuknisModal.value = false;
};

const handleSaveJuknisModal = async (): Promise<void> => {
  if (!currentTahun.value || !pendingJuknisFile.value) return;
  isSavingJuknis.value = true;
  try {
    const ok = await uploadJuknisPdf(currentTahun.value.id, pendingJuknisFile.value);
    if (ok) {
      pendingJuknisFile.value = null;
    }
  } finally {
    isSavingJuknis.value = false;
  }
};

const handleDeleteJuknis = async (): Promise<void> => {
  if (!currentTahun.value?.juknis_r2_key) return;
  const confirmed = window.confirm("Hapus file PDF Juknis EDM dari penyimpanan?");
  if (!confirmed) return;
  isSavingJuknis.value = true;
  try {
    await deleteJuknisPdf(currentTahun.value.id);
  } finally {
    isSavingJuknis.value = false;
  }
};

// --- Bagian / Tim ---
const allGuru = ref<GuruData[]>([]);
const localBagian = ref<LocalBagian[]>([]);
const selectedGuruMap = ref<Record<string, number | null>>({
  A: null,
  B: null,
  C: null,
  D: null,
  E: null,
});

// SK Metadata Editable State
const nomorSk = ref<string>("001/MI-B/087/I/2026");
const tanggalSk = ref<string>("1 Januari 2026");
const namaKepala = ref<string>("ABDUL HALIM, S.Pd.I");

const qrCodeText = computed<string>(() => {
  return [
    `No: ${nomorSk.value}`,
    `Tentang: Pembentukan Tim Penjamin Mutu MI NW Penyenggir`,
    `Tanggal: ${tanggalSk.value}`,
    `KAMAD: ${namaKepala.value}`,
  ].join("\n");
});

const BAGIAN_NAMES: string[] = ["A", "B", "C", "D", "E"];

const BAGIAN_TITLE_MAP: Record<string, string> = {
  A: "Kedisiplinan",
  B: "Pengembangan Diri",
  C: "Proses Pembelajaran",
  D: "Sarana dan Prasarana",
  E: "Pembiayaan",
};

const bagianColor = (name: string): string => {
  const colors: Record<string, string> = {
    A: "bg-blue-600",
    B: "bg-emerald-600",
    C: "bg-amber-600",
    D: "bg-violet-600",
    E: "bg-rose-600",
  };
  return colors[name] || "bg-slate-600";
};

const getBagianTitle = (code: string): string => {
  const meta = EDM_BAGIAN_LIST.find((m) => m.code === code);
  if (meta) return meta.title || meta.name.replace(/^Bagian\s+[A-E]:\s*/i, "");
  return BAGIAN_TITLE_MAP[code] || `Bagian ${code}`;
};

const tahunAnggaranVal = computed<number>(() => {
  const t = listTahun.value.find((t) => t.id === selectedTahunId.value);
  return t ? t.tahun : new Date().getFullYear();
});

watch(
  tahunAnggaranVal,
  (val: number) => {
    if (val) {
      nomorSk.value = `001/MI-B/087/I/${val}`;
      tanggalSk.value = `1 Januari ${val}`;
    }
  },
  { immediate: true }
);

const getGuruName = (gtkId: number): string => {
  const guru = allGuru.value.find((g) => g.id === gtkId);
  return guru?.nama_lengkap || `ID: ${gtkId}`;
};

// Set GTK IDs yang sudah masuk ke bagian apapun
const assignedGtkIds = computed<Set<number>>(() => {
  const ids = new Set<number>();
  localBagian.value.forEach((b) => b.gtk_ids.forEach((id) => ids.add(id)));
  return ids;
});

// Dropdown hanya memunculkan GTK yang belum memiliki bagian
const getAvailableGuruOptions = (_b: LocalBagian): SelectOption[] => {
  return allGuru.value
    .filter((g) => !assignedGtkIds.value.has(g.id))
    .map((g) => ({
      label: g.nama_lengkap,
      value: g.id,
    }));
};

const addGuruToBagian = (b: LocalBagian, opt: any): void => {
  if (!opt) return;
  const rawId = typeof opt === "object" ? opt.value : opt;
  if (!rawId) return;
  const gtkId = typeof rawId === "number" ? rawId : parseInt(String(rawId), 10);
  if (!gtkId || isNaN(gtkId)) return;

  if (!b.gtk_ids.includes(gtkId)) {
    b.gtk_ids.push(gtkId);
  }
  selectedGuruMap.value[b.nama_bagian] = null;
};

const removeFromBagian = (b: LocalBagian, gtkId: number): void => {
  b.gtk_ids = b.gtk_ids.filter((id) => id !== gtkId);
};

// Bagian Anggota Helper for SK Lampiran I
const getBagianSemuaAnggota = (code: string): string[] => {
  const b = localBagian.value.find((item) => item.nama_bagian === code);
  if (!b || !b.gtk_ids || b.gtk_ids.length === 0) return [];
  return b.gtk_ids.map((id) => getGuruName(id));
};

const tpmTableData = computed<TpmRow[]>(() => {
  const list: TpmRow[] = [];
  let no = 1;
  BAGIAN_NAMES.forEach((code) => {
    const anggotaList = getBagianSemuaAnggota(code);
    const bagianName = BAGIAN_TITLE_MAP[code] || `Bagian ${code}`;
    if (anggotaList.length > 0) {
      anggotaList.forEach((nama) => {
        list.push({
          no: no++,
          nama,
          bagian: bagianName,
        });
      });
    }
  });
  return list;
});

const handleSave = async (): Promise<void> => {
  if (!selectedTahunId.value) return;
  const payload = localBagian.value.map((b) => ({
    nama_bagian: b.nama_bagian,
    gtk_ids: b.gtk_ids,
  }));
  const ok = await saveBagian(selectedTahunId.value, payload);
  if (ok) {
    snapshotState();
  }
};

const loadData = async (): Promise<void> => {
  if (!selectedTahunId.value) return;
  try {
    const gtkData = await fetchFromApi("DataGtk");
    allGuru.value = Array.isArray(gtkData) ? gtkData : [];
  } catch {
    allGuru.value = [];
  }
  const bagianData = await fetchBagian(selectedTahunId.value);
  localBagian.value = BAGIAN_NAMES.map((name) => {
    const existing = bagianData.find((b) => (b.nama_bagian || b.nama_kelompok) === name);
    return {
      nama_bagian: name,
      gtk_ids: existing ? existing.anggota.map((a) => a.gtk_id) : [],
    };
  });

  snapshotState();
};

onMounted(async () => {
  window.addEventListener("beforeunload", handleBeforeUnload);
  await fetchTahunAnggaran();
  if (selectedTahunId.value) {
    await loadData();
  }
});

onUnmounted(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
});
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

@media print {
  @page {
    margin: 15mm 20mm;
  }

  body {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    background: white !important;
  }

  .sk-page {
    width: 100% !important;
    min-height: 265mm !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
    border: none !important;
    page-break-after: always !important;
    break-after: page !important;
    font-family: Arial, Helvetica, sans-serif !important;
    font-size: 11pt !important;
    color: #000 !important;
    background: #fff !important;
  }

  .sk-page:last-child {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
}
</style>
