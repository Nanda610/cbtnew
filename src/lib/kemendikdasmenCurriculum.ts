import {
  type QuestionType,
  type CognitiveLevel,
  normalizeTargetClasses,
  getGradeNumberFromClassString,
} from '../types/cbt.ts';

export type GradeKey = '7' | '8' | '9';

export interface GradeSyllabusEntry {
  gradeLabel: string;
  phaseNote: string;
  chapters: string[];
  lksFocus: string;
}

export interface SubjectCurriculumMap {
  canonicalName: string;
  aliases: string[];
  grades: Record<GradeKey, GradeSyllabusEntry>;
}

const CURRICULUM_DATABASE: SubjectCurriculumMap[] = [
  {
    canonicalName: 'Matematika',
    aliases: ['matematika', 'mtk', 'math'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket Matematika Kelas VII Kemendikdasmen',
        chapters: [
          'Bilangan Bulat, KPK/FPB, dan Operasi Hitung Campuran',
          'Bilangan Rasional (Pecahan, Desimal, dan Persen dalam Kehidupan)',
          'Rasio, Skala Peta, dan Perbandingan Senilai/Berbalik Nilai',
          'Bentuk Aljabar, Suku Sejenis, dan Sifat Distributif',
          'Garis, Sudut Berpelurus/Berpenyiku, dan Hubungan Sudut Sejajar',
          'Penyajian Data, Tabel Frekuensi, dan Diagram Batang/Lingkaran',
        ],
        lksFocus:
          'Gunakan konteks keseharian siswa kelas 7 seperti jajan di koperasi sekolah, membaca skala denah, diskon toko buku, atau membagi bahan resep secara proporsional. Hindari rumus tingkat kelas 9.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket Matematika Kelas VIII Kemendikdasmen',
        chapters: [
          'Bilangan Berpangkat Bulat dan Bentuk Akar Sederhana',
          'Teorema Pythagoras dan Tripel Pythagoras Kontekstual',
          'Persamaan dan Pertidaksamaan Linear Satu Variabel (PLSV & PtLSV)',
          'Relasi, Fungsi, dan Persamaan Garis Lurus (Gradien)',
          'Statistika: Mean, Median, Modus, dan Jangkauan Data',
          'Peluang Empirik dan Peluang Teoretik Percobaan Sederhana',
        ],
        lksFocus:
          'Gunakan soal cerita khas LKS kelas 8 seperti tangga bersandar di dinding (Pythagoras), tarif ojek/parkir (fungsi linear), rata-rata nilai ulangan kelas, atau pelemparan dadu/koin.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket Matematika Kelas IX Kemendikdasmen',
        chapters: [
          'Sistem Persamaan Linear Dua Variabel (SPLDV) Kontekstual',
          'Bangun Ruang Sisi Datar dan Sisi Lengkung (Tabung, Kerucut, Bola)',
          'Transformasi Geometri: Translasi, Refleksi, Rotasi, dan Dilatasi',
          'Kekongruenan dan Kesebangunan Bangun Datar (Segitiga Sebangun)',
          'Peluang Majemuk dan Pemilihan Sampel Statistika',
        ],
        lksFocus:
          'Gunakan kasus analitis khas LKS & Ujian Sekolah kelas 9 seperti pembelian paket alat tulis (SPLDV), volume wadah/tumpeng/tangki air (bangun ruang sisi lengkung), bayangan tiang bendera (kesebangunan), atau koordinat refleksi/rotasi.',
      },
    },
  },
  {
    canonicalName: 'Ilmu Pengetahuan Alam (IPA)',
    aliases: ['ipa', 'ilmu pengetahuan alam', 'sains'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket IPA Kelas VII Kemendikdasmen',
        chapters: [
          'Hakikat Ilmu Sains, Alat Laboratorium, dan Pengukuran (Besaran & Satuan SI)',
          'Zat dan Perubahannya: Wujud Zat, Massa Jenis, Perubahan Fisika & Kimia',
          'Suhu, Pemuaian Zat, dan Perpindahan Kalor (Konduksi, Konveksi, Radiasi)',
          'Gerak Lurus dan Gaya (Resultan Gaya & Hukum Newton)',
          'Klasifikasi Makhluk Hidup (Kunci Dikotomi & Lima Kingdom)',
          'Ekologi, Rantai Makanan, dan Keanekaragaman Hayati Indonesia',
          'Bumi dan Tata Surya (Rotasi, Revolusi, Gerhana, dan Fase Bulan)',
        ],
        lksFocus:
          'Gunakan pengamatan praktikum sederhana kelas 7: membaca mikrometer/jangka sorong/neraca, menguji benda mengapung-tenggelam, membedakan perubahan fisika & kimia di dapur, atau jaring-jaring makanan sawah/kolam.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket IPA Kelas VIII Kemendikdasmen',
        chapters: [
          'Pengenalan Sel (Bagian Mikroskop, Organel Sel Hewan & Tumbuhan)',
          'Struktur & Fungsi Tubuh: Sistem Pencernaan, Uji Makanan, Peredaran Darah, Pernapasan & Ekskresi',
          'Usaha, Energi Kinetik/Potensial, dan Pesawat Sederhana (Tuas, Katrol, Bidang Miring)',
          'Getaran, Gelombang Transversal/Longitudinal, Bunyi, Cahaya & Alat Optik',
          'Unsur, Senyawa, dan Campuran (Pemisahan Campuran: Filtrasi, Distilasi, Kromatografi)',
          'Struktur Lapisan Bumi, Gempa Bumi, dan Gunung Berapi',
        ],
        lksFocus:
          'Gunakan konteks praktikum dan kasus keseharian kelas 8 seperti menghitung keuntungan mekanis tuas/katrol, uji lugol/biuret/benedict pada makanan, membedakan sel tumbuhan dan hewan, atau rambatan gelombang pada tali.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket IPA Kelas IX Kemendikdasmen',
        chapters: [
          'Pertumbuhan dan Perkembangan Makhluk Hidup (Metamorfosis & Perkecambahan)',
          'Sistem Koordinasi (Saraf, Indra, Hormon), Reproduksi & Homeostasis',
          'Tekanan Zat Padat, Tekanan Hidrostatis, Hukum Pascal & Hukum Archimedes',
          'Listrik Statis, Rangkaian Listrik Seri/Paralel (Hukum Ohm), Daya Listrik & Kemagnetan',
          'Reaksi Kimia Sederhana, Sifat Asam-Basa (pH) & Indikator Lakmus',
          'Pewarisan Sifat (Persilangan Monohibrid/Dihibrid Mendel) & Bioteknologi Pangan',
          'Isu Lingkungan (Pemanasan Global, Energi Alternatif, Ketahanan Pangan)',
        ],
        lksFocus:
          'Gunakan analisis data & hitungan khas kelas 9 seperti rangkaian lampu seri/paralel di rumah, biaya rekening listrik kWh, dongkrak hidrolik (Pascal), persilangan sifat unggul Mendel, atau bioteknologi konvensional (tempe/tapai/yoghurt).',
      },
    },
  },
  {
    canonicalName: 'Fisika',
    aliases: ['fisika'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Kajian Fisika SMP Kelas VII Kemendikdasmen',
        chapters: [
          'Pengukuran Besaran Pokok, Turunan, dan Konversi Satuan SI',
          'Massa Jenis Zat dan Sifat Fisis Benda',
          'Suhu, Skala Termometer, Kalor, dan Pemuaian Logam',
          'Gerak Lurus Beraturan (GLB), Kecepatan, dan Hukum I–III Newton',
        ],
        lksFocus: 'Fokus pada konsep dasar pengukuran, konversi termometer, massa jenis, dan resultan gaya searah/berlawanan.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Kajian Fisika SMP Kelas VIII Kemendikdasmen',
        chapters: [
          'Usaha, Energi Mekanik, dan Daya Mekanis',
          'Pesawat Sederhana: Tuas Jenis 1-2-3, Katrol, dan Bidang Miring',
          'Getaran, Frekuensi, Periode, dan Gelombang Mekanik',
          'Cahaya, Pemantulan Cermin Cekung/Cembung, dan Pembiasan Lensa',
        ],
        lksFocus: 'Fokus pada keseimbangan tuas/katrol, cepat rambat gelombang, dan sifat bayangan cermin/lensa.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Kajian Fisika SMP Kelas IX Kemendikdasmen',
        chapters: [
          'Tekanan Zat Padat, Tekanan Hidrostatis, Hukum Pascal & Archimedes',
          'Listrik Statis (Muatan & Hukum Coulomb) dan Listrik Dinamis (Hukum Ohm & Kirchoff)',
          'Energi Listrik, Daya Alat Rumah Tangga, dan Tarif Rekening Listrik',
          'Kemagnetan, Induksi Elektromagnetik, dan Transformator',
        ],
        lksFocus: 'Fokus pada rangkaian resistor seri-paralel, daya lampu, transformator step-up/down, dan tekanan fluida.',
      },
    },
  },
  {
    canonicalName: 'Biologi',
    aliases: ['biologi'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Kajian Biologi SMP Kelas VII Kemendikdasmen',
        chapters: [
          'Ciri-ciri Makhluk Hidup dan Klasifikasi (Taksonomi & Kunci Determinasi)',
          'Komponen Biotik-Abiotik, Interaksi Simbiosis, dan Piramida Ekologi',
          'Pencemaran Lingkungan dan Upaya Konservasi Keanekaragaman Hayati',
        ],
        lksFocus: 'Fokus pada identifikasi ciri makhluk hidup, kunci determinasi sederhana, dan aliran energi rantai makanan.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Kajian Biologi SMP Kelas VIII Kemendikdasmen',
        chapters: [
          'Struktur Sel Tumbuhan vs Sel Hewan dan Fungsi Organel',
          'Sistem Pencernaan Manusia, Enzim, dan Uji Nutrisi Bahan Makanan',
          'Sistem Peredaran Darah (Jantung, Pembuluh Nadi/Vena) & Pernapasan',
          'Sistem Ekskresi (Ginjal, Kulit, Paru-paru, Hati) & Zat Aditif Makanan',
        ],
        lksFocus: 'Fokus pada organel sel, alur darah besar-kecil, enzim pencernaan (amilase, pepsin, lipase), dan fungsi nefron ginjal.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Kajian Biologi SMP Kelas IX Kemendikdasmen',
        chapters: [
          'Pertumbuhan dan Perkembangan Tumbuhan serta Faktor Eksternal/Internal',
          'Sistem Koordinasi (Lengkung Refleks, Hormon) dan Sistem Reproduksi',
          'Pewarisan Sifat (Hukum Mendel I & II, Genotipe, Fenotipe)',
          'Bioteknologi Konvensional (Mikroorganisme Pangan) dan Modern',
        ],
        lksFocus: 'Fokus pada persilangan monohibrid/dihibrid, peran mikroorganisme bioteknologi (Rhizopus, Saccharomyces, Lactobacillus), dan homeostasis.',
      },
    },
  },
  {
    canonicalName: 'Bahasa Indonesia',
    aliases: ['bahasa indonesia', 'b. indonesia', 'bindo'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket Bahasa Indonesia Kelas VII Kemendikdasmen',
        chapters: [
          'Teks Deskripsi (Majas Personifikasi, Kata Konkret, Objek Wisata/Budaya)',
          'Puisi Rakyat (Pantun, Syair, Gurindam) dan Cerita Fantasi',
          'Teks Prosedur (Kalimat Imperatif, Konjungsi Urutan, Infografik Kesehatan)',
          'Teks Berita (Adiksimba/5W+1H, Judul & Teras Berita, Fakta vs Hoaks)',
          'Buku Bergambar, Fiksi vs Nonfiksi, serta Surat Pribadi dan Surat Resmi',
        ],
        lksFocus:
          'Sajikan kutipan teks pendek autentik (4–6 kalimat) khas LKS kelas 7: paragraf deskripsi tempat wisata nusantara, bait pantun/gurindam, langkah teks prosedur, atau cuplikan berita.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket Bahasa Indonesia Kelas VIII Kemendikdasmen',
        chapters: [
          'Teks Laporan Hasil Observasi (LHO): Data Objektif & Kalimat Definisi',
          'Iklan, Slogan, dan Poster (Kalimat Persuasif & Target Audiens)',
          'Artikel Ilmiah Populer (Fakta, Opini, dan Cara Mengumpulkan Data)',
          'Karya Fiksi / Cerpen (Tokoh, Latar, Alur, Amanat, dan Majas Perbandingan)',
          'Puisi Modern (Diksi Bermakna Konotasi, Citraan, dan Pesan Puisi)',
          'Teks Pidato Persuasif (Pembuka, Isi Argumen, Simpulan & Ajakan)',
        ],
        lksFocus:
          'Sajikan penggalan teks LHO, kutipan artikel ilmiah populer, cuplikan cerpen, atau teks iklan/pidato khas LKS kelas 8, lalu uji pemahaman gagasan, fakta-opini, atau struktur kebahasaannya.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket Bahasa Indonesia Kelas IX Kemendikdasmen',
        chapters: [
          'Teks Deskripsi Bertema Keluarga & Sudut Pandang (Ide Pokok, Kohesi & Koherensi)',
          'Teks Prosedur Kompleks & Poster Kesukarelawanan Remaja',
          'Teks Rekon (Membedakan Fakta, Opini, dan Asumsi dalam Bacaan)',
          'Teks Eksplanasi Fenomena Alam/Sosial dan Teks Laporan Percobaan',
          'Teks Diskusi / Argumentasi (Isu Aktual, Argumen Mendukung & Menentang)',
          'Menilai Karya Sastra, Kalimat Efektif, dan Penyuntingan EYD V',
        ],
        lksFocus:
          'Sajikan teks argumentatif, eksplanasi, atau teks rekon yang menguji penalaran kritis kelas 9 (membedakan fakta-opini-asumsi, simpulan tersirat paragraf, atau perbaikan kalimat tidak efektif sesuai EYD V).',
      },
    },
  },
  {
    canonicalName: 'Bahasa Inggris',
    aliases: ['bahasa inggris', 'english', 'b. inggris'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — English for Nusantara Kelas VII Kemendikdasmen',
        chapters: [
          'About Me: Greetings, Introducing Oneself, Pronouns, and Hobbies',
          'Culinary and Me: Describing Favorite Food, Ingredients, and Recipe Procedure',
          'Home Sweet Home: Rooms in a House, Prepositions of Place, House Chores',
          'My School Activities: School Subjects, Schedule, and Simple Present Tense',
        ],
        lksFocus:
          'Gunakan kosakata dasar dan kalimat sederhana yang akrab bagi siswa kelas 7 (dialog perkenalan, menu makanan khas Indonesia, jadwal pelajaran, atau teks prosedur resep sederhana).',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — English for Nusantara Kelas VIII Kemendikdasmen',
        chapters: [
          'Celebrating Independence Day: Recount Text & Simple Past Tense (Regular/Irregular Verbs)',
          'Kindness Begins with Me: Narrative Text (Fable / Folk Tale) & Moral Value',
          'Love Our World: Imperative Sentences & Environmental Poster Campaign',
          'No Littering: Past Continuous Tense & Sequence Connectors',
          'Embrace Yourself: Degrees of Comparison (Positive, Comparative, Superlative)',
        ],
        lksFocus:
          'Gunakan penggalan pendek recount text kegiatan sekolah, fabel nusantara, atau dialog penggunaan Simple Past Tense & Comparison Degree sesuai LKS kelas 8.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — English for Nusantara Kelas IX Kemendikdasmen',
        chapters: [
          'Exploring Fauna of Indonesia: Information Report Text & Passive Voice',
          'Taking Trips: Travel Recount Text & Connectors in Past Events',
          'Journeys to Fantasy Worlds: Narrative Text (Indirect Speech & Character Analysis)',
          'Upcycling Used Materials: Descriptive & Functional Procedure Text',
          'Digital Life: Fact vs Hoax Literacy, Imperative Manuals & Netiquette',
        ],
        lksFocus:
          'Gunakan bacaan autentik report text satwa endemik Indonesia (Bekantan/Komodo/Cenderawasih), teks pengalaman wisata, atau penggunaan Passive Voice dalam konteks nyata sesuai buku paket kelas 9.',
      },
    },
  },
  {
    canonicalName: 'Ilmu Pengetahuan Sosial (IPS)',
    aliases: ['ips', 'ilmu pengetahuan sosial'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket IPS Kelas VII Kemendikdasmen',
        chapters: [
          'Keluarga Awal Kehidupan: Lokasi Absolut/Relatif, Unsur Peta & Skala, Sosialisasi',
          'Keberagaman Lingkungan Sekitar: Interaksi Sosial, Masa Praaksara & Pelestarian Alam',
          'Potensi Ekonomi Lingkungan: Kebutuhan Manusia, Kegiatan Produksi-Distribusi-Konsumsi',
          'Pemberdayaan Masyarakat: Keragaman Budaya, Literasi Keuangan & Pengelolaan Uang',
        ],
        lksFocus: 'Gunakan contoh nyata seperti membaca skala peta, membedakan kebutuhan primer-sekunder-tersier, atau peninggalan masa praaksara di Indonesia.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket IPS Kelas VIII Kemendikdasmen',
        chapters: [
          'Kondisi Geografis dan Pelestarian Sumber Daya Alam (Hutan, Tambang, Kemaritiman)',
          'Kemajemukan Masyarakat Indonesia: Mobilitas Sosial & Akulturasi Budaya',
          'Nasionalisme dan Jati Diri Bangsa: Penjelajahan Samudra, Pergerakan Nasional & Kemerdekaan',
          'Pembangunan Perekonomian Indonesia: Perdagangan Antarpulau & Lembaga Keuangan',
        ],
        lksFocus: 'Gunakan studi kasus jalur rempah, organisasi pergerakan nasional (Budi Utomo, Sumpah Pemuda), saluran mobilitas sosial, atau potensi ekonomi maritim.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket IPS Kelas IX Kemendikdasmen',
        chapters: [
          'Manusia dan Perubahan: Perubahan Sosial Budaya, Modernisasi & Kearifan Lokal',
          'Perkembangan Ekonomi Digital: Uang, Bank, E-Commerce & Keamanan Transaksi Digital',
          'Tantangan Pembangunan Indonesia: Piramida Penduduk, Bonus Demografi & Industri Kreatif',
          'Kerja Sama Dunia: Globalisasi, ASEAN, Kerja Sama Bilateral/Multilateral & SDGs',
        ],
        lksFocus: 'Gunakan studi kasus perubahan sosial akibat teknologi digital, manfaat dan risiko dompet digital/e-commerce, piramida penduduk, dan peran Indonesia di kancah ASEAN/global.',
      },
    },
  },
  {
    canonicalName: 'Pendidikan Pancasila',
    aliases: ['pendidikan pancasila', 'ppkn', 'pkn'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket Pendidikan Pancasila Kelas VII Kemendikdasmen',
        chapters: [
          'Sejarah Kelahiran Pancasila (Sidang BPUPKI, Panitia Sembilan, PPKI)',
          'Norma dan UUD NRI Tahun 1945 (Norma Agama, Kesusilaan, Kesopanan, Hukum)',
          'Kesatuan Indonesia dan Karakteristik Wilayah Nusantara',
          'Kebinekaan Indonesia (Keberagaman Suku, Agama, Budaya, Gender)',
          'Bekerja Sama dan Bergotong Royong di Lingkungan Sekolah & Masyarakat',
        ],
        lksFocus: 'Gunakan kasus nyata di lingkungan sekolah/rumah (menaati tata tertib lalu lintas/sekolah, membedakan norma kesopanan & hukum, atau sikap menghargai teman berbeda suku/agama).',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket Pendidikan Pancasila Kelas VIII Kemendikdasmen',
        chapters: [
          'Pancasila dalam Kehidupan Bangsaku (Dasar Negara & Pandangan Hidup)',
          'Peduli Lingkungan dan Bentuk Negara Kesatuan Republik Indonesia (NKRI)',
          'Tata Negara dan Pemerintahan (Lembaga Negara & Tata Urutan Perundang-undangan)',
          'Kebangkitan Nasional Tahun 1908 dan Sumpah Pemuda Tahun 1928',
          'Jati Diri Bangsa dan Pelestarian Budaya Nasional',
        ],
        lksFocus: 'Gunakan pemahaman hierarki peraturan perundang-undangan (UU No. 12/2011), makna Sumpah Pemuda bagi pelajar masa kini, dan peran Pancasila sebagai dasar negara.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket Pendidikan Pancasila Kelas IX Kemendikdasmen',
        chapters: [
          'Hubungan Pancasila dengan UUD NRI Tahun 1945, Bhinneka Tunggal Ika & NKRI',
          'Hak dan Kewajiban Warga Negara (Pasal 27–34 UUD NRI Tahun 1945)',
          'Kemerdekaan Berpendapat Warga Negara di Era Keterbukaan Informasi',
          'Menjaga dan Melestarikan Tradisi, Kearifan Lokal, serta Budaya Bangsa',
          'Menjaga Keutuhan Wilayah NKRI dan Bela Negara bagi Pelajar',
        ],
        lksFocus: 'Gunakan studi kasus keseimbangan hak dan kewajiban warga negara, etika menyampaikan pendapat di media sosial secara bertanggung jawab (UU KIP/ITE), dan kearifan lokal.',
      },
    },
  },
  {
    canonicalName: 'Informatika',
    aliases: ['informatika', 'tik', 'komputer'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket Informatika Kelas VII Kemendikdasmen',
        chapters: [
          'Berpikir Komputasional: Algoritma Penjadwalan, Optimasi & Pengenalan Pola',
          'Teknologi Informasi & Komunikasi: Pengelolaan Folder/File, Peramban & Surat Elektronik',
          'Sistem Komputer: Perangkat Keras (Input-Proses-Output) & Perangkat Lunak',
          'Jaringan Komputer & Internet: Koneksi Wi-Fi/Seluler & Enkripsi Sederhana (Caesar Cipher)',
          'Analisis Data: Dasar Pengolah Lembar Kerja (Excel/Sheets: SUM, AVERAGE, Sort)',
        ],
        lksFocus: 'Gunakan soal teka-teki berpikir komputasional (Bebras/LKS), identifikasi perangkat input-output, rumus dasar SUM/AVERAGE spreadsheet, atau keamanan kata sandi.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket Informatika Kelas VIII Kemendikdasmen',
        chapters: [
          'Berpikir Komputasional: Himpunan, Fungsi Matematika & Konversi Bilangan Biner/Oktal',
          'TIK: Integrasi Aplikasi Perkantoran (Teks, Tabel, Grafik) & Konten Blog',
          'Sistem Komputer: CPU, Memori RAM/ROM, dan Pengalamatan Heksadesimal Sederhana',
          'Jaringan Komputer & Internet: Routing Paket Data, Konfigurasi Jaringan Lokal & Keamanan',
          'Algoritma & Pemrograman Visual (Scratch/Blockly): Percabangan & Perulangan',
        ],
        lksFocus: 'Gunakan konversi bilangan desimal-biner, logika blok percabangan IF-ELSE / loop pada pemrograman visual, atau analisis fungsi spreadsheet COUNTIF/VLOOKUP dasar.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket Informatika Kelas IX Kemendikdasmen',
        chapters: [
          'Berpikir Komputasional: Struktur Data Graf, Pohon (Tree), dan Ekspresi Logika',
          'TIK: Pembuatan Konten Digital Terpadu (Blog/Vlog/Infografis Publikasi)',
          'Sistem Komputer & Dampak Sosial Informatika: Keamanan Siber, Phishing & Jejak Digital',
          'Analisis Data: Validasi Data, Ringkasan Pivot/Grafik & Pengambilan Keputusan',
          'Algoritma & Pemrograman: Flowchart Kompleks, Variabel, Modularisasi & Debugging',
        ],
        lksFocus: 'Gunakan penelusuran alur flowchart percabangan/perulangan, kasus struktur data graf/rute terpendek, atau literasi keamanan siber (mengenali tautan phishing & otentikasi dua faktor).',
      },
    },
  },
  {
    canonicalName: 'Pendidikan Agama Islam dan Budi Pekerti',
    aliases: ['pai', 'pendidikan agama', 'agama islam', 'pabp'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket PAI & BP Kelas VII Kemendikdasmen',
        chapters: [
          'Al-Qur’an & Sunah sebagai Pedoman Hidup (Hukum Bacaan Alif Lam Syamsiyah/Qamariyah)',
          'Meneladan Nama dan Sifat Allah (Asmaulhusna: Al-Alim, Al-Khabir, As-Sami’, Al-Bashir)',
          'Menghadirkan Salat dan Zikir dalam Kehidupan (Mencegah Perbuatan Keji & Mungkar)',
          'Ketentuan Bersuci (Taharah: Wudu, Tayamum, Mandi Wajib) dan Salat Berjamaah',
          'Sejarah Peradaban Bani Umayyah di Damaskus',
        ],
        lksFocus: 'Gunakan contoh penerapan perilaku jujur/amanah siswa di sekolah, hukum tajwid alif lam, atau tata cara taharah/rukhsah sesuai buku paket kelas 7.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket PAI & BP Kelas VIII Kemendikdasmen',
        chapters: [
          'Melestarikan Alam & Menjaga Lingkungan (QS. Ar-Rum/30:41, Ibrahim/14:32 & Tajwid Ra)',
          'Meyakini Kitab-kitab Allah dan Menjadi Generasi Pecinta Al-Qur’an',
          'Menjadi Pribadi Berintegritas: Amanah, Jujur & Menghindari Gibah',
          'Ibadah dengan Disiplin: Salat Gerhana, Istisqa, Jenazah & Sujud Sahwi/Tilawah/Syukur',
          'Meneladan Ilmuwan Muslim Masa Bani Abbasiyah (Baitul Hikmah)',
        ],
        lksFocus: 'Gunakan studi kasus akhlak digital (anti-gibah di media sosial), perbedaan sujud sahwi/syukur/tilawah, atau peran cendekiawan Abbasiyah.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket PAI & BP Kelas IX Kemendikdasmen',
        chapters: [
          'Semangat Keilmuan & Etos Belajar (QS. Al-Mujadilah/58:11 & Az-Zumar/39:9, Hukum Waqaf)',
          'Meyakini Hari Akhir, Qada dan Qadar dengan Berikhtiar & Bertawakal',
          'Ketentuan Penyembelihan Hewan, Kurban, dan Akikah dalam Islam',
          'Etika Pergaulan Remaja, Komunikasi Islami, dan Sikap Toleransi',
          'Sejarah Masuknya Islam di Nusantara dan Peradaban Daulah Usmani',
        ],
        lksFocus: 'Gunakan soal analisis hikmah beriman kepada hari akhir/qada-qadar dalam sikap pelajar, syarat sah kurban/akikah, serta dakwah kultural Islam di Nusantara.',
      },
    },
  },
  {
    canonicalName: 'PJOK',
    aliases: ['pjok', 'penjas', 'pendidikan jasmani', 'olahraga'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket PJOK Kelas VII Kemendikdasmen',
        chapters: [
          'Permainan Invasi (Sepak Bola & Bola Basket: Passing, Dribbling)',
          'Permainan Net (Bola Voli: Servis Bawah & Passing Bawah)',
          'Atletik: Lari Jarak Pendek (Start Jongkok) & Lompat Jauh',
          'Aktivitas Kebugaran Jasmani (Kelenturan, Kekuatan & Daya Tahan) dan Pola Makan Sehat',
        ],
        lksFocus: 'Fokus pada teknik dasar posisi tubuh saat passing bawah voli, start jongkok lari jarak pendek, dan menu gizi seimbang remaja.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket PJOK Kelas VIII Kemendikdasmen',
        chapters: [
          'Variasi & Kombinasi Gerak Spesifik Bola Basket, Sepak Bola, dan Bola Voli (Passing Atas)',
          'Permainan Lapangan (Bulu Tangkis / Kasti / Tenis Meja)',
          'Seni Bela Diri Pencak Silat (Kuda-kuda, Elakan, Tangkisan) & Senam Lantai (Guling Depan)',
          'Pencegahan Pergaulan Bebas & Keselamatan Diri di Jalan Raya',
        ],
        lksFocus: 'Fokus pada kombinasi gerak spesifik olahraga permainan, sikap dasar pencak silat, teknik guling depan, dan keselamatan lalu lintas.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket PJOK Kelas IX Kemendikdasmen',
        chapters: [
          'Penerapan Pola Penyerangan & Pertahanan Permainan Bola Besar/Kecil',
          'Atletik Lanjutan (Lari Estafet / Tolak Peluru) dan Senam Irama',
          'Program Latihan Kebugaran Jasmani (Penghitungan Denyut Nadi & VO2Max Sederhana)',
          'Pertolongan Pertama Pada Kecelakaan (P3K) dan Budaya Hidup Sehat',
        ],
        lksFocus: 'Fokus pada taktik kerja sama tim, teknik pergantian tongkat estafet, penghitungan zona latihan denyut nadi, dan prosedur P3K cedera olahraga.',
      },
    },
  },
  {
    canonicalName: 'Seni Budaya',
    aliases: ['seni budaya', 'seni rupa', 'seni musik', 'seni tari'],
    grades: {
      '7': {
        gradeLabel: 'Kelas 7 SMP/MTs',
        phaseNote: 'Fase D Awal — Buku Paket Seni Budaya Kelas VII Kemendikdasmen',
        chapters: [
          'Unsur Seni Rupa (Titik, Garis, Bidang, Warna, Tekstur) dan Prinsip Komposisi',
          'Menggambar Ragam Hias Flora, Fauna, dan Geometris Nusantara',
          'Bernyanyi Lagu Daerah dan Teknik Pernapasan Diafragma',
          'Gerak Tari Tradisional Berdasarkan Ruang, Waktu, dan Tenaga',
        ],
        lksFocus: 'Fokus pada identifikasi unsur seni rupa, motif ragam hias nusantara, dan unsur dasar musik/tari daerah.',
      },
      '8': {
        gradeLabel: 'Kelas 8 SMP/MTs',
        phaseNote: 'Fase D Tengah — Buku Paket Seni Budaya Kelas VIII Kemendikdasmen',
        chapters: [
          'Menggambar Perspektif (1 Titik Hilang / 2 Titik Hilang) dan Poster Edukatif',
          'Membuat Ragam Hias pada Bahan Tekstil dan Kayu',
          'Apresiasi Musik Tradisional Ansambel Sejenis & Campuran',
          'Pola Lantai dan Tata Rias Busana Tari Kreasi Daerah',
        ],
        lksFocus: 'Fokus pada gambar perspektif, desain poster informatif, jenis alat musik ritmis/melodis/harmonis, dan pola lantai tari.',
      },
      '9': {
        gradeLabel: 'Kelas 9 SMP/MTs',
        phaseNote: 'Fase D Akhir — Buku Paket Seni Budaya Kelas IX Kemendikdasmen',
        chapters: [
          'Seni Lukis (Aliran Naturalisme, Realisme, Impresionisme) & Seni Patung',
          'Seni Grafis (Cetak Tinggi, Cetak Dalam, Cetak Saring/Sablon)',
          'Menyanyikan Lagu Populer dengan Aransemen Vokal Grup & Musik Ansambel Modern',
          'Merancang Pameran Karya Seni Rupa di Sekolah',
        ],
        lksFocus: 'Fokus pada teknik cetak seni grafis, membedakan aliran seni lukis, aransemen lagu modern, dan manajemen kepanitiaan pameran.',
      },
    },
  },
];

