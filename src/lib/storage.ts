import {
  InstitutionSettings,
  Exam,
  Participant,
  Question,
  ExamResult,
  ExamSession,
  StudentAnswer,
  DatabaseBackup,
  ItemAnalysis,
  CognitiveLevel,
  StudentMonitoringFeed,
  MonitoringViolationLog,
  ExamScheduleSession,
  RoomProctor,
  ExamReportMetadata,
  UserAccount,
  getGradeNumberFromClassString,
} from '@/src/types/cbt.ts';
import {
  ALL_SMP_GENERAL_EXAMS,
  ALL_SMP_TKA_QUESTIONS,
} from './defaultTkaQuestions.ts';
import {
  broadcastStudentFeed,
  broadcastProctorWarning,
  broadcastClearProctorWarning,
  broadcastLockStudent,
  broadcastResetStudent,
  getAllLiveBroadcastFeeds,
} from './broadcastSync.ts';
import {
  isOfflineModeEnabled,
  getEmbeddedStandaloneSnapshot,
  exportStandaloneHostingHtmlFile,
} from './offlineEngine.ts';
import {
  upsertSupabaseDocument,
  fetchAllSupabaseDocuments,
} from './supabase.ts';
import { saveQuestionBankPermanent, loadQuestionBankPermanent } from './questionBankStore.ts';
import {
  startFirestoreRealtimeSync,
  pullSharedStateForAllDevices,
  stopFirestoreRealtimeSync,
  syncSettingsToCloud,
  syncExamsToCloud,
  syncParticipantsToCloud,
  syncQuestionsToCloud,
  syncDeletedQuestionsToCloud,
  syncResultToCloud,
  syncResultsToCloud,
  syncScheduleSessionsToCloud,
  syncAccountsToCloud,
  broadcastProctorActionToCloud,
  syncSessionToCloud,
  syncMonitoringFeedToCloud,
  syncViolationToCloud,
  isFirestoreOnline,
} from './firestoreSync.ts';

const SETTINGS_KEY = 'cbt_smp_tka_institution_settings_v3';
const EXAMS_KEY = 'cbt_smp_tka_exams_v3';
const DELETED_EXAMS_KEY = 'cbt_smp_tka_deleted_exam_ids_v1';
const PARTICIPANTS_KEY = 'cbt_smp_tka_participants_v3';
const PARTICIPANTS_BACKUP_KEY = 'cbt_smp_tka_participants_vault_backup_v1';
const PARTICIPANT_PHOTOS_KEY = 'cbt_smp_tka_participant_photos_v1';
const DELETED_PARTICIPANTS_KEY = 'cbt_smp_tka_deleted_participant_ids_v1';
const LEGACY_PARTICIPANTS_KEYS = [
  'cbt_smp_tka_participants_v3',
  'cbt_smp_tka_participants_v2',
  'cbt_smp_tka_participants_v1',
  'cbt_participants',
  'participants',
  'cbt_smp_tka_participants_vault_backup_v1',
];
const QUESTIONS_KEY = 'cbt_smp_tka_questions_v3';
const QUESTION_BACKUP_KEY = 'cbt_questions_permanent_backup_v1';
const QUESTION_TOMBSTONES_KEY = 'cbt_question_tombstones_v1';
const QUESTION_BANK_RESET_AT = 1797116400000;
const DELETED_QUESTIONS_KEY = 'cbt_smp_tka_deleted_questions_v1';
const SESSIONS_KEY = 'cbt_smp_tka_sessions_v3';
const RESULTS_KEY = 'cbt_smp_tka_exam_results_v3';
const RESULTS_TOMBSTONES_KEY = 'cbt_result_tombstones_v1';
const MONITORING_FEEDS_KEY = 'cbt_smp_tka_monitoring_feeds_v1';
const MONITORING_LOGS_KEY = 'cbt_smp_tka_monitoring_logs_v1';
const PROCTOR_WARNINGS_KEY = 'cbt_smp_tka_proctor_warnings_v1';
const SCHEDULE_SESSIONS_KEY = 'cbt_smp_tka_schedule_sessions_v1';

export const INITIAL_SCHEDULE_SESSIONS: ExamScheduleSession[] = [
  {
    id: 'sesi-1',
    session_name: 'Sesi 1 (Pagi)',
    session_code: 'SESI-01',
    start_time: '07:30',
    end_time: '09:30',
    room_name: 'Lab Komputer 1 (Server A)',
    status: 'BERJALAN',
    assigned_exam_ids: ['smp-tka-mat', 'smp-tka-indo'],
    active_subject_id: 'smp-tka-mat',
    active_subject_name: 'Matematika TKA SMP/MTs',
    session_token: 'TKA26',
    max_capacity: 40,
    notes: 'Sesi Utama Pagi - Kelas 9 Unggulan & Reguler',
  },
  {
    id: 'sesi-2',
    session_name: 'Sesi 2 (Siang)',
    session_code: 'SESI-02',
    start_time: '10:00',
    end_time: '12:00',
    room_name: 'Lab Komputer 1 (Server A)',
    status: 'SIAP',
    assigned_exam_ids: ['smp-tka-ipa', 'smp-tka-inggris'],
    active_subject_id: 'smp-tka-ipa',
    active_subject_name: 'Ilmu Pengetahuan Alam (IPA)',
    session_token: 'SESI2B',
    max_capacity: 40,
    notes: 'Sesi Siang - Kelas 9 & Kelas 8 Reguler',
  },
  {
    id: 'sesi-3',
    session_name: 'Sesi 3 (Sore / Susulan)',
    session_code: 'SESI-03',
    start_time: '13:00',
    end_time: '15:00',
    room_name: 'Lab Komputer 2 (Server B)',
    status: 'SIAP',
    assigned_exam_ids: ['smp-tka-ips', 'smp-tka-ppkn'],
    active_subject_id: 'smp-tka-ips',
    active_subject_name: 'Ilmu Pengetahuan Sosial (IPS)',
    session_token: 'SESI3C',
    max_capacity: 30,
    notes: 'Sesi Khusus / Susulan / Remedial Terjadwal',
  },
];

export const INITIAL_SETTINGS: InstitutionSettings = {
  school_name: 'SMP ISLAM YASPAI',
  school_npsn: '20519101',
  school_address: 'Jl. Pendidikan No. 01, Kota Pasuruan',
  school_city: 'Pasuruan',
  logo_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=160&auto=format&fit=crop&q=80',
  academic_year: '2025/2026',
  exam_event_name: 'Penilaian Asesmen',
  admin_pin: '123456',
  pengawas_pin: '654321',
  guru_pin: '888888',
  kkm_standard: 75,
  active_exam_token: 'TKA26',
  is_token_required: true,
  token_updated_at: new Date().toISOString(),
  headmaster_name: 'Drs. H. Bambang Sudiro, M.Pd.',
  headmaster_nip: '19710514 199702 1 003',
  headmaster_city_date: 'Pasuruan, Mei 2026',
  signature_url: '',
  stamp_url: '',
};

export const INITIAL_USER_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr-admin-01',
    username: 'admin',
    full_name: 'Proktor Utama (Administrator)',
    nip: '19820510 200501 1 003',
    role: 'ADMIN',
    pin_code: '123456',
    subject_or_room: 'Semua Akses System CBT',
    is_active: true,
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-guru-01',
    username: 'guru.matematika',
    full_name: 'Drs. Supriyadi, M.Pd.',
    nip: '19750812 199903 1 004',
    role: 'GURU',
    pin_code: '888888',
    subject_or_room: 'Matematika & IPA Terpadu',
    is_active: true,
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-guru-02',
    username: 'guru.bahasa',
    full_name: 'Siti Rahmah, S.Pd.',
    nip: '19830415 200801 2 015',
    role: 'GURU',
    pin_code: '888888',
    subject_or_room: 'Bahasa Indonesia & Inggris',
    is_active: true,
    photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-pengawas-01',
    username: 'pengawas.lab1',
    full_name: 'Pengawas Lab Komputer 1',
    nip: '19790620 200604 1 008',
    role: 'PENGAWAS',
    pin_code: '654321',
    subject_or_room: 'Lab Komputer 1 (Server A)',
    is_active: true,
    photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-pengawas-02',
    username: 'pengawas.lab2',
    full_name: 'Pengawas Lab Komputer 2',
    nip: '19861118 201001 2 021',
    role: 'PENGAWAS',
    pin_code: '654321',
    subject_or_room: 'Lab Komputer 2 (Server B)',
    is_active: true,
    photo_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_EXAMS: Exam[] = ALL_SMP_GENERAL_EXAMS;

