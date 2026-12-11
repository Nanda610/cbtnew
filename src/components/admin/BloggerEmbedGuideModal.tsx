import React, { useState } from 'react';
import {
  Code,
  Copy,
  Check,
  Globe,
  Maximize2,
  X,
  HelpCircle,
  ExternalLink,
  Camera,
  Volume2,
  ShieldCheck,
  FileCode2,
  Lock,
  Unplug,
  Download,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import {
  getReleaseVersionLock,
  lockCurrentReleaseVersion,
} from '@/src/lib/offlineEngine.ts';
import {
  downloadStandaloneHostingHtml,
  downloadDatabaseBackupJson,
} from '@/src/lib/storage.ts';

interface BloggerEmbedGuideModalProps {
  onClose: () => void;
  appUrl?: string;
}

/**
 * Checks if a URL points to preview/dev infrastructure (ais-dev-* or ais-pre-*).
 * To guarantee that future changes in master never affect the published external hosting,
 * external hosting must use either the exported Standalone HTML package or the school's own external domain.
 */
function isAiStudioHostedUrl(url: string): boolean {
  const lower = (url || '').toLowerCase();
  return lower.includes('ais-dev-') || lower.includes('ais-pre-') || lower.includes('aistudio.google');
}

export const BloggerEmbedGuideModal: React.FC<BloggerEmbedGuideModalProps> = ({
  onClose,
  appUrl,
}) => {
  const currentOrigin =
    appUrl || (typeof window !== 'undefined' && window.location.origin ? window.location.origin : '');
  const initialHostingUrl = isAiStudioHostedUrl(currentOrigin)
    ? 'https://cbt-ujian.sekolah-anda.sch.id'
    : currentOrigin || 'https://cbt-ujian.sekolah-anda.sch.id';

  const [customPublishedUrl, setCustomPublishedUrl] = useState<string>(initialHostingUrl);
  const effectiveAppUrl = customPublishedUrl.trim() || 'https://cbt-ujian.sekolah-anda.sch.id';
  const isPointingToAiStudio = isAiStudioHostedUrl(effectiveAppUrl);

  const [versionLock, setVersionLock] = useState(() => getReleaseVersionLock());
  const [versionLabel, setVersionLabel] = useState<string>(() => getReleaseVersionLock().version_label);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState('');

  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'STANDALONE_PACKAGE' | 'FULLSCREEN' | 'STANDARD'>('STANDALONE_PACKAGE');

  const handleDownloadStandaloneHtml = async () => {
    setIsExportingHtml(true);
    setExportSuccessMsg('');
    try {
      const res = await downloadStandaloneHostingHtml(versionLabel || 'v1.0-Mandiri');
      setVersionLock(getReleaseVersionLock());
      setExportSuccessMsg(
        `Berhasil mengunduh "${res.filename}"! Unggah file ini ke Hosting Luar Anda (cPanel, Netlify, Vercel, GitHub Pages, atau PC Offline). Versi ini terkunci permanen & mandiri 100%.`
      );
    } catch {
      setExportSuccessMsg('Gagal mengekspor paket HTML mandiri.');
    } finally {
      setIsExportingHtml(false);
    }
  };

  const generateEmbedCode = (mode: 'FULLSCREEN' | 'STANDARD') => {
    if (mode === 'FULLSCREEN') {
      return `<!-- ========================================================================= -->
<!-- KODE EMBED CBT TKA SMP MANDIRI (TERISOLASI PENUH)                         -->
<!-- Versi Rilis Terkunci: ${versionLock.version_label} (${versionLock.release_id}) -->
<!-- Versi ini terkunci mandiri & terisolasi dari perubahan master selanjutnya  -->
<!-- ========================================================================= -->

<meta name="referrer" content="no-referrer" />
<style>
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
    background-color: #020617 !important;
  }
  #cbt-fullscreen-iframe {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    border: none !important;
    margin: 0 !important;
    padding: 0 !important;
    z-index: 999999 !important;
    background-color: #020617 !important;
  }
</style>

<iframe 
  id="cbt-fullscreen-iframe"
  src="${effectiveAppUrl}" 
  referrerpolicy="no-referrer"
  allow="camera *; microphone *; display-capture *; autoplay *; clipboard-write *; fullscreen *"
  allowfullscreen="true"
  loading="eager">
</iframe>

<script>
  (function() {
    function requestCbtFullscreen() {
      var elem = document.getElementById('cbt-fullscreen-iframe');
      if (!elem) return;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (elem.requestFullscreen) { elem.requestFullscreen(); }
        else if (elem.webkitRequestFullscreen) { elem.webkitRequestFullscreen(); }
      }
    }
    document.addEventListener('click', requestCbtFullscreen, { once: false });
    window.addEventListener('load', requestCbtFullscreen);
  })();
</script>`;
    }

    return `<!-- ========================================================================= -->
<!-- KODE EMBED RESPONSIVE CBT TKA SMP MANDIRI (HOSTING LUAR MANDIRI)          -->
<!-- Versi Rilis Terkunci: ${versionLock.version_label} (${versionLock.release_id}) -->
<!-- ========================================================================= -->

<iframe 
  src="${effectiveAppUrl}" 
  width="100%" 
  height="100vh" 
  referrerpolicy="no-referrer"
  style="width: 100%; height: 100vh; min-height: 750px; border: none; margin: 0; padding: 0; display: block; background: #020617;"
  allow="camera *; microphone *; display-capture *; autoplay *; clipboard-write *; fullscreen *"
  allowfullscreen="true">
</iframe>`;
  };

  const currentEmbedCode = generateEmbedCode(activeTab === 'STANDARD' ? 'STANDARD' : 'FULLSCREEN');

  const handleCopy = () => {
    navigator.clipboard.writeText(currentEmbedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="p-5 sm:p-6 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Unplug className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Mode Mandiri Terisolasi 100%
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Kunci Versi: {versionLock.version_label}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                Paket Rilis Hosting Luar, Offline Mandiri &amp; Embed Blogger
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white transition cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Core Isolation Explanation Banner */}
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs sm:text-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Jaminan Isolasi Penuh Aplikasi &amp; Hosting Luar:</span>
            </div>
            <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 leading-relaxed">
              <li>
                <strong>Mandiri Saat Di-Online-kan:</strong> Aplikasi ini telah memutus seluruh ketergantungan server luar. Ketika diunggah ke Hosting Luar dan di-online-kan, seluruh database dan fungsi bekerja independen.
              </li>
              <li>
                <strong>Anti-Ikut Perubahan Versi Selanjutnya:</strong> Unduh <strong>File Aplikasi Mandiri (.HTML)</strong> di bawah ini lalu unggah ke Hosting Luar Anda (cPanel, Netlify, Vercel, GitHub Pages, atau PC Offline). Saat Anda merubah atau memperbarui master aplikasi ke <strong>versi selanjutnya</strong>, aplikasi yang sudah terbit di Hosting Luar <strong>tidak akan pernah mengikuti perubahan tersebut</strong>.
              </li>
            </ul>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('STANDALONE_PACKAGE')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'STANDALONE_PACKAGE'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>1. Unduh Paket Hosting Luar / Offline (.HTML Mandiri)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('FULLSCREEN')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'FULLSCREEN'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>2. Kode Embed Blogger (Layar Penuh)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('STANDARD')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'STANDARD'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>3. Kode iFrame Standar</span>
            </button>
          </div>

          {activeTab === 'STANDALONE_PACKAGE' ? (
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-400" />
                    Ekspor File Aplikasi Mandiri (.HTML) — Versi Terkunci Permanen
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Seluruh kode program, tampilan UI, rumus KaTeX, daftar siswa, ID Card, dan bank soal saat ini dibungkus menjadi <strong>1 file .HTML utuh</strong> yang berdiri sendiri.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Nama / Label Versi yang Akan Di-Publish (Dikunci):
                  </label>
                  <input
                    type="text"
                    value={versionLabel}
                    onChange={(e) => setVersionLabel(e.target.value)}
                    placeholder="Contoh: v1.0-Rilis-Sekolah-Mei-2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const info = lockCurrentReleaseVersion(versionLabel || 'v1.0-Mandiri');
                    setVersionLock(info);
                    setExportSuccessMsg(`Versi "${info.version_label}" (${info.release_id}) berhasil dikunci!`);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Simpan Kunci Versi
                </button>
              </div>

              {exportSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs font-semibold">
                  {exportSuccessMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={isExportingHtml}
                  onClick={handleDownloadStandaloneHtml}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-black transition cursor-pointer shadow-lg shadow-emerald-950/50"
                >
                  {isExportingHtml ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Membangun File .HTML Mandiri...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Unduh Aplikasi Mandiri (.HTML) untuk Hosting Luar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadDatabaseBackupJson();
                    setExportSuccessMsg('Berkas cadangan database (.JSON) berhasil diunduh!');
                  }}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>Unduh Paket Database (.JSON)</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs text-slate-300">
                <div className="font-bold text-white">Cara Meng-online-kan di Hosting Luar Secara Mandiri:</div>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    Klik tombol <strong className="text-emerald-400">Unduh Aplikasi Mandiri (.HTML) untuk Hosting Luar</strong> di atas.
                  </li>
                  <li>
                    Unggah file <code className="text-amber-300 font-mono">.html</code> tersebut (bisa diubah namanya menjadi <code className="text-amber-300 font-mono">index.html</code>) ke <strong>Hosting Luar</strong> Anda (cPanel File Manager, Netlify Drop, Vercel, GitHub Pages, atau buka langsung di komputer laboratorium sekolah secara offline).
                  </li>
                  <li>
                    Karena seluruh kode dan database sudah terkunci di dalam file tersebut, <strong>saat Anda memodifikasi master aplikasi untuk versi selanjutnya, aplikasi di Hosting Luar Anda tidak akan pernah berubah!</strong>
                  </li>
                </ol>
              </div>
            </div>
          ) : (
            <>
              {/* External Hosting Domain Input for Blogger iFrame */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-slate-950 border border-indigo-700/40 shadow-lg space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
                        Alamat Domain Hosting Luar Sekolah Anda:
                      </span>
                    </div>
                    <input
                      type="text"
                      value={customPublishedUrl}
                      onChange={(e) => setCustomPublishedUrl(e.target.value)}
                      placeholder="Masukkan URL Hosting Luar Anda (mis: https://cbt.sekolah.sch.id)..."
                      className="w-full font-mono text-xs text-white bg-slate-950/90 px-3 py-2 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(effectiveAppUrl);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2500);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow ${
                        copiedLink
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Link Tersalin!' : 'Salin URL'}</span>
                    </button>
                  </div>
                </div>

                {isPointingToAiStudio ? (
                  <div className="p-2.5 rounded-xl bg-amber-950/80 border border-amber-500/50 flex items-start gap-2 text-[11px] text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Perhatian Penting:</strong> URL <code className="font-mono">{effectiveAppUrl}</code> masih mengarah ke server preview pengembang (<code className="font-mono">ais-*</code>). Agar aplikasi yang di-publish tidak mengikuti perubahan saat Anda mengedit versi selanjutnya di master, unggah terlebih dahulu <strong>File Aplikasi Mandiri (.HTML)</strong> ke Hosting Luar Anda lalu masukkan URL Hosting Luar tersebut di sini.
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-emerald-300">
                    ✓ URL di atas mengarah ke <strong>Hosting Luar Mandiri</strong> Anda (100% mandiri terisolasi &amp; tidak akan terpengaruh perubahan versi selanjutnya).
                  </p>
                )}
              </div>

              {/* Code Box Display */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wide">
                    <Code className="w-4 h-4 text-amber-400" />
                    Salin Kode HTML di bawah ini:
                  </span>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer shadow-md ${
                      copied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/50'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Kode Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Kode HTML Blogger</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                  <pre className="p-4 text-xs font-mono text-amber-200/90 overflow-x-auto leading-relaxed max-h-60 whitespace-pre-wrap">
                    {currentEmbedCode}
                  </pre>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3 text-xs shrink-0">
          <div className="text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Isolasi Versi Aktif ({versionLock.version_label}) • Mode Mandiri Terisolasi Penuh.</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition cursor-pointer shadow-md"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
