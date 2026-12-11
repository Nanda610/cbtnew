import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Heart,
  MessageSquare,
  Flame,
  Radio,
  CheckCircle2,
  Award,
  GraduationCap,
  Eye,
  Wind,
  Activity,
  Settings2,
  Sliders,
  RotateCw,
  Layers,
  ChevronDown,
  ChevronUp,
  Camera,
  Upload,
  Image as ImageIcon,
  X,
  Check,
  RefreshCw,
  User,
  Loader2,
} from 'lucide-react';
import { convertImageToVectorSvg, playVectorConversionSound } from '../../lib/vectorizer';
import { RealisticAiHumanPresenter } from './RealisticAiHumanPresenter';
import { HijabAiStudentPresenter } from './HijabAiStudentPresenter';
import { TeacherSarahPresenter } from './TeacherSarahPresenter';
import { ProctorFajarPresenter } from './ProctorFajarPresenter';
import { StudentRianPresenter } from './StudentRianPresenter';

export interface AnimeDialogueItem {
  title: string;
  tag: string;
  pose: 'welcome' | 'pointing_high' | 'pointing_mid' | 'pointing_low' | 'caution' | 'card_present' | 'farewell';
  bubble: string;
  steps: string[];
  tip: string;
}

// 12 Comprehensive Full Guide Scripts dengan Langkah Step-by-Step Presisi
export const ANIME_GUIDE_DIALOGUES: AnimeDialogueItem[] = [
  // Slide 1 (Pembukaan Resmi & Overview Arsitektur)
  {
    title: 'Salam & Pengenalan Aoi-chan',
    tag: 'PEMBUKAAN RESMI',
    pose: 'welcome',
    bubble:
      "Assalamu'alaikum Warahmatullahi Wabarakatuh! Selamat datang Kakak Proktor dan Bapak Ibu Guru yang terhormat di Sistem CBT Penilaian Asesmen Mandiri. Saya Aoi-chan, siswi pramugari pemandu CBT Anda. Di sebelah kanan saya, Anda dapat melihat arsitektur lengkap aplikasi ini. Sistem ini berjalan client-side offline-first dengan kecepatan nol milidetik latensi, dilengkapi sensor keamanan anti-curang sentinel tiga ratus enam puluh derajat, serta mendukung lima model soal asesmen Kurikulum Merdeka. Mari kita pelajari setiap fiturnya dengan lengkap dan menyenangkan!",
    steps: [
      "Assalamu'alaikum Warahmatullahi Wabarakatuh! Selamat datang Kakak Proktor dan Bapak Ibu Guru yang terhormat di Sistem CBT Penilaian Asesmen Mandiri.",
      "Saya Aoi-chan, siswi pramugari pemandu CBT Anda yang akan memandu setiap langkah pengoperasian aplikasi ini secara jelas.",
      "Di sebelah kanan saya, Anda dapat melihat arsitektur lengkap aplikasi ini yang beroperasi secara offline-first dengan kecepatan respons nol milidetik latensi.",
      "Sistem ini dilengkapi sensor keamanan anti-curang Sentinel tiga ratus enam puluh derajat, serta mendukung lima model soal asesmen Kurikulum Merdeka.",
      "Mari kita pelajari setiap fiturnya dengan lengkap, bertahap, dan menyenangkan!"
    ],
    tip: 'Klik tombol Putar Narasi Lengkap kapan saja untuk mendengarkan Aoi-chan memandu!',
  },
  // Slide 2 (Alur Kerja Lengkap)
  {
    title: 'Langkah Alur Kerja Ujian',
    tag: 'WORKFLOW PROTOKOL',
    pose: 'pointing_mid',
    bubble:
      'Bismillah, silakan perhatikan bagan alur kerja terstruktur di sebelah kanan saya. Pelaksanaan ujian terdiri dari lima tahapan penting. Tahap pertama, Guru menyiapkan bank soal secara manual, dengan AI, atau impor Excel. Tahap kedua, Admin mencetak kartu fisik resmi format KTP delapan puluh lima koma enam kali lima puluh empat milimeter. Tahap ketiga, Proktor merilis token ujian di ruang kelas. Tahap keempat, siswa mengerjakan ujian dalam mode layar penuh yang diawasi sensor anti-curang. Dan tahap kelima, nilai terkoreksi otomatis serta berita acara dapat langsung diunduh.',
    steps: [
      "Bismillah, silakan perhatikan bagan alur kerja terstruktur di sebelah kanan saya.",
      "Pelaksanaan ujian sekolah terdiri dari lima tahapan penting dari persiapan hingga pelaporan.",
      "Tahap pertama: Guru menyiapkan bank soal secara manual, dengan AI Gemini, atau mengimpor berkas Excel resmi.",
      "Tahap kedua: Admin mencetak kartu fisik resmi peserta berukuran standar KTP delapan puluh lima koma enam kali lima puluh empat milimeter.",
      "Tahap ketiga: Proktor merilis token rahasia ujian di ruang kelas yang muncul di kanan atas login siswa.",
      "Tahap keempat: Siswa mengerjakan ujian dalam mode layar penuh yang diawasi sensor keamanan anti-curang.",
      "Tahap kelima: Nilai terkoreksi otomatis, rekapitulasi Excel, dan lembar berita acara resmi langsung siap diunduh."
    ],
    tip: 'Bagan di sebelah kanan memperlihatkan alur kerja terstruktur dari hulu ke hilir.',
  },
  // Slide 3 (Token Proktor Dinamis)
  {
    title: 'Sistem Token Dinamis',
    tag: 'KUNCI KEAMANAN',
    pose: 'pointing_high',
    bubble:
      'Silakan perhatikan panel di sebelah kanan mengenai sistem token dinamis. Token ujian ini merupakan kunci pengaman sesi yang dirilis langsung oleh Proktor di ruang ujian. Begitu dirilis, kode token otomatis muncul pada bilah navigasi kanan atas halaman login siswa. Siswa diwajibkan menyalin kode tersebut ke kolom isian token secara mandiri. Hal ini memastikan siswa tidak dapat membuka soal sebelum waktu resmi dimulai oleh Proktor.',
    steps: [
      "Silakan perhatikan panel simulator di sebelah kanan mengenai sistem token dinamis.",
      "Token ujian merupakan kunci pengaman sesi yang dirilis langsung oleh Proktor di ruang ujian.",
      "Begitu dirilis oleh Proktor, kode token otomatis muncul pada bilah navigasi sudut kanan atas halaman login siswa.",
      "Siswa diwajibkan menyalin atau mengetikkan kode token tersebut ke dalam kolom formulir login secara mandiri.",
      "Mekanisme ini memastikan tidak ada siswa yang dapat membuka naskah soal sebelum waktu resmi dimulai oleh Proktor."
    ],
    tip: 'Token di sebelah kanan memastikan keamanan sesi tanpa kebocoran soal sebelum waktu resmi.',
  },
  // Slide 4 (Login Siswa & Kredensial Resmi)
  {
    title: 'Prosedur Login Siswa',
    tag: 'KREDENSIAL RESMI',
    pose: 'pointing_mid',
    bubble:
      'Pada formulir login di sebelah kanan saya, peserta ujian memasukkan nomor peserta dan nama lengkap sesuai kartu ujian fisik. Sistem verifikasi ganda mencocokkan data secara cerdas dengan basis data sekolah. Siswa yang telah menyelesaikan ujian otomatis dicegah untuk login ulang, dan siswa yang terindikasi curang akan ditolak masuk dengan status terkunci sampai melapor ke meja proktor.',
    steps: [
      "Pada formulir login di sebelah kanan saya, peserta ujian memasukkan nomor peserta dan nama lengkap sesuai kartu ujian fisik.",
      "Sistem verifikasi ganda mencocokkan nomor dan nama secara cerdas dengan basis data peserta sekolah.",
      "Siswa yang telah menyelesaikan ujian otomatis dicegah untuk melakukan login ulang.",
      "Siswa yang terindikasi melanggar aturan anti-curang akan ditolak masuk dengan status Terkunci Curang sampai melapor ke meja Proktor."
    ],
    tip: 'Formulir di sebelah kanan memvalidasi keabsahan peserta ujian secara real-time.',
  },
  // Slide 5 (Ruang Ujian & Audio Disabilitas)
  {
    title: 'Fitur Inklusif & KaTeX',
    tag: 'RAMAH DISABILITAS',
    pose: 'pointing_low',
    bubble:
      'Perhatikan fitur inklusif ramah disabilitas di sebelah kanan saya. Setiap butir soal dilengkapi tombol audio Text-to-Speech untuk membacakan soal secara lisan, sangat membantu siswa berkebutuhan khusus. Selain itu, rumus matematika dirender menggunakan KaTeX LaTeX berdefinisi tinggi sehingga pecahan, matriks, dan akar kuadrat tampil sangat tajam tanpa gambar pecah. Siswa juga dapat menandai soal ragu-ragu dan memantau sisa waktu ujian.',
    steps: [
      "Perhatikan fitur inklusif ramah disabilitas di sebelah kanan saya.",
      "Setiap butir soal dilengkapi tombol audio Text-to-Speech untuk membacakan teks soal secara lisan bagi siswa berkebutuhan khusus.",
      "Rumus matematika dirender menggunakan KaTeX LaTeX berdefinisi tinggi sehingga pecahan, matriks, dan akar kuadrat tampil sangat tajam tanpa gambar pecah.",
      "Siswa juga dapat menandai soal ragu-ragu dan memantau sisa waktu ujian yang berjalan secara otomatis."
    ],
    tip: 'Di sebelah kanan Kakak dapat menguji coba pembacaan rumus matematika KaTeX presisi.',
  },
  // Slide 6 (Anti-Curang Sentinel 360°)
  {
    title: 'Sensor Anti-Curang Sentinel',
    tag: 'SISTEM KEAMANAN',
    pose: 'caution',
    bubble:
      'Mohon perhatian khusus pada prosedur keselamatan ujian di sebelah kanan! Sensor anti-curang Sentinel secara ketat mengawasi mode layar penuh. Jika siswa menekan tombol Alt Tab, membuka jendela lain, atau keluar dari layar penuh, sistem memberikan peringatan bertingkat. Pelanggaran pertama adalah peringatan awal, pelanggaran kedua adalah peringatan keras, dan pelanggaran ketiga akan mengunci akun secara total ke status Terkunci Curang. Ujian seketika dihentikan dan siswa wajib melapor ke meja Proktor.',
    steps: [
      "Mohon perhatian khusus pada prosedur keselamatan ujian di sebelah kanan!",
      "Sensor anti-curang Sentinel secara ketat mengawasi mode layar penuh selama sesi ujian berlangsung.",
      "Pelanggaran pertama saat siswa berpindah aplikasi atau mematikan fullscreen akan memunculkan peringatan awal.",
      "Pelanggaran kedua memberikan peringatan keras dan otomatis mencatat insiden ke log pengawasan Proktor.",
      "Pelanggaran ketiga seketika mengunci akun secara total ke status Terkunci Curang, menghentikan ujian, dan mewajibkan siswa melapor ke Proktor."
    ],
    tip: 'Panel di sebelah kanan mensimulasikan mekanisme 3 kali peringatan hingga auto-lockout.',
  },
  // Slide 7 (Bank Soal 5 Tipe Asesmen)
  {
    title: 'Variasi 5 Tipe Asesmen',
    tag: 'KURIKULUM MERDEKA',
    pose: 'pointing_mid',
    bubble:
      'Di sebelah kanan saya tertera lima model soal asesmen Kurikulum Merdeka. Pertama, Pilihan Ganda Tunggal dengan satu opsi benar. Kedua, Pilihan Ganda Kompleks di mana siswa dapat mencentang lebih dari satu jawaban benar. Ketiga, Benar atau Salah asosiatif dengan matriks pernyataan. Keempat, Menjodohkan premis interaktif dengan menarik garis ke jawaban yang tepat. Dan kelima, Esai uraian bebas yang dilengkapi kata kunci acuan penilaian.',
    steps: [
      "Di sebelah kanan saya tertera lima model soal asesmen Kurikulum Merdeka yang siap digunakan.",
      "Pertama, Pilihan Ganda Tunggal dengan satu opsi jawaban benar.",
      "Kedua, Pilihan Ganda Kompleks di mana siswa dapat mencentang lebih dari satu pilihan yang benar.",
      "Ketiga, Benar atau Salah asosiatif dengan matriks penilaian pernyataan stimulus.",
      "Keempat, Menjodohkan premis interaktif dengan menarik garis penghubung ke jawaban yang tepat.",
      "Kelima, Esai uraian bebas yang dilengkapi kata kunci acuan penilaian objektif."
    ],
    tip: 'Pilihlah salah satu tipe soal di panel sebelah kanan untuk melihat format visualnya.',
  },
  // Slide 8 (AI Gemini & Impor Excel)
  {
    title: 'Bantuan AI & Impor Excel',
    tag: 'OTOMATISASI CEPAT',
    pose: 'pointing_high',
    bubble:
      'Silakan perhatikan kemudahan pembuatan soal di sebelah kanan. Jika Kakak membutuhkan soal baru dengan cepat, fitur Generator AI Gemini dapat menyusun paket soal lengkap dengan stimulus bacaan dan kunci jawaban hanya dalam beberapa detik. Selain itu, Kakak dapat mengunggah ratusan butir soal sekaligus melalui berkas spreadsheet Excel berformat resmi, sehingga sangat menghemat waktu persiapan ujian sekolah.',
    steps: [
      "Silakan perhatikan kemudahan pembuatan paket bank soal di sebelah kanan.",
      "Fitur Generator AI Gemini dapat menyusun paket butir soal lengkap dengan stimulus bacaan dan kunci jawaban hanya dalam beberapa detik.",
      "Selain itu, Bapak Ibu Guru dapat mengunggah ratusan butir soal sekaligus melalui berkas spreadsheet Excel berformat resmi.",
      "Templat Excel resmi disediakan langsung untuk diunduh sehingga persiapan bank soal sekolah menjadi sangat cepat dan efisien."
    ],
    tip: 'Gunakan template Excel resmi di sebelah kanan untuk mempercepat pembuatan bank soal.',
  },
  // Slide 9 (Kartu Fisik KTP 85.6 x 54 mm)
  {
    title: 'Cetak Kartu Standar KTP',
    tag: 'DESAIN ELEGAN',
    pose: 'card_present',
    bubble:
      'Inilah fitur unggulan pencetakan kartu fisik di sebelah kanan saya. Kartu login siswa dicetak pas mengikuti dimensi standar internasional KTP delapan puluh lima koma enam kali lima puluh empat milimeter. Kartu dilengkapi pasfoto resmi dua kali tiga, KOP sekolah rata tengah di atas foto, tanda tangan dan stempel digital, serta watermark lambang Garuda resmi. Tersedia pilihan tata letak delapan atau sepuluh kartu per lembar A4 anti-terpotong.',
    steps: [
      "Inilah fitur unggulan pencetakan kartu fisik di sebelah kanan saya.",
      "Kartu login siswa dicetak presisi mengikuti dimensi standar internasional KTP delapan puluh lima koma enam kali lima puluh empat milimeter.",
      "Kartu dilengkapi pasfoto resmi dua kali tiga, KOP sekolah rata tengah di atas foto, tanda tangan, stempel digital, serta watermark lambang Garuda resmi.",
      "Tersedia pilihan tata letak delapan atau sepuluh kartu per lembar kertas A4 yang dijamin rapi dan anti-terpotong saat dipotong."
    ],
    tip: 'Kartu di sebelah kanan pas di saku siswa dan dicetak rapi 8 atau 10 kartu per lembar A4.',
  },
  // Slide 10 (Monitoring Meja Proktor)
  {
    title: 'Pusat Komando Meja Proktor',
    tag: 'PEMANTAUAN REAL-TIME',
    pose: 'pointing_mid',
    bubble:
      'Melalui pusat komando meja proktor di sebelah kanan, Kakak dapat memantau seluruh ruang ujian secara langsung. Tabel pemantauan menampilkan status setiap siswa, mulai dari Belum Ujian, Sedang Mengerjakan, Selesai, hingga Terkunci Curang. Jika komputer siswa mengalami kendala teknis atau listrik padam, Proktor dapat mereset sesi dalam satu klik untuk melanjutkan ujian tanpa menghapus jawaban yang telah tersimpan.',
    steps: [
      "Melalui pusat komando meja proktor di sebelah kanan, Kakak dapat memantau seluruh ruang ujian secara langsung.",
      "Tabel pemantauan menampilkan status real-time setiap siswa: Belum Ujian, Sedang Mengerjakan, Selesai, hingga Terkunci Curang.",
      "Jika komputer siswa mengalami kendala teknis atau listrik padam, Proktor dapat mereset sesi dalam satu klik cepat.",
      "Reset sesi ini memulihkan akses siswa untuk melanjutkan ujian tanpa menghapus jawaban yang telah tersimpan sebelumnya."
    ],
    tip: 'Konsol di sebelah kanan memungkinkan proktor memulihkan sesi ujian siswa dalam satu klik.',
  },
  // Slide 11 (Rekap Nilai & Analisis Butir Soal)
  {
    title: 'Rekap Nilai & Analisis',
    tag: 'PENILAIAN OTOMATIS',
    pose: 'pointing_mid',
    bubble:
      'Tepat setelah siswa mengakhiri ujian, sistem langsung menghitung nilai akhir secara otomatis pada skala nol sampai seratus. Di sebelah kanan saya, Kakak dapat melihat rekapitulasi nilai dan analisis tingkat kesukaran butir soal. Kakak dapat langsung mengunduh rekapitulasi lengkap ke format spreadsheet Excel dan mencetak lembar berita acara resmi serta daftar hadir untuk laporan dinas pendidikan.',
    steps: [
      "Tepat setelah siswa mengakhiri ujian, sistem langsung menghitung nilai akhir secara otomatis pada skala nol sampai seratus.",
      "Di sebelah kanan saya, Kakak dapat melihat rekapitulasi nilai dan analisis tingkat kesukaran butir soal secara mendalam.",
      "Seluruh data nilai dapat langsung diunduh ke format spreadsheet Excel untuk integrasi buku nilai rapor sekolah.",
      "Sistem juga menyediakan cetak lembar berita acara resmi dan daftar hadir ujian untuk laporan dinas pendidikan."
    ],
    tip: 'Data nilai di sebelah kanan sudah terformat rapi dan siap diimpor ke buku nilai rapor.',
  },
  // Slide 12 (Penutup & Salam Terimakasih)
  {
    title: 'Salam Penutup & Syukur',
    tag: 'PENUTUP & TERIMAKASIH',
    pose: 'farewell',
    bubble:
      "Alhamdulillahirabbil'alamin, seluruh materi panduan operasional pada papan sebelah kanan telah selesai saya presentasikan secara lengkap. Jika mengalami kendala teknis seperti printer terpotong atau audio belum diizinkan, silakan merujuk pada ringkasan solusi di sebelah kanan. Terima kasih banyak kepada Bapak Ibu Guru dan Kakak Proktor atas dedikasi dan perhatiannya. Semoga ujian asesmen di sekolah berjalan sukses, tertib, dan berkah. Wassalamu'alaikum Warahmatullahi Wabarakatuh!",
    steps: [
      "Alhamdulillahirabbil'alamin, seluruh materi panduan operasional pada papan sebelah kanan telah selesai dipelajari secara lengkap.",
      "Jika mengalami kendala teknis seperti konfigurasi printer atau izin audio peramban, silakan merujuk pada ringkasan solusi di sebelah kanan.",
      "Terima kasih banyak kepada Bapak Ibu Guru dan Kakak Proktor atas dedikasi dan perhatiannya yang luar biasa.",
      "Semoga pelaksanaan ujian asesmen di sekolah berjalan sukses, tertib, dan penuh keberkahan.",
      "Wassalamu'alaikum Warahmatullahi Wabarakatuh dan terima kasih banyak!"
    ],
    tip: 'Semoga sukses dan berkah untuk segenap proktor, guru, dan seluruh peserta didik!',
  },
];

