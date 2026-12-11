import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Save,
  Check,
  Info,
  Wifi,
  WifiOff,
  GraduationCap,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import {
  QuestionType,
  CognitiveLevel,
  STANDARD_SMP_CLASS_LEVELS,
  normalizeTargetClasses,
  formatTargetClassesLabel,
  toAiGradeLevelLabel,
} from '@/src/types/cbt.ts';
import {
  generateOfflineQuestionClient,
  generateOfflineBatchQuestionsClient,
  getEmbeddedStandaloneSnapshot,
} from '@/src/lib/offlineEngine.ts';
import {
  getLksTopicSuggestions,
  getKemendikdasmenCurriculumContext,
} from '@/src/lib/kemendikdasmenCurriculum.ts';
import { ClassTargetSelector } from './ClassTargetSelector.tsx';

export interface GeneratedAiQuestionData {
  success: boolean;
  is_relevant: boolean;
  rejection_reason?: string;
  subject_match: string;
  topic: string;
  question_type: QuestionType;
  cognitive_level: CognitiveLevel;
  score_weight: number;
  question_text: string;
  has_image: boolean;
  image_url?: string;
  image_position?: 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT';
  image_alignment?: 'left' | 'center' | 'right';
  image_size?: 'sm' | 'md' | 'lg' | 'full';

  // PG Sederhana (Hanya A s.d. D)
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  correct_answer?: 'A' | 'B' | 'C' | 'D';

  // PG Kompleks
  complex_options?: Array<{ key: string; text: string }>;
  correct_complex_answers?: string[];

  // PG Kategori
  category_statements?: Array<{ id: string; statement: string; correct_value: string }>;
  category_positive_label?: string;
  category_negative_label?: string;

  // Menjodohkan
  matching_premises?: Array<{ id: string; premise: string; correct_match_id: string }>;
  matching_targets?: Array<{ id: string; target: string }>;

  // Uraian
  essay_rubric?: {
    guidelines: string[];
    sample_answer: string;
  };

  target_classes?: string[];
  source_mode?: 'gemini-ai' | 'offline-lks';
  explanation: string;
}

interface AiQuestionStudioColumnProps {
  subjectName: string;
  initialQuestionType?: QuestionType;
  availableClasses?: string[];
  defaultTargetClasses?: string[];
  onApplyToForm: (data: GeneratedAiQuestionData) => void;
  onSaveDirectlyToExam?: (data: GeneratedAiQuestionData) => void;
  onSaveBatchToExam?: (items: GeneratedAiQuestionData[]) => void;
  className?: string;
}

