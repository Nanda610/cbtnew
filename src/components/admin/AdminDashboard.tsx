import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  Users,
  HelpCircle,
  BarChart3,
  RotateCcw,
  Settings,
  FileCode2,
  LogOut,
  Plus,
  Trash2,
  Edit,
  Download,
  Upload,
  Search,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  Lock,
  Printer,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Move,
  X,
  Check,
  Layout,
  Maximize2,
  FileCheck,
  CheckSquare,
  ArrowRightLeft,
  FileText,
  Shield,
  KeyRound,
  RefreshCw,
  Database,
  Award,
  Cpu,
  Sliders,
  CreditCard,
  User,
  Presentation,
  Bot,
  Video,
  Layers,
  Camera,
  GraduationCap,
  Cloud,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  InstitutionSettings,
  Exam,
  Participant,
  Question,
  ExamResult,
  OptionKey,
  QuestionType,
  ImagePosition,
  ImageAlignment,
  ImageSize,
  CategoryStatement,
  MatchingPremise,
  MatchingTarget,
  CognitiveLevel,
  EssayAIEvaluation,
  ItemAnalysis,
  UserAccount,
  UserAccountRole,
  formatCognitiveLevelLabel,
  isCategoryAnswerCorrect,
  extractAvailableClassOptions,
  normalizeTargetClasses,
  formatTargetClassesLabel,
  doesClassMatchTarget,
  isAllClassesTarget,
} from '@/src/types/cbt.ts';
import { ClassTargetSelector } from './ClassTargetSelector.tsx';
import { MathRenderer } from '@/src/components/cbt/MathRenderer.tsx';
import { QuestionAudioPlayer } from '@/src/components/cbt/QuestionAudioPlayer.tsx';
import { MatchingLineConnector } from '@/src/components/cbt/MatchingLineConnector.tsx';
import { QuestionStimulusView } from '@/src/components/cbt/QuestionStimulusView.tsx';
import { QuestionImportExportModal } from './QuestionImportExportModal.tsx';
import { PRDArchitectureViewer } from './PRDArchitectureViewer.tsx';
import { AutoCorrectionExamReviewModal } from './AutoCorrectionExamReviewModal.tsx';
import {
  StudentLoginCardModal,
  DEFAULT_STAMP_DATA_URL,
  DEFAULT_SIGNATURE_DATA_URL,
} from './StudentLoginCardModal.tsx';
import { StaffIdCardModal } from './StaffIdCardModal.tsx';
import { InteractiveGuidePresentation } from './InteractiveGuidePresentation.tsx';
import { AddSubjectModal } from './AddSubjectModal.tsx';
import { ProctorMonitoringRoom } from './ProctorMonitoringRoom.tsx';
import { ExamSessionManagement } from './ExamSessionManagement.tsx';
import { KemendikbudOfficialDocs } from './KemendikbudOfficialDocs.tsx';
import { UserAccountsManager } from './UserAccountsManager.tsx';
import { BloggerEmbedGuideModal } from './BloggerEmbedGuideModal.tsx';
import { SupabaseSyncModal } from './SupabaseSyncModal.tsx';
import { AiQuestionStudioColumn, GeneratedAiQuestionData } from './AiQuestionStudioColumn.tsx';
import { SmartTkaGeneratorModal } from './SmartTkaGeneratorModal.tsx';
import { ManualScoreModal } from './ManualScoreModal.tsx';
import { PWAOfflineControl } from '@/src/components/cbt/PWAOfflineControl.tsx';
import { isOfflineModeEnabled, gradeEssayOfflineClient } from '@/src/lib/offlineEngine.ts';
import { ALL_SMP_GENERAL_EXAMS } from '@/src/lib/defaultTkaQuestions.ts';
import {
  saveInstitutionSettings,
  saveExams,
  markExamDeleted,
  saveParticipants,
  markParticipantDeleted,
  recoverAllMissingParticipants,
  saveQuestions,
  getDeletedQuestions,
  archiveDeletedQuestions,
  removeDeletedQuestions,
  dedupeQuestions,
  questionFingerprint,
  persistQuestionsToFirestore,
  saveExamResults,
  resetParticipantSession,
  resetAllCheatingLocks,
  resetAllResultsAndSessions,
  resetAllDataToDefaults,
  syncAllSmpGeneralSubjects,
  downloadDatabaseBackupJson,
  restoreFullDatabaseBackup,
  calculateItemAnalysis,
  getMonitoringFeeds,
  initFirestoreDatabase,
  getRoomProctors,
  getExamReportMetadata,
  getUserAccounts,
} from '@/src/lib/storage.ts';

const PRESET_LOGOS = [
  {
    id: 'tutwuri',
    name: 'Tut Wuri Handayani (Kemdikbud)',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg',
    tag: 'KEMDIKBUD',
  },
  {
    id: 'kemenag',
    name: 'Ikhlas Beramal (Kemenag / Madrasah)',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Logo_Kementerian_Agama_RI.svg',
    tag: 'KEMENAG',
  },
  {
    id: 'dinas',
    name: 'Logo Pendidikan Nasional',
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Logo_Kemdikbud.png',
    tag: 'NASIONAL',
  },
];

interface AdminDashboardProps {
  settings: InstitutionSettings;
  exams: Exam[];
  participants: Participant[];
  questions: Question[];
  results: ExamResult[];
  userRole?: UserAccountRole;
  loggedInUserAccount?: UserAccount | null;
  onUpdateSettings: (settings: InstitutionSettings) => void;
  onUpdateExams: (exams: Exam[]) => void;
  onUpdateParticipants: (participants: Participant[]) => void;
  onUpdateQuestions: (questions: Question[]) => void;
  onUpdateResults?: (results: ExamResult[]) => void;
  onLogoutAdmin: () => void;
}

