import React, { useState, useRef, useEffect } from 'react';
import {
  Printer,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileCode,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  FileText,
  HelpCircle,
  Eye,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  htmlContent: string;
  onPrint: () => void;
  totalCards?: number;
  layoutName?: string;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  htmlContent,
  onPrint,
  totalCards = 0,
  layoutName = 'Standar A4 (8 Kartu / Lembar)',
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(85); // %
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 15, 150));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 15, 50));
  };

  const handleResetZoom = () => {
    setZoomLevel(85);
  };

  // Download raw printable HTML file
  const handleDownloadHtml = () => {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Pratinjau_Cetak_A4_${new Date().toISOString().slice(0, 10)}.html`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const scaledWidth = 210 * (zoomLevel / 100); // mm
  const scaledHeight = 297 * (zoomLevel / 100); // mm

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-70 flex flex-col bg-slate-950/95 backdrop-blur-md text-slate-100 overflow-hidden animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white leading-tight">{title}</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                Presisi A4
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {subtitle || `Format Lembar Kertas A4 (210 × 297 mm) • ${layoutName} • Total ${totalCards} Kartu`}
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Zoom Controls */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomLevel <= 50}
              className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer transition"
              title="Perkecil Tampilan"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              className="px-2 py-1 font-mono font-bold text-indigo-300 hover:text-white transition cursor-pointer text-[11px]"
              title="Kembalikan ke Ukuran Standar (85%)"
            >
              {zoomLevel}%
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoomLevel >= 150}
              className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer transition"
              title="Perbesar Tampilan"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer transition ml-1 border-l border-slate-800"
              title="Muat Ulang Skala"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Download HTML */}
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            title="Unduh berkas HTML A4 mandiri"
          >
            <FileCode className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Unduh HTML</span>
          </button>

            {/* Primary Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/60 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <>
              {isPrinting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 w-4" />
                  <span>🖨️ Cetak Sekarang / Simpan PDF</span>
                </>
              )}
            </>
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Preview Work Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Left Side: Scaled A4 Sheet Viewer */}
        <div className="flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center bg-slate-900/90 custom-scrollbar">
          <div
            className="relative transition-all duration-200 ease-out origin-top flex flex-col items-center gap-6"
            style={{
              width: `${scaledWidth}mm`,
              minWidth: `${scaledWidth}mm`,
            }}
          >
            {/* A4 Paper Sheet Wrapper */}
            <div
              className="bg-white rounded-xs shadow-2xl ring-1 ring-slate-700/50 overflow-hidden relative transition-all duration-150"
              style={{
                width: '210mm',
                height: '297mm',
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: 'top center',
              }}
            >
              {/* Native Iframe Rendering HTML A4 exact Document */}
              <iframe
                ref={iframeRef}
                srcDoc={htmlContent}
                title="Pratinjau Cetak A4"
                className="w-[210mm] h-[297mm] border-none block"
                style={{
                  width: '210mm',
                  height: '297mm',
                  border: 'none',
                }}
                onLoad={() => {
                  // Mark iframe as loaded and ready for printing
                  // Small delay to ensure content is fully rendered
                  setTimeout(() => setIframeLoaded(true), 100);
                }}
                sandbox="allow-scripts allow-same-origin allow-forms"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Print Verification Checklist */}
        <div className="w-full md:w-80 bg-slate-950 border-t md:border-t-0 md:border-l border-slate-800 p-4 md:p-5 flex flex-col justify-between gap-4 shrink-0 overflow-y-auto text-xs">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider">
                Verifikasi Hasil Cetak
              </h3>
            </div>

            {/* Checklist items */}
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Ukuran Kertas Standar A4</span>
                  <span className="text-[11px] text-slate-400">
                    210 mm × 297 mm (Portrait). Presisi tanpa batas halaman terpotong.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Pemotongan Kartu Fisik</span>
                  <span className="text-[11px] text-slate-400">
                    Dilengkapi penanda garis potong (✂) di sekeliling tiap kartu.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Preservasi Warna Penuh</span>
                  <span className="text-[11px] text-slate-400">
                    Header warna, badge, dan logo dicetak utuh dengan aturan <code className="text-amber-300">exact-color</code>.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Pengesahan Kepala Sekolah</span>
                  <span className="text-[11px] text-slate-400">
                    Stempel resmi &amp; TTD terpasang sempurna di pojok kanan bawah tiap kartu.
                  </span>
                </div>
              </div>
            </div>

            {/* Instruction tip */}
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl space-y-1">
              <span className="font-bold text-indigo-300 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> Tips Pengaturan Printer:
              </span>
              <p className="text-[11px] text-indigo-200/90 leading-relaxed">
                Pada dialog cetak browser, pastikan menyalakan opsi <strong>"Grafik Latar Belakang" (Background Graphics)</strong> dan atur <strong>Margin: None / Minimal</strong>.
              </p>
            </div>
          </div>

          {/* Action Footer inside Sidebar */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={isPrinting}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <>
                {isPrinting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-4 w-4" />
                    <span>Cetak / Simpan PDF</span>
                  </>
                )}
              </>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-semibold text-xs text-center cursor-pointer transition"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintPreviewModal;