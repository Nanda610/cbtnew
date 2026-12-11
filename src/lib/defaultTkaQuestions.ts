import { Exam, Question } from '@/src/types/cbt.ts';

// ============================================================================
// DAFTAR 10 MATA PELAJARAN UMUM SMP (KURIKULUM DIKDASMEN / MERDEKA TKA 2026)
// ============================================================================
export const ALL_SMP_GENERAL_EXAMS: Exam[] = [
  {
    id: 'exam-tka-bindo-01',
    title: 'TKA Literasi Membaca & Teks Informasi SMP 2026',
    subject_name: 'Bahasa Indonesia SMP',
    duration_minutes: 45,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-01T08:00:00Z',
  },
  {
    id: 'exam-tka-mat-01',
    title: 'TKA Penalaran Matematika & Numerasi SMP 2026',
    subject_name: 'Matematika SMP',
    duration_minutes: 45,
    is_active: true,
    randomize_questions: false,
    total_questions: 10,
    kkm: 75,
    created_at: '2026-03-01T08:00:00Z',
  },
  {
    id: 'exam-tka-ipa-02',
    title: 'TKA Literasi Sains & Penyelidikan IPA SMP 2026',
    subject_name: 'IPA Terpadu SMP',
    duration_minutes: 40,
    is_active: true,
    randomize_questions: false,
    total_questions: 8,
    kkm: 75,
    created_at: '2026-03-02T08:00:00Z',
  },
  {
    id: 'exam-tka-ips-03',
    title: 'TKA Literasi Sosial, Geografi & Dinamika Ruang SMP 2026',
    subject_name: 'IPS Terpadu SMP',
    duration_minutes: 40,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-03T08:00:00Z',
  },
  {
    id: 'exam-tka-bing-04',
    title: 'TKA English Literacy & Analytical Reading SMP 2026',
    subject_name: 'Bahasa Inggris SMP',
    duration_minutes: 40,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-04T08:00:00Z',
  },
  {
    id: 'exam-tka-ppkn-05',
    title: 'TKA Konstitusi, Demokrasi & Kebhinekaan SMP 2026',
    subject_name: 'Pendidikan Pancasila (PPKn)',
    duration_minutes: 35,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-05T08:00:00Z',
  },
  {
    id: 'exam-tka-infor-06',
    title: 'TKA Berpikir Komputasional & Algoritma SMP 2026',
    subject_name: 'Informatika SMP',
    duration_minutes: 40,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-06T08:00:00Z',
  },
  {
    id: 'exam-tka-pabp-07',
    title: 'TKA Moderasi Beragama & Budi Pekerti Mulia SMP 2026',
    subject_name: 'PABP (Pendidikan Agama)',
    duration_minutes: 35,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-07T08:00:00Z',
  },
  {
    id: 'exam-tka-pjok-08',
    title: 'TKA Kebugaran Jasmani & Pola Hidup Sehat SMP 2026',
    subject_name: 'PJOK SMP',
    duration_minutes: 35,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-08T08:00:00Z',
  },
  {
    id: 'exam-tka-seni-09',
    title: 'TKA Ragam Rupa & Apresiasi Seni Nusantara SMP 2026',
    subject_name: 'Seni Budaya SMP',
    duration_minutes: 35,
    is_active: true,
    randomize_questions: false,
    total_questions: 5,
    kkm: 75,
    created_at: '2026-03-09T08:00:00Z',
  },
];

// ============================================================================
// STIMULUS IMAGES (HIGH QUALITY SVG DATA URIS)
// ============================================================================
export const STIMULUS_SVGS = {
  indo_literasi:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%230f172a"/><text x="24" y="38" fill="%2338bdf8" font-family="sans-serif" font-size="15" font-weight="bold">SURVEI KEBIASAAN MEMBACA DIGITAL SISWA SMP</text><rect x="24" y="55" width="412" height="2" fill="%23334155"/><rect x="40" y="80" width="220" height="26" rx="6" fill="%233b82f6"/><text x="50" y="98" fill="%23ffffff" font-family="sans-serif" font-size="12" font-weight="bold">Artikel Edukasi Sains: 55%</text><rect x="40" y="118" width="160" height="26" rx="6" fill="%2310b981"/><text x="50" y="136" fill="%23ffffff" font-family="sans-serif" font-size="12" font-weight="bold">Cerita Fiksi & Sastra: 40%</text><rect x="40" y="156" width="280" height="26" rx="6" fill="%23f59e0b"/><text x="50" y="174" fill="%23ffffff" font-family="sans-serif" font-size="12" font-weight="bold">Media Sosial & Berita: 70%</text><text x="40" y="215" fill="%2394a3b8" font-family="sans-serif" font-size="11">Sumber: Survei Literasi Dikdasmen 2026 (Sampel 1.200 Siswa SMP)</text></svg>',

  ips_peta:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%230b1329"/><text x="24" y="36" fill="%2338bdf8" font-family="sans-serif" font-size="14" font-weight="bold">PETA JALUR PELAYARAN & ANGIN MUSON INDONESIA</text><path d="M 60 120 Q 150 90 250 130 T 400 110" fill="none" stroke="%2338bdf8" stroke-width="4" stroke-dasharray="6,4"/><circle cx="90" cy="115" r="8" fill="%23ec4899"/><text x="80" y="145" fill="%23f8fafc" font-size="11" font-family="sans-serif">Selat Malaka</text><circle cx="210" cy="125" r="8" fill="%2310b981"/><text x="180" y="155" fill="%23f8fafc" font-size="11" font-family="sans-serif">Laut Jawa</text><circle cx="340" cy="115" r="8" fill="%23f59e0b"/><text x="320" y="145" fill="%23f8fafc" font-size="11" font-family="sans-serif">Kep. Maluku</text><path d="M 60 180 L 140 160" stroke="%23f43f5e" stroke-width="3" marker-end="url(%23arrow)"/><text x="24" y="215" fill="%23cbd5e1" font-size="11" font-family="sans-serif">Angin Muson Barat: Angin basah pembawa musim hujan di Nusantara</text></svg>',

  bing_ecocampaign:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%23064e3b"/><text x="24" y="38" fill="%23a7f3d0" font-family="sans-serif" font-size="16" font-weight="bold">GREEN SCHOOL INITIATIVE: 3R CHALLENGE</text><rect x="30" y="65" width="115" height="110" rx="12" fill="%23047857"/><text x="45" y="110" fill="%23ffffff" font-size="15" font-weight="bold">REDUCE</text><text x="40" y="135" fill="%23d1fae5" font-size="10">Avoid single-use</text><rect x="170" y="65" width="115" height="110" rx="12" fill="%23059669"/><text x="188" y="110" fill="%23ffffff" font-size="15" font-weight="bold">REUSE</text><text x="175" y="135" fill="%23d1fae5" font-size="10">Refill your tumbler</text><rect x="310" y="65" width="115" height="110" rx="12" fill="%2310b981"/><text x="323" y="110" fill="%23ffffff" font-size="15" font-weight="bold">RECYCLE</text><text x="322" y="135" fill="%23d1fae5" font-size="10">Sort paper & can</text><text x="24" y="215" fill="%23ecfdf5" font-size="11">School Motto: Small actions today, sustainable planet tomorrow!</text></svg>',

  ppkn_demokrasi:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%231e1b4b"/><text x="24" y="36" fill="%23c7d2fe" font-family="sans-serif" font-size="14" font-weight="bold">BAGAN HIERARKI PERATURAN PERUNDANG-UNDANGAN</text><polygon points="230,55 100,210 360,210" fill="%23312e81" stroke="%23818cf8" stroke-width="2"/><text x="180" y="100" fill="%23fef08a" font-size="11" font-weight="bold">UUD NRI 1945</text><text x="170" y="135" fill="%23ffffff" font-size="11">Ketetapan MPR</text><text x="155" y="165" fill="%23ffffff" font-size="11">UU / Perpu</text><text x="140" y="195" fill="%23cbd5e1" font-size="10">PP, Perpres, Perda Prov/Kab</text></svg>',

  infor_flowchart:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%230f172a"/><text x="24" y="34" fill="%2338bdf8" font-family="sans-serif" font-size="14" font-weight="bold">FLOWCHART PENENTUAN KELULUSAN (NILAI &gt;= 75)</text><rect x="170" y="50" width="120" height="32" rx="16" fill="%233b82f6"/><text x="205" y="71" fill="%23fff" font-size="12" font-weight="bold">Mulai</text><line x1="230" y1="82" x2="230" y2="105" stroke="%2394a3b8" stroke-width="2"/><polygon points="230,105 310,135 230,165 150,135" fill="%23f59e0b"/><text x="185" y="140" fill="%23000" font-size="11" font-weight="bold">Nilai &gt;= 75 ?</text><line x1="310" y1="135" x2="380" y2="135" stroke="%2310b981" stroke-width="2"/><text x="320" y="125" fill="%2310b981" font-size="11">Ya</text><rect x="350" y="150" width="90" height="30" rx="8" fill="%23059669"/><text x="365" y="170" fill="%23fff" font-size="11" font-weight="bold">Lulus</text><line x1="150" y1="135" x2="80" y2="135" stroke="%23ef4444" stroke-width="2"/><text x="110" y="125" fill="%23ef4444" font-size="11">Tidak</text><rect x="40" y="150" width="90" height="30" rx="8" fill="%23dc2626"/><text x="50" y="170" fill="%23fff" font-size="11" font-weight="bold">Remedial</text></svg>',

  pabp_toleransi:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%23134e4a"/><text x="24" y="36" fill="%235eead4" font-family="sans-serif" font-size="15" font-weight="bold">EMPAT PILAR MODERASI BERAGAMA SMP</text><circle cx="90" cy="120" r="50" fill="%230f766e"/><text x="55" y="120" fill="%23ffffff" font-size="10" font-weight="bold">Komitmen</text><text x="55" y="134" fill="%23ffffff" font-size="10" font-weight="bold">Kebangsaan</text><circle cx="185" cy="120" r="50" fill="%2314b8a6"/><text x="155" y="125" fill="%23042f2e" font-size="11" font-weight="bold">Toleransi</text><circle cx="280" cy="120" r="50" fill="%232dd4bf"/><text x="245" y="120" fill="%23042f2e" font-size="10" font-weight="bold">Anti-</text><text x="245" y="134" fill="%23042f2e" font-size="10" font-weight="bold">Kekerasan</text><circle cx="375" cy="120" r="50" fill="%2399f6e4"/><text x="345" y="120" fill="%23042f2e" font-size="10" font-weight="bold">Akomodatif</text><text x="345" y="134" fill="%23042f2e" font-size="10" font-weight="bold">Budaya</text><text x="24" y="215" fill="%23ccfbf1" font-size="11">Nilai utama: Menjunjung tinggi persatuan dan keharmonisan bermasyarakat</text></svg>',

  pjok_jantung:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%2318181b"/><text x="24" y="36" fill="%23fb7185" font-family="sans-serif" font-size="14" font-weight="bold">ZONA TARGET DETAK JANTUNG LATIHAN KEBUGARAN</text><polyline points="40,180 120,160 200,90 280,75 360,110 420,170" fill="none" stroke="%23f43f5e" stroke-width="4"/><circle cx="280" cy="75" r="6" fill="%23facc15"/><text x="240" y="60" fill="%23fde047" font-size="11" font-weight="bold">Puncak Aerobik (70-85% MHR)</text><rect x="40" y="85" width="380" height="1" stroke="%233f3f46" stroke-dasharray="4,4"/><text x="24" y="215" fill="%23a1a1aa" font-size="11">Maksimum Heart Rate (MHR) Remaja Usia 14 Tahun = 220 - 14 = 206 bpm</text></svg>',

  seni_batik:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240" viewBox="0 0 460 240"><rect width="460" height="240" rx="16" fill="%23422006"/><text x="24" y="34" fill="%23fef08a" font-family="sans-serif" font-size="14" font-weight="bold">POLA GEOMETRIS RAGAM HIAS BATIK KAWUNG NUSANTARA</text><g transform="translate(100, 70)"><circle cx="60" cy="60" r="40" fill="%23b45309" stroke="%23fde047" stroke-width="2"/><ellipse cx="60" cy="35" rx="12" ry="22" fill="%23fef3c7"/><ellipse cx="60" cy="85" rx="12" ry="22" fill="%23fef3c7"/><ellipse cx="35" cy="60" rx="22" ry="12" fill="%23fef3c7"/><ellipse cx="85" cy="60" rx="22" ry="12" fill="%23fef3c7"/><circle cx="60" cy="60" r="6" fill="%2378350f"/></g><g transform="translate(240, 70)"><circle cx="60" cy="60" r="40" fill="%23b45309" stroke="%23fde047" stroke-width="2"/><ellipse cx="60" cy="35" rx="12" ry="22" fill="%23fef3c7"/><ellipse cx="60" cy="85" rx="12" ry="22" fill="%23fef3c7"/><ellipse cx="35" cy="60" rx="22" ry="12" fill="%23fef3c7"/><ellipse cx="85" cy="60" rx="22" ry="12" fill="%23fef3c7"/><circle cx="60" cy="60" r="6" fill="%2378350f"/></g><text x="24" y="215" fill="%23fed7aa" font-size="11">Makna Filosofis: Pengendalian diri, kesucian hati, dan keadilan sosial</text></svg>',
};