export const AiQuestionStudioColumn: React.FC<AiQuestionStudioColumnProps> = ({
  subjectName,
  initialQuestionType = 'PG_SEDERHANA',
  availableClasses = [...STANDARD_SMP_CLASS_LEVELS],
  defaultTargetClasses,
  onApplyToForm,
  onSaveDirectlyToExam,
  onSaveBatchToExam,
  className = '',
}) => {
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(1);
  const [qType, setQType] = useState<QuestionType>(initialQuestionType);
  const [cognitiveLevel, setQCognitiveLevel] = useState<CognitiveLevel>('C3_MENGAPLIKASI');
  const [targetClasses, setTargetClasses] = useState<string[]>(() =>
    normalizeTargetClasses(defaultTargetClasses)
  );
  const [imagePreference, setImagePreference] = useState<'auto' | 'required' | 'none'>('auto');
  const [customInstruction, setCustomInstruction] = useState('');

  const isStandaloneOrBrowserOffline =
    Boolean(getEmbeddedStandaloneSnapshot()) ||
    (typeof navigator !== 'undefined' && !navigator.onLine);
  const [preferOfflineLks, setPreferOfflineLks] = useState<boolean>(isStandaloneOrBrowserOffline);

  React.useEffect(() => {
    setTargetClasses(normalizeTargetClasses(defaultTargetClasses));
  }, [defaultTargetClasses]);

  // Generation status
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [canOfferOfflineFallback, setCanOfferOfflineFallback] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<GeneratedAiQuestionData | null>(null);
  const [lastGeneratedBatch, setLastGeneratedBatch] = useState<GeneratedAiQuestionData[]>([]);
  const [appliedNotice, setAppliedNotice] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Class- and subject-aware Kemendikdasmen LKS topic suggestions & syllabus summary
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

  const runOfflineLksGeneration = () => {
    const normalizedClasses = normalizeTargetClasses(targetClasses);
    const gradeLevelLabel = toAiGradeLevelLabel(normalizedClasses);

    if (questionCount > 1) {
      const batch = generateOfflineBatchQuestionsClient({
        subjectName,
        topic: topic.trim() || undefined,
        targetClasses: normalizedClasses,
        gradeLevel: gradeLevelLabel,
        questionCount,
        tkaTypes: ['PG_SEDERHANA', 'PG_KOMPLEKS', 'PG_KATEGORI'],
        cognitiveLevel: 'AUTO_MIX',
        includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
      }) as GeneratedAiQuestionData[];
      setErrorMessage('');
      setCanOfferOfflineFallback(false);
      setLastGenerated(null);
      setLastGeneratedBatch(
        batch.map((item) => ({
          ...item,
          target_classes: normalizedClasses,
          source_mode: 'offline-lks',
        }))
      );
      return;
    }

    const localData = generateOfflineQuestionClient({
      subjectName,
      topic: topic.trim() || undefined,
      questionType: qType,
      cognitiveLevel,
      includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
      customInstruction: customInstruction.trim() || undefined,
      gradeLevel: gradeLevelLabel,
      targetClasses: normalizedClasses,
    });
    if (!localData.is_relevant) {
      setErrorMessage(
        localData.rejection_reason ||
          `Topik yang dimasukkan tidak relevan dengan mata pelajaran ${subjectName}.`
      );
      setCanOfferOfflineFallback(false);
      setLastGenerated(null);
      setLastGeneratedBatch([]);
    } else {
      setErrorMessage('');
      setCanOfferOfflineFallback(false);
      setLastGeneratedBatch([]);
      setLastGenerated({
        ...(localData as GeneratedAiQuestionData),
        target_classes: normalizedClasses,
        source_mode: 'offline-lks',
      });
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    setErrorMessage('');
    setCanOfferOfflineFallback(false);
    setAppliedNotice(false);
    setSavedNotice(false);

    const normalizedClasses = normalizeTargetClasses(targetClasses);
    const gradeLevelLabel = toAiGradeLevelLabel(normalizedClasses);

    try {
      const shouldUseOffline =
        preferOfflineLks ||
        Boolean(getEmbeddedStandaloneSnapshot()) ||
        (typeof navigator !== 'undefined' && !navigator.onLine);

      if (shouldUseOffline) {
        runOfflineLksGeneration();
        return;
      }

      if (questionCount > 1) {
        const response = await fetch('/api/generate-batch-questions-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectName,
            topic: topic.trim() || undefined,
            gradeLevel: gradeLevelLabel,
            targetClasses: normalizedClasses,
            questionCount,
            tkaTypes: ['PG_SEDERHANA', 'PG_KOMPLEKS', 'PG_KATEGORI'],
            cognitiveLevel: 'AUTO_MIX',
            includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
            customInstruction: customInstruction.trim() || undefined,
          }),
        });

        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson.error || `Server merespons dengan status ${response.status}`);
        }

        const batchData = await response.json();
        if (!batchData.is_relevant) {
          setErrorMessage(
            batchData.rejection_reason ||
              `Topik yang dimasukkan tidak relevan dengan mata pelajaran ${subjectName} untuk ${curriculumContext.targetGradeSummary}.`
          );
          setCanOfferOfflineFallback(false);
          setLastGenerated(null);
          setLastGeneratedBatch([]);
        } else {
          const seenTexts = new Set<string>();
          const list: GeneratedAiQuestionData[] = (batchData.questions || [])
            .map((item: GeneratedAiQuestionData) => ({
              ...item,
              target_classes: normalizeTargetClasses(item.target_classes || normalizedClasses),
            }))
            .filter((item: GeneratedAiQuestionData) => {
              const text = String(item.question_text || '').replace(/\s+/g, ' ').trim().toLowerCase();
              if (!text || seenTexts.has(text)) return false;
              seenTexts.add(text);
              return true;
            });
          setLastGenerated(null);
          setLastGeneratedBatch(list);
        }
        return;
      }

      const response = await fetch('/api/generate-question-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjectName,
          topic: topic.trim() || undefined,
          questionType: qType,
          cognitiveLevel,
          gradeLevel: gradeLevelLabel,
          targetClasses: normalizedClasses,
          includeImage: imagePreference === 'required' ? true : imagePreference === 'none' ? false : 'auto',
          customInstruction: customInstruction.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server merespons dengan status ${response.status}`);
      }

      const data: GeneratedAiQuestionData = await response.json();

      if (!data.is_relevant) {
        setErrorMessage(
          data.rejection_reason ||
            `Topik yang dimasukkan tidak relevan dengan mata pelajaran ${subjectName} untuk ${curriculumContext.targetGradeSummary}.`
        );
        setCanOfferOfflineFallback(false);
        setLastGenerated(null);
        setLastGeneratedBatch([]);
      } else {
        setLastGeneratedBatch([]);
        setLastGenerated({
          ...data,
          target_classes: normalizeTargetClasses(data.target_classes || normalizedClasses),
        });
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Gagal menghubungi layanan AI Kemendikdasmen di server. Anda dapat mencoba ulang atau memakai Generator LKS Offline.'
      );
      setCanOfferOfflineFallback(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApply = () => {
    if (!lastGenerated) return;
    onApplyToForm({
      ...lastGenerated,
      target_classes: normalizeTargetClasses(lastGenerated.target_classes || targetClasses),
    });
    setAppliedNotice(true);
    setTimeout(() => setAppliedNotice(false), 2500);
  };

  const handleSaveDirect = () => {
    if (!lastGenerated || !onSaveDirectlyToExam) return;
    onSaveDirectlyToExam({
      ...lastGenerated,
      target_classes: normalizeTargetClasses(lastGenerated.target_classes || targetClasses),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSaveBatchDirect = () => {
    if (lastGeneratedBatch.length === 0) return;
    const normalized = lastGeneratedBatch.map((item) => ({
      ...item,
      target_classes: normalizeTargetClasses(item.target_classes || targetClasses),
    }));
    if (onSaveBatchToExam) {
      onSaveBatchToExam(normalized);
    } else if (onSaveDirectlyToExam) {
      normalized.forEach((item) => onSaveDirectlyToExam(item));
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div
      className={`flex flex-col bg-slate-950/90 border border-indigo-500/30 rounded-2xl p-4 sm:p-5 text-slate-200 shadow-xl relative overflow-hidden ${className}`}
    >
      {/* Background Accent Glow */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Kolom Pembuatan Soal Otomatis */}
      <div className="border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-white text-sm sm:text-base flex items-center gap-1.5">
                  AI Pembuat Soal LKS &amp; Buku Paket
                </h4>
                <button
                  type="button"
                  onClick={() => setPreferOfflineLks((v) => !v)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border flex items-center gap-1 transition cursor-pointer ${
                    preferOfflineLks
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  }`}
                  title="Klik untuk beralih antara AI Kemendikdasmen Online dan Generator LKS Offline"
                >
                  {preferOfflineLks ? (
                    <>
                      <WifiOff className="w-2.5 h-2.5" />
                      <span>Mode LKS Offline</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-2.5 h-2.5" />
                      <span>AI Kemendikdasmen</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Fokus materi mapel &amp; kelas pilihan sesuai Kurikulum Merdeka Kemendikdasmen terbaru
              </p>
            </div>
          </div>

          {/* Active Subject Badge */}
          <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center gap-1.5 text-xs">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] text-slate-400 font-medium">Mapel:</span>
            <span className="font-bold text-white max-w-[140px] truncate" title={subjectName}>
              {subjectName}
            </span>
          </div>
        </div>

        {/* System Focus & Guardrail Note */}
        <div className="mt-2.5 p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-[11px] text-indigo-200/90 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="leading-snug space-y-1">
            <div>
              AI menyusun soal natural ala <strong>LKS &amp; Buku Paket Kemendikdasmen</strong> yang dikunci khusus untuk <strong>{subjectName}</strong> — <strong>{curriculumContext.targetGradeSummary}</strong>.
            </div>
            <div className="text-[10px] text-indigo-300/80 flex items-center gap-1.5">
              <GraduationCap className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="line-clamp-2">{curriculumContext.lksPedagogyNotes}</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Generator Controls Form */}
      <form onSubmit={handleGenerate} className="space-y-3.5 text-xs">
        {/* Pemilihan Kelas Target Ujian Sekolah (Placed early so suggestions update dynamically) */}
        <ClassTargetSelector
          value={targetClasses}
          onChange={setTargetClasses}
          availableClasses={availableClasses}
          label="Kelas Target Ujian Sekolah (Menyesuaikan Bab LKS)"
          compact
        />

        {/* Topik / Materi Pembelajaran */}
        <div>
          <label className="block text-slate-300 font-semibold mb-1">
            Topik Materi / Bab Buku Paket <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={`Ketik topik (contoh: ${suggestions[0] || 'Materi Inti Kurikulum'})...`}
            className="w-full bg-slate-900 border border-slate-700/90 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 outline-none transition text-xs shadow-inner"
          />

          {/* Quick Topic Suggestions tailored to Subject + Selected Class */}
          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-slate-400 font-medium">
              Bab LKS ({formatTargetClassesLabel(targetClasses)}):
            </span>
            {suggestions.slice(0, 4).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => setTopic(sug.replace(/^\[Kls \d\]\s*/, ''))}
                className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 text-slate-300 border border-slate-800 hover:border-indigo-700/60 transition cursor-pointer text-[10px] truncate max-w-[215px]"
                title={`Gunakan topik LKS: ${sug}`}
              >
                + {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Jumlah Soal & Mode TKA */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-xl p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Jumlah Soal Dibuat</span>
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {[1, 3, 5, 10, 15].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition cursor-pointer font-mono ${
                    questionCount === cnt
                      ? 'bg-indigo-600 text-white border-indigo-400'
                      : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {cnt === 1 ? '1 Soal' : `${cnt} Soal TKA`}
                </button>
              ))}
            </div>
          </div>
          {questionCount > 1 && (
            <p className="text-[10px] text-cyan-300/90 leading-snug">
              Mode Paket TKA aktif: Otomatis menyusun {questionCount} soal kombinasi{' '}
              <strong>PG Sederhana</strong>, <strong>PG Kompleks</strong>, dan{' '}
              <strong>PG Benar–Salah</strong> sesuai mapel &amp; kelas terpilih.
            </p>
          )}
        </div>

        {/* Row 2: Bentuk Soal & Level Kognitif (untuk mode 1 soal) */}
        {questionCount === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Bentuk Soal Asesmen
              </label>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as QuestionType)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-medium outline-none cursor-pointer"
              >
                <option value="PG_SEDERHANA">1. PG Sederhana (Opsi A s.d. D)</option>
                <option value="PG_KOMPLEKS">2. PG Kompleks (&gt;1 Kunci Benar)</option>
                <option value="PG_KATEGORI">3. PG Kategori (Tabel Benar/Salah)</option>
                <option value="PG_MENJODOHKAN">4. Menjodohkan (Matching Premis)</option>
                <option value="URAIAN_ANALISIS">5. Uraian Analisis (Pemecahan Masalah)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Level Kognitif</label>
              <select
                value={cognitiveLevel}
                onChange={(e) => setQCognitiveLevel(e.target.value as CognitiveLevel)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-medium outline-none cursor-pointer"
              >
                <option value="C1_MENGINGAT">C1. Mengingat (Faktual)</option>
                <option value="C2_MEMAHAMI">C2. Memahami (Konseptual)</option>
                <option value="C3_MENGAPLIKASI">C3. Menerapkan (Prosedural)</option>
                <option value="C4_MENGANALISIS">C4. Menganalisis (HOTS Penalaran)</option>
                <option value="C5_MENGEVALUASI">C5. Mengevaluasi (Kritis)</option>
                <option value="C6_MENCIPTA">C6. Mencipta (Solusi Baru)</option>
              </select>
            </div>
          </div>
        )}

        {/* Row 3: Pengaturan Gambar Stimulus & Instruksi Khusus */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
              <span>Stimulus Gambar</span>
              <span className="text-[10px] text-amber-400 font-normal">Sesuai Kebutuhan</span>
            </label>
            <select
              value={imagePreference}
              onChange={(e) => setImagePreference(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-medium outline-none cursor-pointer"
            >
              <option value="auto">Otomatis Sesuai Materi LKS</option>
              <option value="required">Wajib Sertakan Gambar / Diagram</option>
              <option value="none">Teks Murni (Tanpa Gambar)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Instruksi Tambahan Guru (Opsional)
            </label>
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="Misal: Pakai konteks koperasi sekolah / teks wacana..."
              className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white placeholder-slate-500 outline-none text-xs"
            />
          </div>
        </div>

        {/* Tombol Eksekusi Generator AI */}
        <button
          type="submit"
          disabled={isGenerating || (questionCount === 1 && !topic.trim())}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>
                AI Menyusun {questionCount > 1 ? `${questionCount} Soal TKA` : 'Soal LKS'}{' '}
                {formatTargetClassesLabel(targetClasses)}...
              </span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4 text-amber-300" />
              <span>
                {questionCount > 1
                  ? `Buat ${questionCount} Soal TKA (${formatTargetClassesLabel(targetClasses)})`
                  : `Buat Soal ${formatTargetClassesLabel(targetClasses)} Sesuai LKS Kemendikdasmen`}
              </span>
            </>
          )}
        </button>
      </form>

      {/* Error / Rejection Banner */}
      {errorMessage && (
        <div className="mt-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <div>
              <span className="font-bold block text-rose-300">
                {canOfferOfflineFallback ? 'Kendala Koneksi AI Server:' : 'Peringatan Relevansi Materi:'}
              </span>
              <span>{errorMessage}</span>
            </div>
            {canOfferOfflineFallback && (
              <button
                type="button"
                onClick={runOfflineLksGeneration}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] transition cursor-pointer"
              >
                Buat dengan Generator LKS Offline
              </button>
            )}
          </div>
        </div>
      )}

      {/* Preview Card Hasil Pembuatan Soal */}
      {lastGenerated && (
        <div className="mt-4 border border-indigo-500/40 bg-slate-900/90 rounded-2xl p-4 space-y-3.5 shadow-lg animate-in fade-in">
          {/* Card Meta Badges */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {lastGenerated.question_type === 'PG_SEDERHANA'
                  ? 'PG Sederhana (A s.d. D)'
                  : lastGenerated.question_type}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {lastGenerated.cognitive_level}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Bobot: {lastGenerated.score_weight}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Kelas: {formatTargetClassesLabel(lastGenerated.target_classes || targetClasses)}
              </span>
            </div>

            {lastGenerated.has_image && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <ImageIcon className="w-3 h-3 text-emerald-400" />
                Gambar Stimulus Tersedia
              </span>
            )}
          </div>

          {/* Stimulus Gambar Preview */}
          {lastGenerated.has_image && lastGenerated.image_url && (
            <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-800 text-center space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 font-mono">
                <span>Diagram Stimulus Mata Pelajaran ({lastGenerated.subject_match})</span>
                <span>Posisi: {lastGenerated.image_position} • Tengah</span>
              </div>
              <div className="flex items-center justify-center overflow-hidden max-h-52 rounded-lg bg-slate-950">
                <img
                  src={lastGenerated.image_url}
                  alt="Stimulus Soal AI"
                  className="max-h-48 w-auto object-contain rounded border border-slate-800/80"
                />
              </div>
            </div>
          )}

          {/* Teks Narasi Soal */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider">
              Teks Narasi Soal:
            </span>
            <div className="text-slate-100 font-medium text-xs leading-relaxed whitespace-pre-line bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
              {lastGenerated.question_text}
            </div>
          </div>

          {/* Pilihan Jawaban Khusus PG_SEDERHANA (Hanya A s.d. D Saja!) */}
          {lastGenerated.question_type === 'PG_SEDERHANA' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase font-mono">
                <span>Pilihan Jawaban (A s.d. D):</span>
                <span className="text-emerald-400 font-sans normal-case">
                  Kunci Benar: <strong>{lastGenerated.correct_answer}</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(['A', 'B', 'C', 'D'] as const).map((key) => {
                  const optKey = `option_${key.toLowerCase()}` as keyof GeneratedAiQuestionData;
                  const text = (lastGenerated[optKey] as string) || '';
                  const isCorrect = lastGenerated.correct_answer === key;

                  return (
                    <div
                      key={key}
                      className={`p-2 rounded-xl border flex items-start gap-2 transition ${
                        isCorrect
                          ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-950/40 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                          isCorrect
                            ? 'bg-emerald-600 text-white font-mono'
                            : 'bg-slate-800 text-slate-400 font-mono'
                        }`}
                      >
                        {key}
                      </span>
                      <span className="leading-snug break-words flex-1 text-xs">{text}</span>
                      {isCorrect && (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Opsi untuk PG Kompleks */}
          {lastGenerated.question_type === 'PG_KOMPLEKS' && lastGenerated.complex_options && (
            <div className="space-y-1.5">
              <span className="text-[10px] text-purple-300 font-bold block">
                Pilihan Kompleks (Kunci Benar: {lastGenerated.correct_complex_answers?.join(', ')}):
              </span>
              <div className="space-y-1 text-xs">
                {lastGenerated.complex_options.map((opt) => {
                  const isCorrect = lastGenerated.correct_complex_answers?.includes(opt.key);
                  return (
                    <div
                      key={opt.key}
                      className={`p-1.5 rounded-lg border text-xs flex items-center gap-2 ${
                        isCorrect
                          ? 'bg-purple-950/30 border-purple-500/40 text-purple-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="font-mono font-bold w-4 text-center">{opt.key}.</span>
                      <span className="flex-1">{opt.text}</span>
                      {isCorrect && <span className="text-[10px] text-purple-400 font-bold">✓ Benar</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Opsi untuk PG Kategori */}
          {lastGenerated.question_type === 'PG_KATEGORI' && lastGenerated.category_statements && (
            <div className="space-y-1.5">
              <span className="text-[10px] text-sky-300 font-bold block">
                Tabel Pernyataan ({lastGenerated.category_positive_label || 'Benar'} / {lastGenerated.category_negative_label || 'Salah'}):
              </span>
              <div className="space-y-1 text-xs">
                {lastGenerated.category_statements.map((st, i) => (
                  <div
                    key={st.id || i}
                    className="p-2 rounded-lg border border-slate-800 bg-slate-950 flex items-center justify-between text-xs"
                  >
                    <span className="flex-1 pr-2 text-slate-200">
                      {i + 1}. {st.statement}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-900/50 text-sky-300 border border-sky-700/60">
                      Kunci: {st.correct_value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Opsi untuk Menjodohkan */}
          {lastGenerated.question_type === 'PG_MENJODOHKAN' && lastGenerated.matching_premises && (
            <div className="space-y-1.5">
              <span className="text-[10px] text-cyan-300 font-bold block">
                Pasangan Premis &amp; Jawaban:
              </span>
              <div className="space-y-1 text-xs">
                {lastGenerated.matching_premises.map((p, i) => {
                  const target = lastGenerated.matching_targets?.find((t) => t.id === p.correct_match_id);
                  return (
                    <div
                      key={p.id || i}
                      className="p-2 rounded-lg border border-slate-800 bg-slate-950 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-slate-200 font-medium">{i + 1}. {p.premise}</span>
                      <span className="text-cyan-300 font-semibold">→ {target?.target || p.correct_match_id}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Rubrik untuk Uraian Analisis */}
          {lastGenerated.question_type === 'URAIAN_ANALISIS' && lastGenerated.essay_rubric && (
            <div className="space-y-1.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px]">
              <span className="text-emerald-300 font-bold block">Rubrik &amp; Contoh Penyelesaian:</span>
              <p className="text-slate-200 leading-relaxed">{lastGenerated.essay_rubric.sample_answer}</p>
            </div>
          )}

          {/* Pembahasan Soal */}
          {lastGenerated.explanation && (
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300">
              <span className="text-amber-400 font-bold block mb-0.5">Pembahasan &amp; Kunci:</span>
              <p className="leading-relaxed">{lastGenerated.explanation}</p>
            </div>
          )}

          {/* Action Buttons to Apply / Save */}
          <div className="pt-2 border-t border-slate-800 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-indigo-600/20"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{appliedNotice ? '✓ Telah Diterapkan ke Form!' : 'Terapkan ke Form Editor'}</span>
            </button>

            {onSaveDirectlyToExam && (
              <button
                type="button"
                onClick={handleSaveDirect}
                className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-emerald-600/20"
                title="Simpan langsung butir soal ini ke Bank Soal tanpa perlu mengisi form manual"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savedNotice ? '✓ Tersimpan!' : 'Simpan ke Bank Soal'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={isGenerating}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
              title="Buat variasi soal lain dengan topik dan kelas yang sama"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Preview Card Hasil Batch Paket TKA */}
      {lastGeneratedBatch.length > 0 && (
        <div className="mt-4 border border-cyan-500/40 bg-slate-900/90 rounded-2xl p-4 space-y-3 shadow-lg animate-in fade-in">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5 flex-wrap">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white text-xs">
                {lastGeneratedBatch.length} Soal TKA Siap Disimpan ({formatTargetClassesLabel(targetClasses)})
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold">
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PG Sederhana: {lastGeneratedBatch.filter((q) => q.question_type === 'PG_SEDERHANA').length}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                PG Kompleks: {lastGeneratedBatch.filter((q) => q.question_type === 'PG_KOMPLEKS').length}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                PG Benar-Salah: {lastGeneratedBatch.filter((q) => q.question_type === 'PG_KATEGORI').length}
              </span>
            </div>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {lastGeneratedBatch.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[10px] text-cyan-300">
                    #{idx + 1} •{' '}
                    {item.question_type === 'PG_KATEGORI'
                      ? 'PG Benar-Salah'
                      : item.question_type === 'PG_KOMPLEKS'
                      ? 'PG Kompleks'
                      : 'PG Sederhana'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyToForm({
                        ...item,
                        target_classes: normalizeTargetClasses(item.target_classes || targetClasses),
                      })
                    }
                    className="text-[10px] text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
                  >
                    Sunting di Form
                  </button>
                </div>
                <p className="text-slate-200 line-clamp-2 leading-relaxed">{item.question_text}</p>
              </div>
            ))}
          </div>

          {(onSaveBatchToExam || onSaveDirectlyToExam) && (
            <button
              type="button"
              onClick={handleSaveBatchDirect}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-emerald-600/20"
            >
              <Save className="w-4 h-4" />
              <span>
                {savedNotice
                  ? `✓ ${lastGeneratedBatch.length} Soal Tersimpan ke Bank Soal!`
                  : `Simpan Semua ${lastGeneratedBatch.length} Soal ke Bank Soal`}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
