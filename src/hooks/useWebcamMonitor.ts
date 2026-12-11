import { useState, useEffect, useRef, useCallback } from 'react';
import { FaceStatus, StudentMonitoringFeed } from '@/src/types/cbt.ts';
import {
  updateStudentMonitoringFeed,
  addMonitoringViolationLog,
  getProctorWarning,
  clearProctorWarning,
  subscribeToRealtimeSync,
  getGlobalStreamingResolution,
} from '@/src/lib/storage.ts';
import { globalCameraManager } from '@/src/lib/cameraManager.ts';
import {
  broadcastStudentFeed,
  broadcastFaceStatusChange,
  broadcastCameraToggle,
  subscribeToProctorBroadcasts,
} from '@/src/lib/broadcastSync.ts';

export interface UseWebcamMonitorOptions {
  participantId: string;
  participantName: string;
  participantNumber: string;
  examId: string;
  examTitle?: string;
  currentQuestion?: number;
  totalQuestions?: number;
  answeredCount?: number;
  remainingSeconds?: number;
  isLockedCheating?: boolean;
  enabled?: boolean;
  /** Foreground processing interval in milliseconds (default: 2500ms = 0.4 fps) */
  foregroundIntervalMs?: number;
  /** Reduced frame rate interval for background/hidden tab in milliseconds (default: 5000ms = 0.2 fps) */
  backgroundIntervalMs?: number;
  /** High-quality snapshot width for crisp monitoring view (default: 320px) */
  snapshotWidth?: number;
  /** High-quality snapshot height for crisp monitoring view (default: 240px) */
  snapshotHeight?: number;
  /** JPEG encoding quality for clear facial identification (default: 0.78) */
  snapshotQuality?: number;
}

