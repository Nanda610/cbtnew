import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Send,
  Flag,
  Menu,
  X,
  Maximize2,
  ZoomIn,
  CheckSquare,
  HelpCircle,
  ArrowRightLeft,
  FileEdit,
  CheckCircle2,
  XCircle,
  Layers,
  Smartphone,
  Tablet,
  Monitor,
  Video,
  ListFilter,
  Pencil,
} from 'lucide-react';
import {
  Question,
  Participant,
  Exam,
  StudentAnswer,
  OptionKey,
  ExamSession,
  ExamResult,
  ViolationLog,
  isQuestionAnswered,
  isCategoryAnswerCorrect,
} from '@/src/types/cbt.ts';
import { MathRenderer } from './MathRenderer.tsx';
import { CountdownTimer } from './CountdownTimer.tsx';
import { QuestionNavigator } from './QuestionNavigator.tsx';
import { ConnectionIndicator } from './ConnectionIndicator.tsx';
import { AntiCheatGuard } from './AntiCheatGuard.tsx';
import { ConfirmSubmitModal } from './ConfirmSubmitModal.tsx';
import { QuestionAudioPlayer } from './QuestionAudioPlayer.tsx';
import { MatchingLineConnector } from './MatchingLineConnector.tsx';
import { QuestionStimulusView } from './QuestionStimulusView.tsx';
import { StudentWebcamPiP } from './StudentWebcamPiP.tsx';
import { ModernSketchModal } from './ModernSketchModal.tsx';
import { useAntiCheat } from '@/src/hooks/useAntiCheat.ts';
import { useWebcamMonitor } from '@/src/hooks/useWebcamMonitor.ts';
import { saveActiveSession, addExamResult, getParticipants, saveParticipants } from '@/src/lib/storage.ts';
import { subscribeToProctorBroadcasts } from '@/src/lib/broadcastSync.ts';

interface ExamWorkspaceProps {
  exam: Exam;
  participant: Participant;
  questions: Question[];
  initialSession: ExamSession;
  onFinishExam: (result: ExamResult) => void;
}

