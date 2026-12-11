import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Printer,
  Download,
  X,
  Search,
  CreditCard,
  FileSpreadsheet,
  Scissors,
  CheckCircle2,
  GraduationCap,
  Layers,
  User,
  Info,
  FileCode,
  Upload,
  PenTool,
  RotateCcw,
  Trash2,
  Save,
  ShieldCheck,
  KeyRound,
  Palette,
  Camera,
  Image as ImageIcon,
  Eye,
} from 'lucide-react';
import { Participant, InstitutionSettings } from '@/src/types/cbt.ts';
import { saveInstitutionSettings, saveParticipants } from '@/src/lib/storage.ts';
import { GarudaPancasilaSvg, getGarudaSvgHtmlString } from './GarudaPancasila';
import { PrintPreviewModal } from './PrintPreviewModal.tsx';

export const SAMPLE_STUDENT_PHOTOS: string[] = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&h=320&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&h=320&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=320&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&h=320&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=320&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=240&h=320&auto=format&fit=crop&q=80',
];

export const DEFAULT_STAMP_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <circle cx="80" cy="80" r="74" fill="none" stroke="#2563eb" stroke-width="3"/>
  <circle cx="80" cy="80" r="66" fill="none" stroke="#2563eb" stroke-width="1.5"/>
  <circle cx="80" cy="80" r="46" fill="none" stroke="#2563eb" stroke-width="1.5"/>
  <path id="curveTop" d="M 24 80 A 56 56 0 0 1 136 80" fill="none" stroke="none"/>
  <path id="curveBottom" d="M 136 80 A 56 56 0 0 1 24 80" fill="none" stroke="none"/>
  <text fill="#2563eb" font-size="9" font-weight="900" font-family="sans-serif" letter-spacing="1.5">
    <textPath href="#curveTop" startOffset="50%" text-anchor="middle">PANITIA ASESMEN CBT</textPath>
  </text>
  <text fill="#2563eb" font-size="8.5" font-weight="800" font-family="sans-serif" letter-spacing="1.2">
    <textPath href="#curveBottom" startOffset="50%" text-anchor="middle">KEMDIKBUDRISTEK</textPath>
  </text>
  <text x="80" y="74" fill="#2563eb" font-size="11" font-weight="900" font-family="sans-serif" text-anchor="middle">RESMI</text>
  <text x="80" y="90" fill="#2563eb" font-size="9.5" font-weight="800" font-family="sans-serif" text-anchor="middle">TERVERIFIKASI</text>
  <polygon points="80,56 82,60 86,60 83,63 84,67 80,65 76,67 77,63 74,60 78,60" fill="#2563eb"/>
  <polygon points="80,103 82,99 86,99 83,96 84,92 80,94 76,92 77,96 74,99 78,99" fill="#2563eb"/>
</svg>`);

export const DEFAULT_SIGNATURE_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 80" width="180" height="80">
  <path d="M 15 55 Q 35 15, 50 45 T 75 35 Q 90 20, 105 50 T 130 38 Q 145 25, 165 40 M 35 45 Q 85 68, 155 45" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 45 40 Q 60 20, 80 50" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
  <path d="M 95 35 Q 110 18, 125 42" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
</svg>`);

export type CardTheme = 'navy' | 'emerald' | 'maroon';

export interface ThemeConfig {
  name: string;
  headerGradient: string;
  headerBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  numBadgeBg: string;
  numBadgeText: string;
  numBadgeBorder: string;
  subRibbonBg: string;
  cssHeaderGradient: string;
  cssAccentColor: string;
  cssBadgeBg: string;
  cssBadgeText: string;
  cssNumBadgeBg: string;
  cssNumBadgeText: string;
  cssNumBadgeBorder: string;
  cssRibbonBg: string;
}

export const CARD_THEMES: Record<CardTheme, ThemeConfig> = {
  navy: {
    name: 'Royal Navy & Emas',
    headerGradient: 'from-slate-950 via-indigo-950 to-slate-900',
    headerBorder: 'border-amber-400',
    badgeBg: 'bg-white/15',
    badgeText: 'text-amber-200',
    badgeBorder: 'border-amber-400/40',
    numBadgeBg: 'bg-slate-900',
    numBadgeText: 'text-amber-300',
    numBadgeBorder: 'border-slate-700',
    subRibbonBg: 'bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-amber-300 border-amber-400/50',
    cssHeaderGradient: 'linear-gradient(135deg, #090e1a 0%, #172554 55%, #1e1b4b 100%)',
    cssAccentColor: '#f59e0b',
    cssBadgeBg: 'rgba(255, 255, 255, 0.14)',
    cssBadgeText: '#fef08a',
    cssNumBadgeBg: 'linear-gradient(135deg, #090e1a, #1e1b4b)',
    cssNumBadgeText: '#fef08a',
    cssNumBadgeBorder: '#4338ca',
    cssRibbonBg: 'linear-gradient(90deg, #090e1a, #1e1b4b, #090e1a)',
  },
  emerald: {
    name: 'Emerald Kemdikbud & Emas',
    headerGradient: 'from-slate-950 via-emerald-950 to-teal-950',
    headerBorder: 'border-amber-400',
    badgeBg: 'bg-white/15',
    badgeText: 'text-amber-200',
    badgeBorder: 'border-amber-400/40',
    numBadgeBg: 'bg-emerald-950',
    numBadgeText: 'text-amber-300',
    numBadgeBorder: 'border-emerald-700',
    subRibbonBg: 'bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-950 text-amber-300 border-amber-400/50',
    cssHeaderGradient: 'linear-gradient(135deg, #022c22 0%, #064e3b 55%, #0f172a 100%)',
    cssAccentColor: '#f59e0b',
    cssBadgeBg: 'rgba(255, 255, 255, 0.14)',
    cssBadgeText: '#fef08a',
    cssNumBadgeBg: 'linear-gradient(135deg, #022c22, #064e3b)',
    cssNumBadgeText: '#fef08a',
    cssNumBadgeBorder: '#059669',
    cssRibbonBg: 'linear-gradient(90deg, #022c22, #064e3b, #022c22)',
  },
  maroon: {
    name: 'Maroon Akademik & Emas',
    headerGradient: 'from-slate-950 via-rose-950 to-slate-900',
    headerBorder: 'border-amber-400',
    badgeBg: 'bg-white/15',
    badgeText: 'text-amber-200',
    badgeBorder: 'border-amber-400/40',
    numBadgeBg: 'bg-rose-950',
    numBadgeText: 'text-amber-300',
    numBadgeBorder: 'border-rose-700',
    subRibbonBg: 'bg-gradient-to-r from-slate-950 via-rose-950 to-slate-950 text-amber-300 border-amber-400/50',
    cssHeaderGradient: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 55%, #1c1917 100%)',
    cssAccentColor: '#f59e0b',
    cssBadgeBg: 'rgba(255, 255, 255, 0.14)',
    cssBadgeText: '#fef08a',
    cssNumBadgeBg: 'linear-gradient(135deg, #450a0a, #7f1d1d)',
    cssNumBadgeText: '#fef08a',
    cssNumBadgeBorder: '#be123c',
    cssRibbonBg: 'linear-gradient(90deg, #450a0a, #7f1d1d, #450a0a)',
  },
};

interface StudentLoginCardModalProps {
  participants: Participant[];
  settings: InstitutionSettings;
  onClose: () => void;
  selectedParticipantId?: string;
  onUpdateSettings?: (newSettings: InstitutionSettings) => void;
  onUpdateParticipants?: (newParticipants: Participant[]) => void;
}

