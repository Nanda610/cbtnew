import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Cpu,
  FileCheck,
  FileText,
  GraduationCap,
  Layers,
  RefreshCw,
  Sliders,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  CognitiveLevel,
  Exam,
  STANDARD_SMP_CLASS_LEVELS,
  formatTargetClassesLabel,
  normalizeTargetClasses,
  toAiGradeLevelLabel,
} from '@/src/types/cbt.ts';
import {
  buildTkaTypeSchedule,
  getKemendikdasmenCurriculumContext,
  getLksTopicSuggestions,
  keepDistinctQuestions,
  type TkaMultipleChoiceType,
} from '@/src/lib/kemendikdasmenCurriculum.ts';
import {
  generateOfflineBatchQuestionsClient,
  getEmbeddedStandaloneSnapshot,
} from '@/src/lib/offlineEngine.ts';
import { ClassTargetSelector } from './ClassTargetSelector.tsx';
import type { GeneratedAiQuestionData } from './AiQuestionStudioColumn.tsx';

interface SmartTkaGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  exams: Exam[];
  selectedExamId: string;
  defaultTargetClasses?: string[];
  availableClasses?: string[];
  existingQuestionCountByExam?: Record<string, number>;
  onQuestionsGenerated: (examId: string, createdQuestions: GeneratedAiQuestionData[]) => void;
}

const PRESET_COUNTS = [3, 5, 10, 15, 20, 25, 30];

