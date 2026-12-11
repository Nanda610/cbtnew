import React from 'react';
import { GraduationCap, Check } from 'lucide-react';
import {
  STANDARD_SMP_CLASS_LEVELS,
  normalizeTargetClasses,
} from '@/src/types/cbt.ts';

interface ClassTargetSelectorProps {
  value?: string[];
  onChange: (nextClasses: string[]) => void;
  availableClasses?: string[];
  label?: string;
  helperText?: string;
  compact?: boolean;
  darkSurface?: boolean;
}

export const ClassTargetSelector: React.FC<ClassTargetSelectorProps> = ({
  value,
  onChange,
  availableClasses = [...STANDARD_SMP_CLASS_LEVELS],
  label = 'Pemilihan Kelas yang Diberikan Ujian Sekolah',
  helperText,
  compact = false,
  darkSurface = true,
}) => {
  const normalized = normalizeTargetClasses(value);
  const isAll = normalized[0] === 'ALL';

  const standardSet = new Set<string>(STANDARD_SMP_CLASS_LEVELS);
  const rombels = availableClasses.filter((c) => !standardSet.has(c));

  const toggleClass = (targetClass: string) => {
    if (targetClass === 'ALL') {
      onChange(['ALL']);
      return;
    }

    if (isAll) {
      onChange([targetClass]);
      return;
    }

    const exists = normalized.includes(targetClass);
    const next = exists
      ? normalized.filter((c) => c !== targetClass)
      : [...normalized, targetClass];

    onChange(next.length > 0 ? next : ['ALL']);
  };

  const getDisplayGradeLabel = (grade: string) => {
    if (grade === 'Kelas 7') return 'Kelas 7 (VII)';
    if (grade === 'Kelas 8') return 'Kelas 8 (VIII)';
    if (grade === 'Kelas 9') return 'Kelas 9 (IX)';
    return grade;
  };

  return (
    <div
      className={`${
        compact ? 'p-2.5 rounded-xl' : 'p-3.5 rounded-2xl'
      } border ${
        darkSurface
          ? 'bg-slate-950/75 border-slate-800'
          : 'bg-slate-900/80 border-slate-700/80'
      } space-y-2`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>{label}</span>
        </label>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
          {isAll ? 'Semua Kelas (VII–IX)' : normalized.join(', ')}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => toggleClass('ALL')}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer flex items-center gap-1 ${
            isAll
              ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm shadow-cyan-600/30'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          {isAll && <Check className="w-3 h-3" />}
          <span>Semua Kelas</span>
        </button>

        {STANDARD_SMP_CLASS_LEVELS.map((grade) => {
          const active = !isAll && normalized.includes(grade);
          return (
            <button
              key={grade}
              type="button"
              onClick={() => toggleClass(grade)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm shadow-indigo-600/30'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {active && <Check className="w-3 h-3" />}
              <span>{getDisplayGradeLabel(grade)}</span>
            </button>
          );
        })}
      </div>

      {rombels.length > 0 && (
        <div className="pt-1.5 border-t border-slate-800/80 space-y-1">
          <span className="text-[10px] text-slate-400 font-medium block">
            Atau pilih kelas / rombel spesifik peserta:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 max-h-20 overflow-y-auto">
            {rombels.map((rombel) => {
              const active = !isAll && normalized.includes(rombel);
              return (
                <button
                  key={rombel}
                  type="button"
                  onClick={() => toggleClass(rombel)}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition cursor-pointer flex items-center gap-1 ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-400'
                      : 'bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800'
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5" />}
                  <span>{rombel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {helperText && (
        <p className="text-[10px] text-slate-400 leading-snug">{helperText}</p>
      )}
    </div>
  );
};