export const INITIAL_PARTICIPANTS: Participant[] = [
  {
    id: 'part-001',
    exam_number: '2026-001',
    full_name: 'Ahmad Fauzan Pratama',
    class_name: '9 (Kelas 9 Unggulan)',
    nisn: '0091234561',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-002',
    exam_number: '2026-002',
    full_name: 'Siti Aisyah Rahma',
    class_name: '9 (Kelas 9 Unggulan)',
    nisn: '0091234562',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-003',
    exam_number: '2026-003',
    full_name: 'Muhammad Rizky Aditya',
    class_name: '9',
    nisn: '0091234563',
    is_active: true,
    status: 'TERKUNCI_CURANG',
  },
  {
    id: 'part-004',
    exam_number: '2026-004',
    full_name: 'Nurul Hidayah Putri',
    class_name: '9',
    nisn: '0091234564',
    is_active: true,
    status: 'SELESAI',
  },
  {
    id: 'part-005',
    exam_number: '2026-005',
    full_name: 'Budi Santoso Wibowo',
    class_name: '8',
    nisn: '0101234565',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-006',
    exam_number: '2026-006',
    full_name: 'Zahra Anindya Safitri',
    class_name: '8',
    nisn: '0101234566',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-1792065143418',
    exam_number: '2026-007',
    full_name: 'Hans',
    class_name: '9',
    nisn: '008232122',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-008',
    exam_number: '2026-008',
    full_name: 'Nabila Putri Kartika',
    class_name: '7',
    nisn: '0111234568',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
  {
    id: 'part-009',
    exam_number: '2026-009',
    full_name: 'Rafi Pratama Ramadhan',
    class_name: '7',
    nisn: '0111234569',
    is_active: true,
    status: 'BELUM_UJIAN',
  },
];

export const INITIAL_QUESTIONS: Question[] = [
  // =========================================================================
  // MATEMATIKA SMP - MODEL TKA LENGKAP (5 FORMAT RESMI)
  // =========================================================================

  // 1. FORMAT: PILIHAN GANDA SEDERHANA (1 Jawaban Benar)
  {
    id: 'q-smp-mat-1',
    exam_id: 'exam-tka-mat-01',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 9'],
    question_text:
      'Di koperasi sekolah SMP, harga 3 buku tulis dan 2 pulpen adalah Rp17.000,00. Sedangkan harga 2 buku tulis dan 5 pulpen adalah Rp26.000,00. Jika Bagas membeli 4 buku tulis dan 3 pulpen, berapakah total biaya yang harus dibayarkan?',
    score_weight: 10,
    option_a: 'Rp24.000,00',
    option_b: 'Rp22.000,00',
    option_c: 'Rp25.000,00',
    option_d: 'Rp26.500,00',
    option_e: 'Rp21.000,00',
    correct_answer: 'A',
    explanation:
      'Eliminasi SPLDV: $3b + 2p = 17.000$ dan $2b + 5p = 26.000 \\implies b = 3.000$ dan $p = 4.000$. Total 4 buku dan 3 pulpen $= 4(3.000) + 3(4.000) = 12.000 + 12.000 = \\text{Rp}24.000,00$.',
  },

  // 2. FORMAT: PILIHAN GANDA SEDERHANA (1 Jawaban Benar)
  {
    id: 'q-smp-mat-2',
    exam_id: 'exam-tka-mat-01',
    question_number: 2,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    question_text:
      'Bentuk paling sederhana dari operasi penjumlahan dan pengurangan bentuk akar berikut adalah:\n\n$$\\sqrt{72} + \\sqrt{50} - \\sqrt{18}$$',
    score_weight: 10,
    option_a: '$8\\sqrt{2}$',
    option_b: '$7\\sqrt{2}$',
    option_c: '$10\\sqrt{2}$',
    option_d: '$6\\sqrt{2}$',
    option_e: '$9\\sqrt{2}$',
    correct_answer: 'A',
    explanation:
      '$\\sqrt{72} = 6\\sqrt{2}$, $\\sqrt{50} = 5\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$. Maka $6\\sqrt{2} + 5\\sqrt{2} - 3\\sqrt{2} = 8\\sqrt{2}$.',
  },

  // 3. FORMAT: PILIHAN GANDA KOMPLEKS (Jawaban Benar > 1)
  {
    id: 'q-smp-mat-3',
    exam_id: 'exam-tka-mat-01',
    question_number: 3,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 8'],
    question_text:
      'Perhatikan barisan aritmatika berikut: $7, 11, 15, 19, 23, \\dots$.\n\nBerdasarkan karakteristik barisan tersebut, pilihlah **DUA** pernyataan yang bernilai **BENAR** di bawah ini!',
    score_weight: 10,
    complex_options: [
      { key: 'A', text: 'Beda antar suku barisan tersebut adalah $b = 4$.' },
      { key: 'B', text: 'Rumus suku ke-$n$ barisan tersebut adalah $U_n = 4n + 3$.' },
      { key: 'C', text: 'Nilai suku ke-10 barisan tersebut adalah $45$.' },
      { key: 'D', text: 'Jumlah 5 suku pertama barisan tersebut adalah $80$.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation:
      'Pernyataan A benar ($b = 11 - 7 = 4$). Pernyataan B benar ($U_n = 7 + (n-1)4 = 4n + 3$). Pernyataan C salah ($U_{10} = 4(10)+3 = 43$). Pernyataan D salah ($7+11+15+19+23 = 75$).',
  },

  // 4. FORMAT: PILIHAN GANDA KOMPLEKS (Jawaban Benar > 1)
  {
    id: 'q-smp-mat-4',
    exam_id: 'exam-tka-mat-01',
    question_number: 4,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 8'],
    question_text:
      'Perhatikan gambar stimulus segitiga siku-siku berikut. Panjang sisi tegak penyiku $a = 9\\text{ cm}$ dan sisi miring hipotenusa $c = 15\\text{ cm}$.\n\nBerdasarkan teorema Pythagoras dan sifat geometri segitiga tersebut, pilihlah **DUA** pernyataan yang **BENAR**!',
    image_url:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" rx="16" fill="%230f172a"/><polygon points="50,150 250,150 50,40" fill="%23312e81" stroke="%23818cf8" stroke-width="3"/><rect x="50" y="130" width="20" height="20" fill="none" stroke="%23a5b4fc" stroke-width="2"/><text x="15" y="100" fill="%23e2e8f0" font-family="sans-serif" font-size="13" font-weight="bold">a = 9 cm</text><text x="135" y="175" fill="%23e2e8f0" font-family="sans-serif" font-size="13" font-weight="bold">b = ?</text><text x="160" y="90" fill="%23fbbf24" font-family="sans-serif" font-size="13" font-weight="bold">c = 15 cm</text></svg>',
    image_position: 'RIGHT',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 10,
    complex_options: [
      { key: 'A', text: 'Panjang sisi penyiku lainnya adalah $b = 12\\text{ cm}$.' },
      { key: 'B', text: 'Keliling segitiga tersebut adalah $36\\text{ cm}$.' },
      { key: 'C', text: 'Luas daerah segitiga tersebut adalah $60\\text{ cm}^2$.' },
      { key: 'D', text: 'Segitiga tersebut merupakan segitiga sama kaki.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation:
      'Sisi penyiku $b = \\sqrt{15^2 - 9^2} = \\sqrt{225 - 81} = \\sqrt{144} = 12\\text{ cm}$ (Benar A). Keliling $= 9 + 12 + 15 = 36\\text{ cm}$ (Benar B). Luas $= \\frac{1}{2} \\times 9 \\times 12 = 54\\text{ cm}^2$ (C salah).',
  },

  // 5. FORMAT: PILIHAN GANDA KATEGORI (Tabel Pernyataan Benar / Salah)
  {
    id: 'q-smp-mat-5',
    exam_id: 'exam-tka-mat-01',
    question_number: 5,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 7'],
    question_text:
      'Toko Buku "Cendekia" memberikan promo diskon bertingkat untuk pembelanjaan buku pelajaran SMP. Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk setiap pernyataan berikut!',
    score_weight: 10,
    category_statements: [
      {
        id: 'cat-mat-1',
        statement: 'Sebuah buku seharga Rp100.000,00 dengan diskon 25% memiliki harga bayar Rp75.000,00.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-mat-2',
        statement: 'Diskon bertingkat 20% + 10% setara nilainya dengan diskon langsung sebesar 30%.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-mat-3',
        statement: 'Jika pembelian Rp200.000,00 dikenakan PPN 11%, maka total tagihan menjadi Rp222.000,00.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-mat-4',
        statement: 'Keuntungan diperoleh penjual jika Harga Jual lebih kecil dari Harga Beli.',
        correct_value: 'SALAH',
      },
    ],
    explanation:
      '1. Benar ($100.000 - 25.000 = 75.000$). 2. Salah (Diskon 20%+10% setara diskon $28\\%$, bukan $30\\%$). 3. Benar ($200.000 + 22.000 = 222.000$). 4. Salah (Untung terjadi jika Harga Jual > Harga Beli).',
  },

  // 6. FORMAT: PILIHAN GANDA KATEGORI (Tabel Pernyataan Benar / Salah)
  {
    id: 'q-smp-mat-6',
    exam_id: 'exam-tka-mat-01',
    question_number: 6,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 8'],
    question_text:
      'Tentukan apakah pernyataan mengenai statistika dan perbandingan berikut **Benar** atau **Salah**!',
    score_weight: 10,
    category_statements: [
      {
        id: 'cat-mat-2-1',
        statement: 'Jika kecepatan kendaraan bertambah dua kali lipat, maka waktu tempuh perjalanan menjadi setengahnya (Perbandingan Berbalik Nilai).',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-mat-2-2',
        statement: 'Median dari data terurut: 4, 6, 7, 9, 10, 12 adalah 7,5.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-mat-2-3',
        statement: 'Nilai rata-rata ulangan 15 siswa putri bernilai 80 dan 10 siswa putra bernilai 75 memiliki rata-rata gabungan sebesar 78.',
        correct_value: 'BENAR',
      },
    ],
    explanation:
      '1. Benar. 2. Salah (Median dari 4,6,7,9,10,12 adalah $\\frac{7+9}{2} = 8$). 3. Benar ($\\frac{15(80)+10(75)}{25} = \\frac{1200+750}{25} = 78$).',
  },

  // 7. FORMAT: PILIHAN GANDA MENJODOHKAN (Matching)
  {
    id: 'q-smp-mat-7',
    exam_id: 'exam-tka-mat-01',
    question_number: 7,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 9'],
    question_text:
      'Jodohkanlah nama bangun ruang sisi lengkung pada kolom kiri dengan rumus volume yang tepat pada kolom kanan!',
    score_weight: 10,
    matching_premises: [
      { id: 'p1', premise: 'Volume Tabung dengan jari-jari $r$ dan tinggi $t$', correct_match_id: 't1' },
      { id: 'p2', premise: 'Volume Kerucut dengan jari-jari $r$ dan tinggi $t$', correct_match_id: 't2' },
      { id: 'p3', premise: 'Volume Bola dengan jari-jari $r$', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: '$\\pi r^2 t$' },
      { id: 't2', target: '$\\frac{1}{3} \\pi r^2 t$' },
      { id: 't3', target: '$\\frac{4}{3} \\pi r^3$' },
      { id: 't4', target: '$4 \\pi r^2$' },
    ],
    explanation:
      'Volume tabung: $\\pi r^2 t$. Volume kerucut: $\\frac{1}{3} \\pi r^2 t$. Volume bola: $\\frac{4}{3} \\pi r^3$.',
  },

  // 8. FORMAT: PILIHAN GANDA MENJODOHKAN (Matching)
  {
    id: 'q-smp-mat-8',
    exam_id: 'exam-tka-mat-01',
    question_number: 8,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 7'],
    question_text:
      'Jodohkan operasi bentuk aljabar di sebelah kiri dengan bentuk penjabaran sederhananya di sebelah kanan!',
    score_weight: 10,
    matching_premises: [
      { id: 'm1', premise: '$(x + 5)(x - 5)$', correct_match_id: 'r1' },
      { id: 'm2', premise: '$(x + 3)^2$', correct_match_id: 'r2' },
      { id: 'm3', premise: '$(x - 4)^2$', correct_match_id: 'r3' },
    ],
    matching_targets: [
      { id: 'r1', target: '$x^2 - 25$' },
      { id: 'r2', target: '$x^2 + 6x + 9$' },
      { id: 'r3', target: '$x^2 - 8x + 16$' },
      { id: 'r4', target: '$x^2 - 9$' },
    ],
    explanation:
      'Selisih kuadrat $(x+5)(x-5) = x^2 - 25$. Kuadrat suku dua $(x+3)^2 = x^2+6x+9$. $(x-4)^2 = x^2-8x+16$.',
  },

  // 9. FORMAT: URAIAN ANALISIS (PEMECAHAN MASALAH - Penalaran Logis)
  {
    id: 'q-smp-mat-9',
    exam_id: 'exam-tka-mat-01',
    question_number: 9,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 7'],
    question_text:
      '**Studi Kasus Pemecahan Masalah (Laju Aliran & Debit Air):**\n\nSebuah kolam renang sekolah berukuran panjang $10\\text{ m}$, lebar $6\\text{ m}$, dan kedalaman rata-rata $1{,}5\\text{ m}$. Kolam tersebut diisi air menggunakan pipa pengisi dengan debit $Q = 200\\text{ liter/menit}$.\n\n**Tugas Penalaran Anda:**\n1. Hitung total volume kolam renang dalam satuan liter ($1\\text{ m}^3 = 1.000\\text{ liter}$).\n2. Berapa jam waktu yang dibutuhkan untuk mengisi kolam dari keadaan kosong hingga terisi penuh?\n3. Jelaskan argumen logis Anda dan paparkan seluruh langkah perhitungan secara runtut!',
    image_url:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="360" height="150" viewBox="0 0 360 150"><rect width="360" height="150" rx="16" fill="%230f172a"/><rect x="40" y="40" width="280" height="80" rx="8" fill="%230284c7" fill-opacity="0.25" stroke="%2338bdf8" stroke-width="2.5"/><text x="130" y="30" fill="%23e2e8f0" font-family="sans-serif" font-size="12" font-weight="bold">Panjang p = 10 m</text><text x="325" y="85" fill="%23e2e8f0" font-family="sans-serif" font-size="12" font-weight="bold">l = 6 m</text><text x="110" y="85" fill="%2338bdf8" font-family="sans-serif" font-size="12" font-weight="bold">Debit Q = 200 L/menit</text><text x="140" y="138" fill="%2394a3b8" font-family="sans-serif" font-size="11">Kedalaman t = 1,5 m</text></svg>',
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 10,
    essay_rubric: {
      guidelines: [
        'Menghitung volume balok kolam: V = p x l x t = 10 x 6 x 1,5 = 90 m^3 = 90.000 liter.',
        'Menggunakan hubungan debit: Waktu = Volume / Debit = 90.000 / 200 = 450 menit.',
        'Konversi ke jam: 450 menit / 60 = 7,5 jam (7 jam 30 menit).',
        'Menyertakan penjelasan argumen dan langkah-langkah secara logis dan terstruktur.',
      ],
      sample_answer:
        'Langkah 1: Volume kolam = 10 m x 6 m x 1,5 m = 90 m^3. Karena 1 m^3 = 1.000 liter, maka kapasitas = 90.000 liter.\nLangkah 2: Waktu pengisian t = Volume / Debit = 90.000 liter / 200 liter/menit = 450 menit.\nLangkah 3: Konversi ke satuan jam = 450 / 60 = 7,5 jam (7 jam 30 menit).',
    },
    explanation:
      'Volume = 90.000 liter. Waktu = 450 menit = 7,5 jam. Diperlukan paparan sistematis dan satuan yang akurat.',
  },

  // 10. FORMAT: URAIAN ANALISIS (PEMECAHAN MASALAH - Analisis Perbandingan)
  {
    id: 'q-smp-mat-10',
    exam_id: 'exam-tka-mat-01',
    question_number: 10,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 7'],
    question_text:
      '**Studi Kasus Pemecahan Masalah (Efisiensi Tenaga Kerja Proyek):**\n\nSebuah proyek pembangunan laboratorium komputer SMP ditargetkan selesai dalam 40 hari dengan 15 orang pekerja. Setelah proyek berjalan selama 16 hari, pekerjaan terpaksa dihentikan selama 6 hari karena kendala cuaca ekstrem.\n\n**Tugas Penalaran Anda:**\n1. Analisis sisa beban pekerjaan dan sisa waktu yang tersedia agar proyek selesai tepat waktu sesuai jadwal semula.\n2. Hitung jumlah pekerja tambahan minimal yang harus ditambahkan oleh kontraktor.\n3. Jelaskan argumen matematika Anda mengapa jumlah pekerja harus ditambah menggunakan prinsip perbandingan berbalik nilai!',
    score_weight: 10,
    essay_rubric: {
      guidelines: [
        'Beban sisa pekerjaan semula: 15 pekerja x (40 - 16) hari = 15 x 24 = 360 orang-hari.',
        'Sisa waktu efektif setelah libur: 24 hari - 6 hari = 18 hari tersisa.',
        'Kebutuhan pekerja baru: 360 / 18 = 20 orang pekerja.',
        'Tambahan pekerja yang dibutuhkan: 20 - 15 = 5 orang pekerja.',
      ],
      sample_answer:
        'Sisa waktu rencana semula = 40 - 16 = 24 hari. Beban kerja = 15 pekerja x 24 hari = 360 satuan kerja.\nKarena terhenti 6 hari, sisa waktu efektif = 24 - 6 = 18 hari.\nJumlah pekerja yang dibutuhkan = 360 / 18 = 20 pekerja.\nMaka tambahan pekerja yang harus direkrut = 20 - 15 = 5 orang.',
    },
    explanation:
      'Tambahan pekerja = 5 orang. Waktu tersisa tinggal 18 hari untuk menyelesaikan 360 satuan pekerjaan.',
  },

  // =========================================================================
  // IPA TERPADU SMP - MODEL TKA (5 FORMAT RESMI)
  // =========================================================================

  // 1. PG Sederhana (Fisika)
  {
    id: 'q-smp-ipa-1',
    exam_id: 'exam-tka-ipa-02',
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 7'],
    question_text:
      'Sebuah mobil mainan bergerak lurus dari keadaan diam ($v_0 = 0\\text{ m/s}$) dengan percepatan tetap $a = 3\\text{ m/s}^2$. Kecepatan akhir mobil setelah bergerak selama $t = 6\\text{ sekon}$ dan jarak yang ditempuhnya berturut-turut adalah...',
    score_weight: 12.5,
    option_a: '$18\\text{ m/s}$ dan $54\\text{ meter}$',
    option_b: '$18\\text{ m/s}$ dan $36\\text{ meter}$',
    option_c: '$12\\text{ m/s}$ dan $54\\text{ meter}$',
    option_d: '$15\\text{ m/s}$ dan $45\\text{ meter}$',
    option_e: '$20\\text{ m/s}$ dan $60\\text{ meter}$',
    correct_answer: 'A',
    explanation:
      '$v_t = v_0 + at = 0 + (3)(6) = 18\\text{ m/s}$. Jarak $s = v_0 t + \\frac{1}{2}at^2 = \\frac{1}{2}(3)(36) = 54\\text{ m}$.',
  },

  // 2. PG Kompleks (Fisika Tekanan)
  {
    id: 'q-smp-ipa-2',
    exam_id: 'exam-tka-ipa-02',
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 9'],
    question_text:
      'Perhatikan fenomena tekanan hidrostatis zat cair. Seekor ikan berenang pada kedalaman $h = 40\\text{ cm}$ di akuarium (massa jenis air $\\rho = 1.000\\text{ kg/m}^3$, $g = 10\\text{ m/s}^2$).\n\nPilihlah **DUA** pernyataan yang **BENAR** di bawah ini!',
    score_weight: 12.5,
    complex_options: [
      { key: 'A', text: 'Besar tekanan hidrostatis yang dialami ikan adalah $4.000\\text{ Pa}$.' },
      { key: 'B', text: 'Semakin dalam posisi ikan berenang, tekanan hidrostatis akan semakin besar.' },
      { key: 'C', text: 'Tekanan hidrostatis dipengaruhi oleh bentuk dan luas permukaan wadah akuarium.' },
      { key: 'D', text: 'Tekanan hidrostatis berbanding terbalik dengan massa jenis zat cair.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation:
      '$P = \\rho g h = 1000 \\times 10 \\times 0{,}4 = 4.000\\text{ Pa}$ (Benar A). Tekanan sebanding dengan kedalaman $h$ (Benar B). Tekanan zat cair tidak bergantung pada bentuk wadah.',
  },

  // 3. PG Kategori (Fisika Kalor)
  {
    id: 'q-smp-ipa-3',
    exam_id: 'exam-tka-ipa-02',
    question_number: 3,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 7'],
    question_text:
      'Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk setiap pernyataan tentang kalor dan perubahan wujud zat berikut!',
    score_weight: 12.5,
    category_statements: [
      {
        id: 'cat-ipa-1',
        statement: 'Kalor yang diperlukan untuk menaikkan suhu zat dirumuskan dengan $Q = m \\cdot c \\cdot \\Delta T$.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-ipa-2',
        statement: 'Saat zat mengalami perubahan wujud (misalnya es mencair), suhunya akan terus meningkat tajam.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-ipa-3',
        statement: 'Air 500 gram dipanaskan dari 20°C ke 80°C (c = 4.200 J/kg°C) menyerap kalor sebesar 126.000 Joule.',
        correct_value: 'BENAR',
      },
    ],
    explanation:
      '1. Benar. 2. Salah (saat perubahan wujud, suhu zat tetap/konstan). 3. Benar ($Q = 0{,}5 \\times 4.200 \\times 60 = 126.000\\text{ J}$).',
  },

  // 4. PG Menjodohkan (Fisika Listrik Dinamis)
  {
    id: 'q-smp-ipa-4',
    exam_id: 'exam-tka-ipa-02',
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    target_classes: ['Kelas 9'],
    question_text:
      'Jodohkan besaran kelistrikan pada kolom kiri dengan satuan internasional (SI) yang tepat pada kolom kanan!',
    score_weight: 12.5,
    matching_premises: [
      { id: 'bp1', premise: 'Kuat Arus Listrik ($I$)', correct_match_id: 'bt1' },
      { id: 'bp2', premise: 'Beda Potensial / Tegangan Listrik ($V$)', correct_match_id: 'bt2' },
      { id: 'bp3', premise: 'Hambatan Listrik ($R$)', correct_match_id: 'bt3' },
    ],
    matching_targets: [
      { id: 'bt1', target: 'Ampere (A)' },
      { id: 'bt2', target: 'Volt (V)' },
      { id: 'bt3', target: 'Ohm ($\\Omega$)' },
      { id: 'bt4', target: 'Watt (W)' },
    ],
    explanation:
      'Kuat arus = Ampere, Tegangan = Volt, Hambatan = Ohm.',
  },

  // 5. PG Sederhana (Biologi Ekskresi)
  {
    id: 'q-smp-ipa-5',
    exam_id: 'exam-tka-ipa-02',
    question_number: 5,
    question_type: 'PG_SEDERHANA',
    target_classes: ['Kelas 8'],
    question_text:
      'Pada sistem ekskresi manusia, darah disaring di nefron ginjal menghasilkan urine primer. Bagian nefron ginjal tempat terjadinya proses filtrasi tersebut adalah...',
    score_weight: 12.5,
    option_a: 'Glomerulus dan Kapsula Bowman',
    option_b: 'Tubulus Kontortus Proksimal',
    option_c: 'Lengkung Henle',
    option_d: 'Tubulus Kontortus Distal',
    option_e: 'Tubulus Kolektivus',
    correct_answer: 'A',
    explanation:
      'Filtrasi terjadi di Glomerulus yang dilindungi oleh Kapsula Bowman menghasilkan urine primer.',
  },

  // 6. PG Kompleks (Biologi Fotosintesis)
  {
    id: 'q-smp-ipa-6',
    exam_id: 'exam-tka-ipa-02',
    question_number: 6,
    question_type: 'PG_KOMPLEKS',
    target_classes: ['Kelas 8'],
    question_text:
      'Perhatikan persamaan fotosintesis: $6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow[\\text{klorofil}]{\\text{cahaya}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2$.\n\nPilihlah **DUA** pernyataan yang **BENAR** mengenai proses tersebut!',
    score_weight: 12.5,
    complex_options: [
      { key: 'A', text: 'Gas oksigen ($\\text{O}_2$) dihasilkan melalui fotolisis molekul air pada reaksi terang.' },
      { key: 'B', text: 'Glukosa ($\\text{C}_6\\text{H}_{12}\\text{O}_6$) dibentuk dari fiksasi gas karbondioksida pada reaksi gelap.' },
      { key: 'C', text: 'Fotosintesis hanya dapat berlangsung optimal pada ruangan gelap tanpa cahaya sama sekali.' },
      { key: 'D', text: 'Klorofil berperan memecah glukosa menjadi karbondioksida.' },
    ],
    correct_complex_answers: ['A', 'B'],
    explanation:
      'Pernyataan A dan B benar sesuai mekanisme reaksi terang dan gelap fotosintesis.',
  },

  // 7. PG Kategori (Biologi Genetika Mendel)
  {
    id: 'q-smp-ipa-7',
    exam_id: 'exam-tka-ipa-02',
    question_number: 7,
    question_type: 'PG_KATEGORI',
    target_classes: ['Kelas 9'],
    question_text:
      'Persilangan monohibrid dominan penuh antara tanaman berbiji bulat ($BB$) dan berbiji keriput ($bb$) menghasilkan keturunan $F_1$ bergenotipe $Bb$. Tentukan nilai kebenaran (**Benar** atau **Salah**) untuk pernyataan berikut!',
    score_weight: 12.5,
    category_statements: [
      {
        id: 'cat-gen-1',
        statement: 'Seluruh tanaman pada keturunan pertama (F1) berfenotipe biji bulat.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-gen-2',
        statement: 'Rasio fenotipe pada keturunan kedua (F2) adalah 3 Biji Bulat : 1 Biji Keriput.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-gen-3',
        statement: 'Persentase keturunan F2 yang bergenotipe homozigot resesif (bb) adalah 50%.',
        correct_value: 'SALAH',
      },
    ],
    explanation:
      '1. Benar (100% Bb bulat). 2. Benar (3:1). 3. Salah (bb hanya $\\frac{1}{4} = 25\\%$).',
  },

  // 8. Uraian Analisis (Pemecahan Masalah Ekosistem & Lingkungan)
  {
    id: 'q-smp-ipa-8',
    exam_id: 'exam-tka-ipa-02',
    question_number: 8,
    question_type: 'URAIAN_ANALISIS',
    target_classes: ['Kelas 7'],
    question_text:
      '**Studi Kasus Pemecahan Masalah Sains (Dampak Eutrofikasi Danau):**\n\nSebuah danau di sekitar lahan pertanian mengalami ledakan populasi tanaman eceng gondok (*blooming algae*) akibat limpasan pupuk buatan yang berlebihan ke perairan.\n\n**Tugas Penalaran Anda:**\n1. Jelaskan mekanisme ilmiah bagaimana pupuk nitrogen dan fosfor memicu fenomena eutrofikasi!\n2. Jelaskan dampak berantai fenomena tersebut terhadap kadar oksigen terlarut (*Dissolved Oxygen*) dan kelangsungan hidup ikan di dasar danau!\n3. Paparkan minimal 2 solusi konkrit pemecahan masalah yang dapat diterapkan secara berkelanjutan!',
    score_weight: 12.5,
    essay_rubric: {
      guidelines: [
        'Menjelaskan akumulasi nutrien N dan P yang memicu pertumbuhan pesat alga dan gulma air.',
        'Menjelaskan bahwa tumbuhan air yang mati akan diuraikan oleh bakteri aerobik yang mengonsumsi oksigen terlarut (DO), memicu hipoksia dan kematian massal ikan.',
        'Mengusulkan minimal 2 solusi konkrit: pertanian organik terpadu/pengurangan pupuk kimia, serta pembuatan zona penyangga wetland atau bioremediasi.',
      ],
      sample_answer:
        '1. Limpasan pupuk kaya N dan P menyuburkan perairan secara abnormal sehingga eceng gondok berkembang biak sangat masif (eutrofikasi).\n2. Permukaan air tertutup sinar matahari, tumbuhan bawah mati, lalu bakteri pengurai (dekomposer) mengonsumsi oksigen terlarut secara masif. Akibatnya kadar oksigen anjlok (anoksia), menyebabkan ikan-ikan mati lemas.\n3. Solusi: Menggunakan pupuk kompos organik ramah lingkungan, membuat kolam resapan penyaring sebelum air limbah sawah masuk danau, dan pembersihan eceng gondok berkala.',
    },
    explanation:
      'Dibutuhkan pemaparan ilmiah mengenai siklus nitrogen/fosfor, peran dekomposer aerobik, penurunan DO, dan solusi ekologis.',
  },
  ...ALL_SMP_TKA_QUESTIONS,
];

export const INITIAL_RESULTS: ExamResult[] = [
  {
    id: 'res-demo-01',
    exam_id: 'exam-tka-mat-01',
    exam_title: 'TKA Penalaran Matematika & Numerasi SMP',
    subject_name: 'Matematika SMP',
    participant_id: 'part-004',
    participant_name: 'Nurul Hidayah Putri',
    exam_number: '2026-004',
    class_name: '9',
    total_correct: 9,
    total_wrong: 1,
    total_empty: 0,
    total_questions: 10,
    final_score: 90,
    passing_status: 'LULUS',
    violations_count: 0,
    completed_at: '2026-03-09T09:45:00Z',
    detail_answers: {
      'q-smp-mat-1': 'A',
      'q-smp-mat-2': 'A',
      'q-smp-mat-3': ['A', 'B'],
      'q-smp-mat-4': ['A', 'B'],
      'q-smp-mat-5': {
        'cat-mat-1': 'BENAR',
        'cat-mat-2': 'SALAH',
        'cat-mat-3': 'BENAR',
        'cat-mat-4': 'SALAH',
      },
      'q-smp-mat-6': {
        'cat-mat-2-1': 'BENAR',
        'cat-mat-2-2': 'BENAR',
        'cat-mat-2-3': 'BENAR',
      },
      'q-smp-mat-7': {
        p1: 't1',
        p2: 't2',
        p3: 't3',
      },
      'q-smp-mat-8': {
        m1: 'r1',
        m2: 'r2',
        m3: 'r3',
      },
      'q-smp-mat-9':
        'Langkah 1: Volume kolam = 10 m x 6 m x 1,5 m = 90 m^3. Kapasitas air = 90.000 liter.\nLangkah 2: Waktu pengisian t = 90.000 / 200 = 450 menit.\nLangkah 3: Konversi jam = 450 / 60 = 7,5 jam (7 jam 30 menit). Seluruh tahapan logis dan terbukti akurat.',
      'q-smp-mat-10':
        'Beban pekerjaan semula = 15 pekerja x 24 hari = 360 orang-hari. Sisa waktu efektif setelah libur = 18 hari. Kebutuhan tenaga kerja = 360 / 18 = 20 pekerja. Tambahan pekerja minimal = 20 - 15 = 5 pekerja.',
    },
  },
];

const HYDRATED_RELEASE_KEY = 'cbt_smp_tka_hydrated_release_id_v1';

/**
 * Hydrates localStorage from an embedded standalone release snapshot (window.__CBT_STANDALONE_SNAPSHOT__)
 * if running from a downloaded/published Standalone HTML or Hosting Luar package.
 * Ensures the published version has its own frozen data and operates 100% independently.
 */
export function hydrateFromEmbeddedStandaloneSnapshotIfNeeded(): void {
  if (typeof window === 'undefined') return;
  const snap = getEmbeddedStandaloneSnapshot();
  if (!snap || !snap.release_id) return;

  try {
    const alreadyHydrated = localStorage.getItem(HYDRATED_RELEASE_KEY);
    if (alreadyHydrated === snap.release_id) return;

    if (snap.settings) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(snap.settings));
    }
    if (Array.isArray(snap.exams) && snap.exams.length > 0) {
      localStorage.setItem(EXAMS_KEY, JSON.stringify(snap.exams));
    }
    if (Array.isArray(snap.participants) && snap.participants.length > 0) {
      localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(snap.participants));
      localStorage.setItem(PARTICIPANTS_BACKUP_KEY, JSON.stringify(snap.participants));
    }
    if (Array.isArray(snap.questions) && snap.questions.length > 0) {
      localStorage.setItem(QUESTIONS_KEY, JSON.stringify(snap.questions));
    }
    if (Array.isArray(snap.results)) {
      localStorage.setItem(RESULTS_KEY, JSON.stringify(snap.results));
    }
    if (Array.isArray(snap.scheduleSessions) && snap.scheduleSessions.length > 0) {
      localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(snap.scheduleSessions));
    }
    if (Array.isArray(snap.accounts) && snap.accounts.length > 0) {
      localStorage.setItem('cbt_smp_tka_user_accounts_v1', JSON.stringify(snap.accounts));
    }
    if (Array.isArray(snap.roomProctors) && snap.roomProctors.length > 0) {
      localStorage.setItem('cbt_smp_tka_room_proctors_v1', JSON.stringify(snap.roomProctors));
    }

    localStorage.setItem(HYDRATED_RELEASE_KEY, snap.release_id);
  } catch (e) {
    console.warn('Standalone snapshot hydration notice:', e);
  }
}

if (typeof window !== 'undefined') {
  hydrateFromEmbeddedStandaloneSnapshotIfNeeded();
}

// Helper Storage Getters & Setters
const ADMIN_REVISION_KEY = 'cbt_admin_revision_v1';

function readAdminRevisions(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(ADMIN_REVISION_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function markAdminRevision(kind: string): number {
  const updatedAt = Date.now();
  const revisions = readAdminRevisions();
  revisions[kind] = updatedAt;
  localStorage.setItem(ADMIN_REVISION_KEY, JSON.stringify(revisions));
  return updatedAt;
}

export function getAdminRevision(kind: string): number {
  return Number(readAdminRevisions()[kind] || 0);
}

export function shouldApplyRemoteUpdate(kind: string, remoteUpdatedAt = 0, storageKey?: string): boolean {
  const localRevision = getAdminRevision(kind);
  const hasLocalData = storageKey ? localStorage.getItem(storageKey) !== null : localRevision > 0;
  if (!remoteUpdatedAt) return !hasLocalData;
  return remoteUpdatedAt >= localRevision;
}

export function getInstitutionSettings(): InstitutionSettings {
  if (typeof window === 'undefined') return INITIAL_SETTINGS;
  hydrateFromEmbeddedStandaloneSnapshotIfNeeded();
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (!saved) {
    return INITIAL_SETTINGS;
  }
  try {
    return JSON.parse(saved) as InstitutionSettings;
  } catch {
    return INITIAL_SETTINGS;
  }
}

// BroadcastChannel for instant cross-tab & multi-window sync across proctor and students
const CBT_BROADCAST_CHANNEL_NAME = 'cbt_smp_tka_realtime_bus_v1';
let globalBroadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    globalBroadcastChannel = new BroadcastChannel(CBT_BROADCAST_CHANNEL_NAME);
  } catch (e) {
    console.warn('BroadcastChannel not supported or restricted:', e);
  }
}

// Global SSE Stream Connection for true online real-time sync across devices
let sseConnection: EventSource | null = null;
const APP_DATA_VERSION_KEY = 'cbt_app_data_version';
const APP_DATA_VERSION = '2026-12-15-clean-v3';

export function purgeLegacyLocalDataOnce(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(APP_DATA_VERSION_KEY) === APP_DATA_VERSION) return false;
    const doomed: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && key.startsWith('cbt_') && key !== APP_DATA_VERSION_KEY) doomed.push(key);
    }
    doomed.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(APP_DATA_VERSION_KEY, APP_DATA_VERSION);
    return doomed.length > 0;
  } catch {
    return false;
  }
}