export const ExamWorkspace: React.FC<ExamWorkspaceProps> = ({
  exam,
  participant,
  questions,
  initialSession,
  onFinishExam,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, StudentAnswer>>(initialSession.answers || {});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(initialSession.remaining_seconds);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>(new Date().toISOString());
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [autoReadOnQuestionChange, setAutoReadOnQuestionChange] = useState<boolean>(false);
  const [clientDisplayMode, setClientDisplayMode] = useState<'BROWSER' | 'TABLET' | 'HP' | 'SKETCH'>('BROWSER');
  const [isSketchModalOpen, setIsSketchModalOpen] = useState<boolean>(false);

  // Real-time progress statistics for TKA session
  const progressStats = useMemo(() => {
    const total = questions.length;
    let answered = 0;
    let doubtful = 0;

    questions.forEach((q) => {
      const ans = answers[q.id];
      if (isQuestionAnswered(q, ans)) {
        answered++;
      }
      if (ans?.is_doubtful) {
        doubtful++;
      }
    });

    const remaining = Math.max(0, total - answered);
    const percentage = total > 0 ? Math.round((answered / total) * 100) : 0;

    return {
      total,
      answered,
      remaining,
      doubtful,
      percentage,
    };
  }, [questions, answers]);

  // Student Webcam Monitor Hook for Real-Time CCTV Proctoring
  // Uses lower frame rates for background processing (2.5s active, 5s background)
  // while maintaining high-quality 320x240 @ 0.78 snapshots to minimize CPU and network latency.
  const {
    isCameraActive,
    isSimulated,
    faceStatus,
    faceMessage,
    activeWarning,
    fps,
    latencyMs,
    isUltraLowMode,
    networkQuality,
    startCamera,
    stopCamera,
    attachVideoRef,
    dismissWarning,
  } = useWebcamMonitor({
    participantId: participant.id,
    participantName: participant.full_name,
    participantNumber: participant.exam_number,
    examId: exam.id,
    examTitle: exam.title,
    currentQuestion: currentIndex + 1,
    totalQuestions: questions.length,
    answeredCount: progressStats.answered,
    remainingSeconds,
    isLockedCheating: participant.status === 'TERKUNCI_CURANG',
    enabled: true,
    foregroundIntervalMs: 2500,
    backgroundIntervalMs: 5000,
    snapshotWidth: 256,
    snapshotHeight: 144,
    snapshotQuality: 0.35,
  });

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const currentQuestion: Question | undefined = questions[currentIndex];

  // Submission handler with scoring across all 5 TKA formats
  const handleSubmitExam = useCallback(
    (reason = 'NORMAL') => {
      let correct = 0;
      let wrong = 0;
      let empty = 0;
      const detailAnswers: Record<string, any> = {};

      questions.forEach((q) => {
        const ans = answers[q.id];
        const type = q.question_type || 'PG_SEDERHANA';
        const isAns = isQuestionAnswered(q, ans);

        if (!isAns) {
          empty++;
          detailAnswers[q.id] = null;
          return;
        }

        let isCorrect = false;

        if (type === 'PG_SEDERHANA') {
          isCorrect = ans?.selected_option === q.correct_answer;
          detailAnswers[q.id] = ans?.selected_option;
        } else if (type === 'PG_KOMPLEKS') {
          const studentList = (ans?.selected_complex_options || []).slice().sort().join(',');
          const keyList = (q.correct_complex_answers || []).slice().sort().join(',');
          isCorrect = studentList === keyList;
          detailAnswers[q.id] = ans?.selected_complex_options;
        } else if (type === 'PG_KATEGORI') {
          const statements = q.category_statements || [];
          isCorrect =
            statements.length > 0 &&
            statements.every((st) =>
              isCategoryAnswerCorrect(
                ans?.category_answers?.[st.id],
                st.correct_value,
                q.category_positive_label,
                q.category_negative_label
              )
            );
          detailAnswers[q.id] = ans?.category_answers;
        } else if (type === 'PG_MENJODOHKAN') {
          const premises = q.matching_premises || [];
          isCorrect = premises.every((p) => ans?.matching_answers?.[p.id] === p.correct_match_id);
          detailAnswers[q.id] = ans?.matching_answers;
        } else if (type === 'URAIAN_ANALISIS') {
          // Essay response with logical substance (> 25 characters)
          isCorrect = !!(ans?.essay_answer && ans.essay_answer.trim().length >= 25);
          detailAnswers[q.id] = ans?.essay_answer;
        }

        if (isCorrect) {
          correct++;
        } else {
          wrong++;
        }
      });

      const total = questions.length;
      const rawScore = total > 0 ? (correct / total) * 100 : 0;
      const finalScore = Math.round(rawScore * 10) / 10;
      const isPassed = finalScore >= (exam.kkm || 75);

      const result: ExamResult = {
        id: `res-${participant.id}-${exam.id}-${Date.now()}`,
        exam_id: exam.id,
        exam_title: exam.title,
        subject_name: exam.subject_name,
        participant_id: participant.id,
        participant_name: participant.full_name,
        exam_number: participant.exam_number,
        class_name: participant.class_name,
        total_correct: correct,
        total_wrong: wrong,
        total_empty: empty,
        total_questions: total,
        final_score: finalScore,
        passing_status: isPassed ? 'LULUS' : 'TIDAK_LULUS',
        violations_count: initialSession.violations_count,
        completed_at: new Date().toISOString(),
        detail_answers: detailAnswers,
      };

      // Update participant status in DB
      const allParticipants = getParticipants();
      const targetP = allParticipants.find((p) => p.id === participant.id);
      if (targetP) {
        targetP.status = reason === 'CURANG' ? 'TERKUNCI_CURANG' : 'SELESAI';
        saveParticipants(allParticipants);
      }

      // Save Exam Result to DB
      addExamResult(result);

      // Finish callback
      onFinishExam(result);
    },
    [questions, answers, exam, participant, initialSession.violations_count, onFinishExam]
  );

  // Anti-Cheat integration
  const handleMaxViolationsExceeded = useCallback(() => {
    handleSubmitExam('CURANG');
  }, [handleSubmitExam]);

  // Listen to remote lock event from Proctor in real-time via BroadcastChannel & CustomEvent
  useEffect(() => {
    const unsubscribeBroadcast = subscribeToProctorBroadcasts((payload) => {
      if (payload.type === 'STUDENT_LOCKED' && payload.participantId === participant.id) {
        handleSubmitExam('CURANG');
      }
    });

    const handleRemoteLock = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.participant_id === participant.id) {
        handleSubmitExam('CURANG');
      }
    };

    const handleCloudAction = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail || detail.participant_id !== participant.id) return;
      if (detail.action_type === 'LOCK_STUDENT') {
        handleSubmitExam('CURANG');
      } else if (detail.action_type === 'RESET_STUDENT') {
        window.location.reload();
      }
    };

    window.addEventListener('cbt:participant_locked', handleRemoteLock);
    window.addEventListener('cbt:proctor_cloud_action', handleCloudAction);

    return () => {
      unsubscribeBroadcast();
      window.removeEventListener('cbt:participant_locked', handleRemoteLock);
      window.removeEventListener('cbt:proctor_cloud_action', handleCloudAction);
    };
  }, [participant.id, handleSubmitExam]);

  const handleViolationRecorded = useCallback(
    (violation: ViolationLog, totalCount: number) => {
      const updatedLogs = [...(initialSession.violation_logs || []), violation];
      initialSession.violations_count = totalCount;
      initialSession.violation_logs = updatedLogs;

      saveActiveSession({
        ...initialSession,
        violations_count: totalCount,
        violation_logs: updatedLogs,
        remaining_seconds: remainingSeconds,
        answers,
      });
    },
    [initialSession, remainingSeconds, answers]
  );

  const {
    violationsCount,
    isFullscreen,
    isWarningModalOpen,
    warningMessage,
    requestFullscreenMode,
    closeWarningModal,
  } = useAntiCheat({
    enabled: true,
    maxViolations: 2,
    leaveThresholdSeconds: 5,
    onMaxViolationsExceeded: handleMaxViolationsExceeded,
    onViolationRecorded: handleViolationRecorded,
    initialViolationsCount: initialSession.violations_count || 0,
  });

  // Ensure automatic fullscreen mode is immediately enforced upon entering the exam workspace
  useEffect(() => {
    requestFullscreenMode();
  }, [requestFullscreenMode]);

  // Save session state to localStorage
  const persistSession = useCallback(
    (newAnswers: Record<string, StudentAnswer>, newRemainingSeconds: number) => {
      setIsSyncing(true);
      const sessionData: ExamSession = {
        ...initialSession,
        answers: newAnswers,
        remaining_seconds: newRemainingSeconds,
        violations_count: violationsCount,
        is_completed: false,
      };

      saveActiveSession(sessionData);
      setLastSavedAt(new Date().toISOString());
      setTimeout(() => setIsSyncing(false), 200);
    },
    [initialSession, violationsCount]
  );

  // 1. Handler PG Sederhana
  const handleSelectOption = (optionKey: OptionKey) => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'PG_SEDERHANA',
      selected_option: optionKey,
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // 2. Handler PG Kompleks
  const handleToggleComplexOption = (key: string) => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const currentList = existing?.selected_complex_options || [];
    const newList = currentList.includes(key)
      ? currentList.filter((k) => k !== key)
      : [...currentList, key].sort();

    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'PG_KOMPLEKS',
      selected_option: null,
      selected_complex_options: newList,
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // 3. Handler PG Kategori (Tabel Benar/Salah, Sesuai/Tidak Sesuai, atau Kustom)
  const handleSelectCategory = (statementId: string, value: string) => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const currentMap = existing?.category_answers || {};
    const newMap = { ...currentMap, [statementId]: value };

    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'PG_KATEGORI',
      selected_option: null,
      category_answers: newMap,
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // 4. Handler PG Menjodohkan (Model Menarik Garis)
  const handleSelectMatching = (premiseId: string, targetId: string) => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const currentPairs = { ...(existing?.matching_answers || {}) };

    if (!targetId) {
      delete currentPairs[premiseId];
    } else {
      currentPairs[premiseId] = targetId;
    }

    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'PG_MENJODOHKAN',
      selected_option: null,
      matching_answers: currentPairs,
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  const handleDisconnectMatching = (premiseId: string) => {
    handleSelectMatching(premiseId, '');
  };

  const handleResetMatchingAll = () => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'PG_MENJODOHKAN',
      selected_option: null,
      matching_answers: {},
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // 5. Handler Uraian Analisis
  const handleChangeEssay = (text: string) => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      question_type: 'URAIAN_ANALISIS',
      selected_option: null,
      essay_answer: text,
      is_doubtful: existing ? existing.is_doubtful : false,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // Toggle Doubtful
  const handleToggleDoubtful = () => {
    if (!currentQuestion) return;
    const existing = answers[currentQuestion.id];
    const updatedAnswer: StudentAnswer = {
      question_id: currentQuestion.id,
      selected_option: existing?.selected_option || null,
      selected_complex_options: existing?.selected_complex_options,
      category_answers: existing?.category_answers,
      matching_answers: existing?.matching_answers,
      essay_answer: existing?.essay_answer,
      is_doubtful: !existing?.is_doubtful,
      saved_at: new Date().toISOString(),
    };
    const newAnswers = { ...answers, [currentQuestion.id]: updatedAnswer };
    setAnswers(newAnswers);
    persistSession(newAnswers, remainingSeconds);
  };

  // Timer Tick
  const handleTimerTick = (newSecs: number) => {
    setRemainingSeconds(newSecs);
    if (newSecs % 15 === 0) {
      persistSession(answers, newSecs);
    }
  };

  const handleTimeUp = () => {
    handleSubmitExam('TIME_UP');
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // Counts for modal
  const { answeredCount, doubtfulCount, unansweredCount } = useMemo(() => {
    let ans = 0;
    let dbt = 0;
    let unans = 0;

    questions.forEach((q) => {
      const a = answers[q.id];
      const isAns = isQuestionAnswered(q, a);
      if (a?.is_doubtful) dbt++;
      else if (isAns) ans++;
      else unans++;
    });

    return { answeredCount: ans, doubtfulCount: dbt, unansweredCount: unans };
  }, [questions, answers]);

  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const currentType = currentQuestion?.question_type || 'PG_SEDERHANA';

  // Format type title badge
  const getFormatBadge = (type: string) => {
    switch (type) {
      case 'PG_KOMPLEKS':
        return { label: 'Pilihan Ganda Kompleks (Jawaban Benar > 1)', icon: CheckSquare, color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
      case 'PG_KATEGORI':
        return { label: 'Kategori (Tabel Benar / Salah)', icon: HelpCircle, color: 'bg-sky-500/20 text-sky-300 border-sky-500/40' };
      case 'PG_MENJODOHKAN':
        return { label: 'Menjodohkan (Pasangan Kiri & Kanan)', icon: ArrowRightLeft, color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'URAIAN_ANALISIS':
        return { label: 'Uraian Analisis (Pemecahan Masalah & Argumen Logis)', icon: FileEdit, color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
      default:
        return { label: 'Pilihan Ganda Sederhana (1 Jawaban Benar)', icon: CheckCircle2, color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' };
    }
  };

  const badgeInfo = getFormatBadge(currentType);
  const BadgeIcon = badgeInfo.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col select-none">
      {/* Anti Cheat Guard */}
      <AntiCheatGuard
        violationsCount={violationsCount}
        maxViolations={2}
        isFullscreen={isFullscreen}
        onRequestFullscreen={requestFullscreenMode}
        isWarningModalOpen={isWarningModalOpen}
        warningMessage={warningMessage}
        onDismissWarning={closeWarningModal}
      />

      {/* Top Header Bar with Real-Time Progress Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Left: Mobile Nav Toggle & Subject Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              title="Daftar Soal"
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm md:text-base">
                  {exam.subject_name}
                </span>
                <span className="hidden sm:inline-block text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {exam.title}
                </span>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span className="font-mono text-slate-300">{participant.exam_number}</span>
                <span>•</span>
                <span className="truncate max-w-[140px] sm:max-w-xs">{participant.full_name}</span>
                <span>•</span>
                <span className="text-indigo-400 font-semibold">{participant.class_name}</span>
              </div>
            </div>
          </div>

          {/* Center: Real-Time Visual Progress Bar Widget (Desktop) */}
          <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80 shadow-inner">
            <div className="flex flex-col min-w-[160px]">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-400 font-medium">Progres Pengerjaan</span>
                <span className="font-mono font-bold text-emerald-400">
                  {progressStats.percentage}%
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-300 ease-out shadow-sm shadow-emerald-500/30"
                  style={{ width: `${progressStats.percentage}%` }}
                />
              </div>
            </div>
            <div className="text-right text-[11px] border-l border-slate-800 pl-3 leading-tight">
              <div className="font-mono font-bold text-white">
                <span className="text-emerald-400">{progressStats.answered}</span> /{' '}
                <span className="text-slate-300">{progressStats.total}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {progressStats.remaining === 0 ? (
                  <span className="text-emerald-400 font-bold">Semua Terjawab ✓</span>
                ) : (
                  <>
                    Sisa <span className="text-amber-400 font-bold font-mono">{progressStats.remaining}</span> soal
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Client Display Mode Switcher, Connection, Timer & Finish Button */}
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            {/* Menu Mode Tampilan Client (HP, Tablet, Browser) */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs shadow-inner">
              <span className="text-[10px] text-slate-400 font-bold px-1.5 uppercase tracking-wider hidden xl:inline">
                Tampilan:
              </span>
              <button
                type="button"
                onClick={() => setClientDisplayMode('HP')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  clientDisplayMode === 'HP'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Mode Tampilan HP / Smartphone"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="text-[11px]">HP</span>
              </button>

              <button
                type="button"
                onClick={() => setClientDisplayMode('TABLET')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  clientDisplayMode === 'TABLET'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Mode Tampilan Tablet"
              >
                <Tablet className="w-3.5 h-3.5" />
                <span className="text-[11px]">Tablet</span>
              </button>

              <button
                type="button"
                onClick={() => setClientDisplayMode('BROWSER')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  clientDisplayMode === 'BROWSER'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title="Mode Tampilan Browser Desktop"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="text-[11px]">Browser</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setClientDisplayMode('SKETCH');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  clientDisplayMode === 'SKETCH'
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-950 ring-1 ring-sky-400/50'
                    : 'text-sky-400 hover:text-sky-200 hover:bg-sky-950/40'
                }`}
                title="Mode Tampilan Modern Sketch (Split-Screen Papan Coretan)"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="text-[11px]">Modern Sketch</span>
              </button>
            </div>

            {/* Quick Papan Coretan Modal Toggle */}
            <button
              type="button"
              onClick={() => setIsSketchModalOpen(!isSketchModalOpen)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                isSketchModalOpen
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/60 shadow-sky-950/40'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
              title="Buka Papan Coretan Digital (Modern Sketchpad)"
            >
              <Pencil className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Papan Coretan</span>
            </button>

            <ConnectionIndicator
              isSimulatedOffline={isSimulatedOffline}
              onToggleSimulatedOffline={() => setIsSimulatedOffline(!isSimulatedOffline)}
              isSyncing={isSyncing}
              lastSavedAt={lastSavedAt}
            />

            <CountdownTimer
              remainingSeconds={remainingSeconds}
              onTick={handleTimerTick}
              onTimeUp={handleTimeUp}
            />

            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white text-xs md:text-sm font-semibold px-3 md:px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-rose-950/40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Akhiri Ujian /</span> Selesai
            </button>
          </div>
        </div>

        {/* Compact Mobile/Tablet Progress Bar Strip & Question Counter */}
        <div className="lg:hidden px-4 pb-2 pt-0.5 flex flex-col gap-1 border-t border-slate-800/60 bg-slate-900/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 flex items-center gap-1">
              <span>Terjawab:</span>
              <strong className="text-emerald-400 font-mono font-bold">{progressStats.answered}</strong>
              <span>/</span>
              <span className="text-slate-300 font-mono">{progressStats.total}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">
                Sisa:{' '}
                <strong className={`font-mono font-bold ${progressStats.remaining === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {progressStats.remaining}
                </strong>
              </span>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-indigo-950/70 text-indigo-300 border border-indigo-800/40">
                {progressStats.percentage}%
              </span>
            </div>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressStats.percentage}%` }}
            />
          </div>
        </div>

        {/* Top Slim Edge Animated Progress Line (Global) */}
        <div className="hidden lg:block w-full bg-slate-800/60 h-1 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 transition-all duration-300 ease-out"
            style={{ width: `${progressStats.percentage}%` }}
          />
        </div>
      </header>

      {/* Main Workspace Body Wrapper (Adjusts per Client Display Mode: HP, Tablet, Browser) */}
      <div className="flex-1 w-full mx-auto p-2 md:p-6 transition-all duration-300">
        {clientDisplayMode === 'HP' && (
          <div className="w-36 h-4 bg-slate-800 rounded-b-xl mx-auto mb-2 flex items-center justify-center gap-2 shadow-inner">
            <div className="w-2 h-2 rounded-full bg-slate-900" />
            <div className="w-10 h-1 rounded-full bg-slate-900" />
          </div>
        )}
        {clientDisplayMode === 'TABLET' && (
          <div className="w-24 h-2 bg-slate-800 rounded-full mx-auto mb-3" />
        )}

        <div className={
          clientDisplayMode === 'HP'
            ? 'max-w-[420px] mx-auto w-full my-2 border-[6px] border-slate-800 rounded-[38px] bg-slate-950 p-3 shadow-2xl shadow-indigo-950/60 relative flex flex-col gap-4 ring-1 ring-slate-700/50'
            : clientDisplayMode === 'TABLET'
            ? 'max-w-[840px] mx-auto w-full my-3 border-[6px] border-slate-800 rounded-[28px] bg-slate-950 p-4 shadow-2xl shadow-indigo-950/60 relative flex flex-col md:flex-row gap-5 ring-1 ring-slate-700/50'
            : clientDisplayMode === 'SKETCH'
            ? 'max-w-[1780px] w-full mx-auto flex flex-col xl:flex-row gap-5 relative'
            : 'max-w-7xl w-full mx-auto flex flex-col md:flex-row gap-6 relative'
        }>
          {/* Left Sidebar (Desktop Navigator & Camera Monitor) */}
          <aside className={`${clientDisplayMode === 'HP' ? 'w-full' : 'w-full md:w-72 shrink-0'} sticky top-20 self-start space-y-4`}>
            {clientDisplayMode === 'HP' ? (
              <div className="w-full space-y-3">
                {/* Kamera Pengawas CCTV Bar Horizontal Ringkas (Mode HP Top Bar) */}
                <div className="w-full">
                  <div className="text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5 text-cyan-400">
                      <Video className="w-3.5 h-3.5" />
                      Pengawas CCTV HP
                    </span>
                    <span className="text-[9px] font-mono text-cyan-300 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800/60">
                      HEADER BAR KAKU
                    </span>
                  </div>
                  <StudentWebcamPiP
                    attachVideoRef={attachVideoRef}
                    isCameraActive={isCameraActive}
                    isSimulated={isSimulated}
                    faceStatus={faceStatus}
                    faceMessage={faceMessage}
                    activeWarning={activeWarning}
                    onDismissWarning={dismissWarning}
                    onStartCamera={startCamera}
                    isEmbedded={true}
                    isMobileCompactBar={true}
                    fps={fps}
                    latencyMs={latencyMs}
                    isUltraLowMode={isUltraLowMode}
                    networkQuality={networkQuality}
                  />
                </div>

                {/* Question Navigator in Collapsible Accordion for HP View */}
                <details className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden group">
                  <summary className="p-3 text-xs font-bold text-slate-200 cursor-pointer flex items-center justify-between bg-slate-950/80">
                    <span className="flex items-center gap-2">
                      <ListFilter className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Daftar Nomor Soal (1 - {questions.length})</span>
                    </span>
                    <span className="text-[10px] text-indigo-300 font-mono bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
                      Soal No. {currentIndex + 1}
                    </span>
                  </summary>
                  <div className="p-3 pt-2">
                    <QuestionNavigator
                      questions={questions}
                      currentIndex={currentIndex}
                      answers={answers}
                      onSelectIndex={(idx) => setCurrentIndex(idx)}
                    />
                  </div>
                </details>
              </div>
            ) : (
              <>
                {/* Navigasi Soal */}
                <QuestionNavigator
                  questions={questions}
                  currentIndex={currentIndex}
                  answers={answers}
                  onSelectIndex={(idx) => setCurrentIndex(idx)}
                />

                {/* Kamera Pengawas CCTV (Berada di Bawah Navigasi Soal) */}
                <div className="pt-1">
                  <div className="text-[11px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-cyan-400" />
                      Kamera Pengawas CCTV
                    </span>
                    <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800/50">
                      DI BAWAH NAVIGASI
                    </span>
                  </div>
                  <StudentWebcamPiP
                    attachVideoRef={attachVideoRef}
                    isCameraActive={isCameraActive}
                    isSimulated={isSimulated}
                    faceStatus={faceStatus}
                    faceMessage={faceMessage}
                    activeWarning={activeWarning}
                    onDismissWarning={dismissWarning}
                    onStartCamera={startCamera}
                    isEmbedded={true}
                    fps={fps}
                    latencyMs={latencyMs}
                    isUltraLowMode={isUltraLowMode}
                    networkQuality={networkQuality}
                  />
                </div>
              </>
            )}
          </aside>

          {/* Mobile Navigator Drawer */}
          {isMobileNavOpen && (
            <div className="fixed inset-0 z-40 md:hidden bg-black/80 backdrop-blur-sm p-4 flex flex-col justify-end">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 max-h-[85vh] overflow-y-auto flex flex-col space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="font-bold text-white text-sm">Pilih Nomor Soal &amp; Kamera</span>
                  <button
                    onClick={() => setIsMobileNavOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <QuestionNavigator
                  questions={questions}
                  currentIndex={currentIndex}
                  answers={answers}
                  onSelectIndex={(idx) => {
                    setCurrentIndex(idx);
                    setIsMobileNavOpen(false);
                  }}
                />
                <div className="pt-2 border-t border-slate-800">
                  <div className="text-[11px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5 px-1">
                    <Video className="w-3.5 h-3.5 text-cyan-400" />
                    Kamera Pengawas CCTV (Di Bawah Navigasi)
                  </div>
                  <StudentWebcamPiP
                    attachVideoRef={attachVideoRef}
                    isCameraActive={isCameraActive}
                    isSimulated={isSimulated}
                    faceStatus={faceStatus}
                    faceMessage={faceMessage}
                    activeWarning={activeWarning}
                    onDismissWarning={dismissWarning}
                    onStartCamera={startCamera}
                    isEmbedded={true}
                    fps={fps}
                    latencyMs={latencyMs}
                    isUltraLowMode={isUltraLowMode}
                    networkQuality={networkQuality}
                  />
                </div>
              </div>
            </div>
          )}

        {/* Central Question & Answer Sheet */}
        <main
          className={`flex-1 flex flex-col transition-all duration-300 ${
            clientDisplayMode === 'SKETCH'
              ? 'bg-slate-900/90 border-2 border-sky-500/40 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-2xl shadow-sky-950/40 relative overflow-hidden ring-1 ring-sky-400/20'
              : 'bg-slate-900/60 border border-slate-800 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-xl'
          }`}
        >
          {currentQuestion ? (
            <div className="flex-1 flex flex-col">
              {/* Question Header & Doubtful Checkbox */}
              <div className="flex flex-wrap items-center justify-between pb-4 mb-4 border-b border-slate-800 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-lg bg-indigo-600/30 border border-indigo-500/50 text-indigo-300 font-mono font-bold text-sm md:text-base">
                    Soal No. {currentIndex + 1}
                  </span>
                  <span className="text-xs text-slate-400">dari {questions.length} Soal</span>

                  {/* Format TKA Badge */}
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${badgeInfo.color}`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    {badgeInfo.label}
                  </span>
                </div>

                {/* Doubtful Checkbox */}
                <button
                  type="button"
                  onClick={handleToggleDoubtful}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs md:text-sm font-semibold transition cursor-pointer ${
                    currentAnswer?.is_doubtful
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm shadow-amber-950'
                      : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Flag
                    className={`w-4 h-4 ${
                      currentAnswer?.is_doubtful ? 'fill-amber-400 text-amber-400' : ''
                    }`}
                  />
                  <span>Ragu-ragu</span>
                </button>
              </div>

              {/* Accessible Audio Player for Disabilities with Background Pre-fetching */}
              <QuestionAudioPlayer
                question={currentQuestion}
                questionNumber={currentIndex + 1}
                nextQuestion={currentIndex < questions.length - 1 ? questions[currentIndex + 1] : undefined}
                nextQuestionNumber={currentIndex < questions.length - 1 ? currentIndex + 2 : undefined}
                isOfflineMode={isSimulatedOffline}
                autoReadOnQuestionChange={autoReadOnQuestionChange}
                onToggleAutoRead={setAutoReadOnQuestionChange}
                isAudioActive={isAudioActive}
                onAudioActiveChange={setIsAudioActive}
              />

              {/* Question Text & Stimulus Image with dynamic positioning */}
              <QuestionStimulusView
                questionText={currentQuestion.question_text}
                imageUrl={currentQuestion.image_url}
                position={currentQuestion.image_position || 'TOP'}
                alignment={currentQuestion.image_alignment || 'left'}
                size={currentQuestion.image_size || 'md'}
                onImageClick={(url) => setPreviewImage(url)}
                className="mb-6"
              />

              {/* ============================================================== */}
              {/* RENDER KHUSUS BERDASARKAN BENTUK SOAL TKA */}
              {/* ============================================================== */}

              {/* 1. FORMAT: PG SEDERHANA (Pilihan Tunggal A s.d. D Saja) */}
              {currentType === 'PG_SEDERHANA' && (
                <div className="space-y-3 my-4">
                  {(['A', 'B', 'C', 'D'] as OptionKey[]).map((optKey) => {
                    const optField = `option_${optKey.toLowerCase()}` as keyof Question;
                    const optImageField = `option_${optKey.toLowerCase()}_image` as keyof Question;
                    const optText = (currentQuestion[optField] as string) || '';
                    const optImage = (currentQuestion[optImageField] as string) || '';

                    if (!optText && !optImage) return null;
                    const isSelected = currentAnswer?.selected_option === optKey;

                    return (
                      <label
                        key={optKey}
                        onClick={() => handleSelectOption(optKey)}
                        className={`flex items-start gap-3 p-3.5 md:p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500 shadow-md shadow-indigo-950/30'
                            : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold font-mono text-xs md:text-sm shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-indigo-600 text-white shadow'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {optKey}
                        </div>
                        <div className="flex-1 text-sm md:text-base text-slate-200 pt-0.5">
                          <MathRenderer content={optText} />
                          {optImage && (
                            <img
                              src={optImage}
                              alt={`Opsi ${optKey}`}
                              className="mt-2 max-h-36 rounded-lg border border-slate-800"
                            />
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* 2. FORMAT: PG KOMPLEKS (Multiple Choice Checkbox) */}
              {currentType === 'PG_KOMPLEKS' && (
                <div className="space-y-3 my-4">
                  <div className="text-xs text-purple-300 bg-purple-950/30 border border-purple-800/50 p-2.5 rounded-xl mb-3 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Petunjuk: Anda dapat memilih lebih dari satu jawaban yang benar.</span>
                  </div>

                  {(currentQuestion.complex_options || []).map((opt) => {
                    const selectedList = currentAnswer?.selected_complex_options || [];
                    const isChecked = selectedList.includes(opt.key);

                    return (
                      <div
                        key={opt.key}
                        onClick={() => handleToggleComplexOption(opt.key)}
                        className={`flex items-start gap-3 p-3.5 md:p-4 rounded-2xl border transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-purple-600/20 border-purple-500 ring-1 ring-purple-500 shadow-md'
                            : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/40'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors border ${
                            isChecked
                              ? 'bg-purple-600 text-white border-purple-400'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {isChecked ? '✓' : opt.key}
                        </div>
                        <div className="flex-1 text-sm md:text-base text-slate-200 pt-0.5">
                          <MathRenderer content={opt.text} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3. FORMAT: PG KATEGORI (Tabel Pernyataan Benar / Salah, Sesuai / Tidak Sesuai, atau Kustom) */}
              {currentType === 'PG_KATEGORI' && (() => {
                const posLabel = currentQuestion.category_positive_label || 'Benar';
                const negLabel = currentQuestion.category_negative_label || 'Salah';

                return (
                  <div className="my-4 space-y-3">
                    <div className="text-xs text-sky-300 bg-sky-950/30 border border-sky-800/50 p-2.5 rounded-xl mb-3 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>
                        Petunjuk: Tentukan nilai <strong>{posLabel}</strong> atau <strong>{negLabel}</strong> untuk setiap pernyataan di bawah.
                      </span>
                    </div>

                    <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950/60">
                      <table className="w-full text-left text-xs md:text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                            <th className="p-3 w-12 text-center">No</th>
                            <th className="p-3">Pernyataan</th>
                            <th className="p-3 w-32 text-center text-emerald-400 uppercase font-bold tracking-wider">
                              {posLabel}
                            </th>
                            <th className="p-3 w-32 text-center text-rose-400 uppercase font-bold tracking-wider">
                              {negLabel}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-200">
                          {(currentQuestion.category_statements || []).map((st, i) => {
                            const userVal = currentAnswer?.category_answers?.[st.id];
                            const isPosSelected = isCategoryAnswerCorrect(userVal, posLabel, posLabel, negLabel);
                            const isNegSelected = isCategoryAnswerCorrect(userVal, negLabel, posLabel, negLabel);

                            return (
                              <tr key={st.id} className="hover:bg-slate-800/20">
                                <td className="p-3 text-center font-mono font-bold text-slate-400">
                                  {i + 1}
                                </td>
                                <td className="p-3 leading-relaxed">
                                  <MathRenderer content={st.statement} />
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleSelectCategory(st.id, posLabel)}
                                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer border ${
                                      isPosSelected
                                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                                        : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 border-slate-700'
                                    }`}
                                  >
                                    {isPosSelected && '✓ '}{posLabel}
                                  </button>
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleSelectCategory(st.id, negLabel)}
                                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer border ${
                                      isNegSelected
                                        ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-950'
                                        : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 border-slate-700'
                                    }`}
                                  >
                                    {isNegSelected && '✓ '}{negLabel}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* 4. FORMAT: PG MENJODOHKAN (Model Menghubungkan dengan Menarik Garis) */}
              {currentType === 'PG_MENJODOHKAN' && (
                <MatchingLineConnector
                  premises={currentQuestion.matching_premises || []}
                  targets={currentQuestion.matching_targets || []}
                  answers={currentAnswer?.matching_answers || {}}
                  onChange={handleSelectMatching}
                  onDisconnect={handleDisconnectMatching}
                  onResetAll={handleResetMatchingAll}
                />
              )}

              {/* 5. FORMAT: URAIAN ANALISIS (Pemecahan Masalah) */}
              {currentType === 'URAIAN_ANALISIS' && (
                <div className="my-4 space-y-4">
                  {/* Guidelines Box */}
                  <div className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-4 text-xs space-y-2">
                    <div className="font-bold text-rose-300 flex items-center gap-2">
                      <FileEdit className="w-4 h-4 text-rose-400" />
                      Kriteria & Rubrik Penilaian Uraian Analisis:
                    </div>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                      <li><strong>Kemampuan Bernalar:</strong> Kemukakan konsep matematika/sains yang relevan.</li>
                      <li><strong>Argumen Logis:</strong> Jelaskan alasan di balik setiap langkah atau keputusan yang diambil.</li>
                      <li><strong>Langkah Sistematis:</strong> Tuliskan urutan penyelesaian matematis dan satuan yang benar secara runtut.</li>
                    </ul>
                  </div>

                  {/* Math Helper Buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap bg-slate-950/80 p-2 rounded-xl border border-slate-800 text-[11px]">
                    <span className="text-slate-400 font-semibold px-1">Sisipkan Simbol:</span>
                    {['$x^2$', '$\\sqrt{x}$', '$\\frac{a}{b}$', '$\\pi$', '$\\pm$', '$\\approx$', '$\\le$', '$\\ge$'].map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => {
                          const currentText = currentAnswer?.essay_answer || '';
                          handleChangeEssay(currentText + ' ' + sym + ' ');
                        }}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 font-mono transition cursor-pointer"
                      >
                        {sym.replace(/\$/g, '')}
                      </button>
                    ))}
                  </div>

                  {/* Textarea for Student Essay */}
                  <div>
                    <textarea
                      rows={8}
                      placeholder="Tuliskan analisis, argumen, dan langkah-langkah penyelesaian masalah Anda di sini..."
                      value={currentAnswer?.essay_answer || ''}
                      onChange={(e) => handleChangeEssay(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-2xl p-4 text-xs md:text-sm text-slate-100 placeholder:text-slate-600 outline-none leading-relaxed transition font-sans"
                    />
                    <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1.5 px-1">
                      <span>Gunakan kalimat runtut dan jelas</span>
                      <span>
                        {(currentAnswer?.essay_answer || '').trim().split(/\s+/).filter(Boolean).length} Kata • {(currentAnswer?.essay_answer || '').length} Karakter
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Action Bar */}
              <div className="mt-auto pt-6 border-t border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className={`px-4 py-2.5 rounded-xl border text-xs md:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                    currentIndex === 0
                      ? 'border-slate-800 text-slate-600 cursor-not-allowed opacity-50'
                      : 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </button>

                <div className="text-xs text-slate-400 font-mono">
                  {currentIndex + 1} / {questions.length}
                </div>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs md:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-indigo-950/40"
                    title={`Lanjut ke Soal No. ${currentIndex + 2} (Audio telah di-prefetch untuk playback instan)`}
                  >
                    Selanjutnya
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs md:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-950/40"
                  >
                    Kirim Jawaban
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Tidak ada soal tersedia.
            </div>
          )}
        </main>

        {/* Right Column: Inline Split-Screen Modern Sketchpad Studio */}
        {clientDisplayMode === 'SKETCH' && (
          <aside className="w-full xl:w-[620px] 2xl:w-[720px] shrink-0 sticky top-20 h-[calc(100vh-6.5rem)] min-h-[580px] hidden md:flex flex-col">
            <ModernSketchModal
              isOpen={true}
              onClose={() => setClientDisplayMode('BROWSER')}
              questionNumber={currentIndex + 1}
              questionText={currentQuestion?.question_text}
              isInlineSplit={true}
            />
          </aside>
        )}
        </div>
      </div>

      {/* Confirmation Submit Modal */}
      <ConfirmSubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirm={() => {
          setIsSubmitModalOpen(false);
          handleSubmitExam('NORMAL');
        }}
        answeredCount={answeredCount}
        doubtfulCount={doubtfulCount}
        unansweredCount={unansweredCount}
        totalQuestions={questions.length}
        remainingSeconds={remainingSeconds}
      />

      {/* Floating Modern Sketch FAB (Quick Access in Non-Split Mode) */}
      {clientDisplayMode !== 'SKETCH' && (
        <button
          type="button"
          onClick={() => setIsSketchModalOpen(true)}
          className="fixed bottom-6 right-6 z-30 px-4 py-3 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 text-white shadow-2xl shadow-sky-950/80 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2.5 group border border-sky-300/40"
          title="Buka Papan Coretan Digital & Rumus (Modern Sketch)"
        >
          <div className="p-1.5 rounded-xl bg-white/20 backdrop-blur-sm group-hover:rotate-12 transition-transform">
            <Pencil className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
              <span>Modern Sketch</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[10px] text-sky-100/80 font-mono">Papan Coretan</div>
          </div>
        </button>
      )}

      {/* Floating / Pop-out Modern Sketch Modal */}
      <ModernSketchModal
        isOpen={isSketchModalOpen && clientDisplayMode !== 'SKETCH'}
        onClose={() => setIsSketchModalOpen(false)}
        questionNumber={currentIndex + 1}
        questionText={currentQuestion?.question_text}
        isInlineSplit={false}
      />

      {/* Image Zoom Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Perbesar Stimulus"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl"
          />
        </div>
      )}
    </div>
  );
};