const TKA_TYPE_META: Array<{
  id: TkaMultipleChoiceType;
  label: string;
  shortLabel: string;
  desc: string;
  badgeClass: string;
}> = [
  {
    id: 'PG_SEDERHANA',
    label: 'PG Sederhana',
    shortLabel: 'PG Sederhana',
    desc: 'Pilihan A s.d. D dengan 1 kunci jawaban tepat',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  },
  {
    id: 'PG_KOMPLEKS',
    label: 'PG Kompleks',
    shortLabel: 'PG Kompleks',
    desc: 'Beberapa pernyataan dengan lebih dari 1 jawaban benar',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  },
  {
    id: 'PG_KATEGORI',
    label: 'PG Benar–Salah',
    shortLabel: 'PG Benar-Salah',
    desc: 'Tabel pernyataan terstruktur bernilai Benar atau Salah',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
];

export const SmartTkaGeneratorModal: React.FC<SmartTkaGeneratorModalProps> = ({
  isOpen,
  onClose,
  exams,
  selectedExamId,
  defaultTargetClasses,
  availableClasses = [...STANDARD_SMP_CLASS_LEVELS],
  existingQuestionCountByExam = {},
  onQuestionsGenerated,
}) => {
  const [examId, setExamId] = useState<string>(selectedExamId || exams[0]?.id || '');
  const [targetClasses, setTargetClasses] = useState<string[]>(() =>
    normalizeTargetClasses(defaultTargetClasses)
  );
  const [topic, setTopic] = useState<string>('');
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [selectedTkaTypes, setSelectedTkaTypes] = useState<TkaMultipleChoiceType[]>([
    'PG_SEDERHANA',
    'PG_KOMPLEKS',
    'PG_KATEGORI',
  ]);
  const [cognitiveMode, setCognitiveMode] = useState<CognitiveLevel | 'AUTO_MIX'>('AUTO_MIX');
  const [imagePreference, setImagePreference] = useState<'auto' | 'required' | 'none'>('auto');
  const [customInstruction, setCustomInstruction] = useState<string>('');

  const isStandaloneOrOffline =
    Boolean(getEmbeddedStandaloneSnapshot()) ||
    (typeof navigator !== 'undefined' && !navigator.onLine);
  const [preferOfflineLks, setPreferOfflineLks] = useState<boolean>(isStandaloneOrOffline);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [canOfferOfflineFallback, setCanOfferOfflineFallback] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{
    questions: GeneratedAiQuestionData[];
    summary: {
      total: number;
      pg_sederhana: number;
      pg_kompleks: number;
      pg_kategori: number;
    };
    sourceMode: 'gemini-ai' | 'offline-lks';
    savedExamName: string;
    savedClassLabel: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const initialExamId = selectedExamId || exams[0]?.id || '';
    const initialExam = exams.find((e) => e.id === initialExamId);
    setExamId(initialExamId);
    setTargetClasses(
      normalizeTargetClasses(
        defaultTargetClasses && defaultTargetClasses[0] !== 'ALL'
          ? defaultTargetClasses
          : initialExam?.target_classes
      )
    );
    setTopic('');
    setErrorMessage('');
    setCanOfferOfflineFallback(false);
    setGeneratedResult(null);
  }, [isOpen, selectedExamId, defaultTargetClasses, exams]);

  const activeExam = useMemo(
    () => exams.find((e) => e.id === examId) || exams[0],
    [exams, examId]
  );

  const subjectName = activeExam?.subject_name || 'Matematika';

  const handleExamChange = (newExamId: string) => {
    setExamId(newExamId);
    const chosen = exams.find((e) => e.id === newExamId);
    if (chosen) {
      setTargetClasses(normalizeTargetClasses(chosen.target_classes));
    }
    setTopic('');
    setGeneratedResult(null);
    setErrorMessage('');
  };

  const toggleTkaType = (type: TkaMultipleChoiceType) => {
    setSelectedTkaTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev; // Keep at least 1 active type
        return prev.filter((item) => item !== type);
      }
      return [...prev, type];
    });
  };

  const plannedSchedule = useMemo(
    () => buildTkaTypeSchedule(questionCount, selectedTkaTypes),
    [questionCount, selectedTkaTypes]
  );

  const plannedCounts = useMemo(
    () => ({
      pg_sederhana: plannedSchedule.filter((t) => t === 'PG_SEDERHANA').length,
      pg_kompleks: plannedSchedule.filter((t) => t === 'PG_KOMPLEKS').length,
      pg_kategori: plannedSchedule.filter((t) => t === 'PG_KATEGORI').length,
    }),
    [plannedSchedule]
  );

  const suggestions = useMemo(
    () => getLksTopicSuggestions(subjectName, targetClasses),
    [subjectName, targetClasses]
  );

  const curriculumContext = useMemo(
    () =>
      getKemendikdasmenCurriculumContext(
        subjectName,
        targetClasses,
        toAiGradeLevelLabel(targetClasses),
        topic
      ),
    [subjectName, targetClasses, topic]
  );

  if (!isOpen) return null;

  const commitBatchResult = (
    questionsList: GeneratedAiQuestionData[],
    summary: {
      total: number;
      pg_sederhana: number;
      pg_kompleks: number;
      pg_kategori: number;
    },
    sourceMode: 'gemini-ai' | 'offline-lks'
  ) => {
    const normalizedClasses = normalizeTargetClasses(targetClasses);
    const stamped = keepDistinctQuestions(
      questionsList.map((item) => ({
        ...item,
        target_classes: normalizeTargetClasses(item.target_classes || normalizedClasses),
      }))
    );
    onQuestionsGenerated(activeExam?.id || examId, stamped);
    setGeneratedResult({
      questions: stamped,
      summary,
      sourceMode,
      savedExamName: subjectName,
      savedClassLabel: formatTargetClassesLabel(normalizedClasses),
    });
  };

  const runOfflineBatch = () => {
    const normalizedClasses = normalizeTargetClasses(targetClasses);
    const offlineQuestions = generateOfflineBatchQuestionsClient({
      subjectName,
      topic: topic.trim() || undefined,
      targetClasses: normalizedClasses,
      gradeLevel: toAiGradeLevelLabel(normalizedClasses),
      questionCount: Math.max(1, Math.round(questionCount) || 5),
      tkaTypes: selectedTkaTypes,
      cognitiveLevel: cognitiveMode,
      includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
    }) as GeneratedAiQuestionData[];

    setErrorMessage('');
    setCanOfferOfflineFallback(false);
    commitBatchResult(
      offlineQuestions,
      {
        total: offlineQuestions.length,
        pg_sederhana: offlineQuestions.filter((q) => q.question_type === 'PG_SEDERHANA').length,
        pg_kompleks: offlineQuestions.filter((q) => q.question_type === 'PG_KOMPLEKS').length,
        pg_kategori: offlineQuestions.filter((q) => q.question_type === 'PG_KATEGORI').length,
      },
      'offline-lks'
    );
  };

  const handleGenerateAndSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeExam && !examId) return;

    const safeCount = Math.max(1, Math.round(Number(questionCount) || 5));
    setQuestionCount(safeCount);
    setIsGenerating(true);
    setErrorMessage('');
    setCanOfferOfflineFallback(false);
    setGeneratedResult(null);

    const normalizedClasses = normalizeTargetClasses(targetClasses);
    const gradeLevelLabel = toAiGradeLevelLabel(normalizedClasses);

    try {
      const shouldUseOffline =
        preferOfflineLks ||
        Boolean(getEmbeddedStandaloneSnapshot()) ||
        (typeof navigator !== 'undefined' && !navigator.onLine);

      if (shouldUseOffline) {
        runOfflineBatch();
        return;
      }

      const response = await fetch('/api/generate-batch-questions-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName,
          topic: topic.trim() || undefined,
          gradeLevel: gradeLevelLabel,
          targetClasses: normalizedClasses,
          questionCount: safeCount,
          tkaTypes: selectedTkaTypes,
          cognitiveLevel: cognitiveMode,
          includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
          customInstruction: customInstruction.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server merespons dengan status ${response.status}`);
      }

      const data = await response.json();

      if (!data.is_relevant) {
        setErrorMessage(
          data.rejection_reason ||
            `Topik yang dimasukkan tidak relevan dengan mata pelajaran ${subjectName} untuk ${curriculumContext.targetGradeSummary}.`
        );
        setCanOfferOfflineFallback(false);
        return;
      }

      const createdList: GeneratedAiQuestionData[] = Array.isArray(data.questions)
        ? data.questions
        : [];
      if (createdList.length === 0) {
        throw new Error('Generator tidak mengembalikan butir soal.');
      }

      commitBatchResult(
        createdList,
        data.summary || {
          total: createdList.length,
          pg_sederhana: createdList.filter((q) => q.question_type === 'PG_SEDERHANA').length,
          pg_kompleks: createdList.filter((q) => q.question_type === 'PG_KOMPLEKS').length,
          pg_kategori: createdList.filter((q) => q.question_type === 'PG_KATEGORI').length,
        },
        data.source_mode || 'gemini-ai'
      );
    } catch (err: any) {
      try {
        runOfflineBatch();
        return;
      } catch {
        setErrorMessage(
          err?.message ||
            'Gagal menghubungi layanan Generator TKA AI di server. Anda dapat mencoba ulang atau memakai Generator LKS Offline.'
        );
        setCanOfferOfflineFallback(true);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  Generator Soal TKA Cerdas (Langsung ke Bank Soal)
                </h3>
                <button
                  type="button"
                  onClick={() => setPreferOfflineLks((v) => !v)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border flex items-center gap-1 transition cursor-pointer ${
                    preferOfflineLks
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {preferOfflineLks ? (
                    <>
                      <WifiOff className="w-3 h-3" />
                      <span>Mode LKS Offline</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3 h-3" />
                      <span>AI Kemendikdasmen</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Otomatis menyusun paket Pilihan Ganda standar TKA (PG Sederhana, PG Kompleks, PG Benar–Salah) sesuai mapel &amp; kelas yang dipilih.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          <form id="smart-tka-generator-form" onSubmit={handleGenerateAndSave} className="space-y-4">
            {/* Step 1: Target Mata Pelajaran & Kelas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                <label className="text-xs font-bold text-slate-200 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-400" />
                    <span>Mata Pelajaran Ujian</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {existingQuestionCountByExam[activeExam?.id || ''] ?? 0} soal ada
                  </span>
                </label>
                <select
                  value={activeExam?.id || examId}
                  onChange={(e) => handleExamChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-white font-bold outline-none cursor-pointer"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.subject_name} — {ex.title}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Materi dikunci ke silabus resmi <strong className="text-indigo-300">{subjectName}</strong> Kemendikdasmen terbaru.
                </p>
              </div>

              <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5">
                <ClassTargetSelector
                  value={targetClasses}
                  onChange={setTargetClasses}
                  availableClasses={availableClasses}
                  label="Kelas Target yang Diujikan (Otomatis Mengunci Bab LKS)"
                  helperText="Soal hanya mengambil materi yang diajarkan pada kelas terpilih."
                  compact
                />
              </div>
            </div>

            {/* Active Curriculum Summary Banner */}
            <div className="p-3 rounded-2xl bg-indigo-950/35 border border-indigo-800/40 text-xs text-indigo-200 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div className="space-y-1 leading-snug">
                <div>
                  Fokus Otomatis: <strong className="text-white">{subjectName}</strong> •{' '}
                  <strong className="text-cyan-300">{curriculumContext.targetGradeSummary}</strong>
                </div>
                <div className="text-[11px] text-indigo-300/85">
                  {curriculumContext.lksPedagogyNotes}
                </div>
              </div>
            </div>

            {/* Step 2: Jumlah Soal & Komposisi TKA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Jumlah Soal */}
              <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    <span>Jumlah Soal Dibuat</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={questionCount}
                      onChange={(e) =>
                        setQuestionCount(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-16 bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-lg px-2 py-1 text-center text-xs font-extrabold text-white outline-none font-mono"
                    />
                    <span className="text-[11px] text-slate-400">butir</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {PRESET_COUNTS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer font-mono ${
                        questionCount === num
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-950'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">
                  Pilih jumlah cepat atau ketik angka 1 s.d. 40 soal sekaligus.
                </p>
              </div>

              {/* Komposisi Pilihan Ganda Standar TKA */}
              <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-cyan-400" />
                    <span>Komposisi Pilihan Ganda Standar TKA</span>
                  </label>
                  <span className="text-[10px] font-mono text-cyan-300">
                    Total terdistribusi: {plannedSchedule.length} soal
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {TKA_TYPE_META.map((item) => {
                    const active = selectedTkaTypes.includes(item.id);
                    const countForType =
                      item.id === 'PG_SEDERHANA'
                        ? plannedCounts.pg_sederhana
                        : item.id === 'PG_KOMPLEKS'
                        ? plannedCounts.pg_kompleks
                        : plannedCounts.pg_kategori;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleTkaType(item.id)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                          active
                            ? 'bg-slate-900 border-indigo-500/60 shadow-md'
                            : 'bg-slate-950/60 border-slate-800 opacity-55 hover:opacity-85'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white">{item.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              active
                                ? item.badgeClass
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {countForType} soal
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 leading-snug">
                          {item.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3: Fokus Materi LKS & Pengaturan Lanjutan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  Fokus Topik / Bab LKS (Opsional — kosongkan untuk sebaran seluruh bab kelas)
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={`Otomatis merata di bab ${subjectName} (${formatTargetClassesLabel(targetClasses)})`}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                />
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400">Bab LKS:</span>
                  {suggestions.slice(0, 4).map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setTopic(sug.replace(/^\[Kls \d\]\s*/, ''))}
                      className="px-2 py-0.5 rounded-lg bg-slate-950 hover:bg-indigo-950 text-slate-300 hover:text-indigo-300 border border-slate-800 hover:border-indigo-700/60 text-[10px] transition cursor-pointer truncate max-w-[200px]"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 space-y-2">
                <label className="block text-xs font-bold text-slate-200">Level Kognitif TKA</label>
                <select
                  value={cognitiveMode}
                  onChange={(e) => setCognitiveMode(e.target.value as CognitiveLevel | 'AUTO_MIX')}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-white font-semibold outline-none cursor-pointer"
                >
                  <option value="AUTO_MIX">Campuran TKA (C2, C3, C4)</option>
                  <option value="C2_MEMAHAMI">C2. Memahami (Konseptual)</option>
                  <option value="C3_MENGAPLIKASI">C3. Menerapkan (Prosedural)</option>
                  <option value="C4_MENGANALISIS">C4. Menganalisis (HOTS)</option>
                  <option value="C5_MENGEVALUASI">C5. Mengevaluasi (Kritis)</option>
                </select>
              </div>

              <div className="lg:col-span-3 space-y-2">
                <label className="block text-xs font-bold text-slate-200">Stimulus Gambar / SVG</label>
                <select
                  value={imagePreference}
                  onChange={(e) => setImagePreference(e.target.value as 'auto' | 'required' | 'none')}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-white font-semibold outline-none cursor-pointer"
                >
                  <option value="auto">Otomatis Sesuai Materi</option>
                  <option value="required">Sertakan Diagram/Gambar</option>
                  <option value="none">Teks Murni (Tanpa Gambar)</option>
                </select>
              </div>
            </div>

            <div>
              <input
                type="text"
                value={customInstruction}
                onChange={(e) => setCustomInstruction(e.target.value)}
                placeholder="Catatan tambahan guru (opsional), misal: sertakan soal cerita numerasi atau teks dialog pendek..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none"
              />
            </div>
          </form>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <div>
                  <span className="font-bold block text-rose-300">
                    {canOfferOfflineFallback ? 'Kendala Koneksi Generator Server:' : 'Validasi Materi:'}
                  </span>
                  <span>{errorMessage}</span>
                </div>
                {canOfferOfflineFallback && (
                  <button
                    type="button"
                    onClick={runOfflineBatch}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] transition cursor-pointer"
                  >
                    Buat {questionCount} Soal dengan Generator LKS Offline
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Success Result Summary & Generated Items Preview */}
          {generatedResult && (
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 space-y-3 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-800/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <h4 className="text-sm font-extrabold text-white">
                      {generatedResult.summary.total} Soal TKA Berhasil Dibuat &amp; Disimpan ke Bank Soal!
                    </h4>
                    <p className="text-[11px] text-emerald-200/85">
                      Mapel: <strong>{generatedResult.savedExamName}</strong> • Target Kelas:{' '}
                      <strong>{generatedResult.savedClassLabel}</strong> • Sumber:{' '}
                      {generatedResult.sourceMode === 'gemini-ai'
                        ? 'AI Kemendikdasmen'
                        : 'Generator LKS Offline'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold">
                  {generatedResult.summary.pg_sederhana > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/25 text-indigo-200 border border-indigo-500/40">
                      PG Sederhana: {generatedResult.summary.pg_sederhana}
                    </span>
                  )}
                  {generatedResult.summary.pg_kompleks > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/25 text-purple-200 border border-purple-500/40">
                      PG Kompleks: {generatedResult.summary.pg_kompleks}
                    </span>
                  )}
                  {generatedResult.summary.pg_kategori > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-sky-500/25 text-sky-200 border border-sky-500/40">
                      PG Benar-Salah: {generatedResult.summary.pg_kategori}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {generatedResult.questions.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono font-bold text-[10px]">
                          #{idx + 1}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            item.question_type === 'PG_SEDERHANA'
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                              : item.question_type === 'PG_KOMPLEKS'
                              ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                              : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                          }`}
                        >
                          {item.question_type === 'PG_KATEGORI'
                            ? 'PG Benar-Salah'
                            : item.question_type === 'PG_KOMPLEKS'
                            ? 'PG Kompleks'
                            : 'PG Sederhana'}
                        </span>
                        <span className="text-[10px] text-cyan-300 font-semibold truncate max-w-[260px]">
                          {item.topic}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.cognitive_level}
                      </span>
                    </div>
                    <p className="text-slate-200 line-clamp-2 leading-relaxed">
                      {item.question_text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="text-[11px] text-slate-400">
            Rencana: <strong className="text-white">{plannedCounts.pg_sederhana}</strong> PG Sederhana •{' '}
            <strong className="text-white">{plannedCounts.pg_kompleks}</strong> PG Kompleks •{' '}
            <strong className="text-white">{plannedCounts.pg_kategori}</strong> PG Benar–Salah
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer transition"
            >
              {generatedResult ? 'Lihat di Bank Soal' : 'Batal'}
            </button>

            <button
              type="submit"
              form="smart-tka-generator-form"
              disabled={isGenerating}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-cyan-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-indigo-950/50 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Menyusun {questionCount} Soal TKA...</span>
                </>
              ) : (
                <>
                  {generatedResult ? (
                    <Cpu className="w-4 h-4" />
                  ) : (
                    <FileCheck className="w-4 h-4" />
                  )}
                  <span>
                    {generatedResult
                      ? `Buat ${questionCount} Soal Lagi`
                      : `Buat & Simpan ${questionCount} Soal TKA`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