export function useWebcamMonitor({
  participantId,
  participantName,
  participantNumber,
  examId,
  examTitle,
  currentQuestion = 1,
  totalQuestions = 1,
  answeredCount = 0,
  remainingSeconds = 0,
  isLockedCheating = false,
  enabled = true,
  foregroundIntervalMs = 2500,
  backgroundIntervalMs = 5000,
  snapshotWidth = 256,
  snapshotHeight = 144,
  snapshotQuality = 0.35,
}: UseWebcamMonitorOptions) {
  const [stream, setStream] = useState<MediaStream | null>(() => globalCameraManager.getStream());
  const [isCameraActive, setIsCameraActive] = useState<boolean>(() => globalCameraManager.isStreamActive());
  const [isSimulated, setIsSimulated] = useState<boolean>(() => globalCameraManager.isSimulatedCamera());
  const [isPermissionDenied, setIsPermissionDenied] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [faceStatus, setFaceStatus] = useState<FaceStatus>('NORMAL');
  const [faceMessage, setFaceMessage] = useState<string>('Wajah terpusat normal');
  const [fps, setFps] = useState<number>(8);
  const [latencyMs, setLatencyMs] = useState<number>(45);
  const [isUltraLowMode, setIsUltraLowMode] = useState<boolean>(false);
  const [networkQuality, setNetworkQuality] = useState<'GOOD' | 'FAIR' | 'POOR'>('GOOD');

  const lastSnapshotRef = useRef<string | null>(null);
  const isHeartbeatInFlightRef = useRef<boolean>(false);
  const [activeWarning, setActiveWarning] = useState<string | null>(null);
  const [violationCount, setViolationCount] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const abnormalStreakRef = useRef<{ status: FaceStatus; count: number }>({ status: 'NORMAL', count: 0 });
  const highLatencyStreakRef = useRef<number>(0);
  const lastCaptureTimeRef = useRef<number>(Date.now());
  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize or start camera
  const startCamera = useCallback(async (allowSimulated: boolean = true): Promise<boolean> => {
    // If active stream already present from CameraCheckModal, reuse immediately
    if (globalCameraManager.isStreamActive()) {
      setIsCameraActive(true);
      setIsSimulated(globalCameraManager.isSimulatedCamera());
      setStream(globalCameraManager.getStream());
      if (videoRef.current) {
        globalCameraManager.attachToVideo(videoRef.current);
      }
      return true;
    }

    try {
      setCameraError(null);
      setIsPermissionDenied(false);

      const { stream: newStream, isSimulated: sim } = await globalCameraManager.requestCamera(allowSimulated);
      setStream(newStream);
      setIsCameraActive(true);
      setIsSimulated(sim);

      if (videoRef.current) {
        globalCameraManager.attachToVideo(videoRef.current);
      }

      broadcastCameraToggle(participantId, true);
      return true;
    } catch (err: any) {
      console.warn('Webcam start error:', err);
      setIsCameraActive(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setIsPermissionDenied(true);
        setCameraError('Izin akses kamera ditolak. Harap izinkan akses kamera di peramban.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('Perangkat webcam tidak ditemukan.');
      } else {
        setCameraError('Gagal mengaktifkan kamera pengawas: ' + (err.message || 'Kesalahan hardware'));
      }
      return false;
    }
  }, [participantId]);

  // Stop camera
  const stopCamera = useCallback(() => {
    globalCameraManager.stopCamera();
    setStream(null);
    setIsCameraActive(false);
    setIsSimulated(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    broadcastCameraToggle(participantId, false);
  }, [participantId]);

  // Video element ref callback
  const attachVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node) {
      globalCameraManager.attachToVideo(node);
    }
  }, []);

  // Sync to video whenever stream or camera state updates
  useEffect(() => {
    if (videoRef.current && globalCameraManager.isStreamActive()) {
      globalCameraManager.attachToVideo(videoRef.current);
    }
  }, [stream, isCameraActive]);

  // Capture frame and broadcast heartbeat with zero-latency BroadcastChannel
  const captureAndSync = useCallback(() => {
    const video = videoRef.current;
    const isReady = globalCameraManager.isStreamActive() && (video?.videoWidth || globalCameraManager.isSimulatedCamera());

    if (!video || !isReady) {
      // Still send lightweight heartbeat so proctor knows student is connected to the exam
      updateStudentMonitoringFeed({
        participant_id: participantId,
        participant_name: participantName,
        participant_number: participantNumber,
        exam_id: examId,
        exam_title: examTitle,
        camera_active: isCameraActive,
        current_question: currentQuestion,
        total_questions: totalQuestions,
        answered_count: answeredCount,
        remaining_seconds: remainingSeconds,
        is_locked_cheating: isLockedCheating,
        violation_count: violationCount,
      });

      if (!isHeartbeatInFlightRef.current) {
        isHeartbeatInFlightRef.current = true;
        fetch('/api/monitoring/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            participant_id: participantId,
            participant_name: participantName,
            participant_number: participantNumber,
            exam_id: examId,
            exam_title: examTitle,
            camera_active: isCameraActive,
            current_question: currentQuestion,
            total_questions: totalQuestions,
            answered_count: answeredCount,
            remaining_seconds: remainingSeconds,
            is_locked_cheating: isLockedCheating,
            violation_count: violationCount,
          }),
        })
          .catch(() => {})
          .finally(() => {
            isHeartbeatInFlightRef.current = false;
          });
      }
      return;
    }

    try {
      // Measure frame timing & latency stats
      const now = Date.now();
      const elapsed = Math.max(1, now - lastCaptureTimeRef.current);
      lastCaptureTimeRef.current = now;

      // Dynamic resolution & compression decision based on global proctor setting
      const globalResSetting = getGlobalStreamingResolution();
      let targetWidth = snapshotWidth;
      let targetHeight = snapshotHeight;
      let targetQuality = snapshotQuality;

      if (globalResSetting === '144p') {
        targetWidth = 256;
        targetHeight = 144;
        targetQuality = 0.35;
      } else if (globalResSetting === '240p') {
        targetWidth = 426;
        targetHeight = 240;
        targetQuality = 0.40;
      } else if (globalResSetting === '360p') {
        targetWidth = 640;
        targetHeight = 360;
        targetQuality = 0.45;
      } else if (globalResSetting === '480p') {
        targetWidth = 854;
        targetHeight = 480;
        targetQuality = 0.50;
      }

      const activeWidth = isUltraLowMode && globalResSetting === 'AUTO' ? 192 : targetWidth;
      const activeHeight = isUltraLowMode && globalResSetting === 'AUTO' ? 108 : targetHeight;
      const activeQuality = isUltraLowMode && globalResSetting === 'AUTO' ? 0.20 : targetQuality;

      if (!canvasRef.current || canvasRef.current.width !== activeWidth || canvasRef.current.height !== activeHeight) {
        canvasRef.current = document.createElement('canvas');
        canvasRef.current.width = activeWidth;
        canvasRef.current.height = activeHeight;
      }
      const canvas = canvasRef.current;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, activeWidth, activeHeight);

      // High-performance vision analysis (<0.3ms)
      const analysis = globalCameraManager.analyzeCanvas(canvas, ctx);

      // Only trigger React state updates when face status has actually changed
      setFaceStatus((prev) => (prev !== analysis.status ? analysis.status : prev));
      setFaceMessage((prev) => (prev !== analysis.message ? analysis.message : prev));

      // 144p or Ultra-Low JPEG snapshot (ultra low latency)
      const snapshotUrl = canvas.toDataURL('image/jpeg', activeQuality);
      lastSnapshotRef.current = snapshotUrl;

      // Anomaly detection
      if (analysis.status !== 'NORMAL') {
        if (abnormalStreakRef.current.status === analysis.status) {
          abnormalStreakRef.current.count += 1;
        } else {
          abnormalStreakRef.current = { status: analysis.status, count: 1 };
        }

        // After 6 consecutive abnormal checks (~5s), record violation log
        if (abnormalStreakRef.current.count === 6) {
          setViolationCount((prev) => prev + 1);
          addMonitoringViolationLog({
            participant_id: participantId,
            participant_name: participantName,
            participant_number: participantNumber,
            violation_type: analysis.status === 'LOOKING_AWAY' ? 'LOOKING_AWAY' : 'NO_FACE',
            description: analysis.message,
            snapshot_url: snapshotUrl,
          });
        }
      } else {
        abnormalStreakRef.current = { status: 'NORMAL', count: 0 };
      }

      // Instant zero-latency cross-session broadcast (<2ms) via BroadcastChannel API
      broadcastFaceStatusChange(participantId, analysis.status, analysis.message, snapshotUrl);

      // Heartbeat roundtrip latency & auto-fallback trigger
      const startTime = Date.now();

      // Update storage feed in memory
      const feedPayload: Partial<StudentMonitoringFeed> & { participant_id: string } = {
        participant_id: participantId,
        participant_name: participantName,
        participant_number: participantNumber,
        exam_id: examId,
        exam_title: examTitle,
        camera_active: true,
        last_snapshot_url: snapshotUrl,
        face_status: analysis.status,
        face_status_message: analysis.message,
        current_question: currentQuestion,
        total_questions: totalQuestions,
        answered_count: answeredCount,
        remaining_seconds: remainingSeconds,
        is_locked_cheating: isLockedCheating,
        violation_count: violationCount,
        fps: isUltraLowMode ? 4 : 8,
        latency_ms: latencyMs,
        is_ultra_low: isUltraLowMode,
        network_quality: networkQuality,
      };

      updateStudentMonitoringFeed(feedPayload);

      // Send to backend relay with request throttling (skip if previous fetch still in-flight)
      if (!isHeartbeatInFlightRef.current) {
        isHeartbeatInFlightRef.current = true;
        fetch('/api/monitoring/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(feedPayload),
        })
          .then((r) => r.json())
          .then((res) => {
            const measuredLatency = Date.now() - startTime;
            setLatencyMs(measuredLatency);

            // Auto-fallback decision engine:
            if (measuredLatency > 800) {
              highLatencyStreakRef.current += 1;
              if (highLatencyStreakRef.current >= 2) {
                setIsUltraLowMode(true);
                setNetworkQuality('POOR');
              } else {
                setNetworkQuality('FAIR');
              }
            } else if (measuredLatency > 350) {
              setNetworkQuality('FAIR');
            } else {
              highLatencyStreakRef.current = 0;
              setNetworkQuality('GOOD');
              if (measuredLatency < 250 && isUltraLowMode) {
                setIsUltraLowMode(false); // Auto-recover when latency is low
              }
            }

            if (res?.pendingWarning?.message) {
              setActiveWarning(res.pendingWarning.message);
            }
          })
          .catch(() => {
            setNetworkQuality('POOR');
          })
          .finally(() => {
            isHeartbeatInFlightRef.current = false;
          });
      }
    } catch (e) {
      console.warn('Frame capture error:', e);
    }
  }, [
    isCameraActive,
    participantId,
    participantName,
    participantNumber,
    examId,
    examTitle,
    currentQuestion,
    totalQuestions,
    answeredCount,
    remainingSeconds,
    isLockedCheating,
    violationCount,
    snapshotWidth,
    snapshotHeight,
    snapshotQuality,
    isUltraLowMode,
    latencyMs,
    networkQuality,
  ]);

  // Check for proctor warnings
  const checkProctorWarning = useCallback(() => {
    const warning = getProctorWarning(participantId);
    if (warning && warning.message) {
      setActiveWarning(warning.message);
    }
  }, [participantId]);

  const dismissWarning = useCallback(() => {
    setActiveWarning(null);
    clearProctorWarning(participantId);
    fetch('/api/monitoring/clear-warn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participant_id: participantId }),
    }).catch(() => {});
  }, [participantId]);

  // Auto-start camera on mount if enabled
  useEffect(() => {
    if (enabled) {
      startCamera(true);
    }
  }, [enabled, startCamera]);

  // Adaptive frame rate scheduler: lower frame rate for background processing
  // Foreground: foregroundIntervalMs (default 2500ms = 0.4 fps)
  // Background / Hidden Tab: backgroundIntervalMs (default 5000ms = 0.2 fps)
  useEffect(() => {
    if (!enabled) return;

    let timer: NodeJS.Timeout | null = null;

    const scheduleNext = (delayOverride?: number) => {
      if (timer) clearTimeout(timer);
      const isHidden = typeof document !== 'undefined' && document.hidden;
      const delay = delayOverride ?? (isHidden ? backgroundIntervalMs : foregroundIntervalMs);

      timer = setTimeout(() => {
        captureAndSync();
        checkProctorWarning();
        scheduleNext();
      }, delay);
    };

    // Initial immediate capture
    captureAndSync();
    scheduleNext();

    // Adapt frame rate dynamically when student tab is hidden vs focused
    const handleVisibility = () => {
      if (typeof document === 'undefined') return;
      if (!document.hidden) {
        // Returned to foreground: immediate capture and switch to active cadence
        captureAndSync();
        scheduleNext(foregroundIntervalMs);
      } else {
        // Tab backgrounded: throttle to lower frame rate to reduce CPU and network latency
        scheduleNext(backgroundIntervalMs);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled, captureAndSync, checkProctorWarning, foregroundIntervalMs, backgroundIntervalMs]);

  // Subscribe to real-time events (warning, unlock, lock)
  useEffect(() => {
    const unsubscribe = subscribeToRealtimeSync((type) => {
      if (type === 'proctor_warning') {
        checkProctorWarning();
      }
    });

    const handleCustomWarning = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.participant_id === participantId && detail?.message) {
        setActiveWarning(detail.message);
      }
    };

    window.addEventListener('cbt:proctor_warning', handleCustomWarning);

    // Instant cross-tab sync via BroadcastChannel API
    const unsubscribeBroadcast = subscribeToProctorBroadcasts((payload) => {
      if (payload.type === 'PROCTOR_WARNING' && payload.participantId === participantId) {
        if (payload.warningMessage) {
          setActiveWarning(payload.warningMessage);
        }
      } else if (payload.type === 'PROCTOR_WARNING_CLEAR' && payload.participantId === participantId) {
        setActiveWarning(null);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeBroadcast();
      window.removeEventListener('cbt:proctor_warning', handleCustomWarning);
    };
  }, [participantId, checkProctorWarning]);

  return {
    stream,
    isCameraActive,
    isSimulated,
    isPermissionDenied,
    cameraError,
    faceStatus,
    faceMessage,
    lastSnapshot: lastSnapshotRef.current,
    activeWarning,
    violationCount,
    fps,
    latencyMs,
    isUltraLowMode,
    networkQuality,
    startCamera,
    stopCamera,
    attachVideoRef,
    dismissWarning,
  };
}
