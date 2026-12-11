import { useState, useEffect, useCallback, useRef } from 'react';
import { ViolationLog } from '@/src/types/cbt.ts';

interface AntiCheatOptions {
  enabled: boolean;
  maxViolations?: number;
  leaveThresholdSeconds?: number;
  onMaxViolationsExceeded: () => void;
  onViolationRecorded?: (violation: ViolationLog, totalCount: number) => void;
  initialViolationsCount?: number;
}

export function useAntiCheat({
  enabled,
  maxViolations = 2,
  leaveThresholdSeconds = 5,
  onMaxViolationsExceeded,
  onViolationRecorded,
  initialViolationsCount = 0,
}: AntiCheatOptions) {
  const [violationsCount, setViolationsCount] = useState<number>(initialViolationsCount);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isWarningModalOpen, setIsWarningModalOpen] = useState<boolean>(false);
  const [warningMessage, setWarningMessage] = useState<string>('');
  const [lastLeaveDuration, setLastLeaveDuration] = useState<number>(0);

  const blurTimestampRef = useRef<number | null>(null);
  const isEnabledRef = useRef(enabled);
  isEnabledRef.current = enabled;

  const violationsCountRef = useRef(initialViolationsCount);
  violationsCountRef.current = violationsCount;

  // Record a violation safely
  const triggerViolation = useCallback(
    (reason: string, durationSeconds?: number) => {
      if (!isEnabledRef.current) return;

      const newCount = violationsCountRef.current + 1;
      setViolationsCount(newCount);

      const log: ViolationLog = {
        timestamp: new Date().toISOString(),
        reason,
        duration_seconds: durationSeconds,
      };

      if (onViolationRecorded) {
        onViolationRecorded(log, newCount);
      }

      if (newCount > maxViolations) {
        // Disqualification limit reached!
        setWarningMessage(
          `Batas toleransi pelanggaran terlampaui (${newCount} kali). Sistem mengunci ujian Anda dan mengirim jawaban secara otomatis dengan catatan 'Dicurigai Curang'.`
        );
        setIsWarningModalOpen(true);
        setTimeout(() => {
          onMaxViolationsExceeded();
        }, 1800);
      } else {
        const remaining = maxViolations - newCount + 1;
        setLastLeaveDuration(durationSeconds || 0);
        setWarningMessage(
          `Sistem mendeteksi Anda meninggalkan halaman ujian${
            durationSeconds ? ` selama ${durationSeconds} detik` : ''
          }. Peringatan ke-${newCount} dari ${maxViolations}. Sisa toleransi: ${remaining - 1} kali sebelum ujian diakhiri otomatis!`
        );
        setIsWarningModalOpen(true);
      }
    },
    [maxViolations, onMaxViolationsExceeded, onViolationRecorded]
  );

  // Check Fullscreen state
  const checkFullscreen = useCallback(() => {
    const fs = !!(
      document.fullscreenElement ||
      (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
    );
    setIsFullscreen(fs);
    return fs;
  }, []);

  const requestFullscreenMode = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (
        (document.documentElement as unknown as { webkitRequestFullscreen?: () => Promise<void> })
          .webkitRequestFullscreen
      ) {
        await (
          document.documentElement as unknown as { webkitRequestFullscreen: () => Promise<void> }
        ).webkitRequestFullscreen();
      }
      setIsFullscreen(true);
    } catch {
      // Browsers may block if not user triggered; handle smoothly
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    checkFullscreen();
    requestFullscreenMode();

    // 1. Fullscreen Change Handler
    const handleFullscreenChange = () => {
      const fs = checkFullscreen();
      if (!fs && isEnabledRef.current) {
        triggerViolation('Keluar dari Mode Layar Penuh (Fullscreen)');
      }
    };

    // 2. Tab switch / Blur / Visibility handler
    const handleVisibilityChange = () => {
      if (document.hidden) {
        blurTimestampRef.current = Date.now();
      } else {
        if (blurTimestampRef.current) {
          const elapsedSeconds = Math.round((Date.now() - blurTimestampRef.current) / 1000);
          blurTimestampRef.current = null;
          if (elapsedSeconds >= leaveThresholdSeconds) {
            triggerViolation(`Berpindah tab atau aplikasi`, elapsedSeconds);
          }
        }
      }
    };

    const handleWindowBlur = () => {
      if (!blurTimestampRef.current) {
        blurTimestampRef.current = Date.now();
      }
    };

    const handleWindowFocus = () => {
      if (blurTimestampRef.current) {
        const elapsedSeconds = Math.round((Date.now() - blurTimestampRef.current) / 1000);
        blurTimestampRef.current = null;
        if (elapsedSeconds >= leaveThresholdSeconds) {
          triggerViolation(`Fokus jendela browser terlepas`, elapsedSeconds);
        }
      }
    };

    // 3. Browser Lockout: Prevent Context Menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // 4. Keyboard Lockout: Prevent Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block Ctrl/Cmd combinations
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (
          key === 'c' ||
          key === 'v' ||
          key === 'x' ||
          key === 'u' ||
          key === 'p' ||
          key === 's' ||
          key === 'a' ||
          key === 'j'
        ) {
          e.preventDefault();
          return false;
        }
      }

      // Block F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
        return false;
      }

      // Block PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        return false;
      }

      // Block Ctrl + Shift + I/J/C
      if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === 'i' || key === 'j' || key === 'c') {
          e.preventDefault();
          return false;
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, checkFullscreen, triggerViolation, leaveThresholdSeconds]);

  const closeWarningModal = () => {
    setIsWarningModalOpen(false);
    requestFullscreenMode();
  };

  return {
    violationsCount,
    isFullscreen,
    isWarningModalOpen,
    warningMessage,
    lastLeaveDuration,
    requestFullscreenMode,
    closeWarningModal,
  };
}