function findSubjectEntry(subjectName: string): SubjectCurriculumMap | null {
  const clean = (subjectName || '').toLowerCase().trim();
  if (!clean) return null;
  // Exact or longest alias match first
  let best: SubjectCurriculumMap | null = null;
  let bestLen = 0;
  for (const item of CURRICULUM_DATABASE) {
    for (const alias of item.aliases) {
      if (clean.includes(alias) && alias.length > bestLen) {
        best = item;
        bestLen = alias.length;
      }
    }
  }
  return best;
}

export function resolveSelectedGrades(targetClasses?: string[], gradeLevelText?: string): GradeKey[] {
  const normalized = normalizeTargetClasses(targetClasses);
  const grades = new Set<GradeKey>();

  if (normalized[0] !== 'ALL') {
    for (const token of normalized) {
      const g = getGradeNumberFromClassString(token);
      if (g) grades.add(g);
    }
  }

  if (grades.size === 0 && gradeLevelText) {
    if (/\b(7|VII)\b/i.test(gradeLevelText)) grades.add('7');
    if (/\b(8|VIII)\b/i.test(gradeLevelText)) grades.add('8');
    if (/\b(9|IX)\b/i.test(gradeLevelText)) grades.add('9');
  }

  if (grades.size === 0) {
    return ['7', '8', '9'];
  }
  return Array.from(grades).sort() as GradeKey[];
}

/**
 * Returns quick-pick LKS / Buku Paket Kemendikdasmen topic suggestions
 * tailored to both the subject and the selected target class(es).
 */
export function getLksTopicSuggestions(subjectName: string, targetClasses?: string[]): string[] {
  const entry = findSubjectEntry(subjectName);
  const grades = resolveSelectedGrades(targetClasses);

  if (!entry) {
    const gradeLabel = grades.length === 1 ? `Kelas ${grades[0]}` : 'Fase D (Kelas 7–9)';
    return [
      `Konsep Inti ${subjectName} ${gradeLabel} (Buku Paket)`,
      `Latihan Pemecahan Masalah LKS ${subjectName} ${gradeLabel}`,
      `Aplikasi Kontekstual ${subjectName} dalam Kehidupan Sehari-hari`,
      `Analisis Kasus Materi ${subjectName} ${gradeLabel}`,
    ];
  }

  if (grades.length === 1) {
    return entry.grades[grades[0]].chapters;
  }

  // Mix top chapters across selected grades cleanly
  const combined: string[] = [];
  const maxPerGrade = grades.length === 2 ? 3 : 2;
  for (const g of grades) {
    entry.grades[g].chapters.slice(0, maxPerGrade).forEach((ch) => {
      combined.push(`[Kls ${g}] ${ch}`);
    });
  }
  return combined;
}

export interface KemendikdasmenCurriculumContext {
  canonicalSubject: string;
  selectedGrades: GradeKey[];
  targetGradeSummary: string;
  relevantChapters: string[];
  lksPedagogyNotes: string;
}

