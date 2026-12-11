import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  FileText,
  Award,
  Printer,
  X,
  Search,
  Filter,
  Check,
  ChevronRight,
  Info,
  Calendar,
  User,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { Question, ExamResult, QuestionType, OptionKey, formatCognitiveLevelLabel, isCategoryAnswerCorrect } from '@/src/types/cbt.ts';
import { MathRenderer } from '@/src/components/cbt/MathRenderer.tsx';

interface AutoCorrectionExamReviewModalProps {
  result: ExamResult;
  questions: Question[];
  onClose: () => void;
  onGradeEssayWithRubric?: (
    studentName: string,
    questionText: string,
    studentAnswer: string,
    guidelines: string[],
    sampleAnswer: string,
    maxScore: number
  ) => void;
  isAiGrading?: boolean;
}

export const AutoCorrectionExamReviewModal: React.FC<AutoCorrectionExamReviewModalProps> = ({
  result,
  questions,
  onClose,
  onGradeEssayWithRubric,
  isAiGrading = false,
}) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'CORRECT' | 'WRONG' | 'EMPTY'>('ALL');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);

  // Filter exam questions relevant to this result
  const examQuestions = useMemo(() => {
    const list = questions.filter((q) => q.exam_id === result.exam_id);
    return list.length > 0 ? list : questions;
  }, [questions, result.exam_id]);

  // Evaluate each question against student's answers
  const evaluatedQuestions = useMemo(() => {
    return examQuestions.map((q, idx) => {
      const studentAns = result.detail_answers?.[q.id];
      const type: QuestionType = q.question_type || 'PG_SEDERHANA';

      let isAnswered = false;
      let isCorrect = false;

      if (type === 'PG_SEDERHANA') {
        isAnswered = studentAns !== undefined && studentAns !== null && studentAns !== '';
        isCorrect = isAnswered && studentAns === q.correct_answer;
      } else if (type === 'PG_KOMPLEKS') {
        const studentArr = Array.isArray(studentAns)
          ? studentAns
          : typeof studentAns === 'string' && studentAns
          ? studentAns.split(',').map((s) => s.trim())
          : [];
        isAnswered = studentArr.length > 0;
        const studentSorted = [...studentArr].sort().join(',');
        const keySorted = [...(q.correct_complex_answers || [])].sort().join(',');
        isCorrect = isAnswered && studentSorted === keySorted;
      } else if (type === 'PG_KATEGORI') {
        const stMap = typeof studentAns === 'object' && studentAns !== null ? studentAns : {};
        isAnswered = Object.keys(stMap).length > 0;
        const statements = q.category_statements || [];
        isCorrect =
          isAnswered &&
          statements.length > 0 &&
          statements.every((st) =>
            isCategoryAnswerCorrect(
              stMap[st.id],
              st.correct_value,
              q.category_positive_label,
              q.category_negative_label
            )
          );
      } else if (type === 'PG_MENJODOHKAN') {
        const matchMap = typeof studentAns === 'object' && studentAns !== null ? studentAns : {};
        isAnswered = Object.keys(matchMap).length > 0;
        const premises = q.matching_premises || [];
        isCorrect =
          isAnswered &&
          premises.length > 0 &&
          premises.every((p) => matchMap[p.id] === p.correct_match_id);
      } else if (type === 'URAIAN_ANALISIS') {
        const essayStr = typeof studentAns === 'string' ? studentAns : '';
        isAnswered = essayStr.trim().length > 0;
        isCorrect = isAnswered && essayStr.trim().length >= 25;
      }

      return {
        question: q,
        index: idx + 1,
        studentAns,
        isAnswered,
        isCorrect,
        type,
      };
    });
  }, [examQuestions, result.detail_answers]);

  // Statistics
  const correctCount = evaluatedQuestions.filter((item) => item.isCorrect).length;
  const wrongCount = evaluatedQuestions.filter((item) => item.isAnswered && !item.isCorrect).length;
  const emptyCount = evaluatedQuestions.filter((item) => !item.isAnswered).length;

  // Filtered list
  const filteredList = useMemo(() => {
    if (filterMode === 'CORRECT') return evaluatedQuestions.filter((item) => item.isCorrect);
    if (filterMode === 'WRONG') return evaluatedQuestions.filter((item) => item.isAnswered && !item.isCorrect);
    if (filterMode === 'EMPTY') return evaluatedQuestions.filter((item) => !item.isAnswered);
    return evaluatedQuestions;
  }, [evaluatedQuestions, filterMode]);

  const handlePrint = () => {
    window.print();
  };

  const getOptionLabel = (q: Question, key?: OptionKey | string): string => {
    if (!key) return '-';
    if (key === 'A') return q.option_a || '';
    if (key === 'B') return q.option_b || '';
    if (key === 'C') return q.option_c || '';
    if (key === 'D') return q.option_d || '';
    if (key === 'E') return q.option_e || '';
    return '';
  };

  const getTypeLabel = (type: QuestionType): string => {
    switch (type) {
      case 'PG_SEDERHANA':
        return 'Pilihan Ganda Sederhana (1 Jawaban)';
      case 'PG_KOMPLEKS':
        return 'Pilihan Ganda Kompleks (>1 Jawaban)';
      case 'PG_KATEGORI':
        return 'Tabel Kategori Benar / Salah';
      case 'PG_MENJODOHKAN':
        return 'Menjodohkan (Matching)';
      case 'URAIAN_ANALISIS':
        return 'Uraian Analisis & Pemecahan Masalah';
      default:
        return 'Soal Asesmen';
    }
  };

  return (
    <div
      id="printable-pembahasan-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:block print:w-full print:h-auto"
    >
      {/* Global Print Rule for Pembahasan Soal: PRECISION A4 SIZING & NEAT PAGE FLOW */}
      <style>{`
        @page {
          size: A4 portrait;
          margin: 10mm 10mm 12mm 10mm;
        }
        @media print {
          *, *::before, *::after {
            box-sizing: border-box !important;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-pembahasan-modal, #printable-pembahasan-modal * {
            visibility: visible !important;
          }
          #printable-pembahasan-modal {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            overflow: visible !important;
            display: block !important;
            box-shadow: none !important;
            border: none !important;
          }
          #printable-pembahasan-card {
            background: #ffffff !important;
            color: #000000 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
            display: block !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #printable-pembahasan-container {
            overflow: visible !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            padding: 0 !important;
            margin: 0 !important;
            display: block !important;
          }
          .pembahasan-card-item {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            background: #ffffff !important;
            color: #000000 !important;
            border: 1px solid #94a3b8 !important;
            box-shadow: none !important;
            margin-bottom: 16px !important;
            padding: 16px !important;
            border-radius: 8px !important;
            display: block !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .pembahasan-text-box {
            background: #f8fafc !important;
            color: #0f172a !important;
            border: 1px solid #cbd5e1 !important;
          }
          .pembahasan-key-box {
            background: #f0fdf4 !important;
            color: #14532d !important;
            border: 1.5px solid #86efac !important;
          }
          .pembahasan-explanation-box {
            background: #eff6ff !important;
            color: #1e3a8a !important;
            border: 1.5px solid #bfdbfe !important;
          }
          .line-clamp-1, .line-clamp-2, .line-clamp-3, .truncate {
            overflow: visible !important;
            white-space: normal !important;
            word-break: break-word !important;
            text-overflow: clip !important;
            -webkit-line-clamp: none !important;
          }
        }
      `}</style>

      <div
        id="printable-pembahasan-card"
        className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-5xl w-full h-[94vh] flex flex-col shadow-2xl overflow-hidden print:static print:h-auto print:max-w-none print:w-full print:bg-white print:border-none print:shadow-none print:text-black print:overflow-visible"
      >
        {/* ========================================================================= */}
        {/* TOP HEADER: LEFT METADATA & POJOK KANAN ATAS (TOP RIGHT CORNER NILAI)    */}
        {/* ========================================================================= */}
        <div className="p-4 sm:p-5 md:p-6 bg-slate-950/90 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shrink-0 print:bg-white print:border-b-2 print:border-black">
          {/* Left: Title & Participant Details */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                Halaman Koreksi Otomatis &amp; Pembahasan Soal
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">•</span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                {result.exam_number}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white print:text-black flex items-center gap-2">
              <span>{result.participant_name}</span>
              <span className="text-xs font-normal text-slate-400">({result.class_name})</span>
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 print:text-gray-700">
              <span className="flex items-center gap-1.5 font-semibold text-indigo-300 print:text-indigo-900">
                <GraduationCap className="w-3.5 h-3.5" />
                {result.subject_name}
              </span>
              <span className="text-slate-600 print:text-gray-400">•</span>
              <span className="text-slate-400 print:text-gray-600">{result.exam_title}</span>
              <span className="text-slate-600 print:text-gray-400">•</span>
              <span className="text-slate-400 print:text-gray-600 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(result.completed_at).toLocaleString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          {/* POJOK KANAN ATAS: PROMINENT SCORE DISPLAY CARD (NILAI DI POJOK KANAN ATAS) */}
          <div className="flex items-center gap-3 self-end lg:self-auto">
            {/* The Score Card at Top Right Corner */}
            <div
              data-testid="top-right-score-banner"
              className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950/90 border-2 border-indigo-500/70 rounded-2xl p-3 sm:p-4 shadow-xl shadow-indigo-950/50 flex items-center gap-4 text-right print:bg-white print:border-2 print:border-black print:shadow-none"
            >
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-300 print:text-indigo-900">
                  Nilai Akhir
                </div>
                <div className="flex items-baseline justify-end gap-1.5 leading-none mt-0.5">
                  <span className="text-4xl sm:text-5xl font-black font-mono text-emerald-400 print:text-black drop-shadow-[0_2px_10px_rgba(52,211,153,0.3)]">
                    {result.final_score}
                  </span>
                  <span className="text-xs font-bold text-slate-400 print:text-gray-600">/ 100</span>
                </div>
                <div className="mt-1 flex items-center justify-end">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide ${
                      result.passing_status === 'LULUS'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 print:bg-emerald-100 print:text-emerald-900'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/50 print:bg-rose-100 print:text-rose-900'
                    }`}
                  >
                    {result.passing_status === 'LULUS' ? 'LULUS (KKM)' : 'BELUM LULUS'}
                  </span>
                </div>
              </div>

              {/* Quick Score Metrics Breakdown */}
              <div className="border-l border-slate-700/80 print:border-gray-300 pl-3.5 text-[11px] space-y-1 text-left hidden sm:block">
                <div className="flex items-center gap-1.5 text-emerald-400 print:text-emerald-700 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{correctCount} Benar</span>
                </div>
                <div className="flex items-center gap-1.5 text-rose-400 print:text-rose-700 font-bold">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{wrongCount} Salah</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 print:text-gray-600 font-semibold">
                  <MinusCircle className="w-3.5 h-3.5" />
                  <span>{emptyCount} Kosong</span>
                </div>
              </div>
            </div>

            {/* Print & Close Buttons */}
            <div className="flex flex-col gap-1.5 print:hidden">
              <button
                type="button"
                onClick={handlePrint}
                title="Cetak Halaman Pembahasan"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Tutup Halaman"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* QUICK QUESTION NAVIGATOR & FILTERS (Sticky Sub-bar)                      */}
        {/* ========================================================================= */}
        <div className="bg-slate-950/70 border-b border-slate-800/80 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterMode === 'ALL'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Semua Soal ({evaluatedQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('CORRECT')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                filterMode === 'CORRECT'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-emerald-300'
              }`}
            >
              <Check className="w-3 h-3" />
              Benar ({correctCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('WRONG')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                filterMode === 'WRONG'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-rose-300'
              }`}
            >
              <X className="w-3 h-3" />
              Salah ({wrongCount})
            </button>
            {emptyCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterMode('EMPTY')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  filterMode === 'EMPTY'
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MinusCircle className="w-3 h-3" />
                Kosong ({emptyCount})
              </button>
            )}
          </div>

          {/* Number Jump Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[11px] text-slate-400 font-semibold mr-1 hidden sm:inline">
              Lompat ke Soal:
            </span>
            {evaluatedQuestions.map((item) => {
              const isSelected = selectedQuestionId === item.question.id;
              const bgClass = item.isCorrect
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50 hover:bg-emerald-600 hover:text-white'
                : item.isAnswered
                ? 'bg-rose-950/60 text-rose-300 border-rose-600/50 hover:bg-rose-600 hover:text-white'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white';

              return (
                <button
                  key={item.question.id}
                  type="button"
                  onClick={() => {
                    setSelectedQuestionId(item.question.id);
                    const el = document.getElementById(`review-question-${item.question.id}`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`w-7 h-7 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-center font-mono ${bgClass} ${
                    isSelected ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900 scale-105' : ''
                  }`}
                  title={`Soal ${item.index}: ${item.isCorrect ? 'Benar' : item.isAnswered ? 'Salah' : 'Kosong'}`}
                >
                  {item.index}
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MAIN BODY: PEMBAHASAN SOAL YANG DIUJIKAN & JAWABAN YANG BENAR            */}
        {/* ========================================================================= */}
        <div
          id="printable-pembahasan-container"
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 print:overflow-visible print:p-0 print:space-y-4"
        >
          {filteredList.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/50 rounded-2xl border border-slate-800 text-slate-400 space-y-2">
              <Info className="w-8 h-8 mx-auto text-slate-500" />
              <p className="font-semibold text-sm">Tidak ada butir soal dalam filter ini.</p>
              <button
                type="button"
                onClick={() => setFilterMode('ALL')}
                className="text-xs text-indigo-400 hover:underline cursor-pointer"
              >
                Tampilkan semua soal
              </button>
            </div>
          ) : (
            filteredList.map((item) => {
              const { question: q, index, studentAns, isCorrect, isAnswered, type } = item;

              return (
                <div
                  key={q.id}
                  id={`review-question-${q.id}`}
                  className={`pembahasan-card-item rounded-2xl border transition-all p-4 sm:p-6 space-y-5 print:bg-white print:text-black print:border-gray-300 print:break-inside-avoid ${
                    isCorrect
                      ? 'bg-slate-900/90 border-emerald-900/50 shadow-sm'
                      : isAnswered
                      ? 'bg-slate-900/90 border-rose-900/50 shadow-sm'
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  {/* Question Header Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/50 text-indigo-300 font-mono font-black text-xs flex items-center justify-center">
                        {index}
                      </span>
                      <span className="font-bold text-white text-sm">
                        Soal Nomor {index}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {getTypeLabel(type)}
                      </span>
                      {q.cognitive_level && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {formatCognitiveLevelLabel(q.cognitive_level)}
                        </span>
                      )}
                      <span className="text-xs font-mono text-slate-400">
                        Bobot: {q.score_weight || 10} Poin
                      </span>
                    </div>

                    {/* Student Result Status Badge */}
                    <div>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Jawaban Benar (+{q.score_weight || 10} Poin)
                        </span>
                      ) : isAnswered ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/50">
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                          Jawaban Salah (0 Poin)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          <MinusCircle className="w-3.5 h-3.5 text-slate-400" />
                          Tidak Dijawab (0 Poin)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 1. TEKS SOAL YANG DIUJIKAN (QUESTION TEXT & STIMULUS) */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-400 print:text-indigo-700" />
                      Soal yang Diujikan:
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-100 text-sm leading-relaxed print:bg-slate-50 print:text-black print:border-slate-300">
                      <MathRenderer content={q.question_text} />

                      {/* Question Image if present */}
                      {q.image_url && (
                        <div className="my-3 flex justify-center">
                          <img
                            src={q.image_url}
                            alt={`Stimulus Soal ${index}`}
                            className="max-h-56 rounded-xl border border-slate-800 print:border-slate-300 object-contain shadow print:shadow-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 2. JAWABAN PESERTA VS JAWABAN YANG BENAR (SIDE BY SIDE / STACKED) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* LEFT: JAWABAN PESERTA */}
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-2 print:bg-slate-50 print:text-black print:border-slate-300 ${
                        isCorrect
                          ? 'bg-emerald-950/20 border-emerald-800/40'
                          : isAnswered
                          ? 'bg-rose-950/20 border-rose-800/40'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-300 print:text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400 print:text-slate-600" />
                          Jawaban Peserta:
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isCorrect
                              ? 'bg-emerald-500/20 text-emerald-300 print:bg-emerald-100 print:text-emerald-900'
                              : isAnswered
                              ? 'bg-rose-500/20 text-rose-300 print:bg-rose-100 print:text-rose-900'
                              : 'bg-slate-800 text-slate-400 print:bg-slate-200 print:text-slate-700'
                          }`}
                        >
                          {isCorrect ? 'Sesuai Kunci' : isAnswered ? 'Tidak Sesuai' : 'Kosong'}
                        </span>
                      </div>

                      {/* Display based on Question Type */}
                      {type === 'PG_SEDERHANA' && (
                        <div className="pt-1">
                          {studentAns ? (
                            <div className="flex items-start gap-2 text-slate-200 print:text-black">
                              <span
                                className={`w-6 h-6 rounded-md font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                                  isCorrect
                                    ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50 print:bg-emerald-100 print:text-emerald-900 print:border-emerald-400'
                                    : 'bg-rose-500/30 text-rose-300 border border-rose-500/50 print:bg-rose-100 print:text-rose-900 print:border-rose-400'
                                }`}
                              >
                                {studentAns}
                              </span>
                              <div className="text-slate-200 print:text-black font-sans text-xs">
                                <MathRenderer content={getOptionLabel(q, studentAns)} />
                              </div>
                            </div>
                          ) : (
                            <span className="italic text-slate-500 print:text-slate-600">Tidak ada jawaban yang dipilih.</span>
                          )}
                        </div>
                      )}

                      {type === 'PG_KOMPLEKS' && (
                        <div className="pt-1 space-y-1.5">
                          {Array.isArray(studentAns) && studentAns.length > 0 ? (
                            studentAns.map((k: string) => {
                              const opt = q.complex_options?.find((o) => o.key === k);
                              return (
                                <div key={k} className="flex items-start gap-2">
                                  <span className="w-5 h-5 rounded font-mono font-bold text-[11px] bg-slate-800 text-slate-300 print:bg-slate-200 print:text-black flex items-center justify-center shrink-0">
                                    {k}
                                  </span>
                                  <div className="text-slate-300 print:text-black text-xs">
                                    <MathRenderer content={opt?.text || ''} />
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <span className="italic text-slate-500 print:text-slate-600">Tidak ada opsi yang dipilih.</span>
                          )}
                        </div>
                      )}

                      {type === 'PG_KATEGORI' && (
                        <div className="pt-1 space-y-1">
                          {q.category_statements?.map((st) => {
                            const val = studentAns?.[st.id];
                            const isMatch = isCategoryAnswerCorrect(
                              val,
                              st.correct_value,
                              q.category_positive_label,
                              q.category_negative_label
                            );
                            return (
                              <div
                                key={st.id}
                                className="flex items-center justify-between py-1 border-b border-slate-800/60 print:border-slate-300 text-[11px]"
                              >
                                <span className="text-slate-300 print:text-black line-clamp-1 flex-1 pr-2">
                                  {st.statement}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                                    isMatch
                                      ? 'bg-emerald-500/20 text-emerald-300 print:bg-emerald-100 print:text-emerald-900 border border-emerald-500/30'
                                      : val
                                      ? 'bg-rose-500/20 text-rose-300 print:bg-rose-100 print:text-rose-900 border border-rose-500/30'
                                      : 'bg-slate-800 text-slate-500 print:bg-slate-200 print:text-slate-700'
                                  }`}
                                >
                                  {val || '-'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {type === 'PG_MENJODOHKAN' && (
                        <div className="pt-1 space-y-1.5">
                          {q.matching_premises?.map((p) => {
                            const matchedId = studentAns?.[p.id];
                            const target = q.matching_targets?.find((t) => t.id === matchedId);
                            return (
                              <div
                                key={p.id}
                                className="p-1.5 rounded bg-slate-900 border border-slate-800 print:bg-white print:border-slate-300 text-[11px] flex items-center justify-between"
                              >
                                <span className="text-slate-300 print:text-black">{p.premise}</span>
                                <ChevronRight className="w-3 h-3 text-slate-500 mx-1" />
                                <span className="text-indigo-300 print:text-indigo-900 font-bold font-mono">
                                  {target?.target || '-'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {type === 'URAIAN_ANALISIS' && (
                        <div className="pt-1">
                          {studentAns ? (
                            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 print:bg-white print:border-slate-300 text-slate-200 print:text-black text-xs leading-relaxed font-sans whitespace-pre-wrap">
                              {studentAns}
                            </div>
                          ) : (
                            <span className="italic text-slate-500 print:text-slate-600">Lembar jawaban uraian kosong.</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* RIGHT: JAWABAN YANG BENAR (KUNCI JAWABAN RESMI) */}
                    <div className="p-4 rounded-xl border-2 border-emerald-500/60 bg-emerald-950/20 text-xs space-y-2 shadow-sm shadow-emerald-950/30 print:bg-emerald-50/70 print:text-emerald-950 print:border-emerald-600 print:shadow-none">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-emerald-400 print:text-emerald-900 uppercase tracking-wide flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-emerald-700" />
                          Jawaban yang Benar (Kunci Resmi):
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 print:bg-emerald-200 print:text-emerald-950 print:border-emerald-500">
                          Kunci Resmi
                        </span>
                      </div>

                      {/* Display Correct Answers per Type */}
                      {type === 'PG_SEDERHANA' && (
                        <div className="pt-1">
                          <div className="flex items-start gap-2.5 bg-emerald-950/40 print:bg-white p-2.5 rounded-lg border border-emerald-700/50 print:border-emerald-300">
                            <span className="w-6 h-6 rounded-md font-mono font-black text-xs bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                              {q.correct_answer}
                            </span>
                            <div className="text-emerald-100 print:text-black font-bold text-xs">
                              <MathRenderer content={getOptionLabel(q, q.correct_answer)} />
                            </div>
                          </div>
                        </div>
                      )}

                      {type === 'PG_KOMPLEKS' && (
                        <div className="pt-1 space-y-1.5">
                          <div className="text-[11px] font-bold text-emerald-300 print:text-emerald-900 mb-1">
                            Pilihan Benar ({q.correct_complex_answers?.join(', ')}):
                          </div>
                          {q.correct_complex_answers?.map((k) => {
                            const opt = q.complex_options?.find((o) => o.key === k);
                            return (
                              <div
                                key={k}
                                className="flex items-start gap-2 bg-emerald-950/40 print:bg-white p-2 rounded-lg border border-emerald-800/60 print:border-emerald-300"
                              >
                                <span className="w-5 h-5 rounded font-mono font-black text-[11px] bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                                  {k}
                                </span>
                                <div className="text-emerald-100 print:text-black font-semibold text-xs">
                                  <MathRenderer content={opt?.text || ''} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {type === 'PG_KATEGORI' && (
                        <div className="pt-1 space-y-1">
                          {q.category_statements?.map((st) => (
                            <div
                              key={st.id}
                              className="flex items-center justify-between py-1 border-b border-emerald-900/40 print:border-emerald-300 text-[11px]"
                            >
                              <span className="text-slate-200 print:text-black line-clamp-1 flex-1 pr-2">
                                {st.statement}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-mono font-black text-[10px] ${
                                  isCategoryAnswerCorrect(
                                    st.correct_value,
                                    q.category_positive_label || 'Benar',
                                    q.category_positive_label,
                                    q.category_negative_label
                                  )
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-rose-500 text-white'
                                }`}
                              >
                                {st.correct_value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {type === 'PG_MENJODOHKAN' && (
                        <div className="pt-1 space-y-1.5">
                          {q.matching_premises?.map((p) => {
                            const correctTarget = q.matching_targets?.find(
                              (t) => t.id === p.correct_match_id
                            );
                            return (
                              <div
                                key={p.id}
                                className="p-1.5 rounded bg-emerald-950/40 print:bg-white border border-emerald-800/60 print:border-emerald-300 text-[11px] flex items-center justify-between"
                              >
                                <span className="text-slate-200 print:text-black font-medium">{p.premise}</span>
                                <ChevronRight className="w-3 h-3 text-emerald-400 mx-1" />
                                <span className="text-emerald-300 print:text-emerald-950 font-black font-mono">
                                  {correctTarget?.target || '-'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {type === 'URAIAN_ANALISIS' && (
                        <div className="pt-1 space-y-2">
                          {q.essay_rubric?.sample_answer && (
                            <div className="p-2.5 rounded-lg bg-emerald-950/40 print:bg-white border border-emerald-800/60 print:border-emerald-300 text-emerald-100 print:text-black text-xs leading-relaxed font-sans">
                              <span className="font-bold text-emerald-300 print:text-emerald-900 block mb-1">
                                Kunci Jawaban Ideal / Model Solusi:
                              </span>
                              <p className="whitespace-pre-wrap">{q.essay_rubric.sample_answer}</p>
                            </div>
                          )}

                          {q.essay_rubric?.guidelines && q.essay_rubric.guidelines.length > 0 && (
                            <div className="text-[11px] text-slate-300 print:text-slate-800 space-y-1">
                              <span className="font-bold text-emerald-400 print:text-emerald-900 block">
                                Kriteria Rubrik Penilaian:
                              </span>
                              <ul className="list-disc list-inside space-y-0.5">
                                {q.essay_rubric.guidelines.map((g, gi) => (
                                  <li key={gi} className="text-slate-300 print:text-slate-800">
                                    {g}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {onGradeEssayWithRubric && (
                            <button
                              type="button"
                              onClick={() =>
                                onGradeEssayWithRubric(
                                  result.participant_name,
                                  q.question_text,
                                  typeof studentAns === 'string' ? studentAns : '',
                                  q.essay_rubric?.guidelines || ['Konsep bernalar', 'Langkah sistematis'],
                                  q.essay_rubric?.sample_answer || 'Langkah penyelesaian bertahap',
                                  q.score_weight || 10
                                )
                              }
                              disabled={isAiGrading}
                              className="mt-2 w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow print:hidden"
                            >
                              <Award className="w-3.5 h-3.5 text-indigo-200" />
                              <span>
                                {isAiGrading ? 'Menilai Rubrik...' : 'Jalankan Koreksi Rubrik Otomatis'}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3. PEMBAHASAN SOAL LENGKAP & LANGKAH PENYELESAIAN */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-indigo-900/40 space-y-2 text-xs print:bg-indigo-50/70 print:text-slate-900 print:border-indigo-300">
                    <div className="font-bold text-indigo-300 print:text-indigo-900 flex items-center gap-1.5 uppercase tracking-wide">
                      <FileText className="w-4 h-4 text-indigo-400 print:text-indigo-700" />
                      Pembahasan &amp; Langkah Penyelesaian Soal:
                    </div>

                    <div className="text-slate-200 print:text-black leading-relaxed font-sans pl-1">
                      {q.explanation ? (
                        <MathRenderer content={q.explanation} />
                      ) : (
                        <p className="text-slate-400 italic">
                          Pembahasan didasarkan pada perbandingan kunci resmi dan langkah penalaran logis kurikulum Dikdasmen.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ========================================================================= */}
        {/* FOOTER BAR                                                                */}
        {/* ========================================================================= */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 print:hidden">
          <div className="text-slate-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span>
            <span>
              Sistem Koreksi Otomatis CBT — {evaluatedQuestions.length} Butir Soal Telah Diverifikasi Sesuai Kunci Resmi.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Pembahasan
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition cursor-pointer shadow"
            >
              Tutup Koreksi Otomatis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