export const StudentLoginCardModal: React.FC<StudentLoginCardModalProps> = ({
  participants,
  settings,
  onClose,
  selectedParticipantId,
  onUpdateSettings,
  onUpdateParticipants,
}) => {
  const [localParticipants, setLocalParticipants] = useState<Participant[]>(participants);

  useEffect(() => {
    setLocalParticipants(participants);
  }, [participants]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [activeParticipantId, setActiveParticipantId] = useState<string>(
    selectedParticipantId || 'ALL'
  );
  // Layout mode for KTP cards on A4:
  // KTP_8: 8 kartu KTP per lembar A4 (2x4, paling presisi & rapi, zero clipping)
  // KTP_10: 10 kartu KTP per lembar A4 (2x5, hemat kertas)
  // KTP_SINGLE: 1 kartu KTP per lembar
  const [cardLayout, setCardLayout] = useState<'KTP_8' | 'KTP_10' | 'KTP_SINGLE'>('KTP_8');
  const [cardTheme, setCardTheme] = useState<CardTheme>('navy');
  const [showGarudaWatermark, setShowGarudaWatermark] = useState<boolean>(true);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState(false);

  // Local settings synced with Profil Sekolah & Profil Kepala Sekolah from Ruang Admin
  const [localSettings, setLocalSettings] = useState<InstitutionSettings>(() => ({
    ...settings,
    school_npsn: settings.school_npsn || '20519101',
    school_city: settings.school_city || 'Pasuruan',
    school_address: settings.school_address || 'Jl. Pendidikan No. 01, Kota Pasuruan',
    headmaster_name: settings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.',
    headmaster_nip: settings.headmaster_nip || '19710514 199702 1 003',
    headmaster_city_date:
      settings.headmaster_city_date && settings.headmaster_city_date !== 'Jakarta, Mei 2026'
        ? settings.headmaster_city_date
        : `${settings.school_city || 'Pasuruan'}, Mei 2026`,
    stamp_url: settings.stamp_url || DEFAULT_STAMP_DATA_URL,
    signature_url: settings.signature_url || DEFAULT_SIGNATURE_DATA_URL,
    custom_watermark_url: settings.custom_watermark_url || '',
  }));

  useEffect(() => {
    setLocalSettings({
      ...settings,
      school_npsn: settings.school_npsn || '20519101',
      school_city: settings.school_city || 'Pasuruan',
      school_address: settings.school_address || 'Jl. Pendidikan No. 01, Kota Pasuruan',
      headmaster_name: settings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.',
      headmaster_nip: settings.headmaster_nip || '19710514 199702 1 003',
      headmaster_city_date:
        settings.headmaster_city_date && settings.headmaster_city_date !== 'Jakarta, Mei 2026'
          ? settings.headmaster_city_date
          : `${settings.school_city || 'Pasuruan'}, Mei 2026`,
      stamp_url: settings.stamp_url || DEFAULT_STAMP_DATA_URL,
      signature_url: settings.signature_url || DEFAULT_SIGNATURE_DATA_URL,
      custom_watermark_url: settings.custom_watermark_url || '',
    });
  }, [settings]);

  // Watermark management (Garuda, Foto Kustom, atau Nonaktif)
  const [watermarkMode, setWatermarkMode] = useState<'garuda' | 'custom' | 'off'>(() =>
    settings.custom_watermark_url ? 'custom' : 'garuda'
  );
  const [customWatermarkUrl, setCustomWatermarkUrl] = useState<string>(
    localSettings.custom_watermark_url || ''
  );
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(10);
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const watermarkFileInputRef = useRef<HTMLInputElement | null>(null);

  // Student Photo upload management
  const [showStudentPhotoModal, setShowStudentPhotoModal] = useState(false);
  const [selectedStudentForPhotoId, setSelectedStudentForPhotoId] = useState<string>('');
  const [tempStudentPhotoUrl, setTempStudentPhotoUrl] = useState<string>('');
  const studentPhotoFileInputRef = useRef<HTMLInputElement | null>(null);

  // Upload modal for Stamp & Signature
  const [showSignStampModal, setShowSignStampModal] = useState(false);
  const [tempHeadmasterName, setTempHeadmasterName] = useState(
    localSettings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'
  );
  const [tempHeadmasterNip, setTempHeadmasterNip] = useState(
    localSettings.headmaster_nip || '19710514 199702 1 003'
  );
  const [tempCityDate, setTempCityDate] = useState(
    localSettings.headmaster_city_date || 'Jakarta, Mei 2026'
  );
  const [tempStampUrl, setTempStampUrl] = useState(
    localSettings.stamp_url || DEFAULT_STAMP_DATA_URL
  );
  const [tempSignatureUrl, setTempSignatureUrl] = useState(
    localSettings.signature_url || DEFAULT_SIGNATURE_DATA_URL
  );

  const stampFileInputRef = useRef<HTMLInputElement | null>(null);
  const signatureFileInputRef = useRef<HTMLInputElement | null>(null);

  // Normalized exam title: strictly "Penilaian Asesmen"
  const examTitle =
    localSettings.exam_event_name &&
    localSettings.exam_event_name !== 'Tes Kemampuan Akademik (TKA) Standar Nasional SMP 2026'
      ? localSettings.exam_event_name
      : 'Penilaian Asesmen';

  // Unique classes for filtering
  const classList = useMemo(() => {
    const set = new Set<string>();
    localParticipants.forEach((p) => {
      if (p.class_name) set.add(p.class_name);
    });
    return Array.from(set).sort();
  }, [localParticipants]);

  // Filtered participants
  const filteredParticipants = useMemo(() => {
    return localParticipants.filter((p) => {
      const matchSearch =
        p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.exam_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nisn.toLowerCase().includes(searchTerm.toLowerCase());
      const matchClass = selectedClass === 'ALL' || p.class_name === selectedClass;
      const matchActive =
        activeParticipantId === 'ALL' || p.id === activeParticipantId;
      return matchSearch && matchClass && matchActive;
    });
  }, [localParticipants, searchTerm, selectedClass, activeParticipantId]);

  // Determine items per A4 sheet
  const itemsPerPage = cardLayout === 'KTP_8' ? 8 : cardLayout === 'KTP_10' ? 10 : 1;

  // Chunk filtered participants into exact A4 pages
  const a4Pages = useMemo(() => {
    const pages: Participant[][] = [];
    for (let i = 0; i < filteredParticipants.length; i += itemsPerPage) {
      pages.push(filteredParticipants.slice(i, i + itemsPerPage));
    }
    return pages;
  }, [filteredParticipants, itemsPerPage]);

  // Save Stamp & Signature Modal Changes
  const handleSaveSignStamp = () => {
    const updated: InstitutionSettings = {
      ...localSettings,
      headmaster_name: tempHeadmasterName,
      headmaster_nip: tempHeadmasterNip,
      headmaster_city_date: tempCityDate,
      stamp_url: tempStampUrl,
      signature_url: tempSignatureUrl,
    };
    setLocalSettings(updated);
    saveInstitutionSettings(updated);
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    }
    setShowSignStampModal(false);
  };

  // Upload handler for Stamp
  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTempStampUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Upload handler for Signature
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTempSignatureUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Open Student Photo Upload Modal
  const handleOpenStudentPhotoModal = (studentId?: string) => {
    const targetId = studentId || filteredParticipants[0]?.id || localParticipants[0]?.id || '';
    const targetStudent = localParticipants.find((p) => p.id === targetId);
    setSelectedStudentForPhotoId(targetId);
    setTempStudentPhotoUrl(targetStudent?.photo_url || '');
    setShowStudentPhotoModal(true);
  };

  // Upload handler for Student Photo
  const handleStudentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTempStudentPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save Student Photo
  const handleSaveStudentPhoto = () => {
    if (!selectedStudentForPhotoId) return;
    const updated = localParticipants.map((p) =>
      p.id === selectedStudentForPhotoId ? { ...p, photo_url: tempStudentPhotoUrl || '' } : p
    );
    setLocalParticipants(updated);
    saveParticipants(updated);
    if (onUpdateParticipants) {
      onUpdateParticipants(updated);
    }
    setShowStudentPhotoModal(false);
  };

  // Apply Sample Student Photos in Bulk
  const handleBatchApplySamplePhotos = () => {
    const updated = localParticipants.map((p, idx) => ({
      ...p,
      photo_url: p.photo_url || SAMPLE_STUDENT_PHOTOS[idx % SAMPLE_STUDENT_PHOTOS.length],
    }));
    setLocalParticipants(updated);
    saveParticipants(updated);
    if (onUpdateParticipants) {
      onUpdateParticipants(updated);
    }
    setShowStudentPhotoModal(false);
  };

  // Upload handler for Custom Watermark
  const handleWatermarkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomWatermarkUrl(reader.result);
        setWatermarkMode('custom');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save Watermark Settings
  const handleSaveWatermark = () => {
    const updated: InstitutionSettings = {
      ...localSettings,
      custom_watermark_url: watermarkMode === 'custom' ? customWatermarkUrl : '',
    };
    setLocalSettings(updated);
    saveInstitutionSettings(updated);
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    }
    setShowWatermarkModal(false);
  };

  // Reset Watermark to Garuda
  const handleResetGarudaWatermark = () => {
    setWatermarkMode('garuda');
    setShowGarudaWatermark(true);
    setCustomWatermarkUrl('');
    const updated: InstitutionSettings = {
      ...localSettings,
      custom_watermark_url: '',
    };
    setLocalSettings(updated);
    saveInstitutionSettings(updated);
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    }
  };

  // Action: Print / Save to PDF
  // Helper: Generate Standalone Printable KTP A4 HTML
  const generateA4Html = () => {
    const theme = CARD_THEMES[cardTheme];
    const pagesHtml = a4Pages
      .map((pageParticipants, pageIdx) => {
        const gridClass =
          cardLayout === 'KTP_8'
            ? 'ktp-grid-8'
            : cardLayout === 'KTP_10'
            ? 'ktp-grid-10'
            : 'ktp-grid-1';

        const cardsHtml = pageParticipants
          .map((p, cardIdx) => {
            const overallIdx = pageIdx * itemsPerPage + cardIdx + 1;
            return `
            <div class="ktp-card-wrapper">
              <!-- Garis Potong KTP -->
              <div class="ktp-cut-line">
                <span>✂ GARIS POTONG KARTU FISIK</span>
                <span>#${overallIdx}</span>
              </div>

              <!-- Kartu KTP Fisik Elegan -->
              <div class="ktp-card">
                <!-- Security Guilloche Pattern Background -->
                <svg class="ktp-security-bg" viewBox="0 0 320 200" preserveAspectRatio="none">
                  <defs>
                    <radialGradient id="secRadial_${overallIdx}" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.07"/>
                      <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.01"/>
                    </radialGradient>
                  </defs>
                  <circle cx="160" cy="100" r="76" fill="none" stroke="#2563eb" stroke-opacity="0.05" stroke-width="0.8" />
                  <circle cx="160" cy="100" r="56" fill="none" stroke="#4f46e5" stroke-opacity="0.04" stroke-width="0.6" stroke-dasharray="3 3" />
                  <circle cx="160" cy="100" r="36" fill="none" stroke="#3b82f6" stroke-opacity="0.03" stroke-width="0.5" />
                  <path d="M 0,32 Q 80,105 160,32 T 320,32" fill="none" stroke="#2563eb" stroke-opacity="0.03" stroke-width="0.7"/>
                  <path d="M 0,168 Q 80,95 160,168 T 320,168" fill="none" stroke="#2563eb" stroke-opacity="0.03" stroke-width="0.7"/>
                </svg>

                <!-- Watermark Background -->
                ${watermarkMode === 'custom' && customWatermarkUrl ? `
                <div class="ktp-custom-watermark" style="opacity: ${watermarkOpacity / 100};">
                  <img src="${customWatermarkUrl}" alt="Watermark Kustom" />
                </div>
                ` : watermarkMode === 'garuda' && showGarudaWatermark ? getGarudaSvgHtmlString({
                  color: cardTheme === 'emerald' ? '#065f46' : cardTheme === 'maroon' ? '#991b1b' : '#1e3a8a',
                  opacity: watermarkOpacity / 100,
                  width: '46mm',
                  height: '46mm'
                }) : ''}

                <!-- Kop Kartu KTP: Terintegrasi dari Profil Sekolah -->
                <div class="ktp-header-centered">
                  <div class="ktp-kop-event">🎓 ${examTitle} • NPSN ${localSettings.school_npsn || '20519101'}</div>
                  <div class="ktp-kop-school">${localSettings.school_name}</div>
                  <div class="ktp-kop-sub">
                    <span>${(localSettings.school_city || 'Pasuruan').toUpperCase()} • TP ${localSettings.academic_year}</span>
                    <span class="ktp-kop-dot">•</span>
                    <span class="ktp-kop-badge">KARTU LOGIN CBT</span>
                  </div>
                </div>

                <!-- Badan Kartu KTP -->
                <div class="ktp-content">
                  <!-- Foto KTP -->
                  <div class="ktp-photo-col">
                    <div class="ktp-photo-box">
                      ${p.photo_url ? `
                        <img src="${p.photo_url}" alt="${p.full_name}" class="ktp-student-photo" />
                      ` : `
                        <div class="ktp-photo-icon">👤</div>
                        <div class="ktp-photo-sub">PASFOTO 2×3</div>
                        <div class="ktp-photo-ribbon">PESERTA CBT</div>
                      `}
                    </div>
                  </div>

                  <!-- Data Identitas KTP: Disebelah Foto -->
                  <div class="ktp-info-col">
                    <table class="ktp-id-table">
                      <tr class="ktp-tr">
                        <td class="ktp-td-lbl">NO. PESERTA</td>
                        <td class="ktp-td-sep">:</td>
                        <td class="ktp-td-val" colspan="3">
                          <span class="ktp-exam-num">🔑 ${p.exam_number}</span>
                        </td>
                      </tr>
                      <tr class="ktp-tr">
                        <td class="ktp-td-lbl">NAMA</td>
                        <td class="ktp-td-sep">:</td>
                        <td class="ktp-td-val" colspan="3">
                          <span class="ktp-name-val">${p.full_name}</span>
                        </td>
                      </tr>
                      <tr class="ktp-tr">
                        <td class="ktp-td-lbl">Kelas</td>
                        <td class="ktp-td-sep">:</td>
                        <td class="ktp-td-val ktp-sub-val">
                          <span class="ktp-text-truncate" title="${p.class_name}">${p.class_name}</span>
                        </td>
                        <td class="ktp-td-lbl-sub">Ruang</td>
                        <td class="ktp-td-val ktp-sub-val"><span class="ktp-sep-sub">:</span> Ruang 01</td>
                      </tr>
                      <tr class="ktp-tr">
                        <td class="ktp-td-lbl">Lab</td>
                        <td class="ktp-td-sep">:</td>
                        <td class="ktp-td-val ktp-sub-val">Lab 01</td>
                        <td class="ktp-td-lbl-sub">Sesi</td>
                        <td class="ktp-td-val ktp-sub-val"><span class="ktp-sep-sub">:</span> <span class="ktp-sesi-badge">Sesi 1</span></td>
                      </tr>
                      <tr class="ktp-tr">
                        <td class="ktp-td-lbl">NISN</td>
                        <td class="ktp-td-sep">:</td>
                        <td class="ktp-td-val" colspan="3">
                          <span class="ktp-nisn-val">${p.nisn}</span>
                        </td>
                      </tr>
                    </table>
                  </div>

                  <!-- Kolom Pengesahan -->
                  <div class="ktp-sign-col">
                    <div class="ktp-sign-city">Ditetapkan di ${localSettings.headmaster_city_date || `${localSettings.school_city || 'Pasuruan'}, Mei 2026`}</div>
                    <div class="ktp-sign-role">Kepala Sekolah,</div>
                    <div class="ktp-stamp-ttd-box">
                      ${
                        localSettings.stamp_url
                          ? `<img src="${localSettings.stamp_url}" class="ktp-stamp-img" alt="Stempel" />`
                          : ''
                      }
                      ${
                        localSettings.signature_url
                          ? `<img src="${localSettings.signature_url}" class="ktp-signature-img" alt="TTD" />`
                          : ''
                      }
                    </div>
                    <div class="ktp-sign-name">${localSettings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}</div>
                    <div class="ktp-sign-nip">NIP. ${localSettings.headmaster_nip || '19710514 199702 1 003'}</div>
                  </div>
                </div>

                <!-- Footer KTP -->
                <div class="ktp-footer">
                  <span class="ktp-login-instruction">🔑 Gunakan Nomor Peserta untuk login</span>
                  <span class="ktp-auth-badge">PANITIA ASESMEN CBT</span>
                </div>
              </div>
            </div>`;
          })
          .join('\n');

        return `
        <div class="a4-page ${gridClass}">
          ${cardsHtml}
        </div>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kartu Peserta Ujian CBT (Ukuran KTP 85.6 x 54 mm) - ${localSettings.school_name}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    html, body {
      width: 210mm;
      background: #0f172a;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    .print-bar {
      position: sticky;
      top: 0;
      z-index: 9999;
      background: #090e1a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      border-bottom: 1px solid #1e293b;
    }

    .print-bar button {
      background: #4f46e5;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: background 0.2s;
    }

    .print-bar button:hover {
      background: #4338ca;
    }

    .page-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 20px 0;
    }

    /* A4 Page Layout */
    .a4-page {
      width: 210mm;
      height: 297mm;
      min-height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      position: relative;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow: hidden;
      box-sizing: border-box;
    }

    .a4-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* Grid Presets on A4 */
    .ktp-grid-8 {
      display: grid;
      grid-template-columns: repeat(2, 85.6mm);
      grid-template-rows: repeat(4, 54mm);
      gap: 10mm 12mm;
      padding: 10mm 12mm;
      justify-content: center;
      align-content: center;
      height: 100%;
      box-sizing: border-box;
    }

    .ktp-grid-10 {
      display: grid;
      grid-template-columns: repeat(2, 85.6mm);
      grid-template-rows: repeat(5, 54mm);
      gap: 3mm 12mm;
      padding: 5mm 12mm;
      justify-content: center;
      align-content: center;
      height: 100%;
      box-sizing: border-box;
    }

    .ktp-grid-1 {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      box-sizing: border-box;
    }

    /* KTP Card Wrapper & Cut Line */
    .ktp-card-wrapper {
      position: relative;
      width: 85.6mm;
      height: 54mm;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .ktp-cut-line {
      position: absolute;
      top: -11px;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      font-size: 7px;
      font-family: monospace;
      font-weight: 700;
      color: #475569;
      letter-spacing: 0.5px;
    }

    /* KTP Card Container */
    .ktp-card {
      width: 85.6mm;
      height: 54mm;
      border-radius: 3.2mm;
      border: 1px solid #1e293b;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      background-color: #ffffff;
      color: #0f172a;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .ktp-security-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      opacity: 0.85;
    }

    .ktp-custom-watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 44mm;
      height: 44mm;
      pointer-events: none;
      z-index: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ktp-custom-watermark img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: grayscale(100%);
    }

    .ktp-garuda-watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 46mm;
      height: 46mm;
      pointer-events: none;
      z-index: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ktp-garuda-svg {
      width: 100%;
      height: 100%;
    }

    /* Kop Kartu Header */
    .ktp-header-centered {
      position: relative;
      z-index: 1;
      background-color: ${cardTheme === 'emerald' ? '#022c22' : cardTheme === 'maroon' ? '#450a0a' : '#090e1a'} !important;
      background: ${theme.cssHeaderGradient} !important;
      color: #ffffff !important;
      padding: 3px 6px;
      text-align: center;
      border-bottom: 1.3px solid ${theme.cssAccentColor} !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .ktp-kop-event {
      font-size: 5.5px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #fef08a !important;
      line-height: 1;
    }

    .ktp-kop-school {
      font-size: 7.4px;
      font-weight: 900;
      text-transform: uppercase;
      color: #ffffff !important;
      letter-spacing: 0.3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 78mm;
      margin: 1px auto 0 auto;
      line-height: 1.1;
    }

    .ktp-kop-sub {
      font-size: 4.8px;
      font-weight: 800;
      color: #e2e8f0 !important;
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      margin-top: 1px;
      line-height: 1;
    }

    .ktp-kop-dot {
      color: #f59e0b !important;
    }

    .ktp-kop-badge {
      font-size: 4.6px;
      font-weight: 900;
      text-transform: uppercase;
      padding: 0.5px 4px;
      border-radius: 9999px;
      background-color: rgba(255, 255, 255, 0.15) !important;
      color: #fef08a !important;
      border: 1px solid rgba(254, 240, 138, 0.4) !important;
    }

    /* Card Body Layout */
    .ktp-content {
      position: relative;
      z-index: 1;
      padding: 4px 6px;
      display: grid;
      grid-template-columns: 15mm 1fr 22.5mm;
      align-items: center;
      gap: 6px;
      flex: 1;
      min-height: 0;
      overflow: hidden;
      box-sizing: border-box;
    }

    /* Photo Column */
    .ktp-photo-col {
      width: 15mm;
      height: 20mm;
      max-width: 15mm;
      max-height: 20mm;
      display: grid;
      place-items: center;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
    }

    .ktp-photo-box {
      width: 15mm;
      height: 20mm;
      max-width: 15mm;
      max-height: 20mm;
      border-radius: 2px;
      border: 1px solid #64748b;
      background: linear-gradient(to bottom, #f0f9ff, #f1f5f9, #e2e8f0);
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      display: grid;
      place-items: center;
    }

    .ktp-student-photo {
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain !important;
      image-rendering: high-quality !important;
      image-rendering: -webkit-optimize-contrast !important;
      border-radius: 1px;
      display: block;
      overflow: hidden;
    }

    .ktp-photo-icon {
      font-size: 14px;
    }

    .ktp-photo-sub {
      font-size: 4.5px;
      font-weight: 800;
      color: #64748b;
      text-transform: uppercase;
      margin-top: 2px;
      letter-spacing: 0.5px;
    }

    .ktp-photo-ribbon {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background-color: #090e1a !important;
      background: ${theme.cssRibbonBg} !important;
      color: #fef08a !important;
      font-size: 4.2px;
      font-weight: 900;
      padding: 1px 0;
      text-align: center;
      text-transform: uppercase;
      border-top: 1px solid rgba(254,240,138,0.3);
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    /* Info Column & Table */
    .ktp-info-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .ktp-id-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    .ktp-tr {
      line-height: 1.1;
    }

    .ktp-td-lbl {
      width: 11mm;
      padding: 0.8px 0;
      font-size: 5.5px;
      font-weight: 800;
      color: #475569 !important;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      white-space: nowrap;
      vertical-align: middle;
    }

    .ktp-td-sep {
      width: 1.5mm;
      padding: 0.8px 0;
      font-size: 5.5px;
      font-weight: 700;
      color: #64748b !important;
      text-align: center;
      white-space: nowrap;
      vertical-align: middle;
    }

    .ktp-td-val {
      padding: 0.8px 0 0.8px 3px;
      white-space: nowrap;
      vertical-align: middle;
    }

    .ktp-exam-num {
      font-family: monospace;
      font-weight: 900;
      font-size: 6.8px;
      color: #fef08a !important;
      background-color: #090e1a !important;
      background: ${theme.cssNumBadgeBg} !important;
      padding: 1px 4px;
      border-radius: 2px;
      border: 1px solid ${theme.cssNumBadgeBorder} !important;
      letter-spacing: 0.5px;
      display: inline-block;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .ktp-name-val {
      font-weight: 900;
      font-size: 6.8px;
      color: #020617 !important;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 28mm;
      display: block;
    }

    .ktp-sub-val {
      font-size: 5.2px;
      font-weight: 800;
      color: #0f172a !important;
    }

    .ktp-text-truncate {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 14mm;
      display: inline-block;
    }

    .ktp-td-lbl-sub {
      font-size: 5.2px;
      font-weight: 700;
      color: #475569 !important;
      padding-left: 2px;
    }

    .ktp-sep-sub {
      color: #64748b !important;
    }

    .ktp-sesi-badge {
      background-color: #e0e7ff !important;
      color: #3730a3 !important;
      padding: 0.5px 3px;
      border-radius: 2px;
      font-weight: 800;
      font-size: 5px;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .ktp-nisn-val {
      font-family: monospace;
      font-weight: 800;
      font-size: 6px;
      color: #0f172a !important;
    }

    /* Sign Column */
    .ktp-sign-col {
      width: 22mm;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      border-left: 1px dashed #cbd5e1;
      padding-left: 3px;
    }

    .ktp-sign-city {
      font-size: 4.5px;
      color: #475569 !important;
      font-weight: 600;
      line-height: 1;
    }

    .ktp-sign-role {
      font-size: 4.8px;
      font-weight: 800;
      color: #0f172a !important;
      margin-top: 1px;
      line-height: 1;
    }

    .ktp-stamp-ttd-box {
      position: relative;
      width: 100%;
      height: 9mm;
      margin: 1px 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ktp-stamp-img {
      position: absolute;
      width: 11mm;
      height: 11mm;
      object-fit: contain;
      opacity: 0.85;
      mix-blend-mode: multiply;
      pointer-events: none;
    }

    .ktp-signature-img {
      height: 8mm;
      object-fit: contain;
      position: relative;
      z-index: 1;
    }

    .ktp-sign-name {
      font-size: 5.2px;
      font-weight: 900;
      color: #020617 !important;
      text-decoration: underline;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 22mm;
      line-height: 1;
    }

    .ktp-sign-nip {
      font-size: 4.2px;
      font-weight: 700;
      font-family: monospace;
      color: #475569 !important;
      margin-top: 1px;
      line-height: 1;
    }

    /* Footer */
    .ktp-footer {
      position: relative;
      z-index: 1;
      background-color: #f8fafc !important;
      border-top: 1px solid #e2e8f0;
      padding: 2px 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 4.8px;
    }

    .ktp-login-instruction {
      font-weight: 800;
      color: #0f172a !important;
    }

    .ktp-auth-badge {
      font-weight: 900;
      color: #475569 !important;
      letter-spacing: 0.3px;
    }

    @media print {
      html, body {
        background: #ffffff !important;
        color: #0f172a !important;
        width: 210mm !important;
      }
      .print-bar {
        display: none !important;
      }
      .page-container {
        padding: 0 !important;
        gap: 0 !important;
        background: #ffffff !important;
      }
      .a4-page {
        box-shadow: none !important;
        margin: 0 !important;
        background: #ffffff !important;
        page-break-after: always;
        break-after: page;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .a4-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
      .ktp-card {
        border: 1px solid #1e293b !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .ktp-header-centered {
        background-color: ${cardTheme === 'emerald' ? '#022c22' : cardTheme === 'maroon' ? '#450a0a' : '#090e1a'} !important;
        background: ${theme.cssHeaderGradient} !important;
        color: #ffffff !important;
        border-bottom: 1.3px solid ${theme.cssAccentColor} !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .ktp-kop-event {
        color: #fef08a !important;
      }
      .ktp-kop-school {
        color: #ffffff !important;
      }
      .ktp-kop-sub {
        color: #e2e8f0 !important;
      }
      .ktp-kop-badge {
        background-color: rgba(255, 255, 255, 0.15) !important;
        color: #fef08a !important;
        border: 1px solid rgba(254, 240, 138, 0.4) !important;
      }
      .ktp-exam-num {
        background-color: #090e1a !important;
        background: ${theme.cssNumBadgeBg} !important;
        color: #fef08a !important;
        border: 1px solid ${theme.cssNumBadgeBorder} !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .ktp-name-val {
        color: #020617 !important;
      }
      .ktp-sub-val {
        color: #0f172a !important;
      }
      .ktp-nisn-val {
        color: #0f172a !important;
      }
      .ktp-td-lbl {
        color: #475569 !important;
      }
      .ktp-td-lbl-sub {
        color: #475569 !important;
      }
      .ktp-sign-role {
        color: #0f172a !important;
      }
      .ktp-sign-name {
        color: #020617 !important;
      }
      .ktp-sign-city, .ktp-sign-nip {
        color: #475569 !important;
      }
      .ktp-login-instruction {
        color: #0f172a !important;
      }
      .ktp-auth-badge {
        color: #475569 !important;
      }
      .ktp-photo-ribbon {
        background-color: #090e1a !important;
        background: ${theme.cssRibbonBg} !important;
        color: #fef08a !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .ktp-stamp-img {
        mix-blend-mode: normal !important;
        opacity: 0.85 !important;
      }
      .ktp-sesi-badge {
        background-color: #e0e7ff !important;
        color: #3730a3 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <div>
      <strong>Kartu Login Peserta CBT (Standar Ukuran KTP: 85,6 × 54 mm)</strong>
      <div style="font-size: 11px; opacity: 0.8;">Presisi di Lembar A4 (21 cm × 29,7 cm) • Anti-Terpotong • Dilengkapi Stempel & TTD Kepala Sekolah</div>
    </div>
    <button onclick="window.print()">🖨️ Cetak Sekarang / Simpan PDF</button>
  </div>

  <div class="page-container">
    ${pagesHtml}
  </div>
</body>
</html>`;
  };

  const handlePrint = () => {
    const htmlContent = generateA4Html();
    
    // Remove old iframe if present
    const oldIframe = document.getElementById('print-ktp-iframe');
    if (oldIframe && oldIframe.parentNode) {
      oldIframe.parentNode.removeChild(oldIframe);
    }

    // Position off-screen with full A4 size so browser layout engine computes exact dimensions
    const iframe = document.createElement('iframe');
    iframe.id = 'print-ktp-iframe';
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

  // Action: Export Excel Kredensial Kartu Login (Token Asesmen is HIDDEN)
  const handleExportExcelCredentials = () => {
    const rows = filteredParticipants.map((p, idx) => ({
      No: idx + 1,
      'Nama Sekolah': localSettings.school_name,
      'Acara Asesmen': examTitle,
      'Tahun Ajaran': localSettings.academic_year,
      'Ukuran Kartu': 'Standar KTP (85,6 mm × 54 mm)',
      'Nomor Peserta (Username Login)': p.exam_number,
      'Nama Siswa': p.full_name,
      'Kelas / Rombel': p.class_name,
      'Ruang Ujian': 'Ruang 01',
      'Ruang Lab': 'Lab 01',
      'Sesi Ujian': 'Sesi 1 (Utama)',
      NISN: p.nisn,
      'Petunjuk Login': 'Gunakan Nomor Peserta untuk login',
      'Kepala Sekolah': localSettings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.',
      'NIP Kepala Sekolah': localSettings.headmaster_nip || '19710514 199702 1 003',
      'Status Peserta': p.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Kartu_KTP_Login_Siswa');
    XLSX.writeFile(
      workbook,
      `Kartu_Login_KTP_Siswa_${localSettings.school_name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  // Generate SVG QR Code mockup for KTP card
  const renderQrCodeSvg = (text: string) => {
    return (
      <svg
        viewBox="0 0 100 100"
        className="w-7 h-7 bg-white p-0.5 rounded border border-slate-300"
      >
        <rect x="5" y="5" width="26" height="26" fill="black" />
        <rect x="9" y="9" width="18" height="18" fill="white" />
        <rect x="13" y="13" width="10" height="10" fill="black" />

        <rect x="69" y="5" width="26" height="26" fill="black" />
        <rect x="73" y="9" width="18" height="18" fill="white" />
        <rect x="77" y="13" width="10" height="10" fill="black" />

        <rect x="5" y="69" width="26" height="26" fill="black" />
        <rect x="9" y="73" width="18" height="18" fill="white" />
        <rect x="13" y="77" width="10" height="10" fill="black" />

        <rect x="36" y="8" width="6" height="6" fill="black" />
        <rect x="48" y="14" width="6" height="6" fill="black" />
        <rect x="42" y="22" width="6" height="6" fill="black" />
        <rect x="54" y="28" width="6" height="6" fill="black" />
        <rect x="12" y="38" width="6" height="6" fill="black" />
        <rect x="24" y="44" width="6" height="6" fill="black" />
        <rect x="36" y="38" width="6" height="6" fill="black" />
        <rect x="48" y="44" width="6" height="6" fill="black" />
        <rect x="60" y="38" width="6" height="6" fill="black" />
        <rect x="72" y="44" width="6" height="6" fill="black" />
        <rect x="84" y="38" width="6" height="6" fill="black" />
        <rect x="36" y="54" width="6" height="6" fill="black" />
        <rect x="48" y="60" width="6" height="6" fill="black" />
        <rect x="60" y="66" width="6" height="6" fill="black" />
        <rect x="72" y="60" width="6" height="6" fill="black" />
        <rect x="84" y="66" width="6" height="6" fill="black" />
      </svg>
    );
  };

  // Action: Download Standalone Printable KTP A4 HTML (Presisi 85.6 mm x 54 mm Tanpa Terpotong)
  const handleDownloadKtpA4Html = () => {
    const htmlDocument = generateA4Html();
    const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Kartu_Login_KTP_A4_${localSettings.school_name.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="print-modal-container" className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:block">
      {/* Global Print Style for KTP cards on A4: ZERO CLIPPING */}
      <style>{`
        @page {
          size: 210mm 297mm;
          margin: 0;
        }
        @media print {
          html, body {
            width: 210mm !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: visible !important;
          }
          body > *:not(#print-modal-container) {
            display: none !important;
          }
          #print-modal-container {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
            backdrop-filter: none !important;
            display: block !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
          }
          #print-modal-container > div {
            width: 210mm !important;
            height: auto !important;
            max-height: none !important;
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
            overflow: visible !important;
            border-radius: 0 !important;
          }
          .print-hidden,
          button,
          select,
          input {
            display: none !important;
          }
          #printable-ktp-root {
            display: block !important;
            visibility: visible !important;
            position: static !important;
            width: 210mm !important;
            margin: 0 auto !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
          }
          .a4-sheet-page {
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 auto !important;
            padding: 10mm 10mm !important;
            box-sizing: border-box !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            overflow: hidden !important;
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
          }
          .a4-sheet-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
          .ktp-card-print {
            width: 85.6mm !important;
            height: 54mm !important;
            max-width: 85.6mm !important;
            max-height: 54mm !important;
            box-sizing: border-box !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-6xl w-full h-[94vh] flex flex-col shadow-2xl overflow-hidden print:static print:h-auto print:max-w-none print:w-full print:bg-white print:border-none print:shadow-none print:text-black print:overflow-visible">
        {/* ========================================================================= */}
        {/* MODAL HEADER: TOOLBAR                                                     */}
        {/* ========================================================================= */}
        <div className="p-4 sm:p-5 bg-slate-950/95 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shrink-0 print:hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                Kartu Fisik Siswa
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {filteredParticipants.length} Siswa • {a4Pages.length} Lembar A4
              </span>
              <span className="hidden px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                A4: 21 cm × 29,7 cm • Anti-Terpotong
              </span>
            </div>
            <h2 className="hidden text-lg sm:text-xl font-black text-white items-center gap-2">
              <span className="hidden">Kartu Fisik Login Peserta CBT</span>
              <span className="hidden text-xs font-normal text-slate-400">
                ({localSettings.school_name})
              </span>
            </h2>
            <p className="hidden text-xs text-slate-400">
              Format KTP presisi di lembar A4. Dilengkapi background lambang Garuda resmi, pasfoto siswa, data identitas di sebelah foto, stempel dan TTD kepala sekolah.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Button: Upload Foto Siswa */}
            <button
              type="button"
              onClick={() => handleOpenStudentPhotoModal()}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-sky-950/40"
              title="Unggah & Kelola Pasfoto Siswa untuk Kartu Login"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Upload Foto Siswa</span>
            </button>

            {/* Button: Upload Foto Watermark */}
            <button
              type="button"
              onClick={() => setShowWatermarkModal(true)}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-violet-950/40"
              title="Atur & Ganti Watermark Kartu (Lambang Garuda atau Foto/Logo Kustom)"
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
              <span>Upload Foto Watermark</span>
            </button>

            {/* Info Badge: Terintegrasi dengan Profil Sekolah & Kepala Sekolah di Ruang Admin */}
            <div
              className="hidden sm:flex px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold items-center gap-1.5"
              title="Identitas Sekolah, Kepala Sekolah, Stempel, dan TTD dikelola di Ruang Admin di bawah Profil Sekolah"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Profil &amp; Pengesahan: {localSettings.headmaster_city_date || 'Pasuruan, Mei 2026'}</span>
            </div>

            {/* Download Menu Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Menu Unduh Kartu</span>
              </button>

              {showDownloadMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    Pilihan Format Berkas
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDownloadMenu(false);
                      handleDownloadKtpA4Html();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition flex items-start gap-2.5 cursor-pointer"
                  >
                    <FileCode className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold">Unduh Berkas KTP A4 (.html)</div>
                      <div className="text-[10px] text-slate-400">
                        Siap cetak & simpan PDF kapan saja tanpa terpotong
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDownloadMenu(false);
                      handleExportExcelCredentials();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition flex items-start gap-2.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold">Unduh Rekap Akun (.xlsx)</div>
                      <div className="text-[10px] text-slate-400">
                        Daftar username login tanpa Token Asesmen
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Pratinjau Cetak Modal Button */}
            <button
              type="button"
              onClick={() => setShowPrintPreviewModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 border border-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
              title="Tampilkan lembar kertas A4 asli dengan skala zoom dan verifikasi penataan teks sebelum dicetak"
            >
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Pratinjau Cetak A4</span>
            </button>

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/50"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Langsung (A4)</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-3 sm:px-6 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 print:hidden">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari siswa / nomor / NISN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 w-48 sm:w-56"
              />
            </div>

            {/* Class Filter */}
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold outline-none cursor-pointer"
            >
              <option value="ALL">Semua Kelas ({localParticipants.length})</option>
              {classList.map((cls) => (
                <option key={cls} value={cls}>
                  Kelas {cls}
                </option>
              ))}
            </select>

            {/* Participant selector */}
            <select
              value={activeParticipantId}
              onChange={(e) => setActiveParticipantId(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold outline-none cursor-pointer max-w-xs"
            >
              <option value="ALL">Tampilkan Semua Kartu Siswa</option>
              {localParticipants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.exam_number})
                </option>
              ))}
            </select>
          </div>

          {/* Theme & Layout Selector */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Theme Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400 hidden sm:inline flex items-center gap-1">
                <Palette className="w-3 h-3 text-amber-400" />
                Tema:
              </span>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                {(['navy', 'emerald', 'maroon'] as CardTheme[]).map((thm) => (
                  <button
                    key={thm}
                    type="button"
                    onClick={() => setCardTheme(thm)}
                    className={`px-2 py-1 rounded text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      cardTheme === thm
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title={`Ubah gaya kartu ke tema ${CARD_THEMES[thm].name}`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        thm === 'navy'
                          ? 'bg-blue-500'
                          : thm === 'emerald'
                          ? 'bg-emerald-500'
                          : 'bg-rose-500'
                      }`}
                    />
                    <span>{thm === 'navy' ? 'Navy' : thm === 'emerald' ? 'Emerald' : 'Maroon'}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Background Watermark Selector & Edit Button */}
            <button
              type="button"
              onClick={() => setShowWatermarkModal(true)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 border ${
                watermarkMode !== 'off'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-xs'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
              title="Atur & Ganti Watermark Kartu (Lambang Garuda atau Foto/Logo Kustom)"
            >
              <Layers className="w-3 h-3 text-amber-400" />
              <span>Watermark:</span>
              <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-black ${watermarkMode !== 'off' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                {watermarkMode === 'custom' ? 'Foto Kustom' : watermarkMode === 'garuda' ? 'Garuda' : 'OFF'}
              </span>
            </button>

            {/* Layout Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Susunan di Lembar A4:
              </span>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setCardLayout('KTP_8')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer ${
                    cardLayout === 'KTP_8'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="8 kartu KTP per lembar A4 (2 kolom x 4 baris, paling rapi & pas)"
                >
                  8 KTP / A4 (Standar)
                </button>
                <button
                  type="button"
                  onClick={() => setCardLayout('KTP_10')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer ${
                    cardLayout === 'KTP_10'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="10 kartu KTP per lembar A4 (2 kolom x 5 baris, hemat kertas)"
                >
                  10 KTP / A4
                </button>
                <button
                  type="button"
                  onClick={() => setCardLayout('KTP_SINGLE')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer ${
                    cardLayout === 'KTP_SINGLE'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="1 kartu KTP per lembar"
                >
                  Fokus Tunggal
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARDS DISPLAY CONTAINER: STANDAR UKURAN KTP (85.6 mm x 54 mm)             */}
        {/* ========================================================================= */}
        <div
          id="printable-ktp-root"
          className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/70 print:bg-white print:p-0 print:overflow-visible"
        >
          {filteredParticipants.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400 space-y-2">
              <Info className="w-8 h-8 mx-auto text-slate-500" />
              <p className="font-semibold text-sm">Tidak ada peserta yang cocok dengan filter pencarian.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-8 print:block print:gap-0">
              {a4Pages.map((pageParticipants, pageIdx) => (
                <div
                  key={`page-${pageIdx}`}
                  className="a4-sheet-page relative bg-white text-slate-900 shadow-2xl rounded-sm print:rounded-none print:shadow-none print:border-none mx-auto print:mx-0 flex flex-col justify-between"
                  style={{
                    width: '210mm',
                    minHeight: '297mm',
                    maxHeight: '297mm',
                    padding: '12mm 12mm',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Screen Header Badge for A4 Page */}
                  <div className="mb-2 pb-1 border-b border-gray-300 flex items-center justify-end text-[10px] font-semibold text-gray-500 print:hidden">
                    <span className="hidden items-center gap-1 font-mono">
                      <Layers className="w-3.5 h-3.5 text-indigo-600" />
                      Lembar #{pageIdx + 1} dari {a4Pages.length} • Kertas A4 (21 cm × 29,7 cm)
                    </span>
                    <span className="font-bold text-indigo-700">
                      {pageParticipants.length} Kartu Siswa pada Lembar ini
                    </span>
                  </div>

                  {/* Grid of KTP Cards on this A4 Page */}
                  <div
                    className={`flex-1 ${
                      cardLayout === 'KTP_8'
                        ? 'grid grid-cols-2 grid-rows-4 gap-x-[14.8mm] gap-y-[17.5mm] justify-center items-center'
                        : cardLayout === 'KTP_10'
                        ? 'grid grid-cols-2 grid-rows-5 gap-x-[14.8mm] gap-y-[3.5mm] justify-center items-center'
                        : 'flex items-center justify-center'
                    }`}
                  >
                    {pageParticipants.map((p, cardIdx) => {
                      const overallIdx = pageIdx * itemsPerPage + cardIdx + 1;
                      return (
                        <div
                          key={p.id}
                          className="ktp-card-print relative"
                          style={{
                            width: '85.6mm',
                            height: '54mm',
                            boxSizing: 'border-box',
                          }}
                        >
                          {/* Garis Potong KTP (Cutting Guide) */}
                          <div className="absolute -top-3.5 left-0 right-0 flex items-center justify-between text-[7.5px] font-mono text-gray-500 font-bold print:text-gray-400">
                            <span className="flex items-center gap-0.5">
                              <Scissors className="w-2.5 h-2.5" /> Garis Potong Kartu Fisik
                            </span>
                            <span>#{overallIdx}</span>
                          </div>

                          {/* KARTU FISIK ASLI UKURAN KTP (85.6 mm x 54 mm) - DESAIN ELEGAN */}
                          <div
                            className="w-full h-full bg-white text-slate-900 rounded-[3.2mm] border-[1px] border-slate-900 shadow-md flex flex-col justify-between overflow-hidden relative"
                            style={{
                              width: '85.6mm',
                              height: '54mm',
                              boxSizing: 'border-box',
                            }}
                          >
                            {/* Security Guilloche Pattern Background */}
                            <svg
                              className="absolute inset-0 w-full h-full pointer-events-none opacity-85 z-0"
                              viewBox="0 0 320 200"
                              preserveAspectRatio="none"
                            >
                              <defs>
                                <radialGradient id={`react_secRadial_${overallIdx}`} cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.06" />
                                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.01" />
                                </radialGradient>
                              </defs>
                              <rect width="320" height="200" fill={`url(#react_secRadial_${overallIdx})`} />
                              <circle cx="160" cy="100" r="76" fill="none" stroke="#2563eb" strokeOpacity="0.05" strokeWidth="0.8" />
                              <circle cx="160" cy="100" r="56" fill="none" stroke="#4f46e5" strokeOpacity="0.04" strokeWidth="0.6" strokeDasharray="3 3" />
                              <circle cx="160" cy="100" r="36" fill="none" stroke="#3b82f6" strokeOpacity="0.03" strokeWidth="0.5" />
                              <path d="M 0,32 Q 80,105 160,32 T 320,32" fill="none" stroke="#2563eb" strokeOpacity="0.03" strokeWidth="0.7" />
                              <path d="M 0,168 Q 80,95 160,168 T 320,168" fill="none" stroke="#2563eb" strokeOpacity="0.03" strokeWidth="0.7" />
                            </svg>

                            {/* Watermark Background: Lambang Garuda Resmi atau Foto Kustom */}
                            {watermarkMode === 'custom' && customWatermarkUrl ? (
                              <div
                                className="absolute top-[51%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[44mm] h-[44mm] pointer-events-none z-0 flex items-center justify-center mix-blend-multiply transition-opacity overflow-hidden"
                                style={{ opacity: watermarkOpacity / 100 }}
                              >
                                <img
                                  src={customWatermarkUrl}
                                  alt="Watermark Kustom"
                                  className="w-full h-full object-contain filter grayscale"
                                />
                              </div>
                            ) : watermarkMode === 'garuda' && showGarudaWatermark ? (
                              <div
                                className="absolute top-[51%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[46mm] h-[46mm] pointer-events-none z-0 flex items-center justify-center mix-blend-multiply transition-opacity"
                                style={{
                                  opacity: watermarkOpacity / 100,
                                  color: cardTheme === 'emerald' ? '#065f46' : cardTheme === 'maroon' ? '#991b1b' : '#1e3a8a',
                                }}
                              >
                                <GarudaPancasilaSvg className="w-full h-full" />
                              </div>
                            ) : null}

                            {/* Kop Kartu KTP: Terintegrasi dari Profil Sekolah (Logo, Nama Sekolah, NPSN, Kota Pasuruan, Tahun Ajaran) */}
                            <div className={`relative z-1 bg-gradient-to-r ${CARD_THEMES[cardTheme].headerGradient} text-white px-2 py-1 flex items-center justify-center gap-1.5 text-center border-b-[1.3px] ${CARD_THEMES[cardTheme].headerBorder} shrink-0 shadow-xs`}>
                              {localSettings.logo_url && (
                                <img
                                  src={localSettings.logo_url}
                                  alt="Logo Sekolah"
                                  className="w-[6.5mm] h-[6.5mm] object-contain rounded-xs bg-white/10 p-[0.3mm] border border-white/25 shrink-0"
                                />
                              )}
                              <div className="flex flex-col items-center justify-center min-w-0">
                                <div className="text-[5.5px] font-black uppercase tracking-[0.1em] text-amber-300 flex items-center justify-center gap-1 leading-none">
                                  <GraduationCap className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                                  <span>{examTitle} • NPSN {localSettings.school_npsn || '20519101'}</span>
                                </div>
                                <div className="text-[7.4px] font-black uppercase text-white tracking-wide truncate max-w-[68mm] leading-tight drop-shadow-xs text-center mt-0.5">
                                  {localSettings.school_name}
                                </div>
                                <div className="text-[4.8px] font-extrabold text-slate-200 tracking-wider flex items-center justify-center gap-1 leading-none mt-0.5">
                                  <span>{(localSettings.school_city || 'Pasuruan').toUpperCase()} • TP {localSettings.academic_year}</span>
                                  <span className="text-amber-400">•</span>
                                  <span className={`text-[4.6px] font-black uppercase px-1 py-[0.5px] rounded-full ${CARD_THEMES[cardTheme].badgeBg} ${CARD_THEMES[cardTheme].badgeText} border ${CARD_THEMES[cardTheme].badgeBorder}`}>
                                    KARTU LOGIN CBT
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Badan Kartu KTP */}
                            <div className="relative z-1 p-1.5 grid grid-cols-[15mm_1fr_22.5mm] items-center gap-1.5 flex-1 min-h-0 bg-transparent overflow-hidden">
                              {/* Pasfoto Siswa KTP */}
                              <div className="w-[15mm] h-[20mm] shrink-0 grid place-items-center overflow-hidden">
                                <div
                                  onClick={() => handleOpenStudentPhotoModal(p.id)}
                                  className="w-[15mm] h-[20mm] max-w-[15mm] max-h-[20mm] rounded-sm border border-slate-500 bg-gradient-to-b from-sky-50 via-slate-100 to-slate-200 grid place-items-center relative overflow-hidden shadow-xs ring-1 ring-slate-200 cursor-pointer group"
                                  title={`Klik untuk ganti / unggah pasfoto ${p.full_name}`}
                                >
                                  {p.photo_url ? (
                                    <img
                                      src={p.photo_url}
                                      alt={p.full_name}
                                      className="w-full h-full object-contain rounded-xs"
                                      style={{ objectFit: 'contain', imageRendering: 'high-quality' as any }}
                                    />
                                  ) : (
                                    <>
                                      <User className="w-4 h-4 text-slate-700 group-hover:scale-110 transition-transform" />
                                      <span className="text-[4.5px] font-extrabold text-slate-500 mt-0.5 uppercase tracking-wider">
                                        PASFOTO 2×3
                                      </span>
                                      <div className={`absolute bottom-0 inset-x-0 ${CARD_THEMES[cardTheme].subRibbonBg} text-[4.2px] font-black py-0.3 text-center uppercase tracking-wider border-t`}>
                                        PESERTA CBT
                                      </div>
                                    </>
                                  )}
                                  {/* Hover overlay */}
                                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white print:hidden">
                                    <Camera className="w-3.5 h-3.5" />
                                    <span className="text-[4.5px] font-bold mt-0.5">Upload</span>
                                  </div>
                                </div>
                              </div>

                              {/* Informasi Siswa DISEBELAH FOTO (Tabel Presisi & Rapi Tanpa Pemisah Berlebihan) */}
                              <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <table className="w-full border-collapse table-fixed">
                                  <tbody>
                                    {/* Baris 1: Nomor Peserta */}
                                    <tr className="leading-tight">
                                      <td className="w-[10.5mm] py-[0.8px] text-[5.5px] font-extrabold text-slate-500 uppercase tracking-wide whitespace-nowrap align-middle">
                                        NO. PESERTA
                                      </td>
                                      <td className="w-[1.4mm] py-[0.8px] text-[5.5px] font-bold text-slate-400 text-center whitespace-nowrap align-middle">
                                        :
                                      </td>
                                      <td colSpan={3} className="py-[0.8px] pl-1 whitespace-nowrap align-middle">
                                        <span className={`font-mono font-black text-[6.8px] ${CARD_THEMES[cardTheme].numBadgeText} ${CARD_THEMES[cardTheme].numBadgeBg} px-1.2 py-[0.5px] rounded-xs shadow-2xs border ${CARD_THEMES[cardTheme].numBadgeBorder} tracking-wider inline-flex items-center gap-0.8`}>
                                          <KeyRound className="w-2 h-2 text-amber-300 shrink-0" />
                                          {p.exam_number}
                                        </span>
                                      </td>
                                    </tr>

                                    {/* Baris 2: Nama Siswa */}
                                    <tr className="leading-tight">
                                      <td className="w-[10.5mm] py-[0.8px] text-[5.5px] font-extrabold text-slate-500 uppercase tracking-wide whitespace-nowrap align-middle">
                                        NAMA
                                      </td>
                                      <td className="w-[1.4mm] py-[0.8px] text-[5.5px] font-bold text-slate-400 text-center whitespace-nowrap align-middle">
                                        :
                                      </td>
                                      <td colSpan={3} className="py-[0.8px] pl-1 whitespace-nowrap align-middle">
                                        <span className="font-black text-[6.8px] text-slate-950 uppercase truncate max-w-[28mm] tracking-tight block">
                                          {p.full_name}
                                        </span>
                                      </td>
                                    </tr>

                                    {/* Baris 3: Kelas & Ruang */}
                                    <tr className="leading-tight">
                                      <td className="w-[10.5mm] py-[0.8px] text-[5.2px] font-bold text-slate-500 uppercase whitespace-nowrap align-middle">
                                        Kelas
                                      </td>
                                      <td className="w-[1.4mm] py-[0.8px] text-[5.2px] font-bold text-slate-400 text-center whitespace-nowrap align-middle">
                                        :
                                      </td>
                                      <td className="w-[13.5mm] py-[0.8px] pl-1 text-[5.8px] font-extrabold text-slate-900 whitespace-nowrap align-middle">
                                        <span className="truncate block max-w-[13.5mm]" title={p.class_name}>
                                          {p.class_name}
                                        </span>
                                      </td>
                                      <td className="w-[6.5mm] py-[0.8px] pl-0.5 text-[5.2px] font-bold text-slate-500 uppercase whitespace-nowrap align-middle">
                                        Ruang
                                      </td>
                                      <td className="py-[0.8px] text-[5.8px] font-extrabold text-slate-900 whitespace-nowrap align-middle">
                                        <span className="text-slate-400 font-bold mr-0.5">:</span>Ruang 01
                                      </td>
                                    </tr>

                                    {/* Baris 4: Ruang (Lab) & Sesi */}
                                    <tr className="leading-tight">
                                      <td className="w-[10.5mm] py-[0.8px] text-[5.2px] font-bold text-slate-500 uppercase whitespace-nowrap align-middle">
                                        Lab
                                      </td>
                                      <td className="w-[1.4mm] py-[0.8px] text-[5.2px] font-bold text-slate-400 text-center whitespace-nowrap align-middle">
                                        :
                                      </td>
                                      <td className="w-[13.5mm] py-[0.8px] pl-1 text-[5.8px] font-extrabold text-slate-900 whitespace-nowrap align-middle">
                                        Lab 01
                                      </td>
                                      <td className="w-[6.5mm] py-[0.8px] pl-0.5 text-[5.2px] font-bold text-slate-500 uppercase whitespace-nowrap align-middle">
                                        Sesi
                                      </td>
                                      <td className="py-[0.8px] text-[5.5px] whitespace-nowrap align-middle">
                                        <span className="text-slate-400 font-bold mr-0.5">:</span>
                                        <span className="font-extrabold text-indigo-950 bg-indigo-50 border border-indigo-200/80 px-1 py-[0.5px] rounded-xs">
                                          Sesi 1
                                        </span>
                                      </td>
                                    </tr>

                                    {/* Baris 5: NISN */}
                                    <tr className="leading-tight">
                                      <td className="w-[10.5mm] py-[0.8px] text-[5.2px] font-bold text-slate-500 uppercase whitespace-nowrap align-middle">
                                        NISN
                                      </td>
                                      <td className="w-[1.4mm] py-[0.8px] text-[5.2px] font-bold text-slate-400 text-center whitespace-nowrap align-middle">
                                        :
                                      </td>
                                      <td colSpan={3} className="py-[0.8px] pl-1 text-[6.2px] font-mono font-extrabold text-slate-900 whitespace-nowrap align-middle">
                                        {p.nisn}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>

                              {/* Kolom Pengesahan: Terintegrasi dari Profil Kepala Sekolah (Ditetapkan di Pasuruan) */}
                              <div className="w-[22.5mm] shrink-0 flex flex-col items-center justify-between text-center border-l border-dashed border-slate-300 pl-1">
                                <div className="text-[4.3px] font-semibold text-slate-600 italic truncate max-w-[22mm]" title={`Ditetapkan di ${localSettings.headmaster_city_date || 'Pasuruan, Mei 2026'}`}>
                                  Ditetapkan di {localSettings.headmaster_city_date || 'Pasuruan, Mei 2026'}
                                </div>
                                <div className="text-[5px] font-bold text-slate-900 leading-none">
                                  Kepala Sekolah,
                                </div>
                                <div className="w-[22mm] h-[11.5mm] relative flex items-center justify-center my-0.2">
                                  {localSettings.stamp_url && (
                                    <img
                                      src={localSettings.stamp_url}
                                      alt="Stempel"
                                      className="absolute left-1/2 -translate-x-[78%] -rotate-6 z-20 w-[11.5mm] h-[11.5mm] opacity-90 mix-blend-multiply object-contain pointer-events-none"
                                    />
                                  )}
                                  {localSettings.signature_url && (
                                    <img
                                      src={localSettings.signature_url}
                                      alt="TTD"
                                      className="relative z-10 w-[18mm] h-[11.5mm] object-contain"
                                    />
                                  )}
                                </div>
                                <div className="text-[5.2px] font-black text-slate-950 underline underline-offset-1 truncate max-w-[22mm] leading-none">
                                  {localSettings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}
                                </div>
                                <div className="text-[4.2px] font-semibold text-slate-500 font-mono leading-none mt-0.5">
                                  NIP. {localSettings.headmaster_nip || '19710514 199702 1 003'}
                                </div>
                              </div>
                            </div>

                            {/* Footer KTP: Teks "Gunakan Nomor Peserta untuk login" (menggantikan "Standart KTP (85,6 x 54 mm)") */}
                            <div className="relative z-1 bg-slate-100/90 border-t border-slate-300 px-2 py-0.5 flex items-center justify-between text-[5.8px] text-slate-600 font-semibold shrink-0">
                              <span className="font-extrabold text-indigo-950 tracking-tight flex items-center gap-1">
                                <KeyRound className="w-2.5 h-2.5 text-indigo-700" />
                                Gunakan Nomor Peserta untuk login
                              </span>
                              <span className="text-[4.8px] font-black text-slate-500 uppercase tracking-wider bg-white border border-slate-300 px-1 py-0.2 rounded-xs shadow-2xs">
                                PANITIA ASESMEN CBT
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* MODAL FOOTER BAR                                                          */}
        {/* ========================================================================= */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-end gap-3 text-xs shrink-0 print:hidden">
          <div className="hidden text-slate-400 items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="hidden">
              Format kartu peserta ukuran KTP (85,6 × 54 mm) di lembar A4 (21 cm × 29,7 cm). Token disembunyikan. Siap cetak tanpa terpotong.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSignStampModal(true)}
              className="py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-slate-700 font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              <PenTool className="w-3.5 h-3.5" />
              Upload Stempel & TTD
            </button>
            <button
              type="button"
              onClick={handleDownloadKtpA4Html}
              className="py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 border border-slate-700 font-semibold transition cursor-pointer flex items-center gap-1.5"
              title="Unduh berkas HTML KTP A4 siap cetak & simpan PDF kapan saja"
            >
              <FileCode className="w-3.5 h-3.5" />
              Unduh Berkas A4 (.html)
            </button>
            <button
              type="button"
              onClick={handleExportExcelCredentials}
              className="py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Unduh Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition cursor-pointer flex items-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Kartu (A4)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: UPLOAD STEMPEL & TTD KEPALA SEKOLAH                                */}
      {/* ========================================================================= */}
      {showSignStampModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center">
                  <PenTool className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    Upload Stempel & TTD Kepala Sekolah
                  </h3>
                  <p className="text-xs text-slate-400">
                    Otomatis tercantum pada setiap kartu fisik login peserta CBT
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSignStampModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inputs: Identitas Kepala Sekolah */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Nama Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={tempHeadmasterName}
                  onChange={(e) => setTempHeadmasterName(e.target.value)}
                  placeholder="Contoh: Drs. H. Bambang Sudiro, M.Pd."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  NIP Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={tempHeadmasterNip}
                  onChange={(e) => setTempHeadmasterNip(e.target.value)}
                  placeholder="Contoh: 19710514 199702 1 003"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">
                  Kota & Tanggal Pengesahan
                </label>
                <input
                  type="text"
                  value={tempCityDate}
                  onChange={(e) => setTempCityDate(e.target.value)}
                  placeholder="Contoh: Jakarta, Mei 2026"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Upload Stempel & TTD Containers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Box Stempel */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    Stempel Sekolah
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setTempStampUrl(DEFAULT_STAMP_DATA_URL)}
                      className="text-[10px] text-slate-400 hover:text-indigo-400 flex items-center gap-0.5"
                      title="Gunakan contoh stempel bawaan"
                    >
                      <RotateCcw className="w-2.5 h-2.5" /> Bawaan
                    </button>
                    {tempStampUrl && (
                      <button
                        type="button"
                        onClick={() => setTempStampUrl('')}
                        className="text-[10px] text-rose-400 hover:text-rose-300 ml-1.5"
                        title="Hapus stempel"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-24 bg-white/5 rounded-lg border border-dashed border-slate-700 flex items-center justify-center p-2 relative overflow-hidden">
                  {tempStampUrl ? (
                    <img
                      src={tempStampUrl}
                      alt="Preview Stempel"
                      className="max-h-20 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-[11px] text-slate-500">Belum ada stempel</span>
                  )}
                </div>

                <input
                  type="file"
                  ref={stampFileInputRef}
                  onChange={handleStampUpload}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => stampFileInputRef.current?.click()}
                  className="w-full py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  Unggah Gambar Stempel (PNG/JPG)
                </button>
              </div>

              {/* Box TTD */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-amber-400" />
                    Tanda Tangan Kepala Sekolah
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setTempSignatureUrl(DEFAULT_SIGNATURE_DATA_URL)}
                      className="text-[10px] text-slate-400 hover:text-indigo-400 flex items-center gap-0.5"
                      title="Gunakan contoh TTD bawaan"
                    >
                      <RotateCcw className="w-2.5 h-2.5" /> Bawaan
                    </button>
                    {tempSignatureUrl && (
                      <button
                        type="button"
                        onClick={() => setTempSignatureUrl('')}
                        className="text-[10px] text-rose-400 hover:text-rose-300 ml-1.5"
                        title="Hapus TTD"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-24 bg-white/5 rounded-lg border border-dashed border-slate-700 flex items-center justify-center p-2 relative overflow-hidden">
                  {tempSignatureUrl ? (
                    <img
                      src={tempSignatureUrl}
                      alt="Preview TTD"
                      className="max-h-20 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-[11px] text-slate-500">Belum ada tanda tangan</span>
                  )}
                </div>

                <input
                  type="file"
                  ref={signatureFileInputRef}
                  onChange={handleSignatureUpload}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => signatureFileInputRef.current?.click()}
                  className="w-full py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  Unggah Gambar TTD (PNG/JPG)
                </button>
              </div>
            </div>

            {/* Live Overlay Preview */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-300 block">
                  Simulasi Pengesahan Kartu
                </span>
                <span className="text-[11px] text-slate-500">
                  {tempCityDate} • {tempHeadmasterName}
                </span>
              </div>
              <div className="w-28 h-12 bg-white rounded border border-slate-300 relative flex items-center justify-center overflow-hidden p-1">
                {tempStampUrl && (
                  <img
                    src={tempStampUrl}
                    alt="Preview Stempel"
                    className="absolute left-1/2 -translate-x-[78%] -rotate-6 z-20 w-9 h-9 opacity-90 mix-blend-multiply object-contain pointer-events-none"
                  />
                )}
                {tempSignatureUrl && (
                  <img
                    src={tempSignatureUrl}
                    alt="Preview TTD"
                    className="relative z-10 w-16 h-9 object-contain"
                  />
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowSignStampModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveSignStamp}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-950/50"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan & Terapkan ke Semua Kartu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: UPLOAD & KELOLA PASFOTO SISWA                                      */}
      {/* ========================================================================= */}
      {showStudentPhotoModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 text-slate-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/40 flex items-center justify-center shadow-xs">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Unggah Pasfoto Siswa</h3>
                  <p className="text-xs text-slate-400">
                    Pasfoto 2×3 otomatis disesuaikan secara presisi pada kartu login fisik
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentPhotoModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Student Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                Pilih Siswa yang Ingin Diatur Fotonya:
              </label>
              <select
                value={selectedStudentForPhotoId}
                onChange={(e) => {
                  const sId = e.target.value;
                  setSelectedStudentForPhotoId(sId);
                  const s = localParticipants.find((p) => p.id === sId);
                  setTempStudentPhotoUrl(s?.photo_url || '');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-medium outline-none cursor-pointer focus:border-sky-500"
              >
                {localParticipants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.exam_number} • {p.full_name} ({p.class_name}) {p.photo_url ? '✓ [Ada Foto]' : '— [Belum Ada Foto]'}
                  </option>
                ))}
              </select>
            </div>

            {/* Photo Preview & Upload Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
              {/* Preview 2x3 Frame */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-[11px] font-bold text-slate-400 mb-2">Pratinjau Pasfoto (2×3)</span>
                <div className="w-[30mm] h-[40mm] rounded-md border-2 border-slate-600 bg-gradient-to-b from-sky-50 via-slate-100 to-slate-200 flex flex-col items-center justify-center relative overflow-hidden shadow-lg ring-2 ring-slate-700/50">
                  {tempStudentPhotoUrl ? (
                    <img
                      src={tempStudentPhotoUrl}
                      alt="Pratinjau Siswa"
                      className="w-full h-full object-contain"
                      style={{ objectFit: 'contain', imageRendering: 'high-quality' as any }}
                    />
                  ) : (
                    <>
                      <User className="w-10 h-10 text-slate-500 mb-1" />
                      <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                        PASFOTO 2×3
                      </span>
                      <div className="absolute bottom-0 inset-x-0 bg-blue-900 text-white text-[8px] font-black py-0.5 text-center uppercase tracking-wider">
                        BELUM ADA FOTO
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Upload actions */}
              <div className="space-y-2.5">
                <input
                  type="file"
                  ref={studentPhotoFileInputRef}
                  onChange={handleStudentPhotoUpload}
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => studentPhotoFileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-sky-950/50 transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>Pilih Berkas Foto (JPG / PNG)</span>
                </button>

                {tempStudentPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => setTempStudentPhotoUrl('')}
                    className="w-full py-2 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Foto Siswa Ini</span>
                  </button>
                )}

                {/* Quick Sample Photos */}
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                    Pilihan Contoh Pasfoto Cepat:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {SAMPLE_STUDENT_PHOTOS.map((url, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => setTempStudentPhotoUrl(url)}
                        className="w-8 h-10 rounded border border-slate-700 hover:border-sky-400 overflow-hidden relative cursor-pointer group transition"
                        title={`Gunakan contoh foto #${sIdx + 1}`}
                      >
                        <img src={url} alt={`Contoh ${sIdx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Batch actions */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between gap-3">
              <div className="text-xs text-amber-200">
                <span className="font-bold block">Terapkan Contoh ke Semua Siswa?</span>
                <span className="text-[11px] text-amber-300/80">
                  Otomatis isi pasfoto simulasi resmi untuk semua {localParticipants.length} siswa sekaligus
                </span>
              </div>
              <button
                type="button"
                onClick={handleBatchApplySamplePhotos}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold shrink-0 cursor-pointer transition shadow"
              >
                Isi Semua
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowStudentPhotoModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveStudentPhoto}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-sky-950/50"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan & Terapkan Foto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ATUR & UPLOAD WATERMARK KARTU                                      */}
      {/* ========================================================================= */}
      {showWatermarkModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 text-slate-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/40 flex items-center justify-center shadow-xs">
                  <ImageIcon className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Atur & Unggah Watermark Kartu</h3>
                  <p className="text-xs text-slate-400">
                    Pilih lambang resmi Garuda Pancasila atau unggah gambar/logo kustom
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWatermarkModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode selection */}
            <div className="grid grid-cols-3 gap-2.5">
              {/* Option: Garuda Pancasila */}
              <button
                type="button"
                onClick={() => {
                  setWatermarkMode('garuda');
                  setShowGarudaWatermark(true);
                }}
                className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                  watermarkMode === 'garuda'
                    ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-950/40'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <span className="text-xl">🦅</span>
                <span className="text-xs font-bold leading-tight">Lambang Garuda Resmi</span>
                <span className="text-[10px] text-amber-300 font-semibold">(Standar Negara)</span>
              </button>

              {/* Option: Foto / Logo Kustom */}
              <button
                type="button"
                onClick={() => setWatermarkMode('custom')}
                className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                  watermarkMode === 'custom'
                    ? 'bg-violet-500/20 border-violet-500 text-white shadow-lg shadow-violet-950/40'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <ImageIcon className="w-5 h-5 text-violet-400" />
                <span className="text-xs font-bold leading-tight">Foto / Logo Kustom</span>
                <span className="text-[10px] text-violet-300 font-semibold">
                  {customWatermarkUrl ? '✓ Terunggah' : 'Pilih Berkas'}
                </span>
              </button>

              {/* Option: Nonaktif */}
              <button
                type="button"
                onClick={() => {
                  setWatermarkMode('off');
                  setShowGarudaWatermark(false);
                }}
                className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                  watermarkMode === 'off'
                    ? 'bg-slate-800 border-slate-600 text-white shadow-lg'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <span className="text-lg text-slate-400">⊘</span>
                <span className="text-xs font-bold leading-tight">Tanpa Watermark</span>
                <span className="text-[10px] text-slate-500">(Latar Polos)</span>
              </button>
            </div>

            {/* Upload Area for Custom Watermark */}
            {watermarkMode === 'custom' && (
              <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-300 block">
                  Unggah Berkas Foto / Logo untuk Watermark:
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 rounded-xl border border-slate-700 bg-white flex items-center justify-center p-2 relative overflow-hidden shrink-0">
                    {customWatermarkUrl ? (
                      <img
                        src={customWatermarkUrl}
                        alt="Preview Watermark"
                        className="w-full h-full object-contain filter grayscale"
                      />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      ref={watermarkFileInputRef}
                      onChange={handleWatermarkUpload}
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => watermarkFileInputRef.current?.click()}
                      className="w-full py-2 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition shadow"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{customWatermarkUrl ? 'Ganti Foto Watermark' : 'Pilih Berkas Watermark'}</span>
                    </button>
                    {customWatermarkUrl && (
                      <button
                        type="button"
                        onClick={handleResetGarudaWatermark}
                        className="w-full py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Kembalikan ke Lambang Garuda</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Opacity slider */}
            {watermarkMode !== 'off' && (
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                <div className="text-xs text-slate-300">
                  <span className="font-bold block">Kepekatan Watermark (Opacity)</span>
                  <span className="text-[11px] text-slate-400">Nilai saat ini: {watermarkOpacity}% (disarankan 8% - 15%)</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                  className="w-32 accent-amber-500 cursor-pointer"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowWatermarkModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveWatermark}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-violet-950/50"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan & Terapkan Watermark
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Print Preview Modal */}
      {showPrintPreviewModal && (
        <PrintPreviewModal
          isOpen={showPrintPreviewModal}
          onClose={() => setShowPrintPreviewModal(false)}
          title="Pratinjau Cetak Kartu Login Siswa (A4)"
          subtitle={`${localSettings.school_name} • ${filteredParticipants.length} Kartu Siswa Siap Cetak`}
          htmlContent={generateA4Html()}
          onPrint={() => {
            setShowPrintPreviewModal(false);
            handlePrint();
          }}
          totalCards={filteredParticipants.length}
          layoutName={cardLayout === 'KTP_8' ? 'Standar KTP (8 Kartu / Lembar)' : cardLayout === 'KTP_10' ? 'Hemat Kertas (10 Kartu / Lembar)' : '1 Kartu per Lembar'}
        />
      )}
    </div>
  );
};

