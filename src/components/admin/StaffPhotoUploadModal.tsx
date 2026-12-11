import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  X,
  User,
  CheckCircle2,
  Trash2,
  Video,
  VideoOff,
  Eye,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { UserAccount, UserAccountRole } from '@/src/types/cbt.ts';

export interface StaffPresetPhoto {
  id: string;
  label: string;
  category: string;
  roleHint: UserAccountRole;
  url: string;
}

export const PRESET_STAFF_PHOTOS: StaffPresetPhoto[] = [
  {
    id: 'pria-formal-jas',
    label: 'Pria Formal (Jas Resmi)',
    category: 'Proktor & Admin',
    roleHint: 'ADMIN',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=360&h=480&auto=format&fit=crop&q=80',
  },
  {
    id: 'wanita-hijab-resmi',
    label: 'Wanita Hijab (Pendidik)',
    category: 'Guru Pengajar',
    roleHint: 'GURU',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=360&h=480&auto=format&fit=crop&q=80',
  },
  {
    id: 'pria-batik-pendidik',
    label: 'Pria Pendidik (Batik Dinas)',
    category: 'Guru Pengajar',
    roleHint: 'GURU',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=360&h=480&auto=format&fit=crop&q=80',
  },
  {
    id: 'wanita-blazer-pengawas',
    label: 'Wanita Formal (Blazer Pengawas)',
    category: 'Pengawas Ruang',
    roleHint: 'PENGAWAS',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=360&h=480&auto=format&fit=crop&q=80',
  },
  {
    id: 'pria-kemeja-pengawas',
    label: 'Pria Formal (Kemeja Putih)',
    category: 'Pengawas Ruang',
    roleHint: 'PENGAWAS',
    url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=360&h=480&auto=format&fit=crop&q=80',
  },
  {
    id: 'wanita-pendidik-muda',
    label: 'Wanita Pendidik (Kemeja Kantor)',
    category: 'Guru Pengajar',
    roleHint: 'GURU',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=360&h=480&auto=format&fit=crop&q=80',
  },
];

/**
 * Utility: Crop and resize image file to exact 3:4 passport aspect ratio (360x480)
 */
export const processImageFileTo3x4 = (file: File, callback: (dataUrl: string) => void): void => {
  const reader = new FileReader();
  reader.onload = (loadEvent) => {
    const dataUrl = loadEvent.target?.result as string;
    if (!dataUrl) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 480; // Standard 3:4 passport ratio
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // High quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Center crop and fill 3:4 frame
        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
        const x = (canvas.width - img.width * scale) / 2;
        const y = (canvas.height - img.height * scale) / 2;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        callback(compressed);
      }
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
};

interface StaffPhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: UserAccount[];
  selectedAccountId?: string;
  onSavePhoto: (accountId: string, photoUrl: string | undefined) => void;
}