/**
 * Returns structured Kemendikdasmen Kurikulum Merdeka (Buku Paket & LKS) context
 * for both server AI prompts and offline LKS generation.
 */
export function getKemendikdasmenCurriculumContext(
  subjectName: string,
  targetClasses?: string[],
  gradeLevelText?: string,
  topic?: string
): KemendikdasmenCurriculumContext {
  const selectedGrades = resolveSelectedGrades(targetClasses, gradeLevelText);
  const entry = findSubjectEntry(subjectName);

  const normalizedClasses = normalizeTargetClasses(targetClasses);
  const targetGradeSummary =
    normalizedClasses[0] === 'ALL'
      ? 'Semua Tingkat SMP/MTs (Kelas 7, 8, dan 9 — Fase D)'
      : normalizedClasses.join(', ') + ` (Tingkat Kelas ${selectedGrades.join(', ')} — Fase D)`;

  if (!entry) {
    return {
      canonicalSubject: subjectName,
      selectedGrades,
      targetGradeSummary,
      relevantChapters: [
        topic ? `Topik Fokus: ${topic}` : `Materi Pokok ${subjectName} SMP/MTs`,
      ],
      lksPedagogyNotes:
        'Sesuaikan kedalaman konsep, kosakata, dan konteks kehidupan sehari-hari siswa SMP/MTs menurut buku paket dan LKS Kemendikdasmen terbaru.',
    };
  }

  const chapters: string[] = [];
  const notes: string[] = [];
  for (const g of selectedGrades) {
    const gInfo = entry.grades[g];
    chapters.push(...gInfo.chapters.map((ch) => `Kelas ${g}: ${ch}`));
    notes.push(`Kelas ${g}: ${gInfo.lksFocus}`);
  }

  return {
    canonicalSubject: entry.canonicalName,
    selectedGrades,
    targetGradeSummary,
    relevantChapters: chapters,
    lksPedagogyNotes: notes.join(' '),
  };
}

function browserSafeSvgToDataUri(rawSvg: string): string {
  const clean = rawSvg.trim();
  if (typeof Buffer !== 'undefined') {
    return `data:image/svg+xml;base64,${Buffer.from(clean, 'utf8').toString('base64')}`;
  }
  try {
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(clean)))}`;
  } catch {
    return `data:image/svg+xml;utf8,${encodeURIComponent(clean)}`;
  }
}

export interface LksPresetQuestion {
  topic: string;
  question_text: string;
  svg_code?: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  complex_options: Array<{ key: string; text: string }>;
  correct_complex_answers: string[];
  category_statements: Array<{ id: string; statement: string; correct_value: string }>;
  category_positive_label?: string;
  category_negative_label?: string;
  matching_premises: Array<{ id: string; premise: string; correct_match_id: string }>;
  matching_targets: Array<{ id: string; target: string }>;
  essay_rubric: { guidelines: string[]; sample_answer: string };
  explanation: string;
}

function buildLksSvgForMatematika(grade: GradeKey, topicLower: string): string {
  if (grade === '7') {
    if (topicLower.includes('sudut') || topicLower.includes('garis')) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
        <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
        <text x="230" y="30" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">GARIS LURUS &amp; SUDUT BERPELURUS (KELAS 7)</text>
        <line x1="60" y1="190" x2="400" y2="190" stroke="#e2e8f0" stroke-width="3"/>
        <line x1="230" y1="190" x2="325" y2="85" stroke="#38bdf8" stroke-width="3"/>
        <path d="M 185,190 A 45,45 0 0,1 260,157" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
        <path d="M 275,190 A 45,45 0 0,0 260,157" fill="none" stroke="#34d399" stroke-width="2.5"/>
        <circle cx="230" cy="190" r="4" fill="#f43f5e"/>
        <text x="75" y="212" fill="#cbd5e1" font-family="sans-serif" font-size="13" font-weight="bold">P</text>
        <text x="225" y="214" fill="#cbd5e1" font-family="sans-serif" font-size="13" font-weight="bold">O</text>
        <text x="380" y="212" fill="#cbd5e1" font-family="sans-serif" font-size="13" font-weight="bold">Q</text>
        <text x="332" y="82" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold">R</text>
        <text x="155" y="145" fill="#fbbf24" font-family="sans-serif" font-size="13" font-weight="bold">∠POR = (3x + 15)°</text>
        <text x="295" y="168" fill="#4ade80" font-family="sans-serif" font-size="13" font-weight="bold">∠ROQ = 75°</text>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
      <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <text x="230" y="30" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">DATA PENJUALAN BUKU KOPERASI SMP (KELAS 7)</text>
      <line x1="80" y1="205" x2="400" y2="205" stroke="#94a3b8" stroke-width="2"/>
      <line x1="80" y1="60" x2="80" y2="205" stroke="#94a3b8" stroke-width="2"/>
      <rect x="110" y="125" width="45" height="80" rx="4" fill="#38bdf8"/>
      <rect x="180" y="95" width="45" height="110" rx="4" fill="#6366f1"/>
      <rect x="250" y="145" width="45" height="60" rx="4" fill="#10b981"/>
      <rect x="320" y="80" width="45" height="125" rx="4" fill="#f59e0b"/>
      <text x="132" y="118" fill="#e2e8f0" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">24</text>
      <text x="202" y="88" fill="#e2e8f0" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">33</text>
      <text x="272" y="138" fill="#e2e8f0" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">18</text>
      <text x="342" y="73" fill="#e2e8f0" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">37</text>
      <text x="132" y="224" fill="#cbd5e1" font-family="sans-serif" font-size="11" text-anchor="middle">Senin</text>
      <text x="202" y="224" fill="#cbd5e1" font-family="sans-serif" font-size="11" text-anchor="middle">Selasa</text>
      <text x="272" y="224" fill="#cbd5e1" font-family="sans-serif" font-size="11" text-anchor="middle">Rabu</text>
      <text x="342" y="224" fill="#cbd5e1" font-family="sans-serif" font-size="11" text-anchor="middle">Kamis</text>
    </svg>`;
  }

  if (grade === '9') {
    if (topicLower.includes('tabung') || topicLower.includes('kerucut') || topicLower.includes('bola') || topicLower.includes('ruang')) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
        <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
        <text x="230" y="30" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">BANGUN RUANG SISI LENGKUNG • TABUNG (KELAS 9)</text>
        <ellipse cx="220" cy="80" rx="65" ry="20" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.5"/>
        <line x1="155" y1="80" x2="155" y2="195" stroke="#38bdf8" stroke-width="2.5"/>
        <line x1="285" y1="80" x2="285" y2="195" stroke="#38bdf8" stroke-width="2.5"/>
        <path d="M 155,195 A 65,20 0 0,0 285,195" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        <path d="M 155,195 A 65,20 0 0,1 285,195" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="220" y1="80" x2="285" y2="80" stroke="#fbbf24" stroke-width="2"/>
        <text x="252" y="74" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">r = 7 cm</text>
        <line x1="305" y1="80" x2="305" y2="195" stroke="#4ade80" stroke-width="2" stroke-dasharray="3 3"/>
        <text x="348" y="142" fill="#4ade80" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">t = 20 cm</text>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
      <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <text x="230" y="30" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">KESEBANGUNAN SEGITIGA SIKU-SIKU (KELAS 9)</text>
      <polygon points="85,205 335,205 85,75" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="205" y1="205" x2="205" y2="137" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="58" y="142" fill="#e2e8f0" font-family="sans-serif" font-size="12" font-weight="bold">h = ? m</text>
      <text x="225" y="170" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold">2 m</text>
      <text x="268" y="224" fill="#4ade80" font-family="sans-serif" font-size="12" font-weight="bold">Bayangan = 3 m</text>
      <text x="145" y="224" fill="#93c5fd" font-family="sans-serif" font-size="12" font-weight="bold">Total = 12 m</text>
    </svg>`;
  }

  // Default Kelas 8 Pythagoras
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
    <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
    <text x="230" y="30" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">TEOREMA PYTHAGORAS KONTEKSTUAL (KELAS 8)</text>
    <polygon points="120,210 330,210 120,75" fill="rgba(14,165,233,0.15)" stroke="#38bdf8" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 120,190 L 140,190 L 140,210" fill="none" stroke="#f59e0b" stroke-width="2"/>
    <text x="65" y="145" fill="#a5f3fc" font-family="sans-serif" font-size="12" font-weight="bold">Tinggi = 4 m</text>
    <text x="225" y="232" fill="#a5f3fc" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">Jarak kaki = 3 m</text>
    <text x="250" y="130" fill="#fde047" font-family="sans-serif" font-size="13" font-weight="bold">Panjang Tangga = ?</text>
  </svg>`;
}

function buildLksSvgForIpa(grade: GradeKey, topicLower: string): string {
  if (grade === '7') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
      <rect width="460" height="260" rx="14" fill="#022c22" stroke="#059669" stroke-width="2"/>
      <text x="230" y="30" fill="#34d399" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">RANTAI MAKANAN EKOSISTEM SAWAH (IPA KELAS 7)</text>
      <rect x="25" y="95" width="85" height="60" rx="10" fill="#065f46" stroke="#34d399"/>
      <text x="67" y="129" fill="#ecfdf5" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">Padi</text>
      <line x1="110" y1="125" x2="135" y2="125" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="135" y="95" width="85" height="60" rx="10" fill="#065f46" stroke="#34d399"/>
      <text x="177" y="129" fill="#ecfdf5" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">Belalang</text>
      <line x1="220" y1="125" x2="245" y2="125" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="245" y="95" width="85" height="60" rx="10" fill="#065f46" stroke="#34d399"/>
      <text x="287" y="129" fill="#ecfdf5" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">Katak</text>
      <line x1="330" y1="125" x2="355" y2="125" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="355" y="95" width="85" height="60" rx="10" fill="#065f46" stroke="#34d399"/>
      <text x="397" y="129" fill="#ecfdf5" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">Ular</text>
      <text x="230" y="195" fill="#a7f3d0" font-family="sans-serif" font-size="11" text-anchor="middle">Aliran energi dari produsen menuju konsumen tingkat III</text>
    </svg>`;
  }
  if (grade === '8') {
    if (topicLower.includes('sel') || topicLower.includes('biologi') || topicLower.includes('tumbuhan')) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
        <rect width="460" height="260" rx="14" fill="#022c22" stroke="#059669" stroke-width="2"/>
        <text x="230" y="30" fill="#34d399" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">STRUKTUR SEL TUMBUHAN (IPA KELAS 8)</text>
        <polygon points="100,65 360,65 395,205 135,205" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-width="4"/>
        <ellipse cx="220" cy="135" rx="68" ry="34" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/>
        <text x="220" y="140" fill="#bae6fd" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Vakuola Besar</text>
        <circle cx="325" cy="115" r="21" fill="#6366f1" stroke="#818cf8" stroke-width="2"/>
        <text x="325" y="152" fill="#e0e7ff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Nukleus</text>
        <ellipse cx="145" cy="115" rx="18" ry="10" fill="#15803d" stroke="#4ade80" stroke-width="2"/>
        <text x="145" y="140" fill="#86efac" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Kloroplas</text>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
      <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#6366f1" stroke-width="2"/>
      <text x="230" y="30" fill="#a5b4fc" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">PESAWAT SEDERHANA • TUAS JENIS I (IPA KELAS 8)</text>
      <polygon points="210,175 230,145 250,175" fill="#f59e0b"/>
      <line x1="80" y1="145" x2="380" y2="145" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>
      <rect x="85" y="110" width="45" height="32" rx="4" fill="#ef4444"/>
      <text x="107" y="130" fill="#fff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">W=600N</text>
      <text x="155" y="165" fill="#93c5fd" font-family="sans-serif" font-size="11" font-weight="bold">lb = 0,5 m</text>
      <text x="305" y="165" fill="#4ade80" font-family="sans-serif" font-size="11" font-weight="bold">lk = 1,5 m</text>
      <line x1="365" y1="115" x2="365" y2="140" stroke="#4ade80" stroke-width="3"/>
      <text x="365" y="106" fill="#4ade80" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">F = ? N</text>
    </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
    <rect width="460" height="260" rx="14" fill="#090d16" stroke="#4338ca" stroke-width="2"/>
    <text x="230" y="30" fill="#818cf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">RANGKAIAN LISTRIK SERI • HUKUM OHM (IPA KELAS 9)</text>
    <rect x="85" y="65" width="290" height="140" fill="none" stroke="#38bdf8" stroke-width="3" rx="8"/>
    <rect x="200" y="58" width="60" height="12" fill="#090d16"/>
    <line x1="218" y1="50" x2="218" y2="78" stroke="#f43f5e" stroke-width="4"/>
    <line x1="242" y1="56" x2="242" y2="72" stroke="#60a5fa" stroke-width="3"/>
    <text x="230" y="44" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">V = 12 Volt</text>
    <rect x="73" y="115" width="24" height="40" fill="#090d16" stroke="#a855f7" stroke-width="2" rx="4"/>
    <text x="48" y="140" fill="#c084fc" font-family="sans-serif" font-size="12" font-weight="bold">R₁=4Ω</text>
    <rect x="363" y="115" width="24" height="40" fill="#090d16" stroke="#a855f7" stroke-width="2" rx="4"/>
    <text x="405" y="140" fill="#c084fc" font-family="sans-serif" font-size="12" font-weight="bold">R₂=2Ω</text>
    <text x="230" y="140" fill="#4ade80" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">I = ? Ampere</text>
  </svg>`;
}