let sseReconnectTimer: NodeJS.Timeout | null = null;

export async function syncSnapshotFromServer(isVercelHost: boolean): Promise<void> {
  try {
    const response = await fetch('/api/sync/all', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!data) return;
    const applyRemote = (kind: string, revision: number, key: string) =>
      !isVercelHost || shouldApplyRemoteUpdate(kind, revision, key);
    let hasChanges = false;
    if (data.settings && applyRemote('settings', data.revisions?.settings || 0, SETTINGS_KEY)) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings));
      hasChanges = true;
    }
    if (Array.isArray(data.exams) && applyRemote('exams', data.revisions?.exams || 0, EXAMS_KEY)) {
      localStorage.setItem(EXAMS_KEY, JSON.stringify(data.exams));
      hasChanges = true;
    }
    if (Array.isArray(data.participants) && applyRemote('participants', data.revisions?.participants || 0, PARTICIPANTS_KEY)) {
      saveParticipantsLocalOnly(data.participants);
      hasChanges = true;
    }
    if (Array.isArray(data.questions) && data.questions.length > 0 && applyRemote('questions', data.revisions?.questions || 0, QUESTIONS_KEY)) {
      localStorage.setItem(QUESTIONS_KEY, JSON.stringify(data.questions));
      localStorage.setItem(QUESTION_BACKUP_KEY, JSON.stringify(data.questions));
      hasChanges = true;
    }
    if (Array.isArray(data.accounts) && applyRemote('accounts', data.revisions?.accounts || 0, ACCOUNTS_KEY)) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(data.accounts));
      hasChanges = true;
    }
    if (Array.isArray(data.scheduleSessions) && applyRemote('schedules', data.revisions?.schedules || 0, SCHEDULE_SESSIONS_KEY)) {
      localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(data.scheduleSessions));
      hasChanges = true;
    }
    if (Array.isArray(data.results)) {
      const safeIncoming = filterDeletedResults(data.results);
      if (isVercelHost) {
        const byId = new Map<string, ExamResult>();
        getExamResults().forEach((r) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
        safeIncoming.forEach((r: ExamResult) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
        localStorage.setItem(RESULTS_KEY, JSON.stringify(Array.from(byId.values())));
      } else {
        localStorage.setItem(RESULTS_KEY, JSON.stringify(safeIncoming));
      }
      hasChanges = true;
    }
    if (hasChanges) notifyDataChanged('sse_resync');
  } catch (error) {
    console.warn('[Sync] snapshot refresh failed:', error);
  }
}