type AdminTab =
  | 'OVERVIEW'
  | 'MONITORING'
  | 'SESSIONS'
  | 'PARTICIPANTS'
  | 'EXAMS'
  | 'QUESTIONS'
  | 'RESULTS'
  | 'ACCOUNTS'
  | 'RESET'
  | 'PRD'
  | 'GUIDE';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  settings,
  exams,
  participants,
  questions,
  results,
  userRole = 'ADMIN',
  loggedInUserAccount,
  onUpdateSettings,
  onUpdateExams,
  onUpdateParticipants,
  onUpdateQuestions,
  onUpdateResults,
  onLogoutAdmin,
}) => {
  const isPengawas = userRole === 'PENGAWAS';
  const isGuru = userRole === 'GURU';
  const [activeTab, setActiveTab] = useState<AdminTab>(
    userRole === 'PENGAWAS' ? 'MONITORING' : userRole === 'GURU' ? 'QUESTIONS' : 'OVERVIEW'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [participantPage, setParticipantPage] = useState(1);
  const [questionPage, setQuestionPage] = useState(1);
  const [resultsPage, setResultsPage] = useState(1);
  const [examPage, setExamPage] = useState(1);

  // Custom Confirm Modal State (replaces browser confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    confirmText?: string;
    confirmStyle?: 'danger' | 'warning' | 'indigo';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Settings State
  const [tempSettings, setTempSettings] = useState<InstitutionSettings>(settings);
  const [settingsSuccessMsg, setSettingsSuccessMsg] = useState('');
  const settingsFormDirty = React.useRef(false);
  const [previewKemendikbudDoc, setPreviewKemendikbudDoc] = useState<
    'STUDENT_ATTENDANCE' | 'PROCTOR_ATTENDANCE' | 'EXAM_REPORT' | null
  >(null);

  React.useEffect(() => {
    if (settingsFormDirty.current) return;
    setTempSettings({
      ...settings,
      academic_year: settings.academic_year || '',
      school_name: settings.school_name || '',
      exam_event_name: settings.exam_event_name || '',
      admin_pin: settings.admin_pin || '',
    });
  }, [settings]);

  // Real-time active CCTV camera stream count for background monitoring indicator (checked every 6s)
  const [activeCameraCount, setActiveCameraCount] = useState<number>(() => {
    const feeds = getMonitoringFeeds();
    const now = Date.now();
    return Object.values(feeds).filter((f) => f.camera_active && now - f.last_heartbeat < 25000).length;
  });

  React.useEffect(() => {
    const updateCount = () => {
      const feeds = getMonitoringFeeds();
      const now = Date.now();
      const count = Object.values(feeds).filter((f) => f.camera_active && now - f.last_heartbeat < 25000).length;
      setActiveCameraCount(count);
    };

    updateCount();
    const timer = setInterval(updateCount, 6000);
    return () => clearInterval(timer);
  }, []);

  // Reset tab search & filter
  const [resetSearchTerm, setResetSearchTerm] = useState('');
  const [resetFilter, setResetFilter] = useState<'ALL' | 'TERKUNCI_CURANG' | 'SELESAI' | 'BELUM_UJIAN'>('ALL');
  const fileRestoreInputRef = useRef<HTMLInputElement | null>(null);

  // Results Sub-tab (Rekap vs Koreksi Otomatis vs Analisis Butir Soal)
  const [resultsTabMode, setResultsTabMode] = useState<'REKAP' | 'KOREKSI_OTOMATIS' | 'ITEM_ANALYSIS'>('REKAP');
  const [selectedAnalysisExamId, setSelectedAnalysisExamId] = useState<string>(exams[0]?.id || '');
  const [selectedReviewResult, setSelectedReviewResult] = useState<ExamResult | null>(null);
  const [manualScoreResult, setManualScoreResult] = useState<ExamResult | null>(null);
  const [selectedReviewResultId, setSelectedReviewResultId] = useState<string>(results[0]?.id || '');
  const [isAiGrading, setIsAiGrading] = useState<boolean>(false);
  const [aiGradingModal, setAiGradingModal] = useState<{
    studentName: string;
    questionText: string;
    studentAnswer: string;
    sampleAnswer?: string;
    eval: EssayAIEvaluation;
  } | null>(null);

  // Participant Form Modal
  const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
  const [isLoginCardModalOpen, setIsLoginCardModalOpen] = useState(false);
  const [isStaffCardModalOpen, setIsStaffCardModalOpen] = useState(false);
  const [isBloggerModalOpen, setIsBloggerModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [selectedLoginCardParticipantId, setSelectedLoginCardParticipantId] = useState<string | undefined>(undefined);
  const [newPartNumber, setNewPartNumber] = useState('');
  const [newPartName, setNewPartName] = useState('');
  const [newPartClass, setNewPartClass] = useState('IX-A');
  const [newPartNisn, setNewPartNisn] = useState('');

  // Exam Form Modal
  const [isAddExamOpen, setIsAddExamOpen] = useState(false);
  const [examFormTitle, setExamFormTitle] = useState('');
  const [examFormSubject, setExamFormSubject] = useState('Matematika');
  const [examFormDuration, setExamFormDuration] = useState(45);
  const [examFormKkm, setExamFormKkm] = useState(75);
  const [examFormRandomize, setExamFormRandomize] = useState(true);
  const [examFormTargetClasses, setExamFormTargetClasses] = useState<string[]>(['ALL']);

  // Question Form
  const [selectedExamForQuestions, setSelectedExamForQuestions] = useState<string>(
    exams[0]?.id || ''
  );
  const [bankQuestionClassFilter, setBankQuestionClassFilter] = useState<string>('ALL');
  const [questionPageSize, setQuestionPageSize] = useState(20);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [deletedQuestionArchive, setDeletedQuestionArchive] = useState(getDeletedQuestions());
  const [showDeletedQuestionHistory, setShowDeletedQuestionHistory] = useState(false);
  const [selectedArchiveIds, setSelectedArchiveIds] = useState<string[]>([]);
  const [selectedResultIds, setSelectedResultIds] = useState<string[]>([]);
  const [includeAllClassQuestionsInTab, setIncludeAllClassQuestionsInTab] = useState<boolean>(false);
  const [examClassFilter, setExamClassFilter] = useState<'ALL' | 'Kelas 7' | 'Kelas 8' | 'Kelas 9' | 'SHARED'>('ALL');
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isSmartGeneratorOpen, setIsSmartGeneratorOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qType, setQType] = useState<QuestionType>('PG_SEDERHANA');
  const [qCognitiveLevel, setQCognitiveLevel] = useState<CognitiveLevel>('C2_MEMAHAMI');
  const [qTargetClasses, setQTargetClasses] = useState<string[]>(['ALL']);
  const [qText, setQText] = useState('');
  
  // Stimulus image states (Upload & Positioning)
  const [qImageUrl, setQImageUrl] = useState('');
  const [qImagePosition, setQImagePosition] = useState<ImagePosition>('TOP');
  const [qImageAlignment, setQImageAlignment] = useState<ImageAlignment>('left');
  const [qImageSize, setQImageSize] = useState<ImageSize>('md');
  const [imageUploadFileName, setImageUploadFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. PG Sederhana (Hanya A s.d. D)
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qOptE, setQOptE] = useState('');
  const [qCorrect, setQCorrect] = useState<OptionKey>('A');

  // Mode Tampilan Modal Pembuatan Soal ('split' 2-kolom, 'form' manual saja, 'ai' kolom AI saja)
  const [questionModalMode, setQuestionModalMode] = useState<'split' | 'form' | 'ai'>('split');

  // 2. PG Kompleks (Multiple answers > 1)
  const [qComplexOptions, setQComplexOptions] = useState<Array<{ key: string; text: string }>>([
    { key: 'A', text: '' },
    { key: 'B', text: '' },
    { key: 'C', text: '' },
    { key: 'D', text: '' },
  ]);
  const [qCorrectComplex, setQCorrectComplex] = useState<string[]>(['A', 'B']);

  // 3. PG Kategori (Tabel Benar/Salah, Sesuai/Tidak Sesuai, atau Kustom Manual)
  const [qCategoryPositiveLabel, setQCategoryPositiveLabel] = useState('Benar');
  const [qCategoryNegativeLabel, setQCategoryNegativeLabel] = useState('Salah');
  const [qCategoryStatements, setQCategoryStatements] = useState<CategoryStatement[]>([
    { id: 'cat-1', statement: '', correct_value: 'Benar' },
    { id: 'cat-2', statement: '', correct_value: 'Salah' },
    { id: 'cat-3', statement: '', correct_value: 'Benar' },
  ]);

  // 4. PG Menjodohkan (Premis Kiri & Target Kanan)
  const [qMatchingPremises, setQMatchingPremises] = useState<MatchingPremise[]>([
    { id: 'p1', premise: '', correct_match_id: 't1' },
    { id: 'p2', premise: '', correct_match_id: 't2' },
    { id: 'p3', premise: '', correct_match_id: 't3' },
  ]);
  const [qMatchingTargets, setQMatchingTargets] = useState<MatchingTarget[]>([
    { id: 't1', target: '' },
    { id: 't2', target: '' },
    { id: 't3', target: '' },
    { id: 't4', target: '' },
  ]);

  // 5. Uraian Analisis
  const [qEssayGuidelines, setQEssayGuidelines] = useState<string[]>(['']);
  const [qEssaySampleAnswer, setQEssaySampleAnswer] = useState<string>('');

  const [qWeight, setQWeight] = useState(10);
  const [qExplanation, setQExplanation] = useState('');
  const [previewCardQuestion, setPreviewCardQuestion] = useState<Question | null>(null);

  // Import / Export Template Modal State
  const [isImportExportModalOpen, setIsImportExportModalOpen] = useState(false);

  // Add Subject (Mapel Non-Umum / Mulok) Modal State
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const generalSubjectNames = ALL_SMP_GENERAL_EXAMS.map((e) => e.subject_name);

  // Reset toast state
  const [resetToast, setResetToast] = useState('');
  const showToast = (msg: string) => {
    setResetToast(msg);
    setTimeout(() => setResetToast(''), 4000);
  };

  // Handle Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextSettings: InstitutionSettings = {
      ...tempSettings,
      academic_year: String(tempSettings.academic_year || '').trim(),
      school_name: String(tempSettings.school_name || '').trim(),
      exam_event_name: String(tempSettings.exam_event_name || '').trim(),
      admin_pin: String(tempSettings.admin_pin || '').trim(),
    };
    if (!nextSettings.academic_year) {
      setSettingsSuccessMsg('Tahun pelajaran wajib diisi, misalnya 2025/2026.');
      return;
    }
    setTempSettings(nextSettings);
    onUpdateSettings(nextSettings);
    try {
      await saveInstitutionSettings(nextSettings);
      settingsFormDirty.current = false;
      setSettingsSuccessMsg(`Profil sekolah tersimpan. Tahun pelajaran: ${nextSettings.academic_year}`);
    } catch (error) {
      console.error(error);
      setSettingsSuccessMsg('Gagal menyimpan ke server. Periksa koneksi, lalu simpan lagi.');
    }
    setTimeout(() => setSettingsSuccessMsg(''), 4000);
  };

  // Participant Handlers
  const handleAddParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartNumber || !newPartName) return;

    const newParticipant: Participant = {
      id: `part-${Date.now()}`,
      exam_number: newPartNumber.trim(),
      full_name: newPartName.trim(),
      class_name: newPartClass.trim(),
      nisn: newPartNisn.trim() || '0000000000',
      is_active: true,
      status: 'BELUM_UJIAN',
    };

    const updated = [newParticipant, ...participants];
    onUpdateParticipants(updated);
    saveParticipants(updated);
    setIsAddParticipantOpen(false);
    setNewPartNumber('');
    setNewPartName('');
    setNewPartNisn('');
  };

  const handleDeleteParticipant = (id: string) => {
    const target = participants.find((p) => p.id === id);
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Peserta Ujian',
      message: `Apakah Anda yakin ingin menghapus data peserta ${target?.full_name || ''} (${target?.exam_number || ''})?`,
      confirmText: 'Ya, Hapus',
      confirmStyle: 'danger',
      onConfirm: () => {
        markParticipantDeleted(id);
        const updated = participants.filter((p) => p.id !== id);
        onUpdateParticipants(updated);
        saveParticipants(updated);
        fetch('/api/sync/delete-participant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ participant_id: id }),
        }).catch(() => {});
        showToast('Peserta berhasil dihapus.');
      },
    });
  };

  const handleRecoverParticipants = async () => {
    const recovered = await recoverAllMissingParticipants();
    onUpdateParticipants(recovered);
    showToast(`Berhasil memulihkan & menyinkronkan ${recovered.length} data siswa dari seluruh penyimpanan!`);
  };

  // Bulk Excel Import for Participants (Supports Dapodik, Kartu Login, & Template headers)
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as Array<Record<string, any>>;

        if (data.length > 0) {
          const findCol = (row: Record<string, any>, candidates: string[]): string => {
            for (const c of candidates) {
              if (row[c] !== undefined && row[c] !== null && String(row[c]).trim() !== '') {
                return String(row[c]).trim();
              }
            }
            const keys = Object.keys(row);
            for (const c of candidates) {
              const foundKey = keys.find((k) => k.trim().toLowerCase() === c.toLowerCase());
              if (foundKey && row[foundKey] !== undefined && row[foundKey] !== null && String(row[foundKey]).trim() !== '') {
                return String(row[foundKey]).trim();
              }
            }
            return '';
          };

          const imported: Participant[] = data
            .map((row, idx): Participant | null => {
              const examNum =
                findCol(row, [
                  'Nomor Peserta',
                  'No Peserta',
                  'No. Peserta',
                  'Nomor Peserta (Username Login)',
                  'Nomor Ujian',
                  'No Ujian',
                  'Username',
                  'Kode Peserta',
                ]) || `2026-${String(participants.length + idx + 1).padStart(3, '0')}`;

              const fullName = findCol(row, [
                'Nama Lengkap',
                'Nama Siswa',
                'Nama Peserta',
                'Nama',
                'Full Name',
              ]);

              const className =
                findCol(row, ['Kelas', 'Kelas / Rombel', 'Rombel', 'Tingkat', 'Class']) || 'IX-A';

              const nisn =
                findCol(row, ['NISN', 'NIS', 'Nomor Induk', 'NISN / NIS']) || '0090000000';

              if (!fullName && !examNum) return null;

              return {
                id: `part-import-${Date.now()}-${idx}`,
                exam_number: examNum,
                full_name: fullName || `Peserta ${idx + 1}`,
                class_name: className,
                nisn,
                is_active: true,
                status: 'BELUM_UJIAN',
              };
            })
            .filter((p): p is Participant => p !== null);

          if (imported.length > 0) {
            // Merge non-destructively with existing participants
            const byExamNum = new Map<string, Participant>();
            participants.forEach((p) => byExamNum.set(p.exam_number.toLowerCase(), p));
            imported.forEach((imp) => {
              const key = imp.exam_number.toLowerCase();
              const existing = byExamNum.get(key);
              if (existing) {
                byExamNum.set(key, {
                  ...existing,
                  full_name: imp.full_name || existing.full_name,
                  class_name: imp.class_name || existing.class_name,
                  nisn: imp.nisn !== '0090000000' ? imp.nisn : existing.nisn,
                });
              } else {
                byExamNum.set(`${key}__${imp.id}`, imp);
              }
            });

            const updated = Array.from(byExamNum.values());
            onUpdateParticipants(updated);
            saveParticipants(updated);
            showToast(`Berhasil mengimpor ${imported.length} peserta dari file Excel! Total: ${updated.length} siswa.`);
          } else {
            showToast('Tidak ditemukan baris data siswa pada file Excel.');
          }
        }
      } catch (err) {
        showToast('Gagal membaca file Excel. Pastikan format kolom sesuai.');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        'Nomor Peserta': '2026-101',
        'Nama Lengkap': 'Fauzi Rahman',
        'Kelas': 'IX-A (Kelas 9)',
        'NISN': '0091112233',
      },
      {
        'Nomor Peserta': '2026-102',
        'Nama Lengkap': 'Dewi Sartika',
        'Kelas': 'VIII-A (Kelas 8)',
        'NISN': '0101112234',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Peserta');
    XLSX.writeFile(wb, 'Template_Peserta_CBT_2026.xlsx');
  };

  // Export Results to Excel
  const handleExportResultsExcel = () => {
    const rows = results.map((r, idx) => ({
      No: idx + 1,
      'Nomor Peserta': r.exam_number,
      'Nama Peserta': r.participant_name,
      Kelas: r.class_name,
      'Mata Pelajaran': r.subject_name,
      'Total Benar': r.total_correct,
      'Total Salah': r.total_wrong,
      'Total Kosong': r.total_empty,
      'Skor Akhir': r.final_score,
      Status: r.passing_status,
      Pelanggaran: r.violations_count,
      'Waktu Selesai': new Date(r.completed_at).toLocaleString('id-ID'),
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekapitulasi Nilai');
    XLSX.writeFile(wb, `Rekap_Nilai_CBT_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Exam Handlers
  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const newExam: Exam = {
      id: `exam-${Date.now()}`,
      title: examFormTitle,
      subject_name: examFormSubject,
      duration_minutes: Number(examFormDuration) || 45,
      is_active: true,
      randomize_questions: examFormRandomize,
      total_questions: 0,
      kkm: Number(examFormKkm) || 75,
      target_classes: normalizeTargetClasses(examFormTargetClasses),
      created_at: new Date().toISOString(),
    };

    const updated = [newExam, ...exams];
    onUpdateExams(updated);
    saveExams(updated);
    setIsAddExamOpen(false);
    setExamFormTitle('');
    setExamFormTargetClasses(['ALL']);
  };

  const handleUpdateCurrentExamTargetClasses = (nextClasses: string[]) => {
    if (!selectedExamForQuestions) return;
    const normalized = normalizeTargetClasses(nextClasses);
    const updated = exams.map((ex) =>
      ex.id === selectedExamForQuestions ? { ...ex, target_classes: normalized } : ex
    );
    onUpdateExams(updated);
    saveExams(updated);
    showToast(`Kelas target ujian diperbarui menjadi: ${formatTargetClassesLabel(normalized)}`);
  };

  const handleUpdateExamTargetClasses = (examId: string, nextClasses: string[]) => {
    const normalized = normalizeTargetClasses(nextClasses);
    const updated = exams.map((ex) =>
      ex.id === examId ? { ...ex, target_classes: normalized } : ex
    );
    onUpdateExams(updated);
    saveExams(updated);
    showToast(`Target kelas paket ujian diubah menjadi: ${formatTargetClassesLabel(normalized)}`);
  };

  const handleQuickChangeQuestionClass = (questionId: string, nextClasses: string[]) => {
    const normalized = normalizeTargetClasses(nextClasses);
    const updated = questions.map((q) =>
      q.id === questionId ? { ...q, target_classes: normalized } : q
    );
    onUpdateQuestions(updated);
    saveQuestions(updated);
    showToast(`Soal dipindahkan ke: ${formatTargetClassesLabel(normalized)}`);
  };

  const handleSplitExamByGrade = (examId: string) => {
    const sourceExam = exams.find((ex) => ex.id === examId);
    if (!sourceExam) return;

    const sourceQuestions = questions.filter((q) => q.exam_id === examId);
    const hasHistory = results.some((r) => r.exam_id === examId);
    const baseTitle = sourceExam.title
      .replace(/\s*\((?:Kelas\s*[789]|VII|VIII|IX)\)\s*$/i, '')
      .trim();

    const k7Count = sourceQuestions.filter(
      (q) => isAllClassesTarget(q.target_classes) || doesClassMatchTarget('Kelas 7', q.target_classes)
    ).length;
    const k8Count = sourceQuestions.filter(
      (q) => isAllClassesTarget(q.target_classes) || doesClassMatchTarget('Kelas 8', q.target_classes)
    ).length;
    const k9Count = sourceQuestions.filter(
      (q) => isAllClassesTarget(q.target_classes) || doesClassMatchTarget('Kelas 9', q.target_classes)
    ).length;

    setConfirmModal({
      isOpen: true,
      title: 'Pisahkan Paket Ujian Kelas 7, 8, dan 9',
      message: (
        <div className="space-y-2 text-xs text-slate-300">
          <p>
            Ujian <strong className="text-white">{sourceExam.subject_name} — {sourceExam.title}</strong> akan dipisahkan menjadi 3 paket ujian tersendiri:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-300">
            <li><strong className="text-emerald-300">Kelas 7 (VII)</strong>: {k7Count} soal</li>
            <li><strong className="text-sky-300">Kelas 8 (VIII)</strong>: {k8Count} soal</li>
            <li><strong className="text-purple-300">Kelas 9 (IX)</strong>: {k9Count} soal</li>
          </ul>
          <p className="text-[11px] text-slate-400">
            {hasHistory
              ? 'Karena paket lama memiliki riwayat hasil ujian, paket lama akan dinonaktifkan sebagai arsip dan 3 paket baru dibuat.'
              : 'Paket gabungan lama akan digantikan langsung dengan 3 paket khusus per tingkat kelas.'}
          </p>
        </div>
      ),
      confirmText: 'Ya, Pisahkan Sekarang',
      confirmStyle: 'indigo',
      onConfirm: () => {
        const ts = Date.now();
        const gradeSpecs: Array<{ grade: 'Kelas 7' | 'Kelas 8' | 'Kelas 9'; suffix: string }> = [
          { grade: 'Kelas 7', suffix: 'k7' },
          { grade: 'Kelas 8', suffix: 'k8' },
          { grade: 'Kelas 9', suffix: 'k9' },
        ];

        const createdExams: Exam[] = [];
        const createdQuestions: Question[] = [];

        gradeSpecs.forEach(({ grade, suffix }, gIdx) => {
          const newExamId = `exam-${sourceExam.id}-${suffix}-${ts + gIdx}`;
          const matchedQs = sourceQuestions.filter(
            (q) =>
              isAllClassesTarget(q.target_classes) ||
              doesClassMatchTarget(grade, q.target_classes)
          );

          createdExams.push({
            ...sourceExam,
            id: newExamId,
            title: `${baseTitle} (${grade})`,
            target_classes: [grade],
            total_questions: matchedQs.length,
            is_active: sourceExam.is_active,
            created_at: new Date().toISOString(),
          });

          matchedQs.forEach((q, qIdx) => {
            createdQuestions.push({
              ...q,
              id: `q-${q.id}-${suffix}-${ts + qIdx}`,
              exam_id: newExamId,
              question_number: qIdx + 1,
              target_classes: [grade],
            });
          });
        });

        const updatedExams: Exam[] = hasHistory
          ? exams.flatMap((ex) =>
              ex.id === examId ? [{ ...ex, is_active: false }, ...createdExams] : [ex]
            )
          : exams.flatMap((ex) => (ex.id === examId ? createdExams : [ex]));

        const updatedQuestions: Question[] = hasHistory
          ? [...questions, ...createdQuestions]
          : [...questions.filter((q) => q.exam_id !== examId), ...createdQuestions];

        onUpdateExams(updatedExams);
        saveExams(updatedExams);
        onUpdateQuestions(updatedQuestions);
        saveQuestions(updatedQuestions);

        if (!hasHistory) {
          markExamDeleted(examId);
        }

        if (selectedExamForQuestions === examId && createdExams[0]) {
          setSelectedExamForQuestions(createdExams[0].id);
        }
        setExamPage(1);
        showToast('Paket ujian berhasil dipisahkan menjadi Kelas 7, Kelas 8, dan Kelas 9.');
      },
    });
  };

  const handleDeleteExam = (examId: string) => {
    const targetExam = exams.find((ex) => ex.id === examId);
    if (!targetExam) return;

    const linkedCount = questions.filter((q) => q.exam_id === examId).length;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Paket Ujian',
      message: (
        <div className="space-y-2 text-xs text-slate-300">
          <p>
            Apakah Anda yakin ingin menghapus ujian{' '}
            <strong className="text-white">
              {targetExam.subject_name} — {targetExam.title}
            </strong>
            ?
          </p>
          {linkedCount > 0 && (
            <p className="text-rose-300/90">
              Sebanyak <strong>{linkedCount} soal</strong> yang terhubung pada paket ujian ini juga akan dihapus dari Bank Soal.
            </p>
          )}
        </div>
      ),
      confirmText: 'Ya, Hapus Ujian',
      confirmStyle: 'danger',
      onConfirm: () => {
        markExamDeleted(examId);
        const updatedExams = exams.filter((ex) => ex.id !== examId);
        const updatedQuestions = questions.filter((q) => q.exam_id !== examId);

        onUpdateExams(updatedExams);
        saveExams(updatedExams);
        onUpdateQuestions(updatedQuestions);
        saveQuestions(updatedQuestions);

        if (selectedExamForQuestions === examId) {
          setSelectedExamForQuestions(updatedExams[0]?.id || '');
        }
        showToast(`Ujian "${targetExam.subject_name} — ${targetExam.title}" berhasil dihapus.`);
      },
    });
  };

  const handleToggleExamActive = (id: string) => {
    const updated = exams.map((ex) => (ex.id === id ? { ...ex, is_active: !ex.is_active } : ex));
    onUpdateExams(updated);
    saveExams(updated);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Mohon pilih file gambar yang valid (JPG, PNG, WebP, GIF, SVG).');
      return;
    }

    setImageUploadFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setQImageUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setQImageUrl('');
    setImageUploadFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Question Handlers
  const handleOpenAddQuestion = () => {
    const activeExam = exams.find((ex) => ex.id === selectedExamForQuestions);
    const defaultClasses =
      bankQuestionClassFilter !== 'ALL'
        ? [bankQuestionClassFilter]
        : normalizeTargetClasses(activeExam?.target_classes);
    setEditingQuestionId(null);
    setQType('PG_SEDERHANA');
    setQTargetClasses(defaultClasses);
    setQText('');
    setQImageUrl('');
    setQImagePosition('TOP');
    setQImageAlignment('left');
    setQImageSize('md');
    setImageUploadFileName('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQOptE('');
    setQCorrect('A');
    setQComplexOptions([
      { key: 'A', text: '' },
      { key: 'B', text: '' },
      { key: 'C', text: '' },
      { key: 'D', text: '' },
    ]);
    setQCorrectComplex(['A', 'B']);
    setQCategoryStatements([
      { id: 'cat-1', statement: '', correct_value: 'BENAR' },
      { id: 'cat-2', statement: '', correct_value: 'SALAH' },
      { id: 'cat-3', statement: '', correct_value: 'BENAR' },
    ]);
    setQCategoryPositiveLabel('Benar');
    setQCategoryNegativeLabel('Salah');
    setQMatchingPremises([
      { id: 'p1', premise: '', correct_match_id: 't1' },
      { id: 'p2', premise: '', correct_match_id: 't2' },
      { id: 'p3', premise: '', correct_match_id: 't3' },
    ]);
    setQMatchingTargets([
      { id: 't1', target: '' },
      { id: 't2', target: '' },
      { id: 't3', target: '' },
      { id: 't4', target: '' },
    ]);
    setQEssayGuidelines(['Bernalar logis berdasarkan konsep yang relevan', 'Menjelaskan argumen dengan runtut']);
    setQEssaySampleAnswer('');
    setQWeight(10);
    setQCognitiveLevel('C2_MEMAHAMI');
    setQExplanation('');
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditQuestion = (q: Question) => {
    const activeExam = exams.find((ex) => ex.id === selectedExamForQuestions);
    setEditingQuestionId(q.id);
    setQType(q.question_type || 'PG_SEDERHANA');
    setQCognitiveLevel(q.cognitive_level || (q.question_type === 'URAIAN_ANALISIS' ? 'C4_MENGANALISIS' : 'C2_MEMAHAMI'));
    setQTargetClasses(normalizeTargetClasses(q.target_classes || activeExam?.target_classes));
    setQText(q.question_text);
    setQImageUrl(q.image_url || '');
    setQImagePosition(q.image_position || 'TOP');
    setQImageAlignment(q.image_alignment || 'left');
    setQImageSize(q.image_size || 'md');
    setImageUploadFileName(q.image_url ? 'Gambar terpasang' : '');
    setQOptA(q.option_a || '');
    setQOptB(q.option_b || '');
    setQOptC(q.option_c || '');
    setQOptD(q.option_d || '');
    setQOptE('');
    setQCorrect(q.correct_answer === 'E' ? 'D' : (q.correct_answer || 'A'));
    setQComplexOptions(
      q.complex_options?.length
        ? q.complex_options
        : [
            { key: 'A', text: '' },
            { key: 'B', text: '' },
            { key: 'C', text: '' },
            { key: 'D', text: '' },
          ]
    );
    setQCorrectComplex(q.correct_complex_answers || ['A']);
    setQCategoryStatements(
      q.category_statements?.length
        ? q.category_statements
        : [
            { id: 'cat-1', statement: '', correct_value: 'BENAR' },
            { id: 'cat-2', statement: '', correct_value: 'SALAH' },
          ]
    );
    setQCategoryPositiveLabel(q.category_positive_label || 'Benar');
    setQCategoryNegativeLabel(q.category_negative_label || 'Salah');
    setQMatchingPremises(
      q.matching_premises?.length
        ? q.matching_premises
        : [{ id: 'p1', premise: '', correct_match_id: 't1' }]
    );
    setQMatchingTargets(
      q.matching_targets?.length ? q.matching_targets : [{ id: 't1', target: '' }]
    );
    setQEssayGuidelines(
      q.essay_rubric?.guidelines?.length
        ? q.essay_rubric.guidelines
        : ['Bernalar logis dan memaparkan langkah penyelesaian']
    );
    setQEssaySampleAnswer(q.essay_rubric?.sample_answer || '');
    setQWeight(q.score_weight || 10);
    setQExplanation(q.explanation || '');
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText || !selectedExamForQuestions) return;

    const baseQuestionData = {
      question_type: qType,
      cognitive_level: qCognitiveLevel,
      target_classes: normalizeTargetClasses(qTargetClasses),
      question_text: qText,
      image_url: qImageUrl || undefined,
      image_position: qImageUrl ? qImagePosition : undefined,
      image_alignment: qImageUrl ? qImageAlignment : undefined,
      image_size: qImageUrl ? qImageSize : undefined,
      score_weight: qWeight,
      explanation: qExplanation,

      // PG Sederhana (Standar 4 Opsi: A s.d. D)
      option_a: qType === 'PG_SEDERHANA' ? qOptA : undefined,
      option_b: qType === 'PG_SEDERHANA' ? qOptB : undefined,
      option_c: qType === 'PG_SEDERHANA' ? qOptC : undefined,
      option_d: qType === 'PG_SEDERHANA' ? qOptD : undefined,
      option_e: undefined,
      correct_answer: qType === 'PG_SEDERHANA' ? (qCorrect === 'E' ? 'D' : qCorrect) : undefined,

      // PG Kompleks
      complex_options:
        qType === 'PG_KOMPLEKS'
          ? qComplexOptions.filter((o) => o.text.trim().length > 0)
          : undefined,
      correct_complex_answers: qType === 'PG_KOMPLEKS' ? qCorrectComplex : undefined,

      // PG Kategori
      category_statements:
        qType === 'PG_KATEGORI'
          ? qCategoryStatements.filter((c) => c.statement.trim().length > 0)
          : undefined,
      category_positive_label:
        qType === 'PG_KATEGORI' ? (qCategoryPositiveLabel.trim() || 'Benar') : undefined,
      category_negative_label:
        qType === 'PG_KATEGORI' ? (qCategoryNegativeLabel.trim() || 'Salah') : undefined,

      // PG Menjodohkan
      matching_premises:
        qType === 'PG_MENJODOHKAN'
          ? qMatchingPremises.filter((m) => m.premise.trim().length > 0)
          : undefined,
      matching_targets:
        qType === 'PG_MENJODOHKAN'
          ? qMatchingTargets.filter((t) => t.target.trim().length > 0)
          : undefined,

      // Uraian Analisis
      essay_rubric:
        qType === 'URAIAN_ANALISIS'
          ? {
              guidelines: qEssayGuidelines.filter((g) => g.trim().length > 0),
              sample_answer: qEssaySampleAnswer,
            }
          : undefined,
    };

    if (editingQuestionId) {
      // Update
      const updated = questions.map((q) =>
        q.id === editingQuestionId
          ? {
              ...q,
              ...baseQuestionData,
            }
          : q
      );
      onUpdateQuestions(updated);
      saveQuestions(updated);
    } else {
      // Create
      const newQuestion: Question = {
        id: `q-${Date.now()}`,
        exam_id: selectedExamForQuestions,
        question_number:
          questions.filter((q) => q.exam_id === selectedExamForQuestions).length + 1,
        ...baseQuestionData,
      };
      const updated = [...questions, newQuestion];
      onUpdateQuestions(updated);
      saveQuestions(updated);
    }

    setIsQuestionModalOpen(false);
  };

  React.useEffect(() => {
    const refreshArchive = () => setDeletedQuestionArchive(getDeletedQuestions());
    window.addEventListener('cbt:datachanged', refreshArchive);
    return () => window.removeEventListener('cbt:datachanged', refreshArchive);
  }, []);

  const revealQuestionExam = (examId: string) => {
    const knownExam = exams.find((exam) => exam.id === examId) || ALL_SMP_GENERAL_EXAMS.find((exam) => exam.id === examId);
    if (knownExam && !exams.some((exam) => exam.id === knownExam.id)) {
      const nextExams = [...exams, knownExam];
      onUpdateExams(nextExams);
      saveExams(nextExams);
    }
    setSelectedExamForQuestions(examId);
    setBankQuestionClassFilter('ALL');
    setQuestionPage(1);
    setQuestionPageSize(50);
    showToast('Soal tersembunyi ditampilkan pada mapel terkait.');
  };

  const moveQuestionsToHistory = (ids: string[]) => {
    const selected = new Set(ids);
    const removed = questions.filter((question) => selected.has(question.id));
    archiveDeletedQuestions(removed);
    const updated = questions.filter((question) => !selected.has(question.id));
    onUpdateQuestions(updated);
    saveQuestions(updated);
    setDeletedQuestionArchive(getDeletedQuestions());
    setSelectedQuestionIds((prev) => prev.filter((id) => !selected.has(id)));
    setQuestionPage(1);
  };

  const restoreArchivedQuestions = (archiveIds: string[]) => {
    const restored = removeDeletedQuestions(archiveIds);
    if (restored.length === 0) return;
    const updated = dedupeQuestions([...questions, ...restored]);
    onUpdateQuestions(updated);
    saveQuestions(updated);
    setDeletedQuestionArchive(getDeletedQuestions());
    setSelectedArchiveIds((prev) => prev.filter((id) => !archiveIds.includes(id)));
    showToast(`${restored.length} soal dikembalikan ke bank soal.`);
  };

  const purgeArchivedQuestions = (archiveIds: string[]) => {
    removeDeletedQuestions(archiveIds);
    setDeletedQuestionArchive(getDeletedQuestions());
    setSelectedArchiveIds((prev) => prev.filter((id) => !archiveIds.includes(id)));
    showToast(`${archiveIds.length} riwayat soal dihapus permanen.`);
  };

  const toggleQuestionSelection = (id: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelectedQuestions = (visibleIds: string[] = []) => {
    const idsToDelete = selectedQuestionIds.length > 0 ? selectedQuestionIds : visibleIds;
    if (idsToDelete.length === 0) {
      showToast('Centang soal yang ingin dihapus terlebih dahulu.');
      return;
    }
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Soal Terpilih',
      message: `${idsToDelete.length} soal yang dicentang akan dipindahkan ke riwayat soal terhapus. Soal masih dapat dikembalikan dari riwayat.`,
      confirmText: 'Ya, Hapus Terpilih',
      confirmStyle: 'danger',
      onConfirm: () => {
        moveQuestionsToHistory(idsToDelete);
        showToast(`${idsToDelete.length} soal dipindahkan ke riwayat terhapus.`);
      },
    });
  };

  const resultKey = (result: ExamResult) => result.id || `${result.participant_id}_${result.exam_id}`;

  const handleDeleteResults = (ids: string[], label: string) => {
    if (ids.length === 0) {
      showToast('Pilih rekap nilai yang ingin dihapus.');
      return;
    }
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Rekap Nilai',
      message: `${label} akan dihapus dari rekap nilai dan sinkronisasi. Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, Hapus',
      confirmStyle: 'danger',
      onConfirm: () => {
        const selected = new Set(ids);
        const updated = results.filter((result) => !selected.has(resultKey(result)));
        onUpdateResults?.(updated);
        saveExamResults(updated);
        setSelectedResultIds((prev) => prev.filter((id) => !selected.has(id)));
        setResultsPage(1);
        showToast(`${ids.length} rekap nilai berhasil dihapus.`);
      },
    });
  };

  const handleSaveManualScore = (updated: ExamResult) => {
    const updatedResults = results.map((item) => (resultKey(item) === resultKey(updated) ? updated : item));
    onUpdateResults?.(updatedResults);
    saveExamResults(updatedResults);
    setManualScoreResult(null);
    showToast(`Nilai manual ${updated.participant_name} tersimpan: ${updated.final_score}`);
  };

  const handleDeleteQuestion = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Soal',
      message: 'Soal ini akan dipindahkan ke riwayat soal terhapus dan masih dapat dikembalikan.',
      confirmText: 'Ya, Hapus',
      confirmStyle: 'danger',
      onConfirm: () => {
        moveQuestionsToHistory([id]);
        showToast('Soal dipindahkan ke riwayat terhapus.');
      },
    });
  };

  // Handler: Terapkan hasil buatan AI ke Form Editor Soal (Kolom Kiri)
  const handleApplyAiQuestionToForm = (data: GeneratedAiQuestionData) => {
    setQText(data.question_text);
    setQType(data.question_type);
    setQCognitiveLevel(data.cognitive_level);
    if (data.target_classes && data.target_classes.length > 0) {
      setQTargetClasses(normalizeTargetClasses(data.target_classes));
    }
    setQWeight(data.score_weight || 10);
    setQImageUrl(data.image_url || '');
    setQImagePosition(data.image_position || 'TOP');
    setQImageAlignment(data.image_alignment || 'center');
    setQImageSize(data.image_size || 'md');
    setImageUploadFileName(data.image_url ? 'Stimulus Vektor AI' : '');
    setQOptA(data.option_a || '');
    setQOptB(data.option_b || '');
    setQOptC(data.option_c || '');
    setQOptD(data.option_d || '');
    setQOptE('');
    setQCorrect(data.correct_answer || 'A');
    setQExplanation(data.explanation || '');

    if (data.complex_options && data.complex_options.length > 0) {
      setQComplexOptions(data.complex_options);
    }
    if (data.correct_complex_answers && data.correct_complex_answers.length > 0) {
      setQCorrectComplex(data.correct_complex_answers);
    }
    if (data.category_statements && data.category_statements.length > 0) {
      setQCategoryStatements(data.category_statements);
    }
    if (data.category_positive_label) {
      setQCategoryPositiveLabel(data.category_positive_label);
    } else {
      setQCategoryPositiveLabel('Benar');
    }
    if (data.category_negative_label) {
      setQCategoryNegativeLabel(data.category_negative_label);
    } else {
      setQCategoryNegativeLabel('Salah');
    }
    if (data.matching_premises && data.matching_premises.length > 0) {
      setQMatchingPremises(data.matching_premises);
    }
    if (data.matching_targets && data.matching_targets.length > 0) {
      setQMatchingTargets(data.matching_targets);
    }
    if (data.essay_rubric) {
      setQEssayGuidelines(data.essay_rubric.guidelines || []);
      setQEssaySampleAnswer(data.essay_rubric.sample_answer || '');
    }

    setResetToast('Soal buatan AI berhasil diterapkan ke Form Editor! Anda dapat memeriksa atau menyuntingnya sebelum disimpan.');
    setTimeout(() => setResetToast(''), 3500);
  };

  // Handler: Simpan langsung hasil buatan AI ke Bank Soal
  const handleSaveAiQuestionDirectly = (data: GeneratedAiQuestionData) => {
    if (!selectedExamForQuestions) return;
    const examId = selectedExamForQuestions;
    const examQuestions = questions.filter((q) => q.exam_id === examId);
    const nextNum = examQuestions.length + 1;
    const activeExam = exams.find((ex) => ex.id === examId);

    const newQuestion: Question = {
      id: `q-ai-${Date.now()}`,
      exam_id: examId,
      question_number: nextNum,
      question_type: data.question_type,
      cognitive_level: data.cognitive_level,
      target_classes: normalizeTargetClasses(data.target_classes || activeExam?.target_classes),
      score_weight: data.score_weight || 10,
      question_text: data.question_text,
      image_url: data.image_url || undefined,
      image_position: data.image_url ? (data.image_position || 'TOP') : undefined,
      image_alignment: data.image_url ? (data.image_alignment || 'center') : undefined,
      image_size: data.image_url ? (data.image_size || 'md') : undefined,
      option_a: data.question_type === 'PG_SEDERHANA' ? data.option_a : undefined,
      option_b: data.question_type === 'PG_SEDERHANA' ? data.option_b : undefined,
      option_c: data.question_type === 'PG_SEDERHANA' ? data.option_c : undefined,
      option_d: data.question_type === 'PG_SEDERHANA' ? data.option_d : undefined,
      option_e: undefined,
      correct_answer: data.question_type === 'PG_SEDERHANA' ? data.correct_answer : undefined,
      complex_options: data.question_type === 'PG_KOMPLEKS' ? data.complex_options : undefined,
      correct_complex_answers: data.question_type === 'PG_KOMPLEKS' ? data.correct_complex_answers : undefined,
      category_statements: data.question_type === 'PG_KATEGORI' ? data.category_statements : undefined,
      category_positive_label: data.question_type === 'PG_KATEGORI' ? (data.category_positive_label || 'Benar') : undefined,
      category_negative_label: data.question_type === 'PG_KATEGORI' ? (data.category_negative_label || 'Salah') : undefined,
      matching_premises: data.question_type === 'PG_MENJODOHKAN' ? data.matching_premises : undefined,
      matching_targets: data.question_type === 'PG_MENJODOHKAN' ? data.matching_targets : undefined,
      essay_rubric: data.question_type === 'URAIAN_ANALISIS' ? data.essay_rubric : undefined,
      explanation: data.explanation || undefined,
    };

    const duplicate = questions.some(
      (question) => question.exam_id === examId && questionFingerprint(question) === questionFingerprint(newQuestion)
    );
    if (duplicate) {
      setResetToast('Soal yang sama sudah ada di bank soal, jadi tidak disimpan dua kali.');
      setTimeout(() => setResetToast(''), 3500);
      return;
    }

    const updated = dedupeQuestions([...questions, newQuestion]);
    onUpdateQuestions(updated);
    saveQuestions(updated);
    setResetToast(`Soal #${nextNum} dari AI berhasil disimpan langsung ke Bank Soal!`);
    setTimeout(() => setResetToast(''), 3500);
  };

  // Handler: Simpan paket soal TKA hasil Smart Generator langsung ke Bank Soal
  const handleSaveBatchAiQuestionsToExam = (
    targetExamId: string,
    items: GeneratedAiQuestionData[]
  ) => {
    if (!targetExamId || !items || items.length === 0) return;
    const examQuestions = questions.filter((q) => q.exam_id === targetExamId);
    let nextNum = examQuestions.length + 1;
    const activeExam = exams.find((ex) => ex.id === targetExamId);
    const stamp = Date.now();

    const createdQuestions: Question[] = items.map((data, idx) => {
      const qNum = nextNum++;
      return {
        id: `q-tka-${stamp}-${idx}`,
        exam_id: targetExamId,
        question_number: qNum,
        question_type: data.question_type,
        cognitive_level: data.cognitive_level,
        target_classes: normalizeTargetClasses(data.target_classes || activeExam?.target_classes),
        score_weight: data.score_weight || 10,
        question_text: data.question_text,
        image_url: data.image_url || undefined,
        image_position: data.image_url ? (data.image_position || 'TOP') : undefined,
        image_alignment: data.image_url ? (data.image_alignment || 'center') : undefined,
        image_size: data.image_url ? (data.image_size || 'md') : undefined,
        option_a: data.question_type === 'PG_SEDERHANA' ? data.option_a : undefined,
        option_b: data.question_type === 'PG_SEDERHANA' ? data.option_b : undefined,
        option_c: data.question_type === 'PG_SEDERHANA' ? data.option_c : undefined,
        option_d: data.question_type === 'PG_SEDERHANA' ? data.option_d : undefined,
        option_e: undefined,
        correct_answer: data.question_type === 'PG_SEDERHANA' ? data.correct_answer : undefined,
        complex_options: data.question_type === 'PG_KOMPLEKS' ? data.complex_options : undefined,
        correct_complex_answers:
          data.question_type === 'PG_KOMPLEKS' ? data.correct_complex_answers : undefined,
        category_statements: data.question_type === 'PG_KATEGORI' ? data.category_statements : undefined,
        category_positive_label:
          data.question_type === 'PG_KATEGORI' ? (data.category_positive_label || 'Benar') : undefined,
        category_negative_label:
          data.question_type === 'PG_KATEGORI' ? (data.category_negative_label || 'Salah') : undefined,
        matching_premises: data.question_type === 'PG_MENJODOHKAN' ? data.matching_premises : undefined,
        matching_targets: data.question_type === 'PG_MENJODOHKAN' ? data.matching_targets : undefined,
        essay_rubric: data.question_type === 'URAIAN_ANALISIS' ? data.essay_rubric : undefined,
        explanation: data.explanation || undefined,
      };
    });

    const existingFingerprints = new Set(
      questions.filter((question) => question.exam_id === targetExamId).map((question) => questionFingerprint(question))
    );
    const uniqueCreated = createdQuestions.filter((question) => {
      const fingerprint = questionFingerprint(question);
      if (existingFingerprints.has(fingerprint)) return false;
      existingFingerprints.add(fingerprint);
      return true;
    });
    if (uniqueCreated.length === 0) {
      setResetToast('Semua soal hasil generator sudah ada di bank soal.');
      setTimeout(() => setResetToast(''), 3500);
      return;
    }

    const updated = dedupeQuestions([...questions, ...uniqueCreated]);
    onUpdateQuestions(updated);
    saveQuestions(updated);
    if (selectedExamForQuestions !== targetExamId) {
      setSelectedExamForQuestions(targetExamId);
    }
    setQuestionPage(1);
    setResetToast(
      `${uniqueCreated.length} Soal TKA (${activeExam?.subject_name || 'Mapel'}) berhasil dibuat & disimpan ke Bank Soal!`
    );
    setTimeout(() => setResetToast(''), 4000);
  };

  // Sync All 10 SMP General Subject Exams & TKA 2026 Questions
  const handleSyncSmpGeneralSubjects = () => {
    const result = syncAllSmpGeneralSubjects();
    onUpdateExams(result.exams);
    onUpdateQuestions(result.questions);
    setResetToast('10 Mata Pelajaran Umum SMP & Soal Model TKA 2026 Berhasil Disinkronkan!');
    setTimeout(() => setResetToast(''), 3500);
  };

  // Handler: Tambah Mata Pelajaran (Non-Umum / Mulok / Peminatan)
  const handleAddSubjectExam = (newExam: Exam, initialQuestion?: Question) => {
    const updatedExams = [newExam, ...exams];
    onUpdateExams(updatedExams);
    saveExams(updatedExams);

    if (initialQuestion) {
      const updatedQuestions = [...questions, initialQuestion];
      onUpdateQuestions(updatedQuestions);
      saveQuestions(updatedQuestions);
    }

    // Direct user right into the newly created MAPEL in Bank Soal
    setSelectedExamForQuestions(newExam.id);

    setResetToast(`Mata Pelajaran "${newExam.subject_name}" berhasil ditambahkan ke Bank Soal!`);
    setTimeout(() => setResetToast(''), 3500);
  };

  // Handler: Hapus Mata Pelajaran Non-Umum
  const handleDeleteSubjectExam = (examId: string) => {
    const targetExam = exams.find((e) => e.id === examId);
    const updatedExams = exams.filter((e) => e.id !== examId);
    const updatedQuestions = questions.filter((q) => q.exam_id !== examId);

    onUpdateExams(updatedExams);
    saveExams(updatedExams);
    onUpdateQuestions(updatedQuestions);
    saveQuestions(updatedQuestions);

    if (selectedExamForQuestions === examId) {
      setSelectedExamForQuestions(updatedExams[0]?.id || '');
    }

    setResetToast(`Mata Pelajaran "${targetExam?.subject_name || ''}" berhasil dihapus.`);
    setTimeout(() => setResetToast(''), 3000);
  };

  // Bulk Questions Imported Handler (from Excel/JSON template)
  const handleQuestionsImported = (
    newQuestions: Question[],
    targetExamId: string,
    mode: 'append' | 'replace'
  ) => {
    let updatedQuestions: Question[];
    if (mode === 'replace') {
      const removedQuestions = questions.filter(
        (question) => question.exam_id === targetExamId && !newQuestions.some((item) => item.id === question.id)
      );
      archiveDeletedQuestions(removedQuestions);
      const otherQuestions = questions.filter((q) => q.exam_id !== targetExamId);
      updatedQuestions = [...otherQuestions, ...newQuestions];
    } else {
      const otherQuestions = questions.filter((q) => q.exam_id !== targetExamId);
      const existingExamQuestions = questions.filter((q) => q.exam_id === targetExamId);
      updatedQuestions = [...otherQuestions, ...existingExamQuestions, ...newQuestions];
    }

    const examQuestionsCount = updatedQuestions.filter((q) => q.exam_id === targetExamId).length;
    const updatedExams = exams.map((ex) =>
      ex.id === targetExamId ? { ...ex, total_questions: examQuestionsCount } : ex
    );

    onUpdateQuestions(updatedQuestions);
    saveQuestions(updatedQuestions);
    onUpdateExams(updatedExams);
    saveExams(updatedExams);

    setResetToast(`Berhasil mengimpor ${newQuestions.length} soal ke bank soal!`);
    setTimeout(() => setResetToast(''), 3500);
  };

  // Reset Participant Session (Proctor essential feature - with history cleanup so student can re-take exam)
  const handleResetParticipant = (participant: Participant, clearHistory: boolean = true) => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset Sesi Ujian Peserta',
      message: (
        <div className="space-y-2">
          <p className="font-semibold text-white">Reset sesi ujian untuk {participant.full_name} ({participant.exam_number})?</p>
          <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs">
            <li>Status peserta akan dikembalikan ke <strong className="text-amber-300">BELUM_UJIAN</strong></li>
            <li>Sesi aktif & status terkunci akan dibersihkan</li>
            {clearHistory && <li>Riwayat nilai ujian akan dibersihkan agar siswa dapat langsung login dan mengulang ujian.</li>}
          </ul>
        </div>
      ),
      confirmText: 'Ya, Reset Sesi',
      confirmStyle: 'warning',
      onConfirm: () => {
        const res = resetParticipantSession(participant.id, undefined, clearHistory);
        const updated = participants.map((p) =>
          p.id === participant.id ? { ...p, status: 'BELUM_UJIAN' as const } : p
        );
        onUpdateParticipants(updated);

        if (clearHistory && onUpdateResults) {
          const remainingResults = results.filter((r) => r.participant_id !== participant.id);
          onUpdateResults(remainingResults);
        }

        setResetToast(
          `Berhasil mereset peserta: ${participant.full_name}. ${
            res.clearedResultsCount > 0 ? `(${res.clearedResultsCount} riwayat nilai dibersihkan)` : ''
          }`
        );
        setTimeout(() => setResetToast(''), 4000);
      },
    });
  };

  // 1-Click: Unlock all participants locked due to cheating flags
  const handleUnlockAllCheaters = () => {
    const count = resetAllCheatingLocks();
    if (count === 0) {
      showToast('Tidak ada peserta yang saat ini berstatus TERKUNCI_CURANG.');
      return;
    }
    const updated = participants.map((p) =>
      p.status === 'TERKUNCI_CURANG' ? { ...p, status: 'BELUM_UJIAN' as const } : p
    );
    onUpdateParticipants(updated);
    setResetToast(`Berhasil membuka kunci untuk ${count} peserta yang terindikasi curang!`);
    setTimeout(() => setResetToast(''), 3500);
  };

  // 1-Click: Reset all exam sessions and results (Start new shift/session)
  const handleResetAllExamSessions = () => {
    setConfirmModal({
      isOpen: true,
      title: 'PERINGATAN PROKTOR',
      message: (
        <div className="space-y-2">
          <p className="font-bold text-amber-300">Apakah Anda yakin ingin membersihkan SELURUH riwayat nilai dan sesi ujian aktif?</p>
          <ul className="list-disc list-inside space-y-1 text-slate-200 text-xs">
            <li>Semua siswa akan berstatus <strong className="text-amber-300">BELUM_UJIAN</strong></li>
            <li>Tabel rekap nilai akan dikosongkan untuk sesi/gelombang baru</li>
            <li>Data akun siswa dan bank soal <strong className="text-emerald-400 font-bold">TIDAK</strong> akan dihapus</li>
          </ul>
        </div>
      ),
      confirmText: 'Oke, Bersihkan',
      confirmStyle: 'danger',
      onConfirm: () => {
        resetAllResultsAndSessions();
        const updated = participants.map((p) => ({ ...p, status: 'BELUM_UJIAN' as const }));
        onUpdateParticipants(updated);
        if (onUpdateResults) {
          onUpdateResults([]);
        }
        setResetToast('Seluruh sesi aktif & rekap nilai berhasil dibersihkan untuk sesi baru!');
        setTimeout(() => setResetToast(''), 3500);
      },
    });
  };

  // Dynamic Token Generator
  const handleGenerateToken = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let token = '';
    for (let i = 0; i < 6; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const updated: InstitutionSettings = {
      ...tempSettings,
      active_exam_token: token,
      is_token_required: true,
      token_updated_at: new Date().toISOString(),
    };
    setTempSettings(updated);
    onUpdateSettings(updated);
    saveInstitutionSettings(updated);
    setSettingsSuccessMsg(`Token Ujian baru "${token}" berhasil dirilis ke papan tulis!`);
    setTimeout(() => setSettingsSuccessMsg(''), 4000);
  };

  // Full Database Backup & Restore
  const handleBackupDatabase = () => {
    downloadDatabaseBackupJson();
    setResetToast('Berkas cadangan penuh database (.json) berhasil diunduh!');
    setTimeout(() => setResetToast(''), 3500);
  };

  const handleRestoreDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const res = restoreFullDatabaseBackup(parsed);
        if (res.success) {
          if (parsed.settings) onUpdateSettings(parsed.settings);
          if (parsed.exams) onUpdateExams(parsed.exams);
          if (parsed.participants) onUpdateParticipants(parsed.participants);
          if (parsed.questions) onUpdateQuestions(parsed.questions);
          if (onUpdateResults && parsed.results) onUpdateResults(parsed.results);
          showToast('Database CBT berhasil dipulihkan secara penuh!');
        } else {
          showToast(res.message);
        }
      } catch (err: any) {
        showToast('Gagal membaca berkas cadangan: Format JSON tidak sesuai.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Automatic Essay Rubric Grading caller (supports 100% Offline Local Evaluation)
  const handleGradeEssayWithAI = async (
    studentName: string,
    questionText: string,
    studentAnswer: string,
    guidelines: string[],
    sampleAnswer: string,
    maxScore: number
  ) => {
    setIsAiGrading(true);
    try {
      if (isOfflineModeEnabled()) {
        const localEval = gradeEssayOfflineClient({
          questionText,
          studentAnswer,
          guidelines,
          sampleAnswer,
          maxScore,
        });
        setAiGradingModal({
          studentName,
          questionText,
          studentAnswer,
          sampleAnswer,
          eval: localEval,
        });
        return;
      }

      const resp = await fetch('/api/grade-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText,
          studentAnswer,
          guidelines,
          sampleAnswer,
          maxScore,
        }),
      });
      const data: EssayAIEvaluation = await resp.json();
      setAiGradingModal({
        studentName,
        questionText,
        studentAnswer,
        sampleAnswer,
        eval: data,
      });
    } catch (err: any) {
      const fallbackEval = gradeEssayOfflineClient({
        questionText,
        studentAnswer,
        guidelines,
        sampleAnswer,
        maxScore,
      });
      setAiGradingModal({
        studentName,
        questionText,
        studentAnswer,
        sampleAnswer,
        eval: fallbackEval,
      });
    } finally {
      setIsAiGrading(false);
    }
  };

  // Metrics
  const totalStudents = participants.length;
  const completedStudents = participants.filter((p) => p.status === 'SELESAI').length;
  const lockedStudents = participants.filter((p) => p.status === 'TERKUNCI_CURANG').length;
  const notStartedStudents = participants.filter((p) => p.status === 'BELUM_UJIAN').length;
  const avgScore =
    results.length > 0
      ? Math.round(
          (results.reduce((acc, curr) => acc + curr.final_score, 0) / results.length) * 10
        ) / 10
      : 0;

  const availableClassOptions = React.useMemo(
    () => extractAvailableClassOptions(participants),
    [participants]
  );
  const currentExamQuestions = questions.filter((q) => q.exam_id === selectedExamForQuestions);
  const gradeQuestionCounts = React.useMemo(() => {
    const all = currentExamQuestions.length;
    const kelas7 = currentExamQuestions.filter(
      (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 7', q.target_classes)
    ).length;
    const kelas8 = currentExamQuestions.filter(
      (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 8', q.target_classes)
    ).length;
    const kelas9 = currentExamQuestions.filter(
      (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 9', q.target_classes)
    ).length;
    const sharedAll = currentExamQuestions.filter((q) => isAllClassesTarget(q.target_classes)).length;
    return { all, kelas7, kelas8, kelas9, sharedAll };
  }, [currentExamQuestions]);

  const filteredBankQuestions =
    bankQuestionClassFilter === 'ALL'
      ? currentExamQuestions
      : currentExamQuestions.filter((q) =>
          isAllClassesTarget(q.target_classes)
            ? includeAllClassQuestionsInTab
            : doesClassMatchTarget(bankQuestionClassFilter, q.target_classes)
        );
  const currentExamObj = exams.find((e) => e.id === selectedExamForQuestions);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 md:px-6 py-3 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold">
            CBT
          </div>
          <div>
            <h1 className="font-extrabold text-white text-sm md:text-base leading-tight flex items-center gap-2">
              <span>
                {isPengawas
                  ? 'Dashboard Pengawas Ruang Ujian'
                  : isGuru
                  ? 'Panel Guru & Pengajar Mata Pelajaran'
                  : 'Dashboard Proktor & Administrator'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono border ${
                  isPengawas
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : isGuru
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                }`}
              >
                {isPengawas
                  ? '👁️ Pengawas Mode'
                  : isGuru
                  ? '👨‍🏫 Guru Pengajar'
                  : '🛡️ Admin / Proktor'}
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              {settings.school_name} • Tahun Pelajaran {settings.academic_year || '2025/2026'}
              {loggedInUserAccount ? ` • Login: ${loggedInUserAccount.full_name}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Cloud Realtime Status Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Cloud className="w-3.5 h-3.5 text-emerald-400" />
            <span>Realtime Cloud Aktif</span>
          </div>
          {!isPengawas && !isGuru && (
            <button
              onClick={() => {
                setConfirmModal({
                  isOpen: true,
                  title: 'Reset Database Ke Default Seed',
                  message: 'Kembalikan semua data ke setelan awal pabrik (demo seed)?',
                  confirmText: 'Ya, Reset Data',
                  confirmStyle: 'warning',
                  onConfirm: () => {
                    resetAllDataToDefaults();
                    window.location.reload();
                  },
                });
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
              title="Reset Database ke Default Seed"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              Reset Data Demo
            </button>
          )}
          {!isPengawas && (
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="hidden items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-bold transition cursor-pointer shadow-sm"
              title="Koneksi & Sinkronisasi Database Supabase (Project: CBTPROJEK / tgkbtvnhqnvejiqxpwea)"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Supabase: CBTPROJEK</span>
            </button>
          )}

          <button
            onClick={onLogoutAdmin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Panel
          </button>
        </div>
      </header>

      {/* Reset Toast Notification */}
      {resetToast && (
        <div className="bg-emerald-600 text-white text-xs px-4 py-2 text-center font-semibold shadow-lg animate-in slide-in-from-top">
          {resetToast}
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col md:flex-row gap-6">
        {/* Navigation Sidebar Tabs */}
        <aside className="w-full md:w-64 shrink-0 flex flex-row md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 md:sticky md:top-20 md:self-start md:max-h-[calc(100vh-6rem)] md:overflow-y-auto">
          {isPengawas && (
            <div className="px-3 py-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-wider mb-1 hidden md:block">
              MENU PENGAWAS (3 MENU)
            </div>
          )}

          {isGuru && (
            <div className="px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase tracking-wider mb-1 hidden md:block">
              MENU GURU PENGAJAR
            </div>
          )}

          {/* 1. PENGAWAS MENUS */}
          {isPengawas && (
            <>
              <button
                onClick={() => setActiveTab('MONITORING')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'MONITORING'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Video className="w-4 h-4 shrink-0 text-cyan-400" />
                <span className="flex-1">1. Monitoring Ujian</span>
                {activeCameraCount > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {activeCameraCount} Aktif
                  </span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('SESSIONS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'SESSIONS'
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0 text-indigo-400" />
                <span className="flex-1">2. Jadwal &amp; Sesi Ujian</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold border border-cyan-500/30">
                  Sesi Shift
                </span>
              </button>

              <button
                onClick={() => setActiveTab('RESET')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'RESET'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <RotateCcw className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="flex-1">3. Reset Peserta Terkunci</span>
              </button>
            </>
          )}

          {/* 2. GURU PENGAJAR MENUS */}
          {isGuru && (
            <>
              <button
                onClick={() => setActiveTab('QUESTIONS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'QUESTIONS'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <HelpCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                Bank Soal ({questions.length})
              </button>

              <button
                onClick={() => setActiveTab('EXAMS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'EXAMS'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                Daftar Ujian ({exams.length})
              </button>

              <button
                onClick={() => setActiveTab('RESULTS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'RESULTS'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                Rekap Nilai ({results.length})
              </button>



              <button
                onClick={() => setActiveTab('GUIDE')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'GUIDE'
                    ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Presentation className="w-4 h-4 shrink-0 text-emerald-400" />
                <span className="flex-1">Panduan & Penjelasan CBT</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                  PPT
                </span>
              </button>
            </>
          )}

          {/* 3. FULL ADMIN MENUS */}
          {!isPengawas && !isGuru && (
            <>
              <button
                onClick={() => setActiveTab('OVERVIEW')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'OVERVIEW'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                Ringkasan & Profil
              </button>

              <button
                onClick={() => setActiveTab('MONITORING')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'MONITORING'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Video className="w-4 h-4 shrink-0 text-cyan-400" />
                <span className="flex-1">Monitoring Ujian</span>
                {activeCameraCount > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {activeCameraCount} Aktif
                  </span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('SESSIONS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'SESSIONS'
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0 text-cyan-400" />
                <span className="flex-1">Jadwal & Sesi Ruang</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold border border-cyan-500/30">
                  Max 6 Sesi
                </span>
              </button>

              <button
                onClick={() => setActiveTab('PARTICIPANTS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'PARTICIPANTS'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Users className="w-4 h-4 shrink-0 text-indigo-400" />
                <span className="flex-1">Siswa &amp; ID Card</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono font-bold border border-indigo-500/30">
                  {participants.length} Siswa
                </span>
              </button>

              <button
                onClick={() => setActiveTab('EXAMS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'EXAMS'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                Daftar Ujian ({exams.length})
              </button>

              <button
                onClick={() => setActiveTab('QUESTIONS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'QUESTIONS'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                Bank Soal ({questions.length})
              </button>

              <button
                onClick={() => setActiveTab('RESULTS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'RESULTS'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                Rekap Nilai ({results.length})
              </button>

              <button
                onClick={() => setActiveTab('RESET')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'RESET'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <RotateCcw className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="flex-1">Reset Peserta Terkunci</span>
              </button>

              <button
                onClick={() => setActiveTab('ACCOUNTS')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'ACCOUNTS'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Settings className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="flex-1">Pengaturan Akun</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold border border-amber-500/30">
                  Guru/Pengawas
                </span>
              </button>

              <button
                onClick={() => setActiveTab('PRD')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'PRD'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <FileCode2 className="w-4 h-4 shrink-0 text-indigo-400" />
                Informasi CBT
              </button>

              <button
                onClick={() => setActiveTab('GUIDE')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer whitespace-nowrap text-left ${
                  activeTab === 'GUIDE'
                    ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-indigo-950/50'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <Presentation className="w-4 h-4 shrink-0 text-pink-400" />
                <span className="flex-1">Panduan & Penjelasan CBT</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-mono font-bold border border-pink-500/30">
                  PPT
                </span>
              </button>
            </>
          )}
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-slate-900/40 border border-slate-800 rounded-3xl p-4 md:p-6 shadow-xl">
          {/* TAB 1: OVERVIEW & PROFIL INSTITUSI */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <div className="text-xs text-slate-400">Total Siswa Terdaftar</div>
                  <div className="text-2xl font-black font-mono text-white mt-1">
                    {totalStudents}
                  </div>
                </div>
                <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-2xl p-4">
                  <div className="text-xs text-emerald-400">Sudah Selesai Ujian</div>
                  <div className="text-2xl font-black font-mono text-emerald-300 mt-1">
                    {completedStudents}
                  </div>
                </div>
                <div className="bg-amber-950/30 border border-amber-800/40 rounded-2xl p-4">
                  <div className="text-xs text-amber-400">Terkunci / Curang</div>
                  <div className="text-2xl font-black font-mono text-amber-300 mt-1">
                    {lockedStudents}
                  </div>
                </div>
                <div className="bg-indigo-950/30 border border-indigo-800/40 rounded-2xl p-4">
                  <div className="text-xs text-indigo-400">Rata-rata Nilai CBT</div>
                  <div className="text-2xl font-black font-mono text-indigo-300 mt-1">
                    {avgScore}
                  </div>
                </div>
              </div>

              {/* Settings Form */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Settings className="w-5 h-5 text-indigo-400" />
                      Profil Sekolah &amp; Identitas Penyelenggara Asesmen
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Seluruh identitas sekolah di bawah ini otomatis terintegrasi ke KOP &amp; Identitas ID Card Peserta maupun ID Card Guru/Pengawas/Proktor.
                    </p>
                  </div>
                  {settingsSuccessMsg && (
                    <span className="text-xs text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-800 shrink-0">
                      {settingsSuccessMsg}
                    </span>
                  )}
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  onChange={() => {
                    settingsFormDirty.current = true;
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Nama Sekolah / Madrasah (Tampil di KOP ID Card)
                      </label>
                      <input
                        type="text"
                        value={tempSettings.school_name}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, school_name: e.target.value })
                        }
                        placeholder="Contoh: SMP Negeri 1 Pasuruan"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        NPSN Sekolah
                      </label>
                      <input
                        type="text"
                        value={tempSettings.school_npsn || ''}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, school_npsn: e.target.value })
                        }
                        placeholder="Contoh: 20519101"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Kota / Kabupaten Penetapan
                      </label>
                      <input
                        type="text"
                        value={tempSettings.school_city || ''}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, school_city: e.target.value })
                        }
                        placeholder="Pasuruan"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Alamat Lengkap Sekolah
                      </label>
                      <input
                        type="text"
                        value={tempSettings.school_address || ''}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, school_address: e.target.value })
                        }
                        placeholder="Jl. Pendidikan No. 01, Kota Pasuruan"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Nama Acara / Asesmen
                      </label>
                      <input
                        type="text"
                        value={tempSettings.exam_event_name}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, exam_event_name: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Tahun Pelajaran
                      </label>
                      <input
                        type="text"
                        value={tempSettings.academic_year || ''}
                        placeholder="2025/2026"
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, academic_year: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        PIN Proktor / Password Masuk
                      </label>
                      <input
                        type="text"
                        value={tempSettings.admin_pin}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, admin_pin: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Logo Resmi Sekolah / Lembaga Section */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 uppercase font-mono">
                        <Camera className="w-4 h-4 text-indigo-400" />
                        <span>Logo Resmi Sekolah / Lembaga</span>
                      </label>
                      <span className="text-[10px] text-slate-400">Terintegrasi di KOP ID Card &amp; Halaman Login</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Preview Avatar */}
                      <div className="w-16 h-16 rounded-2xl bg-slate-900 border-2 border-indigo-500/40 p-1 flex items-center justify-center shrink-0 shadow-md">
                        {tempSettings.logo_url ? (
                          <img
                            src={tempSettings.logo_url}
                            alt="Logo Sekolah"
                            className="w-full h-full object-contain rounded-xl"
                          />
                        ) : (
                          <GraduationCap className="w-8 h-8 text-indigo-400" />
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-2">
                        {/* Upload File or Clear */}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <label className="flex-1 px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
                            <Upload className="w-4 h-4 text-indigo-400" />
                            <span>Upload File Logo dari Perangkat</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (evt) => {
                                    if (evt.target?.result) {
                                      setTempSettings({ ...tempSettings, logo_url: evt.target.result as string });
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                          {tempSettings.logo_url && (
                            <button
                              type="button"
                              onClick={() => setTempSettings({ ...tempSettings, logo_url: '' })}
                              className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus Logo</span>
                            </button>
                          )}
                        </div>

                        {/* Preset Quick Selection */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[10px] font-mono text-slate-400">Preset Logo:</span>
                          {PRESET_LOGOS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setTempSettings({ ...tempSettings, logo_url: preset.url })}
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                                tempSettings.logo_url === preset.url
                                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-sm'
                                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-500/50'
                              }`}
                            >
                              <img src={preset.url} alt={preset.name} className="w-3.5 h-3.5 object-contain" />
                              <span>{preset.tag}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition cursor-pointer shadow flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Simpan Profil Sekolah</span>
                  </button>
                </form>
              </div>

              {/* ========================================================================= */}
              {/* COMPONENT PROFIL KEPALA SEKOLAH (DI BAWAH PROFIL SEKOLAH - RUANG ADMIN)   */}
              {/* ========================================================================= */}
              <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 space-y-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-base flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-400" />
                        Kepala Sekolah &amp; Pengesahan ID Card
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-wider">
                        Ditetapkan di {tempSettings.school_city || 'Pasuruan'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Data Kepala Sekolah, NIP, Tempat/Tanggal Penetapan ({tempSettings.school_city || 'Pasuruan'}), Stempel Resmi, dan Tanda Tangan di bawah ini otomatis digunakan pada seluruh ID Card Peserta &amp; Staff.
                    </p>
                  </div>
                  {settingsSuccessMsg && (
                    <span className="text-xs text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-800 shrink-0">
                      {settingsSuccessMsg}
                    </span>
                  )}
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  onChange={() => {
                    settingsFormDirty.current = true;
                  }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Nama Lengkap &amp; Gelar Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={tempSettings.headmaster_name || ''}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, headmaster_name: e.target.value })
                        }
                        placeholder="Drs. H. Bambang Sudiro, M.Pd."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        NIP Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={tempSettings.headmaster_nip || ''}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, headmaster_nip: e.target.value })
                        }
                        placeholder="19710514 199702 1 003"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-slate-200 outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Tempat &amp; Tanggal Ditetapkan (ID Card)
                      </label>
                      <input
                        type="text"
                        value={tempSettings.headmaster_city_date || 'Pasuruan, Mei 2026'}
                        onChange={(e) =>
                          setTempSettings({ ...tempSettings, headmaster_city_date: e.target.value })
                        }
                        placeholder="Pasuruan, Mei 2026"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Upload Stempel Sekolah & Tanda Tangan Kepala Sekolah */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Box 1: Stempel Resmi Sekolah */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 uppercase font-mono">
                          1. Stempel Resmi Sekolah (PNG/Transparan)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTempSettings({ ...tempSettings, stamp_url: DEFAULT_STAMP_DATA_URL })
                          }
                          className="text-[11px] text-amber-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Gunakan Stempel Default
                        </button>
                      </div>

                      <div className="h-28 rounded-xl bg-white border border-slate-700 flex items-center justify-center p-2 relative overflow-hidden">
                        {tempSettings.stamp_url || DEFAULT_STAMP_DATA_URL ? (
                          <img
                            src={tempSettings.stamp_url || DEFAULT_STAMP_DATA_URL}
                            alt="Preview Stempel"
                            className="max-h-24 max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">Belum ada stempel</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="flex-1 py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Pilih File Stempel</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  if (evt.target?.result) {
                                    setTempSettings({
                                      ...tempSettings,
                                      stamp_url: evt.target.result as string,
                                    });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        {tempSettings.stamp_url && (
                          <button
                            type="button"
                            onClick={() => setTempSettings({ ...tempSettings, stamp_url: '' })}
                            className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
                            title="Reset ke Stempel Default"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Box 2: Tanda Tangan Kepala Sekolah */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 uppercase font-mono">
                          2. Tanda Tangan Kepala Sekolah
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTempSettings({
                              ...tempSettings,
                              signature_url: DEFAULT_SIGNATURE_DATA_URL,
                            })
                          }
                          className="text-[11px] text-amber-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Gunakan TTD Default
                        </button>
                      </div>

                      <div className="h-28 rounded-xl bg-white border border-slate-700 flex items-center justify-center p-2 relative overflow-hidden">
                        {tempSettings.signature_url || DEFAULT_SIGNATURE_DATA_URL ? (
                          <img
                            src={tempSettings.signature_url || DEFAULT_SIGNATURE_DATA_URL}
                            alt="Preview Tanda Tangan"
                            className="max-h-24 max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">Belum ada tanda tangan</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="flex-1 py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Pilih File TTD</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  if (evt.target?.result) {
                                    setTempSettings({
                                      ...tempSettings,
                                      signature_url: evt.target.result as string,
                                    });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        {tempSettings.signature_url && (
                          <button
                            type="button"
                            onClick={() => setTempSettings({ ...tempSettings, signature_url: '' })}
                            className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
                            title="Reset ke TTD Default"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Pratinjau Integrasi pada ID Card */}
                  <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-amber-400" />
                        <span>Pratinjau Integrasi Identitas &amp; Pengesahan pada ID Card</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Menampilkan KOP Sekolah ({tempSettings.school_name || 'Nama Sekolah'} • NPSN {tempSettings.school_npsn || '20519101'}) serta pengesahan Kepala Sekolah yang ditetapkan di {tempSettings.headmaster_city_date || `${tempSettings.school_city || 'Pasuruan'}, Mei 2026`}.
                      </p>
                    </div>

                    <div className="bg-white text-slate-900 rounded-xl p-3 border border-slate-300 flex items-center gap-4 shadow-md shrink-0">
                      <div className="pr-3 border-r border-dashed border-slate-300 text-left">
                        <div className="text-[9px] font-black uppercase text-indigo-900">
                          {tempSettings.school_name}
                        </div>
                        <div className="text-[8px] font-mono text-slate-600">
                          NPSN: {tempSettings.school_npsn || '20519101'} • {tempSettings.school_city || 'Pasuruan'}
                        </div>
                        <div className="text-[8px] text-slate-500 truncate max-w-[180px]">
                          {tempSettings.school_address || 'Jl. Pendidikan No. 01, Kota Pasuruan'}
                        </div>
                      </div>
                      <div className="text-center min-w-[135px]">
                        <div className="text-[8px] text-slate-600 italic">
                          Ditetapkan di {tempSettings.headmaster_city_date || 'Pasuruan, Mei 2026'}
                        </div>
                        <div className="text-[8.5px] font-bold text-slate-900">Kepala Sekolah,</div>
                        <div className="relative h-10 w-28 mx-auto flex items-center justify-center my-0.5">
                          <img
                            src={tempSettings.stamp_url || DEFAULT_STAMP_DATA_URL}
                            alt="Stempel"
                            className="absolute left-1/2 -translate-x-[78%] z-20 w-10 h-10 object-contain opacity-90 -rotate-6 mix-blend-multiply pointer-events-none"
                          />
                          <img
                            src={tempSettings.signature_url || DEFAULT_SIGNATURE_DATA_URL}
                            alt="TTD"
                            className="relative z-10 w-20 h-10 object-contain"
                          />
                        </div>
                        <div className="text-[8.5px] font-black text-slate-950 underline">
                          {tempSettings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}
                        </div>
                        <div className="text-[7.5px] font-mono text-slate-600">
                          NIP. {tempSettings.headmaster_nip || '19710514 199702 1 003'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Simpan Profil Kepala Sekolah &amp; Terapkan ke ID Card</span>
                  </button>
                </form>
              </div>

              {/* ========================================================================= */}
              {/* MENU UPLOAD KOP SEKOLAH UNTUK DOKUMEN RESMI KEMENDIKBUDRISTEK             */}
              {/* ========================================================================= */}
              <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 space-y-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-base flex items-center gap-2">
                        <FileText className="w-5 h-5 text-cyan-400" />
                        Upload KOP Sekolah untuk Dokumen Resmi Kemendikbudristek
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                        Standar Kemendikbudristek
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Unggah Gambar KOP Surat Sekolah Utuh (Banner A4) atau Logo KOP Kemendikbudristek/Dinas untuk dicetak pada Daftar Hadir Siswa, Daftar Hadir Pengawas, dan Berita Acara Pelaksanaan Ujian (BAU).
                    </p>
                  </div>
                  {settingsSuccessMsg && (
                    <span className="text-xs text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-800 shrink-0">
                      {settingsSuccessMsg}
                    </span>
                  )}
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  onChange={() => {
                    settingsFormDirty.current = true;
                  }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Opsi 1: Upload Gambar Banner KOP Surat Sekolah Utuh */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-cyan-300 uppercase font-mono flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-cyan-400" />
                          1. Upload Gambar KOP Surat Utuh (Banner A4)
                        </span>
                        <span className="text-[10px] text-slate-400">PNG / JPG / SVG</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Jika sekolah sudah memiliki desain gambar KOP surat lengkap (lebar A4), unggah di sini untuk langsung digunakan sebagai header Dokumen Resmi Kemendikbudristek.
                      </p>

                      {tempSettings.kop_banner_url ? (
                        <div className="bg-white rounded-xl p-2 border border-slate-700 flex items-center justify-center max-h-28 overflow-hidden">
                          <img
                            src={tempSettings.kop_banner_url}
                            alt="Banner KOP Sekolah"
                            className="max-h-24 w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="h-20 rounded-xl bg-slate-900/80 border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 text-xs">
                          <span>Menggunakan Mode KOP Standar Kemendikbudristek (3 Kolom)</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <label className="flex-1 py-2 px-3 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Gambar KOP Surat Utuh</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  if (evt.target?.result) {
                                    setTempSettings({
                                      ...tempSettings,
                                      kop_banner_url: evt.target.result as string,
                                    });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        {tempSettings.kop_banner_url && (
                          <button
                            type="button"
                            onClick={() => setTempSettings({ ...tempSettings, kop_banner_url: '' })}
                            className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            title="Hapus Banner KOP & Gunakan KOP Standar 3 Kolom"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Banner</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Opsi 2: Upload Logo KOP Pertama (Kiri), Logo KOP Kedua (Kanan) & Nama Dinas */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-300 uppercase font-mono flex items-center gap-1.5">
                          <Camera className="w-4 h-4 text-indigo-400" />
                          2. Logo KOP Pertama (Kiri), Logo Kedua (Kanan) &amp; Dinas
                        </span>
                        <span className="text-[10px] text-slate-400">KOP Otomatis 3 Kolom</span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Nama Dinas Pendidikan / Instansi Daerah pada KOP
                        </label>
                        <input
                          type="text"
                          value={
                            tempSettings.kop_dinas_name ||
                            `DINAS PENDIDIKAN DAN KEBUDAYAAN ${(tempSettings.school_city || 'PASURUAN').toUpperCase()}`
                          }
                          onChange={(e) =>
                            setTempSettings({ ...tempSettings, kop_dinas_name: e.target.value })
                          }
                          placeholder="DINAS PENDIDIKAN DAN KEBUDAYAAN KOTA PASURUAN"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {/* Sub-box A: Logo KOP Pertama (Kiri) */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 space-y-2">
                          <div className="text-[11px] font-bold text-indigo-300 flex items-center justify-between">
                            <span>Logo KOP 1 (Sebelah Kiri)</span>
                            <span className="text-[9px] text-slate-400 font-mono">Pemda / Dinas</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-12 h-12 rounded-xl bg-white border border-slate-700 p-1 flex items-center justify-center shrink-0">
                              <img
                                src={
                                  tempSettings.kop_logo_url ||
                                  'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg'
                                }
                                alt="Logo KOP Kiri"
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <div className="flex-1 space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer">
                                  <Upload className="w-3 h-3 shrink-0" />
                                  <span>Upload Logo 1</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (evt) => {
                                          if (evt.target?.result) {
                                            setTempSettings({
                                              ...tempSettings,
                                              kop_logo_url: evt.target.result as string,
                                            });
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                                {tempSettings.kop_logo_url && (
                                  <button
                                    type="button"
                                    onClick={() => setTempSettings({ ...tempSettings, kop_logo_url: '' })}
                                    className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
                                    title="Reset Logo KOP 1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <div className="flex items-center gap-1 flex-wrap">
                                {PRESET_LOGOS.map((preset) => (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                      setTempSettings({ ...tempSettings, kop_logo_url: preset.url })
                                    }
                                    className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[9px] text-slate-300 cursor-pointer"
                                  >
                                    {preset.tag}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Sub-box B: Logo KOP Kedua (Kanan) */}
                        <div className="bg-slate-900/70 border border-emerald-500/30 rounded-xl p-2.5 space-y-2">
                          <div className="text-[11px] font-bold text-emerald-300 flex items-center justify-between">
                            <span>Logo KOP 2 (Sebelah Kanan)</span>
                            <span className="text-[9px] text-emerald-400 font-mono">Logo Sekolah / Kedua</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-12 h-12 rounded-xl bg-white border border-slate-700 p-1 flex items-center justify-center shrink-0">
                              {tempSettings.kop_secondary_logo_url === 'NONE' ? (
                                <span className="text-[8px] font-bold text-slate-400 text-center leading-tight px-0.5">
                                  Logo Kosong
                                </span>
                              ) : (
                                <img
                                  src={
                                    tempSettings.kop_secondary_logo_url ||
                                    tempSettings.logo_url ||
                                    'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg'
                                  }
                                  alt="Logo KOP Kedua Kanan"
                                  className="max-w-full max-h-full object-contain"
                                />
                              )}
                            </div>
                            <div className="flex-1 space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer">
                                  <Upload className="w-3 h-3 shrink-0" />
                                  <span>Upload Logo 2</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (evt) => {
                                          if (evt.target?.result) {
                                            setTempSettings({
                                              ...tempSettings,
                                              kop_secondary_logo_url: evt.target.result as string,
                                            });
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                                {tempSettings.kop_secondary_logo_url &&
                                  tempSettings.kop_secondary_logo_url !== 'NONE' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setTempSettings({ ...tempSettings, kop_secondary_logo_url: '' })
                                      }
                                      className="p-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition cursor-pointer"
                                      title="Reset ke Logo Sekolah Utama"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                    </button>
                                  )}
                              </div>

                              {/* Menu Kosongkan Logo */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setTempSettings({
                                      ...tempSettings,
                                      kop_secondary_logo_url:
                                        tempSettings.kop_secondary_logo_url === 'NONE' ? '' : 'NONE',
                                    })
                                  }
                                  className={`w-full py-1 px-2 rounded-lg border text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                    tempSettings.kop_secondary_logo_url === 'NONE'
                                      ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                                      : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-300'
                                  }`}
                                  title="Kosongkan / Sembunyikan Logo Kedua pada KOP Surat"
                                >
                                  <Trash2 className="w-3 h-3 shrink-0" />
                                  <span>
                                    {tempSettings.kop_secondary_logo_url === 'NONE'
                                      ? 'Logo Dikosongkan (Klik utk Tampilkan)'
                                      : 'Kosongkan Logo'}
                                  </span>
                                </button>
                              </div>

                              <div className="flex items-center gap-1 flex-wrap">
                                {PRESET_LOGOS.map((preset) => (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                      setTempSettings({
                                        ...tempSettings,
                                        kop_secondary_logo_url: preset.url,
                                      })
                                    }
                                    className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[9px] text-slate-300 cursor-pointer"
                                  >
                                    {preset.tag}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Preview KOP Dokumen Resmi Kemendikbudristek */}
                  <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                        <Printer className="w-4 h-4 text-cyan-400" />
                        Pratinjau KOP Surat pada Dokumen Resmi Kemendikbudristek (Kertas A4):
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setPreviewKemendikbudDoc('STUDENT_ATTENDANCE')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold cursor-pointer transition flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Daftar Hadir Siswa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewKemendikbudDoc('PROCTOR_ATTENDANCE')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold cursor-pointer transition flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Daftar Hadir Pengawas</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewKemendikbudDoc('EXAM_REPORT')}
                          className="px-2.5 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold cursor-pointer transition flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Berita Acara (BAU)</span>
                        </button>
                      </div>
                    </div>

                    {/* Simulated White A4 Paper Header */}
                    <div className="bg-white text-black rounded-xl p-4 sm:p-5 shadow-md font-serif">
                      {tempSettings.kop_banner_url ? (
                        <div className="border-b-4 border-double border-black pb-3 text-center">
                          <img
                            src={tempSettings.kop_banner_url}
                            alt="KOP Surat Sekolah"
                            className="w-full max-h-32 object-contain mx-auto"
                          />
                        </div>
                      ) : (
                        <div className="border-b-4 border-double border-black pb-3 flex items-center justify-between gap-4">
                          <div className="w-16 h-16 flex items-center justify-center shrink-0 relative group">
                            <img
                              src={
                                tempSettings.kop_logo_url ||
                                'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg'
                              }
                              alt="Logo KOP Kiri"
                              className="max-w-full max-h-full object-contain"
                            />
                            <label
                              className="absolute inset-0 bg-slate-900/75 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col items-center justify-center text-white text-[9px] font-sans font-bold cursor-pointer p-1 text-center"
                              title="Klik untuk mengganti Logo KOP 1 (Kiri)"
                            >
                              <Upload className="w-3.5 h-3.5 text-indigo-300 mb-0.5" />
                              <span>Logo 1</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (evt) => {
                                      if (evt.target?.result) {
                                        setTempSettings({
                                          ...tempSettings,
                                          kop_logo_url: evt.target.result as string,
                                        });
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-[11px] font-bold tracking-widest uppercase">
                              KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET, DAN TEKNOLOGI
                            </div>
                            <div className="text-[11px] font-bold tracking-wider uppercase mt-0.5">
                              {tempSettings.kop_dinas_name ||
                                `DINAS PENDIDIKAN DAN KEBUDAYAAN ${(tempSettings.school_city || 'PASURUAN').toUpperCase()}`}
                            </div>
                            <div className="text-sm sm:text-base font-extrabold uppercase tracking-wide mt-0.5">
                              {tempSettings.school_name}
                            </div>
                            <div className="text-[10px] text-gray-800 font-semibold mt-0.5">
                              NPSN: {tempSettings.school_npsn || '20519101'} • Kota/Kab: {tempSettings.school_city || 'Pasuruan'}
                            </div>
                            <div className="text-[10px] italic text-gray-700 mt-0.5">
                              Alamat: {tempSettings.school_address || 'Jl. Pendidikan No. 01, Kota Pasuruan'} | Tahun Pelajaran {tempSettings.academic_year || '2025/2026'}
                            </div>
                          </div>
                          <div className="w-16 h-16 flex items-center justify-center shrink-0 relative group">
                            {tempSettings.kop_secondary_logo_url === 'NONE' ? (
                              <div className="w-full h-full rounded-lg border border-dashed border-transparent group-hover:border-slate-300 flex items-center justify-center" />
                            ) : (
                              <img
                                src={
                                  tempSettings.kop_secondary_logo_url ||
                                  tempSettings.logo_url ||
                                  'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg'
                                }
                                alt="Logo Sekolah Kanan"
                                className="max-w-full max-h-full object-contain"
                              />
                            )}
                            <label
                              className="absolute inset-0 bg-slate-900/75 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col items-center justify-center text-white text-[9px] font-sans font-bold cursor-pointer p-1 text-center"
                              title="Klik untuk Upload / Ganti Logo KOP Kedua (Kanan)"
                            >
                              <Upload className="w-3.5 h-3.5 text-emerald-300 mb-0.5" />
                              <span>Upload Logo 2</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (evt) => {
                                      if (evt.target?.result) {
                                        setTempSettings({
                                          ...tempSettings,
                                          kop_secondary_logo_url: evt.target.result as string,
                                        });
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <button
                      type="submit"
                      className="py-2.5 px-5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition cursor-pointer shadow flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simpan KOP Sekolah untuk Dokumen Kemendikbudristek</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('SESSIONS')}
                      className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Buka Menu Cetak Dokumen Sesi &amp; BAU</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Panel: Penyimpanan Cloud Firestore Database */}
              <div className="bg-gradient-to-r from-sky-950/40 via-slate-900 to-indigo-950/40 border border-sky-500/30 rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-base flex items-center gap-2">
                        <Database className="w-5 h-5 text-sky-400" />
                        Penyimpanan Cloud Database (Google Cloud Firestore)
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold">
                        AKTIF &amp; TERHUBUNG
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      Data sekolah, akun peserta, bank soal 10 mapel, dan rekap nilai tersimpan permanen di cloud database Firestore (<span className="font-mono text-sky-300">symmetric-streamer-fsmzh</span>) secara real-time.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await initFirestoreDatabase();
                        showToast('Database Cloud Firestore berhasil disinkronkan!');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-sky-950/50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Sinkronkan Cloud
                    </button>
                  </div>
                </div>
              </div>

              {/* Panel: Pencadangan & Pemulihan Database Penuh (Backup & Restore) */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Database className="w-5 h-5 text-indigo-400" />
                      Cadangkan &amp; Pulihkan Database Aplikasi (.json)
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Simpan seluruh data lembaga, akun peserta, bank soal 10 mapel, dan riwayat nilai ke dalam 1 berkas aman.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleBackupDatabase}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer shadow"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh Cadangan (.json)
                    </button>

                    <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer shadow">
                      <Upload className="w-3.5 h-3.5 text-purple-400" />
                      Pulihkan Database (.json)
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleRestoreDatabase}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}



          {/* TAB: PENGATURAN SESI & PENGAWAS (1 S.D 6 SESI + DOKUMEN KEMENDIKBUD) */}
          {activeTab === 'SESSIONS' && (
            <ExamSessionManagement />
          )}

          {/* TAB 2: MANAJEMEN PESERTA */}
          {activeTab === 'PARTICIPANTS' && (() => {
            const ITEMS_PER_PAGE = 10;
            const filteredParticipants = participants.filter(
              (p) =>
                p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.exam_number.toLowerCase().includes(searchTerm.toLowerCase())
            );
            const totalParticipants = filteredParticipants.length;
            const totalPages = Math.max(1, Math.ceil(totalParticipants / ITEMS_PER_PAGE));
            const safeCurrentPage = Math.min(participantPage, totalPages);
            const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
            const paginatedParticipants = filteredParticipants.slice(
              startIndex,
              startIndex + ITEMS_PER_PAGE
            );

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Cari nama atau nomor peserta..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setParticipantPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleRecoverParticipants}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-bold transition cursor-pointer shadow"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                      Pulihkan Data Siswa ({participants.length})
                    </button>

                    <label className="cursor-pointer flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium">
                      <Upload className="w-3.5 h-3.5 text-indigo-400" />
                      Import Excel (.xlsx)
                      <input
                        type="file"
                        accept=".xlsx, .xls, .csv"
                        onChange={handleImportExcel}
                        className="hidden"
                      />
                    </label>

                    <button
                      onClick={handleDownloadTemplate}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      Template Excel
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLoginCardParticipantId(undefined);
                        setIsLoginCardModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-indigo-950/40"
                      title="Cetak ID Card & Kartu Login Fisik Siswa (A4 Presisi 8 Kartu)"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      ID Card Siswa
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsStaffCardModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-cyan-950/40"
                      title="Cetak ID Card Staff, Guru & Pengawas CBT (Standar Presisi A4)"
                    >
                      <Shield className="w-3.5 h-3.5 text-cyan-200" />
                      ID Card Staff &amp; Pengawas
                    </button>

                    <button
                      onClick={() => setIsAddParticipantOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Peserta
                    </button>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto border border-slate-800 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-3 w-12 text-center">No.</th>
                        <th className="py-3 px-3">No. Peserta</th>
                        <th className="py-3 px-3">Nama Lengkap</th>
                        <th className="py-3 px-3">Kelas</th>
                        <th className="py-3 px-3">NISN</th>
                        <th className="py-3 px-3">Status Ujian</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-200">
                      {paginatedParticipants.length > 0 ? (
                        paginatedParticipants.map((p, index) => (
                          <tr key={p.id} className="hover:bg-slate-800/30">
                            <td className="py-3 px-3 text-center font-mono font-medium text-slate-400">
                              {startIndex + index + 1}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-white">
                              {p.exam_number}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  onClick={() => {
                                    setSelectedLoginCardParticipantId(p.id);
                                    setIsLoginCardModalOpen(true);
                                  }}
                                  className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-800 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer hover:border-indigo-400 transition"
                                  title="Klik untuk lihat / kelola pasfoto & kartu login siswa ini"
                                >
                                  {p.photo_url ? (
                                    <img src={p.photo_url} alt={p.full_name} className="w-full h-full object-cover" />
                                  ) : (
                                    <User className="w-4 h-4 text-slate-500" />
                                  )}
                                </div>
                                <span className="font-semibold text-white">{p.full_name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-400">{p.class_name}</td>
                            <td className="py-3 px-3 font-mono text-slate-400">{p.nisn}</td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.status === 'SELESAI'
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                    : p.status === 'TERKUNCI_CURANG'
                                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right space-x-1">
                              <button
                                onClick={() => {
                                  setSelectedLoginCardParticipantId(p.id);
                                  setIsLoginCardModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600/30 text-indigo-300 hover:text-indigo-200 transition cursor-pointer"
                                title="Cetak & Unduh Kartu Login Siswa ini"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                              </button>
                              {p.status !== 'BELUM_UJIAN' && (
                                <button
                                  onClick={() => handleResetParticipant(p)}
                                  className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold transition cursor-pointer"
                                  title="Reset sesi ke Belum Ujian"
                                >
                                  Reset
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteParticipant(p.id)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                                title="Hapus Peserta"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                            Tidak ada data peserta ditemukan.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Navigation Bar */}
                {totalParticipants > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-2 bg-slate-900/60 border border-slate-800/80 rounded-xl text-xs text-slate-400">
                    <div>
                      Menampilkan <span className="font-semibold text-slate-200">{startIndex + 1}</span> -{' '}
                      <span className="font-semibold text-slate-200">
                        {Math.min(startIndex + ITEMS_PER_PAGE, totalParticipants)}
                      </span>{' '}
                      dari <span className="font-semibold text-slate-200">{totalParticipants}</span> peserta (10 per lembar)
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setParticipantPage((prev) => Math.max(1, prev - 1))}
                        disabled={safeCurrentPage === 1}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((page) => {
                            if (totalPages <= 7) return true;
                            if (page === 1 || page === totalPages) return true;
                            if (Math.abs(page - safeCurrentPage) <= 1) return true;
                            return false;
                          })
                          .reduce<(number | string)[]>((acc, page, index, arr) => {
                            if (index > 0 && page - (arr[index - 1] as number) > 1) {
                              acc.push('...');
                            }
                            acc.push(page);
                            return acc;
                          }, [])
                          .map((item, idx) => {
                            if (item === '...') {
                              return (
                                <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-500 font-mono">
                                  ...
                                </span>
                              );
                            }
                            const pageNum = item as number;
                            const isActive = pageNum === safeCurrentPage;
                            return (
                              <button
                                key={pageNum}
                                onClick={() => setParticipantPage(pageNum)}
                                className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                  isActive
                                    ? 'bg-indigo-600 text-white font-bold shadow'
                                    : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}
                      </div>

                      <button
                        onClick={() => setParticipantPage((prev) => Math.min(totalPages, prev + 1))}
                        disabled={safeCurrentPage === totalPages}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 3: DAFTAR UJIAN */}
          {activeTab === 'EXAMS' && (() => {
            const ITEMS_PER_PAGE = 10;
            const examCountsByClass = {
              ALL: exams.length,
              'Kelas 7': exams.filter(
                (ex) => !isAllClassesTarget(ex.target_classes) && doesClassMatchTarget('Kelas 7', ex.target_classes)
              ).length,
              'Kelas 8': exams.filter(
                (ex) => !isAllClassesTarget(ex.target_classes) && doesClassMatchTarget('Kelas 8', ex.target_classes)
              ).length,
              'Kelas 9': exams.filter(
                (ex) => !isAllClassesTarget(ex.target_classes) && doesClassMatchTarget('Kelas 9', ex.target_classes)
              ).length,
              SHARED: exams.filter((ex) => isAllClassesTarget(ex.target_classes)).length,
            };

            const filteredExams =
              examClassFilter === 'ALL'
                ? exams
                : examClassFilter === 'SHARED'
                ? exams.filter((ex) => isAllClassesTarget(ex.target_classes))
                : exams.filter(
                    (ex) =>
                      !isAllClassesTarget(ex.target_classes) &&
                      doesClassMatchTarget(examClassFilter, ex.target_classes)
                  );

            const totalExams = filteredExams.length;
            const totalExamPages = Math.max(1, Math.ceil(totalExams / ITEMS_PER_PAGE));
            const safeExamPage = Math.min(examPage, totalExamPages);
            const examStartIndex = (safeExamPage - 1) * ITEMS_PER_PAGE;
            const paginatedExams = filteredExams.slice(
              examStartIndex,
              examStartIndex + ITEMS_PER_PAGE
            );

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Jadwal & Paket Mata Pelajaran CBT</h3>
                    <p className="text-[11px] text-slate-400">
                      Pisahkan paket ujian khusus Kelas 7, Kelas 8, dan Kelas 9 atau atur target kelas per mata pelajaran.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsAddSubjectModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-300 text-xs font-semibold cursor-pointer shadow transition"
                      title="Tambah Mata Pelajaran Non-Umum, Mulok, Keagamaan Khusus, dsb."
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Mapel Non-Umum</span>
                    </button>
                    <button
                      onClick={() => setIsAddExamOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Ujian
                    </button>
                  </div>
                </div>

                {/* Filter Tab Pemisahan Paket Ujian per Tingkat Kelas */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'ALL', label: 'Semua Paket', count: examCountsByClass.ALL },
                      { id: 'Kelas 7', label: 'Khusus Kelas 7 (VII)', count: examCountsByClass['Kelas 7'] },
                      { id: 'Kelas 8', label: 'Khusus Kelas 8 (VIII)', count: examCountsByClass['Kelas 8'] },
                      { id: 'Kelas 9', label: 'Khusus Kelas 9 (IX)', count: examCountsByClass['Kelas 9'] },
                      { id: 'SHARED', label: 'Gabungan / Semua Kelas', count: examCountsByClass.SHARED },
                    ] as const
                  ).map((tab) => {
                    const active = examClassFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setExamClassFilter(tab.id);
                          setExamPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white shadow'
                            : 'bg-slate-950/70 text-slate-300 hover:bg-slate-800 border border-slate-800'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                            active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paginatedExams.length > 0 ? (
                    paginatedExams.map((ex) => {
                      const exQs = questions.filter((q) => q.exam_id === ex.id);
                      const c7 = exQs.filter(
                        (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 7', q.target_classes)
                      ).length;
                      const c8 = exQs.filter(
                        (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 8', q.target_classes)
                      ).length;
                      const c9 = exQs.filter(
                        (q) => !isAllClassesTarget(q.target_classes) && doesClassMatchTarget('Kelas 9', q.target_classes)
                      ).length;
                      const cAll = exQs.filter((q) => isAllClassesTarget(q.target_classes)).length;
                      const activeGradeBuckets = [c7 > 0, c8 > 0, c9 > 0].filter(Boolean).length;
                      const canSplitExam = isAllClassesTarget(ex.target_classes) || activeGradeBuckets > 1;
                      const normalizedTargets = normalizeTargetClasses(ex.target_classes);

                      return (
                        <div
                          key={ex.id}
                          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                                {ex.subject_name}
                              </span>
                              <h4 className="text-base font-bold text-white mt-0.5">{ex.title}</h4>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleToggleExamActive(ex.id)}
                                className={`text-xs px-2.5 py-1 rounded-full font-bold transition cursor-pointer ${
                                  ex.is_active
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                    : 'bg-slate-800 text-slate-500 border border-slate-700'
                                }`}
                              >
                                {ex.is_active ? 'Aktif' : 'Nonaktif'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExam(ex.id)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                                title="Hapus Ujian"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                            <div>
                              <span className="text-slate-500 block">Durasi</span>
                              <span className="font-semibold">{ex.duration_minutes} Menit</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">KKM</span>
                              <span className="font-semibold">{ex.kkm}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Acak Soal</span>
                              <span className="font-semibold">
                                {ex.randomize_questions ? 'Ya' : 'Tidak'}
                              </span>
                            </div>
                          </div>

                          {/* Sebaran Butir Soal Kelas 7, 8, 9 */}
                          <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-400">Distribusi Soal ({exQs.length}):</span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
                                Kls 7: {c7}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-mono">
                                Kls 8: {c8}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30 font-mono">
                                Kls 9: {c9}
                              </span>
                              {cAll > 0 && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                                  Umum: {cAll}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Pengaturan Target Kelas Paket Ujian & Pemisah Paket */}
                          <div className="pt-2 border-t border-slate-800/60 flex flex-col gap-2 text-xs">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-slate-400">Kelas Target Paket:</span>
                              <div className="flex items-center gap-1 flex-wrap">
                                {(['ALL', 'Kelas 7', 'Kelas 8', 'Kelas 9'] as const).map((clsOpt) => {
                                  const isSelected =
                                    clsOpt === 'ALL'
                                      ? isAllClassesTarget(ex.target_classes)
                                      : normalizedTargets.length === 1 && normalizedTargets[0] === clsOpt;
                                  return (
                                    <button
                                      key={clsOpt}
                                      type="button"
                                      onClick={() => handleUpdateExamTargetClasses(ex.id, [clsOpt])}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer border ${
                                        isSelected
                                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                                      }`}
                                    >
                                      {clsOpt === 'ALL' ? 'Semua' : clsOpt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {canSplitExam && (
                              <button
                                type="button"
                                onClick={() => handleSplitExamByGrade(ex.id)}
                                className="w-full py-1.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                title="Pecah paket ujian ini menjadi 3 paket khusus: Kelas 7, Kelas 8, dan Kelas 9"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                                <span>Pisahkan Paket Kelas 7, 8, 9</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-500 italic">
                      Belum ada jadwal ujian pada filter kelas ini.
                    </div>
                  )}
                </div>

                {/* Exams Pagination Bar */}
                {totalExams > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-2 bg-slate-900/60 border border-slate-800/80 rounded-xl text-xs text-slate-400">
                    <div>
                      Menampilkan <span className="font-semibold text-slate-200">{examStartIndex + 1}</span> -{' '}
                      <span className="font-semibold text-slate-200">
                        {Math.min(examStartIndex + ITEMS_PER_PAGE, totalExams)}
                      </span>{' '}
                      dari <span className="font-semibold text-slate-200">{totalExams}</span> ujian (10 per lembar)
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setExamPage((prev) => Math.max(1, prev - 1))}
                        disabled={safeExamPage === 1}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalExamPages }, (_, i) => i + 1)
                          .filter((page) => {
                            if (totalExamPages <= 7) return true;
                            if (page === 1 || page === totalExamPages) return true;
                            if (Math.abs(page - safeExamPage) <= 1) return true;
                            return false;
                          })
                          .reduce<(number | string)[]>((acc, page, index, arr) => {
                            if (index > 0 && page - (arr[index - 1] as number) > 1) {
                              acc.push('...');
                            }
                            acc.push(page);
                            return acc;
                          }, [])
                          .map((item, idx) => {
                            if (item === '...') {
                              return (
                                <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-500 font-mono">
                                  ...
                                </span>
                              );
                            }
                            const pageNum = item as number;
                            const isActive = pageNum === safeExamPage;
                            return (
                              <button
                                key={pageNum}
                                onClick={() => setExamPage(pageNum)}
                                className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                  isActive
                                    ? 'bg-indigo-600 text-white font-bold shadow'
                                    : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}
                      </div>

                      <button
                        onClick={() => setExamPage((prev) => Math.min(totalExamPages, prev + 1))}
                        disabled={safeExamPage === totalExamPages}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 4: BANK SOAL */}
          {activeTab === 'QUESTIONS' && (() => {
            const ITEMS_PER_PAGE = questionPageSize;
            const totalQuestions = filteredBankQuestions.length;
            const totalQuestionPages = Math.max(1, Math.ceil(totalQuestions / ITEMS_PER_PAGE));
            const safeQuestionPage = Math.min(questionPage, totalQuestionPages);
            const questionStartIndex = (safeQuestionPage - 1) * ITEMS_PER_PAGE;
            const paginatedQuestions = filteredBankQuestions.slice(
              questionStartIndex,
              questionStartIndex + ITEMS_PER_PAGE
            );

            const hiddenQuestions = questions.filter((question) => question.exam_id !== selectedExamForQuestions);
            const hiddenGroups = Array.from(
              hiddenQuestions.reduce((groups, question) => {
                const list = groups.get(question.exam_id) || [];
                list.push(question);
                groups.set(question.exam_id, list);
                return groups;
              }, new Map<string, Question[]>())
            );

            return (
              <div className="space-y-4">
                {hiddenQuestions.length > 0 && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-amber-100">{hiddenQuestions.length} soal tersimpan tidak tampil di mapel ini</h4>
                      <p className="text-xs text-amber-200/80">Soal itu ada di bank, tetapi terhubung ke ujian lain sehingga tabel saat ini kosong atau tidak menampilkannya.</p>
                    </div>
                    {hiddenGroups.map(([examId, grouped]) => {
                      const examName = exams.find((exam) => exam.id === examId)?.subject_name
                        || ALL_SMP_GENERAL_EXAMS.find((exam) => exam.id === examId)?.subject_name
                        || examId;
                      return (
                        <div key={examId} className="flex flex-col gap-2 rounded-xl border border-amber-500/20 bg-slate-950/50 p-3 sm:flex-row sm:items-center sm:justify-between">
                          <span className="text-xs font-semibold text-white">{examName}: {grouped.length} soal</span>
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => revealQuestionExam(examId)} className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-950">Tampilkan</button>
                            <button
                              type="button"
                              onClick={() => {
                                const moved = grouped.map((question) => ({ ...question, exam_id: selectedExamForQuestions }));
                                const remaining = questions.filter((question) => question.exam_id !== examId);
                                const updated = dedupeQuestions([...remaining, ...moved]);
                                onUpdateQuestions(updated);
                                saveQuestions(updated);
                                setBankQuestionClassFilter('ALL');
                                showToast(`${moved.length} soal dipindahkan ke mapel yang sedang dibuka.`);
                              }}
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white"
                            >
                              Pindahkan ke mapel ini
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                moveQuestionsToHistory(grouped.map((question) => question.id));
                                showToast(`${grouped.length} soal tersembunyi dihapus ke riwayat.`);
                              }}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-lg">
                  {/* Left: Dropdown Pilihan Ujian Mapel Umum & Non-Umum & Tombol Tambah MAPEL */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs text-slate-300 font-bold shrink-0">
                      Pilihan Ujian (Mapel):
                    </span>
                    <select
                      value={selectedExamForQuestions}
                      onChange={(e) => {
                        setSelectedExamForQuestions(e.target.value);
                        setSelectedQuestionIds([]);
                        setQuestionPage(1);
                      }}
                      className="bg-slate-950 border border-slate-700 hover:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none cursor-pointer max-w-full sm:max-w-md"
                    >
                      <optgroup label="── 10 MAPEL UMUM SMP (DIKDASMEN TKA 2026) ──">
                        {exams
                          .filter((ex) => generalSubjectNames.includes(ex.subject_name))
                          .map((ex) => (
                            <option key={ex.id} value={ex.id}>
                              {ex.subject_name} — {ex.title}
                            </option>
                          ))}
                      </optgroup>
                      {exams.some((ex) => !generalSubjectNames.includes(ex.subject_name)) && (
                        <optgroup label="── MAPEL NON-UMUM / MULOK / PEMINATAN ──">
                          {exams
                            .filter((ex) => !generalSubjectNames.includes(ex.subject_name))
                            .map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                ⭐ {ex.subject_name} — {ex.title}
                              </option>
                            ))}
                        </optgroup>
                      )}
                    </select>

                    {/* TOMBOL UTAMA: TAMBAH MAPEL NON-UMUM */}
                    <button
                      type="button"
                      onClick={() => setIsAddSubjectModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold cursor-pointer shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5 active:translate-y-0 border border-violet-400/30"
                      title="Tambah Mata Pelajaran Non-Umum, Mulok (Bahasa Daerah), Keagamaan Khusus, Vokasi, atau Peminatan"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah MAPEL</span>
                      <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] uppercase tracking-wider font-extrabold">
                        Non-Umum
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSmartGeneratorOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold cursor-pointer shadow-lg shadow-cyan-950/40 transition border border-cyan-400/30"
                      title="Generator Soal TKA Cerdas (PG Sederhana, PG Kompleks, PG Benar-Salah) sesuai mapel & kelas pilihan"
                    >
                      <Layers className="w-3.5 h-3.5 text-cyan-200" />
                      <span>Generator Soal TKA</span>
                    </button>
                  </div>

                  {/* Right: Actions (Unduh Template, Import Soal, Tambah Soal) */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIsImportExportModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold cursor-pointer shadow transition"
                      title="Unduh template soal Excel (.xlsx) atau JSON (.json) dengan panduan pembuatan soal"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Template Soal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsImportExportModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-semibold cursor-pointer shadow transition"
                      title="Import soal dari file Excel (.xlsx, .csv) atau JSON (.json)"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import Soal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleOpenAddQuestion();
                        setQuestionModalMode('split');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-xs font-bold cursor-pointer shadow-lg shadow-purple-600/25 transition border border-purple-400/30"
                      title="Buka fitur Pembuatan Soal dengan AI (Gemini AI Question Studio) untuk mata pelajaran ini"
                    >
                      <Cpu className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                      <span>Pembuatan Soal dengan AI</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuestionPageSize((size) => (size >= 100 ? 20 : 100));
                        setQuestionPage(1);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                    >
                      <span>{questionPageSize >= 100 ? 'Tampilan 20' : 'Tampilkan semua'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeletedQuestionHistory((open) => !open)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Riwayat Terhapus ({deletedQuestionArchive.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSelectedQuestions(filteredBankQuestions.map((question) => question.id))}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer shadow transition"
                      title="Hapus soal yang sudah dicentang. Jika belum ada centang, semua soal yang sedang tampil akan dipilih untuk dihapus."
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>
                        {selectedQuestionIds.length > 0
                          ? `Hapus Terpilih (${selectedQuestionIds.length})`
                          : 'Hapus Semua Tampil'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleOpenAddQuestion();
                        setQuestionModalMode('form');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer shadow-lg shadow-indigo-600/20 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Soal</span>
                    </button>
                  </div>
                </div>

                {/* Pemilihan Kelas Ujian Sekolah & Pemisahan Soal Kelas 7, 8, 9 */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow">
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-start">
                    <div className="xl:col-span-8">
                      <ClassTargetSelector
                        value={currentExamObj?.target_classes}
                        onChange={handleUpdateCurrentExamTargetClasses}
                        availableClasses={availableClassOptions}
                        label={`Pemilihan Kelas Ujian Sekolah (${currentExamObj?.subject_name || 'Mapel Aktif'})`}
                        helperText="Menentukan kelas mana saja yang berhak mengikuti ujian sekolah untuk mata pelajaran ini."
                        compact
                      />
                    </div>

                    <div className="xl:col-span-4 bg-slate-950/75 border border-slate-800 rounded-xl p-2.5 space-y-2">
                      <label className="text-xs font-semibold text-slate-200 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Filter Rombel Spesifik</span>
                        </span>
                        <span className="text-[10px] font-mono text-indigo-300">
                          {filteredBankQuestions.length}/{currentExamQuestions.length} soal
                        </span>
                      </label>
                      <select
                        value={bankQuestionClassFilter}
                        onChange={(e) => {
                          setBankQuestionClassFilter(e.target.value);
                          setQuestionPage(1);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white font-semibold outline-none cursor-pointer"
                      >
                        <option value="ALL">Semua Kelas ({gradeQuestionCounts.all} soal)</option>
                        {availableClassOptions.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Bar Tab Pemisahan Soal Kelas 7, 8, 9 */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold text-slate-400 mr-1 flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                        Pisah Soal per Tingkat:
                      </span>
                      {(
                        [
                          { id: 'ALL', label: 'Semua Kelas', count: gradeQuestionCounts.all, accent: 'indigo' },
                          { id: 'Kelas 7', label: 'Kelas 7 (VII)', count: gradeQuestionCounts.kelas7, accent: 'emerald' },
                          { id: 'Kelas 8', label: 'Kelas 8 (VIII)', count: gradeQuestionCounts.kelas8, accent: 'sky' },
                          { id: 'Kelas 9', label: 'Kelas 9 (IX)', count: gradeQuestionCounts.kelas9, accent: 'purple' },
                        ] as const
                      ).map((tab) => {
                        const isActive = bankQuestionClassFilter === tab.id;
                        const activeClasses =
                          tab.accent === 'emerald'
                            ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-950/50'
                            : tab.accent === 'sky'
                            ? 'bg-sky-600 text-white border-sky-400 shadow-lg shadow-sky-950/50'
                            : tab.accent === 'purple'
                            ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-950/50'
                            : 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-950/50';
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setBankQuestionClassFilter(tab.id);
                              setQuestionPage(1);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                              isActive
                                ? activeClasses
                                : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800'
                            }`}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                                isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {tab.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {bankQuestionClassFilter !== 'ALL' && gradeQuestionCounts.sharedAll > 0 && (
                      <label className="inline-flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer select-none bg-slate-950/70 border border-slate-800 px-2.5 py-1.5 rounded-xl">
                        <input
                          type="checkbox"
                          checked={includeAllClassQuestionsInTab}
                          onChange={(e) => {
                            setIncludeAllClassQuestionsInTab(e.target.checked);
                            setQuestionPage(1);
                          }}
                          className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-0"
                        />
                        <span>Sertakan soal Umum / Semua Kelas ({gradeQuestionCounts.sharedAll})</span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Status info bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 px-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>
                      Menampilkan{' '}
                      <strong className="text-white font-mono">{totalQuestions} soal</strong> untuk{' '}
                      <span className="text-indigo-400 font-semibold">{currentExamObj?.subject_name}</span>
                      {bankQuestionClassFilter !== 'ALL' && (
                        <span className="text-cyan-300 font-semibold"> ({bankQuestionClassFilter})</span>
                      )}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      Target Ujian: {formatTargetClassesLabel(currentExamObj?.target_classes)}
                    </span>
                    {generalSubjectNames.includes(currentExamObj?.subject_name || '') ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        Standar TKA 2026 Dikdasmen (Mapel Umum)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        Mapel Non-Umum / Muatan Lokal
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={handleSyncSmpGeneralSubjects}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold underline cursor-pointer"
                      title="Pastikan semua 10 mata pelajaran umum SMP dan contoh soal TKA 2026 termuat"
                    >
                      Sinkron 10 Mapel SMP
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddSubjectModalOpen(true)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold underline cursor-pointer"
                    >
                      + Kelola Mapel Non-Umum
                    </button>
                    <span className="text-[11px] text-slate-500 hidden md:inline">
                      Mendukung formula KaTeX, model garis menjodohkan, dan upload gambar stimulus.
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckSquare className="w-4 h-4 text-indigo-400" />
                    <span className="font-bold text-white">Koleksi Soal</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-mono">
                      {selectedQuestionIds.length} dicentang
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const visibleIds = filteredBankQuestions.map((question) => question.id);
                        const allVisibleSelected = visibleIds.every((id) => selectedQuestionIds.includes(id));
                        setSelectedQuestionIds((prev) =>
                          allVisibleSelected
                            ? prev.filter((id) => !visibleIds.includes(id))
                            : Array.from(new Set([...prev, ...visibleIds]))
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      {filteredBankQuestions.every((question) => selectedQuestionIds.includes(question.id)) && filteredBankQuestions.length > 0
                        ? 'Batalkan centang tampilan'
                        : 'Centang semua yang tampil'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedQuestionIds([])}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Bersihkan pilihan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSelectedQuestions()}
                      disabled={selectedQuestionIds.length === 0}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                    >
                      Hapus soal dicentang
                    </button>
                  </div>
                </div>

                {showDeletedQuestionHistory && (
                  <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">Riwayat Penginputan Soal Terhapus</h4>
                        <p className="text-[11px] text-slate-400">Soal yang dihapus tetap tersimpan di sini sampai dikembalikan atau dihapus permanen.</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          type="button"
                          disabled={selectedArchiveIds.length === 0}
                          onClick={() => restoreArchivedQuestions(selectedArchiveIds)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold"
                        >
                          Kembalikan terpilih
                        </button>
                        <button
                          type="button"
                          disabled={selectedArchiveIds.length === 0}
                          onClick={() => purgeArchivedQuestions(selectedArchiveIds)}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold"
                        >
                          Hapus permanen terpilih
                        </button>
                      </div>
                    </div>
                    {deletedQuestionArchive.length === 0 ? (
                      <p className="text-xs text-slate-500">Belum ada soal terhapus.</p>
                    ) : (
                      <div className="max-h-80 overflow-y-auto space-y-2">
                        {deletedQuestionArchive.map((item) => {
                          const examName = exams.find((exam) => exam.id === item.question.exam_id)?.subject_name || item.question.exam_id;
                          return (
                            <div key={item.archive_id} className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                              <input
                                type="checkbox"
                                checked={selectedArchiveIds.includes(item.archive_id)}
                                onChange={() =>
                                  setSelectedArchiveIds((prev) =>
                                    prev.includes(item.archive_id)
                                      ? prev.filter((id) => id !== item.archive_id)
                                      : [...prev, item.archive_id]
                                  )
                                }
                                className="mt-1 rounded border-slate-600 bg-slate-900 text-amber-500"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-200 line-clamp-2">{item.question.question_text.replace(/<[^>]*>/g, ' ')}</p>
                                <p className="mt-1 text-[10px] text-slate-500">
                                  {examName} • dihapus {new Date(item.deleted_at).toLocaleString('id-ID')}
                                </p>
                              </div>
                              <div className="flex gap-1">
                                <button type="button" onClick={() => restoreArchivedQuestions([item.archive_id])} className="rounded-lg bg-emerald-600/20 px-2 py-1 text-[10px] font-bold text-emerald-300">Kembalikan</button>
                                <button type="button" onClick={() => purgeArchivedQuestions([item.archive_id])} className="rounded-lg bg-rose-600/20 px-2 py-1 text-[10px] font-bold text-rose-300">Hapus</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Questions List */}
                <div className="space-y-3">
                  {paginatedQuestions.length > 0 ? (
                    paginatedQuestions.map((q, idx) => {
                      const actualNumber = questionStartIndex + idx + 1;
                      return (
                        <div
                          key={q.id}
                          className={`bg-slate-900 border rounded-2xl p-4 md:p-5 space-y-3 ${
                            selectedQuestionIds.includes(q.id) ? 'border-rose-500/60' : 'border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={selectedQuestionIds.includes(q.id)}
                                  onChange={() => toggleQuestionSelection(q.id)}
                                  className="rounded border-slate-600 bg-slate-900 text-rose-500 focus:ring-0"
                                />
                                <span>Pilih</span>
                              </label>
                              <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 font-bold font-mono text-xs">
                                Nomor {actualNumber}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                {q.question_type === 'PG_KOMPLEKS'
                                  ? 'PG Kompleks'
                                  : q.question_type === 'PG_KATEGORI'
                                  ? 'Kategori (B/S)'
                                  : q.question_type === 'PG_MENJODOHKAN'
                                  ? 'Menjodohkan'
                                  : q.question_type === 'URAIAN_ANALISIS'
                                  ? 'Uraian Analisis'
                                  : 'PG Sederhana'}
                              </span>
                              <span className="text-xs text-slate-400">
                                {q.question_type === 'URAIAN_ANALISIS' ? (
                                  <span className="text-rose-400 font-semibold">Uraian Penalaran</span>
                                ) : (
                                  <>
                                    Kunci:{' '}
                                    <strong className="text-emerald-400 font-mono font-bold">
                                      {q.correct_answer || (q.correct_complex_answers ? q.correct_complex_answers.join(',') : 'Tercatat')}
                                    </strong>
                                  </>
                                )}
                              </span>
                              <span className="text-xs text-slate-400">Bobot: {q.score_weight}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  q.cognitive_level === 'C4_MENGANALISIS' || q.cognitive_level === 'C5_MENGEVALUASI' || q.cognitive_level === 'C6_MENCIPTA' || q.question_type === 'URAIAN_ANALISIS'
                                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                    : q.cognitive_level === 'C3_MENGAPLIKASI' || q.cognitive_level === 'C3_MENERAPKAN'
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                }`}
                              >
                                {formatCognitiveLevelLabel(q.cognitive_level)}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                                <GraduationCap className="w-3 h-3" />
                                {formatTargetClassesLabel(q.target_classes)}
                              </span>
                              <div className="inline-flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-lg p-0.5">
                                {(
                                  [
                                    { label: '7', value: 'Kelas 7' },
                                    { label: '8', value: 'Kelas 8' },
                                    { label: '9', value: 'Kelas 9' },
                                    { label: 'Semua', value: 'ALL' },
                                  ] as const
                                ).map((opt) => {
                                  const normalizedQ = normalizeTargetClasses(q.target_classes);
                                  const isMatch =
                                    opt.value === 'ALL'
                                      ? isAllClassesTarget(q.target_classes)
                                      : normalizedQ.length === 1 && normalizedQ[0] === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => handleQuickChangeQuestionClass(q.id, [opt.value])}
                                      title={`Pindahkan soal ini khusus untuk ${opt.value === 'ALL' ? 'Semua Kelas' : opt.value}`}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                                        isMatch
                                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                      }`}
                                    >
                                      {opt.label === 'Semua' ? 'Semua' : `Kls ${opt.label}`}
                                    </button>
                                  );
                                })}
                              </div>
                              {q.image_url && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                                  <ImageIcon className="w-3 h-3" />
                                  Gambar ({q.image_position || 'TOP'})
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setPreviewCardQuestion(q)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                                title="Pratinjau Kartu Soal"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenEditQuestion(q)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                                title="Edit Soal"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                                title="Hapus Soal"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Question Content */}
                          <div className="text-xs md:text-sm text-slate-200">
                            <QuestionStimulusView
                              questionText={q.question_text}
                              imageUrl={q.image_url}
                              position={q.image_position || 'TOP'}
                              alignment={q.image_alignment || 'left'}
                              size={q.image_size || 'md'}
                            />
                          </div>

                          {/* Options / Elements Preview based on TKA format */}
                          <div className="pt-2 border-t border-slate-800/60 text-xs">
                            {q.question_type === 'PG_KOMPLEKS' ? (
                              <div className="space-y-1.5">
                                <span className="text-[11px] text-purple-300 font-semibold block">Opsi Pilihan Ganda Kompleks:</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {(q.complex_options || []).map((co) => {
                                    const isCorrect = (q.correct_complex_answers || []).includes(co.key);
                                    return (
                                      <div
                                        key={co.key}
                                        className={`p-2 rounded-lg border flex items-start gap-2 ${
                                          isCorrect
                                            ? 'bg-purple-950/30 border-purple-700/60 text-purple-200 font-semibold'
                                            : 'bg-slate-950/60 border-slate-800 text-slate-300'
                                        }`}
                                      >
                                        <span className={`w-5 h-5 rounded flex items-center justify-center font-mono font-bold text-[10px] shrink-0 ${isCorrect ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                                          {co.key}
                                        </span>
                                        <div className="flex-1">
                                          <MathRenderer content={co.text} />
                                        </div>
                                        {isCorrect && <span className="text-[10px] text-emerald-400 font-bold">Kunci</span>}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : q.question_type === 'PG_KATEGORI' ? (
                              <div className="space-y-1.5">
                                <span className="text-[11px] text-sky-300 font-semibold block">
                                  Tabel Pernyataan (Kategori {q.category_positive_label || 'Benar'} / {q.category_negative_label || 'Salah'}):
                                </span>
                                <div className="space-y-1.5">
                                  {(q.category_statements || []).map((st, i) => {
                                    const posLabel = q.category_positive_label || 'Benar';
                                    const negLabel = q.category_negative_label || 'Salah';
                                    const isPos = isCategoryAnswerCorrect(st.correct_value, posLabel, posLabel, negLabel);

                                    return (
                                      <div
                                        key={st.id || i}
                                        className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-slate-200"
                                      >
                                        <div className="flex items-center gap-2 flex-1">
                                          <span className="text-slate-400 font-mono font-bold text-[11px]">{i + 1}.</span>
                                          <MathRenderer content={st.statement} />
                                        </div>
                                        <span
                                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                            isPos
                                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                          }`}
                                        >
                                          Kunci: {st.correct_value}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : q.question_type === 'PG_MENJODOHKAN' ? (
                              <div className="space-y-1.5">
                                <span className="text-[11px] text-amber-300 font-semibold block">Pasangan Menjodohkan (Premis ➔ Target):</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {(q.matching_premises || []).map((p, i) => {
                                    const targetObj = (q.matching_targets || []).find((t) => t.id === p.correct_match_id);
                                    return (
                                      <div
                                        key={p.id || i}
                                        className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2 text-slate-200"
                                      >
                                        <div className="flex-1 truncate">
                                          <span className="text-slate-400 font-mono font-bold mr-1">{i + 1}.</span>
                                          <MathRenderer content={p.premise} />
                                        </div>
                                        <span className="text-amber-400 font-bold text-xs">➔</span>
                                        <div className="font-semibold text-emerald-300 truncate max-w-[45%] text-right">
                                          <MathRenderer content={targetObj?.target || p.correct_match_id} />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : q.question_type === 'URAIAN_ANALISIS' ? (
                              <div className="space-y-1.5">
                                <span className="text-[11px] text-rose-300 font-semibold block">Rubrik Analisis & Contoh Jawaban Logis:</span>
                                <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-900/40 text-slate-300 space-y-1 text-xs">
                                  {(q.essay_rubric?.guidelines || []).slice(0, 2).map((g, gi) => (
                                    <div key={gi} className="flex items-start gap-1.5">
                                      <span className="text-rose-400 font-bold">•</span>
                                      <span>{g}</span>
                                    </div>
                                  ))}
                                  {q.essay_rubric?.sample_answer && (
                                    <div className="pt-1 mt-1 border-t border-rose-900/30 text-[11px] text-slate-400 italic">
                                      <strong>Contoh Solusi:</strong> {q.essay_rubric.sample_answer.slice(0, 120)}...
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-300">
                                {((q.question_type === 'PG_SEDERHANA' ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D']) as OptionKey[]).map((k) => {
                                  const optKey = `option_${k.toLowerCase()}` as keyof Question;
                                  const val = q[optKey] as string;
                                  if (!val) return null;
                                  return (
                                    <div
                                      key={k}
                                      className={`p-2 rounded-lg border flex items-start gap-2 ${
                                        q.correct_answer === k
                                          ? 'bg-emerald-950/30 border-emerald-700/60 text-emerald-200 font-semibold'
                                          : 'bg-slate-950/60 border-slate-800'
                                      }`}
                                    >
                                      <span className="font-bold font-mono">{k}.</span>
                                      <div className="flex-1">
                                        <MathRenderer content={val} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-500 italic">
                      Belum ada soal untuk mata pelajaran ini. Silakan tambah soal atau import dari Excel / AI.
                    </div>
                  )}
                </div>

                {/* Question Pagination Bar */}
                {totalQuestions > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-2 bg-slate-900/60 border border-slate-800/80 rounded-xl text-xs text-slate-400">
                    <div>
                      Menampilkan <span className="font-semibold text-slate-200">{questionStartIndex + 1}</span> -{' '}
                      <span className="font-semibold text-slate-200">
                        {Math.min(questionStartIndex + ITEMS_PER_PAGE, totalQuestions)}
                      </span>{' '}
                      dari <span className="font-semibold text-slate-200">{totalQuestions}</span> soal (10 per lembar)
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setQuestionPage((prev) => Math.max(1, prev - 1))}
                        disabled={safeQuestionPage === 1}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalQuestionPages }, (_, i) => i + 1)
                          .filter((page) => {
                            if (totalQuestionPages <= 7) return true;
                            if (page === 1 || page === totalQuestionPages) return true;
                            if (Math.abs(page - safeQuestionPage) <= 1) return true;
                            return false;
                          })
                          .reduce<(number | string)[]>((acc, page, index, arr) => {
                            if (index > 0 && page - (arr[index - 1] as number) > 1) {
                              acc.push('...');
                            }
                            acc.push(page);
                            return acc;
                          }, [])
                          .map((item, idx) => {
                            if (item === '...') {
                              return (
                                <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-500 font-mono">
                                  ...
                                </span>
                              );
                            }
                            const pageNum = item as number;
                            const isActive = pageNum === safeQuestionPage;
                            return (
                              <button
                                key={pageNum}
                                onClick={() => setQuestionPage(pageNum)}
                                className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                  isActive
                                    ? 'bg-indigo-600 text-white font-bold shadow'
                                    : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}
                      </div>

                      <button
                        onClick={() => setQuestionPage((prev) => Math.min(totalQuestionPages, prev + 1))}
                        disabled={safeQuestionPage === totalQuestionPages}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 5: REKAPITULASI NILAI & ANALISIS BUTIR SOAL */}
          {activeTab === 'RESULTS' && (
            <div className="space-y-4">
              {/* Subtab Navigation */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setResultsTabMode('REKAP')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      resultsTabMode === 'REKAP'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Rekapitulasi Nilai Siswa ({results.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedReviewResultId && results[0]?.id) {
                        setSelectedReviewResultId(results[0].id);
                      }
                      setResultsTabMode('KOREKSI_OTOMATIS');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      resultsTabMode === 'KOREKSI_OTOMATIS'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Koreksi Otomatis &amp; Pembahasan
                  </button>
                  <button
                    type="button"
                    onClick={() => setResultsTabMode('ITEM_ANALYSIS')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      resultsTabMode === 'ITEM_ANALYSIS'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5 text-purple-400" />
                    Analisis Butir Soal &amp; Profil HOTS
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleDeleteResults(selectedResultIds, `${selectedResultIds.length} rekap nilai terpilih`)}
                    disabled={selectedResultIds.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Terpilih ({selectedResultIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteResults(results.map(resultKey), `Semua ${results.length} rekap nilai`)}
                    disabled={results.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600/15 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 disabled:text-slate-500 disabled:border-slate-700 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Semua
                  </button>
                  <button
                    onClick={handleExportResultsExcel}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Excel (.xlsx)
                  </button>
                </div>
              </div>

              {/* Subtab 1: Rekap Nilai Siswa */}
              {resultsTabMode === 'REKAP' && (() => {
            const ITEMS_PER_PAGE = 10;
                const totalResults = results.length;
                const totalResultsPages = Math.max(1, Math.ceil(totalResults / ITEMS_PER_PAGE));
                const safeResultsPage = Math.min(resultsPage, totalResultsPages);
                const resultsStartIndex = (safeResultsPage - 1) * ITEMS_PER_PAGE;
                const paginatedResults = results.slice(
                  resultsStartIndex,
                  resultsStartIndex + ITEMS_PER_PAGE
                );

                return (
                  <div className="space-y-3">
                    <div className="overflow-x-auto border border-slate-800 rounded-2xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                          <tr>
                            <th className="py-3 px-3 w-10 text-center">
                              <input
                                type="checkbox"
                                checked={paginatedResults.length > 0 && paginatedResults.every((result) => selectedResultIds.includes(resultKey(result)))}
                                onChange={(event) => {
                                  const pageIds = paginatedResults.map(resultKey);
                                  setSelectedResultIds((prev) =>
                                    event.target.checked
                                      ? Array.from(new Set([...prev, ...pageIds]))
                                      : prev.filter((id) => !pageIds.includes(id))
                                  );
                                }}
                                className="rounded border-slate-600 bg-slate-900 text-rose-500 focus:ring-0"
                              />
                            </th>
                            <th className="py-3 px-3 w-12 text-center">No.</th>
                            <th className="py-3 px-3">No. Peserta</th>
                            <th className="py-3 px-3">Nama Siswa</th>
                            <th className="py-3 px-3">Mata Pelajaran</th>
                            <th className="py-3 px-3">Benar / Salah</th>
                            <th className="py-3 px-3">Skor Akhir</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 px-3">Pelanggaran</th>
                            <th className="py-3 px-3 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-200">
                          {paginatedResults.length === 0 ? (
                            <tr>
                              <td colSpan={10} className="py-8 text-center text-slate-500">
                                Belum ada hasil ujian yang diselesaikan.
                              </td>
                            </tr>
                          ) : (
                            paginatedResults.map((r, index) => {
                              // Find any essay question in this exam for grading review
                              const essayQ = questions.find(
                                (q) => q.exam_id === r.exam_id && q.question_type === 'URAIAN_ANALISIS'
                              );
                              const essayStudentAnswer =
                                (essayQ && r.detail_answers?.[essayQ.id]) ||
                                'Analisis masalah menggunakan perbandingan kuadrat dan pembuktian logis.';

                              return (
                                <tr key={resultKey(r)} className="hover:bg-slate-800/30">
                                  <td className="py-3 px-3 text-center">
                                    <input
                                      type="checkbox"
                                      checked={selectedResultIds.includes(resultKey(r))}
                                      onChange={() => {
                                        const id = resultKey(r);
                                        setSelectedResultIds((prev) =>
                                          prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                                        );
                                      }}
                                      className="rounded border-slate-600 bg-slate-900 text-rose-500 focus:ring-0"
                                    />
                                  </td>
                                  <td className="py-3 px-3 text-center font-mono font-medium text-slate-400">
                                    {resultsStartIndex + index + 1}
                                  </td>
                                  <td className="py-3 px-3 font-mono font-bold">{r.exam_number}</td>
                                  <td className="py-3 px-3 font-semibold">{r.participant_name}</td>
                                  <td className="py-3 px-3 text-slate-300">{r.subject_name}</td>
                                  <td className="py-3 px-3 font-mono">
                                    <span className="text-emerald-400 font-bold">{r.total_correct}</span> /{' '}
                                    <span className="text-rose-400">{r.total_wrong}</span>
                                  </td>
                                  <td className="py-3 px-3 font-mono font-black text-white text-sm">
                                    {r.final_score}
                                    {r.score_source === 'MANUAL' && (
                                      <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] text-amber-300">Manual</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        r.passing_status === 'LULUS'
                                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                      }`}
                                    >
                                      {r.passing_status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-mono">
                                    {r.violations_count > 0 ? (
                                      <span className="text-rose-400 font-bold">
                                        {r.violations_count} Kali
                                      </span>
                                    ) : (
                                      <span className="text-emerald-400">0 (Bersih)</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedReviewResult(r)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/50 text-indigo-200 font-bold text-[11px] transition cursor-pointer shadow-sm"
                                        title="Buka Halaman Koreksi Otomatis & Pembahasan Soal"
                                      >
                                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                        <span>Koreksi &amp; Pembahasan</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setManualScoreResult(r)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-200 font-semibold text-[10px] transition cursor-pointer"
                                        title="Koreksi dan beri nilai secara manual"
                                      >
                                        <Edit className="w-2.5 h-2.5" />
                                        <span>Koreksi Manual</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteResults([resultKey(r)], `Rekap ${r.participant_name}`)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 border border-rose-500/40 text-rose-300 font-semibold text-[10px] transition cursor-pointer"
                                        title="Hapus rekap nilai ini"
                                      >
                                        <Trash2 className="w-2.5 h-2.5" />
                                        <span>Hapus</span>
                                      </button>
                                      {essayQ && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleGradeEssayWithAI(
                                              r.participant_name,
                                              essayQ.question_text || 'Pemecahan masalah matematika/sains bernalar logis',
                                              typeof essayStudentAnswer === 'string' ? essayStudentAnswer : 'Jawaban tertera di lembar ujian',
                                              essayQ.essay_rubric?.guidelines || ['Konsep bernalar', 'Langkah sistematis'],
                                              essayQ.essay_rubric?.sample_answer || 'Langkah penyelesaian bertahap',
                                              essayQ.score_weight || 10
                                            )
                                          }
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold text-[10px] transition cursor-pointer"
                                          title="Evaluasi rubrik esai"
                                        >
                                          <FileText className="w-2.5 h-2.5 text-indigo-400" />
                                          <span>Rubrik</span>
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Results Pagination Bar */}
                    {totalResults > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-2 bg-slate-900/60 border border-slate-800/80 rounded-xl text-xs text-slate-400">
                        <div>
                          Menampilkan <span className="font-semibold text-slate-200">{resultsStartIndex + 1}</span> -{' '}
                          <span className="font-semibold text-slate-200">
                            {Math.min(resultsStartIndex + ITEMS_PER_PAGE, totalResults)}
                          </span>{' '}
                          dari <span className="font-semibold text-slate-200">{totalResults}</span> hasil (10 per lembar)
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setResultsPage((prev) => Math.max(1, prev - 1))}
                            disabled={safeResultsPage === 1}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>Prev</span>
                          </button>

                          <div className="flex items-center gap-1">
                            {Array.from({ length: totalResultsPages }, (_, i) => i + 1)
                              .filter((page) => {
                                if (totalResultsPages <= 7) return true;
                                if (page === 1 || page === totalResultsPages) return true;
                                if (Math.abs(page - safeResultsPage) <= 1) return true;
                                return false;
                              })
                              .reduce<(number | string)[]>((acc, page, index, arr) => {
                                if (index > 0 && page - (arr[index - 1] as number) > 1) {
                                  acc.push('...');
                                }
                                acc.push(page);
                                return acc;
                              }, [])
                              .map((item, idx) => {
                                if (item === '...') {
                                  return (
                                    <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-500 font-mono">
                                      ...
                                    </span>
                                  );
                                }
                                const pageNum = item as number;
                                const isActive = pageNum === safeResultsPage;
                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() => setResultsPage(pageNum)}
                                    className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                      isActive
                                        ? 'bg-indigo-600 text-white font-bold shadow'
                                        : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
                                    }`}
                                  >
                                    {pageNum}
                                  </button>
                                );
                              })}
                          </div>

                          <button
                            onClick={() => setResultsPage((prev) => Math.min(totalResultsPages, prev + 1))}
                            disabled={safeResultsPage === totalResultsPages}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                          >
                            <span>Next</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Subtab 2: Halaman Koreksi Otomatis & Pembahasan Soal */}
              {resultsTabMode === 'KOREKSI_OTOMATIS' && (
                <div className="space-y-4">
                  {results.length === 0 ? (
                    <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
                      <p className="font-semibold text-sm">Belum ada data hasil ujian yang dapat ditinjau.</p>
                    </div>
                  ) : (
                    (() => {
                      const currentRes =
                        results.find((r) => r.id === selectedReviewResultId) || results[0];
                      const currentExamQuestions = questions.filter(
                        (q) => q.exam_id === currentRes.exam_id
                      );
                      const qList =
                        currentExamQuestions.length > 0 ? currentExamQuestions : questions;

                      return (
                        <div className="space-y-4">
                          {/* Top Selector & Action Toolbar */}
                          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-slate-300">
                                Pilih Peserta Ujian:
                              </span>
                              <select
                                value={currentRes.id}
                                onChange={(e) => setSelectedReviewResultId(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-bold outline-none cursor-pointer"
                              >
                                {results.map((res) => (
                                  <option key={res.id} value={res.id}>
                                    {res.participant_name} ({res.exam_number} - {res.class_name}) — Nilai: {res.final_score}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedReviewResult(currentRes)}
                              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                              Buka Tampilan Layar Penuh
                            </button>
                          </div>

                          {/* Embedded Question Review View */}
                          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-6">
                            {/* Top Banner with POJOK KANAN ATAS NILAI */}
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                                    Lembar Koreksi Otomatis
                                  </span>
                                  <span className="text-xs text-slate-400 font-mono">
                                    {currentRes.exam_number}
                                  </span>
                                </div>
                                <h3 className="text-xl font-black text-white">
                                  {currentRes.participant_name}{' '}
                                  <span className="text-xs font-normal text-slate-400">
                                    ({currentRes.class_name})
                                  </span>
                                </h3>
                                <p className="text-xs text-slate-300 mt-1">
                                  {currentRes.subject_name} • {currentRes.exam_title}
                                </p>
                              </div>

                              {/* NILAI DI POJOK KANAN ATAS */}
                              <div
                                data-testid="tab-top-right-score"
                                className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-2 border-indigo-500/70 rounded-2xl p-4 shadow-xl flex items-center gap-4 text-right"
                              >
                                <div>
                                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-300">
                                    Nilai Akhir
                                  </div>
                                  <div className="flex items-baseline justify-end gap-1.5 leading-none mt-0.5">
                                    <span className="text-4xl sm:text-5xl font-black font-mono text-emerald-400">
                                      {currentRes.final_score}
                                    </span>
                                    <span className="text-xs font-bold text-slate-400">/ 100</span>
                                  </div>
                                  <div className="mt-1 flex items-center justify-end">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                        currentRes.passing_status === 'LULUS'
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                                      }`}
                                    >
                                      {currentRes.passing_status === 'LULUS'
                                        ? 'LULUS (MEMENUHI KKM)'
                                        : 'BELUM LULUS'}
                                    </span>
                                  </div>
                                </div>

                                <div className="border-l border-slate-700/80 pl-3.5 text-xs space-y-1 text-left hidden sm:block">
                                  <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>{currentRes.total_correct} Benar</span>
                                  </div>
                                  <div className="text-rose-400 font-bold flex items-center gap-1.5">
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>{currentRes.total_wrong} Salah</span>
                                  </div>
                                  <div className="text-slate-400 font-semibold flex items-center gap-1.5">
                                    <MinusCircle className="w-3.5 h-3.5" />
                                    <span>{currentRes.total_empty || 0} Kosong</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Question Discussion List */}
                            <div className="space-y-5">
                              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                <FileText className="w-4 h-4 text-indigo-400" />
                                Pembahasan {qList.length} Butir Soal yang Diujikan:
                              </h4>

                              {qList.map((q, idx) => {
                                const ans = currentRes.detail_answers?.[q.id];
                                const type = q.question_type || 'PG_SEDERHANA';
                                let isCorrect = false;

                                if (type === 'PG_SEDERHANA') {
                                  isCorrect = ans === q.correct_answer;
                                } else if (type === 'PG_KOMPLEKS') {
                                  const sList = (Array.isArray(ans) ? ans : []).slice().sort().join(',');
                                  const kList = (q.correct_complex_answers || []).slice().sort().join(',');
                                  isCorrect = !!ans && sList === kList;
                                } else if (type === 'PG_KATEGORI') {
                                  isCorrect =
                                    !!ans &&
                                    (q.category_statements || []).every(
                                      (st) => ans[st.id] === st.correct_value
                                    );
                                } else if (type === 'PG_MENJODOHKAN') {
                                  isCorrect =
                                    !!ans &&
                                    (q.matching_premises || []).every(
                                      (p) => ans[p.id] === p.correct_match_id
                                    );
                                } else if (type === 'URAIAN_ANALISIS') {
                                  isCorrect = !!ans && typeof ans === 'string' && ans.trim().length >= 25;
                                }

                                return (
                                  <div
                                    key={q.id}
                                    className={`p-5 rounded-2xl border space-y-4 ${
                                      isCorrect
                                        ? 'bg-slate-950/60 border-emerald-900/50'
                                        : ans
                                        ? 'bg-slate-950/60 border-rose-900/50'
                                        : 'bg-slate-950/60 border-slate-800'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-300 font-mono font-bold text-xs flex items-center justify-center">
                                          {idx + 1}
                                        </span>
                                        <span className="font-bold text-white text-xs">
                                          Soal #{idx + 1}
                                        </span>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                                          {type}
                                        </span>
                                        {q.cognitive_level && (
                                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">
                                            {formatCognitiveLevelLabel(q.cognitive_level)}
                                          </span>
                                        )}
                                      </div>
                                      <div>
                                        {isCorrect ? (
                                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                            ✓ Benar (+{q.score_weight || 10} Poin)
                                          </span>
                                        ) : ans ? (
                                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                            ✗ Salah (0 Poin)
                                          </span>
                                        ) : (
                                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400">
                                            ⊘ Kosong
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Question Text */}
                                    <div className="text-xs text-slate-100 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                                      <MathRenderer content={q.question_text} />
                                    </div>

                                    {/* Comparison: Jawaban Peserta vs Jawaban yang Benar */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                      {/* Jawaban Peserta */}
                                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                                        <span className="font-bold text-slate-400 uppercase text-[10px] block">
                                          Jawaban Peserta:
                                        </span>
                                        <div className="text-slate-200">
                                          {ans ? (
                                            typeof ans === 'object' ? (
                                              <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap">
                                                {JSON.stringify(ans, null, 2)}
                                              </pre>
                                            ) : (
                                              <span className="font-semibold">{String(ans)}</span>
                                            )
                                          ) : (
                                            <span className="italic text-slate-500">Tidak dijawab</span>
                                          )}
                                        </div>
                                      </div>

                                      {/* JAWABAN YANG BENAR */}
                                      <div className="p-3 rounded-xl bg-emerald-950/25 border-2 border-emerald-500/50 space-y-1.5">
                                        <span className="font-extrabold text-emerald-400 uppercase text-[10px] flex items-center gap-1.5">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          Jawaban yang Benar (Kunci Resmi):
                                        </span>
                                        <div className="text-emerald-200 font-bold text-xs">
                                          {type === 'PG_SEDERHANA' && (
                                            <span>
                                              Opsi {q.correct_answer}:{' '}
                                              {q.correct_answer === 'A'
                                                ? q.option_a
                                                : q.correct_answer === 'B'
                                                ? q.option_b
                                                : q.correct_answer === 'C'
                                                ? q.option_c
                                                : q.correct_answer === 'D'
                                                ? q.option_d
                                                : q.option_e}
                                            </span>
                                          )}
                                          {type === 'PG_KOMPLEKS' && (
                                            <span>Opsi [{q.correct_complex_answers?.join(', ')}]</span>
                                          )}
                                          {type === 'PG_KATEGORI' && (
                                            <div className="space-y-0.5 text-[11px]">
                                              {q.category_statements?.map((st) => (
                                                <div key={st.id} className="flex justify-between">
                                                  <span className="line-clamp-1">{st.statement}</span>
                                                  <span className="font-mono font-black ml-2 text-emerald-300">
                                                    {st.correct_value}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                          {type === 'PG_MENJODOHKAN' && (
                                            <div className="space-y-0.5 text-[11px]">
                                              {q.matching_premises?.map((p) => {
                                                const trg = q.matching_targets?.find(
                                                  (t) => t.id === p.correct_match_id
                                                );
                                                return (
                                                  <div key={p.id} className="flex justify-between">
                                                    <span>{p.premise}</span>
                                                    <span className="font-mono font-bold text-emerald-300 ml-2">
                                                      ➔ {trg?.target}
                                                    </span>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          )}
                                          {type === 'URAIAN_ANALISIS' && (
                                            <p className="text-[11px] font-normal text-emerald-100 whitespace-pre-wrap">
                                              {q.essay_rubric?.sample_answer ||
                                                'Mengikuti rubrik Dikdasmen'}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Pembahasan Soal */}
                                    <div className="p-3 rounded-xl bg-slate-900 border border-indigo-900/40 text-xs space-y-1">
                                      <span className="font-bold text-indigo-300 flex items-center gap-1.5 uppercase text-[10px]">
                                        <FileText className="w-3 h-3 text-indigo-400" />
                                        Pembahasan &amp; Langkah Penyelesaian:
                                      </span>
                                      <div className="text-slate-300 leading-relaxed font-sans">
                                        <MathRenderer
                                          content={
                                            q.explanation ||
                                            'Pembahasan mengacu pada kunci jawaban dan penalaran logis kurikulum Dikdasmen.'
                                          }
                                        />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {/* Subtab 3: Analisis Butir Soal & Profil HOTS (Psikometri TKA) */}
              {resultsTabMode === 'ITEM_ANALYSIS' && (
                <div className="space-y-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-300">Pilih Ujian untuk Analisis:</span>
                      <select
                        value={selectedAnalysisExamId}
                        onChange={(e) => setSelectedAnalysisExamId(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-bold outline-none cursor-pointer"
                      >
                        {exams.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.subject_name} ({ex.title})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="text-xs text-slate-400">
                      Standar Psikometri: Tingkat Kesukaran (<span className="text-amber-400 font-mono">$P$</span>) &amp; Daya Pembeda (<span className="text-emerald-400 font-mono">$D$</span>)
                    </div>
                  </div>

                  {(() => {
                    const itemStats = calculateItemAnalysis(selectedAnalysisExamId, questions, results);
                    return (
                      <div className="overflow-x-auto border border-slate-800 rounded-2xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                            <tr>
                              <th className="py-3 px-3 w-16 text-center">No</th>
                              <th className="py-3 px-3">Bentuk Soal</th>
                              <th className="py-3 px-3">Level Kognitif</th>
                              <th className="py-3 px-3">Dijawab</th>
                              <th className="py-3 px-3">Kesukaran (P-Value)</th>
                              <th className="py-3 px-3">Daya Pembeda (D-Index)</th>
                              <th className="py-3 px-3 text-right">Rekomendasi Butir</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-200">
                            {itemStats.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-500">
                                  Belum ada butir soal pada ujian ini.
                                </td>
                              </tr>
                            ) : (
                              itemStats.map((item, idx) => (
                                <tr key={item.question_id} className="hover:bg-slate-800/30">
                                  <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                                    {idx + 1}
                                  </td>
                                  <td className="py-3 px-3 font-semibold">
                                    {item.question_type === 'PG_KOMPLEKS'
                                      ? 'PG Kompleks'
                                      : item.question_type === 'PG_KATEGORI'
                                      ? 'PG Kategori'
                                      : item.question_type === 'PG_MENJODOHKAN'
                                      ? 'Menjodohkan'
                                      : item.question_type === 'URAIAN_ANALISIS'
                                      ? 'Uraian Analisis'
                                      : 'PG Sederhana'}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        item.cognitive_level === 'C4_MENGANALISIS' || item.cognitive_level === 'C5_MENGEVALUASI' || item.cognitive_level === 'C6_MENCIPTA'
                                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                          : item.cognitive_level === 'C3_MENGAPLIKASI'
                                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                          : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                      }`}
                                    >
                                      {formatCognitiveLevelLabel(item.cognitive_level)}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-mono">
                                    {item.correct_count} / {item.total_answered} Siswa
                                  </td>
                                  <td className="py-3 px-3 font-mono">
                                    <span className="font-bold text-white">{item.difficulty_index}</span>
                                    <span
                                      className={`ml-2 text-[10px] px-2 py-0.5 rounded font-bold ${
                                        item.difficulty_category === 'Sukar'
                                          ? 'bg-rose-950 text-rose-400'
                                          : item.difficulty_category === 'Mudah'
                                          ? 'bg-blue-950 text-blue-400'
                                          : 'bg-emerald-950 text-emerald-400'
                                      }`}
                                    >
                                      {item.difficulty_category}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-mono">
                                    <span className="font-bold text-white">{item.discrimination_index}</span>
                                    <span
                                      className={`ml-2 text-[10px] px-2 py-0.5 rounded font-bold ${
                                        item.discrimination_category === 'Sangat Baik'
                                          ? 'bg-emerald-950 text-emerald-400'
                                          : item.discrimination_category === 'Baik'
                                          ? 'bg-sky-950 text-sky-400'
                                          : item.discrimination_category === 'Cukup'
                                          ? 'bg-amber-950 text-amber-400'
                                          : 'bg-rose-950 text-rose-400'
                                      }`}
                                    >
                                      {item.discrimination_category}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 text-right">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        item.discrimination_category === 'Jelek / Revisi'
                                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      }`}
                                    >
                                      {item.discrimination_category === 'Jelek / Revisi'
                                        ? 'Perlu Revisi Pengecoh'
                                        : 'Valid & Berkualitas'}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: RESET PESERTA, SESI & PEMULIHAN SISTEM (PROCTOR CORE TOOL) */}
          {activeTab === 'RESET' && (
            <div className="space-y-4">
              {/* Alert Pemandu */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-amber-300 text-sm mb-1">
                    Pusat Reset Peserta, Buka Kunci Ujian &amp; Pemulihan Sistem
                  </h4>
                  <p className="leading-relaxed">
                    Gunakan panel ini saat peserta mengalami gangguan teknis (komputer macet, ganti browser) atau terindikasi kecurangan secara tidak sengaja sehingga terkunci.
                    Mengklik <strong>'Buka Kunci &amp; Reset Sesi'</strong> akan mengembalikan status peserta ke <code>BELUM_UJIAN</code>, membersihkan sesi aktif di browser siswa, serta menghapus riwayat nilai ujian sebelumnya sehingga siswa dapat login kembali tanpa halangan!
                  </p>
                </div>
              </div>

              {/* Bilah Aksi Cepat Proktor */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setActiveTab('MONITORING')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow cursor-pointer shadow-cyan-600/20"
                    title="Buka Ruang Monitoring CCTV untuk memantau feed video siswa secara langsung"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Ruang Monitoring CCTV Siswa</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse ml-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleUnlockAllCheaters}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow cursor-pointer"
                    title="Buka semua akun peserta yang berstatus TERKUNCI_CURANG kembali ke BELUM_UJIAN"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Buka Semua Kunci Curang ({participants.filter((p) => p.status === 'TERKUNCI_CURANG').length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetAllExamSessions}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow cursor-pointer"
                    title="Bersihkan seluruh riwayat nilai dan sesi ujian aktif untuk gelombang/shift baru"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Bersihkan Seluruh Sesi &amp; Nilai</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleBackupDatabase}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Cadangkan (.json)</span>
                  </button>

                  <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition shadow cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-purple-400" />
                    <span>Pulihkan (.json)</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleRestoreDatabase}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'PERINGATAN KERAS: Reset Pabrik',
                        message: 'Kembalikan seluruh database ke setelan awal pabrik TKA 2026? Semua perubahan data kustom akan digantikan dengan data seed standar.',
                        confirmText: 'Ya, Reset Pabrik',
                        confirmStyle: 'danger',
                        onConfirm: () => {
                          resetAllDataToDefaults();
                          window.location.reload();
                        },
                      });
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-900/60 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Pabrik (Default Seed)</span>
                  </button>
                </div>
              </div>

              {/* Pencarian & Filter Status Peserta */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Cari nomor atau nama peserta untuk di-reset..."
                    value={resetSearchTerm}
                    onChange={(e) => setResetSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 sm:pb-0">
                  {(['ALL', 'TERKUNCI_CURANG', 'SELESAI', 'BELUM_UJIAN'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setResetFilter(mode)}
                      className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer whitespace-nowrap ${
                        resetFilter === mode
                          ? 'bg-indigo-600 text-white shadow'
                          : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {mode === 'ALL'
                        ? `Semua (${participants.length})`
                        : mode === 'TERKUNCI_CURANG'
                        ? `Terkunci Curang (${participants.filter((p) => p.status === 'TERKUNCI_CURANG').length})`
                        : mode === 'SELESAI'
                        ? `Selesai (${participants.filter((p) => p.status === 'SELESAI').length})`
                        : `Belum Ujian (${participants.filter((p) => p.status === 'BELUM_UJIAN').length})`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daftar Peserta yang Dapat Di-reset */}
              <div className="space-y-2.5">
                {participants
                  .filter((p) => {
                    const matchesSearch =
                      p.full_name.toLowerCase().includes(resetSearchTerm.toLowerCase()) ||
                      p.exam_number.toLowerCase().includes(resetSearchTerm.toLowerCase());
                    const matchesFilter = resetFilter === 'ALL' || p.status === resetFilter;
                    return matchesSearch && matchesFilter;
                  })
                  .map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 font-mono ${
                            p.status === 'TERKUNCI_CURANG'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                              : p.status === 'SELESAI'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {p.status === 'TERKUNCI_CURANG' ? '!' : p.status === 'SELESAI' ? '✓' : '•'}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-white text-sm">
                              {p.exam_number}
                            </span>
                            <span className="text-slate-200 font-semibold">{p.full_name}</span>
                            <span className="text-xs text-slate-400">({p.class_name})</span>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                            <span>Status:</span>
                            <span
                              className={`font-bold px-2 py-0.2 rounded-full text-[10px] ${
                                p.status === 'TERKUNCI_CURANG'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  : p.status === 'SELESAI'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {p.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          type="button"
                          onClick={() => handleResetParticipant(p, true)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow ${
                            p.status === 'TERKUNCI_CURANG'
                              ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                              : p.status === 'SELESAI'
                              ? 'bg-amber-600 hover:bg-amber-500 text-white'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                          title={
                            p.status === 'TERKUNCI_CURANG'
                              ? 'Buka kunci kecurangan dan bersihkan sesi'
                              : p.status === 'SELESAI'
                              ? 'Hapus riwayat nilai dan buka ujian ulang'
                              : 'Bersihkan sesi macet'
                          }
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {p.status === 'TERKUNCI_CURANG'
                            ? 'Buka Kunci Curang & Reset'
                            : p.status === 'SELESAI'
                            ? 'Bersihkan Nilai & Buka Ujian Ulang'
                            : 'Bersihkan Sesi'}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 7: PRD & CETAK BIRU ARSITEKTUR */}
          {activeTab === 'PRD' && <PRDArchitectureViewer />}

          {/* TAB 8: BUKU PANDUAN INTERAKTIF (PPT BERGERAK MODERN) */}
          {activeTab === 'GUIDE' && (
            <InteractiveGuidePresentation
              onBackToOverview={() => setActiveTab('OVERVIEW')}
              schoolName={tempSettings.school_name}
              activeExamToken={tempSettings.active_exam_token}
            />
          )}

          {/* TAB: RUANG MONITORING CCTV SISWA REAL-TIME */}
          {activeTab === 'MONITORING' && (
            <ProctorMonitoringRoom
              participants={participants}
              loggedInUserAccount={loggedInUserAccount}
              onBackToOverview={() => setActiveTab(isPengawas ? 'MONITORING' : 'OVERVIEW')}
            />
          )}

          {/* TAB: PENGATURAN & AKUN LOGIN GURU/PENGAWAS */}
          {activeTab === 'ACCOUNTS' && (
            <UserAccountsManager
              settings={tempSettings}
              onUpdateSettings={(newSet) => {
                setTempSettings(newSet);
                onUpdateSettings(newSet);
              }}
            />
          )}


        </main>
      </div>

      {/* Modal: Tambah Peserta */}
      {isAddParticipantOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">Tambah Peserta Satuan</h3>
            <form onSubmit={handleAddParticipant} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nomor Peserta</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 2026-007"
                  value={newPartNumber}
                  onChange={(e) => setNewPartNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Muhammad Farhan"
                  value={newPartName}
                  onChange={(e) => setNewPartName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Kelas</label>
                <input
                  type="text"
                  value={newPartClass}
                  onChange={(e) => setNewPartClass(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">NISN</label>
                <input
                  type="text"
                  placeholder="0081234567"
                  value={newPartNisn}
                  onChange={(e) => setNewPartNisn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                />
              </div>
              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddParticipantOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-semibold"
                >
                  Simpan Peserta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Tambah Ujian */}
      {isAddExamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">Tambah Jadwal Ujian Baru</h3>
            <form onSubmit={handleAddExam} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mata Pelajaran</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Matematika"
                  value={examFormSubject}
                  onChange={(e) => setExamFormSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Judul Ujian</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Asesmen Matematika Peminatan"
                  value={examFormTitle}
                  onChange={(e) => setExamFormTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    value={examFormDuration}
                    onChange={(e) => setExamFormDuration(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">KKM Kelulusan</label>
                  <input
                    type="number"
                    value={examFormKkm}
                    onChange={(e) => setExamFormKkm(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              </div>
              <ClassTargetSelector
                value={examFormTargetClasses}
                onChange={setExamFormTargetClasses}
                availableClasses={availableClassOptions}
                label="Kelas Target Ujian Sekolah"
                compact
              />
              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddExamOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-semibold"
                >
                  Buat Ujian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Input / Edit Soal */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-7xl max-h-[calc(100vh-2rem)] md:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* STICKY HEADER: Presisi & Tidak Melebihi Layar */}
            <div className="px-5 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95 backdrop-blur-md flex-wrap gap-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  {editingQuestionId ? 'Edit Soal Bank' : 'Tambah Soal Baru ke Bank Soal'}
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {currentExamObj?.subject_name || 'Mata Pelajaran'}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Kolom Pembuatan Soal AI (fokus mapel &amp; stimulus visual) berdampingan dengan Editor Manual (Opsi A s.d. D).
                </p>
              </div>

              {/* View Mode Switcher & Close Button */}
              <div className="flex items-center gap-2">
                <div className="bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex items-center gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setQuestionModalMode('split')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer text-[11px] ${
                      questionModalMode === 'split'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Tampilkan Kolom Form Manual dan Kolom AI berdampingan"
                  >
                    <Layers className="w-3 h-3" />
                    <span className="hidden sm:inline">2-Kolom (Form &amp; AI)</span>
                    <span className="sm:hidden">Split</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuestionModalMode('form')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer text-[11px] ${
                      questionModalMode === 'form'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Fokus tampilan hanya pada form manual"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Form Saja</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuestionModalMode('ai')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer text-[11px] ${
                      questionModalMode === 'ai'
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Fokus penuh pada Kolom Pembuatan Soal dengan AI"
                  >
                    <Cpu className="w-3 h-3 text-amber-300" />
                    <span>Kolom AI</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                  title="Tutup Modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* SCROLLABLE MODAL BODY WITH 2-COLUMN LAYOUT */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* KOLOM KIRI: FORM EDITOR MANUAL */}
                <div
                  className={
                    questionModalMode === 'split'
                      ? 'lg:col-span-7'
                      : questionModalMode === 'form'
                      ? 'lg:col-span-12'
                      : 'hidden'
                  }
                >
                  <form
                    id="question-form"
                    onSubmit={handleSaveQuestion}
                    className="space-y-5 text-xs"
                  >
              {/* Row 1: Bentuk Soal, Level Kognitif & Bobot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">
                    Bentuk Soal Standar TKA SMP
                  </label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as QuestionType)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-100 font-bold outline-none cursor-pointer"
                  >
                    <option value="PG_SEDERHANA">1. Pilihan Ganda Sederhana (1 Kunci)</option>
                    <option value="PG_KOMPLEKS">2. Pilihan Ganda Kompleks (&gt;1 Kunci)</option>
                    <option value="PG_KATEGORI">3. PG Kategori (Tabel Benar/Salah)</option>
                    <option value="PG_MENJODOHKAN">4. Menjodohkan (Model Tarik Garis)</option>
                    <option value="URAIAN_ANALISIS">5. Uraian Analisis (Pemecahan Masalah)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Level Kognitif</label>
                  <select
                    value={qCognitiveLevel}
                    onChange={(e) => setQCognitiveLevel(e.target.value as CognitiveLevel)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-slate-100 font-medium outline-none cursor-pointer"
                  >
                    <option value="C1_MENGINGAT">C1. Mengingat</option>
                    <option value="C2_MEMAHAMI">C2. Memahami</option>
                    <option value="C3_MENGAPLIKASI">C3. Menerapkan</option>
                    <option value="C4_MENGANALISIS">C4. Menganalisis</option>
                    <option value="C5_MENGEVALUASI">C5. Mengevaluasi</option>
                    <option value="C6_MENCIPTA">C6. Mencipta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bobot Nilai</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={qWeight}
                    onChange={(e) => setQWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono font-bold outline-none"
                  />
                </div>
              </div>

              {/* Pemilihan Kelas yang Diberikan Ujian Sekolah */}
              <ClassTargetSelector
                value={qTargetClasses}
                onChange={setQTargetClasses}
                availableClasses={availableClassOptions}
                label="Pemilihan Kelas yang Diberikan Ujian Sekolah"
                helperText="Pilih Semua Kelas atau pilih satu/lebih jenjang kelas atau rombel spesifik untuk butir soal ini."
                compact
              />

              {/* Row 2: Teks Soal & Simbol KaTeX Helper */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-300 font-semibold">
                    Teks Narasi / Masalah Soal (KaTeX Supported)
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Contoh: <code>$\frac&#123;a&#125;&#123;b&#125;$</code> atau <code>$\sqrt&#123;x&#125;$</code>
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Ketik narasi soal di sini. Gunakan $ untuk rumus matematika..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 font-sans outline-none focus:border-indigo-500 text-xs leading-relaxed"
                />

                {/* Quick math symbol insert buttons */}
                <div className="flex items-center gap-1.5 flex-wrap bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 text-[11px]">
                  <span className="text-slate-400 font-semibold px-1">Sisipkan Formula:</span>
                  {['$x^2$', '$\\sqrt{x}$', '$\\frac{a}{b}$', '$\\pi$', '$\\pm$', '$\\le$', '$\\ge$', '$\\alpha$', '$\\Delta$'].map(
                    (sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setQText((prev) => prev + ' ' + sym + ' ')}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 font-mono transition cursor-pointer text-[10px]"
                      >
                        {sym.replace(/\$/g, '')}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* ============================================================== */}
              {/* BAGIAN GAMBAR STIMULUS SOAL: UPLOAD & PENGATURAN POSISI */}
              {/* ============================================================== */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-white text-xs sm:text-sm">
                      Gambar Stimulus Soal &amp; Pengaturan Posisi (Opsional)
                    </span>
                  </div>
                  {qImageUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="text-xs text-rose-400 hover:text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-800/40 flex items-center gap-1 cursor-pointer transition"
                    >
                      <X className="w-3 h-3" />
                      Hapus Gambar
                    </button>
                  )}
                </div>

                {/* Upload & URL Input Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* File Upload Zone */}
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Unggah File Gambar (Dari Perangkat)
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-3.5 text-center cursor-pointer bg-slate-900/60 hover:bg-slate-800/40 transition group"
                    >
                      <Upload className="w-5 h-5 mx-auto mb-1 text-slate-400 group-hover:text-indigo-400 transition" />
                      <div className="text-xs text-slate-200 font-medium">
                        {imageUploadFileName ? (
                          <span className="text-emerald-400 truncate block max-w-xs mx-auto">
                            ✓ {imageUploadFileName}
                          </span>
                        ) : (
                          'Klik untuk pilih file gambar (JPG, PNG, WebP, SVG)'
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Tersimpan langsung ke database lokal
                      </div>
                    </div>
                  </div>

                  {/* Direct URL Input */}
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Atau Masukkan URL Gambar Langsung
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/gambar-soal.png"
                      value={qImageUrl.startsWith('data:') ? '' : qImageUrl}
                      onChange={(e) => {
                        setQImageUrl(e.target.value);
                        setImageUploadFileName('');
                      }}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-slate-100 outline-none text-xs"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Mendukung URL web gambar publik atau file data Base64
                    </p>
                  </div>
                </div>

                {/* PENGATURAN POSISI GAMBAR (Bisa Dipindahkan) */}
                {qImageUrl && (
                  <div className="pt-3 border-t border-slate-800/60 space-y-3">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Move className="w-3.5 h-3.5" />
                      Posisi &amp; Tata Letak Gambar Stimulus Terhadap Teks Soal:
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* 1. Posisi Relatif */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Posisi Gambar:
                        </label>
                        <div className="grid grid-cols-2 gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
                          {(
                            [
                              { key: 'TOP', label: '⬆ Atas' },
                              { key: 'BOTTOM', label: '⬇ Bawah' },
                              { key: 'LEFT', label: '⬅ Kiri' },
                              { key: 'RIGHT', label: '➡ Kanan' },
                            ] as Array<{ key: ImagePosition; label: string }>
                          ).map((pos) => (
                            <button
                              key={pos.key}
                              type="button"
                              onClick={() => setQImagePosition(pos.key)}
                              className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                                qImagePosition === pos.key
                                  ? 'bg-amber-600 text-white shadow'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 2. Penjajaran (Alignment) */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Penjajaran:
                        </label>
                        <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
                          {(
                            [
                              { key: 'left', label: 'Kiri' },
                              { key: 'center', label: 'Tengah' },
                              { key: 'right', label: 'Kanan' },
                            ] as Array<{ key: ImageAlignment; label: string }>
                          ).map((alg) => (
                            <button
                              key={alg.key}
                              type="button"
                              onClick={() => setQImageAlignment(alg.key)}
                              className={`py-1.5 px-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                                qImageAlignment === alg.key
                                  ? 'bg-indigo-600 text-white shadow'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {alg.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 3. Ukuran Gambar */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Ukuran Tampilan:
                        </label>
                        <div className="grid grid-cols-4 gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                          {(
                            [
                              { key: 'sm', label: 'S (200px)' },
                              { key: 'md', label: 'M (340px)' },
                              { key: 'lg', label: 'L (500px)' },
                              { key: 'full', label: 'Penuh' },
                            ] as Array<{ key: ImageSize; label: string }>
                          ).map((sz) => (
                            <button
                              key={sz.key}
                              type="button"
                              onClick={() => setQImageSize(sz.key)}
                              className={`py-1.5 px-0.5 rounded-lg font-bold text-[10px] transition cursor-pointer text-center truncate ${
                                qImageSize === sz.key
                                  ? 'bg-indigo-600 text-white shadow'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                              title={sz.label}
                            >
                              {sz.label.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* LIVE PREVIEW OF POSITIONED STIMULUS */}
                    <div className="p-3.5 bg-slate-900/90 rounded-2xl border border-slate-800 mt-2">
                      <div className="text-[11px] text-indigo-400 font-bold mb-1 flex items-center justify-between">
                        <span>Pratinjau Tata Letak Gambar &amp; Teks:</span>
                        <span className="text-[10px] text-slate-400">
                          Posisi: <strong>{qImagePosition}</strong> • Penjajaran: <strong>{qImageAlignment}</strong>
                        </span>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                        <QuestionStimulusView
                          questionText={qText || '(Teks soal akan muncul di sini...)'}
                          imageUrl={qImageUrl}
                          position={qImagePosition}
                          alignment={qImageAlignment}
                          size={qImageSize}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ============================================================== */}
              {/* SUB-EDITOR SPESIFIK BERDASARKAN BENTUK SOAL */}
              {/* ============================================================== */}

              {/* 1. FORMAT: PG SEDERHANA */}
              {qType === 'PG_SEDERHANA' && (
                <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-semibold block">
                      Opsi Pilihan Jawaban (A s.d. D):
                    </span>
                    <span className="text-[11px] text-emerald-400 font-medium">
                      Pilih radio button untuk menentukan kunci benar (A, B, C, atau D)
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { key: 'A', val: qOptA, set: setQOptA },
                      { key: 'B', val: qOptB, set: setQOptB },
                      { key: 'C', val: qOptC, set: setQOptC },
                      { key: 'D', val: qOptD, set: setQOptD },
                    ].map((opt) => (
                      <div key={opt.key} className="flex items-center gap-2.5">
                        <label
                          className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold font-mono text-xs cursor-pointer border transition-colors ${
                            qCorrect === opt.key
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="correct_answer"
                            checked={qCorrect === opt.key}
                            onChange={() => setQCorrect(opt.key as OptionKey)}
                            className="hidden"
                          />
                          {opt.key}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={`Teks Opsi ${opt.key} (Bisa LaTeX)...`}
                          value={opt.val}
                          onChange={(e) => opt.set(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-indigo-500 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. FORMAT: PG KOMPLEKS */}
              {qType === 'PG_KOMPLEKS' && (
                <div className="space-y-3 bg-purple-950/20 p-4 rounded-2xl border border-purple-800/40">
                  <div className="flex items-center justify-between">
                    <span className="text-purple-300 font-semibold block">
                      Daftar Pilihan Kompleks (Centang yang merupakan jawaban benar):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextKey = String.fromCharCode(65 + qComplexOptions.length);
                        setQComplexOptions([...qComplexOptions, { key: nextKey, text: '' }]);
                      }}
                      className="text-[11px] text-purple-400 hover:text-purple-300 font-bold bg-purple-900/40 px-2 py-0.5 rounded-lg border border-purple-700/50 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Tambah Pilihan
                    </button>
                  </div>

                  <div className="space-y-2">
                    {qComplexOptions.map((opt, i) => {
                      const isCorrect = qCorrectComplex.includes(opt.key);

                      return (
                        <div key={opt.key} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isCorrect) {
                                setQCorrectComplex(qCorrectComplex.filter((k) => k !== opt.key));
                              } else {
                                setQCorrectComplex([...qCorrectComplex, opt.key]);
                              }
                            }}
                            className={`w-7 h-7 rounded-xl font-bold font-mono text-xs flex items-center justify-center border cursor-pointer transition ${
                              isCorrect
                                ? 'bg-purple-600 text-white border-purple-400 shadow'
                                : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}
                            title="Klik untuk jadikan kunci jawaban benar"
                          >
                            {isCorrect ? '✓' : opt.key}
                          </button>
                          <input
                            type="text"
                            required
                            placeholder={`Pernyataan Opsi ${opt.key}...`}
                            value={opt.text}
                            onChange={(e) => {
                              const updated = [...qComplexOptions];
                              updated[i].text = e.target.value;
                              setQComplexOptions(updated);
                            }}
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-purple-500 text-xs"
                          />
                          {qComplexOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                setQComplexOptions(qComplexOptions.filter((_, idx) => idx !== i));
                                setQCorrectComplex(qCorrectComplex.filter((k) => k !== opt.key));
                              }}
                              className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. FORMAT: PG KATEGORI (Tabel Benar/Salah atau Pengisian Manual: Sesuai/Tidak Sesuai, dll.) */}
              {qType === 'PG_KATEGORI' && (
                <div className="space-y-4 bg-sky-950/20 p-4 md:p-5 rounded-2xl border border-sky-800/40">
                  <div className="flex items-center justify-between">
                    <span className="text-sky-300 font-semibold block text-sm">
                      Konfigurasi Tabel Kategori &amp; Kunci Jawaban
                    </span>
                    <span className="text-[11px] text-sky-400 font-medium">
                      Model Asesmen Nasional / TKA
                    </span>
                  </div>

                  {/* Pengisian Manual & Preset Label Kolom */}
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-sky-400" />
                        Label Pilihan Kolom (Pengisian Manual / Preset):
                      </label>
                      {/* Presets */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-slate-400">Preset Cepat:</span>
                        {[
                          { pos: 'Benar', neg: 'Salah' },
                          { pos: 'Sesuai', neg: 'Tidak Sesuai' },
                          { pos: 'Fakta', neg: 'Opini' },
                          { pos: 'Setuju', neg: 'Tidak Setuju' },
                          { pos: 'Ya', neg: 'Tidak' },
                        ].map((p) => {
                          const isCurrent =
                            qCategoryPositiveLabel.trim().toUpperCase() === p.pos.toUpperCase() &&
                            qCategoryNegativeLabel.trim().toUpperCase() === p.neg.toUpperCase();
                          return (
                            <button
                              key={p.pos}
                              type="button"
                              onClick={() => {
                                const oldPos = qCategoryPositiveLabel;
                                setQCategoryPositiveLabel(p.pos);
                                setQCategoryNegativeLabel(p.neg);
                                // Update existing statements if they matched old labels
                                setQCategoryStatements((prev) =>
                                  prev.map((st) => {
                                    const valUpper = st.correct_value.toUpperCase();
                                    const wasPos =
                                      valUpper === oldPos.toUpperCase() ||
                                      valUpper === 'BENAR' ||
                                      valUpper === 'SESUAI' ||
                                      valUpper === 'YA' ||
                                      valUpper === 'FAKTA' ||
                                      valUpper === 'SETUJU';
                                    return {
                                      ...st,
                                      correct_value: wasPos ? p.pos : p.neg,
                                    };
                                  })
                                );
                              }}
                              className={`text-[10px] px-2 py-0.5 rounded-lg border font-medium transition cursor-pointer ${
                                isCurrent
                                  ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
                                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                              }`}
                            >
                              {p.pos} / {p.neg}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Manual Inputs for Column 1 & Column 2 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-emerald-400">
                            Teks Kolom Pilihan 1 (Positif / Sesuai / Benar):
                          </label>
                          <span className="text-[10px] text-slate-500">Bisa diinput manual</span>
                        </div>
                        <input
                          type="text"
                          required
                          value={qCategoryPositiveLabel}
                          onChange={(e) => {
                            const newPos = e.target.value;
                            setQCategoryPositiveLabel(newPos);
                          }}
                          placeholder="Contoh: Sesuai, Benar, Fakta, Ya..."
                          className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-slate-100 outline-none text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-rose-400">
                            Teks Kolom Pilihan 2 (Negatif / Tidak Sesuai / Salah):
                          </label>
                          <span className="text-[10px] text-slate-500">Bisa diinput manual</span>
                        </div>
                        <input
                          type="text"
                          required
                          value={qCategoryNegativeLabel}
                          onChange={(e) => {
                            const newNeg = e.target.value;
                            setQCategoryNegativeLabel(newNeg);
                          }}
                          placeholder="Contoh: Tidak Sesuai, Salah, Opini, Tidak..."
                          className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-xl px-3 py-2 text-slate-100 outline-none text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Header Daftar Pernyataan */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-sky-200 font-medium">
                      Pernyataan Soal &amp; Penentuan Kunci Jawaban:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQCategoryStatements([
                          ...qCategoryStatements,
                          {
                            id: `cat-${Date.now()}`,
                            statement: '',
                            correct_value: qCategoryPositiveLabel || 'Benar',
                          },
                        ])
                      }
                      className="text-[11px] text-sky-400 hover:text-sky-300 font-bold bg-sky-900/40 px-2.5 py-1 rounded-lg border border-sky-700/50 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Baris Pernyataan
                    </button>
                  </div>

                  {/* Table Statements list */}
                  <div className="space-y-2">
                    {qCategoryStatements.map((st, i) => {
                      const posText = qCategoryPositiveLabel || 'Benar';
                      const negText = qCategoryNegativeLabel || 'Salah';
                      const isPos = isCategoryAnswerCorrect(st.correct_value, posText, posText, negText);

                      return (
                        <div key={st.id} className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                          <div className="flex items-center gap-2 flex-1">
                            <span className="w-6 text-slate-400 font-bold font-mono text-center text-xs">
                              {i + 1}.
                            </span>
                            <input
                              type="text"
                              required
                              placeholder="Tuliskan butir teks pernyataan di sini..."
                              value={st.statement}
                              onChange={(e) => {
                                const updated = [...qCategoryStatements];
                                updated[i].statement = e.target.value;
                                setQCategoryStatements(updated);
                              }}
                              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-sky-500 text-xs"
                            />
                          </div>

                          <div className="flex items-center gap-2 justify-end pl-8 sm:pl-0">
                            {/* Toggle Button for Kunci Jawaban */}
                            <div className="inline-flex rounded-xl p-0.5 bg-slate-900 border border-slate-800">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...qCategoryStatements];
                                  updated[i].correct_value = posText;
                                  setQCategoryStatements(updated);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  isPos
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {isPos && '✓ '}Kunci: {posText}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...qCategoryStatements];
                                  updated[i].correct_value = negText;
                                  setQCategoryStatements(updated);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  !isPos
                                    ? 'bg-rose-600 text-white shadow-sm'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {!isPos && '✓ '}Kunci: {negText}
                              </button>
                            </div>

                            {qCategoryStatements.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setQCategoryStatements(
                                    qCategoryStatements.filter((_, idx) => idx !== i)
                                  )
                                }
                                className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                                title="Hapus Pernyataan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. FORMAT: PG MENJODOHKAN */}
              {qType === 'PG_MENJODOHKAN' && (
                <div className="space-y-4 bg-amber-950/20 p-4 rounded-2xl border border-amber-800/40">
                  <div className="text-amber-300 font-semibold block">
                    Pasangan Menjodohkan (Model Tarik Garis):
                  </div>

                  {/* Premis Kiri */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>Kolom A: Premis (Kiri)</span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextId = `p${qMatchingPremises.length + 1}`;
                          setQMatchingPremises([
                            ...qMatchingPremises,
                            { id: nextId, premise: '', correct_match_id: 't1' },
                          ]);
                        }}
                        className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-900/40 px-2 py-0.5 rounded-lg border border-amber-700/50 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Tambah Premis
                      </button>
                    </div>

                    {qMatchingPremises.map((p, i) => (
                      <div key={p.id} className="flex items-center gap-2">
                        <span className="w-6 text-indigo-400 font-bold font-mono text-center">
                          {i + 1}.
                        </span>
                        <input
                          type="text"
                          required
                          placeholder={`Premis ${i + 1}...`}
                          value={p.premise}
                          onChange={(e) => {
                            const updated = [...qMatchingPremises];
                            updated[i].premise = e.target.value;
                            setQMatchingPremises(updated);
                          }}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none text-xs"
                        />
                        <select
                          value={p.correct_match_id}
                          onChange={(e) => {
                            const updated = [...qMatchingPremises];
                            updated[i].correct_match_id = e.target.value;
                            setQMatchingPremises(updated);
                          }}
                          className="bg-slate-900 border border-slate-700 text-amber-300 rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                        >
                          {qMatchingTargets.map((t, idx) => (
                            <option key={t.id} value={t.id}>
                              Pasangan: Opsi {String.fromCharCode(65 + idx)}
                            </option>
                          ))}
                        </select>
                        {qMatchingPremises.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQMatchingPremises(qMatchingPremises.filter((_, idx) => idx !== i))
                            }
                            className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Target Kanan */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>Kolom B: Pilihan Jawaban Target (Kanan)</span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextId = `t${qMatchingTargets.length + 1}`;
                          setQMatchingTargets([...qMatchingTargets, { id: nextId, target: '' }]);
                        }}
                        className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-900/40 px-2 py-0.5 rounded-lg border border-amber-700/50 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Tambah Target
                      </button>
                    </div>

                    {qMatchingTargets.map((t, i) => (
                      <div key={t.id} className="flex items-center gap-2">
                        <span className="w-6 text-amber-400 font-bold font-mono text-center">
                          {String.fromCharCode(65 + i)}.
                        </span>
                        <input
                          type="text"
                          required
                          placeholder={`Target ${String.fromCharCode(65 + i)}...`}
                          value={t.target}
                          onChange={(e) => {
                            const updated = [...qMatchingTargets];
                            updated[i].target = e.target.value;
                            setQMatchingTargets(updated);
                          }}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none text-xs"
                        />
                        {qMatchingTargets.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQMatchingTargets(qMatchingTargets.filter((_, idx) => idx !== i))
                            }
                            className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. FORMAT: URAIAN ANALISIS */}
              {qType === 'URAIAN_ANALISIS' && (
                <div className="space-y-3 bg-rose-950/20 p-4 rounded-2xl border border-rose-800/40">
                  <span className="text-rose-300 font-semibold block">
                    Rubrik Penilaian &amp; Pedoman Penskoran Logis:
                  </span>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Kriteria Penilaian / Panduan Rubrik:
                    </label>
                    <textarea
                      rows={3}
                      value={qEssayGuidelines.join('\n')}
                      onChange={(e) => setQEssayGuidelines(e.target.value.split('\n'))}
                      placeholder="Satu kriteria per baris (contoh: Menguraikan penalaran logis...)"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Kunci / Contoh Solusi Lengkap:
                    </label>
                    <textarea
                      rows={3}
                      value={qEssaySampleAnswer}
                      onChange={(e) => setQEssaySampleAnswer(e.target.value)}
                      placeholder="Langkah penyelesaian sistematis dan argumen matematis..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 outline-none text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Pembahasan / Penjelasan (Opsional) */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Pembahasan / Penjelasan Solusi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Penjelasan langkah penyelesaian untuk siswa..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 outline-none text-xs"
                />
              </div>
            </form>
          </div>

                {/* KOLOM KANAN: PEMBUATAN SOAL DENGAN AI */}
                <div
                  className={
                    questionModalMode === 'split'
                      ? 'lg:col-span-5'
                      : questionModalMode === 'ai'
                      ? 'lg:col-span-12'
                      : 'hidden'
                  }
                >
                  <AiQuestionStudioColumn
                    subjectName={currentExamObj?.subject_name || 'Matematika'}
                    initialQuestionType={qType}
                    availableClasses={availableClassOptions}
                    defaultTargetClasses={qTargetClasses}
                    onApplyToForm={handleApplyAiQuestionToForm}
                    onSaveDirectlyToExam={handleSaveAiQuestionDirectly}
                    onSaveBatchToExam={(items) => {
                      if (selectedExamForQuestions) {
                        handleSaveBatchAiQuestionsToExam(selectedExamForQuestions, items);
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {/* STICKY FOOTER: Presisi di Bawah Modal */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-900/95 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer text-xs transition"
                >
                  Tutup
                </button>

                {questionModalMode === 'ai' && (
                  <button
                    type="button"
                    onClick={() => setQuestionModalMode('split')}
                    className="px-3 py-2 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-700/50 text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Buka Form Editor</span>
                  </button>
                )}
              </div>

              {questionModalMode !== 'ai' && (
                <button
                  type="submit"
                  form="question-form"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer shadow-lg shadow-indigo-950 text-xs transition flex items-center gap-1.5"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Simpan Soal ke Bank</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Pratinjau Kartu Soal */}
      {previewCardQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
              <span className="font-bold text-white text-sm">Pratinjau Tampilan Soal Siswa</span>
              <button
                onClick={() => setPreviewCardQuestion(null)}
                className="text-slate-400 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <div className="space-y-4 text-xs md:text-sm">
              <QuestionAudioPlayer
                question={previewCardQuestion}
                questionNumber={previewCardQuestion.question_number}
              />
              <QuestionStimulusView
                questionText={previewCardQuestion.question_text}
                imageUrl={previewCardQuestion.image_url}
                position={previewCardQuestion.image_position || 'TOP'}
                alignment={previewCardQuestion.image_alignment || 'left'}
                size={previewCardQuestion.image_size || 'md'}
              />
              {/* Preview based on question type */}
              {previewCardQuestion.question_type === 'PG_KOMPLEKS' ? (
                <div className="space-y-2 mt-4">
                  <div className="text-xs text-purple-300 font-bold mb-1">Pilihan Ganda Kompleks (Jawaban Benar &gt; 1):</div>
                  {(previewCardQuestion.complex_options || []).map((opt) => (
                    <div
                      key={opt.key}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                        (previewCardQuestion.correct_complex_answers || []).includes(opt.key)
                          ? 'border-purple-500 bg-purple-500/10 text-purple-200 font-bold'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-xs">
                        {opt.key}
                      </span>
                      <MathRenderer content={opt.text} />
                    </div>
                  ))}
                </div>
              ) : previewCardQuestion.question_type === 'PG_KATEGORI' ? (
                <div className="space-y-2 mt-4">
                  <div className="text-xs text-sky-300 font-bold mb-1">
                    Tabel Kategori ({previewCardQuestion.category_positive_label || 'Benar'} / {previewCardQuestion.category_negative_label || 'Salah'}):
                  </div>
                  {(previewCardQuestion.category_statements || []).map((st, i) => {
                    const posLabel = previewCardQuestion.category_positive_label || 'Benar';
                    const negLabel = previewCardQuestion.category_negative_label || 'Salah';
                    const isPos = isCategoryAnswerCorrect(st.correct_value, posLabel, posLabel, negLabel);

                    return (
                      <div key={st.id} className="p-2.5 rounded-xl border border-slate-800 bg-slate-950/60 flex justify-between items-center text-xs">
                        <div className="flex-1 pr-2">
                          <span>{i + 1}. </span>
                          <MathRenderer content={st.statement} />
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isPos ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                          Kunci: {st.correct_value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : previewCardQuestion.question_type === 'PG_MENJODOHKAN' ? (
                <div className="space-y-3 mt-4">
                  <div className="text-xs text-amber-300 font-bold mb-1 flex items-center justify-between">
                    <span>Model Menghubungkan Garis (Kunci Jawaban):</span>
                    <span className="text-[11px] text-slate-400">Pratinjau garis terhubung</span>
                  </div>
                  <MatchingLineConnector
                    premises={previewCardQuestion.matching_premises || []}
                    targets={previewCardQuestion.matching_targets || []}
                    answers={
                      (previewCardQuestion.matching_premises || []).reduce(
                        (acc, p) => ({ ...acc, [p.id]: p.correct_match_id }),
                        {} as Record<string, string>
                      )
                    }
                    onChange={() => {}}
                    readOnly={true}
                  />
                </div>
              ) : previewCardQuestion.question_type === 'URAIAN_ANALISIS' ? (
                <div className="space-y-2 mt-4">
                  <div className="text-xs text-rose-300 font-bold mb-1">Rubrik Penilaian Uraian Analisis:</div>
                  <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-950/20 text-xs text-slate-300 space-y-1">
                    {(previewCardQuestion.essay_rubric?.guidelines || []).map((g, i) => (
                      <div key={i}>• {g}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2 mt-4">
                  {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => {
                    const optField = `option_${k.toLowerCase()}` as keyof Question;
                    const text = previewCardQuestion[optField] as string;
                    if (!text) return null;
                    return (
                      <div
                        key={k}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                          previewCardQuestion.correct_answer === k
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-200'
                            : 'border-slate-800 bg-slate-950/60'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                          {k}
                        </span>
                        <MathRenderer content={text} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Unduh Template & Import Soal CBT */}
      <QuestionImportExportModal
        isOpen={isImportExportModalOpen}
        onClose={() => setIsImportExportModalOpen(false)}
        exams={exams}
        selectedExamId={selectedExamForQuestions}
        availableClasses={availableClassOptions}
        onQuestionsImported={handleQuestionsImported}
        allQuestions={questions}
      />

      {/* Modal: Halaman Koreksi Otomatis & Pembahasan Soal Ujian */}
      {manualScoreResult && (
        <ManualScoreModal
          result={manualScoreResult}
          questions={questions}
          exam={exams.find((exam) => exam.id === manualScoreResult.exam_id)}
          onClose={() => setManualScoreResult(null)}
          onSave={handleSaveManualScore}
        />
      )}

      {selectedReviewResult && (
        <AutoCorrectionExamReviewModal
          result={selectedReviewResult}
          questions={questions}
          onClose={() => setSelectedReviewResult(null)}
          onGradeEssayWithRubric={handleGradeEssayWithAI}
          isAiGrading={isAiGrading}
        />
      )}

      {/* Modal: Penilaian Uraian Otomatis (Rubric Assessment) */}
      {aiGradingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Hasil Evaluasi Otomatis — Uraian Analisis TKA</h3>
                  <p className="text-xs text-slate-400">Peserta: {aiGradingModal.studentName}</p>
                </div>
              </div>

              {/* POJOK KANAN ATAS: NILAI URALAN */}
              <div className="flex items-center gap-3">
                <div className="text-right bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/50 px-3 py-1.5 rounded-xl shadow">
                  <span className="text-[10px] font-extrabold text-indigo-300 uppercase block leading-none">
                    Nilai Uraian
                  </span>
                  <div className="text-2xl font-black font-mono text-emerald-400 leading-tight">
                    {aiGradingModal.eval.score}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">/ {aiGradingModal.eval.maxScore} Poin</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAiGradingModal(null)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quality & Score Banner */}
            <div className="bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-800/50 rounded-2xl p-3.5 flex items-center justify-between text-xs">
              <span className="text-purple-300 font-semibold">Tingkat Capaian Kompetensi Rubrik:</span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                Kualitas: {aiGradingModal.eval.reasoning_quality}
              </span>
            </div>

            {/* Question, Answer Snippet & Correct Answer */}
            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="font-bold text-slate-400 block mb-1">Pertanyaan Soal yang Diujikan:</span>
                <p className="text-slate-200 leading-relaxed">{aiGradingModal.questionText}</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="font-bold text-indigo-400 block mb-1">Jawaban Siswa:</span>
                <p className="text-slate-200 leading-relaxed font-sans">{aiGradingModal.studentAnswer}</p>
              </div>

              {/* JAWABAN YANG BENAR / CONTOH JAWABAN IDEAL */}
              {aiGradingModal.sampleAnswer && (
                <div className="bg-emerald-950/20 p-3.5 rounded-xl border-2 border-emerald-500/50 space-y-1">
                  <span className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Jawaban yang Benar (Model Kunci Jawaban Resmi):
                  </span>
                  <p className="text-emerald-100 leading-relaxed font-sans whitespace-pre-wrap">
                    {aiGradingModal.sampleAnswer}
                  </p>
                </div>
              )}
            </div>

            {/* Evaluator Feedback */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Catatan Analisis Evaluator:
              </span>
              <p className="text-slate-300 leading-relaxed italic">{aiGradingModal.eval.feedback}</p>
            </div>

            {/* Breakdown 3 Kriteria */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-white block">Evaluasi Per Kriteria Dikdasmen:</span>
              <div className="grid grid-cols-1 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="font-bold text-emerald-400 block text-[11px]">1. Kemampuan Bernalar:</span>
                  <span className="text-slate-300 text-[11px]">{aiGradingModal.eval.criteria_breakdown?.penalaran || 'Konsep logis telah dinilai.'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="font-bold text-sky-400 block text-[11px]">2. Argumen Logis:</span>
                  <span className="text-slate-300 text-[11px]">{aiGradingModal.eval.criteria_breakdown?.argumen || 'Argumen runtut dan logis.'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="font-bold text-purple-400 block text-[11px]">3. Langkah Penyelesaian Sistematis:</span>
                  <span className="text-slate-300 text-[11px]">{aiGradingModal.eval.criteria_breakdown?.langkah_sistematis || 'Pemaparan langkah telah diperiksa.'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAiGradingModal(null)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer shadow"
            >
              Tutup Peninjauan Evaluasi
            </button>
          </div>
        </div>
      )}

      {/* Modal: Kartu Fisik Login Siswa (Cetak & Unduh) */}
      {isLoginCardModalOpen && (
        <StudentLoginCardModal
          participants={participants}
          settings={tempSettings}
          onClose={() => setIsLoginCardModalOpen(false)}
          selectedParticipantId={selectedLoginCardParticipantId}
          onUpdateSettings={(newSet) => {
            setTempSettings(newSet);
            onUpdateSettings(newSet);
          }}
          onUpdateParticipants={onUpdateParticipants}
        />
      )}

      {/* Modal: Cetak ID Card Staff & Pengawas CBT */}
      {isStaffCardModalOpen && (
        <StaffIdCardModal
          accounts={getUserAccounts()}
          settings={tempSettings}
          isOpen={isStaffCardModalOpen}
          onClose={() => setIsStaffCardModalOpen(false)}
        />
      )}

      {/* Modal: Integrasi Blogger / Blogspot iFrame Embed Generator */}
      {isBloggerModalOpen && (
        <BloggerEmbedGuideModal onClose={() => setIsBloggerModalOpen(false)} />
      )}

      {/* Modal: Pratinjau & Cetak Dokumen Resmi Kemendikbudristek */}
      {previewKemendikbudDoc && (
        <KemendikbudOfficialDocs
          documentType={previewKemendikbudDoc}
          selectedSessionNumber={0}
          participants={participants}
          proctors={getRoomProctors()}
          reportMeta={getExamReportMetadata()}
          settings={tempSettings}
          onUpdateSettings={(updated) => {
            setTempSettings(updated);
            onUpdateSettings(updated);
          }}
          onClose={() => setPreviewKemendikbudDoc(null)}
        />
      )}

      {/* Modal: Tambah & Kelola MAPEL Non-Umum (Mulok, Agama Khusus, Vokasi, dll.) */}
      <AddSubjectModal
        isOpen={isAddSubjectModalOpen}
        onClose={() => setIsAddSubjectModalOpen(false)}
        exams={exams}
        allQuestions={questions}
        availableClasses={availableClassOptions}
        onAddSubject={handleAddSubjectExam}
        onDeleteSubject={handleDeleteSubjectExam}
        onSelectSubjectForBank={(examId) => setSelectedExamForQuestions(examId)}
        generalSubjectNames={generalSubjectNames}
      />

      {/* Modal: Smart Generator Soal TKA Cerdas (PG Sederhana, PG Kompleks, PG Benar-Salah) */}
      <SmartTkaGeneratorModal
        isOpen={isSmartGeneratorOpen}
        onClose={() => setIsSmartGeneratorOpen(false)}
        exams={exams}
        selectedExamId={selectedExamForQuestions}
        defaultTargetClasses={
          bankQuestionClassFilter !== 'ALL'
            ? [bankQuestionClassFilter]
            : currentExamObj?.target_classes
        }
        availableClasses={availableClassOptions}
        existingQuestionCountByExam={exams.reduce<Record<string, number>>((acc, ex) => {
          acc[ex.id] = questions.filter((q) => q.exam_id === ex.id).length;
          return acc;
        }, {})}
        onQuestionsGenerated={handleSaveBatchAiQuestionsToExam}
      />

      {/* Modal: Supabase Cloud Sync & SQL Setup (Project: CBTPROJEK / tgkbtvnhqnvejiqxpwea) */}
      <SupabaseSyncModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      {/* Modal: Custom Confirmation Modal (Substitutes Browser Native Confirm) */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmModal.confirmStyle === 'danger'
                    ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                    : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{confirmModal.title || 'Konfirmasi Tindakan'}</h3>
                <p className="text-xs text-slate-400">Peringatan Sistem CBT</p>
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
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition cursor-pointer shadow-lg ${
                  confirmModal.confirmStyle === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                    : 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                }`}
              >
                {confirmModal.confirmText || 'Oke, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