function getGradePresetForSubject(subjectName: string, grade: GradeKey, topic: string): LksPresetQuestion {
  const s = (subjectName || '').toLowerCase();
  const t = (topic || '').toLowerCase();

  if (s.includes('matematika') || s.includes('mtk')) {
    if (grade === '7') {
      if (t.includes('sudut') || t.includes('garis')) {
        return {
          topic: topic || 'Garis dan Sudut Berpelurus (Kelas 7)',
          question_text:
            'Perhatikan gambar garis lurus $PQ$ berikut. Diketahui besar sudut $\\angle POR = (3x + 15)^\\circ$ dan $\\angle ROQ = 75^\\circ$. Nilai $x$ yang memenuhi adalah...',
          svg_code: buildLksSvgForMatematika('7', t),
          option_a: '$30^\\circ$',
          option_b: '$35^\\circ$',
          option_c: '$40^\\circ$',
          option_d: '$45^\\circ$',
          correct_answer: 'A',
          complex_options: [
            { key: 'A', text: 'Sudut $\\angle POR$ dan $\\angle ROQ$ saling berpelurus sehingga jumlahnya $180^\\circ$.' },
            { key: 'B', text: 'Nilai $x$ diperoleh sebesar $30^\\circ$.' },
            { key: 'C', text: 'Besar sudut $\\angle POR$ adalah $90^\\circ$.' },
            { key: 'D', text: 'Sudut berpelurus selalu memiliki jumlah $90^\\circ$.' },
          ],
          correct_complex_answers: ['A', 'B'],
          category_statements: [
            { id: 'cat-1', statement: 'Jumlah $\\angle POR + \\angle ROQ$ sama dengan $180^\\circ$ karena membentuk garis lurus.', correct_value: 'Benar' },
            { id: 'cat-2', statement: 'Besar $\\angle POR$ adalah $105^\\circ$.', correct_value: 'Benar' },
            { id: 'cat-3', statement: 'Nilai $x$ adalah $25^\\circ$.', correct_value: 'Salah' },
          ],
          category_positive_label: 'Benar',
          category_negative_label: 'Salah',
          matching_premises: [
            { id: 'p1', premise: 'Jumlah dua sudut berpelurus', correct_match_id: 't1' },
            { id: 'p2', premise: 'Jumlah dua sudut berpenyiku', correct_match_id: 't2' },
            { id: 'p3', premise: 'Besar $\\angle POR$ pada gambar', correct_match_id: 't3' },
          ],
          matching_targets: [
            { id: 't1', target: '$180^\\circ$' },
            { id: 't2', target: '$90^\\circ$' },
            { id: 't3', target: '$105^\\circ$' },
          ],
          essay_rubric: {
            guidelines: [
              'Menuliskan persamaan sudut berpelurus $(3x + 15)^\\circ + 75^\\circ = 180^\\circ$',
              'Menyederhanakan aljabar hingga memperoleh $3x = 90^\\circ$',
              'Menyimpulkan nilai $x = 30^\\circ$ dengan tepat',
            ],
            sample_answer: 'Karena $\\angle POR$ dan $\\angle ROQ$ berpelurus, maka $(3x + 15) + 75 = 180 \\Rightarrow 3x + 90 = 180 \\Rightarrow 3x = 90 \\Rightarrow x = 30^\\circ$.',
          },
          explanation: 'Sudut berpelurus jumlahnya $180^\\circ$, sehingga $(3x + 15) + 75 = 180 \\Rightarrow 3x = 90 \\Rightarrow x = 30^\\circ$.',
        };
      }

      return {
        topic: topic || 'Rasio dan Perbandingan Senilai (Buku Paket Kelas 7)',
        question_text:
          'Dalam kegiatan bazar kelas 7, kelompok Rani membuat es teh manis dengan perbandingan takaran sirup dan air sebesar $2 : 5$. Jika Rani menuangkan $300\\text{ ml}$ sirup, volume air yang perlu ditambahkan agar rasa tetap sama adalah...',
        option_a: '$600\\text{ ml}$',
        option_b: '$750\\text{ ml}$',
        option_c: '$850\\text{ ml}$',
        option_d: '$900\\text{ ml}$',
        correct_answer: 'B',
        complex_options: [
          { key: 'A', text: 'Setiap $1$ bagian perbandingan bernilai $150\\text{ ml}$.' },
          { key: 'B', text: 'Volume air yang dibutuhkan adalah $750\\text{ ml}$.' },
          { key: 'C', text: 'Total volume campuran sirup dan air menjadi $950\\text{ ml}$.' },
          { key: 'D', text: 'Jika sirup dikurangi setengahnya, air tetap harus $750\\text{ ml}$.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Hubungan antara jumlah sirup dan air merupakan perbandingan senilai.', correct_value: 'Sesuai' },
          { id: 'cat-2', statement: 'Total volume campuran seluruhnya adalah $1.050\\text{ ml}$.', correct_value: 'Sesuai' },
          { id: 'cat-3', statement: 'Untuk $100\\text{ ml}$ sirup dibutuhkan $200\\text{ ml}$ air.', correct_value: 'Tidak Sesuai' },
        ],
        category_positive_label: 'Sesuai',
        category_negative_label: 'Tidak Sesuai',
        matching_premises: [
          { id: 'p1', premise: 'Nilai $1$ bagian perbandingan', correct_match_id: 't1' },
          { id: 'p2', premise: 'Volume air untuk $300\\text{ ml}$ sirup', correct_match_id: 't2' },
          { id: 'p3', premise: 'Total volume campuran minuman', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: '$150\\text{ ml}$' },
          { id: 't2', target: '$750\\text{ ml}$' },
          { id: 't3', target: '$1.050\\text{ ml}$' },
        ],
        essay_rubric: {
          guidelines: [
            'Menuliskan rasio sirup : air $= 2 : 5$',
            'Menghitung volume air dengan $\\frac{5}{2} \\times 300\\text{ ml}$',
            'Menyebutkan hasil akhir $750\\text{ ml}$ beserta total campuran jika diminta',
          ],
          sample_answer: 'Volume air $= \\frac{5}{2} \\times 300\\text{ ml} = 5 \\times 150\\text{ ml} = 750\\text{ ml}$.',
        },
        explanation: 'Menggunakan perbandingan senilai: $\\frac{\\text{Air}}{300} = \\frac{5}{2}$, sehingga volume air $= \\frac{5}{2} \\times 300 = 750\\text{ ml}$.',
      };
    }

    if (grade === '9') {
      if (t.includes('spldv') || t.includes('dua variabel') || t.includes('persamaan')) {
        return {
          topic: topic || 'Sistem Persamaan Linear Dua Variabel (SPLDV Kelas 9)',
          question_text:
            'Di koperasi sekolah, Dimas membeli $2$ buku tulis dan $3$ pulpen seharga $\\text{Rp}19.000,00$. Pada toko yang sama, Sinta membeli $4$ buku tulis dan $1$ pulpen seharga $\\text{Rp}23.000,00$. Harga $1$ buku tulis dan $2$ pulpen adalah...',
          option_a: '$\\text{Rp}10.000,00$',
          option_b: '$\\text{Rp}11.000,00$',
          option_c: '$\\text{Rp}12.000,00$',
          option_d: '$\\text{Rp}13.000,00$',
          correct_answer: 'B',
          complex_options: [
            { key: 'A', text: 'Harga $1$ buku tulis adalah $\\text{Rp}5.000,00$.' },
            { key: 'B', text: 'Harga $1$ pulpen adalah $\\text{Rp}3.000,00$.' },
            { key: 'C', text: 'Harga $1$ buku tulis lebih murah daripada $1$ pulpen.' },
            { key: 'D', text: 'Jika membeli $3$ buku tulis, biayanya $\\text{Rp}18.000,00$.' },
          ],
          correct_complex_answers: ['A', 'B'],
          category_statements: [
            { id: 'cat-1', statement: 'Model matematika belanja Dimas adalah $2x + 3y = 19.000$.', correct_value: 'Sesuai' },
            { id: 'cat-2', statement: 'Harga sebuah pulpen adalah $\\text{Rp}4.000,00$.', correct_value: 'Tidak Sesuai' },
            { id: 'cat-3', statement: 'Harga $1$ buku tulis dan $2$ pulpen sebesar $\\text{Rp}11.000,00$.', correct_value: 'Sesuai' },
          ],
          category_positive_label: 'Sesuai',
          category_negative_label: 'Tidak Sesuai',
          matching_premises: [
            { id: 'p1', premise: 'Harga $1$ buah buku tulis ($x$)', correct_match_id: 't1' },
            { id: 'p2', premise: 'Harga $1$ buah pulpen ($y$)', correct_match_id: 't2' },
            { id: 'p3', premise: 'Total harga $1$ buku tulis $+ 2$ pulpen', correct_match_id: 't3' },
          ],
          matching_targets: [
            { id: 't1', target: '$\\text{Rp}5.000,00$' },
            { id: 't2', target: '$\\text{Rp}3.000,00$' },
            { id: 't3', target: '$\\text{Rp}11.000,00$' },
          ],
          essay_rubric: {
            guidelines: [
              'Memisalkan $x =$ harga buku tulis dan $y =$ harga pulpen',
              'Menyelesaikan $2x + 3y = 19.000$ dan $4x + y = 23.000$ dengan eliminasi/substitusi',
              'Menemukan $x = 5.000$, $y = 3.000$, dan $x + 2y = 11.000$',
            ],
            sample_answer: 'Eliminasi $x$: $4x+6y=38.000$ dikurangi $4x+y=23.000$ menghasilkan $5y=15.000 \\Rightarrow y=3.000$. Substitusi ke $4x+3.000=23.000 \\Rightarrow x=5.000$. Jadi $x+2y = 5.000 + 6.000 = \\text{Rp}11.000,00$.',
          },
          explanation: 'Dari SPLDV $2x+3y=19.000$ dan $4x+y=23.000$, diperoleh harga buku $x = \\text{Rp}5.000$ dan pulpen $y = \\text{Rp}3.000$. Maka $x + 2y = \\text{Rp}11.000,00$.',
        };
      }

      return {
        topic: topic || 'Bangun Ruang Sisi Lengkung — Tabung (Kelas 9)',
        question_text:
          'Perhatikan gambar wadah air berbentuk tabung berikut. Jika jari-jari alas $r = 7\\text{ cm}$, tinggi $t = 20\\text{ cm}$, dan $\\pi = \\frac{22}{7}$, volume penuh wadah tabung tersebut adalah...',
        svg_code: buildLksSvgForMatematika('9', 'tabung'),
        option_a: '$1.540\\text{ cm}^3$',
        option_b: '$2.200\\text{ cm}^3$',
        option_c: '$3.080\\text{ cm}^3$',
        option_d: '$6.160\\text{ cm}^3$',
        correct_answer: 'C',
        complex_options: [
          { key: 'A', text: 'Luas alas lingkaran tabung sebesar $154\\text{ cm}^2$.' },
          { key: 'B', text: 'Volume tabung penuh adalah $3.080\\text{ cm}^3$ (atau $3,08\\text{ liter}$).' },
          { key: 'C', text: 'Luas selimut tabung adalah $440\\text{ cm}^2$.' },
          { key: 'D', text: 'Diameter alas tabung tersebut adalah $7\\text{ cm}$.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Rumus volume tabung adalah $V = \\pi r^2 t$.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Luas alas tabung sebesar $154\\text{ cm}^2$.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Jika diisi setengahnya, volume air adalah $1.450\\text{ cm}^3$.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Luas alas tabung ($\\pi r^2$)', correct_match_id: 't1' },
          { id: 'p2', premise: 'Luas selimut tabung ($2\\pi r t$)', correct_match_id: 't2' },
          { id: 'p3', premise: 'Volume tabung ($\\pi r^2 t$)', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: '$154\\text{ cm}^2$' },
          { id: 't2', target: '$880\\text{ cm}^2$' },
          { id: 't3', target: '$3.080\\text{ cm}^3$' },
        ],
        essay_rubric: {
          guidelines: [
            'Menuliskan rumus $V = \\pi r^2 t$',
            'Mensubstitusikan $r = 7$, $t = 20$, $\\pi = \\frac{22}{7}$',
            'Menghitung volume $= 154 \\times 20 = 3.080\\text{ cm}^3$',
          ],
          sample_answer: '$V = \\frac{22}{7} \\times 7^2 \\times 20 = 154 \\times 20 = 3.080\\text{ cm}^3$.',
        },
        explanation: 'Volume tabung $V = \\pi r^2 t = \\frac{22}{7} \\times 7 \\times 7 \\times 20 = 154 \\times 20 = 3.080\\text{ cm}^3$.',
      };
    }

    // Grade 8 Matematika (Pythagoras / Statistika)
    return {
      topic: topic || 'Teorema Pythagoras Kontekstual (Kelas 8)',
      question_text:
        'Sebuah tangga disandarkan pada dinding rumah seperti pada sketsa berikut. Jika jarak kaki tangga ke dinding adalah $3\\text{ m}$ dan tinggi ujung tangga pada dinding adalah $4\\text{ m}$, maka panjang tangga minimal tersebut adalah...',
      svg_code: buildLksSvgForMatematika('8', t),
      option_a: '$5\\text{ m}$',
      option_b: '$6\\text{ m}$',
      option_c: '$7\\text{ m}$',
      option_d: '$12\\text{ m}$',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Bilangan $3$, $4$, dan $5$ merupakan tripel Pythagoras.' },
        { key: 'B', text: 'Panjang tangga berperan sebagai sisi miring (hipotenusa) sepanjang $5\\text{ m}$.' },
        { key: 'C', text: 'Kuadrat panjang tangga sama dengan $4^2 - 3^2$.' },
        { key: 'D', text: 'Panjang tangga lebih pendek daripada jarak kaki tangga ke dinding.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Dinding dan lantai diasumsikan membentuk sudut siku-siku $90^\\circ$.', correct_value: 'Sesuai' },
        { id: 'cat-2', statement: 'Panjang tangga dihitung dengan $\\sqrt{3^2 + 4^2} = 5\\text{ m}$.', correct_value: 'Sesuai' },
        { id: 'cat-3', statement: 'Jika kaki tangga digeser menjauh menjadi $6\\text{ m}$ dengan tinggi $8\\text{ m}$, panjang tangga tetap $5\\text{ m}$.', correct_value: 'Tidak Sesuai' },
      ],
      category_positive_label: 'Sesuai',
      category_negative_label: 'Tidak Sesuai',
      matching_premises: [
        { id: 'p1', premise: 'Sisi siku-siku $3\\text{ m}$ dan $4\\text{ m}$', correct_match_id: 't1' },
        { id: 'p2', premise: 'Sisi siku-siku $6\\text{ m}$ dan $8\\text{ m}$', correct_match_id: 't2' },
        { id: 'p3', premise: 'Sisi siku-siku $5\\text{ m}$ dan $12\\text{ m}$', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Hipotenusa $5\\text{ m}$' },
        { id: 't2', target: 'Hipotenusa $10\\text{ m}$' },
        { id: 't3', target: 'Hipotenusa $13\\text{ m}$' },
      ],
      essay_rubric: {
        guidelines: [
          'Mengidentifikasi panjang tangga sebagai sisi miring segitiga siku-siku',
          'Menerapkan dalil Pythagoras $c = \\sqrt{a^2 + b^2}$',
          'Menyimpulkan panjang tangga $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\text{ m}$',
        ],
        sample_answer: 'Panjang tangga $c = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5\\text{ m}$.',
      },
      explanation: 'Berdasarkan Teorema Pythagoras: $c = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5\\text{ m}$.',
    };
  }

  if (s.includes('ipa') || s.includes('fisika') || s.includes('biologi')) {
    if (grade === '7') {
      return {
        topic: topic || 'Ekologi dan Rantai Makanan Ekosistem (IPA Kelas 7)',
        question_text:
          'Perhatikan bagan rantai makanan di ekosistem sawah berikut: Padi $\\rightarrow$ Belalang $\\rightarrow$ Katak $\\rightarrow$ Ular. Apabila populasi katak menurun drastis karena diburu terus-menerus, dampak langsung yang paling mungkin terjadi pada ekosistem tersebut adalah...',
        svg_code: buildLksSvgForIpa('7', t),
        option_a: 'Populasi belalang meningkat pesat dan hasil panen padi terancam menurun',
        option_b: 'Populasi belalang ikut punah dan populasi ular bertambah banyak',
        option_c: 'Tanaman padi tumbuh lebih subur karena belalang tidak lagi memakan daun',
        option_d: 'Populasi ular bertambah pesat karena sumber makanannya melimpah',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Padi berperan sebagai produsen yang menghasilkan makanan melalui fotosintesis.' },
          { key: 'B', text: 'Berkurangnya katak menyebabkan hama belalang meningkat tak terkendali.' },
          { key: 'C', text: 'Ular menempati tingkat trofik konsumen tingkat I.' },
          { key: 'D', text: 'Populasi ular cenderung meningkat jika katak habis.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Padi berperan sebagai produsen dalam rantai makanan sawah.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Belalang adalah konsumen tingkat II.', correct_value: 'Salah' },
          { id: 'cat-3', statement: 'Menurunnya predator katak dapat memicu ledakan hama belalang.', correct_value: 'Benar' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Tanaman Padi', correct_match_id: 't1' },
          { id: 'p2', premise: 'Belalang', correct_match_id: 't2' },
          { id: 'p3', premise: 'Katak', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Produsen (autotrof)' },
          { id: 't2', target: 'Konsumen tingkat I (herbivora)' },
          { id: 't3', target: 'Konsumen tingkat II' },
        ],
        essay_rubric: {
          guidelines: [
            'Menjelaskan peran katak sebagai pemangsa belalang dan makanan bagi ular',
            'Menyimpulkan populasi belalang akan melonjak sehingga merusak tanaman padi',
            'Menyebutkan populasi ular akan berkurang karena kekurangan mangsa',
          ],
          sample_answer: 'Jika katak menurun drastis, belalang kehilangan pemangsanya sehingga populasinya meningkat dan merusak tanaman padi, sementara populasi ular akan menurun karena kekurangan makanan.',
        },
        explanation: 'Katak memangsa belalang. Bila katak berkurang, belalang bertambah banyak dan memakan lebih banyak padi, sedangkan ular kekurangan sumber makanan.',
      };
    }

    if (grade === '8') {
      if (s.includes('biologi') || t.includes('sel') || t.includes('tumbuhan') || t.includes('pencernaan')) {
        return {
          topic: topic || 'Struktur dan Fungsi Sel Tumbuhan (IPA Kelas 8)',
          question_text:
            'Saat mengamati preparat daun di laboratorium IPA kelas 8 menggunakan mikroskop, siswa menemukan bagian sel berwarna hijau yang hanya dimiliki sel tumbuhan untuk menangkap energi cahaya matahari. Organel yang dimaksud adalah...',
          svg_code: buildLksSvgForIpa('8', 'sel'),
          option_a: 'Kloroplas',
          option_b: 'Mitokondria',
          option_c: 'Ribosom',
          option_d: 'Lisosom',
          correct_answer: 'A',
          complex_options: [
            { key: 'A', text: 'Sel tumbuhan memiliki dinding sel sehingga bentuknya kaku dan tetap.' },
            { key: 'B', text: 'Kloroplas berisi klorofil yang berperan dalam proses fotosintesis.' },
            { key: 'C', text: 'Sel hewan memiliki kloroplas berukuran besar.' },
            { key: 'D', text: 'Nukleus tidak memiliki fungsi dalam mengatur aktivitas sel.' },
          ],
          correct_complex_answers: ['A', 'B'],
          category_statements: [
            { id: 'cat-1', statement: 'Dinding sel menjaga bentuk sel tumbuhan agar tetap kokoh.', correct_value: 'Sesuai' },
            { id: 'cat-2', statement: 'Kloroplas ditemukan pada sel otot hewan.', correct_value: 'Tidak Sesuai' },
            { id: 'cat-3', statement: 'Vakuola pada sel tumbuhan dewasa berukuran besar untuk menyimpan cadangan air.', correct_value: 'Sesuai' },
          ],
          category_positive_label: 'Sesuai',
          category_negative_label: 'Tidak Sesuai',
          matching_premises: [
            { id: 'p1', premise: 'Kloroplas', correct_match_id: 't1' },
            { id: 'p2', premise: 'Nukleus (Inti Sel)', correct_match_id: 't2' },
            { id: 'p3', premise: 'Vakuola Besar', correct_match_id: 't3' },
          ],
          matching_targets: [
            { id: 't1', target: 'Tempat berlangsungnya fotosintesis' },
            { id: 't2', target: 'Pusat pengendali seluruh aktivitas sel' },
            { id: 't3', target: 'Menyimpan air dan cadangan makanan' },
          ],
          essay_rubric: {
            guidelines: [
              'Menyebutkan minimal 2 perbedaan utama sel tumbuhan dan sel hewan (dinding sel, kloroplas, ukuran vakuola)',
              'Menjelaskan fungsi kloroplas atau dinding sel secara tepat',
            ],
            sample_answer: 'Sel tumbuhan memiliki dinding sel yang kaku, kloroplas untuk fotosintesis, serta vakuola berukuran besar, sedangkan sel hewan tidak memiliki dinding sel maupun kloroplas.',
          },
          explanation: 'Kloroplas mengandung pigmen hijau klorofil yang berfungsi menyerap energi cahaya untuk fotosintesis pada sel tumbuhan.',
        };
      }

      return {
        topic: topic || 'Pesawat Sederhana — Tuas Jenis I (IPA Kelas 8)',
        question_text:
          'Untuk memindahkan batu seberat $W = 600\\text{ N}$, Pak Budi menggunakan linggis seperti pada gambar dengan lengan beban $l_b = 0,5\\text{ m}$ dan lengan kuasa $l_k = 1,5\\text{ m}$. Gaya kuasa $F$ minimal yang harus diberikan Pak Budi adalah...',
        svg_code: buildLksSvgForIpa('8', t),
        option_a: '$150\\text{ N}$',
        option_b: '$200\\text{ N}$',
        option_c: '$300\\text{ N}$',
        option_d: '$450\\text{ N}$',
        correct_answer: 'B',
        complex_options: [
          { key: 'A', text: 'Keuntungan mekanis linggis tersebut adalah $3$.' },
          { key: 'B', text: 'Gaya kuasa minimal yang diperlukan sebesar $200\\text{ N}$.' },
          { key: 'C', text: 'Titik tumpu berada di ujung batang seperti pada gerobak dorong.' },
          { key: 'D', text: 'Memperpendek lengan kuasa akan membuat batu terasa lebih ringan.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Linggis dengan titik tumpu di antara beban dan kuasa termasuk tuas jenis pertama.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Keuntungan mekanis tuas dihitung dari $l_k / l_b = 3$.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Gaya kuasa yang dibutuhkan lebih besar daripada berat batu.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Tuas Jenis I (titik tumpu di tengah)', correct_match_id: 't1' },
          { id: 'p2', premise: 'Tuas Jenis II (beban di tengah)', correct_match_id: 't2' },
          { id: 'p3', premise: 'Tuas Jenis III (kuasa di tengah)', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Gunting dan jungkat-jungkit' },
          { id: 't2', target: 'Gerobak dorong roda satu' },
          { id: 't3', target: 'Pinset dan penjepit roti' },
        ],
        essay_rubric: {
          guidelines: [
            'Menuliskan rumus kesetimbangan tuas $W \\times l_b = F \\times l_k$',
            'Menghitung $600 \\times 0,5 = F \\times 1,5$',
            'Mendapatkan $F = 300 / 1,5 = 200\\text{ N}$',
          ],
          sample_answer: 'Diketahui $W \\times l_b = F \\times l_k \\Rightarrow 600 \\times 0,5 = F \\times 1,5 \\Rightarrow 300 = 1,5F \\Rightarrow F = 200\\text{ N}$.',
        },
        explanation: 'Menggunakan persamaan tuas: $F = \\frac{W \\times l_b}{l_k} = \\frac{600 \\times 0,5}{1,5} = \\frac{300}{1,5} = 200\\text{ N}$.',
      };
    }

    // Grade 9 IPA (Listrik Dinamis / Hukum Ohm)
    return {
      topic: topic || 'Rangkaian Listrik Seri dan Hukum Ohm (IPA Kelas 9)',
      question_text:
        'Perhatikan diagram rangkaian listrik tertutup di atas. Dua hambatan dirangkai seri masing-masing $R_1 = 4\\,\\Omega$ dan $R_2 = 2\\,\\Omega$, lalu dihubungkan ke baterai $V = 12\\text{ Volt}$. Kuat arus listrik $I$ yang mengalir pada rangkaian tersebut adalah...',
      svg_code: buildLksSvgForIpa('9', t),
      option_a: '$2\\text{ Ampere}$',
      option_b: '$3\\text{ Ampere}$',
      option_c: '$4\\text{ Ampere}$',
      option_d: '$6\\text{ Ampere}$',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Hambatan pengganti total rangkaian seri adalah $6\\,\\Omega$.' },
        { key: 'B', text: 'Kuat arus yang mengalir melalui $R_1$ dan $R_2$ sama besar, yaitu $2\\text{ A}$.' },
        { key: 'C', text: 'Tegangan jepit pada $R_1$ lebih kecil daripada pada $R_2$.' },
        { key: 'D', text: 'Jika dirangkai paralel, hambatan totalnya menjadi lebih besar dari $6\\,\\Omega$.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Pada rangkaian seri, hambatan total dijumlahkan: $R_{\\text{total}} = R_1 + R_2$.', correct_value: 'Benar' },
        { id: 'cat-2', statement: 'Besar tegangan pada $R_1$ adalah $V_1 = I \\times R_1 = 8\\text{ Volt}$.', correct_value: 'Benar' },
        { id: 'cat-3', statement: 'Arus listrik pada $R_1$ dan $R_2$ bernilai berbeda.', correct_value: 'Salah' },
      ],
      category_positive_label: 'Benar',
      category_negative_label: 'Salah',
      matching_premises: [
        { id: 'p1', premise: 'Hambatan pengganti seri ($R_s$)', correct_match_id: 't1' },
        { id: 'p2', premise: 'Kuat arus total ($I$)', correct_match_id: 't2' },
        { id: 'p3', premise: 'Tegangan pada $R_2$ ($V_2 = I \\cdot R_2$)', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: '$6\\,\\Omega$' },
        { id: 't2', target: '$2\\text{ Ampere}$' },
        { id: 't3', target: '$4\\text{ Volt}$' },
      ],
      essay_rubric: {
        guidelines: [
          'Menghitung hambatan seri $R_{\\text{total}} = R_1 + R_2 = 4 + 2 = 6\\,\\Omega$',
          'Menerapkan Hukum Ohm $I = V / R_{\\text{total}}$',
          'Menyimpulkan $I = 12 / 6 = 2\\text{ Ampere}$',
        ],
        sample_answer: '$R_{\\text{total}} = 4 + 2 = 6\\,\\Omega$. Berdasarkan Hukum Ohm, $I = \\frac{V}{R_{\\text{total}}} = \\frac{12}{6} = 2\\text{ Ampere}$.',
      },
      explanation: 'Hambatan pengganti seri $R_{\\text{total}} = 4 + 2 = 6\\,\\Omega$, sehingga $I = \\frac{12\\text{ V}}{6\\,\\Omega} = 2\\text{ Ampere}$.',
    };
  }

  if (s.includes('bahasa indonesia') || s.includes('indo')) {
    if (grade === '7') {
      return {
        topic: topic || 'Teks Prosedur & Kalimat Imperatif (Kelas 7)',
        question_text:
          'Bacalah kutipan teks prosedur berikut!\n(1) Cuci bersih botol plastik bekas, lalu keringkan permukaannya.\n(2) Potong bagian tengah botol menggunakan gunting dengan hati-hati.\n(3) Hias bagian luar botol memakai cat akrilik atau kain flanel sesuai selera.\n\nCiri kebahasaan yang tampak dominan pada kalimat (1), (2), dan (3) di atas adalah penggunaan...',
        option_a: 'Kalimat perintah (imperatif) seperti cuci, potong, dan hias',
        option_b: 'Kalimat tanya retoris untuk mengajak pembaca berpikir',
        option_c: 'Majas personifikasi yang menghidupkan benda mati',
        option_d: 'Kata ganti orang ketiga tunggal dalam cerita fiksi',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Terdapat kata kerja imperatif seperti cuci, potong, dan hias.' },
          { key: 'B', text: 'Langkah-langkah disusun secara berurutan agar mudah dipraktikkan.' },
          { key: 'C', text: 'Teks di atas merupakan cuplikan teks berita peristiwa bencana.' },
          { key: 'D', text: 'Tidak terdapat keterangan alat maupun bahan pada teks.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Kata "potong" dan "hias" merupakan bentuk kata kerja perintah.', correct_value: 'Sesuai' },
          { id: 'cat-2', statement: 'Teks prosedur bertujuan memandu pembaca membuat atau melakukan sesuatu.', correct_value: 'Sesuai' },
          { id: 'cat-3', statement: 'Langkah pada teks prosedur boleh dikerjakan secara terbalik tanpa aturan.', correct_value: 'Tidak Sesuai' },
        ],
        category_positive_label: 'Sesuai',
        category_negative_label: 'Tidak Sesuai',
        matching_premises: [
          { id: 'p1', premise: 'Kalimat perintah (imperatif)', correct_match_id: 't1' },
          { id: 'p2', premise: 'Keterangan alat dalam teks', correct_match_id: 't2' },
          { id: 'p3', premise: 'Tujuan teks prosedur di atas', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Cuci, potong, dan hias' },
          { id: 't2', target: 'Menggunakan gunting' },
          { id: 't3', target: 'Membuat tempat pensil dari botol bekas' },
        ],
        essay_rubric: {
          guidelines: [
            'Mengidentifikasi fungsi teks prosedur dalam kehidupan sehari-hari',
            'Menyebutkan contoh kalimat perintah dan keterangan alat dari kutipan',
          ],
          sample_answer: 'Teks tersebut memandu cara membuat kerajinan botol bekas dengan menggunakan kata kerja imperatif (cuci, potong, hias) serta keterangan alat (menggunakan gunting).',
        },
        explanation: 'Teks prosedur ditandai oleh kalimat perintah (imperatif) yang diawali kata kerja dasar seperti cuci, potong, dan hias.',
      };
    }

    if (grade === '8') {
      return {
        topic: topic || 'Teks Laporan Hasil Observasi — Fakta & Definisi (Kelas 8)',
        question_text:
          'Bacalah kutipan teks Laporan Hasil Observasi (LHO) berikut!\n"Bambu merupakan tanaman jenis rumput-rumputan berongga yang tumbuh subur di daerah tropis. Batangnya beruas-ruas dan memiliki kelenturan tinggi sehingga kerap dimanfaatkan masyarakat pedesaan untuk bahan bangunan maupun kerajinan anyaman."\n\nKalimat pertama pada paragraf tersebut dikategorikan sebagai kalimat definisi karena...',
        option_a: 'Menggunakan kata kopula "merupakan" untuk menjelaskan pengertian umum bambu',
        option_b: 'Menyampaikan pendapat pribadi penulis tentang keindahan tanaman bambu',
        option_c: 'Mengajak pembaca agar segera menanam bambu di pekarangan sekolah',
        option_d: 'Menggambarkan konflik tokoh dalam sebuah cerita rakyat pedesaan',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Menggunakan kata penghubung definisi seperti "merupakan" atau "adalah".' },
          { key: 'B', text: 'Isi paragraf menyajikan informasi faktual dan objektif hasil pengamatan.' },
          { key: 'C', text: 'Memuat kalimat ajakan persuasif layaknya teks iklan komersial.' },
          { key: 'D', text: 'Menggunakan bahasa kiasan atau majas berlebihan.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Informasi pada kutipan LHO bersifat objektif dan berdasarkan pengamatan nyata.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Kata "merupakan" menjadi penanda kalimat definisi.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Teks LHO ditulis dengan gaya imajinatif seperti fabel.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Kalimat definisi', correct_match_id: 't1' },
          { id: 'p2', premise: 'Kalimat deskripsi bagian', correct_match_id: 't2' },
          { id: 'p3', premise: 'Sifat bahasa teks LHO', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Ditandai kata "merupakan" / "adalah"' },
          { id: 't2', target: 'Memerinci ciri batang beruas dan lentur' },
          { id: 't3', target: 'Objektif, faktual, dan informatif' },
        ],
        essay_rubric: {
          guidelines: [
            'Menjelaskan pengertian kalimat definisi dengan penanda "merupakan"',
            'Menyebutkan alasan LHO harus objektif sesuai fakta pengamatan',
          ],
          sample_answer: 'Kalimat pertama menjelaskan batasan umum tanaman bambu menggunakan kata "merupakan", dan seluruh isi paragraf memuat fakta objektif hasil observasi.',
        },
        explanation: 'Kalimat definisi dalam teks LHO umumnya memakai verba relasional seperti "adalah", "ialah", atau "merupakan" untuk mendefinisikan objek secara umum.',
      };
    }

    // Grade 9 Bahasa Indonesia
    return {
      topic: topic || 'Membedakan Fakta, Opini, dan Asumsi dalam Teks (Kelas 9)',
      question_text:
        'Bacalah kutipan teks berikut!\n(1) Sebanyak 72% siswa SMP Tunas Bangsa berangkat ke sekolah dengan berjalan kaki atau bersepeda.\n(2) Program jalur sepeda aman membuat lingkungan sekolah terasa jauh lebih nyaman.\n(3) Jika seluruh siswa mengikuti kebiasaan ini, kemungkinan angka kemacetan di depan gerbang akan hilang sepenuhnya.\n\nKalimat yang memuat FAKTA objektif dalam kutipan di atas ditunjukkan oleh nomor...',
      option_a: 'Nomor (1) saja',
      option_b: 'Nomor (2) saja',
      option_c: 'Nomor (1) dan (2)',
      option_d: 'Nomor (2) dan (3)',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Kalimat (1) menyajikan data persentase terukur yang dapat dibuktikan.' },
        { key: 'B', text: 'Kalimat (2) mengandung kata sifat subjektif "jauh lebih nyaman".' },
        { key: 'C', text: 'Kalimat (3) sudah pasti terjadi tanpa perlu pengamatan lanjutan.' },
        { key: 'D', text: 'Semua kalimat di atas merupakan opini tanpa dasar data.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Kalimat (1) adalah fakta karena mencantumkan data kuantitatif 72%.', correct_value: 'Benar' },
        { id: 'cat-2', statement: 'Kalimat (2) merupakan opini karena memuat penilaian "lebih nyaman".', correct_value: 'Benar' },
        { id: 'cat-3', statement: 'Kalimat (3) adalah fakta sejarah yang sudah terjadi.', correct_value: 'Salah' },
      ],
      category_positive_label: 'Benar',
      category_negative_label: 'Salah',
      matching_premises: [
        { id: 'p1', premise: 'Kalimat (1): "Sebanyak 72% siswa..."', correct_match_id: 't1' },
        { id: 'p2', premise: 'Kalimat (2): "...terasa jauh lebih nyaman."', correct_match_id: 't2' },
        { id: 'p3', premise: 'Kalimat (3): "Jika seluruh siswa... kemungkinan..."', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Fakta (berisi data terukur)' },
        { id: 't2', target: 'Opini (berisi penilaian subjektif)' },
        { id: 't3', target: 'Asumsi / Perkiraan' },
      ],
      essay_rubric: {
        guidelines: [
          'Membedakan kalimat (1) sebagai fakta dengan bukti angka/data',
          'Mengidentifikasi kalimat (2) sebagai opini dan kalimat (3) sebagai asumsi ("kemungkinan")',
        ],
        sample_answer: 'Kalimat (1) adalah fakta karena dapat diverifikasi melalui pendataan (72%). Kalimat (2) opini subjektif ("lebih nyaman"), sedangkan kalimat (3) masih berupa asumsi karena memakai kata "jika" dan "kemungkinan".',
      },
      explanation: 'Sesuai materi kelas 9 Kemendikdasmen, fakta menyajikan data terverifikasi seperti angka 72% pada kalimat (1), sedangkan (2) adalah opini dan (3) adalah asumsi.',
    };
  }

  if (s.includes('bahasa inggris') || s.includes('english')) {
    if (grade === '7') {
      return {
        topic: topic || 'Culinary and Me — Simple Recipe Procedure (Grade 7)',
        question_text:
          'Read the short dialogue carefully!\nGalang: "Monita, what do you usually have for breakfast?"\nMonita: "I usually eat fried rice with an egg. My mother cooks it every morning at 6 a.m."\n\nBased on the dialogue, what time does Monita’s mother cook fried rice?',
        option_a: 'At six o’clock in the morning',
        option_b: 'At six o’clock in the evening',
        option_c: 'At seven o’clock in the morning',
        option_d: 'At twelve o’clock at noon',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Monita likes eating fried rice with an egg for breakfast.' },
          { key: 'B', text: 'The verb "cooks" uses Simple Present Tense for a daily habit.' },
          { key: 'C', text: 'Galang cooks fried rice for Monita every Sunday.' },
          { key: 'D', text: 'Monita never eats breakfast before going to school.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Monita eats fried rice as her breakfast.', correct_value: 'True' },
          { id: 'cat-2', statement: 'Her mother prepares the meal at 6 p.m.', correct_value: 'False' },
          { id: 'cat-3', statement: 'The phrase "every morning" indicates a habitual action.', correct_value: 'True' },
        ],
        category_positive_label: 'True',
        category_negative_label: 'False',
        matching_premises: [
          { id: 'p1', premise: 'Breakfast meal', correct_match_id: 't1' },
          { id: 'p2', premise: 'Cooking time', correct_match_id: 't2' },
          { id: 'p3', premise: 'Who cooks the meal?', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Fried rice with an egg' },
          { id: 't2', target: '6 a.m.' },
          { id: 't3', target: 'Monita’s mother' },
        ],
        essay_rubric: {
          guidelines: ['Identifies Monita’s breakfast correctly', 'Explains why "cooks" uses Simple Present Tense'],
          sample_answer: 'Monita eats fried rice with an egg cooked by her mother at 6 a.m. The sentence uses Simple Present Tense ("cooks") because it is a daily routine.',
        },
        explanation: 'The text states "every morning at 6 a.m.", which means six o’clock in the morning.',
      };
    }
    if (grade === '8') {
      return {
        topic: topic || 'Recount Text & Simple Past Tense (Grade 8)',
        question_text:
          'Read the short recount text below!\n"Last August, our school held a sack race to celebrate Independence Day. Andre joined the competition and ran very fast. Even though he fell near the finish line, he stood up quickly and finished in second place."\n\nWhich statement is TRUE according to the text?',
        option_a: 'Andre kept trying after falling and won second place',
        option_b: 'Andre gave up immediately when he fell on the field',
        option_c: 'The school held the sack race in December',
        option_d: 'Andre did not participate in any Independence Day game',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'The words "held", "joined", "fell", and "stood" are past tense verbs.' },
          { key: 'B', text: 'Andre showed good sportsmanship by standing up and finishing the race.' },
          { key: 'C', text: 'Andre came in first place without any obstacle.' },
          { key: 'D', text: 'The text describes a daily routine happening every Monday.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'The event took place in August to celebrate Independence Day.', correct_value: 'True' },
          { id: 'cat-2', statement: 'Andre won the first prize easily.', correct_value: 'False' },
          { id: 'cat-3', statement: '"Stood" is the past form of "stand".', correct_value: 'True' },
        ],
        category_positive_label: 'True',
        category_negative_label: 'False',
        matching_premises: [
          { id: 'p1', premise: 'Verb 2 of "hold"', correct_match_id: 't1' },
          { id: 'p2', premise: 'Verb 2 of "fall"', correct_match_id: 't2' },
          { id: 'p3', premise: 'Verb 2 of "stand"', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'held' },
          { id: 't2', target: 'fell' },
          { id: 't3', target: 'stood' },
        ],
        essay_rubric: {
          guidelines: ['States the moral lesson / sportsmanship from Andre’s action', 'Mentions two irregular past verbs from the passage'],
          sample_answer: 'We learn not to give up when facing failure, just like Andre who stood up after falling. Irregular past verbs in the text include held, fell, and stood.',
        },
        explanation: 'The text clearly explains that Andre fell, stood up quickly, and finished in second place.',
      };
    }

    // Grade 9 Bahasa Inggris
    return {
      topic: topic || 'Exploring Fauna of Indonesia — Report Text & Passive Voice (Grade 9)',
      question_text:
        'Read the short report text below!\n"Bekantan is a reddish-brown monkey with a long and big nose. It lives in mangrove forests along rivers in Kalimantan. Today, Bekantan is classified as an endangered species because its natural habitat is threatened by deforestation."\n\nWhat is the main purpose of the text above?',
      option_a: 'To give factual information about Bekantan and its conservation status',
      option_b: 'To entertain readers with a funny story about a monkey',
      option_c: 'To instruct readers on how to keep Bekantan as a pet at home',
      option_d: 'To recount the writer’s personal holiday trip to Kalimantan',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Bekantan can be found naturally in Kalimantan mangrove forests.' },
        { key: 'B', text: 'The clause "is classified" is an example of Passive Voice in Simple Present.' },
        { key: 'C', text: 'Bekantan population is currently safe from any habitat threat.' },
        { key: 'D', text: 'The text belongs to a procedural recipe.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Bekantan has a distinctive reddish-brown fur and long nose.', correct_value: 'True' },
        { id: 'cat-2', statement: 'Deforestation helps Bekantan multiply rapidly.', correct_value: 'False' },
        { id: 'cat-3', statement: '"Is threatened" uses a passive verb construction.', correct_value: 'True' },
      ],
      category_positive_label: 'True',
      category_negative_label: 'False',
      matching_premises: [
        { id: 'p1', premise: 'Natural habitat of Bekantan', correct_match_id: 't1' },
        { id: 'p2', premise: 'Main cause of endangerment', correct_match_id: 't2' },
        { id: 'p3', premise: 'Passive voice in the text', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Mangrove forests in Kalimantan' },
        { id: 't2', target: 'Deforestation / habitat loss' },
        { id: 't3', target: 'is classified / is threatened' },
      ],
      essay_rubric: {
        guidelines: ['Explains why Bekantan is endangered based on the text', 'Gives one practical conservation effort'],
        sample_answer: 'Bekantan is endangered because mangrove forests in Kalimantan are cleared (deforestation). Protecting mangrove habitats and stopping illegal logging can help save them.',
      },
      explanation: 'A report text presents general, factual information about an animal species (Bekantan), its habitat, and why it is endangered.',
    };
  }

  if (s.includes('ips') || s.includes('sosial')) {
    if (grade === '7') {
      return {
        topic: topic || 'Kegiatan Ekonomi dan Kebutuhan Manusia (IPS Kelas 7)',
        question_text:
          'Ibu Sari membeli bahan baku tepung dan gula di pasar, lalu mengolahnya menjadi kue basah untuk dijual ke kantin sekolah. Peran Ibu Sari dalam rangkaian kegiatan ekonomi tersebut adalah sebagai...',
        option_a: 'Produsen karena menciptakan nilai guna barang baru berupa kue siap konsumsi',
        option_b: 'Konsumen murni karena hanya menghabiskan bahan makanan yang dibeli',
        option_c: 'Distributor tunggal karena hanya mengantar kue tanpa proses pengolahan',
        option_d: 'Makelar barang karena tidak memiliki modal produksi sendiri',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Produksi bertujuan menambah nilai guna bahan baku menjadi barang jadi.' },
          { key: 'B', text: 'Siswa yang membeli dan memakan kue di kantin berperan sebagai konsumen.' },
          { key: 'C', text: 'Kegiatan distribusi bertugas mengubah bahan mentah menjadi kue.' },
          { key: 'D', text: 'Kegiatan ekonomi tidak saling berkaitan satu sama lain.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Mengolah tepung dan gula menjadi kue termasuk kegiatan produksi.', correct_value: 'Sesuai' },
          { id: 'cat-2', statement: 'Kurir yang menyalurkan barang dari pabrik ke warung disebut distributor.', correct_value: 'Sesuai' },
          { id: 'cat-3', statement: 'Membeli sepatu untuk dipakai sekolah adalah kegiatan distribusi.', correct_value: 'Tidak Sesuai' },
        ],
        category_positive_label: 'Sesuai',
        category_negative_label: 'Tidak Sesuai',
        matching_premises: [
          { id: 'p1', premise: 'Kegiatan Produksi', correct_match_id: 't1' },
          { id: 'p2', premise: 'Kegiatan Distribusi', correct_match_id: 't2' },
          { id: 'p3', premise: 'Kegiatan Konsumsi', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Membuat kue dari tepung dan gula' },
          { id: 't2', target: 'Menyalurkan kue dari dapur ke toko-toko' },
          { id: 't3', target: 'Siswa menikmati kue saat jam istirahat' },
        ],
        essay_rubric: {
          guidelines: ['Membedakan peran produsen, distributor, dan konsumen dengan contoh nyata di lingkungan sekolah'],
          sample_answer: 'Produsen mengolah bahan menjadi barang jadi (penjual membuat kue), distributor menyalurkan barang ke kantin, dan konsumen memakai/menikmati barang tersebut (siswa membeli kue).',
        },
        explanation: 'Produsen adalah pihak yang menghasilkan barang/jasa atau menambah nilai guna suatu bahan.',
      };
    }
    if (grade === '8') {
      return {
        topic: topic || 'Pergerakan Nasional & Sumpah Pemuda (IPS Kelas 8)',
        question_text:
          'Berdirinya organisasi Budi Utomo pada tanggal 20 Mei 1908 menandai perubahan strategi perjuangan bangsa Indonesia dalam melawan penjajahan, yaitu beralih dari perjuangan bersifat kedaerahan menuju...',
        option_a: 'Perjuangan terorganisasi secara modern melalui jalur pendidikan, pers, dan persatuan nasional',
        option_b: 'Perlawanan senjata secara terpisah di masing-masing kerajaan lokal',
        option_c: 'Penyerahan seluruh urusan pemerintahan kepada pihak kolonial tanpa syarat',
        option_d: 'Pembentukan serikat dagang yang hanya mengutamakan keuntungan individu',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Tanggal 20 Mei diperingati sebagai Hari Kebangkitan Nasional.' },
          { key: 'B', text: 'Perjuangan modern digerakkan oleh kaum terpelajar dan organisasi massa.' },
          { key: 'C', text: 'Sumpah Pemuda 1928 melemahkan semangat persatuan bahasa Indonesia.' },
          { key: 'D', text: 'Perlawanan sebelum 1908 sudah bersifat nasional terpusat.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Budi Utomo dipelopori oleh dr. Sutomo dan para pelajar STOVIA.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Sumpah Pemuda 28 Oktober 1928 menegaskan satu tanah air, satu bangsa, satu bahasa.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Perjuangan sesudah 1908 hanya mengandalkan kekuatan fisik tanpa diplomasi.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: '20 Mei 1908', correct_match_id: 't1' },
          { id: 'p2', premise: '28 Oktober 1928', correct_match_id: 't2' },
          { id: 'p3', premise: 'Ki Hajar Dewantara', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Lahirnya Budi Utomo (Kebangkitan Nasional)' },
          { id: 't2', target: 'Ikrar Sumpah Pemuda' },
          { id: 't3', target: 'Pendiri Taman Siswa (jalur pendidikan)' },
        ],
        essay_rubric: {
          guidelines: ['Membandingkan ciri perjuangan sebelum 1908 (kedaerahan, fisik) dan sesudah 1908 (organisasi modern, nasional, kaum terpelajar)'],
          sample_answer: 'Sebelum 1908 perjuangan bersifat kedaerahan dan bergantung pada tokoh kharismatik, sedangkan setelah 1908 digerakkan organisasi modern kaum terpelajar yang bervisi persatuan nasional.',
        },
        explanation: 'Lahirnya Budi Utomo (1908) mengawali fase pergerakan nasional yang terorganisasi secara modern dan berorientasi persatuan seluruh bangsa.',
      };
    }
    return {
      topic: topic || 'Perkembangan Ekonomi Digital & Literasi Finansial (IPS Kelas 9)',
      question_text:
        'Saat berbelanja melalui aplikasi lokapasar (e-commerce), Nanda memilih membayar menggunakan QRIS daripada uang tunai. Salah satu manfaat utama penggunaan alat pembayaran digital tersebut bagi pelaku UMKM adalah...',
      option_a: 'Pencatatan transaksi tercatat otomatis, praktis, dan mengurangi risiko uang palsu',
      option_b: 'Menghilangkan kewajiban pelaku usaha untuk menghitung modal dan keuntungan',
      option_c: 'Membuat harga seluruh barang dagangan turun tanpa dipengaruhi biaya produksi',
      option_d: 'Membatasi pembeli hanya dari lingkungan RT yang sama saja',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Transaksi digital mempercepat proses pembayaran tanpa repot mencari uang kembalian.' },
        { key: 'B', text: 'Pengguna tetap wajib menjaga kerahasiaan PIN dan kode OTP demi keamanan.' },
        { key: 'C', text: 'Dompet digital tidak memerlukan koneksi jaringan maupun perangkat ponsel.' },
        { key: 'D', text: 'Semua tautan yang dikirim orang asing melalui pesan singkat aman untuk diklik.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'QRIS mempermudah transaksi nontunai lintas aplikasi pembayaran di Indonesia.', correct_value: 'Sesuai' },
        { id: 'cat-2', statement: 'Memberikan kode OTP kepada pihak lain merupakan kebiasaan aman bertransaksi.', correct_value: 'Tidak Sesuai' },
        { id: 'cat-3', statement: 'Ekonomi digital membuka peluang pemasaran produk lokal hingga ke luar daerah.', correct_value: 'Sesuai' },
      ],
      category_positive_label: 'Sesuai',
      category_negative_label: 'Tidak Sesuai',
      matching_premises: [
        { id: 'p1', premise: 'QRIS', correct_match_id: 't1' },
        { id: 'p2', premise: 'Kode OTP', correct_match_id: 't2' },
        { id: 'p3', premise: 'Lokapasar (E-Commerce)', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Standar kode QR pembayaran nontunai nasional' },
        { id: 't2', target: 'Kode verifikasi rahasia keamanan transaksi' },
        { id: 't3', target: 'Platform jual beli barang secara daring' },
      ],
      essay_rubric: {
        guidelines: ['Menyebutkan minimal 2 manfaat dan 2 risiko transaksi digital beserta pencegahannya'],
        sample_answer: 'Manfaatnya antara lain transaksi lebih cepat dan jangkauan pasar lebih luas. Risikonya adalah penipuan daring atau pencurian data, yang dapat dicegah dengan tidak membagikan PIN/OTP serta mengecek keaslian toko.',
      },
      explanation: 'Pembayaran digital via QRIS membantu UMKM mencatat pemasukan secara rapi, efisien, dan terhindar dari risiko uang palsu.',
    };
  }

  if (s.includes('pancasila') || s.includes('ppkn') || s.includes('pkn')) {
    if (grade === '7') {
      return {
        topic: topic || 'Norma dalam Kehidupan Bermasyarakat (Kelas 7)',
        question_text:
          'Setiap pagi sebelum masuk gerbang sekolah, siswa kelas 7 membiasakan diri mengantre dengan tertib saat pengecekan seragam dan memberi salam kepada guru piket. Sikap memberi salam kepada guru tersebut mencerminkan ketaatan terhadap norma...',
        option_a: 'Norma kesopanan',
        option_b: 'Norma hukum tertulis',
        option_c: 'Norma lalu lintas internasional',
        option_d: 'Norma ekonomi pasar',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Norma kesopanan bersumber dari pergaulan dan tata krama masyarakat setempat.' },
          { key: 'B', text: 'Pelanggaran norma hukum memiliki sanksi tegas yang memaksa dari negara.' },
          { key: 'C', text: 'Norma kesusilaan bersumber dari hati nurani manusia.' },
          { key: 'D', text: 'Norma agama tidak mengatur hubungan manusia dengan sesama.' },
        ],
        correct_complex_answers: ['A', 'B', 'C'],
        category_statements: [
          { id: 'cat-1', statement: 'Berbicara santun kepada orang tua merupakan contoh norma kesopanan.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Mengenakan helm SNI saat berkendara merupakan contoh norma hukum.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Sanksi norma kesopanan berupa hukuman penjara dari pengadilan.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Norma Agama', correct_match_id: 't1' },
          { id: 'p2', premise: 'Norma Kesusilaan', correct_match_id: 't2' },
          { id: 'p3', premise: 'Norma Hukum', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Bersumber dari wahyu Tuhan Yang Maha Esa' },
          { id: 't2', target: 'Bersumber dari suara hati nurani manusia' },
          { id: 't3', target: 'Bersumber dari peraturan perundang-undangan negara' },
        ],
        essay_rubric: {
          guidelines: ['Menjelaskan pentingnya menaati norma di sekolah untuk menciptakan ketertiban dan saling menghormati'],
          sample_answer: 'Ketaatan pada norma menciptakan suasana sekolah yang tertib, aman, serta menumbuhkan rasa saling menghormati antarwarga sekolah.',
        },
        explanation: 'Memberi salam kepada guru bersumber dari tata pergaulan dan sopan santun yang berlaku di lingkungan sekolah/masyarakat (norma kesopanan).',
      };
    }

    if (grade === '8') {
      return {
        topic: topic || 'Tata Urutan Peraturan Perundang-undangan RI (Kelas 8)',
        question_text:
          'Menurut UU Nomor 12 Tahun 2011 tentang Pembentukan Peraturan Perundang-undangan di Indonesia, aturan hukum tertinggi yang menjadi sumber rujukan utama bagi seluruh peraturan di bawahnya adalah...',
        option_a: 'UUD Negara Republik Indonesia Tahun 1945',
        option_b: 'Peraturan Pemerintah (PP)',
        option_c: 'Peraturan Presiden (Perpres)',
        option_d: 'Peraturan Daerah (Perda) Provinsi',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Peraturan yang lebih rendah tidak boleh bertentangan dengan peraturan di atasnya.' },
          { key: 'B', text: 'Undang-Undang (UU) berada langsung di bawah Ketetapan MPR.' },
          { key: 'C', text: 'Peraturan Daerah Kabupaten/Kota kedudukannya lebih tinggi daripada Peraturan Pemerintah.' },
          { key: 'D', text: 'Pancasila berkedudukan sebagai sumber dari segala sumber hukum negara.' },
        ],
        correct_complex_answers: ['A', 'B', 'D'],
        category_statements: [
          { id: 'cat-1', statement: 'UUD NRI Tahun 1945 berada pada puncak hierarki peraturan perundang-undangan.', correct_value: 'Sesuai' },
          { id: 'cat-2', statement: 'Peraturan Presiden kedudukannya berada di atas Undang-Undang.', correct_value: 'Tidak Sesuai' },
          { id: 'cat-3', statement: 'Setiap warga negara berhak berpartisipasi menaati aturan yang berlaku.', correct_value: 'Sesuai' },
        ],
        category_positive_label: 'Sesuai',
        category_negative_label: 'Tidak Sesuai',
        matching_premises: [
          { id: 'p1', premise: 'Hierarki Tertinggi', correct_match_id: 't1' },
          { id: 'p2', premise: 'Dibentuk DPR bersama Presiden', correct_match_id: 't2' },
          { id: 'p3', premise: 'Berlaku di tingkat wilayah daerah', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'UUD NRI Tahun 1945' },
          { id: 't2', target: 'Undang-Undang (UU)' },
          { id: 't3', target: 'Peraturan Daerah (Perda)' },
        ],
        essay_rubric: {
          guidelines: ['Menyebutkan contoh dampak jika suatu aturan daerah bertentangan dengan aturan nasional di atasnya'],
          sample_answer: 'Jika aturan di bawah bertentangan dengan peraturan di atasnya, akan timbul ketidakpastian hukum sehingga peraturan tersebut dapat dibatalkan melalui uji materi.',
        },
        explanation: 'Dalam tata urutan peraturan perundang-undangan Indonesia, UUD NRI Tahun 1945 menempati posisi tertinggi sebagai hukum dasar tertulis.',
      };
    }

    return {
      topic: topic || 'Keseimbangan Hak, Kewajiban, dan Kebebasan Berpendapat (Kelas 9)',
      question_text:
        'Sebagai pelajar di era digital, kebebasan menyampaikan pendapat di media sosial dijamin oleh UUD NRI Tahun 1945. Namun, pelaksanaan hak tersebut tetap harus diimbangi dengan kewajiban untuk...',
      option_a: 'Menjaga etika berkomunikasi, menghindari ujaran kebencian, dan memastikan kebenaran informasi',
      option_b: 'Menyebarkan berita sensasional secepat mungkin tanpa memeriksa sumbernya',
      option_c: 'Memaksa orang lain agar selalu menyetujui pendapat pribadi di kolom komentar',
      option_d: 'Menggunakan identitas anonim agar bebas mengkritik tanpa tanggung jawab hukum',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Kemerdekaan menyampaikan pendapat diatur pula dengan batas penghormatan hak orang lain.' },
        { key: 'B', text: 'Pasal 28E Ayat (3) UUD 1945 menjamin kebebasan berserikat, berkumpul, dan mengeluarkan pendapat.' },
        { key: 'C', text: 'Hak warga negara dapat dituntut tanpa perlu melaksanakan kewajiban sama sekali.' },
        { key: 'D', text: 'Penyebaran fitnah termasuk kebebasan berekspresi yang dilindungi undang-undang.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Hak dan kewajiban warga negara harus dilaksanakan secara seimbang.', correct_value: 'Benar' },
        { id: 'cat-2', statement: 'Menyaring kebenaran informasi sebelum membagikan termasuk etika bermedia sosial.', correct_value: 'Benar' },
        { id: 'cat-3', statement: 'Kritik yang disertai penghinaan fisik dibenarkan oleh konstitusi.', correct_value: 'Salah' },
      ],
      category_positive_label: 'Benar',
      category_negative_label: 'Salah',
      matching_premises: [
        { id: 'p1', premise: 'Pasal 27 Ayat (1) UUD 1945', correct_match_id: 't1' },
        { id: 'p2', premise: 'Pasal 31 Ayat (1) UUD 1945', correct_match_id: 't2' },
        { id: 'p3', premise: 'Etika berpendapat di ruang digital', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Kesamaan kedudukan di dalam hukum dan pemerintahan' },
        { id: 't2', target: 'Hak setiap warga negara mendapat pendidikan' },
        { id: 't3', target: 'Santun, berbasis fakta, dan bebas hoaks' },
      ],
      essay_rubric: {
        guidelines: ['Menjelaskan hubungan timbal balik antara hak berpendapat dan kewajiban menghormati hak orang lain'],
        sample_answer: 'Pelaksanaan hak menyampaikan pendapat harus diiringi kewajiban menjaga ketertiban umum, memakai bahasa santun, serta tidak menyebarkan fitnah atau hoaks.',
      },
      explanation: 'Kebebasan berpendapat yang bertanggung jawab mengharuskan pelajar menjaga etika, menghormati hak orang lain, serta memverifikasi fakta.',
    };
  }

  if (s.includes('informatika') || s.includes('tik')) {
    if (grade === '7') {
      return {
        topic: topic || 'Berpikir Komputasional & Perangkat Keras Komputer (Kelas 7)',
        question_text:
          'Saat menyusun jadwal piket kelas agar adil dan tidak bentrok dengan jadwal ekstrakurikuler, siswa membagi tugas besar menjadi bagian-bagian kecil berdasarkan hari dan jenis pekerjaan. Prinsip berpikir komputasional yang diterapkan adalah...',
        option_a: 'Dekomposisi (Decomposition)',
        option_b: 'Pengenalan Pola (Pattern Recognition)',
        option_c: 'Abstraksi (Abstraction)',
        option_d: 'Algoritma (Algorithm)',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Dekomposisi memecah masalah kompleks menjadi sub-masalah yang lebih mudah dikelola.' },
          { key: 'B', text: 'Algoritma adalah langkah-langkah logis yang terurut untuk menyelesaikan masalah.' },
          { key: 'C', text: 'Monitor dan printer termasuk perangkat masukan (input device).' },
          { key: 'D', text: 'Keyboard dan mouse bertugas mengeluarkan cetakan kertas.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Keyboard dan pemindai (scanner) adalah perangkat masukan (input).', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Dekomposisi berarti membuang bagian penting agar soal menjadi rumit.', correct_value: 'Salah' },
          { id: 'cat-3', statement: 'Fungsi =AVERAGE() di pengolah angka dipakai untuk mencari nilai rata-rata.', correct_value: 'Benar' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Perangkat Masukan (Input)', correct_match_id: 't1' },
          { id: 'p2', premise: 'Perangkat Pemroses', correct_match_id: 't2' },
          { id: 'p3', premise: 'Perangkat Keluaran (Output)', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: 'Keyboard dan Mouse' },
          { id: 't2', target: 'CPU / Prosesor' },
          { id: 't3', target: 'Monitor dan Printer' },
        ],
        essay_rubric: {
          guidelines: ['Menjelaskan fungsi dekomposisi dengan contoh sehari-hari siswa kelas 7'],
          sample_answer: 'Dekomposisi memecah tugas besar menjadi langkah kecil yang mudah dikerjakan, misalnya membagi proyek majalah dinding menjadi tim penulisan, ilustrasi, dan tata letak.',
        },
        explanation: 'Dekomposisi adalah teknik memecah persoalan besar menjadi bagian-bagian kecil agar lebih mudah diselesaikan.',
      };
    }

    if (grade === '8') {
      return {
        topic: topic || 'Sistem Bilangan Biner dan Desimal (Informatika Kelas 8)',
        question_text:
          'Dalam sistem komputer, semua data diolah dalam bentuk bilangan biner (basis 2). Nilai bilangan desimal $13_{10}$ jika dikonversi ke dalam bilangan biner adalah...',
        option_a: '$1101_2$',
        option_b: '$1011_2$',
        option_c: '$1110_2$',
        option_d: '$1001_2$',
        correct_answer: 'A',
        complex_options: [
          { key: 'A', text: 'Bilangan biner hanya menggunakan angka 0 dan 1.' },
          { key: 'B', text: '$1101_2$ bernilai $(1\\times 8) + (1\\times 4) + (0\\times 2) + (1\\times 1) = 13$.' },
          { key: 'C', text: 'Nilai $1000_2$ dalam desimal adalah $16$.' },
          { key: 'D', text: 'Sistem biner menggunakan basis 10 seperti perhitungan manusia.' },
        ],
        correct_complex_answers: ['A', 'B'],
        category_statements: [
          { id: 'cat-1', statement: 'Basis bilangan biner adalah 2 (digit 0 dan 1).', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Bilangan biner $1010_2$ setara dengan desimal $10$.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Angka 2 boleh muncul dalam penulisan bilangan biner.', correct_value: 'Salah' },
        ],
        category_positive_label: 'Benar',
        category_negative_label: 'Salah',
        matching_premises: [
          { id: 'p1', premise: 'Desimal $5_{10}$', correct_match_id: 't1' },
          { id: 'p2', premise: 'Desimal $10_{10}$', correct_match_id: 't2' },
          { id: 'p3', premise: 'Desimal $13_{10}$', correct_match_id: 't3' },
        ],
        matching_targets: [
          { id: 't1', target: '$101_2$' },
          { id: 't2', target: '$1010_2$' },
          { id: 't3', target: '$1101_2$' },
        ],
        essay_rubric: {
          guidelines: ['Menunjukkan pembagian berulang dengan 2 atau penjumlahan pangkat 2 ($8+4+0+1$)'],
          sample_answer: '$13 = 8 + 4 + 0 + 1 = 1\\cdot 2^3 + 1\\cdot 2^2 + 0\\cdot 2^1 + 1\\cdot 2^0$, sehingga binernya adalah $1101_2$.',
        },
        explanation: 'Pembagian berulang: $13/2 = 6$ sisa $1$; $6/2 = 3$ sisa $0$; $3/2 = 1$ sisa $1$; $1/2 = 0$ sisa $1$. Dibaca dari bawah: $1101_2$.',
      };
    }

    // Grade 9 Informatika (Flowchart & Keamanan Siber)
    return {
      topic: topic || 'Diagram Alir (Flowchart) Percabangan & Etika Siber (Kelas 9)',
      question_text:
        'Perhatikan flowchart penentuan ketuntasan belajar di bawah ini. Jika seorang siswa memperoleh nilai ujian $72$ dan mengikuti alur keputusan "Nilai $\\ge 75$?", jalur hasil yang ditempuh program adalah...',
      svg_code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260">
        <rect width="460" height="260" rx="14" fill="#0f172a" stroke="#3b82f6" stroke-width="2"/>
        <text x="230" y="28" fill="#60a5fa" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">FLOWCHART PERCABANGAN ALGORITMA (KELAS 9)</text>
        <rect x="180" y="45" width="100" height="28" rx="14" fill="#2563eb"/>
        <text x="230" y="63" fill="#fff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">MULAI</text>
        <line x1="230" y1="73" x2="230" y2="100" stroke="#94a3b8" stroke-width="2"/>
        <polygon points="230,100 305,135 230,170 155,135" fill="#d97706" stroke="#fcd34d" stroke-width="2"/>
        <text x="230" y="139" fill="#fff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Nilai ≥ 75?</text>
        <text x="320" y="128" fill="#4ade80" font-family="sans-serif" font-size="11" font-weight="bold">Ya</text>
        <line x1="305" y1="135" x2="345" y2="135" stroke="#4ade80" stroke-width="2"/>
        <rect x="345" y="120" width="90" height="30" rx="6" fill="#16a34a"/>
        <text x="390" y="139" fill="#fff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">TUNTAS</text>
        <text x="242" y="190" fill="#f87171" font-family="sans-serif" font-size="11" font-weight="bold">Tidak</text>
        <line x1="230" y1="170" x2="230" y2="205" stroke="#f87171" stroke-width="2"/>
        <rect x="175" y="205" width="110" height="30" rx="6" fill="#dc2626"/>
        <text x="230" y="224" fill="#fff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">REMEDIAL</text>
      </svg>`,
      option_a: 'Kondisi bernilai salah (Tidak), sehingga diarahkan ke proses REMEDIAL',
      option_b: 'Kondisi bernilai benar (Ya), sehingga langsung mencetak status TUNTAS',
      option_c: 'Program berhenti di simbol belah ketupat tanpa keluaran apa pun',
      option_d: 'Nilai 72 otomatis diubah menjadi 80 oleh simbol persegi panjang',
      correct_answer: 'A',
      complex_options: [
        { key: 'A', text: 'Simbol belah ketupat (diamond) dipakai untuk percabangan keputusan kondisi.' },
        { key: 'B', text: 'Jika nilai siswa tepat $75$, kondisi "Nilai $\\ge 75$?" bernilai Ya (TUNTAS).' },
        { key: 'C', text: 'Simbol kapsul/oval MULAI digunakan untuk proses perhitungan matematika.' },
        { key: 'D', text: 'Nilai $72$ memenuhi syarat $\\ge 75$.' },
      ],
      correct_complex_answers: ['A', 'B'],
      category_statements: [
        { id: 'cat-1', statement: 'Simbol belah ketupat melambangkan pengambilan keputusan (decision).', correct_value: 'Benar' },
        { id: 'cat-2', statement: 'Siswa dengan nilai 75 akan diarahkan ke cabang REMEDIAL.', correct_value: 'Salah' },
        { id: 'cat-3', statement: 'Siswa dengan nilai 72 masuk ke jalur Tidak menuju REMEDIAL.', correct_value: 'Benar' },
      ],
      category_positive_label: 'Benar',
      category_negative_label: 'Salah',
      matching_premises: [
        { id: 'p1', premise: 'Simbol Oval / Kapsul', correct_match_id: 't1' },
        { id: 'p2', premise: 'Simbol Belah Ketupat', correct_match_id: 't2' },
        { id: 'p3', premise: 'Simbol Persegi Panjang', correct_match_id: 't3' },
      ],
      matching_targets: [
        { id: 't1', target: 'Mulai atau Selesai (Terminator)' },
        { id: 't2', target: 'Percabangan Keputusan (Decision)' },
        { id: 't3', target: 'Langkah Proses / Tindakan' },
      ],
      essay_rubric: {
        guidelines: ['Menjelaskan makna kondisi $\\ge 75$ dan menelusuri alur flowchart untuk nilai 72 dan 75'],
        sample_answer: 'Nilai 72 lebih kecil dari 75 sehingga kondisi bernilai Tidak dan masuk ke cabang REMEDIAL. Sebaliknya, nilai 75 memenuhi kondisi $\\ge 75$ sehingga masuk ke cabang TUNTAS.',
      },
      explanation: 'Karena $72 < 75$, syarat "Nilai $\\ge 75$" tidak terpenuhi sehingga alur menuju cabang "Tidak" yaitu REMEDIAL.',
    };
  }

  // Fallback for PAI / PJOK / Seni Budaya / Mulok / Lainnya tailored to grade & topic
  const context = getKemendikdasmenCurriculumContext(subjectName, [`Kelas ${grade}`], undefined, topic);
  const focusChapter = topic.trim() || context.relevantChapters[0]?.replace(/^Kelas \d:\s*/, '') || `Materi Inti ${subjectName}`;

  return {
    topic: focusChapter,
    question_text: `Dalam pembelajaran LKS ${subjectName} untuk Kelas ${grade} SMP/MTs pada materi "${focusChapter}", siswa diminta menerapkan pemahaman konsep tersebut dalam kegiatan sehari-hari di sekolah. Tindakan atau kesimpulan manakah yang paling tepat sesuai buku paket Kemendikdasmen?`,
    option_a: `Menerapkan prinsip pokok ${focusChapter} secara terstruktur, kontekstual, dan bertanggung jawab dalam situasi nyata`,
    option_b: `Menghafalkan istilah ${focusChapter} secara terpisah tanpa memahami penerapannya di lingkungan sekitar`,
    option_c: `Mengabaikan keterkaitan antar-konsep pada ${focusChapter} karena dianggap tidak berpengaruh`,
    option_d: `Menyimpulkan hasil pengamatan secara tergesa-gesa tanpa memeriksa kesesuaian fakta materi`,
    correct_answer: 'A',
    complex_options: [
      { key: 'A', text: `Penguasaan materi ${focusChapter} pada Kelas ${grade} menekankan pemahaman konsep dan aplikasi nyata.` },
      { key: 'B', text: `Pemecahan masalah ${subjectName} perlu didasarkan pada langkah yang runtut dan fakta yang valid.` },
      { key: 'C', text: `Materi ${focusChapter} hanya berlaku untuk hafalan teoretis tanpa konteks kehidupan.` },
      { key: 'D', text: `Pembelajaran Kelas ${grade} tidak memerlukan penalaran dan pembuktian.` },
    ],
    correct_complex_answers: ['A', 'B'],
    category_statements: [
      { id: 'cat-1', statement: `Materi "${focusChapter}" merupakan bagian dari capaian pembelajaran ${subjectName} Kelas ${grade} Fase D.`, correct_value: 'Sesuai' },
      { id: 'cat-2', statement: `Penerapan konsep pada soal LKS selalu mengaitkan teori dengan situasi kehidupan siswa.`, correct_value: 'Sesuai' },
      { id: 'cat-3', statement: `Penarikan kesimpulan dalam ${subjectName} tidak membutuhkan data pendukung.`, correct_value: 'Tidak Sesuai' },
    ],
    category_positive_label: 'Sesuai',
    category_negative_label: 'Tidak Sesuai',
    matching_premises: [
      { id: 'p1', premise: `Konsep Inti ${focusChapter}`, correct_match_id: 't1' },
      { id: 'p2', premise: `Sikap Ilmiah / Penalaran`, correct_match_id: 't2' },
      { id: 'p3', premise: `Aplikasi di Lingkungan Sekolah`, correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: `Pokok bahasan utama ${subjectName} Kelas ${grade}` },
      { id: 't2', target: `Menguji kebenaran informasi dengan bukti logis` },
      { id: 't3', target: `Praktik langsung dalam kehidupan pelajar sehari-hari` },
    ],
    essay_rubric: {
      guidelines: [
        `Menjelaskan inti materi "${focusChapter}" sesuai konteks Kelas ${grade}`,
        'Memberikan satu contoh penerapan nyata di sekolah atau rumah secara jelas',
      ],
      sample_answer: `Pada materi ${focusChapter} Kelas ${grade}, siswa memahami prinsip dasarnya lalu mempraktikkannya dalam kegiatan nyata di sekolah secara runtut dan bertanggung jawab.`,
    },
    explanation: `Sesuai capaian pembelajaran ${subjectName} Kelas ${grade} (Kurikulum Kemendikdasmen), pemahaman materi "${focusChapter}" diarahkan pada aplikasi nyata yang runtut dan logis.`,
  };
}

/**
 * Generates an authentic Kemendikdasmen LKS-style question offline (for standalone / fallback)
 * matched to the requested Subject, Class Grade (7, 8, or 9), Topic, and Question Type.
 */
export function generateLksOfflineQuestion(params: {
  subjectName: string;
  topic?: string;
  targetClasses?: string[];
  gradeLevel?: string;
  questionType?: QuestionType;
  cognitiveLevel?: CognitiveLevel;
  includeImage?: boolean | 'auto';
}) {
  const {
    subjectName,
    topic = '',
    targetClasses,
    gradeLevel,
    questionType = 'PG_SEDERHANA',
    cognitiveLevel = 'C3_MENGAPLIKASI',
    includeImage = 'auto',
  } = params;

  const selectedGrades = resolveSelectedGrades(targetClasses, gradeLevel);
  // Pick primary grade for concrete LKS example (defaults to middle/selected grade)
  const primaryGrade: GradeKey =
    selectedGrades.length === 1 ? selectedGrades[0] : selectedGrades.includes('8') ? '8' : selectedGrades[0];

  const preset = getGradePresetForSubject(subjectName, primaryGrade, topic);
  const hasSvgPreset = Boolean(preset.svg_code);

  let finalImageUrl: string | undefined;
  if (includeImage === true) {
    finalImageUrl = browserSafeSvgToDataUri(
      preset.svg_code ||
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 240" width="460" height="240">
          <rect width="460" height="240" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="230" y="42" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">STIMULUS LKS KEMENDIKDASMEN • KELAS ${primaryGrade}</text>
          <rect x="30" y="65" width="400" height="145" rx="10" fill="#1e293b" stroke="#475569"/>
          <text x="230" y="118" fill="#f8fafc" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">${subjectName.toUpperCase()}</text>
          <text x="230" y="148" fill="#fbbf24" font-family="sans-serif" font-size="12" text-anchor="middle">${(topic || preset.topic).slice(0, 48)}</text>
        </svg>`
    );
  } else if (includeImage === 'auto' && hasSvgPreset && preset.svg_code) {
    finalImageUrl = browserSafeSvgToDataUri(preset.svg_code);
  }

  const basePayload = {
    success: true,
    is_relevant: true,
    subject_match: subjectName,
    topic: preset.topic,
    question_type: questionType,
    cognitive_level: cognitiveLevel,
    score_weight: questionType === 'URAIAN_ANALISIS' ? 20 : 10,
    question_text: preset.question_text,
    has_image: Boolean(finalImageUrl),
    image_url: finalImageUrl,
    image_position: 'TOP' as const,
    image_alignment: 'center' as const,
    image_size: 'md' as const,
    explanation: preset.explanation,
  };

  if (questionType === 'PG_KOMPLEKS') {
    return {
      ...basePayload,
      question_text: `${preset.question_text.replace(/\.\.\.$/, '.')}\n\nBerdasarkan informasi dan materi ${subjectName} Kelas ${primaryGrade} tersebut, pilihlah pernyataan yang BENAR (jawaban benar lebih dari satu)!`,
      complex_options: preset.complex_options,
      correct_complex_answers: preset.correct_complex_answers,
    };
  }

  if (questionType === 'PG_KATEGORI') {
    return {
      ...basePayload,
      question_text: `${preset.question_text.replace(/\.\.\.$/, '.')}\n\nTentukan apakah masing-masing pernyataan berikut Benar atau Salah berdasarkan konsep materi di atas!`,
      category_positive_label: 'Benar',
      category_negative_label: 'Salah',
      category_statements: preset.category_statements.map((st) => ({
        ...st,
        correct_value:
          st.correct_value === 'Tidak Sesuai' || st.correct_value === 'Salah'
            ? 'Salah'
            : 'Benar',
      })),
    };
  }

  if (questionType === 'PG_MENJODOHKAN') {
    return {
      ...basePayload,
      question_text: `Berdasarkan materi "${preset.topic}" (${subjectName} Kelas ${primaryGrade}), pasangkanlah konsep atau pernyataan di lajur kiri dengan hasil atau penjelasan yang paling tepat di lajur kanan!`,
      matching_premises: preset.matching_premises,
      matching_targets: preset.matching_targets,
    };
  }

  if (questionType === 'URAIAN_ANALISIS') {
    return {
      ...basePayload,
      question_text: `${preset.question_text.replace(/\.\.\.$/, '.')}\n\nTuliskan langkah penyelesaian atau analisis jawabanmu secara runtut dan jelas sesuai konsep ${subjectName} Kelas ${primaryGrade}!`,
      essay_rubric: preset.essay_rubric,
    };
  }

  return {
    ...basePayload,
    option_a: preset.option_a,
    option_b: preset.option_b,
    option_c: preset.option_c,
    option_d: preset.option_d,
    correct_answer: preset.correct_answer,
  };
}

export type TkaMultipleChoiceType = 'PG_SEDERHANA' | 'PG_KOMPLEKS' | 'PG_KATEGORI';

const DEFAULT_TKA_TYPES: TkaMultipleChoiceType[] = ['PG_SEDERHANA', 'PG_KOMPLEKS', 'PG_KATEGORI'];

/**
 * Distributes a desired question count evenly across selected TKA multiple-choice types
 * (PG Sederhana, PG Kompleks, PG Benar-Salah) in standard exam sequence.
 */
export function buildTkaTypeSchedule(
  count: number,
  allowedTypes?: TkaMultipleChoiceType[]
): TkaMultipleChoiceType[] {
  const safeCount = Math.max(1, Math.min(40, Math.round(Number(count) || 1)));
  const uniqueTypes = (allowedTypes && allowedTypes.length > 0 ? allowedTypes : DEFAULT_TKA_TYPES).filter(
    (t, idx, arr) => DEFAULT_TKA_TYPES.includes(t) && arr.indexOf(t) === idx
  );
  const activeTypes = uniqueTypes.length > 0 ? uniqueTypes : DEFAULT_TKA_TYPES;

  const counts = new Map<TkaMultipleChoiceType, number>();
  activeTypes.forEach((t) => counts.set(t, 0));

  for (let i = 0; i < safeCount; i++) {
    const t = activeTypes[i % activeTypes.length];
    counts.set(t, (counts.get(t) || 0) + 1);
  }

  const ordered: TkaMultipleChoiceType[] = [];
  (['PG_SEDERHANA', 'PG_KOMPLEKS', 'PG_KATEGORI'] as const).forEach((t) => {
    const n = counts.get(t) || 0;
    for (let k = 0; k < n; k++) ordered.push(t);
  });
  return ordered;
}

const CONTEXT_SCENARIOS = [
  'kegiatan praktikum dan diskusi kelompok siswa di kelas',
  'studi kasus permasalahan sehari-hari di lingkungan sekolah',
  'pengamatan tabel data dan proyek penguatan profil pelajar',
  'latihan evaluasi pemahaman konsep pada Lembar Kerja Siswa (LKS)',
  'simulasi penerapan materi dalam kehidupan bermasyarakat',
];

const COGNITIVE_CYCLE: CognitiveLevel[] = [
  'C2_MEMAHAMI',
  'C3_MENGAPLIKASI',
  'C4_MENGANALISIS',
];

/**
 * Generates a batch of distinct, grade- and subject-aligned LKS/TKA multiple-choice questions
 * (PG Sederhana, PG Kompleks, PG Benar-Salah) for standalone/offline generation.
 */
export function generateBatchLksOfflineQuestions(params: {
  subjectName: string;
  topic?: string;
  targetClasses?: string[];
  gradeLevel?: string;
  questionCount?: number;
  tkaTypes?: TkaMultipleChoiceType[];
  cognitiveLevel?: CognitiveLevel | 'AUTO_MIX';
  includeImage?: boolean | 'auto';
}) {
  const {
    subjectName,
    topic = '',
    targetClasses,
    gradeLevel,
    questionCount = 5,
    tkaTypes,
    cognitiveLevel = 'AUTO_MIX',
    includeImage = 'auto',
  } = params;

  const selectedGrades = resolveSelectedGrades(targetClasses, gradeLevel);
  const normalizedClasses = normalizeTargetClasses(targetClasses);
  const context = getKemendikdasmenCurriculumContext(subjectName, normalizedClasses, gradeLevel, topic);
  const schedule = buildTkaTypeSchedule(questionCount, tkaTypes);

  const chapterPool =
    topic.trim().length > 0
      ? [topic.trim(), ...context.relevantChapters.filter((c) => !c.toLowerCase().includes(topic.trim().toLowerCase()))]
      : context.relevantChapters;

  const drafted = schedule.map((qType, idx) => {
    const grade = selectedGrades[idx % selectedGrades.length];
    const rawChapter = chapterPool[idx % Math.max(1, chapterPool.length)] || subjectName;
    const cleanChapter = rawChapter.replace(/^Kelas \d:\s*/i, '').replace(/^\[Kls \d\]\s*/i, '').trim();
    const targetChapter = cleanChapter || topic.trim() || subjectName;
    const chosenCog: CognitiveLevel =
      cognitiveLevel === 'AUTO_MIX' ? COGNITIVE_CYCLE[idx % COGNITIVE_CYCLE.length] : cognitiveLevel;
    const scenarioNote = CONTEXT_SCENARIOS[idx % CONTEXT_SCENARIOS.length];
    const generated = generateLksOfflineQuestion({
      subjectName,
      topic: targetChapter,
      targetClasses: [`Kelas ${grade}`],
      gradeLevel: `Kelas ${grade}`,
      questionType: qType,
      cognitiveLevel: chosenCog,
      includeImage: idx < 2 ? includeImage : includeImage === true,
    });
    const varied = buildDistinctQuestionFrame({
      index: idx,
      subjectName,
      grade,
      chapter: targetChapter,
      scenario: scenarioNote,
      questionType: qType,
    });

    return {
      ...generated,
      ...varied,
      topic: targetChapter,
      cognitive_level: chosenCog,
      question_type: qType,
      target_classes: normalizedClasses,
      source_mode: 'offline-lks' as const,
    };
  });

  return keepDistinctQuestions(drafted, questionCount);
}

function normalizeComparableText(value: string): string {
  return value
    .toLowerCase()
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[soal\s+\d+[^\]]*\]/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(kelas|materi|siswa|dalam|pada|yang|dan|atau|untuk|dengan|adalah|merupakan)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function textSimilarity(left: string, right: string): number {
  const a = new Set(normalizeComparableText(left).split(' ').filter((word) => word.length > 3));
  const b = new Set(normalizeComparableText(right).split(' ').filter((word) => word.length > 3));
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  a.forEach((word) => {
    if (b.has(word)) shared += 1;
  });
  return shared / Math.max(a.size, b.size);
}

export function keepDistinctQuestions<T extends { question_text?: string; topic?: string }>(
  questions: T[],
  limit = questions.length
): T[] {
  const kept: T[] = [];
  for (const question of questions) {
    const text = String(question.question_text || '');
    const tooSimilar = kept.some(
      (existing) =>
        textSimilarity(text, String(existing.question_text || '')) >= 0.58 ||
        (question.topic &&
          existing.topic &&
          question.topic === existing.topic &&
          textSimilarity(text, String(existing.question_text || '')) >= 0.42)
    );
    if (!tooSimilar) kept.push(question);
    if (kept.length >= limit) break;
  }
  return kept;
}

function buildDistinctQuestionFrame(params: {
  index: number;
  subjectName: string;
  grade: string;
  chapter: string;
  scenario: string;
  questionType: string;
}) {
  const { index, subjectName, grade, chapter, scenario, questionType } = params;
  const frames = [
    {
      question_text: `Saat ${scenario}, kelompok siswa Kelas ${grade} harus memutuskan langkah paling tepat terkait "${chapter}" pada mata pelajaran ${subjectName}. Keputusan manakah yang paling sesuai?`,
      option_a: `Menyusun langkah penerapan ${chapter} berdasarkan bukti, urutan, dan tujuan kegiatan`,
      option_b: `Memilih cara tercepat tanpa mencocokkan dengan konsep ${chapter}`,
      option_c: `Mengganti materi ${chapter} dengan istilah lain yang lebih mudah dihafal`,
      option_d: `Menunda keputusan sampai seluruh anggota menyalin jawaban kelompok lain`,
    },
    {
      question_text: `Perhatikan data hasil kerja siswa Kelas ${grade} tentang "${chapter}". Data itu menunjukkan sebagian jawaban benar, tetapi alasan yang diberikan tidak nyambung. Analisis manakah yang paling tepat?`,
      option_a: `Jawaban akhir saja belum cukup; alasan harus sesuai konsep ${chapter}`,
      option_b: `Semua jawaban otomatis benar bila angka atau istilahnya mirip`,
      option_c: `Kesalahan alasan tidak perlu diperbaiki selama hasil akhirnya ada`,
      option_d: `Data pengamatan tidak boleh dipakai untuk menilai pemahaman ${subjectName}`,
    },
    {
      question_text: `Seorang siswa Kelas ${grade} membuat kesimpulan: "${chapter} selalu berhasil dalam setiap situasi tanpa pengecualian." Ditinjau dari materi ${subjectName}, penilaian manakah yang paling tepat?`,
      option_a: `Kesimpulan itu terlalu umum dan perlu dibatasi sesuai kondisi materi`,
      option_b: `Kesimpulan mutlak benar karena memakai nama materi ${chapter}`,
      option_c: `Kesimpulan tidak perlu diuji dengan contoh atau data`,
      option_d: `Materi ${chapter} tidak memiliki batas penerapan sama sekali`,
    },
    {
      question_text: `Guru meminta siswa Kelas ${grade} membandingkan dua cara menyelesaikan masalah "${chapter}" dalam konteks ${scenario}. Perbandingan manakah yang paling tepat?`,
      option_a: `Cara yang dipilih harus paling sesuai dengan konsep, data, dan tujuan masalah`,
      option_b: `Kedua cara selalu sama baiknya tanpa perlu melihat konteks`,
      option_c: `Cara yang lebih panjang otomatis lebih benar`,
      option_d: `Perbandingan tidak diperlukan karena ${subjectName} hanya menuntut hafalan`,
    },
    {
      question_text: `Dalam proyek Kelas ${grade}, siswa menemukan informasi baru tentang "${chapter}" yang bertentangan dengan dugaan awal. Tindakan ilmiah manakah yang paling tepat?`,
      option_a: `Memeriksa sumber, membandingkan dengan konsep ${chapter}, lalu memperbaiki kesimpulan`,
      option_b: `Mempertahankan dugaan awal agar laporan tidak perlu diubah`,
      option_c: `Menghapus data yang tidak sesuai keinginan kelompok`,
      option_d: `Mengganti mata pelajaran ${subjectName} dengan opini pribadi`,
    },
    {
      question_text: `Urutan kerja berikut digunakan siswa Kelas ${grade} untuk memahami "${chapter}": mengamati, menandai konsep penting, menguji contoh, lalu menyimpulkan. Langkah manakah yang paling menentukan kualitas kesimpulan?`,
      option_a: `Menguji contoh pada konsep ${chapter} sebelum membuat kesimpulan`,
      option_b: `Langsung menyimpulkan sebelum mengamati data`,
      option_c: `Menyalin definisi tanpa menghubungkannya dengan contoh`,
      option_d: `Melewatkan pengujian karena ${scenario} hanya bersifat formalitas`,
    },
  ];
  const frame = frames[index % frames.length];
  const complex = [
    { key: 'A', text: frame.option_a },
    { key: 'B', text: `Penerapan ${chapter} perlu mempertimbangkan kondisi nyata siswa Kelas ${grade}.` },
    { key: 'C', text: frame.option_c },
    { key: 'D', text: `Materi ${chapter} tidak berkaitan dengan kegiatan ${scenario}.` },
  ];
  const statements = [
    { id: `cat-${index}-1`, statement: frame.option_a, correct_value: 'Benar' },
    { id: `cat-${index}-2`, statement: frame.option_b, correct_value: 'Salah' },
    { id: `cat-${index}-3`, statement: `Konteks ${scenario} membantu menguji pemahaman ${chapter}.`, correct_value: 'Benar' },
  ];
  return {
    question_text:
      questionType === 'PG_KOMPLEKS'
        ? `${frame.question_text} Pilih semua pernyataan yang sesuai.`
        : questionType === 'PG_KATEGORI'
          ? `Tentukan Benar atau Salah untuk pernyataan tentang "${chapter}" pada konteks ${scenario}.`
          : frame.question_text,
    option_a: frame.option_a,
    option_b: frame.option_b,
    option_c: frame.option_c,
    option_d: frame.option_d,
    correct_answer: 'A',
    complex_options: complex,
    correct_complex_answers: ['A', 'B'],
    category_statements: statements,
    category_positive_label: 'Benar',
    category_negative_label: 'Salah',
    explanation: `Soal ${index + 1} menilai sudut berbeda dari materi "${chapter}" melalui ${scenario}, bukan mengulang rumusan soal sebelumnya.`,
  };
}
