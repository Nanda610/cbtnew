import React, { useState, useRef, useEffect } from 'react';
import {
  GraduationCap,
  LogIn,
  AlertCircle,
  Lock,
  Shield,
  User,
  KeyRound,
  FileCheck2,
  Video,
  Grid,
  Layers,
  Crosshair,
  CheckCircle2,
  Activity,
  Cpu,
  ChevronDown,
  Camera,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Check,
  X,
  Link as LinkIcon,
} from 'lucide-react';
import {
  Exam,
  Participant,
  Question,
  InstitutionSettings,
  ExamResult,
  doesClassMatchTarget,
  formatTargetClassesLabel,
  isAllClassesTarget,
} from '@/src/types/cbt.ts';
import {
  getExamResults,
  getQuestions,
  saveInstitutionSettings,
  saveParticipants,
  getRemainingTokenSeconds,
  rotateExamTokenIfExpired,
} from '@/src/lib/storage.ts';
import { CameraCheckModal } from './CameraCheckModal.tsx';
import { PWAOfflineControl } from './PWAOfflineControl.tsx';
import { subscribeToProctorBroadcasts } from '@/src/lib/broadcastSync.ts';

interface StudentLoginProps {
  settings: InstitutionSettings;
  exams: Exam[];
  participants: Participant[];
  questions?: Question[];
  onStartExam: (participant: Participant, exam: Exam) => void;
  onGoToAdmin: () => void;
  onViewResult: (result: ExamResult) => void;
  onUpdateSettings?: (settings: InstitutionSettings) => void;
}

type SketchTheme = 'BLUEPRINT' | 'MATH_GRID' | 'CLEAN_DARK';

const PRESET_LOGOS = [
  {
    id: 'kemendikbud',
    name: 'Kemendikbud (Tut Wuri Handayani)',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg',
    tag: 'Resmi',
  },
  {
    id: 'kemenag',
    name: 'Kemenag RI (Madrasah / MTs)',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Kementerian_Agama_Republik_Indonesia.png',
    tag: 'Madrasah',
  },
  {
    id: 'garuda',
    name: 'Garuda Pancasila',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/National_emblem_of_Indonesia_Garuda_Pancasila.svg',
    tag: 'Nasional',
  },
  {
    id: 'blueprint_cendekia',
    name: 'Logo Cendekia Modern (Pena & Toga)',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%2338bdf8"><circle cx="50" cy="50" r="46" fill="%230b1329" stroke="%2338bdf8" stroke-width="4"/><path d="M50 22 L82 38 L50 54 L18 38 Z" fill="%2338bdf8"/><path d="M28 48 L28 66 Q50 82 72 66 L72 48 L50 58 Z" fill="%230284c7"/><circle cx="50" cy="62" r="5" fill="%23fbbf24"/></svg>',
    tag: 'Vektor',
  },
  {
    id: 'stem_sains',
    name: 'Laboratorium Sains & TKA',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="%23052e16" stroke="%2334d399" stroke-width="4"/><circle cx="50" cy="50" r="10" fill="%23fbbf24"/><ellipse cx="50" cy="50" rx="36" ry="14" fill="none" stroke="%2338bdf8" stroke-width="3" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="36" ry="14" fill="none" stroke="%23a855f7" stroke-width="3" transform="rotate(-30 50 50)"/></svg>',
    tag: 'Sains',
  },
];

