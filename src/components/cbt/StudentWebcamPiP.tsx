import React, { useState } from 'react';
import {
  Video,
  VideoOff,
  AlertTriangle,
  ShieldAlert,
  Minimize2,
  Maximize2,
  X,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { FaceStatus } from '@/src/types/cbt.ts';

interface StudentWebcamPiPProps {
  attachVideoRef: (node: HTMLVideoElement | null) => void;
  isCameraActive: boolean;
  isSimulated?: boolean;
  faceStatus: FaceStatus;
  faceMessage: string;
  activeWarning: string | null;
  onDismissWarning: () => void;
  onStartCamera?: () => void;
  isEmbedded?: boolean;
  isMobileCompactBar?: boolean;
  fps?: number;
  latencyMs?: number;
  isUltraLowMode?: boolean;
  networkQuality?: 'GOOD' | 'FAIR' | 'POOR';
}

export const StudentWebcamPiP: React.FC<StudentWebcamPiPProps> = ({
  attachVideoRef,
  isCameraActive,
  isSimulated = false,
  faceStatus,
  faceMessage,
  activeWarning,
  onDismissWarning,
  onStartCamera,
  isEmbedded = false,
  isMobileCompactBar = false,
  fps = 10,
  latencyMs = 38,
  isUltraLowMode = false,
  networkQuality = 'GOOD',
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isStreamHidden, setIsStreamHidden] = useState<boolean>(false);

  return (
    <div className={isEmbedded ? "w-full select-none transition-all duration-300" : "fixed bottom-4 right-4 z-40 select-none transition-all duration-300"}>
      {/* Proctor Warning Popup Overlay (High Priority) */}
      {activeWarning && (
        <div className="mb-2 w-full bg-rose-950 border-2 border-rose-500 rounded-2xl p-3.5 shadow-2xl text-white animate-bounce">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              Peringatan Proktor!
            </div>
            <button
              type="button"
              onClick={onDismissWarning}
              className="text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
              title="Tutup Peringatan"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-rose-100 font-medium mt-1.5 leading-relaxed">
            {activeWarning}
          </p>
          <button
            type="button"
            onClick={onDismissWarning}
            className="mt-2 w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[11px] font-bold text-center transition-colors cursor-pointer"
          >
            Saya Mengerti &amp; Kembali Fokus
          </button>
        </div>
      )}

      {/* Special Compact Horizontal Mobile Bar Mode (for HP screens / Mobile view) */}
      {isMobileCompactBar ? (
        <div className="w-full bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-2.5 shadow-xl transition-all">
          {isStreamHidden ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isCameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span className="truncate">CCTV Latar Belakang</span>
                <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800/40">
                  {latencyMs} ms
                </span>
              </div>
              {/* Always mount video so webcam remains capturing */}
              <video
                ref={attachVideoRef}
                autoPlay
                playsInline
                muted
                className="hidden"
              />
              <button
                type="button"
                onClick={() => setIsStreamHidden(false)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/60 px-2.5 py-1 rounded-xl transition-all cursor-pointer shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Tampilkan Stream</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="relative w-28 h-16 sm:w-36 sm:h-20 bg-slate-950 rounded-xl overflow-hidden shrink-0 border border-slate-800">
                <video
                  ref={attachVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transform scale-x-[-1] ${
                    isCameraActive ? 'block' : 'hidden'
                  }`}
                />
                {!isCameraActive && (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-1 bg-slate-950">
                    <VideoOff className="w-4 h-4 text-rose-400" />
                    <span className="text-[9px] text-slate-400">Nonaktif</span>
                  </div>
                )}
                {isCameraActive && (
                  <div className="absolute top-1 right-1 bg-slate-950/85 backdrop-blur-sm border border-slate-700/80 text-[8px] font-mono px-1 py-0.2 rounded text-cyan-300">
                    {latencyMs}ms
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between py-0.5 overflow-hidden">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isCameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                      }`}
                    />
                    <span className="text-xs font-bold text-slate-100 truncate">
                      CCTV HP Ringkas
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsStreamHidden(true)}
                    className="flex items-center gap-1 text-[10px] font-bold text-amber-300 hover:text-amber-200 bg-amber-950/70 hover:bg-amber-900 border border-amber-800/60 px-2 py-0.5 rounded-lg transition-all cursor-pointer shrink-0"
                  >
                    <EyeOff className="w-3 h-3" />
                    <span>Sembunyikan</span>
                  </button>
                </div>

                <div className="text-[11px] font-medium mt-1">
                  {faceStatus === 'NORMAL' ? (
                    <span className="text-emerald-400 font-semibold truncate flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Wajah Terfokus
                    </span>
                  ) : faceStatus === 'LOOKING_AWAY' ? (
                    <span className="text-amber-400 font-semibold truncate flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      Harap Hadap Layar
                    </span>
                  ) : (
                    <span className="text-rose-400 font-semibold truncate flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-400" />
                      Wajah Tak Terlihat
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1 text-[9px] font-mono text-slate-400">
                  <span className="text-cyan-400 bg-cyan-950/80 px-1.5 py-0.2 rounded border border-cyan-800/40">
                    {fps} FPS
                  </span>
                  <span className="text-slate-300">144p HD</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Standard Card / Embedded PiP Container */
        <div
          className={`bg-slate-900/95 backdrop-blur-md border rounded-2xl overflow-hidden shadow-xl transition-all duration-300 ${
            faceStatus === 'NORMAL'
              ? 'border-slate-700/80'
              : faceStatus === 'LOOKING_AWAY'
              ? 'border-amber-500 shadow-amber-500/20'
              : 'border-rose-500 shadow-rose-500/30'
          } ${isEmbedded ? 'w-full' : isMinimized ? 'w-48' : 'w-56 sm:w-64'}`}
        >
          {/* Header Bar */}
          <div className="bg-slate-950/90 px-3 py-1.5 flex items-center justify-between border-b border-slate-800 text-[11px]">
            <div className="flex items-center gap-1.5 truncate">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isCameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span className="font-semibold text-slate-200 truncate">
                {isCameraActive
                  ? isSimulated
                    ? 'Pengawas Simulasi'
                    : 'Pengawas CCTV Aktif'
                  : 'Kamera Nonaktif'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {!isCameraActive && onStartCamera && (
                <button
                  type="button"
                  onClick={onStartCamera}
                  className="text-cyan-400 hover:text-cyan-300 p-0.5 transition-colors cursor-pointer"
                  title="Aktifkan Kamera"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsStreamHidden(!isStreamHidden)}
                className="text-amber-400 hover:text-amber-300 p-0.5 transition-colors cursor-pointer"
                title={isStreamHidden ? 'Tampilkan Video Kamera' : 'Sembunyikan Video Kamera'}
              >
                {isStreamHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-slate-400 hover:text-slate-200 p-0.5 transition-colors cursor-pointer"
                title={isMinimized ? 'Perbesar Video' : 'Perkecil Video'}
              >
                {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
              </button>
            </div>
          </div>

          {/* Video Frame */}
          {!isMinimized && (
            <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
              {/* Always mounted video element for immediate stream playback */}
              <video
                ref={attachVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform scale-x-[-1] will-change-transform transform-gpu ${
                  isCameraActive && !isStreamHidden ? 'block' : 'hidden'
                }`}
              />

              {isStreamHidden && (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1 p-3 text-center bg-slate-950/90">
                  <EyeOff className="w-6 h-6 text-amber-400" />
                  <span className="text-[10px] text-slate-200 font-semibold">
                    Stream Disembunyikan Siswa
                  </span>
                  <span className="text-[9px] text-slate-400">
                    Pengawasan Latar Belakang Tetap Aktif
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsStreamHidden(false)}
                    className="mt-1 px-2.5 py-0.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 rounded text-[10px] font-bold cursor-pointer"
                  >
                    Tampilkan Video
                  </button>
                </div>
              )}

              {!isCameraActive && !isStreamHidden && (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1.5 p-3 text-center bg-slate-950">
                  <VideoOff className="w-6 h-6 text-rose-400" />
                  <span className="text-[10px] text-slate-300 font-semibold">
                    Kamera Belum Terhubung
                  </span>
                  {onStartCamera && (
                    <button
                      type="button"
                      onClick={onStartCamera}
                      className="mt-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <Video className="w-3 h-3" />
                      Nyalakan Kamera
                    </button>
                  )}
                </div>
              )}

              {/* Network Latency & Connection Health Overlay Indicator */}
              {isCameraActive && !isStreamHidden && (
                <div className="absolute top-1.5 right-1.5 bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[9px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1.5 text-slate-200 shadow-md">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    networkQuality === 'GOOD'
                      ? 'bg-emerald-400 animate-pulse'
                      : networkQuality === 'FAIR'
                      ? 'bg-amber-400'
                      : 'bg-rose-400 animate-ping'
                  }`} />
                  <span className="font-semibold text-slate-300">{latencyMs} ms</span>
                  <span className="text-slate-500">|</span>
                  <span className={isUltraLowMode ? "text-amber-300 font-bold" : "text-cyan-300"}>
                    {isUltraLowMode ? "ULTRA LOW" : `${fps} FPS`}
                  </span>
                </div>
              )}

              {/* Subtle corner crosshairs for surveillance feel */}
              <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-white/30 pointer-events-none" />
              <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-white/30 pointer-events-none" />
              <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-white/30 pointer-events-none" />
              <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-white/30 pointer-events-none" />

              {/* Badge when simulated */}
              {isCameraActive && isSimulated && !isStreamHidden && (
                <div className="absolute bottom-1.5 left-1.5 bg-cyan-950/80 border border-cyan-500/40 text-[9px] text-cyan-300 font-mono px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Video className="w-2.5 h-2.5" />
                  SIMULASI
                </div>
              )}
            </div>
          )}

          {/* Status Strip */}
          <div className="px-3 py-1.5 bg-slate-950/80 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 truncate">
              {faceStatus === 'NORMAL' ? (
                <span className="text-emerald-400 font-semibold truncate flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {isCameraActive ? 'Wajah Terpusat' : 'Kamera Siap'}
                </span>
              ) : faceStatus === 'LOOKING_AWAY' ? (
                <span className="text-amber-400 font-semibold truncate flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                  Harap Hadap Layar
                </span>
              ) : (
                <span className="text-rose-400 font-semibold truncate flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                  Wajah Tak Terlihat
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className={`text-[9px] font-mono px-1 py-0.5 rounded border ${
                networkQuality === 'GOOD'
                  ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800/40'
                  : networkQuality === 'FAIR'
                  ? 'text-amber-400 bg-amber-950/60 border-amber-800/40'
                  : 'text-rose-400 bg-rose-950/60 border-rose-800/40'
              }`}>
                {networkQuality === 'GOOD' ? 'PING OK' : networkQuality === 'FAIR' ? 'SEDANG' : 'LAG'}
              </span>
              <span className="text-[9px] text-cyan-400/90 font-mono bg-cyan-950/60 border border-cyan-800/40 px-1 py-0.5 rounded">
                144p HD
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

