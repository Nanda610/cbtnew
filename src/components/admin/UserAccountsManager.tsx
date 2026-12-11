import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Search,
  Settings2,
  RefreshCw,
  Plus,
  UserCheck,
  ShieldAlert,
  CreditCard,
  Camera,
  Upload,
  User,
  Video,
  VideoOff,
  Image as ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import { UserAccount, UserAccountRole, InstitutionSettings } from '@/src/types/cbt.ts';
import { getUserAccounts, saveUserAccounts } from '@/src/lib/storage.ts';
import { StaffIdCardModal } from './StaffIdCardModal.tsx';
import {
  StaffPhotoUploadModal,
  PRESET_STAFF_PHOTOS,
  processImageFileTo3x4,
} from './StaffPhotoUploadModal.tsx';

interface UserAccountsManagerProps {
  settings: InstitutionSettings;
  onUpdateSettings: (settings: InstitutionSettings) => void;
}

export const UserAccountsManager: React.FC<UserAccountsManagerProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [accounts, setAccounts] = useState<UserAccount[]>(getUserAccounts);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserAccountRole>('ALL');

  // Real-time synchronization for accounts across all sessions and devices
  useEffect(() => {
    const handleAccountSync = (e?: Event) => {
      if (e && 'detail' in e) {
        const detail = (e as CustomEvent).detail;
        if (detail?.type && detail.type !== 'accounts' && detail.type !== 'all') {
          return;
        }
      }
      setAccounts(getUserAccounts());
    };

    window.addEventListener('storage', handleAccountSync);
    window.addEventListener('cbt:datachanged', handleAccountSync);
    return () => {
      window.removeEventListener('storage', handleAccountSync);
      window.removeEventListener('cbt:datachanged', handleAccountSync);
    };
  }, []);

  // Account Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [formRole, setFormRole] = useState<UserAccountRole>('GURU');
  const [formUsername, setFormUsername] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formNip, setFormNip] = useState('');
  const [formPinCode, setFormPinCode] = useState('888888');
  const [formSubjectOrRoom, setFormSubjectOrRoom] = useState('');
  const [formPhotoUrl, setFormPhotoUrl] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);

  // Camera error notification state (replaces browser alert)
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Custom Confirm Modal State (replaces browser confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Form Webcam & File Input Refs
  const [isFormCameraActive, setIsFormCameraActive] = useState(false);
  const formVideoRef = useRef<HTMLVideoElement | null>(null);
  const formStreamRef = useRef<MediaStream | null>(null);
  const formFileInputRef = useRef<HTMLInputElement | null>(null);

  // ID Card Modal State
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [selectedCardUsername, setSelectedCardUsername] = useState<string | undefined>(undefined);

  // Dedicated Staff Photo Modal State
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [targetPhotoAccountId, setTargetPhotoAccountId] = useState<string | undefined>(undefined);

  // Webcam Helpers for Form Modal
  const startFormCamera = async () => {
    try {
      if (formStreamRef.current) {
        formStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      formStreamRef.current = stream;
      setIsFormCameraActive(true);
      if (formVideoRef.current) {
        formVideoRef.current.srcObject = stream;
        formVideoRef.current.play().catch(() => {});
      }
    } catch (err) {
      console.warn('Form webcam error:', err);
      setCameraError('Tidak dapat mengakses kamera. Pastikan izin kamera telah diaktifkan pada peramban.');
      setIsFormCameraActive(false);
    }
  };

  const stopFormCamera = () => {
    if (formStreamRef.current) {
      formStreamRef.current.getTracks().forEach((t) => t.stop());
      formStreamRef.current = null;
    }
    setIsFormCameraActive(false);
  };

  const takeFormSnapshot = () => {
    if (!formVideoRef.current || formVideoRef.current.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const vw = formVideoRef.current.videoWidth;
    const vh = formVideoRef.current.videoHeight;
    const scale = Math.max(canvas.width / vw, canvas.height / vh);
    const x = (canvas.width - vw * scale) / 2;
    const y = (canvas.height - vh * scale) / 2;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(formVideoRef.current, x, y, vw * scale, vh * scale);

    const compressed = canvas.toDataURL('image/jpeg', 0.9);
    setFormPhotoUrl(compressed);
    stopFormCamera();
  };

  // Handle Photo File Upload with Auto-crop to 3:4 Passport Ratio
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFileTo3x4(file, (dataUrl) => {
      setFormPhotoUrl(dataUrl);
    });
    e.target.value = '';
  };

  // Handle Save Photo from Dedicated Staff Photo Upload Modal
  const handleSavePhotoFromManager = (accountId: string, photoUrl: string | undefined) => {
    const updated = accounts.map((a) => (a.id === accountId ? { ...a, photo_url: photoUrl } : a));
    setAccounts(updated);
    saveUserAccounts(updated);
  };

  // Filtered accounts
  const filteredAccounts = accounts.filter((acc) => {
    const matchesRole = roleFilter === 'ALL' || acc.role === roleFilter;
    const matchesSearch =
      acc.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (acc.nip && acc.nip.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (acc.subject_or_room && acc.subject_or_room.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesRole && matchesSearch;
  });

  // Save new or updated account
  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim() || !formFullName.trim()) return;

    stopFormCamera();

    if (editingAccountId) {
      // Update existing
      const updated = accounts.map((a) => {
        if (a.id === editingAccountId) {
          return {
            ...a,
            username: formUsername.trim(),
            full_name: formFullName.trim(),
            nip: formNip.trim() || undefined,
            role: formRole,
            pin_code: formPinCode.trim(),
            subject_or_room: formSubjectOrRoom.trim(),
            photo_url: formPhotoUrl.trim() || undefined,
            is_active: formIsActive,
          };
        }
        return a;
      });
      setAccounts(updated);
      saveUserAccounts(updated);
    } else {
      // Create new
      const newAcc: UserAccount = {
        id: `usr-${formRole.toLowerCase()}-${Date.now().toString().slice(-5)}`,
        username: formUsername.trim().toLowerCase(),
        full_name: formFullName.trim(),
        nip: formNip.trim() || undefined,
        role: formRole,
        pin_code: formPinCode.trim(),
        subject_or_room: formSubjectOrRoom.trim(),
        photo_url: formPhotoUrl.trim() || undefined,
        is_active: formIsActive,
        created_at: new Date().toISOString(),
      };
      const updated = [...accounts, newAcc];
      setAccounts(updated);
      saveUserAccounts(updated);
    }

    resetForm();
  };

  const resetForm = () => {
    stopFormCamera();
    setEditingAccountId(null);
    setFormUsername('');
    setFormFullName('');
    setFormNip('');
    setFormRole('GURU');
    setFormPinCode('888888');
    setFormSubjectOrRoom('');
    setFormPhotoUrl('');
    setFormIsActive(true);
    setIsModalOpen(false);
  };

  const handleEditClick = (acc: UserAccount) => {
    setEditingAccountId(acc.id);
    setFormUsername(acc.username);
    setFormFullName(acc.full_name);
    setFormNip(acc.nip || '');
    setFormRole(acc.role);
    setFormPinCode(acc.pin_code);
    setFormSubjectOrRoom(acc.subject_or_room || '');
    setFormPhotoUrl(acc.photo_url || '');
    setFormIsActive(acc.is_active);
    setIsModalOpen(true);
  };

  const handleDeleteAccount = (id: string, name: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Akun Pengguna',
      message: `Apakah Anda yakin ingin menghapus akun login ${name}?`,
      onConfirm: () => {
        const updated = accounts.filter((a) => a.id !== id);
        setAccounts(updated);
        saveUserAccounts(updated);
      },
    });
  };

  const handleToggleActive = (id: string) => {
    const updated = accounts.map((a) => (a.id === id ? { ...a, is_active: !a.is_active } : a));
    setAccounts(updated);
    saveUserAccounts(updated);
  };



  const totalGuru = accounts.filter((a) => a.role === 'GURU').length;
  const totalPengawas = accounts.filter((a) => a.role === 'PENGAWAS').length;
  const totalAdmin = accounts.filter((a) => a.role === 'ADMIN').length;

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);
  const paginatedAccounts = filteredAccounts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter]);

  return (
    <div className="space-y-6">
      {/* Header Title Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-xs font-bold uppercase mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            <span>AKUN &amp; OTORISASI SYSTEM CBT</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Pengaturan &amp; Pembuatan Akun Guru &amp; Pengawas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Kelola hak akses login, buat akun pengajar/pengawas baru, serta ubah PIN keamanan default.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTargetPhotoAccountId(accounts[0]?.id);
              setIsPhotoModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-200 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm"
            title="Kelola & Upload Pas Foto 3x4 untuk Guru, Pengawas, dan Proktor"
          >
            <Camera className="w-4 h-4 text-amber-400" />
            <span>Kelola Pas Foto Staff (3x4)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCardUsername(undefined);
              setIsCardModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <CreditCard className="w-4 h-4 text-cyan-400" />
            <span>Cetak ID Card Staff ({accounts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Akun Login Baru</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold">Total Akun Guru</div>
            <div className="text-xl font-extrabold text-white font-mono mt-0.5">{totalGuru} Terdaftar</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold">Total Akun Pengawas</div>
            <div className="text-xl font-extrabold text-white font-mono mt-0.5">{totalPengawas} Terdaftar</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold">Akun Admin / Proktor</div>
            <div className="text-xl font-extrabold text-white font-mono mt-0.5">{totalAdmin} Administrator</div>
          </div>
        </div>
      </div>

      {/* Account List Controls & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm md:text-base font-extrabold text-white">
              Daftar Akun Login Guru &amp; Pengawas ({filteredAccounts.length})
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari nama, NIP, atau mapel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Role Filter Buttons */}
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setRoleFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  roleFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('GURU')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  roleFilter === 'GURU' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Guru
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('PENGAWAS')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  roleFilter === 'PENGAWAS' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pengawas
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('ADMIN')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  roleFilter === 'ADMIN' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        {/* Accounts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="py-2.5 px-3">Pas Foto</th>
                <th className="py-2.5 px-3">Role / Akun</th>
                <th className="py-2.5 px-3">Username / NIP</th>
                <th className="py-2.5 px-3">Nama Lengkap</th>
                <th className="py-2.5 px-3">Mata Pelajaran / Ruang</th>
                <th className="py-2.5 px-3">PIN Login</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {paginatedAccounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-500 font-mono">
                    Tidak ada akun yang sesuai dengan pencarian.
                  </td>
                </tr>
              ) : (
                paginatedAccounts.map((acc) => {
                  const roleBorderColor =
                    acc.role === 'GURU'
                      ? 'border-emerald-500/60'
                      : acc.role === 'PENGAWAS'
                      ? 'border-cyan-500/60'
                      : 'border-purple-500/60';

                  return (
                    <tr key={acc.id} className="hover:bg-slate-800/40 transition">
                      {/* Photo Thumbnail Cell with 1-click upload trigger */}
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            setTargetPhotoAccountId(acc.id);
                            setIsPhotoModalOpen(true);
                          }}
                          className={`group relative w-10 h-13 rounded-xl border-2 bg-slate-950 overflow-hidden flex flex-col items-center justify-center transition hover:ring-2 hover:ring-amber-400 cursor-pointer shrink-0 shadow-sm ${roleBorderColor}`}
                          title="Klik untuk upload / ganti pas foto ID Card"
                        >
                          {acc.photo_url ? (
                            <img
                              src={acc.photo_url}
                              alt={acc.full_name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-900/90 p-0.5 text-center">
                              <User className="w-4 h-4 text-slate-500" />
                              <span className="text-[6.5px] font-mono text-slate-400 font-bold uppercase mt-0.5">
                                3×4
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                            <Camera className="w-3.5 h-3.5 text-amber-300" />
                          </div>
                        </button>
                      </td>

                      <td className="py-3 px-3">
                        {acc.role === 'GURU' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-fit">
                            <UserCheck className="w-3 h-3" /> Guru
                          </span>
                        ) : acc.role === 'PENGAWAS' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1 w-fit">
                            <Eye className="w-3 h-3" /> Pengawas
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1 w-fit">
                            <ShieldCheck className="w-3 h-3" /> Admin
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-200">{acc.username}</td>
                      <td className="py-3 px-3 text-white font-semibold">{acc.full_name}</td>
                      <td className="py-3 px-3 text-slate-300">{acc.subject_or_room || '-'}</td>
                      <td className="py-3 px-3 font-mono text-amber-300 font-bold tracking-wider">
                        {acc.pin_code}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(acc.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${
                            acc.is_active
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {acc.is_active ? '● Aktif' : '○ Nonaktif'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTargetPhotoAccountId(acc.id);
                              setIsPhotoModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/50 text-indigo-300 transition cursor-pointer"
                            title="Upload / Ganti Pas Foto 3x4"
                          >
                            <Camera className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCardUsername(acc.username);
                              setIsCardModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/50 text-cyan-300 transition cursor-pointer"
                            title="Cetak ID Card Staff"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditClick(acc)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                            title="Edit Akun"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAccount(acc.id, acc.full_name)}
                            className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800/40 text-rose-400 transition cursor-pointer"
                            title="Hapus Akun"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Pagination Controls */}
      <div className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded-xl p-3">
        <span className="text-xs text-slate-400">
          Halaman {currentPage} dari {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-slate-800 rounded-lg text-xs text-white disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-slate-800 rounded-lg text-xs text-white disabled:opacity-50"
          >
            Selanjutnya
          </button>
        </div>
      </div>

      {/* MODAL: Form Tambah / Edit Akun */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-400" />
                <span>{editingAccountId ? 'Edit Akun Login' : 'Tambah Akun Login Baru'}</span>
              </h3>
              <button
                type="button"
                onClick={resetForm}
                className="text-slate-400 hover:text-white font-mono text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-3.5 text-xs">
              {/* Role Selection */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Peran / Role Akun</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormRole('GURU');
                      if (!editingAccountId) setFormPinCode('888888');
                    }}
                    className={`py-2 rounded-xl font-bold transition border cursor-pointer ${
                      formRole === 'GURU'
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Guru
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormRole('PENGAWAS');
                      if (!editingAccountId) setFormPinCode('654321');
                    }}
                    className={`py-2 rounded-xl font-bold transition border cursor-pointer ${
                      formRole === 'PENGAWAS'
                        ? 'bg-cyan-600 text-white border-cyan-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Pengawas
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormRole('ADMIN');
                      if (!editingAccountId) setFormPinCode('123456');
                    }}
                    className={`py-2 rounded-xl font-bold transition border cursor-pointer ${
                      formRole === 'ADMIN'
                        ? 'bg-purple-600 text-white border-purple-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Admin
                  </button>
                </div>
              </div>

              {/* Username / NIP */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Username / NIP Login</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: guru.matematika atau 19800101..."
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none focus:border-indigo-500"
                />
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap &amp; Gelar</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Drs. Supriyadi, M.Pd."
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Subject or Room Assignment */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {formRole === 'GURU'
                    ? 'Mata Pelajaran yang Diampu'
                    : formRole === 'PENGAWAS'
                    ? 'Tugas Ruang Ujian / Lab'
                    : 'Keterangan Akses'}
                </label>
                <input
                  type="text"
                  placeholder={
                    formRole === 'GURU'
                      ? 'Contoh: Matematika IX / IPA Terpadu'
                      : formRole === 'PENGAWAS'
                      ? 'Contoh: Lab Komputer 1 (Server A)'
                      : 'Contoh: Proktor Utama'
                  }
                  value={formSubjectOrRoom}
                  onChange={(e) => setFormSubjectOrRoom(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>

              {/* PIN Code */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">PIN / Kode Keamanan Login</label>
                <input
                  type="text"
                  required
                  placeholder="••••••"
                  value={formPinCode}
                  onChange={(e) => setFormPinCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-mono font-bold outline-none focus:border-indigo-500"
                />
              </div>

              {/* PAS FOTO RESMI (3X4) UNTUK ID CARD */}
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-slate-200 font-bold flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Pas Foto Resmi Petugas (Rasio 3:4 ID Card)</span>
                  </label>
                  {formPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        stopFormCamera();
                        setFormPhotoUrl('');
                      }}
                      className="text-rose-400 hover:text-rose-300 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus Foto</span>
                    </button>
                  )}
                </div>

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={formFileInputRef}
                  onChange={handlePhotoFileChange}
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  className="hidden"
                />

                <div className="flex items-center gap-3.5">
                  {/* 3:4 Photo Preview Box */}
                  <div className="relative w-20 h-26 rounded-xl border-2 border-indigo-500/50 bg-slate-900 overflow-hidden shrink-0 flex flex-col items-center justify-center shadow-md">
                    {isFormCameraActive ? (
                      <video
                        ref={formVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover transform -scale-x-100"
                      />
                    ) : formPhotoUrl ? (
                      <img
                        src={formPhotoUrl}
                        alt="Preview Foto"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-900 text-center p-1">
                        <User className="w-7 h-7 text-slate-500" />
                        <span className="text-[7px] font-mono font-bold text-slate-400 uppercase mt-0.5">
                          3×4 FOTO
                        </span>
                      </div>
                    )}

                    <div className="absolute bottom-0 inset-x-0 py-0.5 text-center text-[7.5px] font-black uppercase tracking-wider bg-slate-950/90 text-amber-300 border-t border-slate-800">
                      {formRole}
                    </div>
                  </div>

                  {/* Actions & Webcam Trigger */}
                  <div className="flex-1 space-y-1.5">
                    {isFormCameraActive ? (
                      <div className="space-y-1.5 p-2 bg-indigo-950/70 rounded-xl border border-indigo-500/40">
                        <div className="text-[10px] text-indigo-300 font-semibold flex items-center gap-1">
                          <Video className="w-3.5 h-3.5" />
                          <span>Kamera Aktif: Arahkan Wajah</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={takeFormSnapshot}
                            className="flex-1 py-1.5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Ambil Jepretan
                          </button>
                          <button
                            type="button"
                            onClick={stopFormCamera}
                            className="py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => formFileInputRef.current?.click()}
                          className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload File Foto (JPG / PNG)</span>
                        </button>

                        <button
                          type="button"
                          onClick={startFormCamera}
                          className="w-full py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
                        >
                          <Camera className="w-3 h-3 text-cyan-400" />
                          <span>Gunakan Kamera / Webcam</span>
                        </button>
                      </>
                    )}

                    <div className="text-[9px] text-slate-400 font-mono">
                      Foto otomatis diposisikan presisi 3:4 pada ID Card petugas.
                    </div>
                  </div>
                </div>

                {/* Preset Avatars for 1-Click Fast Selection */}
                <div className="pt-2 border-t border-slate-900">
                  <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1">
                    <Camera className="w-3 h-3 text-amber-400" />
                    <span>Contoh Pas Foto Formal Cepat (1-Klik):</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PRESET_STAFF_PHOTOS.slice(0, 4).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          stopFormCamera();
                          setFormPhotoUrl(preset.url);
                        }}
                        className={`p-1 rounded-xl border flex flex-col items-center gap-1 transition cursor-pointer ${
                          formPhotoUrl === preset.url
                            ? 'border-indigo-500 bg-indigo-950/80 ring-1 ring-indigo-500'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-800'
                        }`}
                        title={preset.label}
                      >
                        <div className="w-8 h-11 rounded-lg overflow-hidden bg-slate-800 border border-slate-700">
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[8px] text-slate-300 font-medium line-clamp-1">
                          {preset.label.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chk-active"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                />
                <label htmlFor="chk-active" className="text-slate-300 cursor-pointer">
                  Status Akun Aktif (Dapat Login)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
                >
                  {editingAccountId ? 'Simpan Perubahan' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff ID Card Print Modal */}
      <StaffIdCardModal
        accounts={accounts}
        settings={settings}
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        initialSelectedAccountUsername={selectedCardUsername}
        onUpdateAccounts={setAccounts}
      />

      {/* Dedicated Staff Photo Upload Modal */}
      {isPhotoModalOpen && (
        <StaffPhotoUploadModal
          isOpen={isPhotoModalOpen}
          onClose={() => setIsPhotoModalOpen(false)}
          accounts={accounts}
          selectedAccountId={targetPhotoAccountId}
          onSavePhoto={handleSavePhotoFromManager}
        />
      )}

      {/* Camera Error Modal */}
      {cameraError && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Akses Kamera Gagal</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
            <button
              type="button"
              onClick={() => setCameraError(null)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Render Custom Confirm Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{confirmModal.title}</h3>
                <p className="text-xs text-slate-400">Konfirmasi Sistem</p>
              </div>
            </div>
            <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
              {confirmModal.message}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                  confirmModal.onConfirm();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer shadow-lg shadow-rose-600/20"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
