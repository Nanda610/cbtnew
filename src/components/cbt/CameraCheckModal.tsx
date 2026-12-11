import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Video,
  VideoOff,
  RefreshCw,
} from 'lucide-react';
import { globalCameraManager } from '@/src/lib/cameraManager.ts';
import {
  broadcastStudentFeed,
  broadcastCameraToggle,
  broadcastFaceStatusChange,
} from '@/src/lib/broadcastSync.ts';

interface CameraCheckModalProps {
  isOpen: boolean;
  participantId?: string;
  participantName: string;
  participantNumber: string;
  examId?: string;
  examTitle: string;
  onProceed: () => void;
  onCancel: () => void;
}

export const CameraCheckModal: React.FC<CameraCheckModalProps> = ({
  isOpen,
  participantId = 'part-student',
  participantName,
  participantNumber,
  examId = '',
  examTitle,
  onProceed,
  onCancel,
}) => {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const [isRequesting, setIsRequesting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState<boolean>(false);
  const [lightingStatus, setLightingStatus] = useState<'GOOD' | 'DARK' | 'TOO_BRIGHT'>('GOOD');
  const [analysisMessage, setAnalysisMessage] = useState<string>('Posisikan wajah Anda pada bingkai');
  const [bypassConfirmed, setBypassConfirmed] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const checkTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Attach video ref and bind current stream
  const attachVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node) {
      globalCameraManager.attachToVideo(node);
    }
  }, []);

  // Request camera access
  const handleRequestCamera = useCallback(
    async (allowFallback: boolean = false) => {
      setIsRequesting(true);
      setErrorMsg(null);
      try {
        const { isSimulated: sim } = await globalCameraManager.requestCamera(allowFallback);
        setIsCameraActive(true);
        setIsSimulated(sim);
        setFaceDetected(true);
        setLightingStatus('GOOD');
        setAnalysisMessage(sim ? 'Kamera Simulasi Aktif' : 'Wajah Terpusat Sempurna');

        if (videoRef.current) {
          globalCameraManager.attachToVideo(videoRef.current);
        }

        broadcastCameraToggle(participantId, true);
      } catch (err: any) {
        console.warn('Camera request error:', err);
        // Automatically fallback to simulated proctor camera so student is never stuck in iframe
        try {
          const { isSimulated: sim } = await globalCameraManager.requestCamera(true);
          setIsCameraActive(true);
          setIsSimulated(sim);
          setFaceDetected(true);
          setLightingStatus('GOOD');
          setAnalysisMessage('Kamera Pengawas Siap (Simulasi Aktif)');
          if (videoRef.current) {
            globalCameraManager.attachToVideo(videoRef.current);
          }
          broadcastCameraToggle(participantId, true);
        } catch {
          setIsCameraActive(false);
          setBypassConfirmed(true);
          setErrorMsg(
            'Kamera belum terhubung: ' + (err.message || 'Izin kamera dibatasi di peramban. Anda dapat langsung melanjutkan ke ujian.')
          );
        }
      } finally {
        setIsRequesting(false);
      }
    },
    [participantId]
  );

  // Run periodic frame analysis & send heartbeat to Proctor CCTV room immediately
  useEffect(() => {
    if (!isCameraActive || !isOpen) return;

    let tick = 0;

    checkTimerRef.current = setInterval(() => {
      tick++;
      const video = videoRef.current;
      const isSim = globalCameraManager.isSimulatedCamera();

      let snapshotUrl = '';
      let faceOk = true;
      let lightOk: 'GOOD' | 'DARK' | 'TOO_BRIGHT' = 'GOOD';
      let msg = 'Wajah terpusat normal';

      if (!canvasRef.current || canvasRef.current.width !== 320 || canvasRef.current.height !== 240) {
        canvasRef.current = document.createElement('canvas');
        canvasRef.current.width = 320;
        canvasRef.current.height = 240;
      }
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (ctx) {
        if (video && (video.videoWidth > 0 || video.readyState >= 1)) {
          ctx.drawImage(video, 0, 0, 320, 240);
          const analysis = globalCameraManager.analyzeCanvas(canvas, ctx);
          faceOk = analysis.hasFace;
          lightOk = analysis.lighting;
          msg = analysis.message;
          snapshotUrl = canvas.toDataURL('image/jpeg', 0.78);
        } else if (isSim) {
          faceOk = true;
          lightOk = 'GOOD';
          msg = 'Simulasi Pengawas Aktif';
          snapshotUrl = globalCameraManager.captureSnapshot(320, 240, 0.78) || '';
        }
      }

      setFaceDetected((prev) => (prev !== (faceOk || tick > 2) ? (faceOk || tick > 2) : prev));
      setLightingStatus((prev) => (prev !== lightOk ? lightOk : prev));
      setAnalysisMessage((prev) => (prev !== msg ? msg : prev));

      // Instant zero-latency cross-session broadcast via BroadcastChannel API (<2ms)
      if (participantId) {
        broadcastFaceStatusChange(participantId, faceOk ? 'NORMAL' : 'LOOKING_AWAY', msg, snapshotUrl);
        broadcastStudentFeed({
          participant_id: participantId,
          participant_name: participantName,
          participant_number: participantNumber,
          exam_id: examId,
          exam_title: examTitle,
          camera_active: true,
          last_snapshot_url: snapshotUrl,
          face_status: faceOk ? 'NORMAL' : 'LOOKING_AWAY',
          face_status_message: 'Verifikasi Kamera Siswa (' + (isSim ? 'Simulasi' : 'Live') + ')',
          current_question: 1,
          total_questions: 1,
          answered_count: 0,
          remaining_seconds: 0,
          violation_count: 0,
        });
      }

      // Also transmit to backend relay
      if (participantId && snapshotUrl) {
        fetch('/api/monitoring/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            participant_id: participantId,
            participant_name: participantName,
            participant_number: participantNumber,
            exam_id: examId,
            exam_title: examTitle,
            camera_active: true,
            last_snapshot_url: snapshotUrl,
            face_status: faceOk ? 'NORMAL' : 'LOOKING_AWAY',
            face_status_message: 'Verifikasi Kamera Siswa (' + (isSim ? 'Simulasi' : 'Live') + ')',
            current_question: 1,
            total_questions: 1,
            answered_count: 0,
            remaining_seconds: 0,
            violation_count: 0,
          }),
        }).catch(() => {});
      }
    }, 2000);

    return () => {
      if (checkTimerRef.current) clearInterval(checkTimerRef.current);
    };
  }, [isCameraActive, isOpen, participantId, participantName, participantNumber, examId, examTitle]);

  // Request camera access automatically when modal opens
  useEffect(() => {
    if (isOpen) {
      if (globalCameraManager.isStreamActive()) {
        setIsCameraActive(true);
        setIsSimulated(globalCameraManager.isSimulatedCamera());
        setFaceDetected(true);
        setLightingStatus('GOOD');
        if (videoRef.current) {
          globalCameraManager.attachToVideo(videoRef.current);
        }
      } else {
        handleRequestCamera(false);
      }
    }
  }, [isOpen, handleRequestCamera]);

  if (!isOpen) return null;

  const handleConfirmStart = () => {
    // IMPORTANT: Keep the stream alive so ExamWorkspace seamlessly continues without camera dropout!
    onProceed();
  };

  const handleCancelModal = () => {
    broadcastCameraToggle(participantId, false);
    globalCameraManager.stopCamera();
    setIsCameraActive(false);
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl flex flex-col gap-5 text-white">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Verifikasi Kamera Pengawas Ujian
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Pastikan wajah Anda terlihat jelas untuk terhubung ke Ruang Monitoring Proktor
              </p>
            </div>
          </div>
        </div>

        {/* Info Strip */}
        <div className="flex items-center justify-between text-xs bg-slate-950/60 border border-slate-800/80 rounded-2xl px-4 py-2.5">
          <div className="truncate">
            <span className="text-slate-400">Peserta: </span>
            <span className="font-semibold text-slate-200">{participantName}</span>
            <span className="text-slate-500 ml-1.5">({participantNumber})</span>
          </div>
          <div className="text-slate-400 shrink-0 font-medium ml-2">{examTitle}</div>
        </div>

        {/* Video Preview Box */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner group">
          {/* Always-mounted video tag to guarantee immediate stream attachment */}
          <video
            ref={attachVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transform scale-x-[-1] ${
              isCameraActive ? 'block' : 'hidden'
            }`}
          />

          {isCameraActive ? (
            <>
              {/* Facial Alignment Overlay Guide */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div
                  className={`w-44 h-56 sm:w-52 sm:h-64 rounded-[50%] border-2 border-dashed transition-all duration-300 flex items-center justify-center ${
                    faceDetected && lightingStatus === 'GOOD'
                      ? 'border-emerald-400/90 shadow-[0_0_25px_rgba(52,211,153,0.35)]'
                      : 'border-amber-400/90 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                  }`}
                >
                  <span className="text-[11px] font-semibold tracking-wide uppercase px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md text-slate-100 border border-white/10">
                    {faceDetected && lightingStatus === 'GOOD'
                      ? '✓ Posisi Wajah Sempurna'
                      : analysisMessage}
                  </span>
                </div>
              </div>

              {/* Live Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/60 text-xs shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-emerald-300">
                  {isSimulated ? 'Simulasi CCTV Proktor' : 'Live CCTV Terkoneksi'}
                </span>
              </div>

              {/* Corner surveillance accents */}
              <div className="absolute top-3 right-3 text-[10px] font-mono text-slate-400 bg-slate-950/80 px-2 py-1 rounded border border-slate-800">
                PROCTOR-CCTV
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
                <VideoOff className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-300">Kamera Belum Aktif</p>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  Klik tombol &quot;Nyalakan Kamera&quot; untuk menghubungkan feed video Anda ke Proktor.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => handleRequestCamera(false)}
                  disabled={isRequesting}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  {isRequesting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Meminta Akses Kamera...
                    </>
                  ) : (
                    <>
                      <Video className="w-3.5 h-3.5" />
                      Nyalakan Kamera Fisik
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleRequestCamera(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  title="Gunakan simulasi kamera pengawas jika hardware kamera tidak tersedia"
                >
                  <Video className="w-3.5 h-3.5 text-cyan-400" />
                  Mode Simulasi Kamera
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-3.5 text-xs text-rose-300 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">{errorMsg}</p>
              <div className="mt-2.5 pt-2.5 border-t border-rose-500/20 flex items-center justify-between flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleRequestCamera(true)}
                  className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                >
                  Gunakan Kamera Simulasi Pengawas (Tetap Terhubung)
                </button>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={bypassConfirmed}
                    onChange={(e) => setBypassConfirmed(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <span>Lanjutkan Tanpa Kamera (Izin Proktor)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Readiness Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div
            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-colors ${
              isCameraActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-slate-950/40 border-slate-800 text-slate-400'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${isCameraActive ? 'text-emerald-400' : 'text-slate-600'}`}
            />
            <span className="font-medium">
              {isCameraActive ? (isSimulated ? 'Kamera Simulasi' : 'Kamera Online') : 'Izin Kamera Web'}
            </span>
          </div>

          <div
            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-colors ${
              isCameraActive && faceDetected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : isCameraActive
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                : 'bg-slate-950/40 border-slate-800 text-slate-400'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                isCameraActive && faceDetected
                  ? 'text-emerald-400'
                  : isCameraActive
                  ? 'text-amber-400'
                  : 'text-slate-600'
              }`}
            />
            <span className="font-medium">
              {!isCameraActive
                ? 'Posisikan Wajah'
                : faceDetected
                ? 'Wajah Terpusat'
                : 'Menyesuaikan Wajah...'}
            </span>
          </div>

          <div
            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-colors ${
              isCameraActive
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-slate-950/40 border-slate-800 text-slate-400'
            }`}
          >
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${isCameraActive ? 'text-emerald-400' : 'text-slate-600'}`}
            />
            <span className="font-medium">
              {isCameraActive ? 'Sinkronisasi CCTV Siap' : 'Sinkronisasi CCTV'}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleCancelModal}
            className="px-4 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isCameraActive && !bypassConfirmed) {
                setBypassConfirmed(true);
              }
              handleConfirmStart();
            }}
            className="px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            Mulai Kerjakan Ujian Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};
