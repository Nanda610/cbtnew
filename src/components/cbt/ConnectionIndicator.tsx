import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, HardDrive } from 'lucide-react';
import { isOfflineModeEnabled } from '@/src/lib/offlineEngine.ts';

interface ConnectionIndicatorProps {
  isSimulatedOffline?: boolean;
  onToggleSimulatedOffline?: () => void;
  isSyncing?: boolean;
  lastSavedAt?: string;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({
  isSimulatedOffline = false,
  onToggleSimulatedOffline,
  isSyncing = false,
  lastSavedAt,
}) => {
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(true);
  const [isOfflineMandiri, setIsOfflineMandiri] = useState<boolean>(() => isOfflineModeEnabled());

  useEffect(() => {
    setIsBrowserOnline(navigator.onLine);
    setIsOfflineMandiri(isOfflineModeEnabled());

    const handleOnline = () => {
      setIsBrowserOnline(true);
      setIsOfflineMandiri(isOfflineModeEnabled());
    };
    const handleOffline = () => {
      setIsBrowserOnline(false);
      setIsOfflineMandiri(true);
    };
    const handleModeChange = () => {
      setIsOfflineMandiri(isOfflineModeEnabled());
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('cbt:offline_mode_changed', handleModeChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('cbt:offline_mode_changed', handleModeChange);
    };
  }, []);

  const isActuallyOnline = isBrowserOnline && !isSimulatedOffline && !isOfflineMandiri;

  return (
    <div className="flex items-center gap-2">
      {isOfflineMandiri ? (
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
          title={
            lastSavedAt
              ? `Mode Offline Mandiri Aktif • Tersimpan lokal pukul ${new Date(lastSavedAt).toLocaleTimeString()}`
              : 'Mode Offline Mandiri Aktif • Jawaban tersimpan 100% di memori lokal perangkat'
          }
        >
          <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Mode Offline Mandiri (Tersimpan Lokal)</span>
          <span className="sm:hidden">Offline Lokal</span>
        </div>
      ) : isActuallyOnline ? (
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium"
          title={lastSavedAt ? `Terakhir tersinkron: ${new Date(lastSavedAt).toLocaleTimeString()}` : 'Koneksi Stabil'}
        >
          {isSyncing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
          ) : (
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span className="hidden sm:inline">
            {isSyncing ? 'Menyinkronkan...' : 'Sinkron Lokal Aktif'}
          </span>
        </div>
      ) : (
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-semibold animate-pulse"
          title="Jawaban tersimpan aman di memori lokal perangkat Anda"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400" />
          <span>Offline - Jawaban Disimpan di Memori Lokal</span>
        </div>
      )}

      {onToggleSimulatedOffline && !isOfflineMandiri && (
        <button
          type="button"
          onClick={onToggleSimulatedOffline}
          className={`text-[11px] px-2 py-0.5 rounded border transition cursor-pointer ${
            isSimulatedOffline
              ? 'bg-rose-500/20 border-rose-500 text-rose-300 hover:bg-rose-500/30'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Uji coba ketahanan sistem saat koneksi jaringan drop"
        >
          {isSimulatedOffline ? 'Batalkan Offline' : 'Simulasi Putus Jaringan'}
        </button>
      )}
    </div>
  );
};

