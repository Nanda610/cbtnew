import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  Lock,
  Compass,
  Eye,
  UserCheck,
  User,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { InstitutionSettings, UserAccount, UserAccountRole } from '@/src/types/cbt.ts';
import { getUserAccounts } from '@/src/lib/storage.ts';

interface AdminLoginProps {
  settings: InstitutionSettings;
  onSuccess: (role?: UserAccountRole, userAccount?: UserAccount) => void;
  onBackToStudent: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  settings,
  onSuccess,
  onBackToStudent,
}) => {
  const [loginRole, setLoginRole] = useState<UserAccountRole>('PENGAWAS');
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(getUserAccounts);
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Real-time sync user accounts and credentials
  useEffect(() => {
    const syncAccounts = () => {
      setUserAccounts(getUserAccounts());
    };
    syncAccounts();

    window.addEventListener('storage', syncAccounts);
    window.addEventListener('cbt:datachanged', syncAccounts);
    return () => {
      window.removeEventListener('storage', syncAccounts);
      window.removeEventListener('cbt:datachanged', syncAccounts);
    };
  }, []);

  // Get matching accounts for selected role
  const roleAccounts = userAccounts.filter((a) => a.role === loginRole);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = usernameInput.trim();
    const cleanPin = pin.trim();

    if (!cleanUsername && !cleanPin) {
      setErrorMsg(
        `Akses Ditolak: Wajib memasukkan Username dan Password / PIN ${loginRole} yang dibuatkan oleh Proktor.`
      );
      return;
    }

    if (!cleanUsername) {
      setErrorMsg(
        `Akses Ditolak: Silakan masukkan Username ${loginRole} yang telah dibuatkan oleh Proktor.`
      );
      return;
    }

    if (!cleanPin) {
      setErrorMsg(
        `Akses Ditolak: Silakan masukkan Password / PIN otorisasi untuk akun "${cleanUsername}".`
      );
      return;
    }

    // Strict verification: User MUST have a registered account created by Proctor for this role
    const match = roleAccounts.find(
      (a) => a.username.trim().toLowerCase() === cleanUsername.toLowerCase()
    );

    if (!match) {
      setErrorMsg(
        `Akses Ditolak: Username "${cleanUsername}" tidak terdaftar sebagai ${
          loginRole === 'PENGAWAS'
            ? 'Pengawas Ruang'
            : loginRole === 'GURU'
            ? 'Guru Pengajar'
            : 'Proktor / Admin'
        }. Hanya akun resmi yang dibuatkan Proktor yang dapat mengakses aplikasi.`
      );
      return;
    }

    if (!match.is_active) {
      setErrorMsg(
        `Akses Ditolak: Akun "${match.username}" sedang dinonaktifkan oleh Proktor Utama.`
      );
      return;
    }

    if (!match.username.trim() || !match.pin_code.trim() || match.pin_code.trim() !== cleanPin) {
      setErrorMsg(
        `Akses Ditolak: Password / PIN untuk username "${cleanUsername}" tidak sesuai.`
      );
      return;
    }

    onSuccess(loginRole, match);
  };

  return (
    <div className="relative flex min-h-screen select-none flex-col items-center justify-center overflow-hidden p-4">
      {/* Ambient glow */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 40% at 20% 0%, rgba(20,184,166,0.15), transparent 70%),
            radial-gradient(ellipse 45% 35% at 85% 20%, rgba(56,189,248,0.12), transparent 70%),
            radial-gradient(ellipse 50% 40% at 50% 110%, rgba(167,139,250,0.10), transparent 70%)
          `,
        }}
      />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-6 shadow-2xl shadow-teal-500/10 ring-1 ring-white/5 backdrop-blur-2xl md:p-8">
        {/* Top accent */}
        <div className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-teal-400 via-sky-500 to-emerald-400" />

        {/* Back link */}
        <button
          type="button"
          onClick={onBackToStudent}
          className="mb-5 flex cursor-pointer items-center gap-1.5 text-xs text-teal-200/80 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Portal Siswa</span>
        </button>

        {/* Role Selector Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/60 p-1.5">
          <button
            type="button"
            onClick={() => {
              setLoginRole('PENGAWAS');
              setUsernameInput('');
              setPin('');
              setErrorMsg('');
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition-all ${
              loginRole === 'PENGAWAS'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-950/40'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Eye className="h-4 w-4 text-cyan-200" />
            <span>Pengawas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginRole('GURU');
              setUsernameInput('');
              setPin('');
              setErrorMsg('');
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition-all ${
              loginRole === 'GURU'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-950/40'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <UserCheck className="h-4 w-4 text-emerald-200" />
            <span>Guru Pengajar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginRole('ADMIN');
              setUsernameInput('');
              setPin('');
              setErrorMsg('');
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition-all ${
              loginRole === 'ADMIN'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-950/40'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-indigo-200" />
            <span>Proktor / Admin</span>
          </button>
        </div>

        {/* Title Section */}
        <div className="mb-6 text-center">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-teal-200">
            <Compass className="h-3 w-3 text-teal-300" />
            <span>
              {loginRole === 'PENGAWAS'
                ? 'RUANG PENGAWAS UJIAN'
                : loginRole === 'GURU'
                ? 'PANEL GURU & MAPEL'
                : 'DASHBOARD PROKTOR UTAMA'}
            </span>
          </div>

          <h2 className="text-xl font-black tracking-tight text-white">
            {loginRole === 'PENGAWAS'
              ? 'Otorisasi Pengawas Ruang'
              : loginRole === 'GURU'
              ? 'Otorisasi Guru Pengajar'
              : 'Otorisasi Proktor & Admin'}
          </h2>

          <p className="mt-1 text-xs text-slate-300">{settings.school_name}</p>

          {/* Access Menu Scope Banner */}
          <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-left">
            <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-teal-300">
              <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
              <span>
                Akses Hak Menu ({loginRole === 'PENGAWAS' ? 'Pengawas Ruang' : loginRole === 'GURU' ? 'Guru Pengajar' : 'Proktor Utama'}):
              </span>
            </div>

            {loginRole === 'PENGAWAS' ? (
              <ul className="space-y-1 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <strong className="text-white">1. Monitoring Ujian</strong> (Pantau CCTV Proktor)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <strong className="text-white">2. Reset Peserta Terkunci</strong> (Buka Kunci Sesi Siswa)
                </li>
              </ul>
            ) : loginRole === 'GURU' ? (
              <ul className="space-y-1 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <strong className="text-white">Bank Soal &amp; Daftar Ujian</strong> (Kelola Soal &amp; Pembuatan Paket)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  <strong className="text-white">Rekap Nilai &amp; Analisis Butir</strong> (Lihat Nilai &amp; Koreksi Essay)
                </li>
              </ul>
            ) : (
              <div className="text-xs text-slate-300">
                <strong className="text-white">Akses Penuh Administrator:</strong> Manajemen Soal, Sesi, Peserta, Rekap Nilai, CCTV, serta <span className="text-sky-300 font-bold">Pengaturan System &amp; Pembuatan Akun Login</span>.
              </div>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs text-center font-mono font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5 font-mono flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-sky-400" />
              <span>USERNAME {loginRole} (DIBUATKAN PROKTOR):</span>
            </label>
            <input
              type="text"
              autoFocus
              autoComplete="username"
              placeholder={`Masukkan username ${loginRole.toLowerCase()} terdaftar...`}
              value={usernameInput}
              onChange={(e) => {
                setUsernameInput(e.target.value);
                setErrorMsg('');
              }}
              className="w-full bg-slate-950/90 border-2 border-slate-800 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 rounded-xl px-4 py-3 text-sm font-mono font-bold text-slate-100 placeholder:font-normal placeholder:text-slate-500 outline-none transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                <KeyRound className="w-3.5 h-3.5 text-sky-400" />
                PASSWORD / PIN OTORISASI {loginRole}
              </label>
            </div>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="••••••"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setErrorMsg('');
              }}
              className="w-full bg-slate-950/90 border-2 border-slate-800 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 rounded-xl px-4 py-3 text-lg font-mono text-center tracking-[0.4em] font-black text-sky-300 placeholder:tracking-normal placeholder:text-slate-600 outline-none transition"
            />
          </div>

          <button
            type="submit"
            className={`w-full py-3.5 px-4 rounded-xl text-white font-extrabold text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-xl border border-sky-300/30 ${
              loginRole === 'PENGAWAS'
                ? 'bg-gradient-to-r from-cyan-600 via-teal-600 to-sky-600 hover:from-cyan-500 hover:to-teal-500 shadow-cyan-950/80'
                : loginRole === 'GURU'
                ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-950/80'
                : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-950/80'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>
              {loginRole === 'PENGAWAS'
                ? 'MASUK SEBAGAI PENGAWAS RUANG'
                : loginRole === 'GURU'
                ? 'MASUK SEBAGAI GURU PENGAJAR'
                : 'BUKA DASHBOARD PROKTOR UTAMA'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
