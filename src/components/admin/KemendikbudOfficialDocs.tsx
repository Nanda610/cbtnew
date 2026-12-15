import React, { useState } from 'react';
import { Participant, RoomProctor, ExamReportMetadata, InstitutionSettings } from '@/src/types/cbt.ts';
import { saveInstitutionSettings } from '@/src/lib/storage.ts';
import { Printer, X, FileText, CheckCircle2, Upload, Trash2, Image as ImageIcon } from 'lucide-react';

const DEFAULT_KEMENDIKBUD_LOGO =
  'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg';

interface KemendikbudOfficialDocsProps {
  documentType: 'STUDENT_ATTENDANCE' | 'PROCTOR_ATTENDANCE' | 'EXAM_REPORT';
  selectedSessionNumber: number;
  schedule?: { session_name?: string; start_time?: string; end_time?: string; room_name?: string; active_subject_name?: string; session_code?: string } | null;
  participants: Participant[];
  proctors: RoomProctor[];
  reportMeta: ExamReportMetadata;
  settings: InstitutionSettings;
  onUpdateSettings?: (updated: InstitutionSettings) => void;
  onClose: () => void;
}

export const KemendikbudOfficialDocs: React.FC<KemendikbudOfficialDocsProps> = ({
  documentType,
  selectedSessionNumber,
  schedule,
  participants,
  proctors,
  reportMeta,
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState<InstitutionSettings>(settings);
  const [activeSessionFilter, setActiveSessionFilter] = useState<number>(selectedSessionNumber || 0);
  const [showKopUploader, setShowKopUploader] = useState<boolean>(false);
  const [kopSavedToast, setKopSavedToast] = useState<string>('');

  React.useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  React.useEffect(() => {
    setActiveSessionFilter(selectedSessionNumber ?? 0);
  }, [selectedSessionNumber]);

  const handleUpdateKopField = (patch: Partial<InstitutionSettings>) => {
    const updated: InstitutionSettings = {
      ...localSettings,
      ...patch,
    };
    setLocalSettings(updated);
    saveInstitutionSettings(updated);
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    }
    setKopSavedToast('KOP Sekolah untuk Dokumen Resmi Kemendikbudristek berhasil disimpan!');
    setTimeout(() => setKopSavedToast(''), 3000);
  };

  // Filter participants for selected session (0 = Semua Sesi / Seluruh Siswa)
  const sessionParticipants = participants.filter((p) => {
    if (activeSessionFilter === 0) return true;
    if (!p.session_id) return activeSessionFilter === 1; // default to session 1 if unassigned
    return p.session_id === `sesi-${activeSessionFilter}`;
  });

  // Filter proctors for selected session
  const sessionProctors =
    activeSessionFilter === 0
      ? proctors
      : proctors.filter((pr) => pr.assignedSession === activeSessionFilter);

  const handlePrint = () => {
    window.print();
  };

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const examDateObj = new Date(reportMeta.examDate || Date.now());
  const formattedDayName = dayNames[examDateObj.getDay()] || 'Senin';
  const formattedDateString = `${examDateObj.getDate()} ${monthNames[examDateObj.getMonth()]} ${examDateObj.getFullYear()}`;

  const sessionLabelText =
    activeSessionFilter === 0
      ? 'Semua Sesi (Seluruh Peserta)'
      : schedule?.session_name || `Sesi ${activeSessionFilter}`;

  const schoolName = localSettings.school_name || reportMeta.schoolName || 'Satuan Pendidikan';
  const eventName = localSettings.exam_event_name || reportMeta.examEventName || 'Ujian Berbasis Komputer';
  const academicYear = localSettings.academic_year || reportMeta.academicYear || '';
  const cityName = localSettings.school_city || reportMeta.locationCity || 'Pasuruan';
  const headName = localSettings.headmaster_name || 'Kepala Sekolah';
  const headNip = localSettings.headmaster_nip || '';
  const proctorName =
    localSettings.proctor_name || sessionProctors[0]?.fullName || reportMeta.chiefProctorName || 'Proktor Ujian';
  const proctorNip =
    localSettings.proctor_nip || sessionProctors[0]?.nip || reportMeta.chiefProctorNip || '';
  const supervisorName =
    localSettings.supervisor_name || sessionProctors[1]?.fullName || sessionProctors[0]?.fullName || 'Pengawas Ruang';
  const supervisorNip =
    localSettings.supervisor_nip || sessionProctors[1]?.nip || sessionProctors[0]?.nip || '';
  const uploadSignature = (field: 'signature_url' | 'proctor_signature_url' | 'supervisor_signature_url', file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => handleUpdateKopField({ [field]: String(reader.result || '') });
    reader.readAsDataURL(file);
  };
  const signatureBlock = (
    title: string,
    name: string,
    nip: string,
    signatureUrl?: string,
    showStamp = false
  ) => (
    <div className="text-center text-xs min-w-[180px]">
      <p className="font-bold">{title}</p>
      <div className="relative mx-auto mt-2 flex h-20 w-36 items-center justify-center">
        {showStamp && localSettings.stamp_url && <img src={localSettings.stamp_url} alt="Stempel" className="absolute h-16 opacity-80" />}
        {signatureUrl && <img src={signatureUrl} alt={`TTD ${title}`} className="relative z-10 max-h-16 object-contain" />}
      </div>
      <p className="font-bold uppercase underline">{name}</p>
      <p className="font-mono text-[11px]">NIP. {nip || '............................'}</p>
    </div>
  );

  const sessionTimeLabel =
    schedule?.start_time && schedule?.end_time
      ? `${schedule.start_time} - ${schedule.end_time} WIB`
      : activeSessionFilter === 0 ? '07:30 - 15:00 WIB (Semua Shift)' :
    activeSessionFilter === 1 ? '07:30 - 09:30 WIB' :
    activeSessionFilter === 2 ? '10:00 - 12:00 WIB' :
    activeSessionFilter === 3 ? '13:00 - 15:00 WIB' :
    activeSessionFilter === 4 ? '15:30 - 17:30 WIB' :
    activeSessionFilter === 5 ? '18:30 - 20:30 WIB' : '21:00 - 23:00 WIB';

  return (
    <div id="printable-official-doc" className="print-visible fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto">
      {/* Action Header Bar (Hidden during window.print()) */}
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-t-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-white print:hidden shrink-0 shadow-2xl">
        <div className="flex items-center gap-2 flex-wrap">
          <FileText className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-sm sm:text-base">
            Pratinjau Dokumen Resmi Kemendikbudristek - {
              documentType === 'STUDENT_ATTENDANCE'
                ? `Daftar Hadir Siswa (${sessionLabelText})`
                : documentType === 'PROCTOR_ATTENDANCE'
                ? `Daftar Hadir Pengawas Ruang (${sessionLabelText})`
                : `Berita Acara Pelaksanaan Ujian (${sessionLabelText})`
            }
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={activeSessionFilter}
            onChange={(e) => setActiveSessionFilter(Number(e.target.value))}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-cyan-300 outline-none focus:border-cyan-500 cursor-pointer"
            title="Pilih Filter Sesi Peserta"
          >
            <option value={0}>Semua Sesi ({participants.length} Siswa)</option>
            {[1, 2, 3, 4, 5, 6].map((num) => {
              const cnt = participants.filter((p) =>
                !p.session_id ? num === 1 : p.session_id === `sesi-${num}`
              ).length;
              return (
                <option key={num} value={num}>
                  Sesi {num} ({cnt} Siswa)
                </option>
              );
            })}
          </select>
          <button
            type="button"
            onClick={() => setShowKopUploader(!showKopUploader)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-950/40"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{showKopUploader ? 'Tutup Pengaturan KOP' : 'Upload / Atur KOP Sekolah'}</span>
          </button>
          <label className="cursor-pointer rounded-xl bg-slate-800 px-3 py-2 text-[11px] font-bold text-slate-200">
            TTD Kepala
            <input type="file" accept="image/*" className="hidden" onChange={(event) => uploadSignature('signature_url', event.target.files?.[0])} />
          </label>
          <label className="cursor-pointer rounded-xl bg-slate-800 px-3 py-2 text-[11px] font-bold text-slate-200">
            TTD Pengawas
            <input type="file" accept="image/*" className="hidden" onChange={(event) => uploadSignature('supervisor_signature_url', event.target.files?.[0])} />
          </label>
          <label className="cursor-pointer rounded-xl bg-slate-800 px-3 py-2 text-[11px] font-bold text-slate-200">
            TTD Proktor
            <input type="file" accept="image/*" className="hidden" onChange={(event) => uploadSignature('proctor_signature_url', event.target.files?.[0])} />
          </label>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/40"
          >
            <Printer className="w-4 h-4" />
            Cetak Dokumen / Simpan PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Collapsible KOP Sekolah Uploader Bar inside Preview Modal */}
      {showKopUploader && (
        <div className="w-full max-w-4xl bg-slate-900/95 border-x border-b border-slate-800 p-4 text-xs text-slate-200 space-y-3 print:hidden">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="font-bold text-indigo-300 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-indigo-400" />
              <span>Upload KOP Sekolah untuk Dokumen Resmi Kemendikbudristek</span>
            </div>
            {kopSavedToast && (
              <span className="text-[11px] text-emerald-300 bg-emerald-950/60 border border-emerald-700 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {kopSavedToast}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Option A: Upload Banner KOP Surat Utuh */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-white">
                1. Upload Gambar KOP Surat Sekolah Utuh (Banner Lebar A4)
              </div>
              <p className="text-[11px] text-slate-400">
                Jika diunggah, gambar banner KOP ini akan langsung menggantikan header teks di atas dokumen.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <label className="flex-1 py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Gambar KOP Utuh (PNG/JPG)</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          if (evt.target?.result) {
                            handleUpdateKopField({ kop_banner_url: evt.target.result as string });
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
                {localSettings.kop_banner_url && (
                  <button
                    type="button"
                    onClick={() => handleUpdateKopField({ kop_banner_url: '' })}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>

            {/* Option B: Upload Logo KOP Kiri, Logo KOP Kanan & Nama Dinas */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-white">
                2. Upload Logo KOP 1 (Kiri), Logo KOP 2 (Kanan) &amp; Nama Dinas
              </div>
              <input
                type="text"
                value={
                  localSettings.kop_dinas_name ||
                  `DINAS PENDIDIKAN DAN KEBUDAYAAN ${(localSettings.school_city || 'PASURUAN').toUpperCase()}`
                }
                onChange={(e) => handleUpdateKopField({ kop_dinas_name: e.target.value })}
                placeholder="DINAS PENDIDIKAN DAN KEBUDAYAAN KOTA PASURUAN"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition text-[11px]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo 1 (Kiri)</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            if (evt.target?.result) {
                              handleUpdateKopField({ kop_logo_url: evt.target.result as string });
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  {localSettings.kop_logo_url && (
                    <button
                      type="button"
                      onClick={() => handleUpdateKopField({ kop_logo_url: '' })}
                      className="px-2 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-semibold flex items-center gap-1 cursor-pointer text-[11px]"
                      title="Reset Logo KOP 1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition text-[11px]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo 2 (Kanan)</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            if (evt.target?.result) {
                              handleUpdateKopField({ kop_secondary_logo_url: evt.target.result as string });
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateKopField({
                        kop_secondary_logo_url:
                          localSettings.kop_secondary_logo_url === 'NONE' ? '' : 'NONE',
                      })
                    }
                    className={`px-2 py-1.5 rounded-xl border font-semibold flex items-center gap-1 cursor-pointer text-[11px] ${
                      localSettings.kop_secondary_logo_url === 'NONE'
                        ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                        : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40'
                    }`}
                    title="Kosongkan Logo KOP 2 (Kanan)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{localSettings.kop_secondary_logo_url === 'NONE' ? 'Tampilkan' : 'Kosongkan'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Printable Sheet Canvas (Formatted strictly for Kemendikbud Standard) */}
      <div className="w-full max-w-4xl bg-white text-black p-8 sm:p-12 overflow-y-auto max-h-[85vh] shadow-2xl rounded-b-2xl print:max-h-none print:p-0 print:shadow-none print:w-full print:rounded-none">
        
        {/* Printable Styling Rules */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-sheet, .printable-sheet * {
              visibility: visible;
            }
            .printable-sheet {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 15mm 20mm;
              font-family: "Times New Roman", Times, serif;
              color: black !important;
              background: white !important;
            }
            .print\\:hidden {
              display: none !important;
            }
          }
        `}</style>

        <div className="printable-sheet font-serif leading-relaxed text-black">
          
          {/* Header Kop Surat Kemendikbudristek / Sekolah */}
          {localSettings.kop_banner_url ? (
            <div className="border-b-4 border-double border-black pb-3 mb-6 text-center">
              <img
                src={localSettings.kop_banner_url}
                alt="KOP Surat Resmi Sekolah"
                className="w-full max-h-36 object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="border-b-4 border-double border-black pb-3 mb-6 flex items-center justify-between gap-4">
              {/* Left Logo: Logo KOP Kemendikbudristek / Pemda */}
              <div className="w-20 h-20 flex items-center justify-center shrink-0">
                <img
                  src={localSettings.kop_logo_url || DEFAULT_KEMENDIKBUD_LOGO}
                  alt="Logo KOP Kemendikbudristek"
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              {/* Center Official Text */}
              <div className="flex-1 text-center">
                <div className="text-xs font-bold tracking-widest uppercase">
                  KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET, DAN TEKNOLOGI
                </div>
                <div className="text-xs font-bold tracking-wider uppercase mt-0.5">
                  {localSettings.kop_dinas_name ||
                    `DINAS PENDIDIKAN DAN KEBUDAYAAN ${(localSettings.school_city || reportMeta.locationCity || 'PASURUAN').toUpperCase()}`}
                </div>
                <div className="text-base font-extrabold uppercase tracking-wide mt-0.5">
                  {localSettings.school_name || reportMeta.schoolName || 'SATUAN PENDIDIKAN JENJANG SMP/MTs'}
                </div>
                <div className="text-[11px] text-gray-800 mt-0.5 font-semibold">
                  NPSN: {localSettings.school_npsn || '20519101'} • Kota/Kab: {localSettings.school_city || reportMeta.locationCity || 'Pasuruan'}
                </div>
                <div className="text-[11px] italic text-gray-700 mt-0.5">
                  Alamat: {localSettings.school_address || `Jl. Pendidikan No. 01, ${localSettings.school_city || reportMeta.locationCity || 'Pasuruan'}`} | Tahun Pelajaran {localSettings.academic_year || reportMeta.academicYear || '2025/2026'}
                </div>
              </div>

              {/* Right Logo: Logo KOP Kedua (Kanan) / Logo Resmi Sekolah */}
              <div className="w-20 h-20 flex items-center justify-center shrink-0">
                {localSettings.kop_secondary_logo_url === 'NONE' ? null : (
                  <img
                    src={localSettings.kop_secondary_logo_url || localSettings.logo_url || DEFAULT_KEMENDIKBUD_LOGO}
                    alt="Logo Sekolah Kanan"
                    className="max-w-full max-h-full object-contain"
                  />
                )}
              </div>
            </div>
          )}

          {/* DOCUMENT TYPE 1: DAFTAR HADIR PESERTA UJIAN */}
          {documentType === 'STUDENT_ATTENDANCE' && (
            <div>
              <div className="text-center mb-6">
                <h2 className="text-base font-bold uppercase tracking-wide text-black underline underline-offset-4">
                  DAFTAR HADIR PESERTA UJIAN BERBASIS KOMPUTER (CBT)
                </h2>
                <p className="text-xs font-bold mt-1 uppercase text-gray-800">
                  {eventName}
                </p>
              </div>

              {/* Metadata Table Header */}
              <div className="grid grid-cols-2 gap-x-8 text-xs font-serif mb-5 leading-snug">
                <div className="space-y-1">
                  <div className="flex"><span className="w-32 font-bold">Satuan Pendidikan</span><span>: {schoolName}</span></div>
                  <div className="flex"><span className="w-32 font-bold">Mata Pelajaran</span><span>: {reportMeta.subjectName || 'Bahasa Indonesia & Matematika'}</span></div>
                  <div className="flex"><span className="w-32 font-bold">Hari, Tanggal</span><span>: {formattedDayName}, {formattedDateString}</span></div>
                </div>
                <div className="space-y-1">
                  <div className="flex"><span className="w-32 font-bold">Sesi Ujian</span><span>: {sessionLabelText} ({sessionTimeLabel})</span></div>
                  <div className="flex"><span className="w-32 font-bold">Ruang / Laboratorium</span><span>: {schedule?.room_name || (activeSessionFilter === 0 ? 'Seluruh Ruang Lab Komputer' : `Ruang 0${activeSessionFilter} / Lab Komputer`)}</span></div>
                  <div className="flex"><span className="w-32 font-bold">Jumlah Peserta</span><span>: {sessionParticipants.length} Siswa Terdaftar</span></div>
                </div>
              </div>

              {/* Student Attendance Table */}
              <table className="w-full border-collapse border border-black text-xs mb-8">
                <thead>
                  <tr className="bg-gray-100 text-center font-bold border-b border-black">
                    <th className="border border-black p-2 w-10">No</th>
                    <th className="border border-black p-2 w-32">No. Peserta</th>
                    <th className="border border-black p-2">Nama Lengkap Siswa</th>
                    <th className="border border-black p-2 w-20">Kelas</th>
                    <th className="border border-black p-2 w-48" colSpan={2}>Tanda Tangan / Paraf</th>
                    <th className="border border-black p-2 w-20">Ket.</th>
                  </tr>
                </thead>
                <tbody>
                  {sessionParticipants.length > 0 ? (
                    sessionParticipants.map((st, idx) => (
                      <tr key={st.id} className="border-b border-black h-9">
                        <td className="border border-black text-center font-mono">{idx + 1}</td>
                        <td className="border border-black text-center font-mono font-semibold">{st.exam_number}</td>
                        <td className="border border-black px-2 font-semibold uppercase">{st.full_name}</td>
                        <td className="border border-black text-center">{st.class_name}</td>
                        {idx % 2 === 0 ? (
                          <>
                            <td className="border border-black px-2 text-[10px] font-mono align-top text-gray-500 w-24">
                              {idx + 1}. .........
                            </td>
                            <td className="border border-black px-2 w-24"></td>
                          </>
                        ) : (
                          <>
                            <td className="border border-black px-2 w-24"></td>
                            <td className="border border-black px-2 text-[10px] font-mono align-top text-gray-500 w-24">
                              {idx + 1}. .........
                            </td>
                          </>
                        )}
                        <td className="border border-black text-center font-bold text-[10px] text-emerald-800">
                          {st.status === 'SELESAI' ? 'HADIR' : st.status === 'SEDANG_UJIAN' ? 'HADIR' : '......'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-6 border border-black italic text-gray-500">
                        Belum ada peserta yang dimasukkan ke Sesi {selectedSessionNumber}. Gunakan tombol 'Acak Sesi Seimbang' untuk membagikan siswa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Signatures Footer */}
              <div className="grid grid-cols-3 gap-4 pt-4 font-serif">
                {signatureBlock('Kepala Sekolah', headName, headNip, localSettings.signature_url, true)}
                {signatureBlock('Pengawas Ruang', supervisorName, supervisorNip, localSettings.supervisor_signature_url)}
                {signatureBlock(`Proktor, ${cityName}`, proctorName, proctorNip, localSettings.proctor_signature_url)}
              </div>
            </div>
          )}

          {/* DOCUMENT TYPE 2: DAFTAR HADIR PENGAWAS RUANG */}
          {documentType === 'PROCTOR_ATTENDANCE' && (
            <div>
              <div className="text-center mb-6">
                <h2 className="text-base font-bold uppercase tracking-wide text-black underline underline-offset-4">
                  DAFTAR HADIR PENGAWAS RUANG UJIAN
                </h2>
                <p className="text-xs font-bold mt-1 uppercase text-gray-800">
                  {eventName}
                </p>
              </div>

              {/* Metadata Table Header */}
              <div className="grid grid-cols-2 gap-x-8 text-xs font-serif mb-5 leading-snug">
                <div className="space-y-1">
                  <div className="flex"><span className="w-32 font-bold">Satuan Pendidikan</span><span>: {schoolName}</span></div>
                  <div className="flex"><span className="w-32 font-bold">Mata Pelajaran</span><span>: {reportMeta.subjectName || 'Bahasa Indonesia & Matematika'}</span></div>
                  <div className="flex"><span className="w-32 font-bold">Hari, Tanggal</span><span>: {formattedDayName}, {formattedDateString}</span></div>
                </div>
                <div className="space-y-1">
                  <div className="flex"><span className="w-32 font-bold">Sesi Ujian</span><span>: Sesi {selectedSessionNumber} ({sessionTimeLabel})</span></div>
                  <div className="flex"><span className="w-32 font-bold">Ruang / Lab</span><span>: Ruang 0{selectedSessionNumber} / Lab Komputer</span></div>
                  <div className="flex"><span className="w-32 font-bold">Kota / Kabupaten</span><span>: {cityName}</span></div>
                </div>
              </div>

              {/* Proctors Attendance Table */}
              <table className="w-full border-collapse border border-black text-xs mb-8">
                <thead>
                  <tr className="bg-gray-100 text-center font-bold border-b border-black">
                    <th className="border border-black p-2.5 w-10">No</th>
                    <th className="border border-black p-2.5">Nama Lengkap Pengawas / Proktor</th>
                    <th className="border border-black p-2.5 w-36">NIP / NUPTK</th>
                    <th className="border border-black p-2.5 w-40">Asal Instansi / Jabatan</th>
                    <th className="border border-black p-2.5 w-20">Jam Hadir</th>
                    <th className="border border-black p-2.5 w-36">Tanda Tangan</th>
                  </tr>
                </thead>
                <tbody>
                  {proctors.length > 0 ? (
                    proctors.map((pr, idx) => (
                      <tr key={pr.id} className="border-b border-black h-12">
                        <td className="border border-black text-center font-mono">{idx + 1}</td>
                        <td className="border border-black px-3 font-semibold uppercase">{pr.fullName}</td>
                        <td className="border border-black text-center font-mono">{pr.nip}</td>
                        <td className="border border-black px-2 text-center text-[11px]">{pr.schoolOrigin || reportMeta.schoolName}</td>
                        <td className="border border-black text-center font-mono text-[11px]">07:15 WIB</td>
                        <td className="border border-black px-3 font-mono text-[10px] text-gray-500 align-top pt-1">
                          {idx + 1}. .........
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-6 border border-black italic text-gray-500">
                        Belum ada data Pengawas Ruang. Tambahkan pengawas ruang melalui menu Manajemen Pengawas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Signatures Footer */}
              <div className="grid grid-cols-3 gap-4 pt-6 font-serif">
                {signatureBlock('Kepala Sekolah', headName, headNip, localSettings.signature_url, true)}
                {signatureBlock('Pengawas Ruang', supervisorName, supervisorNip, localSettings.supervisor_signature_url)}
                {signatureBlock(`Proktor, ${cityName}`, proctorName, proctorNip, localSettings.proctor_signature_url)}
              </div>
            </div>
          )}

          {/* DOCUMENT TYPE 3: BERITA ACARA PELAKSANAAN UJIAN (BAU) */}
          {documentType === 'EXAM_REPORT' && (
            <div>
              <div className="text-center mb-6">
                <h2 className="text-base font-bold uppercase tracking-wide text-black underline underline-offset-4">
                  BERITA ACARA PELAKSANAAN UJIAN BERBASIS KOMPUTER
                </h2>
                <p className="text-xs font-bold mt-1 uppercase text-gray-800">
                  {settings.exam_event_name || reportMeta.examEventName || 'TES KEMAMPUAN AKADEMIK (TKA)'} - TAHUN AJARAN {settings.academic_year || reportMeta.academicYear}
                </p>
              </div>

              {/* Formal Preamble Statement */}
              <p className="text-xs text-justify leading-relaxed mb-4">
                Pada hari ini <span className="font-bold">{formattedDayName}</span> tanggal <span className="font-bold">{formattedDateString}</span>, telah dilaksanakan <span className="font-bold">{eventName}</span> untuk <span className="font-bold">{sessionLabelText}</span> di <span className="font-bold">{schoolName}</span>, tahun pelajaran <span className="font-bold">{academicYear}</span>.
              </p>

              {/* Formal Audit Section I: Execution Details */}
              <div className="border border-black p-3.5 text-xs space-y-1.5 mb-4 bg-gray-50/50">
                <div className="font-bold border-b border-black/40 pb-1 uppercase mb-2">I. DATA PELAKSANAAN UJIAN</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex"><span className="w-36 font-semibold">1. Satuan Pendidikan</span><span>: {schoolName}</span></div>
                    <div className="flex"><span className="w-36 font-semibold">2. Ruang / Laboratorium</span><span>: Ruang 0{selectedSessionNumber} / Lab Komputer</span></div>
                    <div className="flex"><span className="w-36 font-semibold">3. Sesi Ujian</span><span>: Sesi {selectedSessionNumber} ({sessionTimeLabel})</span></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex"><span className="w-36 font-semibold">4. Waktu Dimulai</span><span>: 07:30 WIB</span></div>
                    <div className="flex"><span className="w-36 font-semibold">5. Waktu Selesai</span><span>: 09:30 WIB</span></div>
                    <div className="flex"><span className="w-36 font-semibold">6. Status Pelaksanaan</span><span>: AMAN &amp; SUKSES</span></div>
                  </div>
                </div>
              </div>

              {/* Formal Audit Section II: Attendance Summary */}
              <div className="border border-black p-3.5 text-xs space-y-2 mb-4">
                <div className="font-bold border-b border-black/40 pb-1 uppercase mb-2">II. REKAPITULASI KEHADIRAN PESERTA SISWA</div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono">
                  <div className="p-2 border border-black bg-gray-100">
                    <div className="text-[10px] text-gray-700 uppercase font-sans font-semibold">Total Terdaftar</div>
                    <div className="text-base font-bold text-black mt-0.5">{sessionParticipants.length} Siswa</div>
                  </div>
                  <div className="p-2 border border-black bg-emerald-50">
                    <div className="text-[10px] text-emerald-800 uppercase font-sans font-semibold">Hadir Mengerjakan</div>
                    <div className="text-base font-bold text-emerald-900 mt-0.5">
                      {sessionParticipants.filter((p) => p.status === 'SELESAI' || p.status === 'SEDANG_UJIAN').length || sessionParticipants.length} Siswa
                    </div>
                  </div>
                  <div className="p-2 border border-black bg-rose-50">
                    <div className="text-[10px] text-rose-800 uppercase font-sans font-semibold">Tidak Hadir / Absen</div>
                    <div className="text-base font-bold text-rose-900 mt-0.5">
                      {sessionParticipants.filter((p) => p.status === 'BELUM_UJIAN').length && sessionParticipants.length > 0 ? sessionParticipants.filter((p) => p.status === 'BELUM_UJIAN').length : 0} Siswa
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-[11px] italic text-gray-700">
                  Catatan Siswa Tidak Hadir: ( NAMA / NO. PESERTA ABSEN: - NIHIL - )
                </div>
              </div>

              {/* Formal Audit Section III: Incident Notes */}
              <div className="border border-black p-3.5 text-xs space-y-1 mb-6">
                <div className="font-bold border-b border-black/40 pb-1 uppercase mb-2">III. CATATAN / KEJADIAN KHUSUS SELAMA UJIAN</div>
                <p className="italic text-gray-800 font-serif">
                  "{reportMeta.notes || 'Selama pelaksanaan ujian Sesi 1 berlangsung, kondisi server, jaringan lokal internet, serta pengawasan kamera CCTV berjalan lancar, tertib, dan tanpa terjadi gangguan teknis.'}"
                </p>
              </div>

              {/* Signatures Footer */}
              <div className="pt-2 text-xs font-serif">
                <p className="mb-4">Demikian Berita Acara ini dibuat dengan sesungguhnya untuk dipergunakan sebagaimana mestinya.</p>
                
                <div className="grid grid-cols-3 gap-4 pt-2">
                  {signatureBlock('Kepala Sekolah', headName, headNip, localSettings.signature_url, true)}
                  {signatureBlock('Pengawas Ruang', supervisorName, supervisorNip, localSettings.supervisor_signature_url)}
                  {signatureBlock(`Proktor, ${cityName}, ${formattedDateString}`, proctorName, proctorNip, localSettings.proctor_signature_url)}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
