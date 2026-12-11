import React, { useState, useEffect } from 'react';
import {
  WifiOff,
  Download,
  CheckCircle2,
  HardDrive,
  ShieldCheck,
  X,
  Laptop,
  Database,
  RefreshCw,
  Lock,
  FileCode2,
  Unplug,
  Loader2,
} from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall.ts';
import {
  isOfflineModeEnabled,
  setOfflineModeEnabled,
  getReleaseVersionLock,
  lockCurrentReleaseVersion,
  ReleaseVersionLockInfo,
} from '@/src/lib/offlineEngine.ts';
import {
  downloadDatabaseBackupJson,
  downloadStandaloneHostingHtml,
} from '@/src/lib/storage.ts';

interface PWAOfflineControlProps {
  compact?: boolean;
}

export const PWAOfflineControl: React.FC<PWAOfflineControlProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [offlineActive, setOfflineActive] = useState<boolean>(() => isOfflineModeEnabled());
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [swReady, setSwReady] = useState<boolean>(false);
  const [versionLock, setVersionLock] = useState<ReleaseVersionLockInfo>(() => getReleaseVersionLock());
  const [versionInput, setVersionInput] = useState<string>(() => getReleaseVersionLock().version_label);
  const [isExportingHtml, setIsExportingHtml] = useState<boolean>(false);
  const [exportStatusMsg, setExportStatusMsg] = useState<string>('');

  useEffect(() => {
    const syncState = () => {
      setOfflineActive(isOfflineModeEnabled());
      setVersionLock(getReleaseVersionLock());
    };
    window.addEventListener('cbt:offline_mode_changed', syncState);
    window.addEventListener('cbt:version_lock_changed', syncState);
    window.addEventListener('online', syncState);
    window.addEventListener('offline', syncState);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('cbt:offline_mode_changed', syncState);
      window.removeEventListener('cbt:version_lock_changed', syncState);
      window.removeEventListener('online', syncState);
      window.removeEventListener('offline', syncState);
    };
  }, []);

  const handleToggleOfflineMode = (nextState: boolean) => {
    setOfflineModeEnabled(nextState);
    setOfflineActive(nextState);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await promptInstall();
    } else {
      setIsModalOpen(true);
    }
  };

  const handleLockVersion = () => {
    const updated = lockCurrentReleaseVersion(versionInput || 'v1.0-Mandiri');
    setVersionLock(updated);
    setExportStatusMsg(`Versi "${updated.version_label}" berhasil dikunci (${updated.release_id})!`);
    setTimeout(() => setExportStatusMsg(''), 4000);
  };

  const handleExportStandaloneHtml = async () => {
    setIsExportingHtml(true);
    setExportStatusMsg('');
    try {
      const res = await downloadStandaloneHostingHtml(versionInput || versionLock.version_label);
      setVersionLock(getReleaseVersionLock());
      setExportStatusMsg(
        `Berhasil mengunduh paket mandiri "${res.filename}"! Siap diunggah ke Hosting Luar / dibuka Offline secara mandiri tanpa terpengaruh perubahan master.`
      );
    } catch {
      setExportStatusMsg('Gagal membuat berkas HTML mandiri. Silakan coba lagi.');
    } finally {
      setIsExportingHtml(false);
    }
  };

  return (
    <>
      {/* Offline Engine, Version Lock & External Hosting Isolation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl text-slate-100 relative">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-sky-500 to-indigo-500" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Unplug className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-white flex flex-wrap items-center gap-2">
                    <span>Pusat Aplikasi Offline &amp; Isolasi Hosting Luar</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      MODE MANDIRI TERISOLASI 100%
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Mandiri penuh: Perubahan versi selanjutnya di master tidak akan mengubah rilis yang sudah di-publish
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Offline Mode Switch */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 mb-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <WifiOff className="w-4 h-4 text-emerald-400" />
                    Mode Aplikasi Offline Mandiri (Tanpa Koneksi Cloud)
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Seluruh bank soal, peserta, kartu ID Card, ujian siswa, suara pembicara (TTS), dan koreksi esai berjalan 100% mandiri di perangkat/hosting Anda tanpa ketergantungan server luar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleOfflineMode(!offlineActive)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0 border ${
                    offlineActive
                      ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-950/50'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {offlineActive ? 'AKTIF (100% OFFLINE)' : 'AKTIFKAN OFFLINE'}
                </button>
              </div>
            </div>

            {/* 2. Release Version Lock & Standalone Hosting Package Exporter */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-500/40 mb-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-amber-400" />
                  Kunci Versi Rilis &amp; Paket Hosting Luar (Anti-Ikut Perubahan Versi Baru)
                </div>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono font-bold text-amber-300">
                  ID Rilis: {versionLock.release_id}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Ketika Anda mengunduh <strong>File Aplikasi Mandiri (.HTML)</strong> di bawah ini lalu mengunggahnya ke <strong>Hosting Luar</strong> (cPanel, Netlify, Vercel, GitHub Pages, Blogger) atau membukanya secara offline, aplikasi tersebut <strong>sudah mandiri 100%</strong>. Saat Anda nantinya memperbarui master aplikasi ke <strong>versi selanjutnya</strong>, aplikasi yang sudah di-publish di Hosting Luar <strong>tidak akan mengikuti perubahan tersebut</strong>.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <div className="flex-1">
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Label Versi Rilis yang Dikunci:
                  </label>
                  <input
                    type="text"
                    value={versionInput}
                    onChange={(e) => setVersionInput(e.target.value)}
                    placeholder="Contoh: v1.0-Ujian-Utama-2026"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleLockVersion}
                  className="sm:self-end px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Kunci Label Versi
                </button>
              </div>

              {exportStatusMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs font-semibold">
                  {exportStatusMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isExportingHtml}
                  onClick={handleExportStandaloneHtml}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold transition cursor-pointer shadow-lg shadow-emerald-950/50"
                >
                  {isExportingHtml ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Membungkus Aplikasi Mandiri...</span>
                    </>
                  ) : (
                    <>
                      <FileCode2 className="w-4 h-4" />
                      <span>Unduh Aplikasi Mandiri (.HTML) Hosting Luar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadDatabaseBackupJson();
                    setExportStatusMsg('Cadangan database (.JSON) untuk versi ini berhasil diunduh!');
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <Database className="w-4 h-4 text-amber-400" />
                  <span>Unduh Snapshot Database (.JSON)</span>
                </button>
              </div>
            </div>

            {/* 3. Isolation & Offline Guarantee Checklist */}
            <div className="space-y-2 mb-5 text-xs">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="text-white">Mandiri Penuh &amp; Terisolasi:</strong> Tidak ada sinkronisasi ke database cloud eksternal baik saat offline maupun saat di-online-kan di Hosting Luar.
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="text-white">Isolasi Versi Rilis (*Version Lock*):</strong> Mengedit master aplikasi ke versi selanjutnya tidak akan mengubah tampilan, soal, atau data pada versi yang sudah di-publish di Hosting Luar.
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <RefreshCw className={`w-4 h-4 shrink-0 ${swReady ? 'text-emerald-400' : 'text-sky-400'}`} />
                <span>
                  <strong className="text-white">100% Berjalan Offline Tanpa Internet:</strong>{' '}
                  {swReady
                    ? 'Service Worker & seluruh aset lokal siap dijalankan tanpa koneksi internet.'
                    : 'Seluruh kode, rumus KaTeX, dan database disimpan langsung di memori lokal.'}
                </span>
              </div>
            </div>

            {/* 4. Install as Desktop / Mobile Offline App */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-800">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    await promptInstall();
                    setIsModalOpen(false);
                  }}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer shadow-md"
                >
                  <Laptop className="w-4 h-4" />
                  Instal Aplikasi Offline ke Laptop / HP (PWA)
                </button>
              ) : (
                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    {isInstalled
                      ? 'Aplikasi sudah terinstal sebagai aplikasi offline di perangkat ini.'
                      : isIOS
                      ? 'Di Safari iOS: Ketuk Bagikan -> "Tambah ke Layar Utama" untuk mode offline.'
                      : 'Gunakan berkas .HTML Mandiri di atas untuk meng-online-kan di Hosting Luar atau dibuka tanpa internet.'}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