export function initOnlineRealtimeSync(): void {
  if (typeof window === 'undefined' || !('EventSource' in window)) return;
  if (isOfflineModeEnabled()) {
    if (sseConnection) {
      sseConnection.close();
      sseConnection = null;
    }
    if (sseReconnectTimer) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = null;
    }
    return;
  }
  const currentHost = window.location.hostname.toLowerCase();
  const isVercelHost = currentHost.endsWith('.vercel.app') || currentHost.endsWith('.vercel.dev');

  if (isVercelHost) {
    // Cloud hosting uses shared Firestore documents
    startFirestoreRealtimeSync();
    initFirestoreDatabase().catch((e) => console.warn('Firestore boot notice:', e));
  }

  try {
    if (sseConnection) {
      sseConnection.close();
      sseConnection = null;
    }

    const useServerMemorySync = !isVercelHost;

    // Self-hosted servers are the source of truth; cloud hosts keep local edits when newer.
    const applyRemote = (kind: string, revision: number, key: string) =>
      !isVercelHost || shouldApplyRemoteUpdate(kind, revision, key);

    // 1. Initial State Fetch from Server Hub
    fetch('/api/sync/all')
      .then((res) => res.json())
      .then((data) => {
        if (!data) return;
        let hasChanges = false;
        if (data.settings && applyRemote('settings', data.revisions?.settings || 0, SETTINGS_KEY)) {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings));
          hasChanges = true;
        }
        if (Array.isArray(data.exams) && applyRemote('exams', data.revisions?.exams || 0, EXAMS_KEY)) {
          localStorage.setItem(EXAMS_KEY, JSON.stringify(data.exams));
          hasChanges = true;
        }
        if (Array.isArray(data.results)) {
          const safeIncoming = filterDeletedResults(data.results);
          if (isVercelHost) {
            const byId = new Map<string, ExamResult>();
            getExamResults().forEach((r) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
            safeIncoming.forEach((r: ExamResult) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
            localStorage.setItem(RESULTS_KEY, JSON.stringify(Array.from(byId.values())));
          } else {
            // Self-hosted server is authoritative: old local results must not come back.
            localStorage.setItem(RESULTS_KEY, JSON.stringify(safeIncoming));
          }
          hasChanges = true;
        }
        if (Array.isArray(data.deletedParticipantIds)) {
          const localDel = getDeletedParticipantIds();
          data.deletedParticipantIds.forEach((id: string) => localDel.add(id));
          localStorage.setItem(DELETED_PARTICIPANTS_KEY, JSON.stringify(Array.from(localDel)));
        }
        if (Array.isArray(data.participants) && applyRemote('participants', data.revisions?.participants || 0, PARTICIPANTS_KEY)) {
          saveParticipantsLocalOnly(data.participants);
          hasChanges = true;
        }
        if (Array.isArray(data.questions) && data.questions.length > 0 && applyRemote('questions', data.revisions?.questions || 0, QUESTIONS_KEY)) {
          localStorage.setItem(QUESTIONS_KEY, JSON.stringify(data.questions));
          localStorage.setItem(QUESTION_BACKUP_KEY, JSON.stringify(data.questions));
          hasChanges = true;
        }
        if (Array.isArray(data.accounts) && applyRemote('accounts', data.revisions?.accounts || 0, ACCOUNTS_KEY)) {
          localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(data.accounts));
          hasChanges = true;
        }
        if (Array.isArray(data.scheduleSessions) && applyRemote('schedules', data.revisions?.schedules || 0, SCHEDULE_SESSIONS_KEY)) {
          localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(data.scheduleSessions));
          hasChanges = true;
        }
        if (data.monitoringFeeds && typeof data.monitoringFeeds === 'object') {
          const merged = isVercelHost
            ? { ...getMonitoringFeeds(), ...data.monitoringFeeds }
            : data.monitoringFeeds;
          localStorage.setItem(MONITORING_FEEDS_KEY, JSON.stringify(merged));
          hasChanges = true;
        }
        if (data.proctorWarnings && typeof data.proctorWarnings === 'object') {
          localStorage.setItem(PROCTOR_WARNINGS_KEY, JSON.stringify(data.proctorWarnings));
          hasChanges = true;
        }
        if (hasChanges) {
          notifyDataChanged('all');
        }

        // Auto-seed server if server state is empty
        if (!data.settings) {
          fetch('/api/sync/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getInstitutionSettings()),
          }).catch(() => {});
        }
        if (!data.accounts || data.accounts.length === 0) {
          fetch('/api/sync/accounts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getUserAccounts()),
          }).catch(() => {});
        }
        if (!data.scheduleSessions || data.scheduleSessions.length === 0) {
          fetch('/api/sync/schedule-sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getExamScheduleSessions()),
          }).catch(() => {});
        }
        if (!data.exams || data.exams.length === 0) {
          fetch('/api/sync/exams', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getExams()),
          }).catch(() => {});
        }
        if (!data.questions || data.questions.length === 0) {
          fetch('/api/sync/questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getQuestions()),
          }).catch(() => {});
        }
      })
      .catch((e) => {
        console.warn('Initial server sync fetch error:', e);
      });

    // Published hosting must not accept the ephemeral server memory stream.
    // That stream reloads the factory file and was resetting every admin menu.
    if (!useServerMemorySync) {
      return;
    }

    // 2. Open Persistent SSE Connection
    const es = new EventSource('/api/sync/stream');
    sseConnection = es;

    es.addEventListener('sync', (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data);
        const { type, payload: data } = payload;

        switch (type) {
          case 'settings':
            if (data && (!isVercelHost || shouldApplyRemoteUpdate('settings', 0, SETTINGS_KEY))) {
              localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
              notifyDataChanged('settings');
            }
            break;
          case 'accounts':
            if (Array.isArray(data)) {
              localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(data));
              notifyDataChanged('accounts');
              window.dispatchEvent(new CustomEvent('cbt:datachanged', { detail: { type: 'accounts' } }));
            }
            break;
          case 'schedule_sessions':
            if (Array.isArray(data)) {
              localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(data));
              notifyDataChanged('sessions');
            }
            break;
          case 'exams':
            if (Array.isArray(data)) {
              localStorage.setItem(EXAMS_KEY, JSON.stringify(data));
              notifyDataChanged('exams');
            }
            break;
          case 'participants':
            if (Array.isArray(data)) {
              // Self-hosted server owns the participant list; never resurrect old students.
              const merged = isVercelHost ? mergeParticipantsNonDestructive(data, true) : data;
              saveParticipantsLocalOnly(dedupeParticipants(merged));
              notifyDataChanged('participants');
            }
            break;
          case 'data_cleared':
            localStorage.setItem(PARTICIPANTS_KEY, '[]');
            localStorage.setItem(RESULTS_KEY, '[]');
            localStorage.setItem(SESSIONS_KEY, '{}');
            localStorage.setItem(MONITORING_LOGS_KEY, '[]');
            localStorage.setItem(MONITORING_FEEDS_KEY, '{}');
            notifyDataChanged('all');
            break;
          case 'participant_reset':
            if (data?.participant_id) {
              const parts = getParticipants();
              const updated = parts.map((p) =>
                p.id === data.participant_id ? { ...p, status: 'BELUM_UJIAN' as const } : p
              );
              saveParticipantsLocalOnly(updated);
              clearActiveSession(data.participant_id);
              clearProctorWarning(data.participant_id);
              window.dispatchEvent(
                new CustomEvent('cbt:participant_reset', { detail: data })
              );
              notifyDataChanged('participants');
            }
            break;
          case 'participant_locked':
            if (data?.participant_id) {
              const parts = getParticipants();
              const updated = parts.map((p) =>
                p.id === data.participant_id ? { ...p, status: 'TERKUNCI_CURANG' as const } : p
              );
              saveParticipantsLocalOnly(updated);
              window.dispatchEvent(
                new CustomEvent('cbt:participant_locked', { detail: data })
              );
              notifyDataChanged('participants');
            }
            break;
          case 'questions':
            if (Array.isArray(data)) {
              localStorage.setItem(QUESTIONS_KEY, JSON.stringify(data));
              localStorage.setItem(QUESTION_BACKUP_KEY, JSON.stringify(data));
              localStorage.setItem('cbt_questions_saved_at', String(Date.now()));
              notifyDataChanged('questions');
            }
            break;
          case 'results':
            if (Array.isArray(data)) {
              const filteredIncoming = filterDeletedResults(data);
              if (isVercelHost) {
                // Vercel: merge but respect tombstones
                const localRes = getExamResults();
                const byId = new Map<string, ExamResult>();
                localRes.forEach((r) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
                filteredIncoming.forEach((r: ExamResult) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
                localStorage.setItem(RESULTS_KEY, JSON.stringify(Array.from(byId.values())));
              } else {
                // Self-hosted: server is authoritative; replace entirely, filter tombstones
                localStorage.setItem(RESULTS_KEY, JSON.stringify(filterDeletedResults(data)));
              }
              notifyDataChanged('results');
            }
            break;
          case 'proctor_warning':
            if (data?.participant_id && data?.message) {
              const raw = localStorage.getItem(PROCTOR_WARNINGS_KEY);
              const warnings = raw ? JSON.parse(raw) : {};
              warnings[data.participant_id] = {
                message: data.message,
                timestamp: data.timestamp || Date.now(),
              };
              localStorage.setItem(PROCTOR_WARNINGS_KEY, JSON.stringify(warnings));
              window.dispatchEvent(
                new CustomEvent('cbt:proctor_warning', { detail: data })
              );
              notifyDataChanged('proctor_warning');
            }
            break;
          case 'proctor_warning_cleared':
            if (data?.participant_id) {
              clearProctorWarning(data.participant_id);
            }
            break;
          case 'monitoring_feed':
            if (data && data.participant_id) {
              broadcastStudentFeed(data);
              notifyDataChanged('monitoring_feed');
            }
            break;
          case 'monitoring_logs':
            if (data) {
              const logs = getMonitoringViolationLogs();
              localStorage.setItem(
                MONITORING_LOGS_KEY,
                JSON.stringify([data, ...logs].slice(0, 150))
              );
              notifyDataChanged('monitoring_logs');
            }
            break;
          case 'monitoring_logs_cleared':
            localStorage.removeItem(MONITORING_LOGS_KEY);
            notifyDataChanged('monitoring_logs');
            break;
          default:
            notifyDataChanged('all');
            break;
        }
      } catch (err) {
        console.warn('SSE event processing error:', err);
      }
    });

    // Backup path: if the realtime channel drops, pull a full snapshot so
    // clients never stay out of date during an exam.
    es.onerror = () => {
      es.close();
      sseConnection = null;
      void syncSnapshotFromServer(isVercelHost);
      if (!sseReconnectTimer) {
        sseReconnectTimer = setTimeout(() => {
          sseReconnectTimer = null;
          initOnlineRealtimeSync();
        }, 3000);
      }
    };
  } catch (err) {
    console.warn('Failed to initialize SSE connection:', err);
  }
}

// Auto-initialize real-time sync on load in browser environments (only when not in Offline Mandiri Mode)
if (typeof window !== 'undefined') {
  initOnlineRealtimeSync();
  initFirestoreDatabase();
  window.addEventListener('cbt:offline_mode_changed', () => {
    if (isOfflineModeEnabled()) {
      if (sseConnection) {
        sseConnection.close();
        sseConnection = null;
      }
      if (sseReconnectTimer) {
        clearTimeout(sseReconnectTimer);
        sseReconnectTimer = null;
      }
    } else {
      initOnlineRealtimeSync();
    }
  });
}

export function notifyDataChanged(type: string = 'all'): void {
  if (typeof window !== 'undefined') {
    // 1. Dispatch custom event in current window/tab
    window.dispatchEvent(new CustomEvent('cbt:datachanged', { detail: { type, timestamp: Date.now() } }));

    // 2. Broadcast to all other open tabs/windows instantly
    if (globalBroadcastChannel) {
      try {
        globalBroadcastChannel.postMessage({ type, timestamp: Date.now() });
      } catch (_) {}
    }

    // 3. Fallback for older browsers: trigger storage event by writing a timestamp ping (skip for video feeds to eliminate UI stutter)
    if (type !== 'monitoring_feed' && type !== 'monitoring_logs') {
      try {
        localStorage.setItem('cbt_sync_ping', `${type}_${Date.now()}`);
      } catch (_) {}
    }
  }
}

export function subscribeToRealtimeSync(callback: (type: string) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleCustomEvent = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    callback(detail?.type || 'all');
  };

  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key === 'cbt_sync_ping' || e.key?.startsWith('cbt_smp_tka_')) {
      callback('storage');
    }
  };

  const handleBroadcastMessage = (e: MessageEvent) => {
    callback(e.data?.type || 'all');
  };

  window.addEventListener('cbt:datachanged', handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);

  if (globalBroadcastChannel) {
    globalBroadcastChannel.addEventListener('message', handleBroadcastMessage);
  }

  return () => {
    window.removeEventListener('cbt:datachanged', handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
    if (globalBroadcastChannel) {
      globalBroadcastChannel.removeEventListener('message', handleBroadcastMessage);
    }
  };
}