export const StaffPhotoUploadModal: React.FC<StaffPhotoUploadModalProps> = ({
  isOpen,
  onClose,
  accounts,
  selectedAccountId,
  onSavePhoto,
}) => {
  const [currentAccountId, setCurrentAccountId] = useState<string>(() => {
    return selectedAccountId || accounts[0]?.id || '';
  });

  const activeAccount = accounts.find((a) => a.id === currentAccountId) || accounts[0];
  const [tempPhotoUrl, setTempPhotoUrl] = useState<string>(activeAccount?.photo_url || '');

  // Webcam States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync when selectedAccountId or accounts changes
  useEffect(() => {
    if (selectedAccountId) {
      setCurrentAccountId(selectedAccountId);
      const acc = accounts.find((a) => a.id === selectedAccountId);
      setTempPhotoUrl(acc?.photo_url || '');
    } else if (accounts.length > 0 && !currentAccountId) {
      setCurrentAccountId(accounts[0].id);
      setTempPhotoUrl(accounts[0].photo_url || '');
    }
  }, [selectedAccountId, accounts]);

  // Clean up webcam on unmount or close
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleSelectAccount = (id: string) => {
    stopCamera();
    setCurrentAccountId(id);
    const acc = accounts.find((a) => a.id === id);
    setTempPhotoUrl(acc?.photo_url || '');
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: unknown) {
      console.warn('Camera access error:', err);
      setCameraError('Gagal mengakses kamera/webcam. Pastikan izin kamera aktif pada peramban Anda.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  const takeSnapshot = () => {
    if (!videoRef.current || videoRef.current.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const vw = videoRef.current.videoWidth;
    const vh = videoRef.current.videoHeight;
    const scale = Math.max(canvas.width / vw, canvas.height / vh);
    const x = (canvas.width - vw * scale) / 2;
    const y = (canvas.height - vh * scale) / 2;

    // Mirror image for natural selfie webcam experience
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoRef.current, x, y, vw * scale, vh * scale);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setTempPhotoUrl(dataUrl);
    stopCamera();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFileTo3x4(file, (dataUrl) => {
      setTempPhotoUrl(dataUrl);
    });
    // reset input value so re-uploading same file triggers change
    e.target.value = '';
  };

  const handleSave = () => {
    if (!activeAccount) return;
    stopCamera();
    onSavePhoto(activeAccount.id, tempPhotoUrl || undefined);
    onClose();
  };

  const handleApplyToAllEmpty = () => {
    // Optionally apply preset to all staff without photos
    accounts.forEach((acc, idx) => {
      if (!acc.photo_url) {
        const matchingPreset =
          PRESET_STAFF_PHOTOS.find((p) => p.roleHint === acc.role) ||
          PRESET_STAFF_PHOTOS[idx % PRESET_STAFF_PHOTOS.length];
        onSavePhoto(acc.id, matchingPreset.url);
      }
    });
    onClose();
  };

  if (!isOpen) return null;

  const role = activeAccount?.role || 'GURU';
  const roleBadgeColor =
    role === 'GURU'
      ? 'bg-emerald-600 text-white border-emerald-400'
      : role === 'PENGAWAS'
      ? 'bg-cyan-600 text-white border-cyan-400'
      : 'bg-purple-600 text-white border-purple-400';

  const roleBorderColor =
    role === 'GURU'
      ? 'border-emerald-500 shadow-emerald-950/40'
      : role === 'PENGAWAS'
      ? 'border-cyan-500 shadow-cyan-950/40'
      : 'border-purple-500 shadow-purple-950/40';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl flex flex-col space-y-4 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <span>Upload Pas Foto Staff &amp; Pengawas</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Rasio 3:4 ID Card
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Foto akan otomatis dicetak presisi pada Kartu ID Card Guru, Pengawas, dan Proktor CBT.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Selector Dropdown */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
            <span>Pilih Akun Petugas yang Akan Diubah Fotonya:</span>
            <span className="text-[11px] text-slate-400 font-normal">
              Total {accounts.length} Akun Terdaftar
            </span>
          </label>
          <select
            value={currentAccountId}
            onChange={(e) => handleSelectAccount(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-medium outline-none cursor-pointer focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                [{acc.role}] {acc.full_name} ({acc.username}) — {acc.subject_or_room || 'Umum'}{' '}
                {acc.photo_url ? '✓ [Ada Foto]' : '— [Belum Ada Foto]'}
              </option>
            ))}
          </select>
        </div>

        {/* Main Body: Photo Preview & Upload Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 items-center">
          {/* Photo Preview Frame (5 Cols) */}
          <div className="sm:col-span-5 flex flex-col items-center justify-center">
            <span className="text-[11px] font-bold text-slate-400 mb-2 flex items-center gap-1.5">
              <span>Pratinjau ID Card (3×4)</span>
              {activeAccount?.photo_url && (
                <span className="w-2 h-2 rounded-full bg-emerald-400" title="Foto Tersimpan" />
              )}
            </span>

            {/* 3x4 Passport Photo Container */}
            <div
              className={`relative w-28 h-36 rounded-2xl border-2 bg-slate-900 overflow-hidden shadow-xl flex flex-col items-center justify-center text-slate-400 ${roleBorderColor}`}
            >
              {isCameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : tempPhotoUrl ? (
                <img
                  src={tempPhotoUrl}
                  alt={activeAccount?.full_name || 'Staff'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/80 text-slate-400 p-2 text-center">
                  <User className="w-12 h-12 text-slate-400 mb-1" />
                  <span className="text-[9px] font-black font-mono text-slate-400 uppercase tracking-wider">
                    PAS FOTO 3X4
                  </span>
                  <span className="text-[8px] text-slate-500">Belum Ada Foto</span>
                </div>
              )}

              {/* Role Floating Badge */}
              <div
                className={`absolute bottom-0 inset-x-0 py-0.5 text-center text-[9px] font-black uppercase tracking-wider z-10 border-t ${roleBadgeColor}`}
              >
                {role}
              </div>

              {/* Live Camera Recording Indicator */}
              {isCameraActive && (
                <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-600/90 text-[8px] text-white font-mono font-bold animate-pulse z-20">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  LIVE
                </div>
              )}
            </div>

            <div className="text-center mt-2">
              <div className="text-xs font-bold text-white line-clamp-1">{activeAccount?.full_name}</div>
              <div className="text-[10px] text-slate-400 font-mono">
                {role === 'GURU' ? 'Guru Pengajar' : role === 'PENGAWAS' ? 'Pengawas Ruang' : 'Proktor Utama'}
              </div>
            </div>
          </div>

          {/* Action Upload Buttons (7 Cols) */}
          <div className="sm:col-span-7 space-y-2.5">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              accept="image/png,image/jpeg,image/webp,image/jpg"
              className="hidden"
            />

            {/* Webcam Active Snapshot Controls */}
            {isCameraActive ? (
              <div className="space-y-2 p-3 bg-indigo-950/50 border border-indigo-500/40 rounded-xl">
                <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-indigo-400" />
                  <span>Kamera Aktif: Posisikan Wajah Tegak</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={takeSnapshot}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg cursor-pointer transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Jepret Foto Sekarang</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* File Upload Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>Pilih Berkas Foto (JPG / PNG / WEBP)</span>
                </button>

                {/* Webcam Button */}
                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span>Ambil Langsung dengan Kamera / Webcam</span>
                </button>
              </>
            )}

            {cameraError && (
              <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}

            {/* Clear Button */}
            {tempPhotoUrl && (
              <button
                type="button"
                onClick={() => setTempPhotoUrl('')}
                className="w-full py-1.5 px-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Foto (Gunakan Siluet Default)</span>
              </button>
            )}

            <div className="text-[10px] text-slate-400 leading-relaxed font-mono">
              💡 Sistem otomatis memotong foto ke rasio 3:4 dan mengompresnya secara presisi agar tidak memberatkan server dan hasil cetak ID Card tetap tajam.
            </div>
          </div>
        </div>

        {/* Preset Formal Staff Photos Section */}
        <div className="space-y-2 border-t border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span>Atau Pilih Contoh Pas Foto Formal Cepat:</span>
            </span>
            <span className="text-[10px] text-slate-400">Klik untuk langsung menerapkan</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {PRESET_STAFF_PHOTOS.map((preset) => {
              const isSelected = tempPhotoUrl === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setTempPhotoUrl(preset.url);
                  }}
                  className={`group relative rounded-xl border p-1 text-left flex flex-col items-center gap-1 transition cursor-pointer ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/60 ring-2 ring-indigo-500/40'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="w-12 h-16 rounded-lg overflow-hidden bg-slate-800 border border-slate-700/80 shrink-0">
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                  </div>
                  <span className="text-[9px] font-semibold text-slate-300 text-center line-clamp-1">
                    {preset.label}
                  </span>
                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-indigo-600 rounded-full text-white p-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={handleApplyToAllEmpty}
            className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
            title="Lengkapi foto otomatis bagi petugas yang belum memiliki foto"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Isi Otomatis Petugas Tanpa Foto</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg cursor-pointer transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Foto untuk {activeAccount?.full_name?.split(' ')[0] || 'Petugas'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
