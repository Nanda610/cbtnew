import React, { useState } from 'react';
import {
  X,
  Plus,
  Layers,
  Trash2,
  CheckCircle2,
  FolderPlus,
  Clock,
  Award,
  Shuffle,
  FileText,
  BookmarkCheck,
  ChevronRight,
  Info,
  AlertTriangle,
} from 'lucide-react';
import {
  Exam,
  Question,
  STANDARD_SMP_CLASS_LEVELS,
  normalizeTargetClasses,
  formatTargetClassesLabel,
} from '@/src/types/cbt.ts';
import { ClassTargetSelector } from './ClassTargetSelector.tsx';

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  exams: Exam[];
  allQuestions: Question[];
  availableClasses?: string[];
  onAddSubject: (newExam: Exam, initialQuestion?: Question) => void;
  onDeleteSubject: (examId: string) => void;
  onSelectSubjectForBank: (examId: string) => void;
  generalSubjectNames: string[];
}

export type SubjectCategory =
  | 'MULOK'
  | 'AGAMA_KHUSUS'
  | 'VOKASI_PRAKARYA'
  | 'BAHASA_ASING'
  | 'PEMINATAN'
  | 'LAINNYA';

interface PresetSubject {
  name: string;
  category: SubjectCategory;
  categoryLabel: string;
  suggestedTitle: string;
  duration: number;
  kkm: number;
  sampleQuestionText: string;
  sampleOptionA: string;
  sampleOptionB: string;
  sampleOptionC: string;
  sampleOptionD: string;
  sampleCorrect: 'A' | 'B' | 'C' | 'D';
  sampleExplanation: string;
}