// =========================================================================
// SUPABASE CLOUD PERSISTENCE (PROJECT: CBTPROJEK / tgkbtvnhqnvejiqxpwea)
// Completely independent standalone database persistence.
// Connects directly to https://tgkbtvnhqnvejiqxpwea.supabase.co/rest/v1/
// =========================================================================

function cleanFirestoreData<T>(obj: T): T {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return obj;
  }
}

export async function persistSettingsToFirestore(settings: InstitutionSettings): Promise<void> {
  await syncSettingsToCloud(settings);
  await upsertSupabaseDocument('settings', cleanFirestoreData(settings)).catch(() => {});
}

export async function persistAccountsToFirestore(accounts: UserAccount[]): Promise<void> {
  await syncAccountsToCloud(accounts);
  await upsertSupabaseDocument('accounts', cleanFirestoreData(accounts)).catch(() => {});
}

export async function persistExamsToFirestore(exams: Exam[]): Promise<void> {
  await syncExamsToCloud(exams);
  await upsertSupabaseDocument('exams', cleanFirestoreData(exams)).catch(() => {});
}

export async function persistParticipantsToFirestore(participants: Participant[]): Promise<void> {
  await syncParticipantsToCloud(participants);
  await upsertSupabaseDocument('participants', cleanFirestoreData(participants)).catch(() => {});
}

export async function persistQuestionsToFirestore(questions: Question[]): Promise<void> {
  await syncQuestionsToCloud(questions);
  await upsertSupabaseDocument('questions', cleanFirestoreData(questions)).catch(() => {});
}

export async function persistScheduleSessionsToFirestore(sessions: ExamScheduleSession[]): Promise<void> {
  await syncScheduleSessionsToCloud(sessions);
  await upsertSupabaseDocument('schedule_sessions', cleanFirestoreData(sessions)).catch(() => {});
}

export async function persistResultToFirestore(result: ExamResult): Promise<void> {
  await syncResultToCloud(result);
  await upsertSupabaseDocument('results', cleanFirestoreData(getExamResults())).catch(() => {});
}

export async function persistResultsToFirestore(results: ExamResult[]): Promise<void> {
  await syncResultsToCloud(results);
}

export async function persistSessionToFirestore(session: ExamSession): Promise<void> {
  await syncSessionToCloud(session);
}

export async function persistViolationToFirestore(violation: any): Promise<void> {
  await syncViolationToCloud(violation);
}

export async function pushAllDataToSupabase(): Promise<{
  success: boolean;
  syncedKeys: string[];
  failedKeys: string[];
}> {
  const entries: Array<[string, unknown]> = [
    ['settings', cleanFirestoreData(getInstitutionSettings())],
    ['exams', cleanFirestoreData(getExams())],
    ['participants', cleanFirestoreData(getParticipants())],
    ['questions', cleanFirestoreData(getQuestions())],
    ['results', cleanFirestoreData(getExamResults())],
    ['schedule_sessions', cleanFirestoreData(getExamScheduleSessions())],
    ['accounts', cleanFirestoreData(getUserAccounts())],
    ['room_proctors', cleanFirestoreData(getRoomProctors())],
  ];

  const syncedKeys: string[] = [];
  const failedKeys: string[] = [];

  for (const [key, value] of entries) {
    const ok = await upsertSupabaseDocument(key, value);
    if (ok) {
      syncedKeys.push(key);
    } else {
      failedKeys.push(key);
    }
  }

  return {
    success: failedKeys.length === 0 && syncedKeys.length > 0,
    syncedKeys,
    failedKeys,
  };
}

export async function pullAllDataFromSupabase(): Promise<{
  success: boolean;
  updatedKeys: string[];
}> {
  const remoteMap = await fetchAllSupabaseDocuments();
  if (!remoteMap) {
    return { success: false, updatedKeys: [] };
  }

  const updatedKeys: string[] = [];

  if (remoteMap.settings && typeof remoteMap.settings === 'object') {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(remoteMap.settings));
    updatedKeys.push('settings');
  }
  if (Array.isArray(remoteMap.exams) && remoteMap.exams.length > 0) {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(remoteMap.exams));
    updatedKeys.push('exams');
  }
  if (Array.isArray(remoteMap.participants) && remoteMap.participants.length > 0) {
    const merged = mergeParticipantsNonDestructive(remoteMap.participants, true);
    saveParticipantsLocalOnly(merged);
    updatedKeys.push('participants');
  }
  if (Array.isArray(remoteMap.questions) && remoteMap.questions.length > 0) {
    updatedKeys.push('questions-ignored');
  }
  if (Array.isArray(remoteMap.results) && remoteMap.results.length > 0) {
    const localRes = getExamResults();
    const byId = new Map<string, ExamResult>();
    localRes.forEach((r) => byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r));
    remoteMap.results.forEach((r: ExamResult) =>
      byId.set(r.id || `${r.participant_id}_${r.exam_id}`, r)
    );
    localStorage.setItem(RESULTS_KEY, JSON.stringify(Array.from(byId.values())));
    updatedKeys.push('results');
  }
  if (Array.isArray(remoteMap.schedule_sessions) && remoteMap.schedule_sessions.length > 0) {
    localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(remoteMap.schedule_sessions));
    updatedKeys.push('schedule_sessions');
  }
  if (Array.isArray(remoteMap.accounts) && remoteMap.accounts.length > 0) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(remoteMap.accounts));
    updatedKeys.push('accounts');
  }
  if (Array.isArray(remoteMap.room_proctors) && remoteMap.room_proctors.length > 0) {
    localStorage.setItem(ROOM_PROCTORS_KEY, JSON.stringify(remoteMap.room_proctors));
    updatedKeys.push('room_proctors');
  }

  if (updatedKeys.length > 0) {
    notifyDataChanged('all');
  }

  return {
    success: true,
    updatedKeys,
  };
}

export async function initFirestoreDatabase(): Promise<void> {
  if (typeof window === 'undefined' || isOfflineModeEnabled()) return;
  try {
  startFirestoreRealtimeSync();
  void pullSharedStateForAllDevices();
  } catch (e) {
    console.warn('[Firestore] Init notice:', e);
  }
}

export const TOKEN_ROTATION_INTERVAL_MS = 5 * 60 * 1000; // 5 menit (300.000 ms)

export function generateRandomExamToken(previousToken?: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let nextToken = '';
  do {
    nextToken = '';
    for (let i = 0; i < 6; i++) {
      nextToken += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } while (nextToken === previousToken);
  return nextToken;
}

export function getRemainingTokenSeconds(settings?: InstitutionSettings): number {
  const s = settings || getInstitutionSettings();
  const updatedMs = s.token_updated_at ? new Date(s.token_updated_at).getTime() : 0;
  if (!updatedMs || isNaN(updatedMs)) return 0;
  const elapsedMs = Date.now() - updatedMs;
  const remainingMs = Math.max(0, TOKEN_ROTATION_INTERVAL_MS - elapsedMs);
  return Math.ceil(remainingMs / 1000);
}

export function rotateExamTokenNow(): InstitutionSettings {
  const current = getInstitutionSettings();
  const newToken = generateRandomExamToken(current.active_exam_token);
  const nowIso = new Date().toISOString();

  const updated: InstitutionSettings = {
    ...current,
    active_exam_token: newToken,
    token_updated_at: nowIso,
  };
  saveInstitutionSettings(updated);

  // Also sync any running exam schedule session token
  try {
    const schedules = getExamScheduleSessions();
    let changed = false;
    const updatedSchedules = schedules.map((sess) => {
      if (sess.status === 'BERJALAN') {
        changed = true;
        return { ...sess, session_token: newToken };
      }
      return sess;
    });
    if (changed) {
      saveExamScheduleSessions(updatedSchedules);
    }
  } catch {}

  return updated;
}

export function rotateExamTokenIfExpired(): InstitutionSettings | null {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (!host.includes('localhost') && !host.includes('127.0.0.1')) {
      return null;
    }
  }
  const current = getInstitutionSettings();
  const updatedMs = current.token_updated_at ? new Date(current.token_updated_at).getTime() : 0;
  if (!updatedMs || isNaN(updatedMs) || Date.now() - updatedMs >= TOKEN_ROTATION_INTERVAL_MS) {
    return rotateExamTokenNow();
  }
  return null;
}

export async function saveInstitutionSettings(settings: InstitutionSettings): Promise<void> {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  markAdminRevision('settings');
  const reportMeta = getExamReportMetadata();
  saveExamReportMetadata({
    ...reportMeta,
    schoolName: settings.school_name || reportMeta.schoolName,
    academicYear: settings.academic_year || reportMeta.academicYear,
    examEventName: settings.exam_event_name || reportMeta.examEventName,
    locationCity: settings.school_city || reportMeta.locationCity,
    chiefProctorName: settings.proctor_name || settings.headmaster_name || reportMeta.chiefProctorName,
    chiefProctorNip: settings.proctor_nip || settings.headmaster_nip || reportMeta.chiefProctorNip,
  });
  notifyDataChanged('settings');

  // Push to Cloud Firestore persistent database
  await persistSettingsToFirestore(settings);

  // Push to backend sync relay for multi-device proctoring (only when not in Offline Mandiri Mode)
  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    }).catch(() => {});
  }
}

export function getDeletedExamIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(DELETED_EXAMS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function markExamDeleted(examId: string): void {
  if (typeof window === 'undefined' || !examId) return;
  try {
    const deleted = getDeletedExamIds();
    deleted.add(examId);
    localStorage.setItem(DELETED_EXAMS_KEY, JSON.stringify(Array.from(deleted)));
  } catch {}
}

export function clearDeletedExamIds(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DELETED_EXAMS_KEY);
  } catch {}
}

export function getExams(): Exam[] {
  if (typeof window === 'undefined') return INITIAL_EXAMS;
  const saved = localStorage.getItem(EXAMS_KEY);
  if (!saved) {
    return INITIAL_EXAMS;
  }
  try {
    return JSON.parse(saved) as Exam[];
  } catch {
    return INITIAL_EXAMS;
  }
}

export function saveExams(exams: Exam[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
  markAdminRevision('exams');
  notifyDataChanged('exams');

  // Push to Cloud Firestore persistent database
  persistExamsToFirestore(exams);

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exams),
    }).catch(() => {});
  }
}

export function getDeletedParticipantIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(DELETED_PARTICIPANTS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function markParticipantDeleted(participantId: string): void {
  if (typeof window === 'undefined' || !participantId) return;
  try {
    const deleted = getDeletedParticipantIds();
    deleted.add(participantId);
    localStorage.setItem(DELETED_PARTICIPANTS_KEY, JSON.stringify(Array.from(deleted)));
  } catch {}
}

export function clearDeletedParticipantIds(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DELETED_PARTICIPANTS_KEY);
  } catch {}
}

function getParticipantPhotosVault(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PARTICIPANT_PHOTOS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveParticipantPhotosVault(photos: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PARTICIPANT_PHOTOS_KEY, JSON.stringify(photos));
  } catch {
    // Ignore quota errors on photo vault
  }
}

