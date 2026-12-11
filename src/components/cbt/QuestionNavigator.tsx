import React, { useState } from 'react';
import { ListFilter } from 'lucide-react';
import { Question, StudentAnswer, isQuestionAnswered } from '@/src/types/cbt.ts';

interface QuestionNavigatorProps {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, StudentAnswer>;
  onSelectIndex: (index: number) => void;
  className?: string;
}

type FilterType = 'ALL' | 'ANSWERED' | 'UNANSWERED' | 'DOUBTFUL';

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  questions,
  currentIndex,
  answers,
  onSelectIndex,
  className = '',
}) => {
  const [filter, setFilter] = useState<FilterType>('ALL');

  // Calculate statistics using isQuestionAnswered
  let answeredCount = 0;
  let doubtfulCount = 0;
  let unansweredCount = 0;

  questions.forEach((q) => {
    const ans = answers[q.id];
    const isAns = isQuestionAnswered(q, ans);
    if (ans && ans.is_doubtful) {
      doubtfulCount++;
    } else if (isAns) {
      answeredCount++;
    } else {
      unansweredCount++;
    }
  });

  const filteredQuestions = questions.map((q, idx) => ({ q, idx })).filter(({ q }) => {
    const ans = answers[q.id];
    const isAns = isQuestionAnswered(q, ans);
    if (filter === 'ANSWERED') return isAns && !ans?.is_doubtful;
    if (filter === 'DOUBTFUL') return ans?.is_doubtful;
    if (filter === 'UNANSWERED') return !isAns && !ans?.is_doubtful;
    return true;
  });

  const getTypeLabel = (type?: string) => {
    switch (type) {
      case 'PG_KOMPLEKS':
        return 'Kmplx';
      case 'PG_KATEGORI':
        return 'B/S';
      case 'PG_MENJODOHKAN':
        return 'Jodoh';
      case 'URAIAN_ANALISIS':
        return 'Esai';
      default:
        return 'PG';
    }
  };

  return (
    <div className={`bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col ${className}`}>
      {/* Header & Stats */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h4 className="font-semibold text-white text-sm flex items-center gap-2">
          <ListFilter className="w-4 h-4 text-indigo-400" />
          Navigasi Nomor Soal
        </h4>
        <span className="text-xs text-slate-400 font-mono">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Summary Badges */}
      <div className="grid grid-cols-3 gap-2 py-3 text-xs">
        <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-lg p-2 text-center">
          <div className="text-emerald-400 font-bold text-base font-mono">{answeredCount}</div>
          <div className="text-emerald-300 text-[11px]">Dijawab</div>
        </div>
        <div className="bg-amber-950/40 border border-amber-800/60 rounded-lg p-2 text-center">
          <div className="text-amber-400 font-bold text-base font-mono">{doubtfulCount}</div>
          <div className="text-amber-300 text-[11px]">Ragu-ragu</div>
        </div>
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-lg p-2 text-center">
          <div className="text-slate-300 font-bold text-base font-mono">{unansweredCount}</div>
          <div className="text-slate-400 text-[11px]">Belum</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1 text-[11px]">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-2 py-1 rounded-md transition font-medium cursor-pointer ${
            filter === 'ALL'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Semua ({questions.length})
        </button>
        <button
          onClick={() => setFilter('ANSWERED')}
          className={`px-2 py-1 rounded-md transition font-medium cursor-pointer ${
            filter === 'ANSWERED'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Dijawab
        </button>
        <button
          onClick={() => setFilter('DOUBTFUL')}
          className={`px-2 py-1 rounded-md transition font-medium cursor-pointer ${
            filter === 'DOUBTFUL'
              ? 'bg-amber-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Ragu
        </button>
        <button
          onClick={() => setFilter('UNANSWERED')}
          className={`px-2 py-1 rounded-md transition font-medium cursor-pointer ${
            filter === 'UNANSWERED'
              ? 'bg-slate-700 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Belum
        </button>
      </div>

      {/* Questions Grid */}
      <div className="grid grid-cols-5 gap-2 overflow-y-auto max-h-[300px] md:max-h-[380px] pr-1 py-1">
        {filteredQuestions.map(({ q, idx }) => {
          const isCurrent = idx === currentIndex;
          const ans = answers[q.id];
          const isDoubtful = ans?.is_doubtful;
          const isAnswered = isQuestionAnswered(q, ans);

          let btnColor = 'bg-slate-800/80 border-slate-700 text-slate-400 hover:border-slate-500';
          if (isCurrent) {
            btnColor =
              'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900 bg-indigo-600 border-indigo-400 text-white font-bold shadow-lg';
          } else if (isDoubtful) {
            btnColor = 'bg-amber-500/20 border-amber-500/80 text-amber-300 font-semibold';
          } else if (isAnswered) {
            btnColor = 'bg-emerald-500/20 border-emerald-500/80 text-emerald-300 font-semibold';
          }

          return (
            <button
              key={q.id}
              onClick={() => onSelectIndex(idx)}
              className={`h-11 rounded-xl border flex flex-col items-center justify-center transition cursor-pointer relative ${btnColor}`}
            >
              <span className="text-xs font-mono font-medium">{idx + 1}</span>
              <span className="text-[9px] font-semibold opacity-75">
                {getTypeLabel(q.question_type)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-indigo-600 border border-indigo-400 shrink-0" />
          <span>Nomor Aktif</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500 shrink-0" />
          <span>Sudah Dijawab</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500 shrink-0" />
          <span>Ragu-ragu</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700 shrink-0" />
          <span>Belum Dijawab</span>
        </div>
      </div>
    </div>
  );
};
