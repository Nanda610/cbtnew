import React from 'react';
import { ShieldAlert, Maximize2, AlertTriangle, Lock } from 'lucide-react';

interface AntiCheatGuardProps {
  violationsCount: number;
  maxViolations: number;
  isFullscreen: boolean;
  onRequestFullscreen: () => void;
  isWarningModalOpen: boolean;
  warningMessage: string;
  onDismissWarning: () => void;
  isLockedOut?: boolean;
}

export const AntiCheatGuard: React.FC<AntiCheatGuardProps> = ({
  violationsCount,
  maxViolations,
  isFullscreen,
  onRequestFullscreen,
  isWarningModalOpen,
  warningMessage,
  onDismissWarning,
  isLockedOut,
}) => {
  return (
    <>
      {/* Fullscreen reminder bar if student accidentally leaves fullscreen */}
      {!isFullscreen && !isLockedOut && (
        <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-200 px-4 py-2 text-xs md:text-sm flex items-center justify-between z-30">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span>
              <strong>Peringatan Mode Ujian:</strong> Protokol integritas mewajibkan mode Layar Penuh (Fullscreen).
            </span>
          </div>
          <button
            onClick={onRequestFullscreen}
            className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white font-medium px-3 py-1 rounded text-xs transition cursor-pointer shadow"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Aktifkan Fullscreen
          </button>
        </div>
      )}

      {/* Warning Dialog Modal */}
      {isWarningModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-rose-500/80 rounded-2xl max-w-md w-full p-6 shadow-2xl shadow-rose-950/50 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-red-600" />

            <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-400 shadow-inner">
              {violationsCount > maxViolations ? (
                <Lock className="w-8 h-8 animate-bounce" />
              ) : (
                <ShieldAlert className="w-8 h-8 animate-pulse" />
              )}
            </div>

            <h3 className="text-xl font-bold text-white mb-2 tracking-tight">
              {violationsCount > maxViolations ? 'Ujian Dihentikan Otomatis' : 'Peringatan Integritas Ujian!'}
            </h3>

            <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 text-sm text-slate-300 mb-5 leading-relaxed text-left">
              <p className="font-medium text-rose-300 mb-2">{warningMessage}</p>
              <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between">
                  <span>Pelanggaran tercatat:</span>
                  <span className="font-mono font-bold text-rose-400">
                    {violationsCount} / {maxViolations} toleransi
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Status Kamera & Tab:</span>
                  <span className="text-emerald-400">Dipantau Pengawas Sistem</span>
                </div>
              </div>
            </div>

            {violationsCount <= maxViolations ? (
              <button
                onClick={onDismissWarning}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                Saya Mengerti, Kembali ke Soal
              </button>
            ) : (
              <div className="text-xs text-slate-400 italic">
                Jawaban Anda telah dikunci dan dikirim ke server pengawas proktor...
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
