import React, { useState, useEffect, useRef } from 'react';
import {
  Presentation,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  Shield,
  KeyRound,
  GraduationCap,
  Volume2,
  VolumeX,
  FileCheck2,
  CreditCard,
  Users,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Download,
  Printer,
  Compass,
  Cpu,
  Layers,
  Clock,
  Check,
  Flame,
  ArrowRight,
  Tv,
  CheckSquare,
  FileText,
  Search,
  Lock,
  Radio,
  FileCode2,
  Camera,
  Sliders,
  RefreshCw,
} from 'lucide-react';
import {
  FullBodyPramugari,
  ANIME_GUIDE_DIALOGUES,
} from './AnimeMascotGuide.tsx';

interface InteractiveGuidePresentationProps {
  onBackToOverview?: () => void;
  schoolName?: string;
  activeExamToken?: string;
}

type InteractiveWidgetType =
  | 'overview'
  | 'workflow'
  | 'token'
  | 'login'
  | 'katex'
  | 'anticheat'
  | 'question_types'
  | 'ai_excel'
  | 'card'
  | 'proctor'
  | 'results'
  | 'faq';

interface SlideItem {
  id: number;
  chapter: string;
  title: string;
  subtitle: string;
  tag: string;
  badgeColor: string;
  icon: React.ElementType;
  keyPoints: {
    label: string;
    description: string;
    tag?: string;
  }[];
  detailedGuide: string[];
  proTips: string;
  interactiveType: InteractiveWidgetType;
}