// ========================================================================= //
// 1. FULL BODY ANIME CHARACTER COMPONENT (AOI-CHAN PRAMUGARI POISE)         //
//    DIPERBARUI DENGAN MODEL SHEET: DEPAN.PNG, SAMPING.PNG, BELAKANG.PNG    //
// ========================================================================= //
export type CharacterAngle = 'depan' | 'samping' | 'belakang';
export type CharacterPose = 'auto' | 'clasped' | 'pointing' | 'welcome' | 'tablet';
export type MotionSpeed = 'slow' | 'normal' | 'dynamic';

export interface FullBodyPramugariProps {
  currentSlideIndex: number;
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  schoolName: string;
  poseMode?: CharacterPose;
  motionSpeed?: MotionSpeed;
  enableBreath?: boolean;
  enableHairPhysics?: boolean;
  initialAngle?: CharacterAngle;
}

export const FullBodyPramugari: React.FC<FullBodyPramugariProps> = ({
  currentSlideIndex,
  isSpeaking,
  eyeBlink,
  mouthOpen,
  schoolName,
  poseMode: propPoseMode = 'auto',
  motionSpeed: propMotionSpeed = 'normal',
  enableBreath: propEnableBreath = true,
  enableHairPhysics: propEnableHairPhysics = true,
  initialAngle = 'depan',
}) => {
  const currentDialogue = ANIME_GUIDE_DIALOGUES[currentSlideIndex] || ANIME_GUIDE_DIALOGUES[0];

  // Interactive controls state for user customization
  const [activeAngle, setActiveAngle] = useState<CharacterAngle>(initialAngle);
  const [poseMode, setPoseMode] = useState<CharacterPose>(propPoseMode);
  const [motionSpeed, setMotionSpeed] = useState<MotionSpeed>(propMotionSpeed);
  const [enableBreath, setEnableBreath] = useState<boolean>(propEnableBreath);
  const [enableHairPhysics, setEnableHairPhysics] = useState<boolean>(propEnableHairPhysics);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Photo vs Vector model state (default to interactive vector anime character Aoi-chan)
  const [usePhotoModel, setUsePhotoModel] = useState<boolean>(() => {
    const saved = localStorage.getItem('aoi_use_photo_model');
    return saved === 'true'; // Default to false (vector anime character)
  });
  const [vectorSubMode, setVectorSubMode] = useState<
    'rig' | 'ai_hijab_student' | 'teacher_sarah' | 'proctor_fajar' | 'student_rian' | 'ai_human' | 'artwork'
  >(() => {
    const saved = localStorage.getItem('aoi_vector_submode');
    if (
      saved === 'rig' ||
      saved === 'ai_hijab_student' ||
      saved === 'teacher_sarah' ||
      saved === 'proctor_fajar' ||
      saved === 'student_rian' ||
      saved === 'ai_human' ||
      saved === 'artwork'
    ) {
      return saved as any;
    }
    return 'rig'; // Default Mode Lepas Kerudung (Aoi-chan Anime Seifuku)!
  });
  const [vectorArtworkUrl, setVectorArtworkUrl] = useState<string>(() => {
    return localStorage.getItem('aoi_vector_artwork_url') || '/Depan.svg';
  });
  const [customVectorUrl, setCustomVectorUrl] = useState<string | null>(() => {
    return localStorage.getItem('aoi_custom_vector_url') || null;
  });
  const [isConvertingVector, setIsConvertingVector] = useState<boolean>(false);
  const [showFacialOverlay, setShowFacialOverlay] = useState<boolean>(() => {
    const saved = localStorage.getItem('aoi_vector_facial_overlay');
    return saved !== null ? saved === 'true' : true;
  });
  const [showCharacterModal, setShowCharacterModal] = useState<boolean>(false);
  const [photoUrls, setPhotoUrls] = useState<{ [key in CharacterAngle]: string }>({
    depan: localStorage.getItem('aoi_photo_depan') || '/Depan.png',
    samping: localStorage.getItem('aoi_photo_samping') || '/Samping.png',
    belakang: localStorage.getItem('aoi_photo_belakang') || '/Belakang.png',
  });
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 4D Spatial Hologram & Mouse Parallax Gyro Tracking State
  const [tilt4D, setTilt4D] = useState<{ x: number; y: number; lightX: number; lightY: number }>({
    x: 0,
    y: 0,
    lightX: 50,
    lightY: 50,
  });
  const [enable4DEffect, setEnable4DEffect] = useState<boolean>(true);
  const card4DRef = useRef<HTMLDivElement>(null);

  const handleMouseMove4D = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable4DEffect || !card4DRef.current) return;
    const rect = card4DRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 14;
    const rotateX = -((y - centerY) / centerY) * 14;

    const lightX = (x / rect.width) * 100;
    const lightY = (y / rect.height) * 100;

    setTilt4D({ x: rotateX, y: rotateY, lightX, lightY });
  };

  const handleMouseLeave4D = () => {
    setTilt4D({ x: 0, y: 0, lightX: 50, lightY: 50 });
  };

  // Preset Model Karakter Pemandu Lengkap
  const CHARACTER_MODELS = [
    {
      id: 'rig',
      name: '🎀 Karakter Anime Aoi-chan (Wajah Chibi Cantik, Rambut Ikat & Postur Segar)',
      shortName: 'Aoi-chan (Rambut Ikat & Postur Segar)',
      badge: '🎀 Chibi Cantik & Rambut Ikat',
      desc: 'Karakter Anime Aoi-chan Seifuku dengan bentuk tubuh proporsional anggun, rambut diikat ke belakang rapi (ponytail), wajah 2D chibi cantik manis dengan mata berbinar amber, dan postur segar energik.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('rig');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'rig');
        } catch (_) {}
      },
    },
    {
      id: 'ai_hijab_student',
      name: '🧕 Avatar 2D Chibi Cantik AIRA (Kerudung Segi Empat Rapi)',
      shortName: 'AIRA Chibi (Kerudung Segi Empat)',
      badge: '🧕 2D Chibi Cantik & Lucu',
      desc: 'Avatar 2D wanita anime chibi cantik, imut & lucu berkerudung segi empat putih rapi tegak paripurna, mata berbinar permata zamrud besar dengan catchlight bintang, pipi merona kawaii blush, bibir sinkron audio, dan seragam resmi SMP Indonesia.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('ai_hijab_student');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'ai_hijab_student');
        } catch (_) {}
      },
    },
    {
      id: 'teacher_sarah',
      name: '👩‍🏫 AI Digital Human Ibu Guru Sarah, S.Pd. (Pengawas CBT)',
      shortName: 'Ibu Guru Sarah (Pengawas)',
      badge: '👩‍🏫 Guru Pengawas',
      desc: 'Pendidik wanita dewasa realistis (90% mirip manusia) berhijab modern anggun, blazer dinas resmi dengan ID Card Pengawas Ujian CBT, kacamata bingkai emas, kedipan mata alami, dan bimbingan hangat.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('teacher_sarah');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'teacher_sarah');
        } catch (_) {}
      },
    },
    {
      id: 'proctor_fajar',
      name: '👨‍💼 AI Digital Human Pak Fajar (Proktor IT & Teknisi CBT)',
      shortName: 'Pak Fajar (Proktor IT)',
      badge: '👨‍💼 Proktor CBT',
      desc: 'Pria muda profesional (90% mirip manusia nyata) berpenampilan rapi, kemeja & dasi formal, rompi teknisi & lanyard Proktor IT CBT, sigap memandu kelancaran sistem server ujian.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('proctor_fajar');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'proctor_fajar');
        } catch (_) {}
      },
    },
    {
      id: 'student_rian',
      name: '🧑‍🎓 AI Digital Human Rian (Siswa SMP Teladan Pemandu CBT)',
      shortName: 'Rian (Siswa SMP)',
      badge: '🧑‍🎓 Siswa SMP',
      desc: 'Siswa SMP putra teladan (90% mirip manusia) berseragam resmi SMP Indonesia putih-biru rapi, dasi SMP & badge OSIS, pemandu sebaya bersahabat untuk peserta ujian.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('student_rian');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'student_rian');
        } catch (_) {}
      },
    },
    {
      id: 'ai_human',
      name: '🤖 AI Digital Human Presenter Formal (Google Studio AI)',
      shortName: 'AI Presenter Formal',
      badge: '🤖 AI Human Presenter',
      desc: 'Karakter presenter virtual berwujud manusia nyata buatan AI Google Studio dengan blazer formal, anatomi realistis 90% manusia, kedipan mata, dan gerak bibir tersinkronisasi audio.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('ai_human');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'ai_human');
        } catch (_) {}
      },
    },
    ...(customVectorUrl
      ? [
          {
            id: 'vektor_custom_upload',
            name: '✨ Karakter Vektor Hasil Upload',
            shortName: 'Vektor Upload (Aktif)',
            badge: '⚡ Vektor Animasi',
            desc: 'Hasil konversi gambar otomatis ke vektor SVG dengan animasi gerak tubuh, nafas, dan gestur interaktif.',
            previewUrl: customVectorUrl,
            apply: () => {
              setUsePhotoModel(false);
              setVectorSubMode('artwork');
              setVectorArtworkUrl(customVectorUrl);
              setActiveAngle('depan');
              try {
                localStorage.setItem('aoi_use_photo_model', 'false');
                localStorage.setItem('aoi_vector_submode', 'artwork');
                localStorage.setItem('aoi_vector_artwork_url', customVectorUrl);
              } catch (_) {}
            },
          },
        ]
      : []),
    {
      id: 'vektor_animasi',
      name: 'Vektor Animasi Cel-Shaded',
      shortName: 'Vektor Animasi (Depan.svg)',
      badge: '✨ Vektor Animasi',
      desc: 'Gambar vektor anime berdefinisi tinggi, tajam, dan elegan.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('artwork');
        setVectorArtworkUrl('/Depan.svg');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'artwork');
          localStorage.setItem('aoi_vector_artwork_url', '/Depan.svg');
        } catch (_) {}
      },
    },
    {
      id: 'vektor_rig',
      name: 'Model Vektor Rig Interaktif',
      shortName: 'Rig Interaktif (Kedip & Bicara)',
      badge: '⚡ Rig Interaktif',
      desc: 'Animasi tubuh penuh dengan kedipan mata alami, nafas, dan gerak mulut bersuara real-time.',
      previewUrl: '/Depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('rig');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'rig');
        } catch (_) {}
      },
    },
    {
      id: 'foto_depan',
      name: 'Foto HD Asli (Depan.png)',
      shortName: 'Foto HD Depan',
      badge: '📸 Foto HD',
      desc: 'Model foto asli beresolusi tinggi tampak depan dengan pencahayaan panggung.',
      previewUrl: '/Depan.png',
      apply: () => {
        setUsePhotoModel(true);
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'true');
        } catch (_) {}
      },
    },
    {
      id: 'vektor_pramugari',
      name: 'Seragam Pramugari Resmi',
      shortName: 'Pramugari CBT Resmi',
      badge: '✈️ Pramugari CBT',
      desc: 'Seragam maskot resmi pemandu ujian asesmen CBT sekolah.',
      previewUrl: '/aoi_depan.svg',
      apply: () => {
        setUsePhotoModel(false);
        setVectorSubMode('artwork');
        setVectorArtworkUrl('/aoi_depan.svg');
        setActiveAngle('depan');
        try {
          localStorage.setItem('aoi_use_photo_model', 'false');
          localStorage.setItem('aoi_vector_submode', 'artwork');
          localStorage.setItem('aoi_vector_artwork_url', '/aoi_depan.svg');
        } catch (_) {}
      },
    },
    {
      id: 'foto_samping',
      name: 'Foto Model Samping (Samping.png)',
      shortName: 'Model Samping',
      badge: '🔄 Foto Samping',
      desc: 'Pose tampak samping 3D turnaround sudut 90 derajat.',
      previewUrl: '/Samping.png',
      apply: () => {
        setUsePhotoModel(true);
        setActiveAngle('samping');
        try {
          localStorage.setItem('aoi_use_photo_model', 'true');
        } catch (_) {}
      },
    },
    {
      id: 'foto_belakang',
      name: 'Foto Model Belakang (Belakang.png)',
      shortName: 'Model Belakang',
      badge: '🔁 Foto Belakang',
      desc: 'Pose tampak belakang 3D turnaround sudut 180 derajat.',
      previewUrl: '/Belakang.png',
      apply: () => {
        setUsePhotoModel(true);
        setActiveAngle('belakang');
        try {
          localStorage.setItem('aoi_use_photo_model', 'true');
        } catch (_) {}
      },
    },
  ];

  const getCurrentModelId = (): string => {
    if (usePhotoModel) {
      if (activeAngle === 'samping') return 'foto_samping';
      if (activeAngle === 'belakang') return 'foto_belakang';
      return 'foto_depan';
    }
    if (vectorSubMode === 'ai_hijab_student') return 'ai_hijab_student';
    if (vectorSubMode === 'teacher_sarah') return 'teacher_sarah';
    if (vectorSubMode === 'proctor_fajar') return 'proctor_fajar';
    if (vectorSubMode === 'student_rian') return 'student_rian';
    if (vectorSubMode === 'ai_human') return 'ai_human';
    if (vectorSubMode === 'rig') return 'vektor_rig';
    if (customVectorUrl && vectorArtworkUrl === customVectorUrl) return 'vektor_custom_upload';
    if (vectorArtworkUrl.includes('aoi_depan')) return 'vektor_pramugari';
    return 'vektor_animasi';
  };

  const cycleNextCharacterModel = () => {
    const currentId = getCurrentModelId();
    const currentIndex = CHARACTER_MODELS.findIndex((m) => m.id === currentId);
    const nextIndex = (currentIndex + 1) % CHARACTER_MODELS.length;
    const nextModel = CHARACTER_MODELS[nextIndex];
    nextModel.apply();
    setUploadFeedback(`✨ Karakter Aoi-chan diubah ke: ${nextModel.shortName}`);
    setTimeout(() => setUploadFeedback(null), 3000);
  };

  // Event listener untuk tombol ganti karakter dari luar komponen
  useEffect(() => {
    const handleOpenModal = () => setShowCharacterModal(true);
    const handleCycle = () => cycleNextCharacterModel();
    window.addEventListener('open-aoi-character-modal', handleOpenModal);
    window.addEventListener('cycle-aoi-character-model', handleCycle);
    return () => {
      window.removeEventListener('open-aoi-character-modal', handleOpenModal);
      window.removeEventListener('cycle-aoi-character-model', handleCycle);
    };
  }, [usePhotoModel, vectorSubMode, vectorArtworkUrl, customVectorUrl, activeAngle]);

  // Sync mascot photos with server
  useEffect(() => {
    fetch('/api/mascot-photos')
      .then((res) => res.json())
      .then((data) => {
        setPhotoUrls((prev) => ({
          depan: localStorage.getItem('aoi_photo_depan') || data.depan || prev.depan,
          samping: localStorage.getItem('aoi_photo_samping') || data.samping || prev.samping,
          belakang: localStorage.getItem('aoi_photo_belakang') || data.belakang || prev.belakang,
        }));
      })
      .catch(() => {});
  }, []);

  // Upload & Otomatis Konversi Langsung Gambar Menjadi Bentuk Vektor Animasi Aoi-chan
  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.svg')) {
      setUploadFeedback('⚠️ Berkas harus berupa format gambar (PNG, JPG, WebP, SVG)');
      setTimeout(() => setUploadFeedback(null), 3500);
      return;
    }

    setIsConvertingVector(true);
    setUploadFeedback('⚡ Mengonversi gambar menjadi Bentuk Vektor Animasi...');

    try {
      // 1. Konversi langsung menjadi vektor SVG (Cel-Shaded & Transparency Clean)
      const vectorSvgUrl = await convertImageToVectorSvg(file);

      // 2. Terapkan seketika ke model vektor animasi (BUKAN mode foto statis)
      setVectorArtworkUrl(vectorSvgUrl);
      setCustomVectorUrl(vectorSvgUrl);
      setUsePhotoModel(false); // Pastikan langsung beralih ke Mode Vektor!
      setVectorSubMode('artwork');
      setActiveAngle('depan');

      // 3. Simpan di local storage
      try {
        localStorage.setItem('aoi_use_photo_model', 'false');
        localStorage.setItem('aoi_vector_submode', 'artwork');
        localStorage.setItem('aoi_vector_artwork_url', vectorSvgUrl);
        localStorage.setItem('aoi_custom_vector_url', vectorSvgUrl);
      } catch (_) {}

      // 4. Mainkan audio chime konversi vektor
      playVectorConversionSound();

      // 5. Berikan feedback visual real-time
      setUploadFeedback('✨ Berhasil! Gambar otomatis menjadi Vektor Animasi & aktif bergerak!');
      setTimeout(() => setUploadFeedback(null), 4500);

      // 6. Sinkronisasi dengan server
      fetch('/api/upload-mascot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          angle: 'depan',
          dataUrl: vectorSvgUrl,
          isVector: true,
        }),
      }).catch(() => {});
    } catch (err) {
      console.error('Vector conversion error:', err);
      setUploadFeedback('⚠️ Gagal mengonversi gambar ke bentuk vektor');
      setTimeout(() => setUploadFeedback(null), 3000);
    } finally {
      setIsConvertingVector(false);
    }
  };

  const handleSelectPreset = (url: string, name: string, isVector = false) => {
    setPhotoUrls((prev) => ({
      ...prev,
      [activeAngle]: url,
    }));
    try {
      localStorage.setItem(`aoi_photo_${activeAngle}`, url);
    } catch (_) {}
    if (isVector || url.endsWith('.svg')) {
      setUsePhotoModel(false);
      setVectorSubMode('artwork');
      setVectorArtworkUrl(url);
      try {
        localStorage.setItem('aoi_use_photo_model', 'false');
        localStorage.setItem('aoi_vector_submode', 'artwork');
        localStorage.setItem('aoi_vector_artwork_url', url);
      } catch (_) {}
    } else {
      setUsePhotoModel(true);
      try { localStorage.setItem('aoi_use_photo_model', 'true'); } catch (_) {}
    }
    setUploadFeedback(`✅ Karakter "${name}" diterapkan!`);
    setTimeout(() => setUploadFeedback(null), 3000);
  };

  const handleResetCharacter = () => {
    const defaultUrls = {
      depan: '/Depan.png',
      samping: '/Samping.png',
      belakang: '/Belakang.png',
    };
    setPhotoUrls(defaultUrls);
    setCustomVectorUrl(null);
    setVectorArtworkUrl('/Depan.svg');
    try {
      localStorage.removeItem('aoi_photo_depan');
      localStorage.removeItem('aoi_photo_samping');
      localStorage.removeItem('aoi_photo_belakang');
      localStorage.removeItem('aoi_use_photo_model');
      localStorage.removeItem('aoi_vector_submode');
      localStorage.removeItem('aoi_vector_artwork_url');
      localStorage.removeItem('aoi_custom_vector_url');
    } catch (_) {}
    setUsePhotoModel(false); // Default: Model Vektor Animasi
    setVectorSubMode('rig');
    setUploadFeedback('✅ Model Vektor Animasi Aoi-chan diaktifkan');
    setTimeout(() => setUploadFeedback(null), 3000);
  };

  // Sync prop changes if updated from parent
  useEffect(() => {
    setPoseMode(propPoseMode);
  }, [propPoseMode]);

  useEffect(() => {
    setMotionSpeed(propMotionSpeed);
  }, [propMotionSpeed]);

  useEffect(() => {
    setEnableBreath(propEnableBreath);
  }, [propEnableBreath]);

  useEffect(() => {
    setEnableHairPhysics(propEnableHairPhysics);
  }, [propEnableHairPhysics]);

  // Determine active pose based on poseMode or slide context
  const activePose =
    poseMode === 'auto'
      ? currentDialogue.pose === 'welcome' || currentDialogue.pose === 'farewell'
        ? 'welcome'
        : currentDialogue.pose === 'caution'
        ? 'clasped'
        : 'pointing'
      : poseMode;

  // Animation speed timings
  const breathDuration =
    motionSpeed === 'slow' ? '4.8s' : motionSpeed === 'dynamic' ? '2.4s' : '3.6s';
  const armSwayDuration =
    motionSpeed === 'slow' ? '4.4s' : motionSpeed === 'dynamic' ? '2.2s' : '3.2s';
  const hairFloatDuration =
    motionSpeed === 'slow' ? '5.4s' : motionSpeed === 'dynamic' ? '2.8s' : '4.0s';
  const ribbonFlutterDuration =
    motionSpeed === 'slow' ? '3.8s' : motionSpeed === 'dynamic' ? '1.8s' : '2.6s';

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none py-1">
      {/* Ambient Holographic Light Beam from above */}
      <div className="absolute -top-4 w-52 sm:w-64 h-96 bg-gradient-to-b from-blue-500/15 via-indigo-500/10 to-transparent blur-2xl pointer-events-none" />

      {/* Futuristic Spotlight Ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-72 h-64 sm:h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Hidden file input for uploading custom character image */}
      <input
        id="aoi-character-file-input"
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />

      {/* SVG FULL BODY CHARACTER CANVAS WITH 4D SPATIAL TILT & PARALLAX */}
      <div
        ref={card4DRef}
        onMouseMove={handleMouseMove4D}
        onMouseLeave={handleMouseLeave4D}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          if (e.dataTransfer.files?.[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
          }
        }}
        className={`relative w-full max-w-[280px] sm:max-w-[320px] h-[340px] sm:h-[390px] md:h-[430px] flex items-center justify-center transition-all group cursor-crosshair ${
          isDragOver ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 rounded-2xl' : ''
        }`}
        style={{
          perspective: '1200px',
        }}
      >
        {/* 4D Volumetric Hologram Aura Glow Background */}
        {enable4DEffect && (
          <div
            className="absolute inset-0 rounded-3xl pointer-events-none transition-all duration-300 opacity-80 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle at ${tilt4D.lightX}% ${tilt4D.lightY}%, rgba(56, 189, 248, 0.35) 0%, rgba(168, 85, 247, 0.18) 45%, transparent 75%)`,
              filter: 'blur(20px)',
            }}
          />
        )}

        {/* 4D Floating Light Particles */}
        {enable4DEffect && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute top-1/4 left-8 w-2 h-2 rounded-full bg-cyan-400 opacity-80 animate-ping" />
            <div className="absolute bottom-1/3 right-6 w-2.5 h-2.5 rounded-full bg-pink-400 opacity-70 animate-bounce" />
            <div className="absolute top-1/2 right-10 w-1.5 h-1.5 rounded-full bg-purple-300 opacity-90 animate-pulse" />
          </div>
        )}

        {/* 4D Spatial HUD Badge Indicator */}
        <div className="absolute top-2 right-2 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-cyan-500/40 text-cyan-300 text-[9.5px] font-mono font-bold shadow-xl backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span>4D Spatial Gyro</span>
        </div>

        {/* Drag and Drop Overlay Feedback */}
        {isDragOver && (
          <div className="absolute inset-0 z-30 bg-blue-950/90 border-2 border-dashed border-cyan-400 rounded-2xl flex flex-col items-center justify-center p-3 text-center backdrop-blur-sm pointer-events-none animate-pulse">
            <Upload className="w-8 h-8 text-cyan-300 animate-bounce mb-1" />
            <p className="text-white text-xs font-bold">Lepaskan Berkas Foto {activeAngle === 'depan' ? 'Depan.png' : activeAngle === 'samping' ? 'Samping.png' : 'Belakang.png'}</p>
            <p className="text-cyan-200 text-[10px]">Terapkan sebagai karakter sekarang</p>
          </div>
        )}

        {/* Upload Success Feedback Pill */}
        {uploadFeedback && (
          <div className="absolute top-2 z-30 px-3 py-1 bg-emerald-950/95 border border-emerald-400/70 rounded-full text-emerald-200 text-[10px] font-bold shadow-xl animate-in fade-in flex items-center gap-1.5 pointer-events-none">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>{uploadFeedback}</span>
          </div>
        )}

        <svg
          viewBox="0 0 280 490"
          className="w-full h-full drop-shadow-2xl overflow-visible transition-transform duration-200 ease-out transform-gpu"
          style={{
            transform: enable4DEffect
              ? `rotateX(${tilt4D.x}deg) rotateY(${tilt4D.y}deg) translateZ(12px)`
              : 'none',
            transformStyle: 'preserve-3d',
            filter: isSpeaking
              ? 'drop-shadow(0 0 22px rgba(56, 189, 248, 0.65)) drop-shadow(0 0 10px rgba(236, 72, 153, 0.4))'
              : 'drop-shadow(0 0 16px rgba(99, 102, 241, 0.35))',
          }}
        >
          <defs>
            {/* Hologram Floor Podium */}
            <radialGradient id="hologramPodium" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.45" />
              <stop offset="85%" stopColor="#1e1b4b" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>

            {/* Sailor Uniform Navy Color (Exact match to uploaded model sheet) */}
            <linearGradient id="sailorNavyBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="60%" stopColor="#172554" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            {/* Chestnut Brown Hair (Exact match to uploaded model sheet) */}
            <linearGradient id="chestnutHair" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6c3e23" />
              <stop offset="30%" stopColor="#552f19" />
              <stop offset="75%" stopColor="#3f2111" />
              <stop offset="100%" stopColor="#291409" />
            </linearGradient>

            {/* Hair Highlight Sheen Arc */}
            <linearGradient id="hairSheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#552f19" stopOpacity="0" />
              <stop offset="50%" stopColor="#b46e42" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#552f19" stopOpacity="0" />
            </linearGradient>

            {/* Sky Blue Ribbon (Exact match to hair clip and chest tie) */}
            <linearGradient id="skyBlueRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>

            {/* Skin Tone Soft Peach Anime */}
            <linearGradient id="animeSkin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff2eb" />
              <stop offset="100%" stopColor="#ffd8c2" />
            </linearGradient>

            {/* Brown Loafers (Exact match to model sheet) */}
            <linearGradient id="schoolLoafers" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="70%" stopColor="#2d1002" />
              <stop offset="100%" stopColor="#180700" />
            </linearGradient>

            {/* Pointing Laser Beam */}
            <linearGradient id="guidePointerBeam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#818cf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
            </linearGradient>

            {/* Elegant Headband Gradient (Bando Rambut Navy & Royal Blue Satin) */}
            <linearGradient id="headbandNavy" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="25%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="75%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>

            {/* Headband Edge Trim Gloss */}
            <linearGradient id="headbandTrim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.4" />
            </linearGradient>

            {/* Anime Luminous Iris Gradient for Direct Forward Gaze */}
            <radialGradient id="aoiIris" cx="50%" cy="42%" r="54%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="35%" stopColor="#d97706" />
              <stop offset="65%" stopColor="#92400e" />
              <stop offset="85%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#1e0c03" />
            </radialGradient>

            {/* Glowing Lower Crescent for Amber Anime Eyes */}
            <linearGradient id="aoiIrisCrescent" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#fbbf24" stopOpacity="0.75" />
              <stop offset="85%" stopColor="#d97706" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#92400e" stopOpacity="0" />
            </linearGradient>

            {/* Kawaii Chibi Cheek Blush */}
            <radialGradient id="aoiChibiBlush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb7185" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#f43f5e" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>

            {/* Ponytail Hair Silky Strands Texture */}
            <linearGradient id="straightHairSheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6c3e23" stopOpacity="0" />
              <stop offset="25%" stopColor="#d97706" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#fef08a" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#d97706" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6c3e23" stopOpacity="0" />
            </linearGradient>

            <style>{`
              @keyframes naturalBreathingMotion {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-3.2px) rotate(0.35deg); }
              }
              @keyframes aiHumanBreathing {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-3.2px) rotate(0.25deg); }
              }
              @keyframes naturalHairSway {
                0%, 100% { transform: rotate(0deg); }
                50% { transform: rotate(1.6deg) translateY(-0.8px); }
              }
              @keyframes ribbonFlutter {
                0%, 100% { transform: rotate(0deg) scaleX(1); }
                50% { transform: rotate(-3deg) scaleX(1.05); }
              }
              @keyframes claspedHandsBreathe {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-1.5px); }
              }
              @keyframes pramugariGuideArm {
                0%, 100% { transform: rotate(0deg); }
                50% { transform: rotate(-2.8deg); }
              }
              @keyframes pointerBeamPulse {
                0%, 100% { opacity: 0.45; transform: scaleX(0.96); }
                50% { opacity: 1; transform: scaleX(1.08); }
              }
              .char-body-motion {
                transform-origin: 114px 450px;
                animation: ${enableBreath ? `naturalBreathingMotion ${breathDuration} ease-in-out infinite` : 'none'};
              }
              .char-hair-motion {
                transform-origin: 114px 105px;
                animation: ${enableHairPhysics ? `naturalHairSway ${hairFloatDuration} ease-in-out infinite` : 'none'};
              }
              .char-ribbon-motion {
                transform-origin: 114px 186px;
                animation: ${enableHairPhysics ? `ribbonFlutter ${ribbonFlutterDuration} ease-in-out infinite` : 'none'};
              }
              .char-clasped-motion {
                transform-origin: 114px 270px;
                animation: claspedHandsBreathe ${breathDuration} ease-in-out infinite;
              }
              .char-guide-arm {
                transform-origin: 135px 165px;
                animation: pramugariGuideArm ${armSwayDuration} ease-in-out infinite;
              }
              .char-pointer-beam {
                transform-origin: 195px 170px;
                animation: pointerBeamPulse 2s ease-in-out infinite;
              }
            `}</style>
          </defs>

          {/* --------------------------------------------------------------- */}
          {/* A. HOLOGRAPHIC FLOOR PODIUM                                     */}
          {/* --------------------------------------------------------------- */}
          <g className="floor-podium">
            <ellipse cx="114" cy="462" rx="98" ry="20" fill="url(#hologramPodium)" />
            <ellipse
              cx="114"
              cy="462"
              rx="78"
              ry="14"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeDasharray="5 4"
              opacity="0.8"
            />
            <ellipse
              cx="114"
              cy="462"
              rx="54"
              ry="9.5"
              fill="none"
              stroke="#818cf8"
              strokeWidth="1.2"
              opacity="0.7"
            />
            {/* Guide directional arrow pointing right */}
            <path
              d="M172 460 L 192 460 L 187 456 M 192 460 L 187 464"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            {/* Floor shoe drop shadows */}
            <ellipse cx="98" cy="454" rx="14" ry="4.5" fill="#090d16" opacity="0.6" />
            <ellipse cx="130" cy="453" rx="14" ry="4.5" fill="#090d16" opacity="0.6" />
          </g>

          {/* =============================================================== */}
          {/* MODE FOTO GAMBAR: FOTO DEPAN.PNG SEBAGAI PENGGANTI KARAKTER    */}
          {/* =============================================================== */}
          {usePhotoModel ? (
            <g className="char-body-motion">
              {/* Floor shadow under photo character */}
              <ellipse cx="140" cy="452" rx="48" ry="7.5" fill="#090d16" opacity="0.65" />

              {/* Photo Image element replacing the vector character */}
              <image
                href={photoUrls[activeAngle] || (activeAngle === 'depan' ? '/Depan.png' : activeAngle === 'samping' ? '/Samping.png' : '/Belakang.png')}
                x="28"
                y="15"
                width="224"
                height="440"
                preserveAspectRatio="xMidYMid meet"
                className="drop-shadow-2xl"
              />

              {/* Presenter Laser Pointer Beam when pointing to slide */}
              {activePose === 'pointing' && (
                <g className="char-pointer-beam" transform="translate(198, 175)">
                  <line
                    x1="0"
                    y1="0"
                    x2="65"
                    y2="-18"
                    stroke="url(#guidePointerBeam)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="65" cy="-18" r="4" fill="#38bdf8" />
                  <circle cx="65" cy="-18" r="8" fill="#818cf8" opacity="0.45" />
                </g>
              )}

              {/* Speaking Voice Aura Wave */}
              {isSpeaking && (
                <g className="speaking-wave">
                  <circle cx="140" cy="98" r="44" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65">
                    <animate attributeName="r" values="36;48;36" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                </g>
              )}
            </g>
          ) : vectorSubMode === 'ai_hijab_student' ? (
            <HijabAiStudentPresenter
              isSpeaking={isSpeaking}
              eyeBlink={eyeBlink}
              mouthOpen={mouthOpen}
              activePose={activePose}
              schoolName={schoolName}
              enableBreath={enableBreath}
            />
          ) : vectorSubMode === 'teacher_sarah' ? (
            <TeacherSarahPresenter
              isSpeaking={isSpeaking}
              eyeBlink={eyeBlink}
              mouthOpen={mouthOpen}
              activePose={activePose}
              schoolName={schoolName}
              enableBreath={enableBreath}
            />
          ) : vectorSubMode === 'proctor_fajar' ? (
            <ProctorFajarPresenter
              isSpeaking={isSpeaking}
              eyeBlink={eyeBlink}
              mouthOpen={mouthOpen}
              activePose={activePose}
              schoolName={schoolName}
              enableBreath={enableBreath}
            />
          ) : vectorSubMode === 'student_rian' ? (
            <StudentRianPresenter
              isSpeaking={isSpeaking}
              eyeBlink={eyeBlink}
              mouthOpen={mouthOpen}
              activePose={activePose}
              schoolName={schoolName}
              enableBreath={enableBreath}
            />
          ) : vectorSubMode === 'ai_human' ? (
            <RealisticAiHumanPresenter
              isSpeaking={isSpeaking}
              eyeBlink={eyeBlink}
              mouthOpen={mouthOpen}
              activePose={activePose === 'tablet' ? 'pointing' : activePose}
              schoolName={schoolName}
              enableBreath={enableBreath}
            />
          ) : vectorSubMode === 'artwork' ? (
            <g className="char-body-motion">
                  {/* Hologram Floor Shadow */}
                  <ellipse cx="140" cy="452" rx="52" ry="8" fill="#090d16" opacity="0.65" />

                  {/* Animated Vector Artwork Element (Depan.svg / aoi_depan.svg / Uploaded Vector) */}
                  <image
                    href={vectorArtworkUrl || '/Depan.svg'}
                    x="28"
                    y="15"
                    width="224"
                    height="440"
                    preserveAspectRatio="xMidYMid meet"
                    className="drop-shadow-2xl"
                  />

                  {/* Floating Anime Magic Sparkles (Twinkle around character) */}
                  <g className="anime-sparkles" opacity="0.9">
                    <g transform="translate(48, 120)">
                      <path d="M0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z" fill="#38bdf8" />
                      <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
                      <animateTransform attributeName="transform" type="translate" values="48,120; 48,110; 48,120" dur="2.6s" repeatCount="indefinite" />
                    </g>
                    <g transform="translate(228, 140)">
                      <path d="M0 -7 Q 0 0 7 0 Q 0 0 0 7 Q 0 0 -7 0 Q 0 0 0 -7 Z" fill="#facc15" />
                      <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
                      <animateTransform attributeName="transform" type="translate" values="228,140; 228,128; 228,140" dur="3.2s" repeatCount="indefinite" />
                    </g>
                    <g transform="translate(216, 230)">
                      <path d="M0 -5 Q 0 0 5 0 Q 0 0 0 5 Q 0 0 -5 0 Q 0 0 0 -5 Z" fill="#fb7185" />
                      <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
                      <animateTransform attributeName="transform" type="translate" values="216,230; 216,222; 216,230" dur="2.1s" repeatCount="indefinite" />
                    </g>
                  </g>

                  {/* Interactive Facial Animations (Kedipan Mata & Mulut Bicara Bersuara) */}
                  {showFacialOverlay && (
                    <g className="vector-facial-overlay">
                      {/* Animated Eye Blink on Vector Character */}
                      {eyeBlink && (
                        <g opacity="0.85">
                          <path d="M125 102 Q 132 98 139 102" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                          <path d="M145 102 Q 152 98 159 102" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                        </g>
                      )}

                      {/* Animated Speaking Mouth Sync with TTS Audio */}
                      {isSpeaking && (
                        <g transform="translate(142, 126)" opacity="0.9">
                          {mouthOpen ? (
                            <ellipse cx="0" cy="0" rx="3.5" ry="4.5" fill="#e11d48" stroke="#be123c" strokeWidth="0.8" />
                          ) : (
                            <path d="M-4 0 Q 0 3.5 4 0" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" fill="none" />
                          )}
                        </g>
                      )}
                    </g>
                  )}

                  {/* Presenter Laser Pointer Beam when pointing to slide */}
                  {activePose === 'pointing' && (
                    <g className="char-pointer-beam" transform="translate(198, 175)">
                      <line
                        x1="0"
                        y1="0"
                        x2="65"
                        y2="-18"
                        stroke="url(#guidePointerBeam)"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx="65" cy="-18" r="4" fill="#38bdf8" />
                      <circle cx="65" cy="-18" r="8" fill="#818cf8" opacity="0.45" />
                    </g>
                  )}

                  {/* Speaking Voice Aura Wave */}
                  {isSpeaking && (
                    <g className="speaking-wave">
                      <circle cx="140" cy="98" r="44" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65">
                        <animate attributeName="r" values="36;48;36" dur="1.8s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    </g>
                  )}
                </g>
              ) : (
                <>
                  {activeAngle === 'depan' && (
                    <g className="char-body-motion">
                    {/* 1. SEPATU PANTOFEL COKELAT & KAUS KAKI PUTIH */}
                    <g className="shoes-and-socks">
                {/* Sepatu Kiri (Viewer's Left) */}
                <path
                  d="M87 437 C 87 431, 95 429, 101 429 C 108 429, 114 433, 114 439 C 114 447, 107 453, 96 453 C 87 453, 86 444, 87 437 Z"
                  fill="url(#schoolLoafers)"
                />
                <ellipse cx="98" cy="441" rx="11" ry="4.5" fill="#582405" opacity="0.9" />
                <path d="M90 439 Q 97 435 103 437" stroke="#854d0e" strokeWidth="1.2" fill="none" />

                {/* Sepatu Kanan (Viewer's Right) */}
                <path
                  d="M115 437 C 115 431, 122 428, 130 429 C 137 430, 143 434, 143 440 C 143 448, 136 453, 125 453 C 115 453, 114 445, 115 437 Z"
                  fill="url(#schoolLoafers)"
                />
                <ellipse cx="130" cy="441" rx="11" ry="4.5" fill="#582405" opacity="0.9" />
                <path d="M124 437 Q 131 435 138 438" stroke="#854d0e" strokeWidth="1.2" fill="none" />

                {/* Kaus Kaki Putih Sebetis */}
                <rect x="91" y="380" width="16" height="54" rx="3.5" fill="#ffffff" />
                <rect x="122" y="380" width="16" height="54" rx="3.5" fill="#ffffff" />
                <line x1="91" y1="388" x2="107" y2="388" stroke="#e2e8f0" strokeWidth="1" />
                <line x1="122" y1="388" x2="138" y2="388" stroke="#e2e8f0" strokeWidth="1" />

                {/* Kaki / Betis Kulit Halus */}
                <rect x="93" y="342" width="12" height="42" rx="2" fill="url(#animeSkin)" />
                <rect x="124" y="342" width="12" height="42" rx="2" fill="url(#animeSkin)" />
              </g>

              {/* 2. ROK REMPEL BIRU DONGKER (PERSIS DEPAN.PNG) */}
              <g className="pleated-skirt">
                <path
                  d="M84 250 L 146 250 L 166 352 C 166 360, 68 360, 68 352 Z"
                  fill="url(#sailorNavyBlue)"
                />
                {/* Garis Lipitan Pleats Bersih */}
                <line x1="82" y1="251" x2="78" y2="352" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="95" y1="251" x2="93" y2="354" stroke="#3b82f6" strokeWidth="1" opacity="0.45" />
                <line x1="107" y1="251" x2="108" y2="355" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="120" y1="251" x2="124" y2="355" stroke="#3b82f6" strokeWidth="1" opacity="0.45" />
                <line x1="133" y1="251" x2="140" y2="353" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="145" y1="251" x2="155" y2="352" stroke="#0f172a" strokeWidth="2.2" />

                {/* Ban Pinggang Rok */}
                <rect x="83" y="244" width="64" height="8.5" rx="1.5" fill="#172554" />
              </g>

              {/* 3. KEMEJA PUTIH & KERAH SAILOR SEIFUKU BERBENTUK RAMPING & SEGAR */}
              <g className="sailor-shirt">
                {/* Baju Putih dengan Siluet Ramping & Proporsional */}
                <path d="M80 165 C 80 165, 84 212, 88 244 L 140 244 C 144 212, 148 165, 148 165 Z" fill="#ffffff" />
                <path d="M82 178 Q 86 215 88 243" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />
                <path d="M146 178 Q 142 215 140 243" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />

                {/* Kerah Sailor Biru Lebar di Pundak */}
                <path
                  d="M74 162 L 152 162 L 144 206 L 114 220 L 84 206 Z"
                  fill="url(#sailorNavyBlue)"
                  stroke="#172554"
                  strokeWidth="1"
                />
                {/* Garis Putih Khas Kerah Sailor (White Trim Stripes ganda) */}
                <path
                  d="M78 165 L 148 165 L 141 202 L 114 215 L 87 202 Z"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  opacity="0.9"
                />
                <path
                  d="M80 167 L 146 167 L 139 198 L 114 211 L 89 198 Z"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="0.8"
                  opacity="0.75"
                />

                {/* Bukaan Segitiga Dada Putih */}
                <polygon points="106,162 122,162 114,188" fill="#ffffff" />

                {/* Dasi Pita Kupu-Kupu Biru Cerah */}
                <g className="char-ribbon-motion" transform="translate(114, 186)">
                  {/* Sayap Pita Kiri & Kanan */}
                  <ellipse cx="-8" cy="-2" rx="9" ry="6" fill="url(#skyBlueRibbon)" transform="rotate(-15 -8 -2)" />
                  <ellipse cx="8" cy="-2" rx="9" ry="6" fill="url(#skyBlueRibbon)" transform="rotate(15 8 -2)" />
                  {/* Ekor Pita Menguntai ke Bawah */}
                  <path d="M-5 2 L -9 22 L -3 19 L 0 5" fill="url(#skyBlueRibbon)" />
                  <path d="M5 2 L 9 22 L 3 19 L 0 5" fill="url(#skyBlueRibbon)" />
                  {/* Simpul Tengah Pita */}
                  <circle cx="0" cy="0" r="3.8" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="0.8" />
                </g>
              </g>

              {/* 4. RAMBUT COKELAT DIIKAT KEBELAKANG (HIGH PONYTAIL SEGAR & DINAMIS) */}
              <g className="char-hair-motion">
                {/* Ikatan Rambut Ekor Kuda / Ponytail Menguntai Ceria ke Belakang & Samping */}
                <path
                  d="M136 84 C 158 72, 184 94, 180 148 C 177 186, 164 225, 154 242 C 162 215, 170 178, 168 145 C 166 108, 152 92, 138 90 Z"
                  fill="url(#chestnutHair)"
                />
                {/* Tekstur & Kilau Alur Rambut Ponytail */}
                <path d="M142 88 Q 172 108 168 152 Q 164 195 156 235" stroke="#291409" strokeWidth="1.6" fill="none" opacity="0.75" />
                <path d="M148 94 Q 176 116 172 160 Q 168 198 158 238" stroke="#783e1d" strokeWidth="1.2" fill="none" opacity="0.6" />
                <path d="M146 102 Q 174 122 170 166" stroke="url(#straightHairSheen)" strokeWidth="3" fill="none" opacity="0.8" />

                {/* Ikat Rambut Pita Biru Cantik di Pangkal Ponytail */}
                <g transform="translate(140, 86)">
                  <ellipse cx="0" cy="0" rx="5" ry="4" fill="url(#skyBlueRibbon)" stroke="#1d4ed8" strokeWidth="0.8" />
                  <path d="M2 -3 L 9 -12 L 4 -14 Z" fill="url(#skyBlueRibbon)" />
                  <path d="M4 2 L 14 6 L 10 9 Z" fill="url(#skyBlueRibbon)" />
                  <circle cx="0" cy="0" r="2" fill="#93c5fd" />
                </g>
              </g>

              {/* 5. LENGAN & POSTUR SEGAR (ENERGETIC FRESH PRESENTER POISE) */}
              <g className="arms-and-gestures">
                {activePose === 'clasped' ? (
                  <g className="char-clasped-motion">
                    <path d="M80 168 Q 86 218 108 262" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                    <path d="M146 168 Q 140 218 118 262" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                    <ellipse cx="113" cy="272" rx="9" ry="6.5" fill="url(#animeSkin)" />
                    <path d="M106 270 Q 113 277 120 270" stroke="#f97316" strokeWidth="1.2" fill="none" opacity="0.65" />
                  </g>
                ) : activePose === 'welcome' ? (
                  <g className="welcome-salam-pose">
                    <path d="M80 168 Q 68 205 106 216" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                    <path d="M146 168 Q 158 205 120 216" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                    <ellipse cx="113" cy="214" rx="9" ry="12" fill="url(#animeSkin)" />
                    <line x1="113" y1="204" x2="113" y2="224" stroke="#ea580c" strokeWidth="0.8" opacity="0.6" />
                  </g>
                ) : (
                  /* Postur Segar: Tangan Kiri di Pinggang & Lengan Kanan Menunjuk Materi */
                  <g className="pointing-guide-pose">
                    {/* Tangan Kiri di Pinggang (Lively Hand-on-Hip Pose) */}
                    <path d="M80 168 Q 66 208 82 245" stroke="#ffffff" strokeWidth="10.5" strokeLinecap="round" fill="none" />
                    <path d="M80 168 Q 66 208 82 245" stroke="#e2e8f0" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                    <ellipse cx="85" cy="246" rx="5.5" ry="4.5" fill="url(#animeSkin)" />
                    <path d="M83 243 C 85 242, 89 244, 90 248" stroke="#f97316" strokeWidth="1" fill="none" opacity="0.7" />

                    {/* Lengan Kanan Menunjuk Ceria ke Materi Ujian */}
                    <g className="char-guide-arm">
                      <path d="M146 168 Q 185 170 224 172" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                      <path d="M146 168 Q 185 170 224 172" stroke="#e2e8f0" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                      <g transform="translate(226, 172)">
                        <ellipse cx="6" cy="0" rx="7.5" ry="5.5" fill="url(#animeSkin)" />
                        <path d="M4 -3 L 15 -3.5 M 4 -1 L 17 -1 M 4 1 L 16 1.5 M 4 3 L 14 3.5" stroke="url(#animeSkin)" strokeWidth="2.6" strokeLinecap="round" />
                      </g>
                      <path
                        d="M242 172 L 278 172"
                        stroke="url(#guidePointerBeam)"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                        className="char-pointer-beam"
                      />
                    </g>
                  </g>
                )}
              </g>

              {/* 6. LEHER & WAJAH 2D CHIBI CANTIK, IMUT & BERBINAR */}
              <g className="head-and-face">
                {/* Leher Jenjang Bersih (Tampak Jelas karena Rambut Diikat ke Belakang) */}
                <rect x="108" y="142" width="12" height="18" rx="2" fill="url(#animeSkin)" />
                <path d="M108 142 L 120 142 L 118 153 L 110 153 Z" fill="#fbd5be" opacity="0.5" />

                {/* Kontur Wajah 2D Chibi Pipi Mochi Bulat Imut */}
                <path
                  d="M74 100 C 74 66, 154 66, 154 100 C 154 125, 142 144, 114 146 C 86 144, 74 125, 74 100 Z"
                  fill="url(#animeSkin)"
                />

                {/* Pipi Merona Kawaii Chibi dengan Garis Blush '///' & Kilau Bintang */}
                <g className="chibi-blush">
                  <ellipse cx="90" cy="118" rx="7.5" ry="4.5" fill="url(#aoiChibiBlush)" />
                  <ellipse cx="138" cy="118" rx="7.5" ry="4.5" fill="url(#aoiChibiBlush)" />

                  {/* Garis Blush Imut Kiri */}
                  <line x1="86" y1="117" x2="84" y2="121" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="89" y1="116" x2="87" y2="120" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="92" y1="117" x2="90" y2="121" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />

                  {/* Garis Blush Imut Kanan */}
                  <line x1="136" y1="117" x2="138" y2="121" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="139" y1="116" x2="141" y2="120" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="142" y1="117" x2="144" y2="121" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />

                  {/* Kilau Bintang Manis di Pipi */}
                  <circle cx="87" cy="114" r="0.8" fill="#ffffff" opacity="0.95" />
                  <circle cx="141" cy="114" r="0.8" fill="#ffffff" opacity="0.95" />
                </g>

                {/* Mata 2D Chibi Besar, Cantik, Lentik & Berbinar Amber */}
                {eyeBlink ? (
                  <g className="chibi-eyes-blinking">
                    {/* Mata Kiri Menutup Bahagia Melengkung Manis */}
                    <path d="M87 106 Q 96 112 105 106" stroke="#241107" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                    <path d="M105 106 Q 107 104 108 103" stroke="#241107" strokeWidth="2" strokeLinecap="round" fill="none" />
                    <line x1="91" y1="108.5" x2="90" y2="110.5" stroke="#241107" strokeWidth="1.1" strokeLinecap="round" />
                    <line x1="100" y1="108.5" x2="101" y2="110.5" stroke="#241107" strokeWidth="1.1" strokeLinecap="round" />

                    {/* Mata Kanan Menutup Bahagia */}
                    <path d="M123 106 Q 132 112 141 106" stroke="#241107" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                    <path d="M123 106 Q 121 104 120 103" stroke="#241107" strokeWidth="2" strokeLinecap="round" fill="none" />
                    <line x1="127" y1="108.5" x2="126" y2="110.5" stroke="#241107" strokeWidth="1.1" strokeLinecap="round" />
                    <line x1="136" y1="108.5" x2="137" y2="110.5" stroke="#241107" strokeWidth="1.1" strokeLinecap="round" />
                  </g>
                ) : (
                  <g className="chibi-eyes-open">
                    {/* MATA KIRI CHIBI */}
                    <ellipse cx="96" cy="105" rx="8" ry="11" fill="#ffffff" />
                    <ellipse cx="96" cy="99" rx="7.5" ry="3.5" fill="#e2e8f0" opacity="0.65" />
                    {/* Iris Amber Berbinar */}
                    <ellipse cx="96" cy="105" rx="6.5" ry="9.5" fill="url(#aoiIris)" />
                    {/* Kemilau Bulan Sabit Bawah Iris */}
                    <path d="M91 107.5 C 92.5 111.5, 99.5 111.5, 101 107.5 C 99 109.5, 93 109.5, 91 107.5 Z" fill="url(#aoiIrisCrescent)" />
                    {/* Pupil Pekat */}
                    <ellipse cx="96" cy="104.5" rx="2.8" ry="4" fill="#180700" />
                    {/* Catchlights Binar */}
                    <ellipse cx="93.8" cy="101" rx="2.4" ry="3" transform="rotate(-15 93.8 101)" fill="#ffffff" />
                    <circle cx="98.5" cy="108.5" r="1.4" fill="#ffffff" opacity="0.95" />
                    {/* Star Sparkle */}
                    <path d="M95 107 L 95.5 108 L 96.5 108.3 L 95.5 108.6 L 95 109.6 L 94.5 108.6 L 93.5 108.3 L 94.5 108 Z" fill="#ffffff" opacity="0.9" />
                    {/* Bulu Mata Atas Lentik Tebal Manis */}
                    <path d="M85 103 Q 95 96.5 105 102 C 107 100.5 107.8 99.2 106.5 97.8" stroke="#241107" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                    {/* Kelopak Ganda & Bulu Mata Bawah */}
                    <path d="M87 95.5 Q 95 92 103 95.5" stroke="#92400e" strokeWidth="0.9" fill="none" opacity="0.6" />
                    <path d="M89 113 Q 96 115 102 113" stroke="#5c2d13" strokeWidth="0.8" fill="none" opacity="0.6" />

                    {/* MATA KANAN CHIBI */}
                    <ellipse cx="132" cy="105" rx="8" ry="11" fill="#ffffff" />
                    <ellipse cx="132" cy="99" rx="7.5" ry="3.5" fill="#e2e8f0" opacity="0.65" />
                    <ellipse cx="132" cy="105" rx="6.5" ry="9.5" fill="url(#aoiIris)" />
                    <path d="M127 107.5 C 128.5 111.5, 135.5 111.5, 137 107.5 C 135 109.5, 129 109.5, 127 107.5 Z" fill="url(#aoiIrisCrescent)" />
                    <ellipse cx="132" cy="104.5" rx="2.8" ry="4" fill="#180700" />
                    <ellipse cx="129.8" cy="101" rx="2.4" ry="3" transform="rotate(-15 129.8 101)" fill="#ffffff" />
                    <circle cx="134.5" cy="108.5" r="1.4" fill="#ffffff" opacity="0.95" />
                    <path d="M131 107 L 131.5 108 L 132.5 108.3 L 131.5 108.6 L 131 109.6 L 130.5 108.6 L 129.5 108.3 L 130.5 108 Z" fill="#ffffff" opacity="0.9" />
                    <path d="M143 103 Q 133 96.5 123 102 C 121 100.5 120.2 99.2 121.5 97.8" stroke="#241107" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                    <path d="M141 95.5 Q 133 92 125 95.5" stroke="#92400e" strokeWidth="0.9" fill="none" opacity="0.6" />
                    <path d="M139 113 Q 132 115 126 113" stroke="#5c2d13" strokeWidth="0.8" fill="none" opacity="0.6" />
                  </g>
                )}

                {/* Alis Chibi Lembut & Ceria */}
                <path d="M86 89 Q 95 84.5 104 88" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                <path d="M124 88 Q 133 84.5 142 89" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" fill="none" />

                {/* Hidung Kancing Imut (Button Nose) */}
                <circle cx="114" cy="116.5" r="1.1" fill="#ea580c" opacity="0.8" />
                <circle cx="113.7" cy="115.9" r="0.5" fill="#ffffff" />

                {/* Bibir & Senyuman Chibi Manis Berkilau */}
                {mouthOpen ? (
                  <g className="chibi-mouth-open">
                    <path d="M110 124 Q 114 125 118 124 C 119.5 130.5, 108.5 130.5, 110 124 Z" fill="#e11d48" />
                    <path d="M111 124.6 Q 114 125.4 117 124.6 L 117 125.6 Q 114 126.2 111 125.6 Z" fill="#ffffff" />
                    <ellipse cx="114" cy="128.5" rx="2.5" ry="1.2" fill="#fb7185" />
                  </g>
                ) : (
                  <g className="chibi-mouth-closed">
                    <path d="M109 124.5 Q 111.5 126 114 125 Q 116.5 126 119 124.5" stroke="#be123c" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                    <ellipse cx="114" cy="126" rx="2" ry="0.6" fill="#ffffff" opacity="0.7" />
                  </g>
                )}
              </g>

              {/* 7. PONI RAMBUT DEPAN RAPI & HELAI SAMPING IMUT (RAMBUT DIIKAT KEBELAKANG) */}
              <g className="front-hair-ponytail">
                {/* Rambut ditarik rapi ke belakang di sisi pelipis */}
                <path d="M74 94 Q 84 80 114 74 Q 144 80 154 94 L 152 104 Q 142 88 114 84 Q 86 88 76 104 Z" fill="url(#chestnutHair)" />

                {/* Helai Rambut Samping Manis Membingkai Pipi */}
                <path d="M74 96 L 72 148 L 78 148 L 80 104 Z" fill="url(#chestnutHair)" />
                <line x1="74" y1="102" x2="74" y2="145" stroke="#291409" strokeWidth="1" opacity="0.6" />

                <path d="M154 96 L 156 148 L 150 148 L 148 104 Z" fill="url(#chestnutHair)" />
                <line x1="154" y1="102" x2="154" y2="145" stroke="#291409" strokeWidth="1" opacity="0.6" />

                {/* Poni Anime Rapi Melengkung Halus */}
                <path
                  d="M74 96 C 74 72, 154 72, 154 96 C 146 88, 138 97, 130 92 C 124 99, 114 92, 106 98 C 98 92, 90 98, 84 92 C 78 96, 75 92, 74 96 Z"
                  fill="url(#chestnutHair)"
                />
                {/* Kilau Cincin Rambut (Angel Ring Sheen) */}
                <path d="M84 79 Q 114 74 144 79" stroke="url(#hairSheen)" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.9" />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: TAMPAK SAMPING (PERSIS MODEL SHEET SAMPING.PNG)          */}
          {/* =============================================================== */}
          {activeAngle === 'samping' && (
            <g className="char-body-motion" transform="translate(10, 0)">
              {/* Sepatu Samping & Kaus Kaki */}
              <g className="shoes-side">
                <path
                  d="M100 435 C 100 428, 115 427, 132 430 C 144 433, 148 440, 142 449 C 130 453, 102 453, 100 435 Z"
                  fill="url(#schoolLoafers)"
                />
                <ellipse cx="120" cy="442" rx="14" ry="4" fill="#582405" opacity="0.8" />
                <rect x="108" y="380" width="18" height="54" rx="3.5" fill="#ffffff" />
                <line x1="108" y1="388" x2="126" y2="388" stroke="#e2e8f0" strokeWidth="1" />
                <rect x="110" y="342" width="14" height="42" rx="2" fill="url(#animeSkin)" />
              </g>

              {/* Rok Samping */}
              <g className="skirt-side">
                <path
                  d="M98 250 L 140 250 L 155 352 C 155 358, 88 358, 88 352 Z"
                  fill="url(#sailorNavyBlue)"
                />
                <line x1="110" y1="251" x2="108" y2="354" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="126" y1="251" x2="132" y2="354" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="118" y1="251" x2="120" y2="354" stroke="#3b82f6" strokeWidth="1" opacity="0.45" />
                <rect x="96" y="244" width="46" height="8.5" rx="1.5" fill="#172554" />
              </g>

              {/* Baju Putih Samping & Kerah Sailor Menjuntai ke Belakang */}
              <g className="torso-side">
                <path d="M96 166 L 138 166 L 134 246 L 98 246 Z" fill="#ffffff" />
                {/* Kerah Sailor Biru jatuh di punggung dan bahu */}
                <path d="M88 166 L 136 166 L 128 214 L 84 212 Z" fill="url(#sailorNavyBlue)" />
                <path d="M86 169 L 134 169 L 126 210 L 84 209 Z" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.9" />
                <path d="M88 172 L 132 172 L 124 206 L 86 206 Z" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.75" />
                {/* Pita Dasi Tampak Samping */}
                <ellipse cx="138" cy="188" rx="6" ry="8" fill="url(#skyBlueRibbon)" transform="rotate(15 138 188)" />
                <path d="M136 194 L 142 216 L 134 214 Z" fill="url(#skyBlueRibbon)" />
              </g>

              {/* Rambut Ponytail Samping Diikat ke Belakang */}
              <g className="char-hair-motion">
                {/* Ikatan Rambut Ekor Kuda / Ponytail Mengayun Lincah ke Belakang */}
                <path
                  d="M92 90 C 82 82, 60 92, 54 130 C 48 168, 62 215, 60 235 C 66 210, 70 170, 68 135 C 70 108, 86 96, 92 90 Z"
                  fill="url(#chestnutHair)"
                />
                <path d="M88 92 Q 62 120 62 165 Q 64 200 62 230" stroke="#291409" strokeWidth="1.5" fill="none" opacity="0.75" />
                <path d="M86 96 Q 66 128 66 170" stroke="url(#straightHairSheen)" strokeWidth="2.5" fill="none" opacity="0.7" />
                {/* Pita Pengikat Ponytail Samping */}
                <ellipse cx="90" cy="88" rx="4" ry="5" fill="url(#skyBlueRibbon)" stroke="#1d4ed8" strokeWidth="0.8" transform="rotate(-20 90 88)" />
                <path d="M88 92 L 80 106 L 86 104 Z" fill="url(#skyBlueRibbon)" />
              </g>

              {/* Lengan Menunjuk Samping ke Kanan */}
              <g className="arm-side">
                <path d="M110 168 Q 120 205 116 248" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                <circle cx="116" cy="252" r="5" fill="url(#animeSkin)" />
                {/* Lengan Depan Menunjuk ke Papan Materi */}
                <g className="char-guide-arm">
                  <path d="M128 170 Q 165 170 206 172" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                  <ellipse cx="210" cy="172" rx="7" ry="5" fill="url(#animeSkin)" />
                  <path d="M214 172 L 224 172" stroke="url(#animeSkin)" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M228 172 L 264 172" stroke="url(#guidePointerBeam)" strokeWidth="3.6" strokeLinecap="round" className="char-pointer-beam" />
                </g>
              </g>

              {/* Kepala & Wajah Samping Anime */}
              <g className="head-side">
                <rect x="108" y="142" width="12" height="18" rx="2" fill="url(#animeSkin)" />
                {/* Profil Wajah Samping Anime */}
                <path
                  d="M92 98 C 92 70, 134 70, 134 94 C 136 106, 142 114, 138 120 C 134 124, 136 128, 132 136 C 126 146, 108 146, 96 134 Z"
                  fill="url(#animeSkin)"
                />
                <ellipse cx="128" cy="120" rx="5" ry="3" fill="#fb7185" opacity="0.6" />
                {/* Mata Samping (Pandangan Lurus ke Depan) */}
                {eyeBlink ? (
                  <path d="M124 108 L 134 109" stroke="#3b1d11" strokeWidth="2.5" strokeLinecap="round" />
                ) : (
                  <>
                    <path d="M126 103 Q 134 102 136 109" stroke="#3b1d11" strokeWidth="2" fill="none" />
                    <ellipse cx="130" cy="108" rx="4" ry="7" fill="url(#aoiIris)" />
                    <ellipse cx="131" cy="108" rx="2" ry="4" fill="#110502" />
                    <circle cx="129" cy="105" r="1.8" fill="#ffffff" />
                  </>
                )}
                {/* Hidung & Mulut Samping */}
                <path d="M138 116 L 140 119 L 137 121" stroke="#ea580c" strokeWidth="1" fill="none" opacity="0.8" />
                <path d="M134 127 Q 138 129 135 131" stroke="#e11d48" strokeWidth="1.8" fill="none" />
                
                {/* Rambut Depan Samping Ditarik ke Belakang dengan Poni Rapi */}
                <path
                  d="M92 92 C 92 72, 136 72, 136 96 C 132 90, 126 92, 122 108 C 114 96, 106 98, 98 108 Z"
                  fill="url(#chestnutHair)"
                />
                <path d="M100 80 Q 118 76 130 80" stroke="url(#hairSheen)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
                <path d="M120 96 L 122 145 L 117 145 L 117 96" fill="url(#chestnutHair)" />
                <line x1="119" y1="102" x2="119" y2="140" stroke="#291409" strokeWidth="1" opacity="0.6" />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: TAMPAK BELAKANG (PERSIS MODEL SHEET BELAKANG.PNG)       */}
          {/* =============================================================== */}
          {activeAngle === 'belakang' && (
            <g className="char-body-motion">
              {/* Sepatu Belakang & Kaus Kaki */}
              <g className="shoes-back">
                <path d="M88 438 C 88 432, 96 430, 102 430 C 108 430, 113 434, 113 440 C 113 448, 106 453, 96 453 C 88 453, 88 445, 88 438 Z" fill="url(#schoolLoafers)" />
                <ellipse cx="100" cy="442" rx="9" ry="4" fill="#582405" opacity="0.9" />
                <path d="M116 438 C 116 432, 124 430, 130 430 C 136 430, 141 434, 141 440 C 141 448, 134 453, 124 453 C 116 453, 116 445, 116 438 Z" fill="url(#schoolLoafers)" />
                <ellipse cx="128" cy="442" rx="9" ry="4" fill="#582405" opacity="0.9" />
                <rect x="91" y="380" width="16" height="54" rx="3.5" fill="#ffffff" />
                <rect x="122" y="380" width="16" height="54" rx="3.5" fill="#ffffff" />
                <line x1="91" y1="388" x2="107" y2="388" stroke="#e2e8f0" strokeWidth="1" />
                <line x1="122" y1="388" x2="138" y2="388" stroke="#e2e8f0" strokeWidth="1" />
                <rect x="93" y="342" width="12" height="42" rx="2" fill="url(#animeSkin)" />
                <rect x="124" y="342" width="12" height="42" rx="2" fill="url(#animeSkin)" />
              </g>

              {/* Rok Belakang (Pleats Belakang Rapi) */}
              <g className="skirt-back">
                <path d="M84 250 L 146 250 L 166 352 C 166 360, 68 360, 68 352 Z" fill="url(#sailorNavyBlue)" />
                <line x1="82" y1="251" x2="78" y2="352" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="95" y1="251" x2="93" y2="354" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="107" y1="251" x2="108" y2="355" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="120" y1="251" x2="124" y2="355" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="133" y1="251" x2="140" y2="353" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="145" y1="251" x2="155" y2="352" stroke="#0f172a" strokeWidth="2.2" />
                <rect x="83" y="244" width="64" height="8.5" rx="1.5" fill="#172554" />
              </g>

              {/* Baju Putih Belakang & Kerah Kotak Lebar Khas Belakang (Belakang.png) */}
              <g className="torso-back">
                <path d="M78 165 L 148 165 L 145 246 L 85 246 Z" fill="#ffffff" />
                {/* Kerah Sailor Kotak Persegi Belakang (Iconic Sailor Flap seperti Belakang.png) */}
                <rect x="80" y="162" width="68" height="54" rx="2" fill="url(#sailorNavyBlue)" stroke="#172554" strokeWidth="1" />
                {/* Dua Garis Putih Trim Pinggiran Kerah Sailor */}
                <path d="M84 163 L 84 212 L 144 212 L 144 163" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.9" />
                <path d="M87 163 L 87 209 L 141 209 L 141 163" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.75" />
              </g>

              {/* Lengan Belakang */}
              <g className="arms-back">
                <path d="M78 168 Q 72 212 90 252" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                <path d="M148 168 Q 154 212 136 252" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
                <circle cx="91" cy="255" r="5" fill="url(#animeSkin)" />
                <circle cx="135" cy="255" r="5" fill="url(#animeSkin)" />
              </g>

              {/* Rambut Belakang Diikat Ponytail Tinggi & Rapi */}
              <g className="char-hair-motion">
                {/* Rambut Kepala Ditarik Rapi ke Titik Ikatan */}
                <path
                  d="M74 94 C 72 64, 156 64, 154 94 C 146 112, 134 116, 114 116 C 94 116, 82 112, 74 94 Z"
                  fill="url(#chestnutHair)"
                />
                <path d="M84 86 Q 114 78 144 86" stroke="url(#hairSheen)" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.9" />

                {/* Ikatan Rambut Ekor Kuda / Ponytail Menguntai Indah di Tengah Belakang */}
                <path
                  d="M106 88 C 100 86, 96 115, 98 160 C 100 205, 112 250, 114 265 C 116 250, 128 205, 130 160 C 132 115, 128 86, 122 88 Z"
                  fill="url(#chestnutHair)"
                />
                {/* Tekstur Alur Rambut Ponytail */}
                <line x1="110" y1="95" x2="112" y2="255" stroke="#291409" strokeWidth="1.6" opacity="0.75" />
                <line x1="114" y1="92" x2="114" y2="260" stroke="#783e1d" strokeWidth="1.3" opacity="0.7" />
                <line x1="118" y1="95" x2="116" y2="255" stroke="#291409" strokeWidth="1.6" opacity="0.75" />
                <path d="M104 150 Q 114 154 124 150" stroke="url(#straightHairSheen)" strokeWidth="2.8" opacity="0.8" />

                {/* Pita Ikat Rambut Biru di Belakang */}
                <g transform="translate(114, 86)">
                  <ellipse cx="-7" cy="-2" rx="7" ry="4.5" fill="url(#skyBlueRibbon)" transform="rotate(-15 -7 -2)" />
                  <ellipse cx="7" cy="-2" rx="7" ry="4.5" fill="url(#skyBlueRibbon)" transform="rotate(15 7 -2)" />
                  <circle cx="0" cy="0" r="3.2" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="0.8" />
                  <path d="M-3 2 L -7 16 L -2 14 Z" fill="url(#skyBlueRibbon)" />
                  <path d="M3 2 L 7 16 L 2 14 Z" fill="url(#skyBlueRibbon)" />
                </g>
              </g>
            </g>
          )}
        </>
      )}
    </svg>
      </div>

      {/* Identity Label & Quick Toggle Mode Lepas Kerudung vs Berkerudung */}
      <div className="mt-2 text-center z-10 w-full flex flex-col items-center gap-1.5">
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          <span className="text-xs sm:text-sm font-black text-white tracking-wide">
            {vectorSubMode === 'rig'
              ? 'Aoi-chan Pramugari'
              : vectorSubMode === 'ai_hijab_student'
              ? 'AIRA Chibi (Siswi Berkerudung)'
              : vectorSubMode === 'teacher_sarah'
              ? 'Ibu Sarah, S.Pd.'
              : vectorSubMode === 'proctor_fajar'
              ? 'Pak Fajar'
              : vectorSubMode === 'student_rian'
              ? 'Rian'
              : 'AI Presenter'}
          </span>
          <span className={`text-[9.5px] px-2 py-0.5 rounded-full font-bold border ${
            vectorSubMode === 'rig'
              ? 'bg-pink-500/20 text-pink-300 border-pink-400/50'
              : vectorSubMode === 'ai_hijab_student'
              ? 'bg-teal-500/20 text-teal-300 border-teal-400/50'
              : vectorSubMode === 'teacher_sarah'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
              : vectorSubMode === 'proctor_fajar'
              ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
              : vectorSubMode === 'student_rian'
              ? 'bg-blue-500/20 text-blue-300 border-blue-400/50'
              : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
          }`}>
            {vectorSubMode === 'rig'
              ? '🎀 Chibi Cantik & Rambut Ikat'
              : vectorSubMode === 'ai_hijab_student'
              ? '🧕 2D Chibi Cantik & Kerudung Rapi'
              : vectorSubMode === 'teacher_sarah'
              ? '👩‍🏫 Guru Pengawas CBT'
              : vectorSubMode === 'proctor_fajar'
              ? '👨‍💼 Proktor IT Server'
              : vectorSubMode === 'student_rian'
              ? '🧑‍🎓 Siswa SMP Teladan'
              : '🤖 AI Virtual Presenter'}
          </span>
        </div>

        {/* Quick Style Switcher Bar: Mode Lepas Kerudung vs Berkerudung + 4D Spatial Hologram Toggle */}
        <div className="flex items-center justify-center gap-1 bg-slate-950/90 p-1 rounded-xl border border-slate-800 text-[10.5px]">
          <button
            type="button"
            onClick={() => {
              setUsePhotoModel(false);
              setVectorSubMode('rig');
              try {
                localStorage.setItem('aoi_use_photo_model', 'false');
                localStorage.setItem('aoi_vector_submode', 'rig');
              } catch (_) {}
            }}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
              vectorSubMode === 'rig'
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Tampilkan Karakter Anime Aoi-chan (Wajah Chibi Cantik, Rambut Ikat & Postur Segar)"
          >
            <span>🎀 Aoi-chan (Rambut Ikat)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUsePhotoModel(false);
              setVectorSubMode('ai_hijab_student');
              try {
                localStorage.setItem('aoi_use_photo_model', 'false');
                localStorage.setItem('aoi_vector_submode', 'ai_hijab_student');
              } catch (_) {}
            }}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
              vectorSubMode === 'ai_hijab_student'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Tampilkan Karakter Siswi Berkerudung (AIRA)"
          >
            <span>🧕 Mode Berkerudung</span>
          </button>

          <button
            type="button"
            onClick={() => setEnable4DEffect(!enable4DEffect)}
            className={`px-2 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
              enable4DEffect
                ? 'bg-cyan-600 text-white shadow border border-cyan-400'
                : 'bg-slate-900 text-slate-500 hover:text-slate-300'
            }`}
            title="Aktifkan/Nonaktifkan Efek 4D Spatial Hologram & Tilt Mouse"
          >
            <Sliders className="w-3 h-3 text-amber-300" />
            <span>4D {enable4DEffect ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL DIALOG: GANTI & PERSONALISASI KARAKTER (AOI-CHAN)                  */}
      {/* ========================================================================= */}
      {showCharacterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-pink-600 text-white shadow-md">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white tracking-wide">
                    Ganti Karakter Pemandu CBT
                  </h3>
                  <p className="text-xs text-blue-300">
                    Ganti Aoi-chan dengan foto kustom (Depan.png) atau pilih preset
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCharacterModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                title="Tutup Dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Area Unggah & Otomatis Konversi ke Model Vektor Animasi */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-cyan-400" />
                  Unggah Gambar ➜ Otomatis Menjadi Vektor Animasi
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/50 font-semibold flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5 text-amber-300" />
                  Auto Vektor SVG
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Setiap gambar yang diunggah (PNG, JPG, WebP, SVG) akan <strong className="text-cyan-300">secara langsung dikonversi menjadi format Vektor SVG</strong> dan <strong className="text-pink-300">menjadi animasi aktif</strong> (gerakan nafas, kedipan mata, gestur penunjuk laser, aura suara) persis seperti karakter utama Aoi-chan.
              </p>

              <div
                onClick={() => !isConvertingVector && fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  if (e.dataTransfer.files?.[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`w-full py-5 px-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition text-center relative overflow-hidden ${
                  isConvertingVector
                    ? 'border-amber-400 bg-amber-950/30 text-amber-200 cursor-wait'
                    : isDragOver
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 scale-[1.01]'
                    : 'border-slate-700 hover:border-cyan-400 bg-slate-900/50 hover:bg-slate-900/80'
                }`}
              >
                {isConvertingVector ? (
                  <>
                    <Loader2 className="w-7 h-7 text-amber-300 animate-spin" />
                    <span className="text-xs font-bold text-amber-200">
                      Sedang Mengonversi Gambar ke Bentuk Vektor Animasi...
                    </span>
                    <span className="text-[10px] text-amber-400/80">
                      Menghasilkan SVG Cel-Shaded, outline vektor, dan integrasi animasi
                    </span>
                  </>
                ) : (
                  <>
                    <div className="p-2.5 rounded-full bg-cyan-600/20 text-cyan-300">
                      <Upload className="w-6 h-6 text-cyan-300" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Klik di sini untuk memilih gambar karakter
                      </span>
                      <span className="text-[10.5px] text-slate-400">
                        atau drag & drop berkas gambar (PNG / JPG / WebP / SVG) ke kotak ini
                      </span>
                    </div>
                    <span className="text-[10px] text-cyan-300 font-semibold bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800/60">
                      ⚡ Langsung dikonversi ke Vektor SVG & aktif bergerak seketika
                    </span>
                  </>
                )}
              </div>

              {/* Opsi Tambahan: Toggle Ekspresi Wajah Interaktif */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80 px-1">
                <span className="text-slate-300 text-[11px] font-medium flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  Ekspresi Wajah Vektor (Kedipan & Gerak Mulut):
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !showFacialOverlay;
                    setShowFacialOverlay(nextVal);
                    try {
                      localStorage.setItem('aoi_vector_facial_overlay', String(nextVal));
                    } catch (_) {}
                  }}
                  className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                    showFacialOverlay
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  {showFacialOverlay ? '✨ Aktif' : 'Nonaktif'}
                </button>
              </div>
            </div>

            {/* Pilihan Sudut Pandang (Turnaround Angle) */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
                Sudut Pandang Karakter
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['depan', 'samping', 'belakang'] as CharacterAngle[]).map((ang) => (
                  <button
                    key={ang}
                    type="button"
                    onClick={() => setActiveAngle(ang)}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition cursor-pointer ${
                      activeAngle === ang
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-950'
                        : 'bg-slate-950/70 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{ang === 'depan' ? '🌸 Depan' : ang === 'samping' ? '🔄 Samping' : '🔁 Belakang'}</span>
                    <span className="text-[9.5px] opacity-75 capitalize">Model {ang}.png</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Render Tampilan */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-pink-400" />
                Format Tampilan Karakter
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUsePhotoModel(false);
                    try { localStorage.setItem('aoi_use_photo_model', 'false'); } catch(_) {}
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition cursor-pointer ${
                    !usePhotoModel
                      ? 'bg-gradient-to-br from-indigo-950/90 to-cyan-950/80 border-cyan-400 text-white shadow-md shadow-cyan-950/50'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${!usePhotoModel ? 'bg-cyan-600 text-white shadow' : 'bg-slate-800 text-slate-500'}`}>
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold block">Model Vektor Animasi</span>
                      {!usePhotoModel && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40">
                          Aktif
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Render SVG vektor anime dengan animasi gerak tubuh & nafas
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setUsePhotoModel(true);
                    try { localStorage.setItem('aoi_use_photo_model', 'true'); } catch(_) {}
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition cursor-pointer ${
                    usePhotoModel
                      ? 'bg-indigo-950/80 border-indigo-400 text-white shadow-md'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${usePhotoModel ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold block">Mode Foto Gambar (HD)</span>
                      {usePhotoModel && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/40">
                          Aktif
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Menampilkan foto langsung sesuai berkas foto (Depan.png)
                    </span>
                  </div>
                </button>
              </div>

              {/* Sub-pilihan Model Vektor jika aktif */}
              {!usePhotoModel && (
                <div className="p-2.5 rounded-xl bg-slate-950/90 border border-cyan-500/30 flex items-center justify-between text-xs flex-wrap gap-2">
                  <span className="text-cyan-200 font-bold text-[11px] flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-amber-300" />
                    Pilihan Mesin Vektor:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setVectorSubMode('artwork');
                        try { localStorage.setItem('aoi_vector_submode', 'artwork'); } catch(_) {}
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
                        vectorSubMode === 'artwork'
                          ? 'bg-cyan-600 text-white shadow border border-cyan-400'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      🎨 Vektor Animasi Depan.svg
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVectorSubMode('rig');
                        try { localStorage.setItem('aoi_vector_submode', 'rig'); } catch(_) {}
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
                        vectorSubMode === 'rig'
                          ? 'bg-indigo-600 text-white shadow border border-indigo-400'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      ⚡ Rig Animasi Interaktif
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Preset Karakter Siap Pakai (Langsung Berubah Saat Diklik) */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-400" />
                Pilih Model Karakter Aoi-chan (Langsung Berubah Seketika)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CHARACTER_MODELS.map((model) => {
                  const isActive = getCurrentModelId() === model.id;
                  return (
                    <div
                      key={model.id}
                      onClick={() => {
                        model.apply();
                        setUploadFeedback(`✅ Karakter Aoi-chan diubah ke: ${model.shortName}`);
                        setTimeout(() => setUploadFeedback(null), 3000);
                      }}
                      className={`p-2.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition relative group ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-950/90 to-purple-950/90 border-cyan-400 ring-1 ring-cyan-400/70 shadow-lg shadow-indigo-950'
                          : 'bg-slate-950/80 border-slate-800 hover:border-indigo-400 hover:bg-slate-900'
                      }`}
                    >
                      <img
                        src={model.previewUrl}
                        alt={model.name}
                        className="w-11 h-15 object-contain rounded-xl bg-slate-900/80 border border-slate-800 p-0.5 group-hover:scale-105 transition shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white block truncate">
                            {model.name}
                          </span>
                          {isActive && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/50 shrink-0 flex items-center gap-0.5">
                              <Check className="w-2.5 h-2.5" />
                              Aktif
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-cyan-300 block font-medium mt-0.5 truncate">
                          {model.badge}
                        </span>
                        <p className="text-[9.5px] text-slate-400 mt-0.5 line-clamp-2 leading-tight">
                          {model.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="border-t border-slate-800 pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetCharacter}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCharacterModal(false)}
                className="px-5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-indigo-900/40 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Selesai & Terapkan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