// ============================================================================
// CONTOH SOAL LENGKAP TKA 2026 DIKDASMEN UNTUK SEMUA MAPEL UMUM SMP
// ============================================================================
export const ALL_SMP_TKA_QUESTIONS: Question[] = [
  // --------------------------------------------------------------------------
  // 1. BAHASA INDONESIA SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-bindo-1',
    exam_id: 'exam-tka-bindo-01',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    question_text:
      'Perhatikan infografis survei literasi membaca digital siswa SMP di atas. Berdasarkan data tersebut, jenis bacaan yang memiliki persentase peminat paling tinggi di kalangan siswa adalah...',
    image_url: STIMULUS_SVGS.indo_literasi,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Media Sosial & Berita daring (70%)',
    option_b: 'Artikel Edukasi Sains (55%)',
    option_c: 'Cerita Fiksi & Sastra (40%)',
    option_d: 'Buku Pelajaran Sekolah (35%)',
    option_e: 'Ensiklopedia Digital (25%)',
    correct_answer: 'A',
    explanation: 'Pada grafik batang infografis, Media Sosial & Berita menempati persentase tertinggi yakni 70%.',
  },
  {
    id: 'q-smp-bindo-2',
    exam_id: 'exam-tka-bindo-01',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 9'],
    question_text:
      'Bacalah kutipan teks argumentasi berikut:\n\n"Peningkatan literasi membaca di era digital menuntut kemampuan menyaring informasi palsu (hoaks). Siswa tidak hanya dituntut mampu membaca cepat, tetapi juga mengevaluasi kredibilitas sumber informasi dan memeriksa fakta pendukung sebelum membagikannya."\n\nManakah DUA simpulan yang paling tepat berdasarkan teks di atas?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Kemampuan literasi digital mencakup verifikasi fakta dan kredibilitas sumber bacaan.' },
      { key: 'B', text: 'Kecepatan membaca adalah satu-satunya indikator keberhasilan literasi siswa.' },
      { key: 'C', text: 'Membagikan informasi tanpa memeriksa kebenarannya berpotensi menyebarkan berita bohong.' },
      { key: 'D', text: 'Semua informasi yang ada di internet dapat langsung dipercaya tanpa konfirmasi.' },
    ],
    correct_complex_answers: ['A', 'C'],
    explanation: 'Opsi A dan C merupakan simpulan logis teks argumentasi tersebut.',
  },
  {
    id: 'q-smp-bindo-3',
    exam_id: 'exam-tka-bindo-01',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 8'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk kaidah kebahasaan dan struktur teks laporan hasil observasi berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-bi-1',
        statement: 'Teks laporan hasil observasi harus bersifat objektif dan berdasarkan fakta empiris di lapangan.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-bi-2',
        statement: 'Opini pribadi penulis yang bersifat emosional diutamakan dalam teks hasil observasi.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-bi-3',
        statement: 'Penggunaan kalimat definisi dan kalimat klasifikasi merupakan ciri kebahasaan teks observasi.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Laporan observasi harus objektif, tidak memuat opini subjektif emosional.',
  },
  {
    id: 'q-smp-bindo-4',
    exam_id: 'exam-tka-bindo-01',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 8'],
    question_text:
      'Jodohkan istilah kebahasaan dalam teks sastra pada kolom kiri dengan definisinya yang tepat pada kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Majas Metafora', correct_match_id: 't1' },
      { id: 'p2', premise: 'Majas Personifikasi', correct_match_id: 't2' },
      { id: 'p3', premise: 'Majas Hiperbola', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Perbandingan langsung dua hal tanpa kata penghubung' },
      { id: 't2', target: 'Pelekatan sifat-sifat insani kepada benda mati' },
      { id: 't3', target: 'Ungkapan melebih-lebihkan kenyataan secara ekstrem' },
      { id: 't4', target: 'Sindiran halus menggunakan kata berlawanan' },
    ],
    explanation: 'Metafora perbandingan langsung, personifikasi sifat manusia ke benda, hiperbola berlebihan.',
  },
  {
    id: 'q-smp-bindo-5',
    exam_id: 'exam-tka-bindo-01',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 9'],
    question_text:
      '**Studi Kasus Analisis Kritis Bahasa:**\n\nSebuah poster ajakan di mading sekolah menuliskan: *"Semua sampah plastik adalah musuh bumi. Jangan pernah gunakan plastik apa pun mulai detik ini!"*\n\n**Tugas Penalaran Anda:**\n1. Analisis apakah kalimat tersebut mengandung generalisasi berlebihan (*overgeneralization*)!\n2. Jelaskan dampak negatif dari pesan yang terlalu ekstrem terhadap respons praktis warga sekolah.\n3. Rumuskan 1 kalimat ajakan alternatif yang lebih persuasif, realistis, dan berbasis pemecahan masalah lingkungan berkelanjutan!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Mengidentifikasi kata "semua" dan "apa pun" sebagai generalisasi berlebihan tanpa mempertimbangkan plastik medis/alat keselamatan.',
        'Menjelaskan dampak pesan ekstrem: apatis, sulit diterapkan dalam kenyataan.',
        'Menyusun alternatif persuasif realistis: fokus pada pengurangan plastik sekali pakai dan daur ulang.',
      ],
      sample_answer:
        '1. Kalimat di atas mengandung overgeneralisasi karena tidak semua jenis plastik merugikan; plastik tertentu penting untuk kemasan higienis medis dan perangkat komputer.\n2. Dampak pesan ekstrem: warga sekolah merasa tidak realistis sehingga ajakan diabaikan.\n3. Kalimat alternatif: "Kurangi plastik sekali pakai, bawa tumbler dan tas guna ulang demi sekolah bersih dan lestari!"',
    },
    explanation: 'Jawaban dinilai dari kepekaan kritis terhadap kalimat dan kemampuan merancang pesan persuasif.',
  },

  // --------------------------------------------------------------------------
  // 4. IPS TERPADU SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-ips-1',
    exam_id: 'exam-tka-ips-03',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    question_text:
      'Perhatikan gambar peta jalur pelayaran dan angin muson Indonesia di atas. Letak geografis Indonesia di antara dua benua (Asia dan Australia) dan dua samudra (Hindia dan Pasifik) memberikan keuntungan strategis berupa...',
    image_url: STIMULUS_SVGS.ips_peta,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Menjadi jalur perlintasan perdagangan internasional yang menghubungkan Asia Timur dan Eropa/Timur Tengah',
    option_b: 'Terbebas sepenuhnya dari potensi bencana gempa bumi dan gunung meletus',
    option_c: 'Hanya memiliki satu jenis musim sepanjang tahun',
    option_d: 'Mengurangi keragaman hayati dan flora fauna di wilayah perairan',
    option_e: 'Membuat Indonesia terisolasi dari pergaulan dunia internasional',
    correct_answer: 'A',
    explanation: 'Posisi silang Indonesia menjadikannya poros maritim dan jalur transit perdagangan dunia.',
  },
  {
    id: 'q-smp-ips-2',
    exam_id: 'exam-tka-ips-03',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 9'],
    question_text:
      'Ditinjau dari konsep interaksi sosial dan dinamika ekonomi masyarakat, manakah DUA faktor utama yang mendorong terjadinya urbanisasi di Indonesia?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Ketersediaan lapangan kerja industri dan upah minimum yang lebih tinggi di perkotaan.' },
      { key: 'B', text: 'Fasilitas pendidikan, kesehatan, dan hiburan yang lebih lengkap di wilayah perkotaan.' },
      { key: 'C', text: 'Banyaknya lahan pertanian subur yang belum tergarap di kawasan pusat kota metropolitan.' },
      { key: 'D', text: 'Biaya hidup di kota metropolitan yang jauh lebih murah daripada di pedesaan.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation: 'Daya tarik kota adalah peluang kerja dan fasilitas modern yang memadai.',
  },
  {
    id: 'q-smp-ips-3',
    exam_id: 'exam-tka-ips-03',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 8'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk pernyataan seputar sejarah pergerakan nasional dan kemerdekaan Indonesia berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-ips-1',
        statement: 'Organisasi Budi Utomo (1908) menandai dimulainya era kebangkitan nasional Indonesia.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-ips-2',
        statement: 'Sumpah Pemuda 28 Oktober 1928 menegaskan cita-cita satu tanah air, satu bangsa, dan satu bahasa Indonesia.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-ips-3',
        statement: 'Perjuangan bangsa Indonesia sebelum abad ke-20 sudah terkoordinasi secara terpusat di seluruh nusantara.',
        correct_value: 'SALAH',
      },
    ],
    explanation: 'Perjuangan sebelum abad ke-20 masih bersifat kedaerahan (belum bersatu secara nasional).',
  },
  {
    id: 'q-smp-ips-4',
    exam_id: 'exam-tka-ips-03',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 7'],
    question_text:
      'Jodohkan bentuk kegiatan ekonomi pada kolom kiri dengan contoh riilnya pada kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Kegiatan Produksi', correct_match_id: 't1' },
      { id: 'p2', premise: 'Kegiatan Distribusi', correct_match_id: 't2' },
      { id: 'p3', premise: 'Kegiatan Konsumsi', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Pabrik tekstil mengolah kapas menjadi kain' },
      { id: 't2', target: 'Agen mengantar beras dari petani ke pasar induk' },
      { id: 't3', target: 'Siswa membeli dan memakan roti di kantin sekolah' },
      { id: 't4', target: 'Bank sentral mencetak uang rupiah baru' },
    ],
    explanation: 'Produksi menciptakan barang, distribusi menyalurkan barang, konsumsi menghabiskan nilai guna.',
  },
  {
    id: 'q-smp-ips-5',
    exam_id: 'exam-tka-ips-03',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 8'],
    question_text:
      '**Studi Kasus Pemecahan Masalah Sosial & Ekonomi:**\n\nSebuah daerah di pesisir memiliki potensi hasil laut yang melimpah, namun nelayan setempat kerap mengalami kerugian karena harga anjlok drastis saat panen raya dan ikan cepat membusuk karena minimnya fasilitas pendingin (*cold storage*).\n\n**Tugas Penalaran Anda:**\n1. Analisis akar penyebab masalah perekonomian nelayan tersebut dari sudut pandang rantai pasok!\n2. Jelaskan peran Koperasi Nelayan dan hilirisasi produk (industri olahan ikan) untuk menstabilkan pendapatan warga!\n3. Susunlah 2 langkah strategis yang harus diambil pemerintah daerah bersama masyarakat!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menganalisis kegagalan rantai pasok: tidak adanya sarana pengawetan dan ketergantungan pada tengkulak.',
        'Menjelaskan hilirisasi: pengolahan ikan menjadi abon, kerupuk, nuget bernilai tambah tinggi.',
        'Merumuskan 2 langkah strategis: pembentukan cold storage bertenaga surya dan pelatihan UMKM digital.',
      ],
      sample_answer:
        '1. Akar masalah: keterbatasan fasilitas cold storage dan tingginya biaya logistik, membuat nelayan terpaksa menjual cepat ke tengkulak dengan harga murah.\n2. Solusi hilirisasi: Koperasi mengolah ikan segar menjadi produk olahan (abon ikan, bakso ikan kemasan) sehingga masa simpan panjang dan nilai jual naik.\n3. Langkah strategis: Pemda memfasilitasi pembangunan gudang pendingin komunal dan membuka akses pembiayaan mikro serta pelatihan pemasaran daring.',
    },
    explanation: 'Uraian harus menghubungkan aspek ketergantungan ekonomi, rantai pasok, dan solusi koperasi/hilirisasi.',
  },

  // --------------------------------------------------------------------------
  // 5. BAHASA INGGRIS SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-bing-1',
    exam_id: 'exam-tka-bing-04',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    question_text:
      'Look at the infographic banner about the "Green School Initiative: 3R Challenge" above. What is the main objective of the campaign?',
    image_url: STIMULUS_SVGS.bing_ecocampaign,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'To encourage students to practice reducing, reusing, and recycling in daily life',
    option_b: 'To sell plastic tumblers and reusable containers at school',
    option_c: 'To prohibit students from bringing books and stationary to school',
    option_d: 'To organize a cleaning competition among public high schools',
    option_e: 'To cut down trees around the school playground',
    correct_answer: 'A',
    explanation: 'The campaign focuses on Reduce, Reuse, Recycle for a sustainable environment.',
  },
  {
    id: 'q-smp-bing-2',
    exam_id: 'exam-tka-bing-04',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 8'],
    question_text:
      'Read the dialogue below:\n\n**Rani:** "Hi Dimas, our science project deadline is tomorrow. Have you compiled the solar cooker observation report?"\n**Dimas:** "I have finished the temperature chart, but I haven\'t written the conclusion yet because we need to compare the boiled water temperature data."\n**Rani:** "No problem. Let\'s meet in the library this afternoon to finish it together."\n\nChoose **TWO** statements that are **TRUE** according to the conversation!',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Dimas has completed the temperature chart for the science project.' },
      { key: 'B', text: 'The science project report is already submitted to the teacher.' },
      { key: 'C', text: 'Rani and Dimas plan to finalize the project in the library this afternoon.' },
      { key: 'D', text: 'Dimas does not want to work together with Rani.' },
    ],
    correct_complex_answers: ['A', 'C'],
    explanation: 'Statements A and C directly match Dimas and Rani dialogue.',
  },
  {
    id: 'q-smp-bing-3',
    exam_id: 'exam-tka-bing-04',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 7'],
    question_text:
      'Decide whether the following statements regarding procedural texts (Recipe / User Manual) are **TRUE** (Benar) or **FALSE** (Salah)!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-eng-1',
        statement: 'Procedural texts use imperative verbs (command words) such as "cut", "pour", and "stir".',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-eng-2',
        statement: 'The goal of a procedure text is to describe fictional characters and their feelings.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-eng-3',
        statement: 'Temporal conjunctions like "first", "next", "then", and "finally" are commonly used to show sequential steps.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Procedure texts describe sequential actions using imperative verbs and temporal connectives.',
  },
  {
    id: 'q-smp-bing-4',
    exam_id: 'exam-tka-bing-04',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 9'],
    question_text:
      'Match the vocabulary word on the left with its appropriate English synonym or definition on the right by drawing a line!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Sustainable', correct_match_id: 't1' },
      { id: 'p2', premise: 'Preserve', correct_match_id: 't2' },
      { id: 'p3', premise: 'Significant', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Able to be maintained without depleting resources' },
      { id: 't2', target: 'To protect and keep safe from decay or harm' },
      { id: 't3', target: 'Important, noticeable, and meaningful' },
      { id: 't4', target: 'Temporary and useless' },
    ],
    explanation: 'Sustainable = maintained eco-friendly; Preserve = protect; Significant = important.',
  },
  {
    id: 'q-smp-bing-5',
    exam_id: 'exam-tka-bing-04',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 9'],
    question_text:
      '**Analytical Problem Solving (Digital Literacy in English):**\n\nA student received an email claiming: *"Congratulations! You have won $10,000 from the International Education Foundation. Click this unknown link immediately and provide your mother\'s bank account number within 2 hours or your prize will be cancelled."*\n\n**Your Analytical Task:**\n1. Explain two clear red flags (warning signs) that indicate this email is a phishing scam!\n2. What immediate actions should the student take instead of clicking the link?\n3. Write a brief 2-sentence warning advisory in English for school noticeboards.',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Identify 2 red flags: urgency pressure ("within 2 hours"), asking sensitive financial credentials, unknown link.',
        'Recommend correct actions: do not click link, block sender, report to parents/teacher.',
        'Clear English advisory sentence.',
      ],
      sample_answer:
        '1. Two red flags: The artificial urgency ("within 2 hours") and demanding sensitive bank account information from an unsolicited email.\n2. The student should never click the link, avoid downloading attachments, and immediately report the incident to parents or teachers.\n3. Advisory: "Beware of suspicious emails asking for urgent personal or banking data. Never click unknown links and report scam attempts immediately!"',
    },
    explanation: 'Demonstrates critical thinking regarding cybersecurity and English functional communication.',
  },

  // --------------------------------------------------------------------------
  // 6. PENDIDIKAN PANCASILA (PPKN) SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-ppkn-1',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    question_text:
      'Perhatikan gambar bagan hierarki peraturan perundang-undangan di Indonesia di atas. Berdasarkan UU Nomor 12 Tahun 2011, peraturan hukum yang menempati kedudukan tertinggi sebagai hukum dasar negara Indonesia adalah...',
    image_url: STIMULUS_SVGS.ppkn_demokrasi,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945',
    option_b: 'Peraturan Pemerintah Pengganti Undang-Undang (Perpu)',
    option_c: 'Peraturan Presiden (Perpres)',
    option_d: 'Peraturan Daerah Provinsi (Perda)',
    option_e: 'Ketetapan Menteri Teknis',
    correct_answer: 'A',
    explanation: 'UUD NRI 1945 merupakan hukum dasar tertinggi dalam tata urutan peraturan perundangan RI.',
  },
  {
    id: 'q-smp-ppkn-2',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 8'],
    question_text:
      'Sila ke-4 Pancasila berbunyi: *"Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan"*. Manakah DUA contoh perilaku di lingkungan sekolah yang mencerminkan pengamalan sila tersebut?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Melakukan pemilihan ketua OSIS secara demokratis dan menghargai perbedaan pilihan.' },
      { key: 'B', text: 'Memaksakan kehendak dan pendapat pribadi kepada seluruh anggota regu piket kelas.' },
      { key: 'C', text: 'Mengutamakan musyawarah mufakat saat menentukan tema pentas seni sekolah.' },
      { key: 'D', text: 'Menolak menerima hasil keputusan bersama karena tidak sesuai usulan pribadi.' },
    ],
    correct_complex_answers: ['A', 'C'],
    explanation: 'Musyawarah mufakat dan pemilihan OSIS demokratis merupakan pengamalan sila ke-4.',
  },
  {
    id: 'q-smp-ppkn-3',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 7'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk pernyataan seputar norma hukum, kesusilaan, dan kesopanan berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-ppkn-1',
        statement: 'Norma hukum memiliki sifat memaksa dengan sanksi tegas dan nyata dari aparat penegak hukum.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-ppkn-2',
        statement: 'Sanksi bagi pelanggar norma kesusilaan adalah hukuman penjara kurungan oleh kepolisian.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-ppkn-3',
        statement: 'Menghormati orang yang lebih tua dan bertutur kata santun merupakan pengamalan norma kesopanan.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Sanksi norma kesusilaan berupa penyesalan hati dan rasa bersalah, bukan penjara.',
  },
  {
    id: 'q-smp-ppkn-4',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 7'],
    question_text:
      'Jodohkan lambang sila Pancasila pada kolom kiri dengan makna filosofis intinya pada kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Bintang Emas (Sila 1)', correct_match_id: 't1' },
      { id: 'p2', premise: 'Rantai Emas (Sila 2)', correct_match_id: 't2' },
      { id: 'p3', premise: 'Pohon Beringin (Sila 3)', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Cahaya kerohanian dari Tuhan YME untuk seluruh manusia' },
      { id: 't2', target: 'Hubungan timbal balik antar manusia yang adil dan beradab' },
      { id: 't3', target: 'Tempat berteduh dan persatuan seluruh suku bangsa Indonesia' },
      { id: 't4', target: 'Kemakmuran pangan dan sandang rakyat' },
    ],
    explanation: 'Bintang (Sila 1), Rantai (Sila 2), Pohon Beringin (Sila 3).',
  },
  {
    id: 'q-smp-ppkn-5',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 9'],
    question_text:
      '**Studi Kasus Penalaran Kebhinekaan Global:**\n\nDi sebuah sekolah yang memiliki murid dari beragam suku, agama, dan latar belakang budaya, terjadi kesalahpahaman antarkelompok karena ejekan terhadap makanan tradisional daerah tertentu di media sosial.\n\n**Tugas Penalaran Anda:**\n1. Analisis mengapa sikap intoleran dan perundungan berbasis SARA dapat merusak persatuan bangsa!\n2. Jelaskan langkah mediasi yang berkeadilan yang harus diambil pihak sekolah berlandaskan nilai-nilai Pancasila!\n3. Buatlah rancangan program kegiatan sekolah untuk menumbuhkan kerukunan dan saling menghargai keberagaman budaya!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menganalisis dampak perundungan SARA: disintegrasi sosial, trauma psikologis korban, pelanggaran hak asasi.',
        'Mediasi berkeadilan: dialog empati, edukasi restoratif tanpa kekerasan balasan.',
        'Rancangan program: festival budaya nusantara, forum diskusi lintas budaya.',
      ],
      sample_answer:
        '1. Perundungan SARA memicu polarisasi antarkelompok dan melukai martabat kemanusiaan yang berpotensi memicu konflik horizontal.\n2. Sekolah perlu menerapkan keadilan restoratif: mempertemukan kedua pihak untuk dialog terbuka, memberikan pendampingan konseling, dan menumbuhkan kesadaran empati.\n3. Program usulan: "Pekan Gebyar Kebhinekaan" yang menampilkan kuliner, pakaian adat, dan karya seni Nusantara agar siswa saling mengapresiasi keunikan tradisi.',
    },
    explanation: 'Penalaran mengedepankan solusi damai, kebhinnekaan, dan keadilan restoratif.',
  },

  // --------------------------------------------------------------------------
  // 7. INFORMATIKA SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-infor-1',
    exam_id: 'exam-tka-infor-06',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    question_text:
      'Perhatikan gambar diagram alir (*flowchart*) kelulusan siswa di atas. Jika seorang siswa memperoleh nilai 72, bagaimanakah alur keputusan dan output yang dihasilkan oleh algoritma tersebut?',
    image_url: STIMULUS_SVGS.infor_flowchart,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Kondisi bernilai Tidak / False, sehingga siswa mendapatkan output "Remedial"',
    option_b: 'Kondisi bernilai Ya / True, sehingga siswa dinyatakan "Lulus"',
    option_c: 'Algoritma mengalami perulangan tak hingga (infinite loop)',
    option_d: 'Nilai 72 otomatis dibulatkan menjadi 80 oleh sistem',
    option_e: 'Program langsung berhenti tanpa menghasilkan luaran apa pun',
    correct_answer: 'A',
    explanation: 'Karena 72 < 75, percabangan mengarah ke jalur "Tidak" dengan hasil Remedial.',
  },
  {
    id: 'q-smp-infor-2',
    exam_id: 'exam-tka-infor-06',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 7'],
    question_text:
      'Berpikir Komputasional (*Computational Thinking*) memiliki empat pilar fondasi utama. Manakah DUA pilar yang tepat di bawah ini beserta penjelasannya?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Dekomposisi: memecah masalah kompleks menjadi bagian-bagian yang lebih kecil dan mudah dikelola.' },
      { key: 'B', text: 'Abstraksi: menghafal seluruh kode baris pemrograman tanpa memahami logikanya.' },
      { key: 'C', text: 'Pengenalan Pola: melihat kesamaan karakteristik atau tren pada masalah untuk mempermudah solusi.' },
      { key: 'D', text: 'Algoritma: menggunakan perangkat keras termahal agar komputer berjalan cepat.' },
    ],
    correct_complex_answers: ['A', 'C'],
    explanation: '4 pilar CT: Dekomposisi, Pengenalan Pola, Abstraksi, dan Perancangan Algoritma.',
  },
  {
    id: 'q-smp-infor-3',
    exam_id: 'exam-tka-infor-06',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 9'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk konsep jaringan komputer dan keamanan data digital berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-inf-1',
        statement: 'Kata sandi (password) yang kuat sebaiknya memadukan huruf kapital, huruf kecil, angka, dan simbol unik minimal 8 karakter.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-inf-2',
        statement: 'Melakukan login akun perbankan melalui jaringan Wi-Fi publik tanpa enkripsi sepenuhnya aman dari pencurian data.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-inf-3',
        statement: 'Backup data secara berkala ke penyimpanan awan (cloud) atau drive eksternal melindungi dokumen dari serangan virus ransomware.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Wi-Fi publik terbuka rentan serangan Man-in-the-Middle (MITM) sniffer.',
  },
  {
    id: 'q-smp-infor-4',
    exam_id: 'exam-tka-infor-06',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 8'],
    question_text:
      'Jodohkan istilah struktur data / konsep komputasi di kolom kiri dengan karakteristiknya di kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Stack (Tumpukan)', correct_match_id: 't1' },
      { id: 'p2', premise: 'Queue (Antrean)', correct_match_id: 't2' },
      { id: 'p3', premise: 'Tree (Pohon)', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Prinsip LIFO (Last In First Out) seperti tumpukan piring' },
      { id: 't2', target: 'Prinsip FIFO (First In First Out) seperti antrean loket tiket' },
      { id: 't3', target: 'Struktur data hierarkis dengan simpul akar (root) dan cabang' },
      { id: 't4', target: 'Penyimpanan acak tanpa keteraturan simpul' },
    ],
    explanation: 'Stack = LIFO, Queue = FIFO, Tree = Hierarki.',
  },
  {
    id: 'q-smp-infor-5',
    exam_id: 'exam-tka-infor-06',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 8'],
    question_text:
      '**Studi Kasus Analisis Masalah (Pencarian & Pengurutan Data):**\n\nSebuah perpustakaan sekolah memiliki 1.000 judul buku yang tersusun secara alfabetis di rak. Seorang siswa ingin mencari buku berjudul *"Laskar Pelangi"*.\n\n**Tugas Penalaran Anda:**\n1. Bandingkan efisiensi antara metode Pencarian Linier (*Linear Search*) dan Pencarian Biner (*Binary Search*) untuk kasus ini!\n2. Jelaskan langkah demi langkah bagaimana algoritma Pencarian Biner bekerja menemukan posisi buku tersebut!\n3. Berapakah perkiraan perbandingan jumlah langkah maksimal pencarian antara kedua metode tersebut?',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menjelaskan keunggulan Binary Search pada data terurut (O(log n) vs O(n)).',
        'Memaparkan mekanisme bagi dua (mengecek elemen tengah, lalu mengeliminasi separuh bagian).',
        'Menyebutkan perbandingan langkah: Linear Search maksimal 1.000 langkah, Binary Search maksimal hanya ~10 langkah (karena 2^10 = 1024).',
      ],
      sample_answer:
        '1. Karena buku sudah tersusun alfabetis (terurut), Binary Search jauh lebih efisien dibandingkan Linear Search.\n2. Langkah Binary Search: Periksa buku di posisi tengah (buku ke-500). Jika huruf target lebih awal dari abjad tengah, eliminasi separuh kanan dan ulangi pencarian pada paruh kiri. Proses bagi dua diulangi sampai buku ditemukan.\n3. Pada 1.000 buku, Linear Search membutuhkan hingga 1.000 pemeriksaan, sedangkan Binary Search hanya membutuhkan maksimal 10 pemeriksaan (karena 2^10 = 1.024).',
    },
    explanation: 'Uraian menunjukkan pemahaman komputasional tentang kompleksitas algoritma pencarian.',
  },

  // --------------------------------------------------------------------------
  // 8. PENDIDIKAN AGAMA & BUDI PEKERTI (PABP)
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-pabp-1',
    exam_id: 'exam-tka-pabp-07',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    question_text:
      'Perhatikan infografis "Empat Pilar Moderasi Beragama" di atas. Pilar yang menekankan sikap menghargai perbedaan keyakinan dan tidak memaksakan pendapat keagamaan kepada orang lain adalah pilar...',
    image_url: STIMULUS_SVGS.pabp_toleransi,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Toleransi Antarumat Beragama',
    option_b: 'Kekerasan Ekstremisme',
    option_c: 'Egoisme Kelompok',
    option_d: 'Fanatisme Sempit',
    option_e: 'Apatisme Sosial',
    correct_answer: 'A',
    explanation: 'Toleransi adalah sikap saling menghormati dan memberi ruang bagi pemeluk agama lain.',
  },
  {
    id: 'q-smp-pabp-2',
    exam_id: 'exam-tka-pabp-07',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 7'],
    question_text:
      'Kejujuran (*amanah* dan *shiddiq*) merupakan pilar utama budi pekerti luhur. Manakah DUA contoh perilaku jujur seorang siswa saat mengikuti ujian berbasis komputer (CBT)?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Mengerjakan seluruh soal secara mandiri tanpa membuka tab browser lain atau menyontek.' },
      { key: 'B', text: 'Melaporkan kepada pengawas apabila terjadi kesalahan teknis atau kelebihan kunci jawaban.' },
      { key: 'C', text: 'Mencari jawaban soal dengan membisikkan pertanyaan ke teman sebelah saat proktor lengah.' },
      { key: 'D', text: 'Memfoto layar soal ujian lalu membagikannya ke grup media sosial.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation: 'Mandiri dan berintegritas tanpa kecurangan merupakan cermin akhlak terpuji.',
  },
  {
    id: 'q-smp-pabp-3',
    exam_id: 'exam-tka-pabp-07',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 8'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk nilai-nilai akhlak terhadap lingkungan dan sesama manusia berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-rel-1',
        statement: 'Menjaga kelestarian alam dan tidak membuang sampah sembarangan merupakan wujud rasa syukur kepada Tuhan YME.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-rel-2',
        statement: 'Membantu tetangga yang terkena musibah hanya boleh dilakukan jika tetangga tersebut seagama saja.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-rel-3',
        statement: 'Berbakti kepada orang tua dan menghormati bapak/ibu guru merupakan kewajiban moral setiap peserta didik.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Menolong sesama manusia yang tertimpa musibah bersifat universal tanpa memandang suku/agama.',
  },
  {
    id: 'q-smp-pabp-4',
    exam_id: 'exam-tka-pabp-07',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 8'],
    question_text:
      'Jodohkan istilah akhlak terpuji pada kolom kiri dengan penerapannya pada kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Sikap Tabayyun', correct_match_id: 't1' },
      { id: 'p2', premise: 'Sikap Tawadhu', correct_match_id: 't2' },
      { id: 'p3', premise: 'Sikap Amanah', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Mengecek kebenaran informasi sebelum mempercayai atau menyebarkannya' },
      { id: 't2', target: 'Rendah hati dan tidak bersikap sombong atas prestasi yang diraih' },
      { id: 't3', target: 'Menjalankan tugas dan titipan tanggung jawab dengan sebaik-baiknya' },
      { id: 't4', target: 'Berputus asa saat menghadapi cobaan hidup' },
    ],
    explanation: 'Tabayyun = cek fakta; Tawadhu = rendah hati; Amanah = bertanggung jawab.',
  },
  {
    id: 'q-smp-pabp-5',
    exam_id: 'exam-tka-pabp-07',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 7'],
    question_text:
      '**Studi Kasus Penalaran Etika & Budi Pekerti:**\n\nSeorang siswa menemukan dompet berisi uang tunai dalam jumlah besar beserta kartu identitas penting di toilet sekolah. Siswa tersebut sedang membutuhkan uang untuk memperbaiki sepedanya yang rusak.\n\n**Tugas Penalaran Anda:**\n1. Analisis pergulatan moral yang dihadapi siswa tersebut berdasarkan prinsip kejujuran dan integritas!\n2. Jelaskan tindakan yang paling mulia dan bertanggung jawab yang harus dilakukan sesuai ajaran budi pekerti luhur!\n3. Uraikan dampak jangka panjang dari memilih bersikap jujur terhadap pembentukan karakter kepribadian siswa!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menganalisis dilema etika: antara kebutuhan pribadi vs hak kepemilikan orang lain.',
        'Tindakan mulia: menyerahkan dompet ke guru BK/pengurus sekolah utuh tanpa mengambil isinya.',
        'Dampak jangka panjang: ketenangan batin, kepercayaan dari lingkungan, integritas pribadi.',
      ],
      sample_answer:
        '1. Pergulatan moral terjadi antara dorongan memenuhi kebutuhan mendesak pribadi dengan nurani kejujuran bahwa barang tersebut bukan hak miliknya.\n2. Tindakan yang berintegritas adalah segera menyerahkan dompet tersebut ke kantor guru atau piket sekolah agar dikembalikan kepada pemilik sahnya tanpa mengambil uang sepeser pun.\n3. Dampak jangka panjang: membentuk jati diri yang tangguh, dipercaya oleh masyarakat (kredibel), dan memiliki ketenteraman jiwa karena selalu bertindak adil.',
    },
    explanation: 'Menguji penalaran etika, kejujuran nurani, dan konsekuensi pembentukan karakter.',
  },

  // --------------------------------------------------------------------------
  // 9. PJOK SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-pjok-1',
    exam_id: 'exam-tka-pjok-08',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    question_text:
      'Perhatikan gambar zona target denyut jantung latihan di atas. Untuk remaja usia 14 tahun dengan denyut nadi maksimal ($MHR = 220 - 14 = 206\\text{ bpm}$), kisaran denyut nadi saat berada di zona latihan aerobik optimal (70% - 85% MHR) adalah sekitar...',
    image_url: STIMULUS_SVGS.pjok_jantung,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: '144 hingga 175 denyut per menit (bpm)',
    option_b: '90 hingga 110 denyut per menit (bpm)',
    option_c: '190 hingga 205 denyut per menit (bpm)',
    option_d: '60 hingga 75 denyut per menit (bpm)',
    option_e: 'Lebih dari 210 denyut per menit (bpm)',
    correct_answer: 'A',
    explanation: '$0{,}70 \\times 206 \\approx 144\\text{ bpm}$ dan $0{,}85 \\times 206 \\approx 175\\text{ bpm}$.',
  },
  {
    id: 'q-smp-pjok-2',
    exam_id: 'exam-tka-pjok-08',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 7'],
    question_text:
      'Aktivitas pemanasan (*warming up*) sebelum berolahraga dan pendinginan (*cooling down*) setelah berolahraga memiliki fungsi fisiologis yang krusial. Manakah DUA manfaat utama dari pemanasan?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Menaikkan suhu tubuh dan elastisitas otot untuk mencegah cedera kram/robek otot.' },
      { key: 'B', text: 'Mempersiapkan sistem kardiovaskular secara bertahap menghadapi beban kerja fisik.' },
      { key: 'C', text: 'Menguras seluruh cadangan energi tubuh sehingga atlet langsung kelelahan.' },
      { key: 'D', text: 'Menurunkan detak jantung hingga di bawah batas istirahat.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation: 'Pemanasan melenturkan otot dan menaikkan denyut nadi bertahap mencegah cedera.',
  },
  {
    id: 'q-smp-pjok-3',
    exam_id: 'exam-tka-pjok-08',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 7'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk konsep gizi seimbang dan pola hidup sehat remaja berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-pjok-1',
        statement: 'Konsumsi gula, garam, dan lemak (GGL) berlebih sejak usia remaja dapat meningkatkan risiko penyakit kardiovaskular di usia dewasa.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-pjok-2',
        statement: 'Melewatkan sarapan pagi secara konsisten dapat meningkatkan konsentrasi dan stamina belajar di sekolah.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-pjok-3',
        statement: 'Tidur cukup selama 7-8 jam per hari esensial bagi perbaikan jaringan tubuh dan keseimbangan hormon pertumbuhan.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Sarapan penting untuk memasok glukosa otak saat belajar.',
  },
  {
    id: 'q-smp-pjok-4',
    exam_id: 'exam-tka-pjok-08',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 8'],
    question_text:
      'Jodohkan jenis latihan kebugaran jasmani di kolom kiri dengan komponen kebugaran yang dilatih di kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Lari Jogging 2,4 km / Lari Multi-tahap (Bleep Test)', correct_match_id: 't1' },
      { id: 'p2', premise: 'Lari Zig-zag / Shuttle Run', correct_match_id: 't2' },
      { id: 'p3', premise: 'Cium Lutut / Sit and Reach', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Daya Tahan Jantung & Paru (Kardiorespirasi)' },
      { id: 't2', target: 'Kelincahan (Agility) mengubah arah gerak' },
      { id: 't3', target: 'Kelenturan (Flexibility) sendi dan otot' },
      { id: 't4', target: 'Kecepatan reaksi bunyi peluit' },
    ],
    explanation: 'Jogging = kardio, Zig-zag = kelincahan, Cium lutut = kelenturan.',
  },
  {
    id: 'q-smp-pjok-5',
    exam_id: 'exam-tka-pjok-08',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 9'],
    question_text:
      '**Studi Kasus Penalaran Pertolongan Pertama (Cedera Olahraga):**\n\nSaat pertandingan futsal antarkelas, seorang siswa terkilir (*sprain*) pergelangan kakinya setelah mendarat tidak sempurna. Kaki korban mulai membengkak dan terasa nyeri hebat.\n\n**Tugas Penalaran Anda:**\n1. Jelaskan prosedur pertolongan pertama menggunakan metode **R.I.C.E** (*Rest, Ice, Compression, Elevation*) secara berurutan dan logis!\n2. Jelaskan mengapa tindakan mengurut atau memijat keras kaki yang baru terkilir justru sangat berbahaya dan dilarang secara medis!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menjelaskan R.I.C.E: Rest (istirahatkan), Ice (kompres es 15-20 menit), Compression (balut elastis), Elevation (posisi lebih tinggi dari jantung).',
        'Menjelaskan bahaya pijat: memperparah robekan ligamen, memicu pendarahan internal makin masif, dan memperlambat pemulihan.',
      ],
      sample_answer:
        '1. Prosedur R.I.C.E:\n- Rest: Hentikan aktivitas dan istirahatkan kaki yang cedera.\n- Ice: Kompres es berbalut handuk selama 15-20 menit untuk menyempitkan pembuluh darah dan meredakan nyeri.\n- Compression: Balut pergelangan kaki dengan perban elastis untuk membatasi pembengkakan.\n- Elevation: Posisikan kaki lebih tinggi dari dada agar aliran darah balik lancar.\n2. Memijat saat fase akut sangat berbahaya karena merobek serat ligamen yang cedera, merusak kapiler darah, dan memperluas peradangan jaringan.',
    },
    explanation: 'Uraian menguji pemahaman penanganan cedera berbasis sains olahraga terapan.',
  },

  // --------------------------------------------------------------------------
  // 10. SENI BUDAYA SMP
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-seni-1',
    exam_id: 'exam-tka-seni-09',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    question_text:
      'Perhatikan gambar ragam hias motif batik Kawung di atas. Motif Kawung memiliki ciri pola geometris berbentuk bulatan lonjong mirip buah kelapa atau kolang-kaling yang tersusun secara teratur. Makna filosofis yang terkandung di dalam motif klasik ini adalah...',
    image_url: STIMULUS_SVGS.seni_batik,
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 20,
    option_a: 'Pengendalian diri, kesucian hati nurani, dan keadilan bagi sesama',
    option_b: 'Keberanian berperang dan menaklukkan daerah musuh',
    option_c: 'Kegembiraan pesta panen raya di pedalaman',
    option_d: 'Pemberontakan terhadap tradisi adat istiadat leluhur',
    option_e: 'Kekayaan material yang dipamerkan kepada masyarakat',
    correct_answer: 'A',
    explanation: 'Motif Kawung melambangkan kesucian hati, ketenteraman jiwa, dan pengendalian hawa nafsu.',
  },
  {
    id: 'q-smp-seni-2',
    exam_id: 'exam-tka-seni-09',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 7'],
    question_text:
      'Dalam prinsip dasar seni rupa dan komposisi visual, manakah DUA unsur/prinsip yang mutlak diperlukan untuk menciptakan karya seni yang estetis dan harmonis?',
    score_weight: 20,
    complex_options: [
      { key: 'A', text: 'Keseimbangan (Balance): keselarasan bobot visual antar bagian karya seni.' },
      { key: 'B', text: 'Kesatuan (Unity): keterpaduan hubungan antar unsur visual membentuk satu keutuhan pesan.' },
      { key: 'C', text: 'Monoton: pengulangan bentuk yang sama tanpa variasi warna apa pun.' },
      { key: 'D', text: 'Kekacauan (Chaos): peletakan objek tanpa tujuan estetika sama sekali.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation: 'Keseimbangan dan kesatuan merupakan dua pilar utama prinsip komposisi seni rupa.',
  },
  {
    id: 'q-smp-seni-3',
    exam_id: 'exam-tka-seni-09',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 8'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk karakteristik musik tradisional Nusantara berikut!',
    score_weight: 20,
    category_statements: [
      {
        id: 'cat-seni-1',
        statement: 'Musik gamelan Jawa dan Bali umumnya menggunakan sistem laras nada pentatonis (Slendro dan Pelog).',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-seni-2',
        statement: 'Alat musik Angklung dari Jawa Barat terbuat dari logam tembaga dan dimainkan dengan cara dipukul memakai palu kayu.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-seni-3',
        statement: 'Alat musik Sasando dari Pulau Rote Nusa Tenggara Timur terbuat dari tabung bambu dan wadah daun lontar.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Angklung terbuat dari bambu dan dimainkan dengan cara digoyangkan.',
  },
  {
    id: 'q-smp-seni-4',
    exam_id: 'exam-tka-seni-09',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 8'],
    question_text:
      'Jodohkan alat musik tradisional pada kolom kiri dengan cara memainkannya pada kolom kanan dengan menarik garis!',
    score_weight: 20,
    matching_premises: [
      { id: 'p1', premise: 'Kendang / Gendang', correct_match_id: 't1' },
      { id: 'p2', premise: 'Saluang / Suling', correct_match_id: 't2' },
      { id: 'p3', premise: 'Rebab / Tehyan', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Ditepuk / Dipukul membran kulitnya dengan telapak tangan' },
      { id: 't2', target: 'Ditiup lubang anginnya (aerofon)' },
      { id: 't3', target: 'Digesek dawai senarnya (kordofon gesek)' },
      { id: 't4', target: 'Dipetik dengan jari tangan' },
    ],
    explanation: 'Kendang ditepuk, Saluang ditiup, Rebab digesek.',
  },
  {
    id: 'q-smp-seni-5',
    exam_id: 'exam-tka-seni-09',
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 9'],
    question_text:
      '**Studi Kasus Apresiasi Seni & Desain Kreatif:**\n\nSebuah kelompok siswa SMP ingin merancang kemasan produk kriya ramah lingkungan untuk cinderamata khas daerah mereka. Mereka ingin menggabungkan motif tradisional Nusantara dengan gaya desain visual modern minimalis.\n\n**Tugas Penalaran Anda:**\n1. Jelaskan bagaimana cara menyederhanakan (*stilasi*) motif tradisional tanpa menghilangkan identitas budayanya!\n2. Jelaskan pemilihan material kemasan yang sejalan dengan prinsip kelestarian lingkungan dan estetika!\n3. Rumuskan argumen mengapa kolaborasi antara seni tradisi dan desain modern penting untuk melestarikan warisan budaya generasi muda!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Menjelaskan teknik stilasi/deformasi: mengambil intisari bentuk geometris khas tanpa ornamen rumit.',
        'Material ramah lingkungan: kertas daur ulang kraft, serat alam pelepah pisang, pewarna alami nabati.',
        'Argumen pelestarian: membuat tradisi relevan dengan tren masa kini sehingga diterima pasar generasi muda.',
      ],
      sample_answer:
        '1. Teknik stilasi dilakukan dengan menyederhanakan lekukan ornamen tradisional menjadi garis-garis tegas geometris yang bersih (clean lines), namun tetap mempertahankan kontur khas motif aslinya.\n2. Material kemasan: Menggunakan kertas kraft daur ulang atau serat pelepah bambu dengan sablon tinta berbahan dasar kedelai (soy ink) yang biodegradable dan elegan.\n3. Kolaborasi ini sangat penting agar warisan budaya tidak terkesan kuno atau kaku, melainkan bertransformasi menjadi produk kontemporer bernilai ekonomi tinggi yang diminati generasi muda.',
    },
    explanation: 'Menganalisis proses stilasi seni, keberlanjutan material, dan pelestarian budaya kontemporer.',
  },
  // --------------------------------------------------------------------------
  // TAMBAHAN SOAL KHUSUS PER JENJANG AGAR TIAP MAPEL TERISI LENGKAP KELAS 7, 8, 9
  // --------------------------------------------------------------------------
  {
    id: 'q-smp-mat-11',
    exam_id: 'exam-tka-mat-01',
    question_number: 11,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    cognitive_level: 'C3_MENGAPLIKASI',
    question_text:
      'Pada siang hari yang cerah, sebuah tongkat setinggi $2\\text{ m}$ berdiri tegak menghasilkan bayangan sepanjang $3\\text{ m}$. Pada saat yang sama, tiang bendera sekolah memiliki panjang bayangan $12\\text{ m}$. Dengan prinsip kesebangunan segitiga, tinggi tiang bendera tersebut adalah...',
    score_weight: 10,
    option_a: '$8\\text{ m}$',
    option_b: '$6\\text{ m}$',
    option_c: '$9\\text{ m}$',
    option_d: '$18\\text{ m}$',
    correct_answer: 'A',
    explanation: 'Kesebangunan: $\\frac{h}{2} = \\frac{12}{3} \\Rightarrow h = 2 \\times 4 = 8\\text{ m}$.',
  },
  {
    id: 'q-smp-ipa-9',
    exam_id: 'exam-tka-ipa-02',
    question_number: 9,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    cognitive_level: 'C3_MENGAPLIKASI',
    question_text:
      'Untuk mengungkit batu seberat $W = 600\\text{ N}$, seorang pekerja memakai linggis dengan lengan beban $0{,}5\\text{ m}$ dan lengan kuasa $1{,}5\\text{ m}$. Gaya kuasa minimal yang harus diberikan agar batu terangkat adalah...',
    score_weight: 10,
    option_a: '$200\\text{ N}$',
    option_b: '$150\\text{ N}$',
    option_c: '$300\\text{ N}$',
    option_d: '$450\\text{ N}$',
    correct_answer: 'A',
    explanation: 'Hukum tuas: $F = \\frac{W \\cdot l_b}{l_k} = \\frac{600 \\times 0{,}5}{1{,}5} = 200\\text{ N}$.',
  },
  {
    id: 'q-smp-bindo-6',
    exam_id: 'exam-tka-bindo-01',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    cognitive_level: 'C2_MEMAHAMI',
    question_text:
      'Bacalah langkah teks prosedur berikut!\n(1) Cuci botol plastik bekas hingga bersih.\n(2) Potong bagian tengah botol dengan gunting.\n(3) Hias bagian luar botol memakai kertas warna.\n\nCiri kebahasaan yang menonjol pada kalimat-kalimat tersebut adalah penggunaan...',
    score_weight: 20,
    option_a: 'Kalimat perintah (imperatif) seperti cuci, potong, dan hias',
    option_b: 'Majas hiperbola untuk melebih-lebihkan cerita',
    option_c: 'Kalimat tanya retoris di awal paragraf',
    option_d: 'Kata ganti orang ketiga tunggal dalam dialog',
    correct_answer: 'A',
    explanation: 'Teks prosedur kelas 7 ditandai oleh kalimat perintah (imperatif) yang diawali verba dasar.',
  },
  {
    id: 'q-smp-ips-6',
    exam_id: 'exam-tka-ips-03',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    cognitive_level: 'C3_MENGAPLIKASI',
    question_text:
      'Saat berbelanja di kantin bazar sekolah atau lokapasar daring, siswa dapat membayar secara nontunai menggunakan QRIS. Manfaat utama sistem pembayaran digital tersebut bagi pelaku UMKM adalah...',
    score_weight: 20,
    option_a: 'Pencatatan transaksi lebih rapi, praktis, dan mengurangi risiko uang palsu',
    option_b: 'Menghilangkan kewajiban pelaku usaha menghitung modal produksi',
    option_c: 'Membuat semua harga barang turun tanpa dipengaruhi biaya bahan baku',
    option_d: 'Membatasi pembeli hanya dari satu lingkungan RT saja',
    correct_answer: 'A',
    explanation: 'QRIS mempermudah transaksi nontunai dengan riwayat pemasukan otomatis dan bebas risiko uang palsu.',
  },
  {
    id: 'q-smp-bing-6',
    exam_id: 'exam-tka-bing-04',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    cognitive_level: 'C2_MEMAHAMI',
    question_text:
      'Read the dialogue below:\nGalang: "Monita, what time do you usually have breakfast?"\nMonita: "I usually eat fried rice at 6 a.m. before going to school."\n\nWhat does Monita usually do at six o’clock in the morning?',
    score_weight: 20,
    option_a: 'She eats fried rice for breakfast',
    option_b: 'She goes home from school',
    option_c: 'She cooks dinner with Galang',
    option_d: 'She studies English in the library',
    correct_answer: 'A',
    explanation: 'Based on the dialogue, Monita eats fried rice at 6 a.m. for breakfast.',
  },
  {
    id: 'q-smp-ppkn-6',
    exam_id: 'exam-tka-ppkn-05',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    cognitive_level: 'C3_MENGAPLIKASI',
    question_text:
      'Pasal 28E Ayat (3) UUD NRI Tahun 1945 menjamin kemerdekaan warga negara dalam mengeluarkan pendapat. Agar pelaksanaan hak tersebut seimbang dengan kewajiban di era digital, sikap pelajar yang tepat saat berkomentar di media sosial adalah...',
    score_weight: 20,
    option_a: 'Menyampaikan kritik dengan bahasa santun, berbasis fakta, dan tanpa ujaran kebencian',
    option_b: 'Menyebarkan berita sensasional secepatnya tanpa memeriksa kebenarannya',
    option_c: 'Menggunakan akun anonim agar bebas menghina pendapat teman',
    option_d: 'Memaksa seluruh teman satu kelas menyetujui opini pribadi',
    correct_answer: 'A',
    explanation: 'Kebebasan berpendapat yang bertanggung jawab tetap menghormati hak orang lain dan etika hukum.',
  },
  {
    id: 'q-smp-infor-6',
    exam_id: 'exam-tka-infor-06',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    cognitive_level: 'C2_MEMAHAMI',
    question_text:
      'Saat mengetik tugas makalah di komputer sekolah, siswa menggunakan keyboard untuk memasukkan huruf dan printer untuk mencetak hasilnya ke kertas. Berdasarkan fungsinya, pasangan jenis perangkat keras tersebut berturut-turut adalah...',
    score_weight: 20,
    option_a: 'Perangkat masukan (input) dan perangkat keluaran (output)',
    option_b: 'Perangkat pemroses (CPU) dan perangkat penyimpanan sekunder',
    option_c: 'Perangkat keluaran (output) dan perangkat masukan (input)',
    option_d: 'Perangkat jaringan (network) dan perangkat lunak sistem operasi',
    correct_answer: 'A',
    explanation: 'Keyboard menerima masukan pengguna (input), sedangkan printer menampilkan hasil cetakan (output).',
  },
  {
    id: 'q-smp-pabp-6',
    exam_id: 'exam-tka-pabp-07',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    cognitive_level: 'C3_MENGAPLIKASI',
    question_text:
      'Menjelang ujian akhir sekolah, Raka belajar dengan tekun, berdiskusi bersama guru, dan menyerahkan hasil terbaiknya kepada Tuhan YME setelah berusaha maksimal. Sikap Raka tersebut mencerminkan perpaduan antara...',
    score_weight: 20,
    option_a: 'Ikhtiar (usaha sungguh-sungguh) dan tawakal',
    option_b: 'Takabur dan mengandalkan keberuntungan semata',
    option_c: 'Putus asa sebelum menghadapi soal ujian',
    option_d: 'Sikap pasrah tanpa mau belajar dan berlatih',
    correct_answer: 'A',
    explanation: 'Beriman kepada qada dan qadar diwujudkan dengan berikhtiar maksimal disertai doa dan tawakal.',
  },
  {
    id: 'q-smp-pjok-6',
    exam_id: 'exam-tka-pjok-08',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    cognitive_level: 'C2_MEMAHAMI',
    question_text:
      'Dalam permainan bola voli, saat menerima bola hasil servis lawan yang datang rendah di depan pinggang dengan kedua lengan dirapatkan lurus ke depan, teknik dasar yang dilakukan pemain tersebut adalah...',
    score_weight: 20,
    option_a: 'Passing bawah',
    option_b: 'Passing atas',
    option_c: 'Servis atas',
    option_d: 'Smash menukik',
    correct_answer: 'A',
    explanation: 'Passing bawah dilakukan dengan merapatkan kedua lengan lurus ke depan untuk mengarahkan bola rendah.',
  },
  {
    id: 'q-smp-seni-6',
    exam_id: 'exam-tka-seni-09',
    question_number: 6,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    cognitive_level: 'C2_MEMAHAMI',
    question_text:
      'Untuk membuat kaus seragam acara pentas seni sekolah dalam jumlah banyak dengan gambar desain yang sama persis menggunakan kain screen berpori dan rakel, teknik seni grafis yang digunakan adalah...',
    score_weight: 20,
    option_a: 'Cetak saring (sablon)',
    option_b: 'Cetak tinggi (cungkil kayu)',
    option_c: 'Cetak dalam (intaglio)',
    option_d: 'Cetak datar (litografi batu)',
    correct_answer: 'A',
    explanation: 'Cetak saring atau sablon menggunakan kain screen dan rakel untuk menyaring tinta ke media kain/kertas.',
  },
];