export const InteractiveGuidePresentation: React.FC<InteractiveGuidePresentationProps> = ({
  onBackToOverview,
  schoolName = 'SMP / MTs NEGERI INDONESIA',
  activeExamToken = 'TKA26',
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayIntervalSec, setAutoPlayIntervalSec] = useState(12);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTabMode, setActiveTabMode] = useState<'PPT' | 'TEXT_MANUAL'>('PPT');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Anti-Cutoff Step-by-Step Speech Synthesis Engine State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [eyeBlink, setEyeBlink] = useState(false);
  const [isAutoSpeechEnabled, setIsAutoSpeechEnabled] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(1);
  const [autoAdvanceSlide, setAutoAdvanceSlide] = useState(true);
  const [isTransitioningSlide, setIsTransitioningSlide] = useState(false);

  // Interactive widgets state
  const [demoToken, setDemoToken] = useState(activeExamToken);
  const [demoCheatAttempts, setDemoCheatAttempts] = useState(0);
  const [demoKaTeXPreview, setDemoKaTeXPreview] = useState('\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
  const [demoActiveQuestionType, setDemoActiveQuestionType] = useState<number>(0);
  const [demoArchNode, setDemoArchNode] = useState<number>(0);
  const [demoWorkflowStep, setDemoWorkflowStep] = useState<number>(1);
  const [demoLoginNumber, setDemoLoginNumber] = useState('2026-001');
  const [demoLoginName, setDemoLoginName] = useState('Ahmad Fauzan Pratama');
  const [demoAiPrompt, setDemoAiPrompt] = useState('Teorema Pythagoras Kelas 8 SMP');
  const [demoProctorLockedCount, setDemoProctorLockedCount] = useState(2);
  const [demoScoreStudent, setDemoScoreStudent] = useState(88);

  const containerRef = useRef<HTMLDivElement>(null);
  const heartbeatTimerRef = useRef<any>(null);
  const activeUtterancesRef = useRef<SpeechSynthesisUtterance[]>([]);
  const isCanceledRef = useRef(false);
  const stepTimerRef = useRef<any>(null);
  const autoAdvanceSlideRef = useRef(true);
  autoAdvanceSlideRef.current = autoAdvanceSlide;
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const currentSlideIndexRef = useRef(0);
  currentSlideIndexRef.current = currentSlideIndex;

  // 12 Comprehensive Slides Data
  const slides: SlideItem[] = [
    {
      id: 1,
      chapter: 'BAB 01 • OVERVIEW',
      title: 'Selamat Datang di Sistem CBT Penilaian Asesmen',
      subtitle: 'Platform Evaluasi Belajar Digital Mandiri Berkekuatan Anti-Curang, Audio Disabilitas & KaTeX Math',
      tag: 'CBT ARCHITECTURE',
      badgeColor: 'from-cyan-500 to-blue-600',
      icon: Cpu,
      keyPoints: [
        {
          label: 'Client-Side Offline-First',
          description: 'Berjalan ringan di semua peramban (Chrome, Edge, Firefox) tanpa ketergantungan server berat.',
          tag: 'Kecepatan 0 ms Latency',
        },
        {
          label: 'Anti-Kecurangan Sentinel 360°',
          description: 'Memantau layar penuh (fullscreen) dan perpindahan tab jendela secara real-time dengan auto-lockout.',
          tag: 'Integritas Tinggi',
        },
        {
          label: 'Standar Asesmen Nasional',
          description: 'Mendukung 5 model soal asesmen Kurikulum Merdeka: Tunggal, Kompleks, Benar/Salah, Menjodohkan & Esai.',
          tag: 'AKM Standar',
        },
      ],
      detailedGuide: [
        'Aplikasi ini didesain khusus untuk simulasi dan ujian asesmen formal SMP/MTs dengan antarmuka yang bersih, intuitif, dan responsif.',
        'Seluruh status sesi ujian, jawaban siswa, dan log pelanggaran tersimpan aman di peramban secara lokal dan sinkron ke meja proktor.',
        'Dilengkapi sistem pencetakan kartu fisik standar ukuran KTP dengan pasfoto 2×3, KOP terpusat, dan watermark resmi.',
      ],
      proTips: 'Gunakan tombol Play (▶) di bilah bawah untuk menjalankan mode slideshow otomatis seperti presentasi panggung!',
      interactiveType: 'overview',
    },
    {
      id: 2,
      chapter: 'BAB 02 • ALUR KERJA',
      title: 'Alur Lengkap Pelaksanaan Ujian (End-to-End)',
      subtitle: '5 Langkah Strategis Dari Penyiapan Bank Soal Hingga Rekap Nilai Berita Acara',
      tag: 'WORKFLOW PROTOCOL',
      badgeColor: 'from-emerald-500 to-teal-600',
      icon: Compass,
      keyPoints: [
        {
          label: '1. Pembuatan Bank Soal & Jadwal',
          description: 'Admin/Guru memasukkan soal (manual, generator AI Gemini, atau impor spreadsheet Excel).',
        },
        {
          label: '2. Cetak & Bagikan Kartu Login Fisik',
          description: 'Cetak lembar kartu format standar KTP (8 atau 10 kartu per A4) lengkap dengan foto siswa dan KOP sekolah.',
        },
        {
          label: '3. Rilis Token Dinamis oleh Proktor',
          description: 'Proktor merilis token ujian pada jam ujian dimulai. Kode otomatis muncul di kanan atas login siswa.',
        },
        {
          label: '4. Pelaksanaan Ujian Siswa',
          description: 'Siswa login dengan nomor peserta dan token, membaca soal dengan bantuan audio TTS atau KaTeX math.',
        },
        {
          label: '5. Evaluasi & Unduh Berita Acara',
          description: 'Nilai terkoreksi otomatis, proktor mengunduh rekap spreadsheet Excel dan mencetak berita acara.',
        },
      ],
      detailedGuide: [
        'Setiap langkah memiliki pengaman bawaan. Siswa tidak dapat memulai jika token belum dirilis proktor atau mata pelajaran dinonaktifkan.',
        'Jika terjadi pemadaman listrik atau peramban tertutup, proktor dapat melakukan reset instan tanpa menghilangkan jawaban yang telah tersimpan.',
      ],
      proTips: 'Kartu login fisik sebaiknya dibagikan minimal 15 menit sebelum ujian dimulai agar siswa memeriksa ejaan nomor pesertanya.',
      interactiveType: 'workflow',
    },
    {
      id: 3,
      chapter: 'BAB 03 • TOKEN PROKTOR',
      title: 'Manajemen Token Ujian Dinamis (Rilis Proktor)',
      subtitle: 'Kunci Pengaman Sesi Ujian yang Mencegah Kebocoran Soal di Luar Jadwal Resmi',
      tag: 'SECURITY TOKEN',
      badgeColor: 'from-amber-500 to-orange-600',
      icon: Shield,
      keyPoints: [
        {
          label: 'Prinsip Rilis Proktor',
          description: 'Token adalah kode sandi rahasia (misal: TKA26) yang hanya diumumkan saat seluruh siswa sudah siap di ruang kelas.',
          tag: 'Aman & Terkendali',
        },
        {
          label: 'Otomatis di Sudut Kanan Atas',
          description: 'Ketika dirilis, token langsung terpampang jelas pada bilah navigasi kanan atas halaman login siswa.',
          tag: 'Transparan',
        },
        {
          label: 'Kolom Isian Kosong Mandiri',
          description: 'Siswa wajib mengetik token tersebut sendiri ke kolom isian, melatih ketelitian dan disiplin sebelum memulai.',
          tag: 'Mandiri',
        },
      ],
      detailedGuide: [
        'Untuk mengganti token ujian: Buka Tab Overview di Dashboard Admin -> Gulir ke Panel "Manajemen Token Ujian Dinamis" -> Masukkan kode baru -> Klik "Rilis Token Baru".',
        'Anda juga dapat menonaktifkan kewajiban token jika ingin menyelenggarakan tryout mandiri di rumah tanpa pengawasan proktor.',
      ],
      proTips: 'Ubah token ujian secara berkala untuk setiap sesi atau kelompok ujian guna menghindari penggunaan akun oleh orang lain.',
      interactiveType: 'token',
    },
    {
      id: 4,
      chapter: 'BAB 04 • LOGIN SISWA',
      title: 'Prosedur Login Peserta & Kredensial Resmi',
      subtitle: 'Verifikasi Ganda Nomor Peserta, Nama Siswa, dan Kunci Keamanan Database',
      tag: 'STUDENT AUTH',
      badgeColor: 'from-indigo-500 to-purple-600',
      icon: KeyRound,
      keyPoints: [
        {
          label: 'Nomor Peserta (Username Login)',
          description: 'Format nomor peserta seperti 2026-001, tertera jelas pada kartu fisik siswa dan daftar hadir.',
        },
        {
          label: 'Pencocokan Nama Lengkap',
          description: 'Siswa memasukkan nama lengkapnya. Sistem mencocokkan dengan basis data secara cerdas (case-insensitive).',
        },
        {
          label: 'Proteksi Siswa Selesai',
          description: 'Siswa yang sudah berstatus "SELESAI" otomatis dicegah masuk kembali untuk menjaga integritas nilai.',
        },
        {
          label: 'Proteksi Akun Terkunci',
          description: 'Jika siswa melanggar aturan anti-curang 3x, akun akan berstatus "TERKUNCI_CURANG" dan wajib melapor ke meja proktor.',
        },
      ],
      detailedGuide: [
        'Tombol demo cepat telah disembunyikan agar siswa murni login dengan mengetikkan kredensial dari kartu fisik masing-masing.',
        'Jika siswa lupa nomor pesertanya, proktor dapat mengecek tabel peserta atau mencetak ulang kartu login satuan.',
      ],
      proTips: 'Pastikan nama peserta pada kartu ujian tidak memiliki salah ketik agar proses verifikasi login berjalan lancar tanpa kendala.',
      interactiveType: 'login',
    },
    {
      id: 5,
      chapter: 'BAB 05 • RUANG UJIAN',
      title: 'Antarmuka Ujian Siswa: Audio Disabilitas & KaTeX Math',
      subtitle: 'Dirancang Inklusif untuk Semua Siswa dengan Dukungan Pembaca Layar Suara & Notasi Matematika',
      tag: 'INCLUSIVE UI',
      badgeColor: 'from-sky-500 to-indigo-600',
      icon: Volume2,
      keyPoints: [
        {
          label: 'Audio TTS Suara Jernih',
          description: 'Tombol mikrofon pada setiap butir soal akan membacakan teks soal secara lisan, sangat ramah disabilitas netra.',
          tag: 'Disabilitas Friendly',
        },
        {
          label: 'Render Matematika KaTeX Presisi',
          description: 'Rumus matematika (pecahan, kuadrat, akar, matriks) dirender sebagai teks vektor tajam menggunakan format LaTeX.',
          tag: 'LaTeX KaTeX',
        },
        {
          label: 'Navigasi Soal & Status Ragu-Ragu',
          description: 'Grid nomor soal menampilkan penanda warna: Biru (Terjawab), Kuning (Ragu-ragu), Abu-abu (Belum Terjawab).',
          tag: 'Kontrol Penuh',
        },
        {
          label: 'Timer Countdown Otomatis',
          description: 'Waktu mundur otomatis mengunci dan mengirimkan lembar ujian ketika sisa waktu mencapai 0 detik.',
          tag: 'Auto-Submit',
        },
      ],
      detailedGuide: [
        'Siswa dapat beralih antar soal kapan saja dengan mengklik tombol Sebelumnya, Selanjutnya, atau mengklik angka pada kisi-kisi nomor soal.',
        'Siswa tidak dapat mengakhiri ujian jika masih ada soal berstatus Ragu-ragu sebelum dikonfirmasi kembali.',
      ],
      proTips: 'Gunakan tombol kombinasi Alt+P pada papan ketik siswa untuk membacakan soal secara instan tanpa menggerakkan mouse!',
      interactiveType: 'katex',
    },
    {
      id: 6,
      chapter: 'BAB 06 • ANTI-CURANG',
      title: 'Sistem Sensor Keamanan Anti-Curang (Sentinel 360°)',
      subtitle: 'Deteksi Pelanggaran Fullscreen & Blur Window dengan Penguncian Otomatis 3 Peringatan',
      tag: 'ANTI-CHEAT SYSTEM',
      badgeColor: 'from-rose-500 to-red-600',
      icon: AlertTriangle,
      keyPoints: [
        {
          label: 'Pelanggaran 1: Peringatan Awal',
          description: 'Modal peringatan kuning muncul seketika jika siswa menekan tombol Alt+Tab, tombol Windows, atau mematikan fullscreen.',
          tag: 'Toleransi 1',
        },
        {
          label: 'Pelanggaran 2: Peringatan Keras',
          description: 'Peringatan oranye menegaskan bahwa kesempatan terakhir sedang digunakan, log pelanggaran dicatat ke sistem proktor.',
          tag: 'Toleransi 2',
        },
        {
          label: 'Pelanggaran 3: Kunci Total (Lockout)',
          description: 'Ujian seketika dihentikan, layar berganti menjadi merah dengan status TERKUNCI_CURANG. Siswa wajib ke meja proktor.',
          tag: 'Auto-Lockout',
        },
      ],
      detailedGuide: [
        'Log pelanggaran mencatat tanggal, jam, menit, serta jenis aktivitas (misal: "Kehilangan fokus jendela" atau "Keluar dari mode layar penuh").',
        'Hanya Proktor yang berhak membuka kunci peserta dari Menu "Reset Peserta Terkunci" setelah melakukan investigasi.',
      ],
      proTips: 'Simulasikan uji coba sistem anti-curang ini pada sesi gladi bersih agar seluruh siswa memahami konsekuensi berpindah aplikasi!',
      interactiveType: 'anticheat',
    },
    {
      id: 7,
      chapter: 'BAB 07 • BANK SOAL',
      title: 'Pengelolaan 5 Tipe Soal Asesmen Modern',
      subtitle: 'Fleksibilitas Asesmen Beragam Karakter Sesuai Standar ANBK & Kurikulum Merdeka',
      tag: 'QUESTION TYPES',
      badgeColor: 'from-violet-500 to-purple-700',
      icon: Layers,
      keyPoints: [
        {
          label: '1. Pilihan Ganda Tunggal',
          description: 'Satu opsi jawaban benar dari pilihan A, B, C, D, atau E. Sangat cocok untuk pemahaman konsep dasar.',
        },
        {
          label: '2. Pilihan Ganda Kompleks',
          description: 'Siswa dapat mencentang lebih dari satu pilihan benar dengan kotak centang (checkbox). Menuntut analisis mendalam.',
        },
        {
          label: '3. Benar / Salah Asosiatif',
          description: 'Tabel pernyataan di mana siswa menentukan validitas Benar atau Salah pada setiap butir pernyataan stimulus.',
        },
        {
          label: '4. Menjodohkan Premis (Matching)',
          description: 'Menghubungkan pasangan premis di sisi kiri dengan pasangan respon yang tepat di sisi kanan.',
        },
        {
          label: '5. Esai Uraian Bebas',
          description: 'Kotak jawaban uraian siswa dilengkapi kata kunci acuan untuk koreksi otomatis atau panduan penilaian guru.',
        },
      ],
      detailedGuide: [
        'Semua tipe soal mendukung penyisipan gambar, rumus matematika LaTeX KaTeX, dan stimulus teks bacaan panjang.',
        'Guru dapat mengacak urutan soal secara otomatis (*randomized questions*) untuk meminimalkan siswa saling contek.',
      ],
      proTips: 'Kombinasikan tipe soal Pilihan Ganda Kompleks dan Menjodohkan untuk mengukur nalar tingkat tinggi (HOTS) siswa.',
      interactiveType: 'question_types',
    },
    {
      id: 8,
      chapter: 'BAB 08 • GENERATOR AI & EXCEL',
      title: 'Pembuatan Soal Otomatis Berbantuan AI & Impor Excel',
      subtitle: 'Hemat Waktu Ratusan Jam dengan Pembuatan Soal Instan atau Unggah Spreadsheet Massal',
      tag: 'AI & SPREADSHEET',
      badgeColor: 'from-fuchsia-500 to-pink-600',
      icon: FileCode2,
      keyPoints: [
        {
          label: 'Generator Soal AI Gemini',
          description: 'Cukup masukkan topik materi (misal: "Teorema Pythagoras Kelas 8"), AI akan menyusun stimulus, soal, opsi, dan kunci seketika.',
          tag: 'Otomatisasi Cepat',
        },
        {
          label: 'Impor Spreadsheet Excel (.xlsx)',
          description: 'Unggah ratusan soal sekaligus dari berkas Excel. Format kolom sederhana: Nomor, Tipe, Teks Soal, Opsi, Kunci.',
          tag: 'Batch Import',
        },
        {
          label: 'Unduh Format Template Bawaan',
          description: 'Admin dapat mengunduh berkas template Excel kosong siap pakai untuk dibagikan kepada seluruh guru mata pelajaran.',
          tag: 'Template Resmi',
        },
      ],
      detailedGuide: [
        'Soal yang diimpor dari Excel langsung divalidasi keutuhannya sebelum dimasukkan ke bank soal.',
        'Hasil pembuatan AI dapat disunting ulang oleh guru sebelum diaktifkan untuk memastikan kesesuaian materi kurikulum.',
      ],
      proTips: 'Manfaatkan fitur Generator AI untuk membuat stimulus bacaan literasi sains yang kontekstual dan menarik bagi peserta didik.',
      interactiveType: 'ai_excel',
    },
    {
      id: 9,
      chapter: 'BAB 09 • KARTU LOGIN KTP',
      title: 'Cetak Kartu Login Standar KTP (85,6 × 54 mm)',
      subtitle: 'Kartu Fisik Elegan dengan Pasfoto 2×3, KOP Rata Tengah, Watermark & Stempel Resmi',
      tag: 'KTP CARD ENGINE',
      badgeColor: 'from-amber-500 to-emerald-600',
      icon: CreditCard,
      keyPoints: [
        {
          label: 'Dimensi Presisi KTP (85,6 mm × 54 mm)',
          description: 'Proporsi kartu mengikuti standar internasional ID-1 / ISO 7810, pas di saku dan dompet kartu siswa.',
          tag: 'Presisi Tinggi',
        },
        {
          label: 'KOP Rata Tengah di Atas Foto',
          description: 'Nama sekolah, judul ujian asesmen, dan tahun ajaran berposisi rapi di atas pasfoto secara simetris.',
          tag: 'Desain Formal',
        },
        {
          label: 'Upload Pasfoto Siswa 2×3',
          description: 'Klik langsung pada bingkai foto siswa untuk mengunggah pasfoto resmi atau terapkan galeri contoh massal.',
          tag: 'Foto 2x3 Asli',
        },
        {
          label: 'Watermark Garuda atau Foto Kustom',
          description: 'Pilih latar lambang Garuda Pancasila resmi negara atau unggah logo sekolah/yayasan dengan slider transparansi.',
          tag: 'Pengaman Guilloche',
        },
        {
          label: 'Stempel & Tanda Tangan Kepala Sekolah',
          description: 'Unggah file stempel dan tanda tangan untuk dicetak otomatis pada setiap kartu tanpa stempel basah manual.',
          tag: 'Tanda Tangan Digital',
        },
      ],
      detailedGuide: [
        'Opsi Tata Letak Kertas A4: Pilihan 8 Kartu per lembar (paling pas & rapi) atau 10 Kartu per lembar (paling hemat kertas).',
        'Dilengkapi tombol "Unduh Lembar Siap Cetak (HTML A4)" untuk mencetak secara offline tanpa ketergantungan internet.',
      ],
      proTips: 'Saat mencetak di peramban (Ctrl+P), pilih ukuran kertas "A4", margin "None / Tanpa Margin", dan aktifkan opsi "Background Graphics"!',
      interactiveType: 'card',
    },
    {
      id: 10,
      chapter: 'BAB 10 • MONITORING PROKTOR',
      title: 'Pemantauan Meja Proktor & Reset Sesi Cepat',
      subtitle: 'Pusat Komando Pengawas Ruang untuk Memastikan Kelancaran 100% Peserta',
      tag: 'PROCTOR DASHBOARD',
      badgeColor: 'from-blue-600 to-indigo-800',
      icon: Users,
      keyPoints: [
        {
          label: 'Pelacakan Status Real-Time',
          description: 'Tabel interaktif memantau status setiap siswa: Belum Ujian, Sedang Mengerjakan, Selesai, atau Terkunci Curang.',
        },
        {
          label: 'Reset Peserta Kendala Teknis',
          description: 'Jika komputer siswa mati mendadak, tombol Reset memulihkan sesi ujian tanpa menghapus data peserta.',
        },
        {
          label: 'Buka Kunci Pelanggaran Curang',
          description: 'Setelah siswa yang melanggar diinterogasi dan diberi teguran, proktor dapat membuka kuncinya dalam satu klik.',
        },
        {
          label: 'Filter & Pencarian Instan',
          description: 'Cari siswa berdasarkan nama, nomor peserta, atau filter berdasarkan kelas dan rombel belajar.',
        },
      ],
      detailedGuide: [
        'Proktor disarankan membuka Dashboard di komputer pengawas ruang ujian utama yang tersambung ke jaringan lokal.',
        'Setiap tindakan reset sesi tercatat dalam riwayat evaluasi untuk akuntabilitas berita acara pengawasan.',
      ],
      proTips: 'Gunakan fitur pencarian cepat di meja proktor jika ada siswa yang menanyakan nomor ruang atau nomor pesertanya.',
      interactiveType: 'proctor',
    },
    {
      id: 11,
      chapter: 'BAB 11 • REKAPITULASI & BERITA ACARA',
      title: 'Rekapitulasi Nilai Otomatis & Analisis Butir Soal',
      subtitle: 'Hasil Penilaian Instan dengan Ekspor Spreadsheet Excel & Lembar Evaluasi Siswa',
      tag: 'ANALYTICS & EXPORT',
      badgeColor: 'from-emerald-600 to-teal-800',
      icon: FileCheck2,
      keyPoints: [
        {
          label: 'Penilaian Otomatis 0 - 100',
          description: 'Begitu siswa mengklik "Selesaikan Ujian", skor langsung terhitung berdasarkan bobot setiap butir soal.',
        },
        {
          label: 'Ekspor Rekap Excel Lengkap',
          description: 'Unduh file .xlsx berisi rekap nama, nomor peserta, kelas, jumlah benar, jumlah salah, dan nilai akhir.',
        },
        {
          label: 'Analisis Tingkat Kesukaran Butir Soal',
          description: 'Menganalisis soal mana yang paling sering salah dijawab siswa untuk bahan perbaikan pembelajaran guru.',
        },
        {
          label: 'Cetak Slip Nilai Individual',
          description: 'Siswa dapat melihat rekap pencapaian individual lengkap dengan rincian kategori kompetensi materi.',
        },
      ],
      detailedGuide: [
        'Format ekspor Excel sudah terstruktur rapi dan siap diimpor ke sistem buku nilai rapor atau database dinas pendidikan.',
        'Data nilai tersimpan secara permanen dan tidak akan hilang meskipun peramban ditutup.',
      ],
      proTips: 'Lakukan ekspor berkala ke format Excel sebagai cadangan berkas (*backup*) setelah setiap sesi ujian selesai.',
      interactiveType: 'results',
    },
    {
      id: 12,
      chapter: 'BAB 12 • PANDUAN MASALAH (FAQ)',
      title: 'Panduan Pemecahan Masalah & Salam Terimakasih',
      subtitle: 'Solusi Cepat untuk Seluruh Kendala Teknis Umum di Ruang Laboratorium CBT',
      tag: 'TROUBLESHOOTING FAQ',
      badgeColor: 'from-amber-600 to-red-700',
      icon: HelpCircle,
      keyPoints: [
        {
          label: 'Masalah: "Token Ujian Tidak Sesuai"',
          description: 'Solusi: Pastikan siswa menyalin kode token yang tertera di kanan atas navbar login tanpa spasi tambahan.',
        },
        {
          label: 'Masalah: "Audio TTS Tidak Bersuara"',
          description: 'Solusi: Klik izin suara peramban di bilah alamat (URL bar) dan pastikan volume speaker/headphone aktif.',
        },
        {
          label: 'Masalah: "Hasil Cetak Kartu A4 Terpotong"',
          description: 'Solusi: Pada kotak dialog Cetak (Ctrl+P), ubah Margin menjadi "None" dan atur Skala menjadi "100%".',
        },
        {
          label: 'Masalah: "Siswa Tidak Sengaja Menutup Tab"',
          description: 'Solusi: Cukup buka kembali alamat aplikasi di peramban yang sama, sesi ujian akan langsung tersambung otomatis.',
        },
      ],
      detailedGuide: [
        'Aplikasi ini dirancang bebas ketergantungan server luar sehingga sangat tangguh dijalankan bahkan saat koneksi internet terputus.',
        'Simpan cadangan data bank soal dan rekap nilai secara rutin melalui tombol Ekspor Excel.',
      ],
      proTips: 'Simpan berkas offline HTML kartu ujian di flashdisk sebagai cadangan darurat jika printer laboratorium mengalami gangguan.',
      interactiveType: 'faq',
    },
  ];

  // Natural Mouth & Eye Blink Simulation
  useEffect(() => {
    let mouthInterval: any = null;
    if (isSpeaking) {
      mouthInterval = setInterval(() => {
        setMouthOpen((prev) => !prev);
      }, 160);
    } else {
      setMouthOpen(false);
    }
    return () => clearInterval(mouthInterval);
  }, [isSpeaking]);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setEyeBlink(true);
      setTimeout(() => setEyeBlink(false), 170);
    }, 3600);
    return () => clearInterval(blinkInterval);
  }, []);

  // Web Audio Melodic Chime
  const playCuteChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch (e) {}
  };

  // ========================================================================= //
  // ROBUST STEP-BY-STEP SPEECH SYNTHESIS ENGINE (ANTI-CUTOFF & SLIDE-SYNC)   //
  // ========================================================================= //
  const currentDialogue = ANIME_GUIDE_DIALOGUES[currentSlideIndex] || ANIME_GUIDE_DIALOGUES[0];
  const currentSteps = currentDialogue.steps || [currentDialogue.bubble];

  const stopSpeaking = () => {
    isCanceledRef.current = true;
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    if ((window as any).__guideNarratorAudio) {
      try {
        (window as any).__guideNarratorAudio.pause();
        (window as any).__guideNarratorAudio.currentTime = 0;
      } catch (e) {}
      (window as any).__guideNarratorAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeUtterancesRef.current = [];
    setIsSpeaking(false);
    setIsPaused(false);
    setMouthOpen(false);
    setIsTransitioningSlide(false);
  };

  const speakStep = async (targetStepNumber: number) => {
    const dialogue = ANIME_GUIDE_DIALOGUES[currentSlideIndexRef.current] || ANIME_GUIDE_DIALOGUES[0];
    const steps = dialogue.steps || [dialogue.bubble];

    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }

    if ((window as any).__guideNarratorAudio) {
      try {
        (window as any).__guideNarratorAudio.pause();
      } catch (e) {}
      (window as any).__guideNarratorAudio = null;
    }

    // Step index completed all steps in this slide!
    if (targetStepNumber > steps.length) {
      setIsSpeaking(false);
      setIsPaused(false);
      setMouthOpen(false);
      setCurrentStepIndex(steps.length);
      setProgress(100);
      if (heartbeatTimerRef.current) {
        clearInterval(heartbeatTimerRef.current);
        heartbeatTimerRef.current = null;
      }

      // Smooth auto-transition to next slide if slideshow is playing or auto-advance is on!
      if (autoAdvanceSlideRef.current || isPlayingRef.current) {
        setIsTransitioningSlide(true);
        stepTimerRef.current = setTimeout(() => {
          setIsTransitioningSlide(false);
          if (!isCanceledRef.current) {
            goToNextSlide();
          }
        }, 1300); // 1.3s natural breath & transition
      }
      return;
    }

    const stepNum = Math.max(1, targetStepNumber);
    setCurrentStepIndex(stepNum);
    setIsSpeaking(true);
    setIsPaused(false);
    isCanceledRef.current = false;
    setIsTransitioningSlide(false);

    // Calculate progress based on step completion
    setProgress(Math.round(((stepNum - 1) / steps.length) * 100));

    if ('speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const sentenceText = steps[stepNum - 1];

    // 1. Try Studio Human Storyteller Voice (/api/tts) first for warm, direct-to-audience narration
    try {
      const cacheMap: Map<string, string> =
        (window as any).__guideAudioCache || ((window as any).__guideAudioCache = new Map());
      const cacheKey = `guide_v4_${currentSlideIndexRef.current}_${stepNum}_${sentenceText.slice(0, 40)}`;
      let dataUrl = cacheMap.get(cacheKey);

      if (!dataUrl && navigator.onLine) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: sentenceText,
            voice: '2761-Indigo',
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.audioData) {
            dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioData}`;
            cacheMap.set(cacheKey, dataUrl);
          }
        }
      }

      if (isCanceledRef.current) return;

      if (dataUrl) {
        const audio = new Audio(dataUrl);
        (window as any).__guideNarratorAudio = audio;
        audio.onplay = () => {
          setIsSpeaking(true);
          setMouthOpen(true);
        };
        audio.onended = () => {
          setMouthOpen(false);
          if (!isCanceledRef.current) {
            setProgress(Math.round((stepNum / steps.length) * 100));
            stepTimerRef.current = setTimeout(() => {
              if (!isCanceledRef.current) {
                speakStep(stepNum + 1);
              }
            }, 340);
          }
        };
        audio.onerror = () => {
          setMouthOpen(false);
          if (!isCanceledRef.current) {
            speakStep(stepNum + 1);
          }
        };
        await audio.play();
        return;
      }
    } catch {
      // Fallback to local Web Speech API below if studio endpoint is offline
    }

    if (isCanceledRef.current || !('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance(sentenceText);
    // Warm, conversational human storytelling pitch & cadence (never high-pitched robotic)
    utterance.pitch = stepNum % 2 === 0 ? 0.99 : 1.02;
    utterance.rate = 0.96;
    utterance.lang = 'id-ID';

    const voices = window.speechSynthesis.getVoices();
    const idVoices = voices.filter(
      (v) =>
        v.lang.toLowerCase().startsWith('id') ||
        v.lang.toLowerCase().includes('id-id') ||
        v.name.toLowerCase().includes('indonesia')
    );
    const preferredVoice =
      idVoices.find(
        (v) =>
          v.name.toLowerCase().includes('gadis') ||
          v.name.toLowerCase().includes('natural') ||
          v.name.toLowerCase().includes('neural') ||
          v.name.toLowerCase().includes('google')
      ) || idVoices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setMouthOpen(true);
    };

    utterance.onend = () => {
      setMouthOpen(false);
      if (!isCanceledRef.current) {
        setProgress(Math.round((stepNum / steps.length) * 100));
        // Natural breath pause between step sentences (350ms)
        stepTimerRef.current = setTimeout(() => {
          if (!isCanceledRef.current) {
            speakStep(stepNum + 1);
          }
        }, 350);
      }
    };

    utterance.onerror = (e) => {
      setMouthOpen(false);
      if (e.error !== 'interrupted' && e.error !== 'canceled' && !isCanceledRef.current) {
        stepTimerRef.current = setTimeout(() => {
          if (!isCanceledRef.current) {
            speakStep(stepNum + 1);
          }
        }, 350);
      } else {
        setIsSpeaking(false);
      }
    };

    activeUtterancesRef.current = [utterance];

    // Chrome 14-second pause bug workaround
    if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
    heartbeatTimerRef.current = setInterval(() => {
      if (window.speechSynthesis && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 7000);

    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeaking = () => {
    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    const activeAudio = (window as any).__guideNarratorAudio as HTMLAudioElement | null;
    if (activeAudio && !activeAudio.paused) {
      activeAudio.pause();
      setIsPaused(true);
      setIsSpeaking(false);
      setMouthOpen(false);
      return;
    }
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsSpeaking(false);
      setMouthOpen(false);
    }
  };

  const resumeSpeaking = () => {
    const activeAudio = (window as any).__guideNarratorAudio as HTMLAudioElement | null;
    if (activeAudio && isPaused) {
      activeAudio.play().catch(() => {});
      setIsPaused(false);
      setIsSpeaking(true);
      setMouthOpen(true);
      return;
    }
    if ('speechSynthesis' in window && isPaused && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      setMouthOpen(true);
    } else {
      speakStep(currentStepIndex || 1);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < currentSteps.length) {
      speakStep(currentStepIndex + 1);
    } else {
      goToNextSlide();
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 1) {
      speakStep(currentStepIndex - 1);
    } else {
      goToPrevSlide();
    }
  };

  const goToNextSlide = () => {
    stopSpeaking();
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const goToPrevSlide = () => {
    stopSpeaking();
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Synchronize Slide Change with Clean Step-by-Step Speech Initiation
  useEffect(() => {
    currentSlideIndexRef.current = currentSlideIndex;
    stopSpeaking();
    setCurrentStepIndex(1);
    setProgress(0);

    if (isAutoSpeechEnabled && soundEnabled && activeTabMode === 'PPT') {
      const timer = setTimeout(() => {
        playCuteChime();
        speakStep(1);
      }, 400);
      return () => {
        clearTimeout(timer);
        stopSpeaking();
      };
    }
  }, [currentSlideIndex, isAutoSpeechEnabled, soundEnabled, activeTabMode]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Synchronize Slideshow Auto-play with Speech
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      if (soundEnabled && !isSpeaking && !isPaused) {
        speakStep(currentStepIndex || 1);
      }
    }
  }, [isPlaying]);

  // Fallback timer ONLY when sound is disabled or speech synthesis is not supported
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && (!soundEnabled || !('speechSynthesis' in window))) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            goToNextSlide();
            return 0;
          }
          return prev + 100 / (autoPlayIntervalSec * 10);
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, soundEnabled, autoPlayIntervalSec, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        goToNextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        goToPrevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'Home') {
        setCurrentSlideIndex(0);
        setProgress(0);
      } else if (e.key === 'End') {
        setCurrentSlideIndex(slides.length - 1);
        setProgress(0);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides.length]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const currentSlide = slides[currentSlideIndex];
  const IconComponent = currentSlide.icon;

  // Render Simulator Widget for the Right Column
  const renderInteractiveWidget = () => {
    switch (currentSlide.interactiveType) {
      case 'overview':
        return (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-bold">Pilih Node Arsitektur:</span>
              <span className="text-indigo-400 font-mono text-[10px]">Klik Node 1-4</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-bold">
              {['Storage Vault', 'KaTeX Math', 'Audio TTS', 'Anti-Curang'].map((node, nIdx) => (
                <button
                  key={nIdx}
                  type="button"
                  onClick={() => setDemoArchNode(nIdx)}
                  className={`p-2 rounded-xl border transition text-center cursor-pointer ${
                    demoArchNode === nIdx
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {node}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
              {demoArchNode === 0 && '💾 Storage Vault: Menyimpan bank soal, kunci jawaban, dan status sesi siswa secara aman di penyimpanan peramban lokal tanpa ketergantungan server luar.'}
              {demoArchNode === 1 && '📐 KaTeX Math: Merender persamaan matematika, pecahan, aljabar, dan integral dalam format vektor definisi tinggi tanpa gambar pecah.'}
              {demoArchNode === 2 && '🔊 Audio TTS: Membacakan naskah soal secara lisan dengan suara jernih ramah disabilitas netra dan hambatan membaca.'}
              {demoArchNode === 3 && '🛡️ Anti-Curang: Memantau status fullscreen dan perpindahan tab jendela secara real-time dengan auto-lockout 3x pelanggaran.'}
            </div>
          </div>
        );

      case 'workflow':
        return (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-bold">Tahap Pelaksanaan:</span>
              <span className="text-amber-400 font-mono text-[10px]">Langkah {demoWorkflowStep} / 5</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDemoWorkflowStep(st)}
                  className={`flex-1 py-1.5 rounded-xl font-bold text-[10.5px] transition cursor-pointer ${
                    demoWorkflowStep === st
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  Step {st}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
              {demoWorkflowStep === 1 && '1. Penyiapan Bank Soal: Guru menyusun butir soal mandiri, menggunakan bantuan AI Gemini, atau mengimpor dari berkas Excel.'}
              {demoWorkflowStep === 2 && '2. Cetak Kartu Fisik: Admin mencetak kartu ujian format KTP 85,6x54 mm lengkap dengan pasfoto dan KOP sekolah.'}
              {demoWorkflowStep === 3 && '3. Rilis Token: Proktor merilis token rahasia di ruang ujian yang otomatis muncul di kanan atas login siswa.'}
              {demoWorkflowStep === 4 && '4. Sesi Ujian Siswa: Siswa mengerjakan ujian dalam mode layar penuh yang diawasi sensor anti-curang.'}
              {demoWorkflowStep === 5 && '5. Rekap Nilai: Unduh rekapitulasi nilai instan ke format Excel dan cetak berita acara resmi.'}
            </div>
          </div>
        );

      case 'token':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={demoToken}
                onChange={(e) => setDemoToken(e.target.value.toUpperCase())}
                maxLength={8}
                className="flex-1 bg-slate-950 border border-amber-500/50 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-amber-300 uppercase outline-none"
              />
              <button
                type="button"
                onClick={() => setDemoToken('ASESMEN' + Math.floor(Math.random() * 90 + 10))}
                className="px-3 py-1.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold cursor-pointer transition"
              >
                Acak Token
              </button>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-[10.5px] text-slate-400 font-bold">Kanan Atas Siswa:</span>
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/40 px-3 py-1 rounded-xl animate-pulse">
                <Shield className="w-4 h-4 text-amber-400" />
                <div className="text-right leading-tight">
                  <span className="block text-[8px] font-bold text-amber-300 uppercase">
                    Kode dari Proktor
                  </span>
                  <span className="font-mono text-xs font-black text-amber-300 tracking-wider">
                    {demoToken || 'KOSONG'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'login':
        return (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={demoLoginNumber}
                onChange={(e) => setDemoLoginNumber(e.target.value)}
                placeholder="Nomor Peserta"
                className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono"
              />
              <input
                type="text"
                value={demoLoginName}
                onChange={(e) => setDemoLoginName(e.target.value)}
                placeholder="Nama Siswa"
                className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10.5px] text-slate-400">Status Validasi Akun:</span>
              <span className="text-[10.5px] font-bold font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {demoLoginNumber === '2026-001' ? 'TERDAFTAR (SIAP UJIAN)' : 'DATA SESUAI BASIS DATA'}
              </span>
            </div>
          </div>
        );

      case 'katex':
        return (
          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-indigo-400 font-mono block">
                Preview Formula Vektor KaTeX:
              </span>
              <div className="text-sm sm:text-base font-mono font-bold text-amber-300 py-1">
                x = [-b ± √(b² - 4ac)] / (2a)
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                LaTeX: <code className="text-pink-400">{demoKaTeXPreview}</code>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDemoKaTeXPreview('\\int_{0}^{\\infty} e^{-x^2} dx')}
                className="flex-1 py-1.5 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[10.5px] font-bold cursor-pointer"
              >
                Integral
              </button>
              <button
                type="button"
                onClick={() => setDemoKaTeXPreview('c = \\sqrt{a^2 + b^2}')}
                className="flex-1 py-1.5 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[10.5px] font-bold cursor-pointer"
              >
                Pythagoras
              </button>
            </div>
          </div>
        );

      case 'anticheat':
        return (
          <div className="space-y-2 text-xs">
            <div
              className={`text-center py-2 px-3 rounded-xl border font-bold text-xs ${
                demoCheatAttempts === 0
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : demoCheatAttempts === 1
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : demoCheatAttempts === 2
                  ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                  : 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
              }`}
            >
              {demoCheatAttempts === 0 && 'AMAN (0 / 3 Pelanggaran)'}
              {demoCheatAttempts === 1 && 'PERINGATAN 1 (Peringatan Awal)'}
              {demoCheatAttempts === 2 && 'PERINGATAN 2 (Peringatan Keras!)'}
              {demoCheatAttempts >= 3 && 'TERKUNCI_CURANG (Ujian Ditutup)'}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDemoCheatAttempts((a) => Math.min(3, a + 1))}
                className="flex-1 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/40 text-rose-300 border border-rose-500/40 text-xs font-bold cursor-pointer transition"
              >
                + Uji Pelanggaran
              </button>
              <button
                type="button"
                onClick={() => setDemoCheatAttempts(0)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition"
              >
                Reset
              </button>
            </div>
          </div>
        );

      case 'question_types':
        return (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]">
              {['Pilihan Ganda', 'Ganda Kompleks', 'Benar / Salah', 'Menjodohkan'].map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDemoActiveQuestionType(idx)}
                  className={`p-1.5 rounded-xl font-bold border transition text-center cursor-pointer ${
                    demoActiveQuestionType === idx
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {idx + 1}. {t}
                </button>
              ))}
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
              {demoActiveQuestionType === 0 && '🔘 Radio Button bulat: Memilih 1 opsi benar A-E.'}
              {demoActiveQuestionType === 1 && '☑️ Checkbox kotak: Siswa mencentang banyak opsi benar.'}
              {demoActiveQuestionType === 2 && '⚖️ Matriks Pernyataan: Memilih Benar atau Salah tiap baris.'}
              {demoActiveQuestionType === 3 && '🔗 Menjodohkan: Menghubungkan premis kiri ke respon kanan.'}
            </div>
          </div>
        );

      case 'ai_excel':
        return (
          <div className="space-y-2 text-xs">
            <div className="flex gap-2">
              <input
                type="text"
                value={demoAiPrompt}
                onChange={(e) => setDemoAiPrompt(e.target.value)}
                placeholder="Topik materi ujian..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => setDemoAiPrompt('Literasi Sains SMP')}
                className="px-2.5 py-1.5 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[10.5px] font-bold cursor-pointer"
              >
                Contoh
              </button>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
              <span>Format Impor: <strong>.xlsx Excel</strong></span>
              <span className="text-emerald-400 font-bold">100% Siap Olah</span>
            </div>
          </div>
        );

      case 'card':
        return (
          <div className="space-y-2">
            <div className="w-full max-w-sm mx-auto aspect-[85.6/54] bg-white text-slate-900 rounded-xl border border-slate-950 p-2.5 shadow-lg flex flex-col justify-between">
              <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-1 rounded text-center">
                <div className="text-[7px] font-black text-amber-300 uppercase">
                  PENILAIAN ASESMEN CBT
                </div>
                <div className="text-[8px] font-black uppercase truncate">
                  {schoolName}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-12 bg-slate-200 border border-slate-400 rounded flex items-center justify-center text-[7px] font-bold text-slate-600">
                  FOTO 2×3
                </div>
                <div className="text-[8.5px] space-y-0.5 leading-tight">
                  <div><span className="font-bold">No:</span> 2026-001</div>
                  <div><span className="font-bold">Nama:</span> AHMAD FAUZAN</div>
                  <div><span className="font-bold">Kelas:</span> IX-A (SMP)</div>
                </div>
              </div>
              <div className="text-[7px] font-bold text-slate-500 flex justify-between border-t pt-0.5">
                <span>Ukuran KTP: 85.6 × 54 mm</span>
                <span className="text-indigo-700 font-extrabold">RESMI</span>
              </div>
            </div>
          </div>
        );

      case 'proctor':
        return (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[11px] text-slate-300">Siswa Terkunci Curang:</span>
              <span className="font-mono font-bold text-amber-400 text-xs">
                {demoProctorLockedCount} Siswa
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDemoProctorLockedCount(0)}
                className="flex-1 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold cursor-pointer"
              >
                Buka Kunci Semua
              </button>
              <button
                type="button"
                onClick={() => setDemoProctorLockedCount(2)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-[11px] font-bold cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        );

      case 'results':
        return (
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Skor Ujian Siswa:</span>
              <span className="font-mono font-black text-emerald-400 text-sm">
                {demoScoreStudent} / 100
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDemoScoreStudent(Math.floor(Math.random() * 25 + 75))}
                className="flex-1 py-1.5 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold cursor-pointer"
              >
                Hitung Ulang Skor
              </button>
              <div className="p-1 px-2.5 rounded-xl bg-slate-900 text-slate-400 font-mono text-[10.5px] flex items-center">
                Format .xlsx
              </div>
            </div>
          </div>
        );

      case 'faq':
      default:
        return (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-pink-300 space-y-1">
              <span className="font-bold text-white block">
                Ucapan Salam Penutup & Terimakasih:
              </span>
              <p className="text-[10.5px] text-slate-300 leading-snug">
                Alhamdulillah! Seluruh panduan telah selesai dipelajari. Terima kasih banyak atas dedikasi Kakak Proktor dan Guru!
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden transition-all duration-300 relative ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none' : 'min-h-[850px]'
      }`}
    >
      {/* ========================================================================= */}
      {/* 1. TOP FUTURISTIC HUD CONTROL BAR                                         */}
      {/* ========================================================================= */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3 shrink-0 z-20">
        {/* Left Branding */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-950/50 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Presentation className="w-4 h-4 text-pink-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-black text-white tracking-wide uppercase">
                Buku Panduan Interaktif CBT
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-xs sm:max-w-md">
              {schoolName} • Penjelasan Lengkap Tanpa Terpotong
            </p>
          </div>
        </div>

        {/* Center Mode Switch */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTabMode('PPT')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer ${
              activeTabMode === 'PPT'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Slide PPT</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTabMode('TEXT_MANUAL')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer ${
              activeTabMode === 'TEXT_MANUAL'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Buku Manual Lengkap</span>
          </button>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            title={soundEnabled ? 'Suara narasi aktif' : 'Suara narasi nonaktif'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            title="Layar Penuh (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-400" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {onBackToOverview && (
            <button
              type="button"
              onClick={onBackToOverview}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
            >
              Kembali
            </button>
          )}
        </div>
      </header>

      {/* Auto-play progress line */}
      <div className="w-full h-1 bg-slate-900 overflow-hidden relative z-10">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN SLIDE PRESENTATION ARENA                                          */}
      {/* ========================================================================= */}
      {activeTabMode === 'PPT' ? (
        <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 md:p-8 relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900/60 to-slate-950">
          {/* Cyber Decorative Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

          {/* Ambient Lighting Orbs */}
          <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Slide Header: Chapter & Tag */}
          <div className="relative z-10 flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase bg-indigo-950/40 border border-indigo-800/60 px-3 py-1 rounded-full">
                {currentSlide.chapter}
              </span>
              <span className={`text-[10px] sm:text-xs font-extrabold uppercase px-2.5 py-1 rounded-full bg-gradient-to-r ${currentSlide.badgeColor} text-white shadow-sm`}>
                {currentSlide.tag}
              </span>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono font-black text-slate-400">
                SLIDE <span className="text-white text-sm">{currentSlideIndex + 1}</span> / {slides.length}
              </span>
            </div>
          </div>

          {/* Slide Title & Subtitle */}
          <div className="relative z-10 space-y-1.5 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-inner flex items-center justify-center shrink-0">
                <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-pink-400" />
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                {currentSlide.title}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-4xl pl-1 sm:pl-15">
              {currentSlide.subtitle}
            </p>
          </div>

          {/* ========================================================================= */}
          {/* TAMPILAN BERDAMPINGAN: CHARAKTER DI KIRI & VISUAL MATERI TEPAT DI KANAN   */}
          {/* ========================================================================= */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 mb-5 flex-1 items-stretch">
            {/* --------------------------------------------------------------------- */}
            {/* KOLOM KIRI: CHARAKTER AOI-CHAN PRAMUGARI FULL BODY MENUNJUK KE KANAN  */}
            {/* --------------------------------------------------------------------- */}
            <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-indigo-800/50 shadow-2xl relative overflow-hidden backdrop-blur-md">
              {/* Header Box Pemandu */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 z-10">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    {isSpeaking && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                        isSpeaking ? 'bg-pink-500' : 'bg-emerald-400'
                      }`}
                    />
                  </span>
                  <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    Presentasi Panduan CBT
                  </span>
                </div>
              </div>

              {/* Full Body Character with Natural Pointing Motion */}
              <div className="flex-1 flex items-center justify-center my-2">
                <FullBodyPramugari
                  currentSlideIndex={currentSlideIndex}
                  isSpeaking={isSpeaking}
                  eyeBlink={eyeBlink}
                  mouthOpen={mouthOpen}
                  schoolName={schoolName}
                />
              </div>

              {/* Anti-Cutoff Step-by-Step Audio Engine Controls */}
              <div className="border-t border-slate-800 pt-3 flex flex-col gap-2.5 z-10">
                {/* Transition Banner if advancing slide */}
                {isTransitioningSlide && (
                  <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600/30 to-indigo-600/30 border border-pink-500/50 text-[10.5px] font-bold text-pink-200 flex items-center justify-center gap-1.5 animate-pulse">
                    <span>Lanjut ke Slide {((currentSlideIndex + 1) % slides.length) + 1} tanpa jeda...</span>
                  </div>
                )}

                {/* Step Navigation Pill HUD */}
                <div className="flex items-center justify-between bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-slate-800 text-[10.5px]">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
                    <span>Langkah <span className="text-pink-300 font-black">{currentStepIndex}</span> / {currentSteps.length}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      disabled={currentStepIndex <= 1 && currentSlideIndex <= 0}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 text-[10px] font-bold cursor-pointer transition"
                      title="Langkah Sebelumnya"
                    >
                      ◄ Lalu
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-2 py-0.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold cursor-pointer transition shadow"
                      title="Langkah Selanjutnya"
                    >
                      Lanjut ►
                    </button>
                  </div>
                </div>

                {/* Segmented Step Progress Dots */}
                <div className="flex items-center gap-1 w-full px-0.5">
                  {currentSteps.map((_, sIdx) => {
                    const stepNum = sIdx + 1;
                    const isActive = currentStepIndex === stepNum;
                    const isPast = currentStepIndex > stepNum;
                    return (
                      <div
                        key={sIdx}
                        onClick={() => speakStep(stepNum)}
                        className={`h-1.5 rounded-full flex-1 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-pink-500 to-indigo-500 shadow-sm shadow-pink-500/50 scale-y-125'
                            : isPast
                            ? 'bg-emerald-500/70'
                            : 'bg-slate-800 hover:bg-slate-700'
                        }`}
                        title={`Klik untuk mendengarkan Langkah ${stepNum}`}
                      />
                    );
                  })}
                </div>

                {/* Status Indicator & Auto Switches */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1 text-pink-300 truncate max-w-[170px]">
                    <Radio className="w-3 h-3 text-pink-400 shrink-0" />
                    {isSpeaking ? (
                      <span className="truncate">Langkah {currentStepIndex} aktif</span>
                    ) : isPaused ? (
                      <span className="text-amber-300">Jeda narasi</span>
                    ) : (
                      <span>Siap membaca</span>
                    )}
                  </span>
                  <label className="flex items-center gap-1 cursor-pointer select-none text-[10px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={autoAdvanceSlide}
                      onChange={(e) => setAutoAdvanceSlide(e.target.checked)}
                      className="rounded accent-pink-500 cursor-pointer"
                    />
                    <span title="Otomatis melanjutkan ke slide berikutnya setelah semua langkah selesai dibacakan">Auto Slide</span>
                  </label>
                </div>

                {/* Buttons Controls */}
                <div className="flex items-center justify-between gap-1.5">
                  {isSpeaking ? (
                    <button
                      type="button"
                      onClick={pauseSpeaking}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Jeda</span>
                    </button>
                  ) : isPaused ? (
                    <button
                      type="button"
                      onClick={resumeSpeaking}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Lanjutkan</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => speakStep(currentStepIndex || 1)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-black transition flex items-center justify-center gap-1.5 shadow-lg shadow-pink-950/60 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-pink-200" />
                      <span>Putar Langkah Ini</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => speakStep(1)}
                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                    title="Ulangi dari Langkah 1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition cursor-pointer"
                      title="Hentikan suara"
                    >
                      Stop
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* KOLOM KANAN: VISUAL MATERI PANDUAN TEPAT DI SAMPING CHARAKTER         */}
            {/* --------------------------------------------------------------------- */}
            <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between space-y-4">
              {/* 1. Visual Simulator Interaktif (Diposisikan Di Atas Naskah Sesuai Permintaan) */}
              <div className="p-4 bg-slate-900/90 rounded-3xl border border-indigo-800/60 shadow-xl space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    Visual Aplikasi & Simulator Aktif: {currentSlide.title}
                  </span>
                  <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-bold">
                    SIMULATOR LIVE
                  </span>
                </div>
                {renderInteractiveWidget()}
              </div>

              {/* Posisi Tepat Di Atas Naskah: Petunjuk Arah Aoi-chan */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 via-pink-500/20 to-indigo-500/20 border border-emerald-400/60 shadow-lg shadow-emerald-950/40 backdrop-blur-md animate-pulse">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono font-black text-emerald-300 tracking-wider uppercase">
                    DITUNJUK LANGSUNG OLEH AOI-CHAN ➜
                  </span>
                </div>
                <span className="text-[10px] font-mono text-pink-300 bg-pink-950/50 px-3 py-1 rounded-full border border-pink-500/30 font-bold">
                  Papan Naskah & Simulator Terhubung
                </span>
              </div>

              {/* 2. Speech Bubble Penjelasan Lengkap (Step-by-Step Berurutan Tanpa Terputus) */}
              <div className="p-4 bg-slate-900/95 rounded-3xl border border-pink-500/40 shadow-xl relative backdrop-blur-md space-y-2.5">
                <div className="flex items-center justify-between border-b border-indigo-900/50 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white tracking-wide">
                      Naskah Panduan Step-by-Step (Dibacakan Lengkap Tanpa Terputus):
                    </span>
                  </div>
                  {isSpeaking ? (
                    <div className="flex items-center gap-1.5 bg-pink-500/10 border border-pink-500/30 px-2.5 py-0.5 rounded-full">
                      <span className="w-1.5 h-3 bg-pink-400 rounded-full animate-pulse" />
                      <span className="w-1.5 h-4 bg-purple-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-2 bg-indigo-400 rounded-full animate-pulse" />
                      <span className="text-[10px] font-mono text-pink-300 font-bold ml-1">
                        Langkah {currentStepIndex} / {currentSteps.length}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[9.5px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-bold">
                      Klik Setiap Langkah untuk Mendengarkan
                    </span>
                  )}
                </div>

                {/* Step by step list with visual highlighting */}
                <div className="space-y-2">
                  {currentSteps.map((stepText, sIdx) => {
                    const stepNum = sIdx + 1;
                    const isActive = currentStepIndex === stepNum && isSpeaking;
                    const isPast = currentStepIndex > stepNum;

                    return (
                      <div
                        key={sIdx}
                        onClick={() => speakStep(stepNum)}
                        className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                          isActive
                            ? 'bg-gradient-to-r from-pink-950/60 via-purple-950/40 to-slate-900 border-pink-500 shadow-lg shadow-pink-950/50 ring-1 ring-pink-500/50 scale-[1.01]'
                            : isPast
                            ? 'bg-slate-900/60 border-emerald-500/30 text-slate-300 hover:bg-slate-900'
                            : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900/70'
                        }`}
                      >
                        {/* Step Badge */}
                        <div className="shrink-0 mt-0.5">
                          {isActive ? (
                            <span className="flex items-center gap-1 text-[9.5px] font-black px-2 py-0.5 rounded-full bg-pink-500 text-white shadow animate-pulse">
                              <Volume2 className="w-3 h-3" />
                              Step {stepNum}
                            </span>
                          ) : isPast ? (
                            <span className="flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              <Check className="w-2.5 h-2.5" />
                              Step {stepNum}
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                              Step {stepNum}
                            </span>
                          )}
                        </div>

                        {/* Step Sentence Text */}
                        <p
                          className={`text-xs sm:text-[12.5px] leading-relaxed flex-1 ${
                            isActive ? 'text-white font-semibold' : 'text-slate-300'
                          }`}
                        >
                          {stepText}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] text-pink-300/90 border-t border-indigo-900/40">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{currentDialogue.tip}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Bab {currentSlideIndex + 1} / 12 • Total {currentSteps.length} Langkah
                  </span>
                </div>
              </div>

              {/* 3. Poin-Poin Inti Materi Panduan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {currentSlide.keyPoints.map((point, pIdx) => (
                  <div
                    key={pIdx}
                    className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition shadow space-y-1 relative group overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-pink-500 opacity-60 group-hover:opacity-100 transition-opacity" />
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{point.label}</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed pl-5">
                      {point.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* 4. Prosedur Teknis Detail & Rincian Pengoperasian */}
              <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-xs text-slate-300 space-y-1">
                <span className="text-[10.5px] font-mono uppercase tracking-wider font-extrabold text-indigo-400 block">
                  Prosedur Lengkap yang Dijelaskan oleh Aoi-chan:
                </span>
                <ul className="space-y-1 pl-4 list-disc text-slate-400 text-[11.5px]">
                  {currentSlide.detailedGuide.map((g, gIdx) => (
                    <li key={gIdx} className="leading-snug">{g}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 3. BOTTOM SLIDESHOW CONTROLLER & TIMELINE BAR                             */}
          {/* ========================================================================= */}
          <footer className="hidden relative z-10 pt-3 border-t border-slate-800/80 flex-col sm:flex-row items-center justify-between gap-3">
            {/* Quick Slide Selector Pill Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setCurrentSlideIndex(idx);
                    setProgress(0);
                  }}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    currentSlideIndex === idx
                      ? 'w-8 bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 shadow-md shadow-pink-950'
                      : 'w-2.5 bg-slate-800 hover:bg-slate-700'
                  }`}
                  title={`Slide ${idx + 1}: ${s.title}`}
                />
              ))}
            </div>

            {/* Slideshow Transport Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToPrevSlide}
                className="p-2 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer shadow"
                title="Slide Sebelumnya (Panah Kiri)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-4 py-1.5 rounded-2xl font-black text-xs flex items-center gap-2 transition cursor-pointer shadow-lg ${
                  isPlaying
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/50 animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/50'
                }`}
                title="Mulai / Jeda Slideshow Otomatis (Spasi)"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Jeda PPT</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Putar PPT</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={goToNextSlide}
                className="p-2 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer shadow"
                title="Slide Berikutnya (Panah Kanan)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Interval Timer Setting */}
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Durasi:</span>
              <select
                value={autoPlayIntervalSec}
                onChange={(e) => setAutoPlayIntervalSec(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white outline-none cursor-pointer"
              >
                <option value={8}>8 Detik</option>
                <option value={12}>12 Detik (Standar)</option>
                <option value={16}>16 Detik</option>
                <option value={20}>20 Detik (Lengkap)</option>
              </select>
            </div>
          </footer>
        </div>
      ) : (
        /* ========================================================================= */
        /* 4. FULL TEXT MANUAL & READING BOOKLET MODE                                */
        /* ========================================================================= */
        <div className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8 max-w-5xl mx-auto">
          <div className="border-b border-slate-800 pb-6 text-center space-y-2">
            <span className="text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase">
              DOKUMENTASI LENGKAP PANDUAN PENGGUNA
            </span>
            <h1 className="text-2xl md:text-4xl font-black text-white">
              Buku Panduan Operasional Sistem CBT Mandiri
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl mx-auto">
              Pedoman lengkap langkah demi langkah untuk Administrator Sekolah, Proktor Ruang, Pengawas, Guru Mata Pelajaran, dan Peserta Didik dipandu Aoi-chan.
            </p>
          </div>

          <div className="space-y-8">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 hover:border-slate-700 transition shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-black text-indigo-400 px-2.5 py-1 rounded bg-indigo-950 border border-indigo-800">
                      BAB {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-lg font-black text-white">{s.title}</h3>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${s.badgeColor} text-white`}>
                    {s.tag}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-300">
                  {s.subtitle}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {s.keyPoints.map((kp, kIdx) => (
                    <div key={kIdx} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        {kp.label}
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {kp.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2 text-xs text-slate-300">
                  <span className="font-bold text-indigo-400 block font-mono uppercase text-[10px]">
                    Langkah Prosedur Detail:
                  </span>
                  <ul className="list-disc pl-5 space-y-1 text-slate-400 text-xs">
                    {s.detailedGuide.map((dg, dIdx) => (
                      <li key={dIdx}>{dg}</li>
                    ))}
                  </ul>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-amber-300 font-medium flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Catatan Proktor: {s.proTips}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
