import React, { useMemo, useState } from 'react';
import { Check, PencilLine, X } from 'lucide-react';
import { Exam, ExamResult, Question } from '@/src/types/cbt.ts';

interface ManualScoreModalProps {
  result: ExamResult;
  questions: Question[];
  exam?: Exam;
  onClose: () => void;
  onSave: (result: ExamResult) => void;
}

function answerText(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Tidak dijawab';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(', ');
  return JSON.stringify(value);
}

export const ManualScoreModal: React.FC<ManualScoreModalProps> = ({
  result,
  questions,
  exam,
  onClose,
  onSave,
}) => {
  const examQuestions = useMemo(() => {
    const matched = questions.filter((question) => question.exam_id === result.exam_id);
    return matched.length > 0 ? matched : [];
  }, [questions, result.exam_id]);
  const [score, setScore] = useState(String(result.final_score ?? 0));
  const [note, setNote] = useState(result.manual_note || '');
  const [statuses, setStatuses] = useState<Record<string, 'BENAR' | 'SALAH' | 'KOSONG'>>(
    result.manual_item_status || {}
  );
  const [error, setError] = useState('');

  const counted = examQuestions.reduce(
    (summary, question) => {
      const status = statuses[question.id];
      if (status === 'BENAR') summary.correct += 1;
      else if (status === 'SALAH') summary.wrong += 1;
      else if (status === 'KOSONG') summary.empty += 1;
      return summary;
    },
    { correct: 0, wrong: 0, empty: 0 }
  );

  const applyCalculatedScore = () => {
    const total = examQuestions.length || result.total_questions || 1;
    const next = Math.round((counted.correct / total) * 1000) / 10;
    setScore(String(next));
  };

  const handleSave = () => {
    const finalScore = Number(score);
    if (!Number.isFinite(finalScore) || finalScore < 0 || finalScore > 100) {
      setError('Nilai manual harus berupa angka 0 sampai 100.');
      return;
    }
    const kkm = exam?.kkm || 75;
    const reviewedCount = Object.keys(statuses).length;
    onSave({
      ...result,
      final_score: Math.round(finalScore * 10) / 10,
      passing_status: finalScore >= kkm ? 'LULUS' : 'TIDAK_LULUS',
      total_correct: reviewedCount > 0 ? counted.correct : result.total_correct,
      total_wrong: reviewedCount > 0 ? counted.wrong : result.total_wrong,
      total_empty: reviewedCount > 0 ? counted.empty : result.total_empty,
      score_source: 'MANUAL',
      manual_note: note.trim(),
      manual_corrected_at: new Date().toISOString(),
      manual_item_status: statuses,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 p-5">
          <div>
            <div className="flex items-center gap-2 text-amber-300">
              <PencilLine className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wide">Koreksi Manual</span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-white">{result.participant_name}</h3>
            <p className="text-xs text-slate-400">
              {result.exam_number} • {result.subject_name} • KKM {exam?.kkm || 75}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-5 md:grid-cols-[280px_1fr]">
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Nilai akhir manual
              <input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={score}
                onChange={(event) => setScore(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-lg font-black text-white outline-none focus:border-amber-400"
              />
            </label>
            <button
              type="button"
              onClick={applyCalculatedScore}
              className="w-full rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-200"
            >
              Hitung dari butir benar ({counted.correct})
            </button>
            <label className="block text-xs font-semibold text-slate-300">
              Catatan koreksi
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={5}
                placeholder="Alasan perubahan nilai atau catatan penguji"
                className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
              />
            </label>
            {error && <p className="text-xs font-semibold text-rose-300">{error}</p>}
          </div>

          <div className="space-y-2">
            {examQuestions.length === 0 ? (
              <p className="rounded-xl border border-slate-800 p-4 text-sm text-slate-400">
                Soal ujian ini tidak ditemukan. Nilai akhir tetap dapat diubah secara manual.
              </p>
            ) : (
              examQuestions.map((question, index) => (
                <div key={question.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-200">Soal {index + 1}</span>
                    <span className="text-[10px] text-slate-500">Kunci: {question.correct_answer || 'tersimpan'}</span>
                  </div>
                  <p className="line-clamp-2 text-xs text-slate-400">{question.question_text.replace(/<[^>]*>/g, ' ')}</p>
                  <p className="mt-1 text-xs text-sky-200">Jawaban: {answerText(result.detail_answers?.[question.id])}</p>
                  <div className="mt-2 flex gap-1">
                    {(['BENAR', 'SALAH', 'KOSONG'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatuses((prev) => ({ ...prev, [question.id]: status }))}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                          statuses[question.id] === status
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-800 p-4">
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200">
            Batal
          </button>
          <button type="button" onClick={handleSave} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950">
            <Check className="h-3.5 w-3.5" />
            Simpan Nilai Manual
          </button>
        </div>
      </div>
    </div>
  );
};
