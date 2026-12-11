import React, { useState } from 'react';
import { Send, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface ConfirmSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  answeredCount: number;
  doubtfulCount: number;
  unansweredCount: number;
  totalQuestions: number;
  remainingSeconds: number;
}

export const ConfirmSubmitModal: React.FC<ConfirmSubmitModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  answeredCount,
  doubtfulCount,
  unansweredCount,
  totalQuestions,
  remainingSeconds,
}) => {
  const [hasConfirmedAgreement, setHasConfirmedAgreement] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setHasConfirmedAgreement(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const minutesLeft = Math.floor(remainingSeconds / 60);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl text-left relative overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Send className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Konfirmasi Pengiriman Jawaban</h3>
            <p className="text-xs text-slate-400">Pastikan Anda telah memeriksa kembali seluruh jawaban</p>
          </div>
        </div>

        {/* Warning if unanswered or doubtful */}
        {(unansweredCount > 0 || doubtfulCount > 0) && (
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <span className="font-semibold">Perhatian:</span> Masih terdapat{' '}
              {unansweredCount > 0 && <span className="font-bold underline">{unansweredCount} soal kosong</span>}
              {unansweredCount > 0 && doubtfulCount > 0 && ' dan '}
              {doubtfulCount > 0 && <span className="font-bold underline">{doubtfulCount} soal ditandai ragu-ragu</span>}.
            </div>
          </div>
        )}

        {/* Breakdown Card */}
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 mb-4 space-y-2 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Total Soal:</span>
            <span className="font-mono font-bold text-white">{totalQuestions}</span>
          </div>
          <div className="flex justify-between text-emerald-400">
            <span>Sudah Dijawab Mantap:</span>
            <span className="font-mono font-bold">{answeredCount}</span>
          </div>
          <div className="flex justify-between text-amber-400">
            <span>Ditandai Ragu-ragu:</span>
            <span className="font-mono font-bold">{doubtfulCount}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Belum Dijawab:</span>
            <span className="font-mono font-bold">{unansweredCount}</span>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex justify-between text-indigo-300 font-medium">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Sisa Waktu:
            </span>
            <span className="font-mono">{minutesLeft} Menit</span>
          </div>
        </div>

        {/* Checkbox agreement */}
        <label className="flex items-start gap-2.5 text-xs text-slate-300 mb-6 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hasConfirmedAgreement}
            onChange={(e) => setHasConfirmedAgreement(e.target.checked)}
            className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Saya telah memeriksa jawaban saya dan yakin ingin mengakhiri sesi ujian sekarang.</span>
        </label>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition cursor-pointer text-center"
          >
            Batal & Lanjut Mengerjakan
          </button>
          <button
            type="button"
            disabled={!hasConfirmedAgreement}
            onClick={onConfirm}
            className={`flex-1 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
              hasConfirmedAgreement
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/50'
                : 'bg-indigo-600/40 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Kirim Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};