function getRawLocalParticipants(): Participant[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PARTICIPANTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Non-destructively merges participant records from all local keys, backup vault,
 * exam results, active sessions, monitoring feeds, INITIAL_PARTICIPANTS, and incoming remote arrays.
 */
function normalizeNameKey(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Removes duplicate student records caused by sync races or repeated entry.
 * A student is identified by name + class, and by exam number.
 * The richest record wins; homonyms in different classes stay separate.
 */
export function dedupeParticipants(list: Participant[]): Participant[] {
  const score = (p: Participant) =>
    (p.exam_number ? 2 : 0) +
    (p.nisn && p.nisn !== '0090000000' && p.nisn !== '0000000000' ? 1 : 0) +
    (p.photo_url ? 1 : 0) +
    (p.session_id ? 1 : 0) +
    (p.status && p.status !== 'BELUM_UJIAN' ? 1 : 0);

  const mergeInto = (existing: Participant, incoming: Participant): Participant =>
    score(incoming) > score(existing) ? { ...existing, ...incoming } : { ...incoming, ...existing };

  // 1) Collapse identical ids.
  const byId = new Map<string, Participant>();
  for (const raw of list) {
    if (!raw || !raw.full_name) continue;
    const id = String(raw.id || '').trim();
    if (!id) continue;
    const existing = byId.get(id);
    byId.set(id, existing ? mergeInto(existing, raw) : { ...raw, id });
  }

  // 2) Collapse duplicate students: same name + class, or same exam number.
  const byStudent = new Map<string, Participant>();
  for (const p of byId.values()) {
    const nameKey = `${normalizeNameKey(p.full_name)}|${String(p.class_name || '').trim().toLowerCase()}`;
    const examKey = String(p.exam_number || '').trim().toLowerCase();
    const existing = byStudent.get(nameKey) || (examKey ? byStudent.get(`exam:${examKey}`) : undefined);
    if (!existing) {
      byStudent.set(nameKey, p);
      if (examKey) byStudent.set(`exam:${examKey}`, p);
      continue;
    }
    const winner = mergeInto(existing, p);
    byStudent.set(nameKey, winner);
    if (examKey) byStudent.set(`exam:${examKey}`, winner);
  }

  // Collect unique records (ignore the auxiliary exam: keys).
  const unique = new Map<string, Participant>();
  for (const [key, p] of byStudent.entries()) {
    if (key.startsWith('exam:')) continue;
    const existing = unique.get(p.id);
    unique.set(p.id, existing ? mergeInto(existing, p) : p);
  }
  return Array.from(unique.values());
}

/** True when another participant already uses this exam number (excluding one id). */
export function isExamNumberTaken(
  list: Participant[],
  examNumber: string,
  ignoreId?: string
): boolean {
  const target = String(examNumber || '').trim().toLowerCase();
  if (!target) return false;
  return list.some(
    (p) => p.id !== ignoreId && String(p.exam_number || '').trim().toLowerCase() === target
  );
}

/** True when another participant already has the same name in the same class. */
export function isStudentNameTaken(
  list: Participant[],
  fullName: string,
  className: string,
  ignoreId?: string
): boolean {
  const nameKey = normalizeNameKey(fullName);
  const classKey = String(className || '').trim().toLowerCase();
  if (!nameKey) return false;
  return list.some(
    (p) =>
      p.id !== ignoreId &&
      normalizeNameKey(p.full_name) === nameKey &&
      String(p.class_name || '').trim().toLowerCase() === classKey
  );
}

export function mergeParticipantsNonDestructive(
  incomingList: Participant[] = [],
  respectDeleted: boolean = true
): Participant[] {
  if (typeof window === 'undefined') return INITIAL_PARTICIPANTS;

  const deletedIds = respectDeleted ? getDeletedParticipantIds() : new Set<string>();
  const photoVault = getParticipantPhotosVault();
  let vaultModified = false;

  const byId = new Map<string, Participant>();
  const examNumAndNameToId = new Map<string, string>();

  const upsertParticipant = (rawP: Partial<Participant> | null | undefined, isFallbackSource = false) => {
    if (!rawP || typeof rawP !== 'object') return;
    const id = String(rawP.id || '').trim();
    const examNum = String(rawP.exam_number || '').trim();
    const fullName = String(rawP.full_name || '').trim();
    if (!id || !fullName || !examNum) return;
    if (deletedIds.has(id)) return;

    // Normalize typo from historical result ("Ahmad Fauzab Pratama" -> "Ahmad Fauzan Pratama")
    const normalizedName =
      fullName === 'Ahmad Fauzab Pratama' ? 'Ahmad Fauzan Pratama' : fullName;
    const dedupKey = `${examNum.toLowerCase()}__${normalizedName.toLowerCase()}`;

    // If this exact exam_number + full_name already exists under a canonical ID (like part-001), merge into it
    const existingCanonicalId = examNumAndNameToId.get(dedupKey);
    const targetId = existingCanonicalId || id;
    if (deletedIds.has(targetId)) return;

    if (rawP.photo_url && typeof rawP.photo_url === 'string' && rawP.photo_url.trim()) {
      photoVault[targetId] = rawP.photo_url;
      vaultModified = true;
    }

    const existing = byId.get(targetId);
    if (!existing) {
      const created: Participant = {
        id: targetId,
        exam_number: examNum,
        full_name: normalizedName,
        class_name: String(rawP.class_name || '9').trim(),
        nisn: String(rawP.nisn || '0090000000').trim(),
        is_active: rawP.is_active !== undefined ? Boolean(rawP.is_active) : true,
        status:
          rawP.status === 'SELESAI' ||
          rawP.status === 'SEDANG_UJIAN' ||
          rawP.status === 'TERKUNCI_CURANG'
            ? rawP.status
            : 'BELUM_UJIAN',
      };
      if (rawP.session_id) created.session_id = rawP.session_id;
      if (rawP.session_name) created.session_name = rawP.session_name;
      const resolvedPhoto = rawP.photo_url || photoVault[targetId];
      if (resolvedPhoto) created.photo_url = resolvedPhoto;

      byId.set(targetId, created);
      examNumAndNameToId.set(dedupKey, targetId);
    } else if (!isFallbackSource) {
      // Merge richer/newer fields
      const merged: Participant = {
        ...existing,
        exam_number: examNum || existing.exam_number,
        full_name: normalizedName || existing.full_name,
        class_name:
          rawP.class_name && rawP.class_name !== '9'
            ? rawP.class_name
            : existing.class_name || rawP.class_name || '9',
        nisn:
          rawP.nisn && rawP.nisn !== '0000000000' && rawP.nisn !== '0090000000'
            ? rawP.nisn
            : existing.nisn || rawP.nisn || '0090000000',
        is_active: rawP.is_active !== undefined ? Boolean(rawP.is_active) : existing.is_active,
        status: rawP.status || existing.status,
      };
      if (rawP.session_id || existing.session_id) {
        merged.session_id = rawP.session_id || existing.session_id;
      }
      if (rawP.session_name || existing.session_name) {
        merged.session_name = rawP.session_name || existing.session_name;
      }
      const resolvedPhoto = rawP.photo_url || existing.photo_url || photoVault[targetId];
      if (resolvedPhoto) {
        merged.photo_url = resolvedPhoto;
      }
      byId.set(targetId, merged);
    }
  };

  // Saved admin tables are authoritative. Default demo participants are only used before the first save.
  if (!localStorage.getItem(PARTICIPANTS_KEY)) {
    INITIAL_PARTICIPANTS.forEach((p) => upsertParticipant(p, true));
  }

  // 2. Scan all legacy and backup localStorage keys
  for (const key of LEGACY_PARTICIPANTS_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          list.forEach((p) => upsertParticipant(p, false));
        }
      }
    } catch {}
  }

  // 3. Merge incoming list (from server or Firestore)
  if (Array.isArray(incomingList)) {
    incomingList.forEach((p) => upsertParticipant(p, false));
  }

  // 4. Recover any participant found in ExamResults (who took an exam previously)
  try {
    const rawRes = localStorage.getItem(RESULTS_KEY);
    if (rawRes) {
      const resultsList: ExamResult[] = JSON.parse(rawRes);
      if (Array.isArray(resultsList)) {
        resultsList.forEach((r) => {
          if (r && r.participant_id && r.participant_name && r.exam_number) {
            upsertParticipant(
              {
                id: r.participant_id,
                exam_number: r.exam_number,
                full_name: r.participant_name,
                class_name: r.class_name || '9',
                nisn: '0090000000',
                is_active: true,
                status: 'SELESAI',
              },
              true
            );
          }
        });
      }
    }
  } catch {}

  // 5. Recover any participant found in Monitoring Feeds or Violation Logs
  try {
    const rawFeeds = localStorage.getItem(MONITORING_FEEDS_KEY);
    if (rawFeeds) {
      const feedsObj = JSON.parse(rawFeeds);
      if (feedsObj && typeof feedsObj === 'object') {
        Object.values(feedsObj).forEach((f: any) => {
          if (f && f.participant_id && f.participant_name && f.participant_number) {
            upsertParticipant(
              {
                id: f.participant_id,
                exam_number: f.participant_number,
                full_name: f.participant_name,
                class_name: '9',
                nisn: '0090000000',
                is_active: true,
                status: 'BELUM_UJIAN',
              },
              true
            );
          }
        });
      }
    }
  } catch {}

  if (vaultModified) {
    saveParticipantPhotosVault(photoVault);
  }

  const finalResult = Array.from(byId.values()).sort((a, b) =>
    a.exam_number.localeCompare(b.exam_number, undefined, { numeric: true })
  );

  return finalResult.length > 0 ? finalResult : INITIAL_PARTICIPANTS;
}

function saveParticipantsLocalOnly(participants: Participant[]): void {
  if (typeof window === 'undefined') return;
  const cleaned = cleanFirestoreData(participants);

  // Extract photos into photo vault so participant records never lose photos
  const photoVault = getParticipantPhotosVault();
  let vaultChanged = false;
  cleaned.forEach((p) => {
    if (p.id && p.photo_url) {
      photoVault[p.id] = p.photo_url;
      vaultChanged = true;
    }
  });
  if (vaultChanged) {
    saveParticipantPhotosVault(photoVault);
  }

  try {
    const json = JSON.stringify(cleaned);
    localStorage.setItem(PARTICIPANTS_KEY, json);
    localStorage.setItem(PARTICIPANTS_BACKUP_KEY, json);
  } catch {
    // QuotaExceededError fallback: strip heavy base64 photos from main list while keeping them in memory/Firestore
    try {
      const light = cleaned.map((p) => {
        if (p.photo_url && p.photo_url.startsWith('data:') && p.photo_url.length > 2000) {
          const { photo_url: _omit, ...rest } = p;
          return rest;
        }
        return p;
      });
      const lightJson = JSON.stringify(light);
      localStorage.setItem(PARTICIPANTS_KEY, lightJson);
      localStorage.setItem(PARTICIPANTS_BACKUP_KEY, lightJson);
    } catch (err2) {
      console.warn('LocalStorage quota notice for participants:', err2);
    }
  }
}

function withNumericClass(participants: Participant[]): Participant[] {
  return participants.map((participant) => ({
    ...participant,
    class_name: getGradeNumberFromClassString(participant.class_name) || participant.class_name,
  }));
}

export function getParticipants(): Participant[] {
  if (typeof window === 'undefined') return withNumericClass(INITIAL_PARTICIPANTS);
  if (localStorage.getItem(PARTICIPANTS_KEY)) {
    return withNumericClass(dedupeParticipants(getRawLocalParticipants()));
  }
  return withNumericClass(dedupeParticipants(mergeParticipantsNonDestructive([], true)));
}

export function saveParticipants(participants: Participant[]): void {
  if (typeof window === 'undefined') return;
  const cleaned = cleanFirestoreData(dedupeParticipants(participants));
  saveParticipantsLocalOnly(cleaned);
  markAdminRevision('participants');
  notifyDataChanged('participants');

  // Push to Cloud Firestore persistent database
  persistParticipantsToFirestore(cleaned);

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/participants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleaned),
    }).catch(() => {});
  }
}

/**
 * Deep recovery action triggered from Admin Dashboard ("Pulihkan Data Siswa"):
 * Clears deleted tombstones, fetches from server & Firestore collections, and merges all historical student records.
 */
export async function recoverAllMissingParticipants(): Promise<Participant[]> {
  if (typeof window === 'undefined') return INITIAL_PARTICIPANTS;

  // 1. Clear deleted tombstones so any accidentally deleted students come back
  clearDeletedParticipantIds();

  const collectedRemote: Participant[] = [];

  if (!isOfflineModeEnabled()) {
    // 2. Pull from backend /api/sync/all
    try {
      const res = await fetch('/api/sync/all');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.participants)) {
          collectedRemote.push(...data.participants);
        }
        if (Array.isArray(data?.results)) {
          data.results.forEach((r: ExamResult) => {
            if (r && r.participant_id && r.participant_name && r.exam_number) {
              collectedRemote.push({
                id: r.participant_id,
                exam_number: r.exam_number,
                full_name: r.participant_name,
                class_name: r.class_name || '9',
                nisn: '0090000000',
                is_active: true,
                status: 'SELESAI',
              });
            }
          });
        }
      }
    } catch {}
  }

  const recovered = mergeParticipantsNonDestructive(collectedRemote, false);
  saveParticipants(recovered);
  return recovered;
}

export function getQuestions(): Question[] {
  if (typeof window === 'undefined') return [];
  return readQuestionArray(QUESTIONS_KEY);
}