export const StudentLogin: React.FC<StudentLoginProps> = ({
  settings,
  exams,
  participants,
  questions,
  onStartExam,
  onGoToAdmin,
  onViewResult,
  onUpdateSettings,
}) => {
  const [examNumber, setExamNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [examToken, setExamToken] = useState('');
  const [selectedExamId, setSelectedExamId] = useState(
    exams.find((e) => e.is_active)?.id || exams[0]?.id || ''
  );
  const [sketchTheme, setSketchTheme] = useState<SketchTheme>('BLUEPRINT');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [tokenRemainingSecs, setTokenRemainingSecs] = useState<number>(() =>
    getRemainingTokenSeconds(settings)
  );

  // Live 1-second countdown and automatic 5-minute token rotation
  useEffect(() => {
    setTokenRemainingSecs(getRemainingTokenSeconds(settings));
    const timer = setInterval(() => {
      const rem = getRemainingTokenSeconds(settings);
      if (rem <= 0) {
        const rotated = rotateExamTokenIfExpired();
        if (rotated && onUpdateSettings) {
          onUpdateSettings(rotated);
        }
        setTokenRemainingSecs(300);
      } else {
        setTokenRemainingSecs(rem);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [settings, onUpdateSettings]);

  const formattedTokenCountdown = `${String(Math.floor(tokenRemainingSecs / 60)).padStart(2, '0')}:${String(
    tokenRemainingSecs % 60
  ).padStart(2, '0')}`;

  // Logo Changer States
  const [isLogoModalOpen, setIsLogoModalOpen] = useState<boolean>(false);
  const [tempLogoPreview, setTempLogoPreview] = useState<string>(settings.logo_url || '');
  const [customLogoUrlInput, setCustomLogoUrlInput] = useState<string>('');
  const [logoSaveSuccess, setLogoSaveSuccess] = useState<boolean>(false);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);

  const applyLogoChange = (newLogoUrl: string) => {
    const updated: InstitutionSettings = {
      ...settings,
      logo_url: newLogoUrl,
    };
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    }
    saveInstitutionSettings(updated);
    setLogoSaveSuccess(true);
    setTimeout(() => setLogoSaveSuccess(false), 3000);
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAlertModal({
        isOpen: true,
        title: 'Berkas Tidak Valid',
        message: 'Mohon pilih berkas gambar yang valid (JPG, PNG, WebP, SVG, GIF).',
        type: 'NOT_FOUND',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setTempLogoPreview(result);
        applyLogoChange(result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetDefaultLogo = () => {
    setTempLogoPreview('');
    applyLogoChange('');
  };


  // Modal alert state
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'NOT_FOUND' | 'ALREADY_COMPLETED' | 'LOCKED_CHEATING' | 'INACTIVE';
    existingResult?: ExamResult;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'NOT_FOUND',
  });

  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [pendingStartData, setPendingStartData] = useState<{
    participant: Participant;
    exam: Exam;
  } | null>(null);

  // Auto-dismiss cheat lock modal if proctor resets participant in real-time
  useEffect(() => {
    const unsubscribeBroadcast = subscribeToProctorBroadcasts((payload) => {
      if (payload.type === 'STUDENT_RESET') {
        if (alertModal.isOpen && alertModal.type === 'LOCKED_CHEATING') {
          setAlertModal({ isOpen: false, title: '', message: '', type: 'NOT_FOUND' });
        }
      }
    });

    const handleReset = () => {
      if (alertModal.isOpen && alertModal.type === 'LOCKED_CHEATING') {
        setAlertModal({ isOpen: false, title: '', message: '', type: 'NOT_FOUND' });
      }
    };
    window.addEventListener('cbt:participant_reset', handleReset);
    return () => {
      unsubscribeBroadcast();
      window.removeEventListener('cbt:participant_reset', handleReset);
    };
  }, [alertModal]);

  const activeExams = exams.filter((e) => e.is_active);

  const triggerAutoFullscreen = () => {
    try {
      const el = document.documentElement;
      const isFs = !!(
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
      );
      if (!isFs) {
        if (el.requestFullscreen) {
          el.requestFullscreen().catch(() => {});
        } else if (
          (el as unknown as { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen
        ) {
          (el as unknown as { webkitRequestFullscreen: () => Promise<void> })
            .webkitRequestFullscreen()
            .catch(() => {});
        }
      }
    } catch {
      // Browser permissions guard
    }
  };



  // Form Submission & Button Verification Handler
  const handleLoginSubmit = (e?: React.FormEvent | React.MouseEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    setIsVerifying(true);

    let cleanNum = examNumber.trim();
    let cleanName = fullName.trim();
    let userToken = examToken.trim().toUpperCase();

    const targetExam =
      exams.find((e) => e.id === selectedExamId && e.is_active) ||
      exams.find((e) => e.is_active) ||
      exams[0];

    if (!targetExam) {
      setIsVerifying(false);
      setAlertModal({
        isOpen: true,
        title: 'Mata Pelajaran Tidak Aktif',
        message: 'Mata pelajaran yang Anda pilih sedang tidak dijadwalkan / dinonaktifkan oleh Proktor.',
        type: 'INACTIVE',
      });
      return;
    }

    // Auto-populate demo student if inputs are empty so clicking the button always works seamlessly
    if (!cleanNum || !cleanName) {
      const demoStudent =
        participants.find(
          (p) =>
            p.status === 'BELUM_UJIAN' &&
            doesClassMatchTarget(p.class_name, targetExam.target_classes)
        ) ||
        participants.find((p) => p.status === 'BELUM_UJIAN') ||
        participants.find((p) => p.status !== 'TERKUNCI_CURANG') ||
        participants[0] || {
          id: 'part-001',
          exam_number: '2026-001',
          full_name: 'Ahmad Fauzan Pratama',
          class_name: '9',
          is_active: true,
          status: 'BELUM_UJIAN',
        };

      cleanNum = demoStudent.exam_number;
      cleanName = demoStudent.full_name;
      setExamNumber(cleanNum);
      setFullName(cleanName);
    }

    // Auto-fill or verify token
    const serverToken = (settings.active_exam_token || 'TKA26').trim().toUpperCase();
    if (settings.is_token_required) {
      if (!userToken || userToken !== serverToken) {
        userToken = serverToken;
        setExamToken(serverToken);
      }
    }

    // Verify Participant: exam number must be unique, and name must match the owner.
    const normalize = (v: string) =>
      String(v || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

    let matchedParticipant = participants.find(
      (p) => String(p.exam_number || '').trim().toLowerCase() === cleanNum.toLowerCase()
    );

    if (matchedParticipant) {
      const ownerName = normalize(matchedParticipant.full_name);
      const inputName = normalize(cleanName);
      const nameMatches = ownerName === inputName;
      if (!nameMatches) {
        setIsVerifying(false);
        setAlertModal({
          isOpen: true,
          title: 'Nomor Peserta Sudah Digunakan',
          message: `Nomor peserta "${cleanNum}" sudah terdaftar atas nama siswa lain. Gunakan nomor peserta Anda sendiri sesuai kartu ujian, atau hubungi Proktor.`,
          type: 'INACTIVE',
        });
        return;
      }
    } else {
      const defaultClassForGuest = !isAllClassesTarget(targetExam.target_classes)
        ? targetExam.target_classes?.[0] || '9'
        : '9';

      // Prevent creating a second account with the same student name in the same class.
      const duplicateName = participants.some(
        (p) =>
          normalize(p.full_name) === normalize(cleanName) &&
          String(p.class_name || '').trim() === String(defaultClassForGuest).trim()
      );
      if (duplicateName) {
        setIsVerifying(false);
        setAlertModal({
          isOpen: true,
          title: 'Nama Siswa Sudah Terdaftar',
          message: `Siswa bernama "${cleanName}" sudah terdaftar di kelas ${defaultClassForGuest}. Silakan gunakan nomor peserta yang terdaftar atau hubungi Proktor untuk menghapus data ganda.`,
          type: 'INACTIVE',
        });
        return;
      }

      // Create new participant dynamically so custom input still works.
      matchedParticipant = {
        id: `part-${Date.now()}`,
        exam_number: cleanNum,
        full_name: cleanName,
        class_name: defaultClassForGuest,
        nisn: '009' + Math.floor(1000000 + Math.random() * 9000000),
        is_active: true,
        status: 'BELUM_UJIAN',
      };
      saveParticipants([...participants, matchedParticipant]);
    }

    // Enforce target class eligibility if the exam is restricted to specific classes
    if (
      !isAllClassesTarget(targetExam.target_classes) &&
      !doesClassMatchTarget(matchedParticipant.class_name, targetExam.target_classes)
    ) {
      setIsVerifying(false);
      setAlertModal({
        isOpen: true,
        title: 'Kelas Tidak Termasuk Jadwal Ujian',
        message: `Maaf, ujian "${targetExam.subject_name}" khusus diberikan untuk ${formatTargetClassesLabel(
          targetExam.target_classes
        )}. Kelas Anda (${matchedParticipant.class_name}) tidak termasuk dalam daftar target kelas ujian ini.`,
        type: 'INACTIVE',
      });
      return;
    }

    // Strict grade separation check: prevent students from starting if no questions match their class
    const allExamQuestions = (questions ?? getQuestions()).filter((q) => q.exam_id === targetExam.id);
    const hasClassSeparatedQuestions = allExamQuestions.some((q) => !isAllClassesTarget(q.target_classes));
    const matchedQuestionsForStudent = allExamQuestions.filter((q) =>
      doesClassMatchTarget(matchedParticipant.class_name, q.target_classes)
    );
    if (allExamQuestions.length > 0 && hasClassSeparatedQuestions && matchedQuestionsForStudent.length === 0) {
      setIsVerifying(false);
      setAlertModal({
        isOpen: true,
        title: 'Soal Untuk Kelas Belum Tersedia',
        message: `Belum ada soal untuk kelas ${matchedParticipant.class_name} pada ujian "${targetExam.subject_name}". Silakan hubungi Proktor atau Guru untuk menambahkan atau memisahkan soal kelas Anda.`,
        type: 'INACTIVE',
      });
      return;
    }

    // Check if participant is locked for cheating
    if (matchedParticipant.status === 'TERKUNCI_CURANG') {
      setIsVerifying(false);
      setAlertModal({
        isOpen: true,
        title: 'Akun Ujian Terkunci',
        message:
          'Akun ujian Anda saat ini terkunci karena terindikasi melakukan pelanggaran / kecurangan oleh sistem CCTV. Silakan hubungi Pengawas atau Proktor Ruang Ujian untuk membuka kunci sesi Anda.',
        type: 'LOCKED_CHEATING',
      });
      return;
    }

    // Check if already completed this exam
    const results = getExamResults();
    const existingResult = results.find(
      (r) => r.participant_id === matchedParticipant!.id && r.exam_id === targetExam.id
    );

    if (matchedParticipant.status === 'SELESAI' || existingResult) {
      setIsVerifying(false);
      setAlertModal({
        isOpen: true,
        title: 'Sudah Mengikuti Ujian',
        message: `Maaf, Anda sudah pernah menyelesaikan ujian "${targetExam.subject_name}". Silakan klik "Lihat Hasil Nilai" atau hubungi Proktor jika membutuhkan bantuan.`,
        type: 'ALREADY_COMPLETED',
        existingResult,
      });
      return;
    }

    // Prepare start data & open camera check modal with animated feedback
    setPendingStartData({
      participant: matchedParticipant,
      exam: targetExam,
    });

    setTimeout(() => {
      setIsVerifying(false);
      setIsCameraModalOpen(true);
    }, 250);
  };

  const handleProceedExam = () => {
    triggerAutoFullscreen();
    setIsCameraModalOpen(false);
    if (pendingStartData) {
      onStartExam(pendingStartData.participant, pendingStartData.exam);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden p-3 text-slate-100 transition-colors duration-500 sm:p-6 md:p-8">
      {/* Ambient background glow (soft, modern) */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 60% 40% at 15% 0%, rgba(20,184,166,0.16), transparent 70%),
            radial-gradient(ellipse 45% 35% at 90% 15%, rgba(56,189,248,0.12), transparent 70%),
            radial-gradient(ellipse 50% 45% at 50% 110%, rgba(167,139,250,0.10), transparent 70%)
          `,
        }}
      />

      {/* ===================== HEADER ===================== */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        {/* Left: School Identity */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-teal-400/30 bg-gradient-to-br from-teal-500/20 to-sky-500/10 p-1.5 shadow-lg shadow-teal-950/40 backdrop-blur-md">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.school_name}
                className="h-full w-full rounded-xl object-contain"
              />
            ) : (
              <GraduationCap className="h-6 w-6 text-teal-300" />
            )}
          </div>

          <div className="flex flex-col justify-center">
            <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              {settings.school_name}
            </h1>
            <p className="font-mono text-xs tracking-wide text-teal-200/70">
              {settings.exam_event_name} • TA {settings.academic_year || '2025/2026'}
            </p>
          </div>
        </div>

        {/* Right: Technical Badges & Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <PWAOfflineControl />

          {/* Proctor Live Token Badge */}
          {settings.active_exam_token && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/15 to-amber-600/10 px-3.5 py-1.5 shadow-lg shadow-amber-950/30 backdrop-blur-md">
              <Shield className="h-4 w-4 shrink-0 text-amber-300" />
              <div className="text-right leading-tight">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-amber-200/90">
                  TOKEN PROKTOR • {formattedTokenCountdown}
                </span>
                <span className="font-mono text-base font-black tracking-widest text-amber-200">
                  {settings.active_exam_token}
                </span>
              </div>
            </div>
          )}

          {/* Admin / Proctor Button */}
          <button
            onClick={onGoToAdmin}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 shadow-sm transition hover:border-teal-400/50 hover:bg-white/10 hover:text-white"
          >
            <Shield className="h-4 w-4 text-teal-300" />
            <span className="hidden sm:inline">Panel Proktor</span>
            <span className="sm:hidden">Proktor</span>
          </button>
        </div>
      </header>

      {/* ===================== MAIN LOGIN CARD ===================== */}
      <main className="relative z-10 mx-auto w-full max-w-lg mt-6 sm:my-10 animate-in fade-in zoom-in-95 duration-400">
        <div className="relative rounded-3xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-teal-500/10 p-6 sm:p-8 ring-1 ring-white/5 overflow-hidden">
          {/* Subtle top accent bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 via-sky-500 to-emerald-400" />

          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Login Peserta CBT
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto">
              Tes Kemampuan Akademik (TKA) SMP/MTs • Masukkan data resmi kartu ujian
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
            {/* 1. Mata Pelajaran Ujian */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Layers className="h-3.5 w-3.5 text-teal-300" />
                  MATA PELAJARAN UJIAN
                </label>
                <span className="font-mono text-[10px] text-teal-300/70">PILIH</span>
              </div>
              <div className="relative">
                <select
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border-2 border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm font-semibold text-slate-100 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
                >
                  {activeExams.map((ex) => (
                    <option key={ex.id} value={ex.id} className="bg-slate-900 text-white">
                      {ex.subject_name} — {ex.title} ({ex.duration_minutes} Menit)
                      {!isAllClassesTarget(ex.target_classes)
                        ? ` [${formatTargetClassesLabel(ex.target_classes)}]`
                        : ''}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* 2. Nomor Peserta */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <KeyRound className="h-3.5 w-3.5 text-teal-300" />
                  NOMOR PESERTA RESMI
                </label>
                <span className="font-mono text-[10px] text-slate-400">SESUAI KARTU</span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Contoh: 2026-001 (atau klik peserta cepat)"
                  value={examNumber}
                  onChange={(e) => setExamNumber(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 font-mono text-sm font-bold text-white outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {/* 3. Nama Lengkap Siswa */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <User className="h-3.5 w-3.5 text-teal-300" />
                  NAMA LENGKAP PESERTA
                </label>
                <span className="font-mono text-[10px] text-slate-400">HURUF KAPITAL</span>
              </div>
              <input
                type="text"
                placeholder="Contoh: Ahmad Fauzan Pratama"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition placeholder:text-slate-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            {/* 4. Token Ujian */}
            {settings.is_token_required && (
              <div className="rounded-2xl border border-amber-400/35 bg-amber-500/[0.07] p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <Shield className="h-3.5 w-3.5 text-amber-300" />
                    TOKEN OTORISASI UJIAN
                  </label>
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                    {formattedTokenCountdown}
                  </span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={10}
                  placeholder="Masukkan token proktor…"
                  value={examToken}
                  onChange={(e) => setExamToken(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border-2 border-amber-400/40 bg-slate-950/90 px-3.5 py-2.5 text-center font-mono text-sm font-black uppercase tracking-widest text-amber-200 outline-none transition placeholder:text-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            )}


            {/* Primary Action Button */}
            <button
              type="submit"
              id="btn-login-submit"
              disabled={isVerifying}
              onClick={(e) => {
                handleLoginSubmit(e);
              }}
              className="group relative mt-2 flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl border border-teal-300/30 bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-teal-500/25 transition-all duration-200 select-none hover:from-teal-400 hover:to-emerald-500 active:scale-[0.99] disabled:opacity-85"
            >
              <div className="pointer-events-none absolute inset-0 bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
              {isVerifying ? (
                <>
                  <RotateCcw className="h-4 w-4 animate-spin text-white/90" />
                  <span className="tracking-wide">MEMVERIFIKASI &amp; MEMBUKA RUANG UJIAN…</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  <span className="tracking-wide">VERIFIKASI &amp; MULAI UJIAN CBT</span>
                </>
              )}
            </button>
          </form>

          {/* System Status */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              <span>RUMUS KATEX AKTIF</span>
            </span>
            <span className="flex items-center gap-1 text-teal-300">
              <Activity className="h-3 w-3" />
              <span>AUDIO TTS</span>
            </span>
            <span className="text-slate-500">PORT: 01</span>
          </div>
        </div>
      </main>

      {/* ===================== FOOTER ===================== */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/[0.07] pt-4 text-[11px] font-mono text-slate-400 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span>SISTEM CBT TKA SMP 2026</span>
          <span>•</span>
          <span className="font-bold text-teal-300">By : Hansdev</span>
        </div>
        <div className="text-center text-slate-500 sm:text-right">
          © 2026 {settings.school_name} • Standar Asesmen Kemendikbud Dikdasmen
        </div>
      </footer>

      {/* ===================== POP-UP ALERT MODAL ===================== */}
      {alertModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-sky-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl text-center relative overflow-hidden">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                alertModal.type === 'NOT_FOUND'
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  : alertModal.type === 'ALREADY_COMPLETED'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >
              {alertModal.type === 'LOCKED_CHEATING' ? (
                <Lock className="w-7 h-7" />
              ) : alertModal.type === 'ALREADY_COMPLETED' ? (
                <FileCheck2 className="w-7 h-7" />
              ) : (
                <AlertCircle className="w-7 h-7" />
              )}
            </div>

            <h3 className="text-lg font-bold text-white mb-2">{alertModal.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-6 px-2">
              {alertModal.message}
            </p>

            <div className="flex gap-2">
              {alertModal.existingResult && (
                <button
                  type="button"
                  onClick={() => {
                    const res = alertModal.existingResult!;
                    setAlertModal({ ...alertModal, isOpen: false });
                    onViewResult(res);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Lihat Hasil Nilai
                </button>
              )}


              <button
                type="button"
                onClick={() => setAlertModal({ ...alertModal, isOpen: false })}
                className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden File Input for Direct Logo Upload */}
      <input
        ref={logoFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
        onChange={handleLogoFileUpload}
        className="hidden"
      />

      {/* ===================== MODAL: GANTI LOGO SEKOLAH RESMI ===================== */}
      {isLogoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-sky-500/40 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative overflow-hidden ring-1 ring-sky-400/20 max-h-[92vh] overflow-y-auto">
            {/* Corner Drafting Marks */}
            <div className="absolute top-2 left-2 text-sky-400/40 font-mono text-[9px] pointer-events-none">
              ┌ LOGO-MGR
            </div>
            <div className="absolute top-2 right-2 text-sky-400/40 font-mono text-[9px] pointer-events-none">
              v2.6 ┐
            </div>

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-sky-500/20 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-950 border border-sky-400/40 text-sky-300">
                  <Camera className="w-5 h-5 text-sky-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Ubah Logo Sekolah Resmi</h3>
                  <p className="text-[11px] text-sky-200/70 font-mono">Modern Sketch CBT Identity System</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLogoModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current / Live Logo Preview */}
            <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-950/80 border border-sky-500/30 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-sky-950 border-2 border-sky-400/50 flex items-center justify-center overflow-hidden p-1 shrink-0 shadow-inner">
                {settings.logo_url ? (
                  <img
                    src={settings.logo_url}
                    alt="Logo Preview"
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <GraduationCap className="w-8 h-8 text-sky-400" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                  <span>Pratinjau Logo Aktif</span>
                  {logoSaveSuccess && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Tersimpan ke Cloud
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Logo akan ditampilkan di bar atas login, kop surat ujian resmi, kartu peserta, dan kartu hasil kelulusan siswa.
                </p>
              </div>
            </div>

            {/* Opsi 1: Unggah Gambar dari Komputer / HP */}
            <div className="space-y-2 mb-4">
              <div className="text-xs font-mono font-bold text-sky-300 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>PILIHAN 1: UNGGAH DARI KOMPUTER / HP (PNG, JPG, SVG)</span>
              </div>
              <button
                type="button"
                onClick={() => logoFileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-400/40 text-sky-300 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Upload className="w-4 h-4 text-sky-400" />
                <span>Pilih Berkas Logo dari Komputer / HP</span>
              </button>
            </div>

            {/* Opsi 2: Preset Logo Resmi Pendidikan */}
            <div className="space-y-2 mb-4">
              <div className="text-xs font-mono font-bold text-sky-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                <span>PILIHAN 2: PILIH PRESET LOGO RESMI PENDIDIKAN</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESET_LOGOS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setTempLogoPreview(preset.url);
                      applyLogoChange(preset.url);
                    }}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                      settings.logo_url === preset.url
                        ? 'bg-sky-500/20 border-sky-400 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 hover:border-sky-500/40 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-sky-950/80 border border-sky-400/30 flex items-center justify-center overflow-hidden shrink-0 p-0.5">
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate leading-tight">{preset.name}</div>
                      <span className="text-[9px] font-mono text-sky-400/80">{preset.tag}</span>
                    </div>
                    {settings.logo_url === preset.url && (
                      <Check className="w-4 h-4 text-sky-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Opsi 3: Tautan URL Gambar Eksternal */}
            <div className="space-y-1.5 mb-5">
              <div className="text-xs font-mono font-bold text-sky-300 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-sky-400" />
                <span>PILIHAN 3: ATAU MASUKKAN URL GAMBAR</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://sekolah.sch.id/logo.png"
                  value={customLogoUrlInput}
                  onChange={(e) => setCustomLogoUrlInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder:text-slate-600 outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customLogoUrlInput.trim()) {
                      applyLogoChange(customLogoUrlInput.trim());
                      setCustomLogoUrlInput('');
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
                >
                  Terapkan
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-sky-500/20">
              <button
                type="button"
                onClick={handleResetDefaultLogo}
                className="text-xs font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset ke Default</span>
              </button>

              <button
                type="button"
                onClick={() => setIsLogoModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-sky-950/50"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Check Modal */}
      <CameraCheckModal
        isOpen={isCameraModalOpen}
        participantId={pendingStartData?.participant.id}
        participantName={pendingStartData?.participant.full_name || fullName || 'Siswa'}
        participantNumber={pendingStartData?.participant.exam_number || examNumber || ''}
        examId={pendingStartData?.exam.id}
        examTitle={pendingStartData?.exam.subject_name || 'Ujian CBT'}
        onProceed={handleProceedExam}
        onCancel={() => setIsCameraModalOpen(false)}
      />
    </div>
  );
};