const PRESET_SUBJECTS: PresetSubject[] = [
  {
    name: 'Bahasa Sunda (Mulok)',
    category: 'MULOK',
    categoryLabel: 'Muatan Lokal Jawa Barat',
    suggestedTitle: 'Asesmen Sumatif Bahasa Sunda SMP Semester Genap',
    duration: 40,
    kkm: 75,
    sampleQuestionText: 'Dina tatakrama basa Sunda, ragam basa hormat (lemes) digunakeun pikeun nyarita ka...',
    sampleOptionA: 'Jalma anu leuwih kolot atawa dipihormat',
    sampleOptionB: 'Babaturan sapantaran anu geus akrab pisan',
    sampleOptionC: 'Sato ingon-ingon atawa barang pribadi',
    sampleOptionD: 'Budak leutik anu umurna jauh di sahandapeun',
    sampleCorrect: 'A',
    sampleExplanation: 'Ragam basa hormat/lemes dina tatakrama basa Sunda digunakeun husus pikeun nyarita ka jalma anu leuwih kolot, guru, atawa jalma anu dipihormat.',
  },
  {
    name: 'Bahasa Jawa (Mulok)',
    category: 'MULOK',
    categoryLabel: 'Muatan Lokal Jawa Tengah & Timur',
    suggestedTitle: 'Asesmen Sumatif Bahasa Jawa SMP Semester Genap',
    duration: 40,
    kkm: 75,
    sampleQuestionText: 'Unggah-ungguh basa Jawa kang digunakake dening murid marang bapak/ibu guru yaiku basa...',
    sampleOptionA: 'Ngoko Lugu',
    sampleOptionB: 'Ngoko Alus',
    sampleOptionC: 'Krama Alus / Krama Inggil',
    sampleOptionD: 'Krama Lugu',
    sampleCorrect: 'C',
    sampleExplanation: 'Nalika murid matur marang bapak utawa ibu guru, basa kang trep yaiku Krama Alus (Krama Inggil) minangka tandha pakurmatan.',
  },
  {
    name: 'Bahasa Bali (Mulok)',
    category: 'MULOK',
    categoryLabel: 'Muatan Lokal Bali',
    suggestedTitle: 'Asesmen Sumatif Bahasa Bali SMP Semester Genap',
    duration: 40,
    kkm: 75,
    sampleQuestionText: 'Basa Bali sane kaanggen mabebaosan marep ring wangsa sane kasinggihang utawi para guru kawastanin...',
    sampleOptionA: 'Basa Alus Singgih (Asing)',
    sampleOptionB: 'Basa Kasar Saperkasa',
    sampleOptionC: 'Basa Andap / Ketah',
    sampleOptionD: 'Basa Madia',
    sampleCorrect: 'A',
    sampleExplanation: 'Basa Alus Singgih (Asing) kaanggen mabebaosan ring sang sane kasinggihang, minakadi para guru, pandita, utawi triwangsa.',
  },
  {
    name: 'Bahasa Arab',
    category: 'BAHASA_ASING',
    categoryLabel: 'Bahasa Asing / Madrasah',
    suggestedTitle: 'Asesmen Sumatif Bahasa Arab SMP/MTs',
    duration: 45,
    kkm: 75,
    sampleQuestionText: 'Kalimat sapaan dalam bahasa Arab "صَبَاحُ الْخَيْرِ" (Shobaahul khoir) dijawab dengan ungkapan...',
    sampleOptionA: 'صَبَاحُ النُّوْرِ (Shobaahun nuur)',
    sampleOptionB: 'مَسَاءُ الْخَيْرِ (Masaa-ul khoir)',
    sampleOptionC: 'أَهْلاً وَسَهْلاً (Ahlan wa sahlan)',
    sampleOptionD: 'إِلَى اللِّقَاءِ (Ilaal liqoo-i)',
    sampleCorrect: 'A',
    sampleExplanation: 'Jawaban atas sapaan Shobaahul khoir (Selamat pagi) adalah Shobaahun nuur (Selamat pagi juga bercahaya).',
  },
  {
    name: 'Tahfidz Al-Qur\'an',
    category: 'AGAMA_KHUSUS',
    categoryLabel: 'Keagamaan Khusus / Tahfidz',
    suggestedTitle: 'Ujian Tasmi\' & Asesmen Tajwid Tahfidz SMP',
    duration: 35,
    kkm: 80,
    sampleQuestionText: 'Hukum bacaan nun mati atau tanwin ketika bertemu huruf Hijaiyah Ikhfa Haqiqi harus dibaca secara...',
    sampleOptionA: 'Jelas dan terang tanpa dengung (Idzhar)',
    sampleOptionB: 'Samar-samar disertai dengung sepanjang 2 harakat',
    sampleOptionC: 'Memantul dengan bunyi qolqolah',
    sampleOptionD: 'Melebur sepenuhnya tanpa suara sengau',
    sampleCorrect: 'B',
    sampleExplanation: 'Ikhfa Haqiqi dibaca samar-samar antara Idzhar dan Idgham disertai ghunnah (dengung) sekitar 2 harakat.',
  },
  {
    name: 'Prakarya & Kewirausahaan (PKWU)',
    category: 'VOKASI_PRAKARYA',
    categoryLabel: 'Keterampilan & Vokasi',
    suggestedTitle: 'Asesmen Sumatif Prakarya & Kerajinan Bahan Lunak SMP',
    duration: 45,
    kkm: 75,
    sampleQuestionText: 'Manakah di bawah ini yang merupakan contoh bahan lunak alami dalam pembuatan produk kerajinan tangan...',
    sampleOptionA: 'Tanah liat, serat alam, dan getah nyatu',
    sampleOptionB: 'Polymer clay, lilin, dan plastisin',
    sampleOptionC: 'Sabun batangan, parafin, dan gips',
    sampleOptionD: 'Pecahan keramik, kaca, dan tembaga',
    sampleCorrect: 'A',
    sampleExplanation: 'Tanah liat, serat alam, dan getah nyatu diperoleh langsung dari alam tanpa proses kimiawi sintesis, sehingga tergolong bahan lunak alami.',
  },
  {
    name: 'Robotika & Pemrograman Dasar',
    category: 'VOKASI_PRAKARYA',
    categoryLabel: 'Teknologi & Vokasi Modern',
    suggestedTitle: 'Asesmen Keterampilan Robotika & Logika Mikrokontroler SMP',
    duration: 45,
    kkm: 75,
    sampleQuestionText: 'Komponen sensor pada robot beroda yang berfungsi mendeteksi jarak halangan di depannya menggunakan gelombang pantul adalah...',
    sampleOptionA: 'Sensor Ultrasonik (HC-SR04)',
    sampleOptionB: 'Motor Servo 9G',
    sampleOptionC: 'Buzzer Piezoelektrik',
    sampleOptionD: 'Modul Bluetooth HC-05',
    sampleCorrect: 'A',
    sampleExplanation: 'Sensor ultrasonik memancarkan gelombang suara frekuensi tinggi lalu mengukur waktu pantulan gelombang tersebut untuk menghitung jarak objek.',
  },
  {
    name: 'Bahasa Jepang',
    category: 'BAHASA_ASING',
    categoryLabel: 'Bahasa Asing Pilihan',
    suggestedTitle: 'Asesmen Bahasa Jepang Percakapan & Huruf Hiragana SMP',
    duration: 45,
    kkm: 75,
    sampleQuestionText: 'Salam yang diucapkan ketika pertama kali berkenalan dalam bahasa Jepang adalah...',
    sampleOptionA: 'Hajimemashite (初めまして)',
    sampleOptionB: 'Sayounara (さようなら)',
    sampleOptionC: 'Oyasuminasai (おやすみなさい)',
    sampleOptionD: 'Arigatou gozaimasu (ありがとうございます)',
    sampleCorrect: 'A',
    sampleExplanation: 'Hajimemashite diucapkan ketika pertama kali bertemu atau mengawali jikoshoukai (perkenalan diri).',
  },
  {
    name: 'Seni Karawitan & Musik Tradisional',
    category: 'PEMINATAN',
    categoryLabel: 'Seni Musik Daerah / Tradisional',
    suggestedTitle: 'Asesmen Apresiasi Karawitan & Tangga Nada Pentatonis SMP',
    duration: 40,
    kkm: 75,
    sampleQuestionText: 'Tangga nada tradisional Nusantara yang hanya memiliki 5 nada pokok dalam satu oktaf disebut laras tangga nada...',
    sampleOptionA: 'Pentatonis (Slendro dan Pelog)',
    sampleOptionB: 'Diatonis Mayor',
    sampleOptionC: 'Diatonis Minor Harmonis',
    sampleOptionD: 'Kromatis Melodis',
    sampleCorrect: 'A',
    sampleExplanation: 'Tangga nada pentatonis (penta = lima) adalah sistem tala 5 nada yang menjadi dasar gamelan dan musik karawitan daerah.',
  },
];