export function questionFingerprint(question: Pick<Question, 'exam_id' | 'question_text'>): string {
  const text = String(question.question_text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return `${question.exam_id || ''}::${text}`;
}

function readQuestionArray(key: string): Question[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getQuestionTombstones(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(QUESTION_TOMBSTONES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function tombstoneQuestionIds(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const next = Array.from(new Set([...getQuestionTombstones(), ...ids.filter(Boolean)]));
  localStorage.setItem(QUESTION_TOMBSTONES_KEY, JSON.stringify(next));
}

export function clearQuestionTombstones(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const selected = new Set(ids);
  localStorage.setItem(
    QUESTION_TOMBSTONES_KEY,
    JSON.stringify(getQuestionTombstones().filter((id) => !selected.has(id)))
  );
}

function resultKeyOf(result: Pick<ExamResult, 'id' | 'participant_id' | 'exam_id'>): string {
  return result.id || `${result.participant_id}_${result.exam_id}`;
}

export function getResultTombstones(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(RESULTS_TOMBSTONES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function tombstoneResultIds(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const next = Array.from(new Set([...getResultTombstones(), ...ids.filter(Boolean)]));
  localStorage.setItem(RESULTS_TOMBSTONES_KEY, JSON.stringify(next));
}

export function clearResultTombstonesForIds(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const incoming = new Set(ids);
  localStorage.setItem(
    RESULTS_TOMBSTONES_KEY,
    JSON.stringify(getResultTombstones().filter((id) => !incoming.has(id)))
  );
}

export function clearResultTombstones(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(RESULTS_TOMBSTONES_KEY);
}

export function filterDeletedResults(results: ExamResult[]): ExamResult[] {
  const dead = new Set(getResultTombstones());
  return results.filter((result) => !dead.has(resultKeyOf(result)));
}

export function mergeQuestionBanks(...groups: Question[][]): Question[] {  const deleted = new Set(getQuestionTombstones());
  const byId = new Map<string, Question>();
  groups.flat().forEach((question, index) => {
    if (!question) return;
    const id = question.id || `q_saved_${index}_${question.exam_id || 'bank'}`;
    if (deleted.has(id)) return;
    byId.set(id, { ...byId.get(id), ...question, id });
  });
  return Array.from(byId.values());
}

export function dedupeQuestions(questions: Question[]): Question[] {
  const seen = new Set<string>();
  const unique: Question[] = [];
  for (const question of questions) {
    const fingerprint = questionFingerprint(question);
    if (!fingerprint.endsWith('::') && seen.has(fingerprint)) continue;
    if (question.id && unique.some((item) => item.id === question.id)) continue;
    seen.add(fingerprint);
    unique.push(question);
  }
  return unique;
}

export interface DeletedQuestionArchiveItem {
  archive_id: string;
  deleted_at: string;
  question: Question;
}

export function getDeletedQuestions(): DeletedQuestionArchiveItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(DELETED_QUESTIONS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDeletedQuestions(items: DeletedQuestionArchiveItem[]): void {
  localStorage.setItem(DELETED_QUESTIONS_KEY, JSON.stringify(items));
  markAdminRevision('deleted_questions');
  notifyDataChanged('deleted_questions');
  syncDeletedQuestionsToCloud(items).catch(() => {});
}

export function archiveDeletedQuestions(items: Question[]): void {
  if (typeof window === 'undefined' || items.length === 0) return;
  tombstoneQuestionIds(items.map((question) => question.id));
  localStorage.removeItem(DELETED_QUESTIONS_KEY);
  return;
  const archived = items.map((question) => ({
    archive_id: `del_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    deleted_at: new Date().toISOString(),
    question,
  }));
  saveDeletedQuestions([...archived, ...getDeletedQuestions()]);
}

export function removeDeletedQuestions(archiveIds: string[]): Question[] {
  const selected = new Set(archiveIds);
  const current = getDeletedQuestions();
  const removed = current.filter((item) => selected.has(item.archive_id)).map((item) => item.question);
  clearQuestionTombstones(removed.map((question) => question.id));
  saveDeletedQuestions(current.filter((item) => !selected.has(item.archive_id)));
  return removed;
}

export async function hydratePermanentQuestionBank(): Promise<void> {
  if (typeof window === 'undefined') return;
  const stored = await loadQuestionBankPermanent().catch(() => ({ questions: [], savedAt: 0 }));
  if (stored.questions.length === 0) return;
  const localSavedAt = Number(localStorage.getItem('cbt_questions_saved_at') || 0);
  if (stored.savedAt && localSavedAt > stored.savedAt) return;
  try {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(stored.questions));
    localStorage.setItem(QUESTION_BACKUP_KEY, JSON.stringify(stored.questions));
    localStorage.setItem('cbt_questions_saved_at', String(stored.savedAt || Date.now()));
    notifyDataChanged('questions');
  } catch {
    notifyDataChanged('questions');
  }
}

export function saveQuestions(questions: Question[]): void {
  if (typeof window === 'undefined') return;
  const uniqueQuestions = mergeQuestionBanks(questions);
  const savedAt = String(Date.now());
  try {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(uniqueQuestions));
    localStorage.setItem(QUESTION_BACKUP_KEY, JSON.stringify(uniqueQuestions));
    localStorage.setItem('cbt_questions_saved_at', savedAt);
  } catch (error) {
    console.warn('[QuestionBank] local save skipped, IndexedDB remains the permanent copy:', error);
  }
  saveQuestionBankPermanent(uniqueQuestions, Number(savedAt)).catch(() => {});
  markAdminRevision('questions');
  notifyDataChanged('questions');

  // Push to Cloud Firestore persistent database
  persistQuestionsToFirestore(uniqueQuestions);

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(uniqueQuestions),
    }).catch(() => {});
  }
}

// Explicit sync to guarantee all 10 SMP subjects and default questions are loaded
export function syncAllSmpGeneralSubjects(): { exams: Exam[]; questions: Question[] } {
  clearDeletedExamIds();
  const currentExams = getExams();
  const currentQuestions = getQuestions();
  const canonicalClassMap = new Map<string, string[]>(
    INITIAL_QUESTIONS.filter((q) => q.target_classes && q.target_classes.length > 0).map((q) => [
      q.id,
      q.target_classes!,
    ])
  );

  for (const defEx of ALL_SMP_GENERAL_EXAMS) {
    if (!currentExams.some((e) => e.id === defEx.id)) {
      currentExams.push(defEx);
    }
  }
  saveExams(currentExams);

  for (const q of currentQuestions) {
    if ((!q.target_classes || q.target_classes.length === 0) && canonicalClassMap.has(q.id)) {
      q.target_classes = [...canonicalClassMap.get(q.id)!];
    }
  }

  saveQuestions(currentQuestions);

  return { exams: currentExams, questions: currentQuestions };
}

export function getExamResults(): ExamResult[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem(RESULTS_KEY);
  if (!saved) {
    return [];
  }
  try {
    const list: ExamResult[] = JSON.parse(saved);
    return filterDeletedResults(list);
  } catch {
    return [];
  }
}

export function saveExamResults(results: ExamResult[]): void {
  if (typeof window === 'undefined') return;
  // Never auto-tombstone here: a stale partial list must not permanently hide results.
  // But a result explicitly present in this list must be visible again.
  clearResultTombstonesForIds(results.map(resultKeyOf));
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  markAdminRevision('results');
  notifyDataChanged('results');
  persistResultsToFirestore(results).catch(() => {});
}

/** Explicit delete used by admin UI: records tombstones so deleted results never return. */
export function deleteExamResults(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const dead = new Set(ids);
  tombstoneResultIds(ids);
  const remaining = getExamResults().filter((result) => !dead.has(resultKeyOf(result)));
  localStorage.setItem(RESULTS_KEY, JSON.stringify(remaining));
  markAdminRevision('results');
  notifyDataChanged('results');
  persistResultsToFirestore(remaining).catch(() => {});
}

export function addExamResult(result: ExamResult): void {
  const all = getExamResults();
  // A fresh submission must not stay hidden by an earlier deletion.
  clearResultTombstonesForIds([resultKeyOf(result)]);
  const existingIdx = all.findIndex(
    (r) => r.participant_id === result.participant_id && r.exam_id === result.exam_id
  );
  if (existingIdx >= 0) {
    all[existingIdx] = result;
  } else {
    all.unshift(result);
  }
  saveExamResults(all);

  // Push to Cloud Firestore persistent database
  persistResultToFirestore(result);

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    }).catch(() => {});
  }
}

// Session Management
export function getActiveSession(participantId: string, examId: string): ExamSession | null {
  if (typeof window === 'undefined') return null;
  const key = `${SESSIONS_KEY}_${participantId}_${examId}`;
  const saved = localStorage.getItem(key);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function saveActiveSession(session: ExamSession): void {
  if (typeof window === 'undefined') return;
  const key = `${SESSIONS_KEY}_${session.participant_id}_${session.exam_id}`;
  localStorage.setItem(key, JSON.stringify(session));
  notifyDataChanged('sessions');

  if (!isOfflineModeEnabled()) {
    persistSessionToFirestore(session).catch(() => {});
  }
}

export function clearActiveSession(participantId: string, examId?: string): void {
  if (typeof window === 'undefined') return;
  if (examId) {
    const key = `${SESSIONS_KEY}_${participantId}_${examId}`;
    localStorage.removeItem(key);
  } else {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${SESSIONS_KEY}_${participantId}`)) {
        localStorage.removeItem(k);
      }
    }
  }
  notifyDataChanged('sessions');
}

// Reset participant session (used by Proctor)
export function resetParticipantSession(
  participantId: string,
  examId?: string,
  clearResults: boolean = true
): { success: boolean; clearedResultsCount: number } {
  // Broadcast instant reset via BroadcastChannel API & Firestore Cloud
  broadcastResetStudent(participantId);
  broadcastProctorActionToCloud({ action_type: 'RESET_STUDENT', participant_id: participantId }).catch(() => {});

  const participants = getParticipants();
  const target = participants.find((p) => p.id === participantId);
  if (target) {
    target.status = 'BELUM_UJIAN';
    saveParticipants(participants);
  }

  if (examId) {
    clearActiveSession(participantId, examId);
  } else {
    const exams = getExams();
    exams.forEach((ex) => clearActiveSession(participantId, ex.id));
  }

  let clearedResultsCount = 0;
  if (clearResults) {
    const allResults = getExamResults();
    const remaining = allResults.filter((r) => {
      if (r.participant_id !== participantId) return true;
      if (examId && r.exam_id !== examId) return true;
      clearedResultsCount++;
      return false;
    });
    saveExamResults(remaining);
  }

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/reset-participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participant_id: participantId }),
    }).catch(() => {});
  }

  return { success: true, clearedResultsCount };
}

// Lock participant for cheating with real-time push to student screen
export function lockParticipantForCheating(
  participantId: string,
  reason: string = 'Melanggar aturan ujian / meninggalkan halaman'
): void {
  // Broadcast instant lock via BroadcastChannel API & Firestore Cloud
  broadcastLockStudent(participantId, reason);
  broadcastProctorActionToCloud({ action_type: 'LOCK_STUDENT', participant_id: participantId, lock_reason: reason }).catch(() => {});

  const participants = getParticipants();
  const target = participants.find((p) => p.id === participantId);
  if (target) {
    target.status = 'TERKUNCI_CURANG';
    saveParticipants(participants);
  }

  if (!isOfflineModeEnabled()) {
    fetch('/api/sync/lock-participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participant_id: participantId, reason }),
    }).catch(() => {});
  }
}

// Add extra time to participant active session (Proctor time bonus feature)
export function extendParticipantSessionTime(
  participantId: string,
  extraMinutes: number = 15
): boolean {
  if (typeof window === 'undefined') return false;
  let modified = false;
  const extraSeconds = extraMinutes * 60;

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(`${SESSIONS_KEY}_${participantId}`)) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) {
          const session: ExamSession = JSON.parse(raw);
          session.remaining_seconds = (session.remaining_seconds || 0) + extraSeconds;
          session.total_duration_seconds = (session.total_duration_seconds || 0) + extraSeconds;
          localStorage.setItem(k, JSON.stringify(session));
          modified = true;
        }
      } catch (_) {}
    }
  }

  notifyDataChanged('sessions');
  return modified;
}

// Reset ALL participants locked due to cheating flags
export function resetAllCheatingLocks(): number {
  const participants = getParticipants();
  let count = 0;
  participants.forEach((p) => {
    if (p.status === 'TERKUNCI_CURANG') {
      p.status = 'BELUM_UJIAN';
      count++;
      const exams = getExams();
      exams.forEach((ex) => clearActiveSession(p.id, ex.id));
    }
  });
  if (count > 0) {
    saveParticipants(participants);
  }
  return count;
}

// Reset all exam results and sessions (start new shift/session for same students & exams)
export function resetAllResultsAndSessions(): void {
  if (typeof window === 'undefined') return;
  // Set all participants to BELUM_UJIAN
  const participants = getParticipants();
  participants.forEach((p) => {
    p.status = 'BELUM_UJIAN';
  });
  saveParticipants(participants);

  // Clear all sessions
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith(SESSIONS_KEY)) {
      localStorage.removeItem(k);
    }
  }

  // Clear results
  saveExamResults([]);
}

// Reset Entire Database to Initial Defaults (Factory Reset)
export function resetAllDataToDefaults(): void {
  if (typeof window === 'undefined') return;
  clearDeletedExamIds();
  clearDeletedParticipantIds();
  clearResultTombstones();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem(EXAMS_KEY, JSON.stringify(INITIAL_EXAMS));
  localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(INITIAL_PARTICIPANTS));
  localStorage.setItem(QUESTIONS_KEY, '[]');
  localStorage.setItem(QUESTION_BACKUP_KEY, '[]');
  localStorage.setItem('cbt_questions_cleared_at', String(Date.now()));
  localStorage.setItem(RESULTS_KEY, JSON.stringify(INITIAL_RESULTS));
  persistResultsToFirestore(INITIAL_RESULTS).catch(() => {});
  notifyDataChanged('all');
}

// Full Database Backup Export
export function exportFullDatabaseBackup(): DatabaseBackup {
  return {
    version: '1.0.0',
    app_name: 'CBT TKA SMP Dikdasmen 2026',
    exported_at: new Date().toISOString(),
    settings: getInstitutionSettings(),
    exams: getExams(),
    participants: getParticipants(),
    questions: getQuestions(),
    results: getExamResults(),
  };
}

// Download Database Backup as JSON file
export function downloadDatabaseBackupJson(): void {
  const backup = exportFullDatabaseBackup();
  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CBT_TKA_SMP_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Downloads a 100% self-contained single-file HTML application (.html) with all
 * current Bank Soal, Siswa, Ujian, Jadwal, Akun, and Pengaturan baked inside.
 * Ready for Hosting Luar (cPanel, Netlify, Vercel, GitHub Pages, Blogger) or Offline PC.
 * Permanently locked to this self-contained release version.
 */
export async function downloadStandaloneHostingHtml(versionLabel: string = 'v1.0-Mandiri') {
  const snapshotData = {
    settings: getInstitutionSettings(),
    exams: getExams(),
    participants: getParticipants(),
    questions: getQuestions(),
    results: getExamResults(),
    scheduleSessions: getExamScheduleSessions(),
    accounts: getUserAccounts(),
    roomProctors: getRoomProctors(),
  };
  return exportStandaloneHostingHtmlFile(snapshotData, versionLabel);
}

// Restore Database from JSON Backup
export function restoreFullDatabaseBackup(backup: any): { success: boolean; message: string } {
  if (!backup || typeof backup !== 'object') {
    return { success: false, message: 'Format data berkas tidak valid.' };
  }
  if (!Array.isArray(backup.exams) || !Array.isArray(backup.questions)) {
    return { success: false, message: 'Struktur cadangan tidak memuat daftar ujian atau bank soal.' };
  }

  if (backup.settings) saveInstitutionSettings(backup.settings);
  if (Array.isArray(backup.exams)) saveExams(backup.exams);
  if (Array.isArray(backup.participants)) saveParticipants(backup.participants);
  if (Array.isArray(backup.questions)) saveQuestions(backup.questions);
  if (Array.isArray(backup.results)) saveExamResults(backup.results);

  return { success: true, message: 'Seluruh database berhasil dipulihkan!' };
}

// Item Analysis Psychometric Calculator (Tingkat Kesukaran & Daya Pembeda)
export function calculateItemAnalysis(
  examId: string,
  questions: Question[],
  results: ExamResult[]
): ItemAnalysis[] {
  const examQuestions = questions.filter((q) => q.exam_id === examId);
  const examResults = results.filter((r) => r.exam_id === examId);

  return examQuestions.map((q) => {
    let answeredCount = 0;
    let correctCount = 0;

    examResults.forEach((r) => {
      const studentAns = r.detail_answers?.[q.id];
      if (studentAns !== undefined && studentAns !== null) {
        answeredCount++;
        // Check correctness based on question format
        let isCorrect = false;
        const type = q.question_type || 'PG_SEDERHANA';
        if (type === 'PG_SEDERHANA') {
          isCorrect = studentAns === q.correct_answer;
        } else if (type === 'PG_KOMPLEKS') {
          const list = Array.isArray(studentAns) ? studentAns.slice().sort().join(',') : '';
          const keyList = (q.correct_complex_answers || []).slice().sort().join(',');
          isCorrect = list === keyList;
        } else if (type === 'PG_KATEGORI') {
          const statements = q.category_statements || [];
          isCorrect = statements.every((st) => studentAns?.[st.id] === st.correct_value);
        } else if (type === 'PG_MENJODOHKAN') {
          const premises = q.matching_premises || [];
          isCorrect = premises.every((p) => studentAns?.[p.id] === p.correct_match_id);
        } else if (type === 'URAIAN_ANALISIS') {
          isCorrect = typeof studentAns === 'string' && studentAns.trim().length >= 25;
        }

        if (isCorrect) correctCount++;
      }
    });

    // P-value (Difficulty Index)
    const pValue = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) / 100 : 0.5;
    const diffCategory: 'Sukar' | 'Sedang' | 'Mudah' =
      pValue < 0.3 ? 'Sukar' : pValue <= 0.7 ? 'Sedang' : 'Mudah';

    // Discrimination Index D-value (approximate)
    let dValue = 0.35;
    if (examResults.length >= 2) {
      const sorted = [...examResults].sort((a, b) => b.final_score - a.final_score);
      const half = Math.ceil(sorted.length / 2);
      const upper = sorted.slice(0, half);
      const lower = sorted.slice(half);

      const upperCorrect = upper.filter((r) => {
        const a = r.detail_answers?.[q.id];
        return a === q.correct_answer || (typeof a === 'string' && a.length >= 20);
      }).length;

      const lowerCorrect = lower.filter((r) => {
        const a = r.detail_answers?.[q.id];
        return a === q.correct_answer || (typeof a === 'string' && a.length >= 20);
      }).length;

      dValue = Math.round(((upperCorrect / upper.length) - (lowerCorrect / lower.length)) * 100) / 100;
    }

    const discCategory: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Jelek / Revisi' =
      dValue >= 0.4
        ? 'Sangat Baik'
        : dValue >= 0.3
        ? 'Baik'
        : dValue >= 0.2
        ? 'Cukup'
        : 'Jelek / Revisi';

    return {
      question_id: q.id,
      exam_id: q.exam_id,
      question_number: q.question_number,
      question_type: q.question_type,
      cognitive_level: q.cognitive_level || (q.question_type === 'URAIAN_ANALISIS' ? 'L3_PENALARAN_HOTS' : 'L2_APLIKASI'),
      difficulty_index: pValue,
      difficulty_category: diffCategory,
      discrimination_index: dValue,
      discrimination_category: discCategory,
      total_answered: answeredCount,
      correct_count: correctCount,
    };
  });
}

// ==========================================
// REAL-TIME STUDENT MONITORING & CCTV STORAGE
// ==========================================

export function getMonitoringFeeds(): Record<string, StudentMonitoringFeed> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MONITORING_FEEDS_KEY);
    const stored: Record<string, StudentMonitoringFeed> = raw ? JSON.parse(raw) : {};
    const liveFeeds = getAllLiveBroadcastFeeds();
    return { ...stored, ...liveFeeds };
  } catch {
    return getAllLiveBroadcastFeeds();
  }
}

