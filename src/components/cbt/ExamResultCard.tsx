import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, XCircle, MinusCircle, LogOut, ShieldCheck, ShieldAlert, FileText } from 'lucide-react';
import { ExamResult, InstitutionSettings, Question } from '@/src/types/cbt.ts';
import { getQuestions } from '@/src/lib/storage.ts';
import { AutoCorrectionExamReviewModal } from '@/src/components/admin/AutoCorrectionExamReviewModal.tsx';

interface ExamResultCardProps {
  result: ExamResult;
  settings: InstitutionSettings;
  questions?: Question[];
  onLogout: () => void;
}

export const ExamResultCard: React.FC<ExamResultCardProps> = ({
  result,
  settings,
  questions,
  onLogout,
}) => {
  const isPassed = result.passing_status === 'LULUS';
  const [showReviewModal, setShowReviewModal] = useState(false);
  const examQuestions = questions || getQuestions();

  useEffect(() => {
    if (isPassed && result.violations_count <= 2) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Safe confetti fallback
      }
    }
  }, [isPassed, result.violations_count]);

  return (
    <div className="max-w-2xl w-full mx-auto p-4 md:p-6 animate-in fade-in duration-300">
      {/* Printable Sheet Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden print:border-black print:bg-white print:text-black print:shadow-none">
        {/* Top Header */}
        <div className="text-center pb-6 border-b border-slate-800 print:border-black/20">
          <div className="text-xs font-semibold tracking-wider uppercase text-indigo-400 print:text-indigo-700 mb-1">
            {settings.exam_event_name}
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white print:text-black">
            {settings.school_name}
          </h2>
          <p className="text-xs text-slate-400 print:text-gray-600 mt-1">
            Tahun Pelajaran {settings.academic_year} • Bukti Hasil Asesmen CBT
          </p>
        </div>

        {/* Participant & Exam Details */}
        <div className="grid grid-cols-2 gap-3 my-6 text-xs bg-slate-950/60 print:bg-gray-50 p-4 rounded-2xl border border-slate-800/80 print:border-gray-200">
          <div>
            <div className="text-slate-400 print:text-gray-500">Nama Peserta</div>
            <div className="font-bold text-white print:text-black text-sm">{result.participant_name}</div>
          </div>
          <div>
            <div className="text-slate-400 print:text-gray-500">Nomor Peserta</div>
            <div className="font-mono font-bold text-white print:text-black text-sm">{result.exam_number}</div>
          </div>
          <div>
            <div className="text-slate-400 print:text-gray-500">Kelas / Rombel</div>
            <div className="font-semibold text-slate-200 print:text-gray-800">{result.class_name}</div>
          </div>
          <div>
            <div className="text-slate-400 print:text-gray-500">Mata Pelajaran</div>
            <div className="font-semibold text-slate-200 print:text-gray-800">{result.subject_name}</div>
          </div>
        </div>

        {/* Big Score Box */}
        <div className="text-center my-6 py-6 px-4 rounded-3xl bg-gradient-to-b from-slate-800/50 to-slate-950 border border-slate-800 print:from-white print:to-white print:border-gray-300">
          <div className="text-xs font-medium text-slate-400 print:text-gray-600 uppercase tracking-wider mb-2">
            Perolehan Nilai Akhir
          </div>
          <div className="text-6xl md:text-7xl font-black font-mono tracking-tight text-white print:text-black">
            {result.final_score}
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                isPassed
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 print:bg-emerald-100 print:text-emerald-800'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 print:bg-rose-100 print:text-rose-800'
              }`}
            >
              {isPassed ? 'LULUS (MEMENUHI KKM)' : 'BELUM MEMENUHI KKM'}
            </span>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs mb-6">
          <div className="p-3 bg-emerald-950/30 border border-emerald-800/50 rounded-xl print:bg-gray-50 print:border-gray-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1 print:text-emerald-600" />
            <div className="font-bold text-base text-emerald-400 print:text-emerald-700 font-mono">
              {result.total_correct}
            </div>
            <div className="text-slate-400 print:text-gray-600 text-[11px]">Benar</div>
          </div>

          <div className="p-3 bg-rose-950/30 border border-rose-800/50 rounded-xl print:bg-gray-50 print:border-gray-200">
            <XCircle className="w-4 h-4 text-rose-400 mx-auto mb-1 print:text-rose-600" />
            <div className="font-bold text-base text-rose-400 print:text-rose-700 font-mono">
              {result.total_wrong}
            </div>
            <div className="text-slate-400 print:text-gray-600 text-[11px]">Salah</div>
          </div>

          <div className="p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl print:bg-gray-50 print:border-gray-200">
            <MinusCircle className="w-4 h-4 text-slate-400 mx-auto mb-1 print:text-gray-500" />
            <div className="font-bold text-base text-slate-300 print:text-gray-700 font-mono">
              {result.total_empty}
            </div>
            <div className="text-slate-400 print:text-gray-600 text-[11px]">Kosong</div>
          </div>

          <div className="p-3 bg-indigo-950/30 border border-indigo-800/50 rounded-xl print:bg-gray-50 print:border-gray-200">
            <Award className="w-4 h-4 text-indigo-400 mx-auto mb-1 print:text-indigo-600" />
            <div className="font-bold text-base text-indigo-300 print:text-indigo-700 font-mono">
              {result.total_questions}
            </div>
            <div className="text-slate-400 print:text-gray-600 text-[11px]">Total Soal</div>
          </div>
        </div>

        {/* Security Integrity Note */}
        <div className="mb-6 p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs flex items-center justify-between print:border-gray-300">
          <div className="flex items-center gap-2">
            {result.violations_count === 0 ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            )}
            <span className="text-slate-300 print:text-gray-700">Integritas Ujian:</span>
          </div>
          <span
            className={`font-semibold ${
              result.violations_count === 0
                ? 'text-emerald-400'
                : result.violations_count > 2
                ? 'text-rose-400'
                : 'text-amber-400'
            }`}
          >
            {result.violations_count === 0
              ? 'Bersih (0 Pelanggaran)'
              : result.violations_count > 2
              ? `Terkunci Curang (${result.violations_count} Pelanggaran)`
              : `Catatan (${result.violations_count} Pelanggaran)`}
          </span>
        </div>

        {/* Timestamp */}
        <div className="text-center text-[11px] text-slate-400 print:text-gray-500 mb-6">
          Selesai pada: {new Date(result.completed_at).toLocaleString('id-ID')}
        </div>

        {/* Action Buttons (Hidden when printing) */}
        <div className="space-y-2.5 print:hidden">
          <button
            type="button"
            onClick={() => setShowReviewModal(true)}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/40"
          >
            <FileText className="w-4 h-4 text-emerald-100" />
            Lihat Koreksi Otomatis &amp; Pembahasan Soal
          </button>

          <button
            onClick={onLogout}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-900/40"
          >
            <LogOut className="w-4 h-4" />
            Selesai / Logout
          </button>
        </div>
      </div>

      {/* Modal Koreksi Otomatis & Pembahasan Soal */}
      {showReviewModal && (
        <AutoCorrectionExamReviewModal
          result={result}
          questions={examQuestions}
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </div>
  );
};