export const AddSubjectModal: React.FC<AddSubjectModalProps> = ({
  isOpen,
  onClose,
  exams,
  allQuestions,
  availableClasses = [...STANDARD_SMP_CLASS_LEVELS],
  onAddSubject,
  onDeleteSubject,
  onSelectSubjectForBank,
  generalSubjectNames,
}) => {
  const [activeTab, setActiveTab] = useState<'FORM' | 'LIST'>('FORM');
  const [subjectName, setSubjectName] = useState('');
  const [examTitle, setExamTitle] = useState('');
  const [category, setCategory] = useState<SubjectCategory>('MULOK');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [kkm, setKkm] = useState(75);
  const [randomize, setRandomize] = useState(true);
  const [targetClasses, setTargetClasses] = useState<string[]>(['ALL']);
  const [includeStarterQuestion, setIncludeStarterQuestion] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Custom Confirm Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  if (!isOpen) return null;

  // Filter non-general subjects among all exams
  const nonGeneralExams = exams.filter(
    (e) => !generalSubjectNames.includes(e.subject_name)
  );

  const handleApplyPreset = (preset: PresetSubject) => {
    setSubjectName(preset.name);
    setExamTitle(preset.suggestedTitle);
    setCategory(preset.category);
    setDurationMinutes(preset.duration);
    setKkm(preset.kkm);
    setIncludeStarterQuestion(true);
  };

  const handleSubjectNameChange = (val: string) => {
    setSubjectName(val);
    if (!examTitle || examTitle.startsWith('Asesmen')) {
      setExamTitle(`Asesmen ${val} SMP Semester Genap`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subjectName.trim();
    if (!cleanSubject) return;

    // Check if duplicate exists
    const duplicate = exams.find(
      (e) => e.subject_name.toLowerCase() === cleanSubject.toLowerCase()
    );

    const proceedWithCreation = () => {
      executeSubjectCreation(cleanSubject);
    };

    if (duplicate) {
      setConfirmModal({
        isOpen: true,
        title: 'Mata Pelajaran Duplikat',
        message: `Mata pelajaran "${cleanSubject}" sudah terdaftar di sistem. Tetap buat jadwal ujian baru untuk mapel ini?`,
        onConfirm: proceedWithCreation,
      });
      return;
    }

    executeSubjectCreation(cleanSubject);
  };

  const executeSubjectCreation = (cleanSubject: string) => {

    const normalizedTargetClasses = normalizeTargetClasses(targetClasses);
    const examId = `exam-custom-${Date.now()}`;
    const newExam: Exam = {
      id: examId,
      title: examTitle.trim() || `Asesmen ${cleanSubject} SMP`,
      subject_name: cleanSubject,
      duration_minutes: Number(durationMinutes) || 45,
      is_active: true,
      randomize_questions: randomize,
      total_questions: includeStarterQuestion ? 1 : 0,
      kkm: Number(kkm) || 75,
      target_classes: normalizedTargetClasses,
      created_at: new Date().toISOString(),
    };

    let starterQuestion: Question | undefined;
    if (includeStarterQuestion) {
      // Find matching preset or generate default
      const matchedPreset = PRESET_SUBJECTS.find(
        (p) => p.name.toLowerCase() === cleanSubject.toLowerCase()
      );

      if (matchedPreset) {
        starterQuestion = {
          id: `q-custom-${Date.now()}-1`,
          exam_id: examId,
          question_number: 1,
          question_type: 'PG_SEDERHANA',
          cognitive_level: 'L2_APLIKASI',
          target_classes: normalizedTargetClasses,
          question_text: matchedPreset.sampleQuestionText,
          score_weight: 10,
          option_a: matchedPreset.sampleOptionA,
          option_b: matchedPreset.sampleOptionB,
          option_c: matchedPreset.sampleOptionC,
          option_d: matchedPreset.sampleOptionD,
          correct_answer: matchedPreset.sampleCorrect,
          explanation: matchedPreset.sampleExplanation,
        };
      } else {
        starterQuestion = {
          id: `q-custom-${Date.now()}-1`,
          exam_id: examId,
          question_number: 1,
          question_type: 'PG_SEDERHANA',
          cognitive_level: 'L1_PEMAHAMAN',
          target_classes: normalizedTargetClasses,
          question_text: `Perhatikan kompetensi dasar materi pembelajaran **${cleanSubject}** berikut ini. Manakah prinsip dasar yang paling tepat sesuai kaidah pembelajaran mata pelajaran ${cleanSubject}?`,
          score_weight: 10,
          option_a: `Memahami konsep fundamental dan pengaplikasian praktis materi ${cleanSubject} dalam kehidupan sehari-hari`,
          option_b: `Hanya menghafal teori dasar tanpa perlu melakukan latihan atau analisis kontekstual`,
          option_c: `Mengabaikan integrasi nilai kearifan lokal atau etika keilmuan`,
          option_d: `Memfokuskan penilaian semata-mata pada kecepatan menyelesaikan tugas`,
          correct_answer: 'A',
          explanation: `Pembelajaran ${cleanSubject} menekankan penguasaan konsep esensial serta penerapannya secara bermakna dan kontekstual.`,
        };
      }
    }

    onAddSubject(newExam, starterQuestion);
    setSuccessMessage(`Mata Pelajaran "${cleanSubject}" berhasil ditambahkan ke Bank Soal!`);

    // Reset form
    setSubjectName('');
    setExamTitle('');
    setTargetClasses(['ALL']);

    setTimeout(() => {
      setSuccessMessage('');
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Kelola &amp; Tambah MAPEL Non-Umum
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Mulok &amp; Peminatan
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Tambahkan mata pelajaran muatan lokal (Bahasa Daerah), keagamaan khusus, keterampilan vokasi, atau bahasa asing ke dalam Bank Soal CBT.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation: Buat Mapel vs Daftar Mapel Terdaftar */}
        <div className="flex items-center gap-2 border-b border-slate-800/80 pt-3 pb-2 text-xs shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('FORM')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'FORM'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Mapel Baru</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('LIST')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'LIST'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Mapel Non-Umum Aktif ({nonGeneralExams.length})</span>
          </button>
        </div>

        {/* Toast / Notification */}
        {successMessage && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Body content with scroll */}
        <div className="overflow-y-auto space-y-4 pt-4 pr-1 text-xs">
          {activeTab === 'FORM' && (
            <>
              {/* Preset Rekomendasi 1-Klik */}
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                    Rekomendasi Cepat (Pilih Preset 1-Klik):
                  </span>
                  <span className="text-[10px] text-slate-400">Klik untuk isi otomatis</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_SUBJECTS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer flex items-center gap-1 ${
                        subjectName === preset.name
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700/80 hover:border-indigo-500'
                      }`}
                      title={preset.categoryLabel}
                    >
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Input */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Nama Mata Pelajaran (Non-Umum / Mulok) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bahasa Sunda, Bahasa Arab, Robotika..."
                      value={subjectName}
                      onChange={(e) => handleSubjectNameChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-100 font-semibold outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Kategori Mata Pelajaran
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-slate-100 outline-none transition cursor-pointer font-medium"
                    >
                      <option value="MULOK">Muatan Lokal (Bahasa Daerah / Budaya Lokal)</option>
                      <option value="AGAMA_KHUSUS">Keagamaan Khusus / Madrasah / Tahfidz</option>
                      <option value="VOKASI_PRAKARYA">Keterampilan / Prakarya / Vokasi / Robotika</option>
                      <option value="BAHASA_ASING">Bahasa Asing Pilihan (Arab, Jepang, Mandarin)</option>
                      <option value="PEMINATAN">Peminatan Akademik / Ekstrakurikuler Khusus</option>
                      <option value="LAINNYA">Lainnya (Mata Pelajaran Kustom)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Judul Ujian / Asesmen Bank Soal <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Asesmen Sumatif Bahasa Sunda Semester Genap 2026"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-100 outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Durasi Ujian (Menit)</span>
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={240}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-slate-400" />
                      <span>KKM Kelulusan</span>
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={kkm}
                      onChange={(e) => setKkm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-slate-300 font-semibold mb-1 flex items-center gap-1">
                      <Shuffle className="w-3.5 h-3.5 text-slate-400" />
                      <span>Acak Soal</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setRandomize(!randomize)}
                      className={`w-full py-2 px-3 rounded-xl font-semibold border transition cursor-pointer text-center ${
                        randomize
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {randomize ? 'Acak Soal: Aktif' : 'Urutan Tetap'}
                    </button>
                  </div>
                </div>

                {/* Pemilihan Kelas Target Ujian Sekolah */}
                <ClassTargetSelector
                  value={targetClasses}
                  onChange={setTargetClasses}
                  availableClasses={availableClasses}
                  label="Pemilihan Kelas yang Diberikan Ujian Sekolah"
                  helperText="Tentukan apakah mata pelajaran ini diujikan untuk seluruh siswa atau kelas tertentu saja."
                  compact
                />

                {/* Checkbox Starter Question */}
                <div className="p-3 bg-slate-950/70 border border-slate-800/90 rounded-2xl flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="starterQ"
                    checked={includeStarterQuestion}
                    onChange={(e) => setIncludeStarterQuestion(e.target.checked)}
                    className="mt-0.5 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="starterQ" className="cursor-pointer">
                    <span className="font-bold text-slate-200 block">
                      Buat 1 Contoh Soal Pembuka Siap Pakai di Bank Soal
                    </span>
                    <span className="text-slate-400 text-[11px] block mt-0.5">
                      Sistem akan membuat 1 butir soal relevan sesuai mapel agar Anda bisa langsung mencoba simulasi CBT atau menambah butir soal berikutnya.
                    </span>
                  </label>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold transition cursor-pointer shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambahkan ke Bank Soal</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'LIST' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span>
                  Menampilkan {nonGeneralExams.length} mata pelajaran non-umum yang telah dibuat di sistem.
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('FORM')}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Mapel Baru</span>
                </button>
              </div>

              {nonGeneralExams.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/50 border border-slate-800 rounded-2xl space-y-3">
                  <Layers className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-slate-400 font-medium">
                    Belum ada mata pelajaran non-umum yang ditambahkan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('FORM')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Buat Mapel Non-Umum Sekarang</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {nonGeneralExams.map((ex) => {
                    const qCount = allQuestions.filter((q) => q.exam_id === ex.id).length;
                    return (
                      <div
                        key={ex.id}
                        className="bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              Mapel Non-Umum
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                              {formatTargetClassesLabel(ex.target_classes)}
                            </span>
                            <span className="font-bold text-white text-sm">{ex.subject_name}</span>
                          </div>
                          <p className="text-xs text-slate-400">{ex.title}</p>
                          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                            <span>Durasi: {ex.duration_minutes} Menit</span>
                            <span>•</span>
                            <span>KKM: {ex.kkm}</span>
                            <span>•</span>
                            <span className="text-indigo-400 font-semibold">{qCount} Butir Soal</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSubjectForBank(ex.id);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <span>Buka di Bank Soal</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: 'Hapus Mata Pelajaran',
                                message: `Hapus mata pelajaran "${ex.subject_name}" beserta seluruh soal di dalamnya?`,
                                onConfirm: () => onDeleteSubject(ex.id),
                              });
                            }}
                            className="p-1.5 rounded-xl bg-rose-600/10 hover:bg-rose-600/30 border border-rose-500/30 text-rose-400 hover:text-rose-300 transition cursor-pointer"
                            title="Hapus Mapel"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Render Custom Confirm Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{confirmModal.title}</h3>
                <p className="text-xs text-slate-400">Konfirmasi Kelola Mapel</p>
              </div>
            </div>
            <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
              {confirmModal.message}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                  confirmModal.onConfirm();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer shadow-lg shadow-rose-600/20"
              >
                Oke, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