export function updateStudentMonitoringFeed(
  feedUpdate: Partial<StudentMonitoringFeed> & { participant_id: string }
): void {
  if (typeof window === 'undefined') return;
  try {
    // 1. Instant zero-latency cross-session sync via BroadcastChannel API
    broadcastStudentFeed(feedUpdate);

    const feeds = getMonitoringFeeds();
    const existing = feeds[feedUpdate.participant_id] || {
      participant_id: feedUpdate.participant_id,
      participant_name: feedUpdate.participant_name || 'Siswa',
      participant_number: feedUpdate.participant_number || feedUpdate.participant_id,
      exam_id: feedUpdate.exam_id || '',
      camera_active: false,
      last_heartbeat: Date.now(),
      face_status: 'NORMAL',
      current_question: 1,
      total_questions: 1,
      answered_count: 0,
      remaining_seconds: 0,
      violation_count: 0,
    };

    feeds[feedUpdate.participant_id] = {
      ...existing,
      ...feedUpdate,
      last_heartbeat: Date.now(),
    };

    const feedsForStorage: Record<string, StudentMonitoringFeed> = {};
    for (const [id, f] of Object.entries(feeds)) {
      feedsForStorage[id] = {
        ...f,
        last_snapshot_url: undefined, // Keep snapshots strictly in high-speed RAM to prevent UI freezing
      };
    }

    localStorage.setItem(MONITORING_FEEDS_KEY, JSON.stringify(feedsForStorage));

    if (!isOfflineModeEnabled()) {
      syncMonitoringFeedToCloud(feedsForStorage[feedUpdate.participant_id]).catch(() => {});
    }
    notifyDataChanged('monitoring_feed');
  } catch (e) {
    console.error('Error saving student monitoring feed:', e);
  }
}

export function clearStudentMonitoringFeed(participant_id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const feeds = getMonitoringFeeds();
    if (feeds[participant_id]) {
      delete feeds[participant_id];
      localStorage.setItem(MONITORING_FEEDS_KEY, JSON.stringify(feeds));
      notifyDataChanged('monitoring_feed');
    }
  } catch (e) {
    console.error('Error removing student monitoring feed:', e);
  }
}

export function getMonitoringViolationLogs(): MonitoringViolationLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MONITORING_LOGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addMonitoringViolationLog(
  log: Omit<MonitoringViolationLog, 'id' | 'timestamp'>
): void {
  if (typeof window === 'undefined') return;
  try {
    const logs = getMonitoringViolationLogs();
    const newEntry: MonitoringViolationLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    // Keep last 150 logs to avoid bloating storage
    const updated = [newEntry, ...logs].slice(0, 150);
    localStorage.setItem(MONITORING_LOGS_KEY, JSON.stringify(updated));
    notifyDataChanged('monitoring_logs');

    if (!isOfflineModeEnabled()) {
      persistViolationToFirestore(newEntry).catch(() => {});
    }
  } catch (e) {
    console.error('Error logging monitoring violation:', e);
  }
}

export function clearMonitoringViolationLogs(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(MONITORING_LOGS_KEY);
    notifyDataChanged('monitoring_logs');
  } catch (e) {
    console.error('Error clearing monitoring logs:', e);
  }
}

export function sendProctorWarning(participant_id: string, message: string): void {
  if (typeof window === 'undefined') return;
  try {
    // 1. Instant cross-tab broadcast via BroadcastChannel API & Firestore Cloud
    broadcastProctorWarning(participant_id, message);
    broadcastProctorActionToCloud({ action_type: 'WARNING', participant_id, message }).catch(() => {});

    const raw = localStorage.getItem(PROCTOR_WARNINGS_KEY);
    const warnings = raw ? JSON.parse(raw) : {};
    warnings[participant_id] = {
      message,
      timestamp: Date.now(),
    };
    localStorage.setItem(PROCTOR_WARNINGS_KEY, JSON.stringify(warnings));

    // Also update monitoring feed with warning message
    updateStudentMonitoringFeed({
      participant_id,
      proctor_warning_message: message,
      warning_timestamp: Date.now(),
    });

    notifyDataChanged('proctor_warning');
  } catch (e) {
    console.error('Error sending proctor warning:', e);
  }
}

export function getProctorWarning(
  participant_id: string
): { message: string; timestamp: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PROCTOR_WARNINGS_KEY);
    const warnings = raw ? JSON.parse(raw) : {};
    return warnings[participant_id] || null;
  } catch {
    return null;
  }
}

export function clearProctorWarning(participant_id: string): void {
  if (typeof window === 'undefined') return;
  try {
    broadcastClearProctorWarning(participant_id);
    broadcastProctorActionToCloud({ action_type: 'CLEAR_WARNING', participant_id }).catch(() => {});

    const raw = localStorage.getItem(PROCTOR_WARNINGS_KEY);
    const warnings = raw ? JSON.parse(raw) : {};
    if (warnings[participant_id]) {
      delete warnings[participant_id];
      localStorage.setItem(PROCTOR_WARNINGS_KEY, JSON.stringify(warnings));
      notifyDataChanged('proctor_warning');
    }
  } catch (e) {
    console.error('Error clearing proctor warning:', e);
  }
}

// =========================================================================
// PENGATURAN SESI PELAKSANAAN UJIAN (EXAM SCHEDULE SESSIONS)
// =========================================================================

export function getExamScheduleSessions(): ExamScheduleSession[] {
  if (typeof window === 'undefined') return INITIAL_SCHEDULE_SESSIONS;
  try {
    const raw = localStorage.getItem(SCHEDULE_SESSIONS_KEY);
    if (!raw) {
      return INITIAL_SCHEDULE_SESSIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_SCHEDULE_SESSIONS;
  } catch (e) {
    console.error('Error reading exam schedule sessions:', e);
    return INITIAL_SCHEDULE_SESSIONS;
  }
}

export function saveExamScheduleSessions(sessions: ExamScheduleSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(sessions));
    markAdminRevision('schedules');
    notifyDataChanged('sessions');

    // Persist to Cloud Firestore persistent database
    persistScheduleSessionsToFirestore(sessions);

    if (!isOfflineModeEnabled()) {
      fetch('/api/sync/schedule-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessions),
      }).catch(() => {});
    }
  } catch (e) {
    console.error('Error saving exam schedule sessions:', e);
  }
}

export function saveExamScheduleSession(session: ExamScheduleSession): void {
  const current = getExamScheduleSessions();
  const index = current.findIndex((s) => s.id === session.id);
  let updated: ExamScheduleSession[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = session;
  } else {
    updated = [...current, session];
  }
  saveExamScheduleSessions(updated);
}

export function deleteExamScheduleSession(sessionId: string): void {
  const current = getExamScheduleSessions();
  const updated = current.filter((s) => s.id !== sessionId);
  saveExamScheduleSessions(updated);
}

// =========================================================================
// PENGATURAN RESOLUSI VIDEO STREAMING CCTV
// =========================================================================

export type StreamingResolutionOption = '144p' | '240p' | '360p' | '480p' | 'AUTO';

const STREAMING_RESOLUTION_KEY = 'cbt_smp_tka_streaming_resolution_v1';

export function getGlobalStreamingResolution(): StreamingResolutionOption {
  if (typeof window === 'undefined') return '144p';
  try {
    const raw = localStorage.getItem(STREAMING_RESOLUTION_KEY);
    if (raw === '144p' || raw === '240p' || raw === '360p' || raw === '480p' || raw === 'AUTO') {
      return raw;
    }
    return '144p';
  } catch {
    return '144p';
  }
}

export function saveGlobalStreamingResolution(res: StreamingResolutionOption): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STREAMING_RESOLUTION_KEY, res);
    notifyDataChanged('streaming_resolution');
  } catch (e) {
    console.error('Error saving streaming resolution:', e);
  }
}

// =========================================================================
// MANAJEMEN PENGAWAS RUANG (ROOM PROCTORS) & BERITA ACARA UJIAN (BAU)
// =========================================================================

const ROOM_PROCTORS_KEY = 'cbt_smp_tka_room_proctors_v1';
const EXAM_REPORT_META_KEY = 'cbt_smp_tka_exam_report_meta_v1';

export function getRoomProctors(): RoomProctor[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ROOM_PROCTORS_KEY);
    if (raw) return JSON.parse(raw);
    return [
      {
        id: 'proc-1',
        fullName: 'Drs. Supriyanto, M.Pd.',
        nip: '19750812 199903 1 004',
        schoolOrigin: 'SMP Negeri 1 Kemendikbud',
        assignedSession: 1,
        assignedRoom: 'Ruang 01 / Lab Komputer A',
        role: 'PENGAWAS_UTAMA',
        phone: '081234567890',
      },
      {
        id: 'proc-2',
        fullName: 'Siti Aminah, S.Pd.',
        nip: '19820315 200801 2 012',
        schoolOrigin: 'SMP Negeri 1 Kemendikbud',
        assignedSession: 2,
        assignedRoom: 'Ruang 02 / Lab Komputer B',
        role: 'PENGAWAS_UTAMA',
        phone: '081987654321',
      },
    ];
  } catch (e) {
    console.error('Error reading room proctors:', e);
    return [];
  }
}

export function saveRoomProctors(proctors: RoomProctor[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ROOM_PROCTORS_KEY, JSON.stringify(proctors));
    notifyDataChanged('proctors');
  } catch (e) {
    console.error('Error saving room proctors:', e);
  }
}

export function addRoomProctor(proctor: RoomProctor): void {
  const current = getRoomProctors();
  const exists = current.findIndex((p) => p.id === proctor.id);
  let updated: RoomProctor[];
  if (exists >= 0) {
    updated = [...current];
    updated[exists] = proctor;
  } else {
    updated = [...current, proctor];
  }
  saveRoomProctors(updated);
}

export function deleteRoomProctor(id: string): void {
  const current = getRoomProctors();
  const updated = current.filter((p) => p.id !== id);
  saveRoomProctors(updated);
}

export function getExamReportMetadata(): ExamReportMetadata {
  if (typeof window === 'undefined') {
    return {
      schoolName: 'SMP Negeri 1 Kemendikbud',
      academicYear: '2025/2026',
      examEventName: 'Tes Kemampuan Akademik (TKA) - Asesmen Akhir',
      subjectName: 'Bahasa Indonesia & Matematika',
      examDate: new Date().toISOString().split('T')[0],
      locationCity: 'Jakarta Pusat',
      chiefProctorName: 'Drs. H. Bambang Subagyo, M.M.',
      chiefProctorNip: '19680410 199302 1 002',
      notes: 'Pelaksanaan ujian berjalan tertib dan lancar tanpa kendala teknis berarti.',
    };
  }
  const institution = getInstitutionSettings();
  let stored: Partial<ExamReportMetadata> = {};
  try {
    const raw = localStorage.getItem(EXAM_REPORT_META_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch (e) {
    console.error('Error reading exam report metadata:', e);
  }
  return {
    schoolName: institution.school_name || stored.schoolName || 'SMP Negeri 1 Kemendikbud',
    academicYear: institution.academic_year || stored.academicYear || '2025/2026',
    examEventName: institution.exam_event_name || stored.examEventName || 'Tes Kemampuan Akademik (TKA) - Asesmen Akhir',
    subjectName: stored.subjectName || 'Bahasa Indonesia & Matematika',
    examDate: stored.examDate || new Date().toISOString().split('T')[0],
    locationCity: institution.school_city || stored.locationCity || 'Pasuruan',
    chiefProctorName: institution.headmaster_name || stored.chiefProctorName || 'Kepala Sekolah',
    chiefProctorNip: institution.headmaster_nip || stored.chiefProctorNip || '',
    notes: stored.notes || 'Pelaksanaan ujian berjalan tertib dan lancar tanpa kendala teknis berarti.',
  };
}

export function saveExamReportMetadata(metadata: ExamReportMetadata): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EXAM_REPORT_META_KEY, JSON.stringify(metadata));
    notifyDataChanged('exam_report_meta');
  } catch (e) {
    console.error('Error saving exam report metadata:', e);
  }
}

// =========================================================================
// PEMBAGIAN SESI OTOMATIS SEIMBANG & ACAK (1 S.D 6 SESI)
// =========================================================================

export function autoRandomizeSessionAssignments(sessionCount: number): Participant[] {
  const count = Math.min(6, Math.max(1, sessionCount));
  const participants = getParticipants();
  if (participants.length === 0) return [];

  // Fisher-Yates Shuffle algorithm for balanced & fair randomization
  const shuffled = [...participants];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const sessionTimes = [
    '07:30 - 09:30 WIB',
    '10:00 - 12:00 WIB',
    '13:00 - 15:00 WIB',
    '15:30 - 17:30 WIB',
    '18:30 - 20:30 WIB',
    '21:00 - 23:00 WIB',
  ];

  // Distribute equally across sessionCount
  const updatedParticipants = shuffled.map((participant, index) => {
    const sessionNum = (index % count) + 1;
    const timeLabel = sessionTimes[sessionNum - 1] || '07:30 WIB';
    return {
      ...participant,
      session_id: `sesi-${sessionNum}`,
      session_name: `Sesi ${sessionNum} (${timeLabel})`,
    };
  });

  saveParticipants(updatedParticipants);
  return updatedParticipants;
}

export function updateParticipantSession(
  participantId: string,
  newSessionNum: number,
  newRoomName?: string
): void {
  const participants = getParticipants();
  const sessionTimes = [
    '07:30 - 09:30 WIB',
    '10:00 - 12:00 WIB',
    '13:00 - 15:00 WIB',
    '15:30 - 17:30 WIB',
    '18:30 - 20:30 WIB',
    '21:00 - 23:00 WIB',
  ];
  const timeLabel = sessionTimes[newSessionNum - 1] || '07:30 WIB';

  const updated = participants.map((p) => {
    if (p.id === participantId) {
      return {
        ...p,
        session_id: `sesi-${newSessionNum}`,
        session_name: `Sesi ${newSessionNum} (${timeLabel})`,
      };
    }
    return p;
  });

  saveParticipants(updated);
}

const ACCOUNTS_KEY = 'cbt_smp_tka_user_accounts_v1';

export function getUserAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return INITIAL_USER_ACCOUNTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_USER_ACCOUNTS;
  } catch (err) {
    console.warn('Error reading user accounts:', err);
    return INITIAL_USER_ACCOUNTS;
  }
}

export function saveUserAccounts(accounts: UserAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    markAdminRevision('accounts');
    notifyDataChanged('accounts');
    window.dispatchEvent(new CustomEvent('cbt:datachanged', { detail: { type: 'accounts' } }));

    // Persist to Cloud Firestore persistent database
    persistAccountsToFirestore(accounts);

    if (!isOfflineModeEnabled()) {
      fetch('/api/sync/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accounts),
      }).catch(() => {});
    }
  } catch (err) {
    console.error('Error saving user accounts:', err);
  }
}




