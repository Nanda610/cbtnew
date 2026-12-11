import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  X,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  UploadCloud,
  DownloadCloud,
  Copy,
  Check,
  KeyRound,
  Globe,
  Terminal,
  FileDown,
} from 'lucide-react';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  checkSupabaseConnection,
  SUPABASE_SQL_SETUP_SCRIPT,
  SupabaseConfig,
  SupabaseConnectionStatus,
} from '@/src/lib/supabase.ts';
import {
  pushAllDataToSupabase,
  pullAllDataFromSupabase,
} from '@/src/lib/storage.ts';

interface SupabaseSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncCompleted?: () => void;
}

export const SupabaseSyncModal: React.FC<SupabaseSyncModalProps> = ({
  isOpen,
  onClose,
  onSyncCompleted,
}) => {
  const [config, setConfig] = useState<SupabaseConfig>(getSupabaseConfig);
  const [status, setStatus] = useState<SupabaseConnectionStatus | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const sqlTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const runConnectionCheck = async (customCfg?: SupabaseConfig) => {
    setIsChecking(true);
    try {
      const res = await checkSupabaseConnection(customCfg || config);
      setStatus(res);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const current = getSupabaseConfig();
      setConfig(current);
      setActionMessage(null);
      runConnectionCheck(current);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = () => {
    const saved = saveSupabaseConfig(config);
    setConfig(saved);
    setActionMessage({
      type: 'success',
      text: 'Konfigurasi kredensial Supabase berhasil disimpan.',
    });
    runConnectionCheck(saved);
  };

  const handlePushToSupabase = async () => {
    setIsPushing(true);
    setActionMessage(null);
    try {
      saveSupabaseConfig(config);
      const res = await pushAllDataToSupabase();
      if (res.success) {
        setActionMessage({
          type: 'success',
          text: `Berhasil mengunggah ${res.syncedKeys.length} koleksi data CBT ke Supabase (${config.projectName})!`,
        });
        await runConnectionCheck(config);
      } else {
        setActionMessage({
          type: 'warning',
          text:
            'Tabel public.cbt_store belum dibuat di Supabase. Silakan salin & jalankan Skrip SQL di bawah ini pada menu SQL Editor di Dashboard Supabase Anda terlebih dahulu.',
        });
        await runConnectionCheck(config);
      }
    } finally {
      setIsPushing(false);
    }
  };

  const handlePullFromSupabase = async () => {
    setIsPulling(true);
    setActionMessage(null);
    try {
      saveSupabaseConfig(config);
      const res = await pullAllDataFromSupabase();
      if (res.success) {
        if (res.updatedKeys.length > 0) {
          setActionMessage({
            type: 'success',
            text: `Berhasil menarik & menyinkronkan ${res.updatedKeys.length} koleksi data dari Supabase (${res.updatedKeys.join(', ')})!`,
          });
          if (onSyncCompleted) onSyncCompleted();
        } else {
          setActionMessage({
            type: 'warning',
            text: 'Tabel Supabase aktif tetapi masih kosong. Klik "Unggah Data Lokal ke Supabase (Push)" untuk mengisi data.',
          });
        }
      } else {
        setActionMessage({
          type: 'warning',
          text: 'Gagal menarik data. Pastikan Skrip SQL di bawah sudah dijalankan pada SQL Editor Supabase (CBTPROJEK).',
        });
      }
      await runConnectionCheck(config);
    } finally {
      setIsPulling(false);
    }
  };

  const handleCopySql = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(SUPABASE_SQL_SETUP_SCRIPT);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && sqlTextareaRef.current) {
      try {
        sqlTextareaRef.current.focus();
        sqlTextareaRef.current.select();
        sqlTextareaRef.current.setSelectionRange(0, SUPABASE_SQL_SETUP_SCRIPT.length);
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
    }

    if (sqlTextareaRef.current) {
      sqlTextareaRef.current.focus();
      sqlTextareaRef.current.select();
    }

    setCopiedSql(true);
    setActionMessage({
      type: 'success',
      text: copied
        ? 'Skrip SQL berhasil disalin ke Clipboard! Sekarang buka SQL Editor di Supabase (CBTPROJEK), tekan Ctrl+V (Paste), lalu klik Run.'
        : 'Teks Skrip SQL telah diblok/dipilih otomatis. Tekan Ctrl+C pada keyboard Anda untuk menyalinnya.',
    });
    setTimeout(() => setCopiedSql(false), 3500);
  };

  const handleDownloadSqlFile = () => {
    const blob = new Blob([SUPABASE_SQL_SETUP_SCRIPT], {
      type: 'application/sql;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(config.projectName || 'CBTPROJEK').toLowerCase()}_supabase_setup.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setActionMessage({
      type: 'success',
      text: 'File .SQL berhasil diunduh! Anda dapat membuka atau menyalin isinya ke SQL Editor Supabase.',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-slate-900 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <span>Koneksi Database Supabase</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {config.projectName} • {config.projectId}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Sinkronisasi Cloud Mandiri ke Supabase REST v1 (Database Cloud Mandiri Terpisah)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Status Banner */}
          <div
            className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
              status?.tableReady
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                : status?.reachable
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {status?.tableReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider">
                  {isChecking
                    ? 'Memeriksa Koneksi Supabase...'
                    : status?.tableReady
                    ? 'TERHUBUNG & TABEL SIAP (READY)'
                    : status?.reachable
                    ? 'SERVER SUPABASE TERHUBUNG (MENUNGGU INISIALISASI TABEL SQL)'
                    : 'BELUM TERHUBUNG'}
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  {status?.message || 'Memverifikasi endpoint REST v1 Supabase...'}
                </p>
              </div>
            </div>

            <button
              onClick={() => runConnectionCheck(config)}
              disabled={isChecking}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              <span>Cek Ulang</span>
            </button>
          </div>

          {actionMessage && (
            <div
              className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                actionMessage.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : actionMessage.type === 'warning'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
              }`}
            >
              {actionMessage.text}
            </div>
          )}

          {/* One-Time SQL Schema Initializer - Placed prominently at top so it is immediately accessible */}
          <div className="bg-slate-950 border-2 border-emerald-500/50 rounded-xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>
                  SKRIP SQL INISIALISASI SUPABASE ({config.projectName} • public.cbt_store)
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>Berhasil Disalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Skrip SQL</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSqlFile}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Unduh File .SQL</span>
                </button>
              </div>
            </div>

            <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-3 text-[11px] text-amber-200/90 leading-relaxed space-y-1">
              <p className="font-bold text-amber-300">
                Mengapa SQL Editor di Dashboard Supabase ({config.projectName}) tampak kosong?
              </p>
              <p>
                Project Supabase baru memang memiliki SQL Editor yang kosong secara bawaan. Klik{' '}
                <strong className="text-white">Salin Skrip SQL</strong> di atas (atau klik kotak
                kode di bawah lalu tekan <strong className="text-white">Ctrl+C</strong>), buka menu{' '}
                <span className="font-mono text-emerald-300">
                  Supabase Dashboard &rarr; SQL Editor &rarr; New Query
                </span>
                , tempelkan (<strong className="text-white">Ctrl+V</strong>), lalu klik tombol{' '}
                <strong className="text-emerald-300">Run</strong>.
              </p>
            </div>

            <textarea
              ref={sqlTextareaRef}
              readOnly
              value={SUPABASE_SQL_SETUP_SCRIPT}
              onClick={(e) => e.currentTarget.select()}
              rows={11}
              className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-lg p-3 text-[11px] font-mono text-emerald-300 leading-relaxed resize-y focus:outline-none selection:bg-emerald-500/30"
            />
          </div>

          {/* Push / Pull Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handlePushToSupabase}
              disabled={isPushing || isPulling}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition cursor-pointer"
            >
              <UploadCloud className={`w-4 h-4 ${isPushing ? 'animate-bounce' : ''}`} />
              <span>
                {isPushing
                  ? 'Mengunggah ke Supabase...'
                  : 'Unggah Data Lokal ke Supabase (Push)'}
              </span>
            </button>

            <button
              onClick={handlePullFromSupabase}
              disabled={isPushing || isPulling}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-950/50 transition cursor-pointer"
            >
              <DownloadCloud className={`w-4 h-4 ${isPulling ? 'animate-bounce' : ''}`} />
              <span>
                {isPulling
                  ? 'Menarik Data dari Supabase...'
                  : 'Tarik Data dari Supabase (Pull)'}
              </span>
            </button>
          </div>

          {/* Credentials Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Project Name
              </label>
              <input
                type="text"
                value={config.projectName}
                onChange={(e) => setConfig({ ...config, projectName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Project ID (Ref)
              </label>
              <input
                type="text"
                value={config.projectId}
                onChange={(e) => setConfig({ ...config, projectId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>Supabase REST v1 Endpoint URL</span>
              </label>
              <input
                type="text"
                value={config.restUrl}
                onChange={(e) => setConfig({ ...config, restUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-emerald-300 font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>Public API Key (Publishable / Anon Key)</span>
              </label>
              <input
                type="text"
                value={config.publicApiKey}
                onChange={(e) => setConfig({ ...config, publicApiKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-300 font-mono"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                  className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                />
                <span>Aktifkan Sinkronisasi Otomatis ke Supabase saat Online</span>
              </label>
              <button
                onClick={handleSaveConfig}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white transition cursor-pointer"
              >
                Simpan Konfigurasi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

