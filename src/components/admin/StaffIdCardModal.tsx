import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Printer,
  Download,
  X,
  Search,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Eye,
  KeyRound,
  User,
  Scissors,
  FileSpreadsheet,
  Camera,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { UserAccount, InstitutionSettings, UserAccountRole } from '@/src/types/cbt.ts';
import { DEFAULT_STAMP_DATA_URL, DEFAULT_SIGNATURE_DATA_URL } from './StudentLoginCardModal.tsx';
import { GarudaPancasilaSvg, GARUDA_SVG_PATHS } from './GarudaPancasila.tsx';
import { StaffPhotoUploadModal } from './StaffPhotoUploadModal.tsx';
import { PrintPreviewModal } from './PrintPreviewModal.tsx';
import { saveUserAccounts } from '@/src/lib/storage.ts';
import { STAFF_ID_CARD_CSS } from './idCardStyle.ts';

interface StaffIdCardModalProps {
  accounts: UserAccount[];
  settings: InstitutionSettings;
  isOpen: boolean;
  onClose: () => void;
  initialSelectedAccountUsername?: string;
  onUpdateAccounts?: (updated: UserAccount[]) => void;
}

export const StaffIdCardModal: React.FC<StaffIdCardModalProps> = ({
  accounts,
  settings,
  isOpen,
  onClose,
  initialSelectedAccountUsername,
  onUpdateAccounts,
}) => {
  const [localAccounts, setLocalAccounts] = useState<UserAccount[]>(accounts);
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserAccountRole>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsernames, setSelectedUsernames] = useState<string[]>(() => {
    if (initialSelectedAccountUsername) return [initialSelectedAccountUsername];
    return accounts.map((a) => a.username);
  });

  const [showStamp, setShowStamp] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [showQrCode, setShowQrCode] = useState(true);
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState(false);
  const [previewLayoutCols, setPreviewLayoutCols] = useState<1 | 2>(2);

  // Photo Upload Modal State
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [photoTargetAccountId, setPhotoTargetAccountId] = useState<string | undefined>(undefined);

  // Sync when prop accounts change
  useEffect(() => {
    setLocalAccounts(accounts);
  }, [accounts]);

  // Sync selected usernames when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialSelectedAccountUsername) {
        setSelectedUsernames([initialSelectedAccountUsername]);
      } else {
        setSelectedUsernames(accounts.map((a) => a.username));
      }
    }
  }, [isOpen, initialSelectedAccountUsername, accounts]);

  // Handle Photo Save from Sub-Modal
  const handleSavePhotoFromModal = (accountId: string, photoUrl: string | undefined) => {
    const updated = localAccounts.map((a) =>
      a.id === accountId ? { ...a, photo_url: photoUrl } : a
    );
    setLocalAccounts(updated);
    saveUserAccounts(updated);
    if (onUpdateAccounts) {
      onUpdateAccounts(updated);
    }
  };

  // Role counts for filter tabs
  const roleCounts = useMemo(() => {
    return {
      ALL: localAccounts.length,
      GURU: localAccounts.filter((a) => a.role === 'GURU').length,
      PENGAWAS: localAccounts.filter((a) => a.role === 'PENGAWAS').length,
      ADMIN: localAccounts.filter((a) => a.role === 'ADMIN').length,
      withPhoto: localAccounts.filter((a) => Boolean(a.photo_url)).length,
    };
  }, [localAccounts]);

  // Filtered accounts
  const filteredAccounts = useMemo(() => {
    return localAccounts.filter((acc) => {
      const matchesRole = roleFilter === 'ALL' || acc.role === roleFilter;
      const matchesSearch =
        acc.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (acc.subject_or_room && acc.subject_or_room.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesRole && matchesSearch;
    });
  }, [localAccounts, roleFilter, searchTerm]);

  // Handle select all / deselect all for currently filtered view
  const isAllSelected = useMemo(() => {
    return filteredAccounts.length > 0 && filteredAccounts.every((a) => selectedUsernames.includes(a.username));
  }, [filteredAccounts, selectedUsernames]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      const filteredSet = new Set(filteredAccounts.map((a) => a.username));
      setSelectedUsernames((prev) => prev.filter((u) => !filteredSet.has(u)));
    } else {
      const combined = new Set([...selectedUsernames, ...filteredAccounts.map((a) => a.username)]);
      setSelectedUsernames(Array.from(combined));
    }
  };

  const toggleSelectUser = (username: string) => {
    if (selectedUsernames.includes(username)) {
      setSelectedUsernames(selectedUsernames.filter((u) => u !== username));
    } else {
      setSelectedUsernames([...selectedUsernames, username]);
    }
  };

  // Printable accounts (selected accounts)
  const accountsToPrint = useMemo(() => {
    return localAccounts.filter((a) => selectedUsernames.includes(a.username));
  }, [localAccounts, selectedUsernames]);

  const totalA4Pages = useMemo(() => {
    return Math.max(1, Math.ceil(accountsToPrint.length / 8));
  }, [accountsToPrint.length]);

  // Standalone Printable Staff ID Card A4 HTML Generator
  const generateStaffA4Html = (customAccounts?: UserAccount[]) => {
    const targetList = customAccounts || accountsToPrint;
    const itemsPerPage = 8;
    const pages: UserAccount[][] = [];
    for (let i = 0; i < targetList.length; i += itemsPerPage) {
      pages.push(targetList.slice(i, i + itemsPerPage));
    }

    const pagesHtml = pages
      .map((pageAccounts, pageIdx) => {
        const cardsHtml = pageAccounts
          .map((acc, cardIdx) => {
            const overallIdx = pageIdx * itemsPerPage + cardIdx + 1;
            const isGuru = acc.role === 'GURU';
            const isPengawas = acc.role === 'PENGAWAS';

            const headerStyle = isGuru
              ? 'background-color: #022c22 !important; background: linear-gradient(135deg, #022c22 0%, #0d9488 55%, #0f172a 100%) !important; border-bottom: 2px solid #10b981 !important;'
              : isPengawas
              ? 'background-color: #083344 !important; background: linear-gradient(135deg, #083344 0%, #0284c7 55%, #0f172a 100%) !important; border-bottom: 2px solid #06b6d4 !important;'
              : 'background-color: #3b0764 !important; background: linear-gradient(135deg, #3b0764 0%, #4338ca 55%, #0f172a 100%) !important; border-bottom: 2px solid #a855f7 !important;';

            const badgeStyle = isGuru
              ? 'background-color: #059669 !important; color: #ffffff !important;'
              : isPengawas
              ? 'background-color: #0891b2 !important; color: #ffffff !important;'
              : 'background-color: #9333ea !important; color: #ffffff !important;';

            const avatarBorderColor = isGuru ? '#10b981' : isPengawas ? '#06b6d4' : '#a855f7';

            return `
            <div class="staff-card-wrapper staff-idcard-print-unit">
              <div class="staff-cut-line">
                <span>✂ GARIS POTONG KARTU FISIK STAFF</span>
                <span>#${overallIdx}</span>
              </div>

              <div class="staff-card">
                <!-- Header KOP Sekolah -->
                <div class="staff-card-header" style="${headerStyle}">
                  <div class="staff-header-left">
                    ${
                      settings.logo_url
                        ? `<img src="${settings.logo_url}" class="staff-logo-img" alt="Logo" />`
                        : `<div class="staff-logo-fallback">CBT</div>`
                    }
                    <div class="staff-header-text">
                      <div class="staff-header-event">${settings.exam_event_name || 'PENILAIAN ASESMEN'} • NPSN ${settings.school_npsn || '20519114'}</div>
                      <div class="staff-header-school">${settings.school_name}</div>
                      <div class="staff-header-sub">${settings.school_city || 'Pasuruan'} • Tahun Pelajaran ${settings.academic_year || '2026/2027'}</div>
                    </div>
                  </div>
                  <div class="staff-garuda-box">
                    <svg viewBox="-15 20 530 470" class="staff-garuda-svg">
                      ${GARUDA_SVG_PATHS}
                    </svg>
                  </div>
                </div>

                <!-- Sub Ribbon -->
                <div class="staff-sub-ribbon">
                  <span>┌ PETUGAS CBT &amp; PENGAWAS</span>
                  <span style="color:#ffffff !important; font-weight:900;">ID: ${acc.id}</span>
                  <span>SEC-01 ┐</span>
                </div>

                <!-- Main Body Grid -->
                <div class="staff-body">
                  <!-- Photo Avatar Frame -->
                  <div class="staff-photo-col">
                    <div class="staff-photo-box" style="border-color: ${avatarBorderColor};">
                      ${
                        acc.photo_url
                          ? `<img src="${acc.photo_url}" class="staff-photo-img" alt="${acc.full_name}" />`
                          : `<div class="staff-photo-placeholder">
                              <div class="staff-user-icon">👤</div>
                              <div class="staff-photo-lbl">PAS FOTO 3X4</div>
                              <div class="staff-photo-sublbl">Belum Ada Foto</div>
                            </div>`
                      }
                      <div class="staff-role-badge" style="${badgeStyle}">${acc.role}</div>
                    </div>
                  </div>

                  <!-- Staff Identity Info Column -->
                  <div class="staff-info-col">
                    <div class="staff-info-block">
                      <div class="staff-lbl">NAMA LENGKAP &amp; GELAR:</div>
                      <div class="staff-val-name">${acc.full_name}</div>
                    </div>

                    <div class="staff-grid-two">
                      <div>
                        <div class="staff-lbl">USERNAME / NIP:</div>
                        <div class="staff-val-mono">${acc.username}</div>
                      </div>
                      <div>
                        <div class="staff-lbl">PERAN JABATAN:</div>
                        <div class="staff-val">${isGuru ? 'Guru Pengajar' : isPengawas ? 'Pengawas Ruang' : 'Proktor Utama'}</div>
                      </div>
                    </div>

                    <div class="staff-info-block">
                      <div class="staff-lbl">${isGuru ? 'MATA PELAJARAN:' : isPengawas ? 'TUGAS RUANG:' : 'TUGAS KEAMANAN:'}</div>
                      <div class="staff-subject-badge">${acc.subject_or_room || 'Semua Akses System CBT'}</div>
                    </div>

                    <div class="staff-pin-row">
                      <div>
                        <div class="staff-lbl">PIN KEAMANAN LOGIN:</div>
                        <div class="staff-val-pin">🔑 ${acc.pin_code}</div>
                      </div>

                      ${
                        showQrCode
                          ? `<div class="staff-qr-box" title="QR Code Otorisasi Login">
                              <svg viewBox="0 0 32 32" class="staff-qr-svg">
                                <path d="M0,0 h12 v12 h-12 z M2,2 v8 h8 v-8 z M4,4 h4 v4 h-4 z" fill="#0f172a" />
                                <path d="M20,0 h12 v12 h-12 z M22,2 v8 h8 v-8 z M24,4 h4 v4 h-4 z" fill="#0f172a" />
                                <path d="M0,20 h12 v12 h-12 z M2,22 v8 h8 v-8 z M4,24 h4 v4 h-4 z" fill="#0f172a" />
                                <path d="M14,2 h4 v4 h-4 z M14,10 h4 v4 h-4 z M18,6 h4 v4 h-4 z M14,18 h4 v4 h-4 z M22,14 h4 v4 h-4 z M26,18 h4 v4 h-4 z M20,22 h4 v4 h-4 z M28,26 h4 v4 h-4 z M16,26 h4 v4 h-4 z" fill="#0f172a" />
                              </svg>
                            </div>`
                          : ''
                      }
                    </div>
                  </div>
                </div>

                <!-- Footer Signature & Stamp -->
                <div class="staff-footer">
                  <div class="staff-footer-left">
                    <div class="staff-footer-date">Ditetapkan di ${settings.headmaster_city_date && settings.headmaster_city_date !== 'Jakarta, Mei 2026' ? settings.headmaster_city_date : `${settings.school_city || 'Pasuruan'}, Mei 2026`}</div>
                    <div class="staff-footer-role">Kepala ${settings.school_name}</div>
                  </div>

                  <div class="staff-sign-box">
                    ${
                      showSignature
                        ? `<img src="${settings.signature_url || DEFAULT_SIGNATURE_DATA_URL}" class="staff-signature-img" alt="TTD" />`
                        : ''
                    }
                    <div class="staff-sign-info">
                      <div class="staff-head-name">${settings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}</div>
                      <div class="staff-head-nip">NIP. ${settings.headmaster_nip || '19710514 199702 1 003'}</div>
                    </div>
                    ${
                      showStamp
                        ? `<img src="${settings.stamp_url || DEFAULT_STAMP_DATA_URL}" class="staff-stamp-img" alt="Stempel" />`
                        : ''
                    }
                  </div>
                </div>
              </div>
            </div>`;
          })
          .join('\n');

        return `
        <div class="a4-page staff-grid-8">
          ${cardsHtml}
        </div>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cetak ID Card Staff & Pengawas CBT - ${settings.school_name}</title>
  <style>
    ${STAFF_ID_CARD_CSS}
  </style>
</head>
<body>
  <div class="print-bar">
    <div>
      <strong>Cetak ID Card Staff &amp; Pengawas CBT (Standar Presisi A4)</strong>
      <div style="font-size: 11px; opacity: 0.8;">Presisi di Lembar A4 (21 cm × 29,7 cm) • Dilengkapi Pasfoto 3x4, Stempel &amp; TTD Kepala Sekolah</div>
    </div>
    <button onclick="window.print()">🖨️ Cetak Sekarang / Simpan PDF</button>
  </div>

  <div class="page-container">
    ${pagesHtml}
  </div>
</body>
</html>`;
  };

  // Handle offscreen iframe print with image preloading
  const handlePrint = (customAccounts?: UserAccount[]) => {
    const htmlContent = generateStaffA4Html(customAccounts);
    
    // Remove old iframe if present
    const oldIframe = document.getElementById('print-staff-iframe');
    if (oldIframe && oldIframe.parentNode) {
      oldIframe.parentNode.removeChild(oldIframe);
    }

    // Position off-screen with full A4 size so browser layout engine computes exact dimensions
    const iframe = document.createElement('iframe');
    iframe.id = 'print-staff-iframe';
    iframe.style.position = 'absolute';
    iframe.style.left = '-9999px';
    iframe.style.top = '-9999px';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();

      const iframeWin = iframe.contentWindow;
      if (iframeWin) {
        const triggerPrint = () => {
          try {
            iframeWin.focus();
            iframeWin.print();
          } catch (err) {
            window.print();
          }
        };

        const images = Array.from(doc.getElementsByTagName('img'));
        if (images.length === 0) {
          setTimeout(triggerPrint, 350);
        } else {
          let loadedCount = 0;
          const totalImages = images.length;
          const checkDone = () => {
            loadedCount++;
            if (loadedCount >= totalImages) {
              setTimeout(triggerPrint, 250);
            }
          };

          images.forEach((img) => {
            if (img.complete) {
              checkDone();
            } else {
              img.onload = checkDone;
              img.onerror = checkDone;
            }
          });

          setTimeout(triggerPrint, 1200);
        }
      }
    } else {
      window.print();
    }
  };

  // Export Excel of staff accounts
  const handleExportExcel = () => {
    const data = accountsToPrint.map((a, i) => ({
      No: i + 1,
      Role: a.role,
      'Username / NIP': a.username,
      'Nama Lengkap': a.full_name,
      'Tugas / Mapel': a.subject_or_room || '-',
      'PIN Login': a.pin_code,
      Status: a.is_active ? 'Aktif' : 'Nonaktif',
      'Status Foto': a.photo_url ? 'Ada Foto' : 'Belum Ada',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Kartu ID Staff');
    XLSX.writeFile(wb, `Kartu_ID_Staff_CBT_${settings.school_name.replace(/\s+/g, '_')}.xlsx`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      {/* Modal Container */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden print:bg-white print:border-none print:shadow-none print:max-w-none print:w-full print:h-auto print:max-h-none print:p-0 print:overflow-visible">
        
        {/* Top Studio Header - Screen Only */}
        <div className="px-4 py-3.5 md:px-6 md:py-4 bg-slate-950 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-purple-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base md:text-lg font-extrabold text-white tracking-tight leading-tight">
                  Studio Cetak ID Card Staff &amp; Pengawas CBT
                </h2>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/40 text-[10px] font-mono font-bold text-emerald-300">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  CR-80 / A4 Presisi
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-semibold text-slate-300">{settings.school_name}</span>
                <span>•</span>
                <span className="text-indigo-300 font-semibold">{accountsToPrint.length} Kartu Terpilih</span>
                <span>({totalA4Pages} Lembar A4)</span>
                <span>•</span>
                <span className="text-emerald-400 font-mono text-[11px]">{roleCounts.withPhoto}/{roleCounts.ALL} Pasfoto 3x4 Terpasang</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPhotoTargetAccountId(accountsToPrint[0]?.id || localAccounts[0]?.id);
                setIsPhotoModalOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Upload atau kelola pas foto 3x4 guru, pengawas, dan proktor"
            >
              <Camera className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Kelola Foto 3x4</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={accountsToPrint.length === 0}
              className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Unduh rekap data akun & PIN ke file Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Export Excel</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPrintPreviewModal(true)}
              disabled={accountsToPrint.length === 0}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-indigo-500/40 text-indigo-300 hover:text-indigo-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
              title="Tampilkan lembar kertas A4 asli dengan skala zoom sebelum dicetak"
            >
              <Eye className="w-4 h-4 text-indigo-400" />
              <span>Pratinjau A4</span>
            </button>

            <button
              type="button"
              onClick={() => handlePrint()}
              disabled={accountsToPrint.length === 0}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-indigo-950/50 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Kartu ({accountsToPrint.length})</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition cursor-pointer"
              title="Tutup Studio ID Card"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Filter, Search & Customization Control Bar - Screen Only */}
        <div className="px-4 py-3 md:px-6 bg-slate-900/95 border-b border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shrink-0 print:hidden text-xs">
          {/* Left: Role Tabs + Search Input + Select All */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Role Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setRoleFilter('ALL')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  roleFilter === 'ALL'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Semua ({roleCounts.ALL})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('GURU')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  roleFilter === 'GURU'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Guru ({roleCounts.GURU})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('PENGAWAS')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  roleFilter === 'PENGAWAS'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Pengawas ({roleCounts.PENGAWAS})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('ADMIN')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  roleFilter === 'ADMIN'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Proktor/Admin ({roleCounts.ADMIN})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, NIP, mapel/ruang..."
                className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-500 text-xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Select All / Deselect All Button */}
            <button
              type="button"
              onClick={toggleSelectAll}
              className={`px-3 py-1.5 rounded-xl border font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                isAllSelected
                  ? 'border-indigo-500/50 bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/70'
                  : 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${isAllSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span>{isAllSelected ? 'Batal Pilih Semua' : 'Pilih Semua'}</span>
            </button>
          </div>

          {/* Right: Print Element Toggles & Layout Mode */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            {/* Element Toggles */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <label
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer transition select-none ${
                  showStamp ? 'bg-indigo-950/90 text-indigo-200 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={showStamp}
                  onChange={(e) => setShowStamp(e.target.checked)}
                  className="sr-only"
                />
                <span className={`w-2 h-2 rounded-full ${showStamp ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                <span className="font-semibold">Stempel</span>
              </label>

              <label
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer transition select-none ${
                  showSignature ? 'bg-indigo-950/90 text-indigo-200 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                  className="sr-only"
                />
                <span className={`w-2 h-2 rounded-full ${showSignature ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                <span className="font-semibold">TTD Kepsek</span>
              </label>

              <label
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer transition select-none ${
                  showQrCode ? 'bg-indigo-950/90 text-indigo-200 border border-indigo-500/30' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={showQrCode}
                  onChange={(e) => setShowQrCode(e.target.checked)}
                  className="sr-only"
                />
                <span className={`w-2 h-2 rounded-full ${showQrCode ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                <span className="font-semibold">QR PIN</span>
              </label>
            </div>

            {/* Grid vs Single Focus View Mode */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewLayoutCols(2)}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  previewLayoutCols === 2 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
                title="Tampilan Grid 2 Kolom"
              >
                2 Kolom
              </button>
              <button
                type="button"
                onClick={() => setPreviewLayoutCols(1)}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  previewLayoutCols === 1 ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Tampilan Fokus 1 Kartu Detail"
              >
                1 Kartu Detail
              </button>
            </div>
          </div>
        </div>

        {/* Modal Main Body - Interactive Card Studio Grid */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-950/80 print:bg-white print:p-0 print:overflow-visible">
          {filteredAccounts.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-2">
              <CreditCard className="w-10 h-10 text-slate-600 mx-auto stroke-[1.5]" />
              <div className="font-bold text-sm text-slate-300">Tidak ada akun petugas yang cocok</div>
              <div className="text-xs text-slate-500">Coba ubah filter peran atau kata kunci pencarian di atas.</div>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                previewLayoutCols === 1 ? 'grid-cols-1 max-w-xl mx-auto' : 'grid-cols-1 lg:grid-cols-2'
              } print:grid-cols-2 print:gap-4 print:p-0`}
            >
              {filteredAccounts.map((acc, idx) => {
                const isSelected = selectedUsernames.includes(acc.username);
                return (
                  <div
                    key={acc.id}
                    className={`group/cardwrap rounded-3xl p-3 transition-all border ${
                      isSelected
                        ? 'bg-slate-900/90 border-indigo-500/40 shadow-lg shadow-indigo-950/20'
                        : 'bg-slate-900/40 border-slate-800/80 opacity-65 hover:opacity-100'
                    } print:p-0 print:bg-transparent print:border-none print:shadow-none print:opacity-100`}
                  >
                    {/* Card Interactive Control Strip (Screen Only) */}
                    <div className="flex items-center justify-between gap-2 mb-2.5 px-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => toggleSelectUser(acc.username)}
                        className="flex items-center gap-2 text-left cursor-pointer"
                      >
                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center border transition ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-400 text-white'
                              : 'bg-slate-950 border-slate-700 text-transparent'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                        <span className="text-[11px] font-mono font-bold text-slate-300">
                          Kartu #{idx + 1} • {isSelected ? 'Siap Cetak' : 'Tidak Dicetak'}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        {/* Photo Status Indicator & Quick Upload */}
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoTargetAccountId(acc.id);
                            setIsPhotoModalOpen(true);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition cursor-pointer border ${
                            acc.photo_url
                              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/70'
                              : 'bg-amber-950/60 border-amber-500/40 text-amber-300 hover:bg-amber-900/70'
                          }`}
                          title="Klik untuk upload atau ganti pas foto 3x4"
                        >
                          <Camera className="w-3 h-3" />
                          <span>{acc.photo_url ? 'Ganti Foto 3x4' : 'Upload Foto 3x4'}</span>
                        </button>

                        {/* Quick Single Card Print */}
                        <button
                          type="button"
                          onClick={() => handlePrint([acc])}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white border border-slate-700 hover:border-indigo-500 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                          title="Cetak hanya kartu petugas ini"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Cetak 1 Kartu</span>
                        </button>
                      </div>
                    </div>

                    {/* Actual Official ID Card Component */}
                    <StaffIdCardSingle
                      account={acc}
                      settings={settings}
                      showStamp={showStamp}
                      showSignature={showSignature}
                      showQrCode={showQrCode}
                      onUploadPhoto={(targetAcc) => {
                        setPhotoTargetAccountId(targetAcc.id);
                        setIsPhotoModalOpen(true);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Info - Screen Only */}
        <div className="px-4 py-3 md:px-6 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 shrink-0 print:hidden font-mono">
          <div className="flex items-center gap-2">
            <Scissors className="w-3.5 h-3.5 text-indigo-400" />
            <span>Standar Kartu CR-80 Presisi (96mm × 56mm • Otomatis 8 Kartu per lembar A4)</span>
          </div>
          <div className="flex items-center gap-2 text-amber-300/90">
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Klik pada bingkai Pas Foto 3x4 di kartu untuk langsung mengganti foto petugas</span>
          </div>
        </div>
      </div>

      {/* Embedded Photo Upload Sub-Modal */}
      {isPhotoModalOpen && (
        <StaffPhotoUploadModal
          isOpen={isPhotoModalOpen}
          onClose={() => setIsPhotoModalOpen(false)}
          accounts={localAccounts}
          selectedAccountId={photoTargetAccountId}
          onSavePhoto={handleSavePhotoFromModal}
        />
      )}

      {/* Embedded CSS Print Rule Styles */}
      <style>{`
        @media print {
          *, *::before, *::after {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          html, body {
            background-color: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: visible !important;
            height: auto !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          .print\\:hidden, button, select, input {
            display: none !important;
          }
          .print\\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            column-gap: 6mm !important;
            row-gap: 8mm !important;
            gap: 8mm 6mm !important;
          }
          .staff-idcard-print-unit, .staff-card-item {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-column-break-inside: avoid !important;
            column-gap: 6mm !important;
          }
        }
      `}</style>

      {/* Embedded Print Preview Modal for Staff ID Cards */}
      {showPrintPreviewModal && (
        <PrintPreviewModal
          isOpen={showPrintPreviewModal}
          onClose={() => setShowPrintPreviewModal(false)}
          title="Pratinjau Cetak ID Card Staff & Pengawas (A4)"
          subtitle={`${settings.school_name} • Total ${accountsToPrint.length} ID Card Staff Siap Cetak (${totalA4Pages} Lembar A4)`}
          htmlContent={generateStaffA4Html()}
          onPrint={() => {
            setShowPrintPreviewModal(false);
            handlePrint();
          }}
          totalCards={accountsToPrint.length}
          layoutName="Standar ID Card Staff (8 Kartu / Lembar A4)"
        />
      )}
    </div>
  );
};

/* Individual Staff ID Card Item Component - Faithful to Official Template */
interface StaffIdCardSingleProps {
  account: UserAccount;
  settings: InstitutionSettings;
  showStamp: boolean;
  showSignature: boolean;
  showQrCode: boolean;
  onUploadPhoto?: (account: UserAccount) => void;
}

export const StaffIdCardSingle: React.FC<StaffIdCardSingleProps> = ({
  account,
  settings,
  showStamp,
  showSignature,
  showQrCode,
  onUploadPhoto,
}) => {
  const isGuru = account.role === 'GURU';
  const isPengawas = account.role === 'PENGAWAS';

  // Role Theme Styling matching reference template
  const themeHeaderBg = isGuru
    ? 'bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 border-emerald-500'
    : isPengawas
    ? 'bg-gradient-to-r from-cyan-950 via-sky-900 to-slate-900 border-cyan-500'
    : 'bg-gradient-to-r from-[#2e054e] via-[#311b92] to-[#0f172a] border-purple-500';

  const roleBadgeBg = isGuru
    ? 'bg-emerald-600 text-white border-emerald-400/40'
    : isPengawas
    ? 'bg-cyan-600 text-white border-cyan-400/40'
    : 'bg-purple-600 text-white border-purple-400/40';

  const avatarBorderColor = isGuru
    ? 'border-emerald-500 shadow-emerald-950/25'
    : isPengawas
    ? 'border-cyan-500 shadow-cyan-950/25'
    : 'border-purple-500 shadow-purple-950/25';

  return (
    <div className="staff-idcard-print-unit staff-card-item relative bg-white text-slate-900 rounded-[20px] border-2 border-slate-300/90 shadow-xl overflow-hidden font-sans w-full max-w-[500px] mx-auto flex flex-col justify-between print:shadow-none print:border-slate-400 print:break-inside-avoid select-none">
      {/* Top Header KOP Sekolah */}
      <div
        className={`px-4 py-3 border-b-2 text-white grid grid-cols-[42px_1fr_36px] items-center gap-3 overflow-hidden ${themeHeaderBg}`}
      >
        {settings.logo_url ? (
          <img
            src={settings.logo_url}
            alt="Logo Sekolah"
            className="w-[42px] h-[42px] rounded-xl object-contain bg-white/15 p-1 border border-white/25 shrink-0 overflow-hidden shadow-sm"
          />
        ) : (
          <div className="w-[42px] h-[42px] rounded-xl bg-white/20 border border-white/30 flex items-center justify-center font-black text-xs shrink-0 overflow-hidden">
            CBT
          </div>
        )}

        <div className="min-w-0 overflow-hidden">
          <div className="text-[9.5px] font-mono font-extrabold tracking-wider text-amber-300 uppercase truncate">
            {settings.exam_event_name || 'PENILAIAN ASESMEN'} • NPSN {settings.school_npsn || '20519114'}
          </div>
          <h3 className="font-black text-[13.5px] leading-snug tracking-tight text-white uppercase truncate">
            {settings.school_name}
          </h3>
          <div className="text-[9.5px] text-slate-200 font-mono truncate">
            {settings.school_city || 'Pasuruan'} • Tahun Pelajaran {settings.academic_year || '2026/2027'}
          </div>
        </div>

        {/* Garuda Emblem SVG */}
        <div className="w-9 h-9 shrink-0 opacity-95 overflow-hidden flex items-center justify-center">
          <GarudaPancasilaSvg className="w-full h-full text-amber-300 drop-shadow-xs" />
        </div>
      </div>

      {/* Sub Ribbon Title */}
      <div className="bg-[#090d16] text-amber-300 font-mono text-[10px] font-black tracking-widest uppercase py-1.5 px-4 text-center border-b border-amber-400/40 flex items-center justify-between overflow-hidden">
        <span>┌ PETUGAS CBT &amp; PENGAWAS</span>
        <span className="text-white tracking-wider">ID: {account.id}</span>
        <span>SEC-01 ┐</span>
      </div>

      {/* Main Body Grid - Strictly Defined 2-Column CSS Grid */}
      <div className="px-4 py-3.5 grid grid-cols-[96px_1fr] gap-4 items-center bg-white overflow-hidden">
        {/* Left Column: 3x4 Photo Avatar Frame */}
        <div className="w-[96px] h-[128px] max-w-[96px] max-h-[128px] grid place-items-center overflow-hidden relative shrink-0">
          <div
            className={`relative w-[96px] h-[128px] max-w-[96px] max-h-[128px] rounded-2xl border-2 bg-slate-100 overflow-hidden shadow-md grid place-items-center text-slate-400 group ${avatarBorderColor}`}
          >
            {account.photo_url ? (
              <img
                src={account.photo_url}
                alt={account.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-1.5 text-center pb-5">
                <User className="w-10 h-10 text-slate-400" />
                <span className="text-[8px] font-extrabold font-mono text-slate-500 mt-1 uppercase tracking-tighter">
                  PAS FOTO 3X4
                </span>
                <span className="text-[7px] text-slate-400 leading-tight">Belum Ada Foto</span>
              </div>
            )}

            {/* Role Bottom Ribbon Badge */}
            <div
              className={`absolute bottom-0 inset-x-0 py-1 text-center text-[9.5px] font-black uppercase tracking-widest z-10 border-t ${roleBadgeBg}`}
            >
              {account.role}
            </div>

            {/* Interactive Screen Hover Overlay to Change / Upload Photo */}
            {onUploadPhoto && (
              <button
                type="button"
                onClick={() => onUploadPhoto(account)}
                className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white z-20 print:hidden cursor-pointer backdrop-blur-[1px] p-1 text-center"
                title="Klik untuk Upload atau Ganti Pas Foto 3x4"
              >
                <Camera className="w-5 h-5 text-amber-300 mb-1" />
                <span className="text-[9px] font-extrabold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/40">
                  {account.photo_url ? 'Ganti Foto' : 'Upload Foto'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Staff Identity Info Table */}
        <div className="min-w-0 space-y-1.5 pt-1 text-[11px] overflow-hidden">
          <div>
            <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Nama Lengkap &amp; Gelar:
            </div>
            <div className="font-black text-slate-900 text-[13px] leading-snug truncate">
              {account.full_name}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <div className="min-w-0">
              <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Username / NIP:
              </div>
              <div className="font-bold text-slate-800 font-mono text-[11px] truncate">
                {account.username}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Peran Jabatan:
              </div>
              <div className="font-extrabold text-slate-900 text-[11px] truncate">
                {isGuru ? 'Guru Pengajar' : isPengawas ? 'Pengawas Ruang' : 'Proktor Utama'}
              </div>
            </div>
          </div>

          <div className="pt-0.5">
            <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              {isGuru ? 'Mata Pelajaran:' : isPengawas ? 'Tugas Ruang:' : 'Tugas Keamanan:'}
            </div>
            <div className="font-bold text-indigo-900 bg-indigo-50/90 border border-indigo-200 px-2.5 py-0.5 rounded-lg text-[10px] max-w-full truncate inline-block font-mono">
              {account.subject_or_room || 'Semua Akses System CBT'}
            </div>
          </div>

          {/* PIN Security Badge & QR Code */}
          <div className="pt-1.5 flex items-center justify-between border-t border-slate-200 mt-1">
            <div>
              <div className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                PIN Keamanan Login:
              </div>
              <div className="font-black text-amber-600 font-mono text-[13px] tracking-wider flex items-center gap-1.5 mt-0.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{account.pin_code}</span>
              </div>
            </div>

            {/* Stylized Authorization QR Code */}
            {showQrCode && (
              <div
                className="w-10 h-10 border border-slate-300 rounded-lg p-1 bg-white shrink-0 shadow-2xs"
                title="QR Code Otorisasi Login"
              >
                <svg viewBox="0 0 32 32" className="w-full h-full text-slate-900 fill-current">
                  <path d="M0,0 h12 v12 h-12 z M2,2 v8 h8 v-8 z M4,4 h4 v4 h-4 z" />
                  <path d="M20,0 h12 v12 h-12 z M22,2 v8 h8 v-8 z M24,4 h4 v4 h-4 z" />
                  <path d="M0,20 h12 v12 h-12 z M2,22 v8 h8 v-8 z M4,24 h4 v4 h-4 z" />
                  <path d="M14,2 h4 v4 h-4 z M14,10 h4 v4 h-4 z M18,6 h4 v4 h-4 z M14,18 h4 v4 h-4 z M22,14 h4 v4 h-4 z M26,18 h4 v4 h-4 z M20,22 h4 v4 h-4 z M28,26 h4 v4 h-4 z M16,26 h4 v4 h-4 z" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer Signature & Stamp */}
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200/90 flex items-center justify-between text-[9px] relative overflow-hidden">
        <div className="leading-snug">
          <div className="text-slate-500 font-mono text-[8.5px] font-semibold">
            Ditetapkan di{' '}
            {settings.headmaster_city_date && settings.headmaster_city_date !== 'Jakarta, Mei 2026'
              ? settings.headmaster_city_date
              : `${settings.school_city || 'Pasuruan'}, Mei 2026`}
          </div>
          <div className="font-extrabold text-slate-900 text-[9.5px]">
            Kepala {settings.school_name}
          </div>
        </div>

        {/* Headmaster Signature & Stamp Box */}
        <div className="relative flex items-center gap-2.5 h-9 min-w-[165px] justify-end">
          {/* Signature Overlay */}
          {showSignature && (
            <img
              src={settings.signature_url || DEFAULT_SIGNATURE_DATA_URL}
              alt="Tanda Tangan Kepala Sekolah"
              className="h-8 object-contain relative z-10"
            />
          )}

          <div className="text-right z-10 leading-tight">
            <div className="font-black text-slate-900 text-[9.5px] underline">
              {settings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}
            </div>
            <div className="text-[8px] font-mono font-semibold text-slate-500 mt-0.5">
              NIP. {settings.headmaster_nip || '19710514 199702 1 003'}
            </div>
          </div>

          {/* Official Stamp Overlay */}
          {showStamp && (
            <img
              src={settings.stamp_url || DEFAULT_STAMP_DATA_URL}
              alt="Stempel Sekolah"
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 object-contain opacity-80 pointer-events-none mix-blend-multiply z-20"
            />
          )}
        </div>
      </div>
    </div>
  );
};

