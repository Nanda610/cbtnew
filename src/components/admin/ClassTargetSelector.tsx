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

  const grades = ['7', '8', '9'] as const;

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

        {grades.map((grade) => {
          const active = !isAll && (normalized.includes(grade) || normalized.includes(`Kelas ${grade}`));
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
              <span>{grade}</span>
            </button>
          );
        })}
      </div>

      {helperText && (
        <p className="text-[10px] text-slate-400 leading-snug">{helperText}</p>
      )}
    </div>
  );
};
