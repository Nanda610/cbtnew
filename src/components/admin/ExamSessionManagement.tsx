import React, { useState, useEffect } from 'react';
import {
  Participant,
  RoomProctor,
  ExamReportMetadata,
  InstitutionSettings,
  ExamScheduleSession,
  SessionExecutionStatus,
  Exam,
} from '@/src/types/cbt.ts';
import {
  getParticipants,
  autoRandomizeSessionAssignments,
  updateParticipantSession,
  getRoomProctors,
  saveRoomProctors,
  addRoomProctor,
  deleteRoomProctor,
  getExamReportMetadata,
  saveExamReportMetadata,
  getInstitutionSettings,
  getExamScheduleSessions,
  saveExamScheduleSessions,
  saveExamScheduleSession,
  deleteExamScheduleSession,
  getExams,
  saveInstitutionSettings,
} from '@/src/lib/storage.ts';
import { KemendikbudOfficialDocs } from './KemendikbudOfficialDocs.tsx';
import {
  Users,
  Shuffle,
  Printer,
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit2,
  UserCheck,
  FileText,
  Building,
  Calendar,
  Save,
  CheckCircle2,
  Sliders,
  Layers,
  ChevronRight,
  Clock,
  Play,
  Check,
  Key,
  Tag,
  AlertCircle,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';

export const ExamSessionManagement: React.FC = () => {
  const [sessionCount, setSessionCount] = useState<number>(3);
  const [activeTabSession, setActiveTabSession] = useState<number>(1);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [proctors, setProctors] = useState<RoomProctor[]>([]);
  const [reportMeta, setReportMeta] = useState<ExamReportMetadata>(getExamReportMetadata());
  const [settings, setSettings] = useState<InstitutionSettings>(getInstitutionSettings());
  const [scheduleSessions, setScheduleSessions] = useState<ExamScheduleSession[]>(getExamScheduleSessions());
  const [exams, setExams] = useState<Exam[]>(getExams());

  // Custom Confirm Modal State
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

  // Printable Document Modal state
  const [activeDocModal, setActiveDocModal] = useState<
    'STUDENT_ATTENDANCE' | 'PROCTOR_ATTENDANCE' | 'EXAM_REPORT' | null
  >(null);

  // Proctor Modal state
  const [isProctorModalOpen, setIsProctorModalOpen] = useState<boolean>(false);
  const [editingProctor, setEditingProctor] = useState<RoomProctor | null>(null);

  // Proctor Form state
  const [proctorFormName, setProctorFormName] = useState<string>('');
  const [proctorFormNip, setProctorFormNip] = useState<string>('');
  const [proctorFormSchool, setProctorFormSchool] = useState<string>('');
  const [proctorFormSession, setProctorFormSession] = useState<number>(1);
  const [proctorFormRoom, setProctorFormRoom] = useState<string>('Ruang 01 / Lab A');
  const [proctorFormRole, setProctorFormRole] = useState<'PENGAWAS_UTAMA' | 'PENGAWAS_PENDAMPING' | 'PROCTOR'>('PENGAWAS_UTAMA');

  // Schedule Session Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);
  const [editingSchedule, setEditingSchedule] = useState<ExamScheduleSession | null>(null);
  const [schedName, setSchedName] = useState<string>('Sesi 1 (Pagi)');
  const [schedCode, setSchedCode] = useState<string>('SESI-01');
  const [schedStart, setSchedStart] = useState<string>('07:30');
  const [schedEnd, setSchedEnd] = useState<string>('09:30');
  const [schedRoom, setSchedRoom] = useState<string>('Lab Komputer 1 (Server A)');
  const [schedStatus, setSchedStatus] = useState<SessionExecutionStatus>('SIAP');
  const [schedToken, setSchedToken] = useState<string>('TKA26');
  const [schedCapacity, setSchedCapacity] = useState<number>(40);
  const [schedNotes, setSchedNotes] = useState<string>('Sesi Utama Pagi');
  const [schedAssignedExams, setSchedAssignedExams] = useState<string[]>([]);

  // Success Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const reloadData = () => {
    setParticipants(getParticipants());
    setProctors(getRoomProctors());
    setReportMeta(getExamReportMetadata());
    setSettings(getInstitutionSettings());
    setScheduleSessions(getExamScheduleSessions());
    setExams(getExams());
  };

  useEffect(() => {
    reloadData();
    const handleSync = () => reloadData();
    window.addEventListener('storage', handleSync);
    window.addEventListener('cbt:datachanged', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('cbt:datachanged', handleSync);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handler: Auto-randomize sessions
  const handleAutoRandomize = () => {
    const updated = autoRandomizeSessionAssignments(sessionCount);
    setParticipants(updated);
    showToast(`Berhasil membagi ${updated.length} siswa secara acak seimbang ke ${sessionCount} Sesi Ujian!`);
  };

  // Handler: Change participant session manually
  const handleManualSessionChange = (participantId: string, newSessionNum: number) => {
    updateParticipantSession(participantId, newSessionNum);
    setParticipants(getParticipants());
    showToast('Sesi siswa berhasil dipindahkan!');
  };

  // Handler: Save Exam Report Metadata
  const handleSaveReportMeta = (e: React.FormEvent) => {
    e.preventDefault();
    saveExamReportMetadata(reportMeta);
    showToast('Metadata Berita Acara & Kop Ujian berhasil disimpan!');
  };

  // Handler: Open Add/Edit Proctor Modal
  const handleOpenProctorModal = (proctor?: RoomProctor) => {
    if (proctor) {
      setEditingProctor(proctor);
      setProctorFormName(proctor.fullName);
      setProctorFormNip(proctor.nip);
      setProctorFormSchool(proctor.schoolOrigin || reportMeta.schoolName);
      setProctorFormSession(proctor.assignedSession);
      setProctorFormRoom(proctor.assignedRoom);
      setProctorFormRole(proctor.role);
    } else {
      setEditingProctor(null);
      setProctorFormName('');
      setProctorFormNip('');
      setProctorFormSchool(reportMeta.schoolName);
      setProctorFormSession(activeTabSession);
      setProctorFormRoom(`Ruang 0${activeTabSession} / Lab Komputer`);
      setProctorFormRole('PENGAWAS_UTAMA');
    }
    setIsProctorModalOpen(true);
  };

  // Handler: Save Proctor
  const handleSaveProctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proctorFormName.trim() || !proctorFormNip.trim()) return;

    const newProc: RoomProctor = {
      id: editingProctor ? editingProctor.id : `proc-${Date.now()}`,
      fullName: proctorFormName.trim(),
      nip: proctorFormNip.trim(),
      schoolOrigin: proctorFormSchool.trim(),
      assignedSession: proctorFormSession,
      assignedRoom: proctorFormRoom.trim(),
      role: proctorFormRole,
    };

    addRoomProctor(newProc);
    setIsProctorModalOpen(false);
    setProctors(getRoomProctors());
    showToast(editingProctor ? 'Data Pengawas berhasil diperbarui!' : 'Pengawas Ruang Baru berhasil ditambahkan!');
  };

  // Handler: Delete Proctor
  const handleDeleteProctor = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Pengawas Ruang',
      message: 'Apakah Anda yakin ingin menghapus pengawas ini?',
      onConfirm: () => {
        deleteRoomProctor(id);
        setProctors(getRoomProctors());
        showToast('Pengawas Ruang berhasil dihapus.');
      },
    });
  };

  // Handler: Schedule Session Add/Edit Modal Open
  const handleOpenScheduleModal = (session?: ExamScheduleSession) => {
    if (session) {
      setEditingSchedule(session);
      setSchedName(session.session_name);
      setSchedCode(session.session_code);
      setSchedStart(session.start_time);
      setSchedEnd(session.end_time);
      setSchedRoom(session.room_name);
      setSchedStatus(session.status);
      setSchedToken(session.session_token || settings.active_exam_token || 'TKA26');
      setSchedCapacity(session.max_capacity || 40);
      setSchedNotes(session.notes || '');
      setSchedAssignedExams(session.assigned_exam_ids || []);
    } else {
      const nextNum = scheduleSessions.length + 1;
      setEditingSchedule(null);
      setSchedName(`Sesi ${nextNum} (${nextNum === 1 ? 'Pagi' : nextNum === 2 ? 'Siang' : 'Sore'})`);
      setSchedCode(`SESI-0${nextNum}`);
      setSchedStart(nextNum === 1 ? '07:30' : nextNum === 2 ? '10:00' : '13:00');
      setSchedEnd(nextNum === 1 ? '09:30' : nextNum === 2 ? '12:00' : '15:00');
      setSchedRoom('Lab Komputer 1 (Server A)');
      setSchedStatus('SIAP');
      setSchedToken(`SESI${nextNum}`);
      setSchedCapacity(40);
      setSchedNotes(`Pelaksanaan Ujian Sesi ${nextNum}`);
      setSchedAssignedExams(exams.map((e) => e.id));
    }
    setIsScheduleModalOpen(true);
  };

  // Handler: Save Schedule Session
  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const newSession: ExamScheduleSession = {
      id: editingSchedule ? editingSchedule.id : `sesi-${Date.now()}`,
      session_name: schedName.trim(),
      session_code: schedCode.trim().toUpperCase(),
      start_time: schedStart.trim(),
      end_time: schedEnd.trim(),
      room_name: schedRoom.trim(),
      status: schedStatus,
      session_token: schedToken.trim().toUpperCase(),
      max_capacity: Number(schedCapacity) || 40,
      notes: schedNotes.trim(),
      assigned_exam_ids: schedAssignedExams,
    };

    saveExamScheduleSession(newSession);

    // If status is BERJALAN and has token, update global token in settings as well
    if (schedStatus === 'BERJALAN' && schedToken.trim()) {
      const updatedSettings = {
        ...settings,
        active_exam_token: schedToken.trim().toUpperCase(),
        token_updated_at: new Date().toISOString(),
      };
      saveInstitutionSettings(updatedSettings);
      setSettings(updatedSettings);
    }

    setIsScheduleModalOpen(false);
    setScheduleSessions(getExamScheduleSessions());
    showToast(editingSchedule ? 'Jadwal sesi berhasil diperbarui!' : 'Sesi ujian baru berhasil ditambahkan!');
  };

  // Handler: Quick Status Switch (BERJALAN | SIAP | SELESAI)
  const handleQuickStatusChange = (sessionId: string, newStatus: SessionExecutionStatus) => {
    const updated = scheduleSessions.map((s) => {
      if (s.id === sessionId) {
        const updatedSess = { ...s, status: newStatus };
        if (newStatus === 'BERJALAN' && s.session_token) {
          const updatedSettings = {
            ...settings,
            active_exam_token: s.session_token.toUpperCase(),
            token_updated_at: new Date().toISOString(),
          };
          saveInstitutionSettings(updatedSettings);
          setSettings(updatedSettings);
        }
        return updatedSess;
      }
      return s;
    });

    saveExamScheduleSessions(updated);
    setScheduleSessions(updated);
    showToast(`Status sesi berhasil diubah menjadi: ${newStatus}!`);
  };

  // Handler: Delete Schedule Session
  const handleDeleteSchedule = (sessionId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Jadwal Sesi Ujian',
      message: 'Apakah Anda yakin ingin menghapus jadwal sesi ini?',
      onConfirm: () => {
        deleteExamScheduleSession(sessionId);
        setScheduleSessions(getExamScheduleSessions());
        showToast('Jadwal sesi berhasil dihapus.');
      },
    });
  };

  // Export CSV/Excel
  const handleExportCSV = () => {
    let csv = 'No,No Peserta,Nama Lengkap,Kelas,Sesi Ujian,Status Kehadiran\n';
    participants.forEach((p, idx) => {
      const sessName = p.session_name || `Sesi 1`;
      csv += `"${idx + 1}","${p.exam_number}","${p.full_name}","${p.class_name}","${sessName}","${p.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Daftar_Sesi_Siswa_CBT_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('File CSV/Excel daftar sesi berhasil diunduh!');
  };

  // Calculate session participant counts
  const sessionCounts: Record<number, number> = {};
  for (let i = 1; i <= 6; i++) {
    sessionCounts[i] = participants.filter((p) => {
      if (!p.session_id) return i === 1;
      return p.session_id === `sesi-${i}`;
    }).length;
  }

  const activeSessionParticipants = participants.filter((p) => {
    if (!p.session_id) return activeTabSession === 1;
    return p.session_id === `sesi-${activeTabSession}`;
  });

  return (
    <div className="space-y-6 text-slate-100">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-950 border border-emerald-500/80 text-emerald-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Title & Quick Action Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            Manajemen Sesi Ujian &amp; Administrasi Kemendikbud
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Pengaturan Jadwal Sesi Ujian &amp; Administrasi Pengawas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Atur jadwal pelaksanaan ujian berdasarkan sesi (Sesi 1, Sesi 2, dst), alokasi ruang lab, token aktif, pengawas, dan cetak dokumen resmi.
          </p>
        </div>

        {/* Global Action Trigger Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => handleOpenScheduleModal()}
            className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 shadow-lg shadow-cyan-950/50"
          >
            <Plus className="w-4 h-4" />
            Tambah Jadwal Sesi
          </button>
          <button
            type="button"
            onClick={handleAutoRandomize}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 shadow-lg shadow-indigo-950/50"
          >
            <Shuffle className="w-4 h-4" />
            Acak Sesi Seimbang ({sessionCount} Sesi)
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 border border-slate-700"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Ekspor Excel
          </button>
        </div>
      </div>

      {/* SECTION 1: JADWAL & PELAKSANAAN UJIAN BERDASARKAN SESI (FEATURE CORE) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Jadwal Pelaksanaan Ujian Berdasarkan Sesi (Shift)</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Kelola jam ujian, token aktif, ruang server lab, dan status pelaksanaan sesi secara langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenScheduleModal()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Sesi Ujian Baru
          </button>
        </div>

        {/* Session Schedule Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scheduleSessions.map((session, idx) => {
            const isRunning = session.status === 'BERJALAN';
            const isReady = session.status === 'SIAP';
            const isFinished = session.status === 'SELESAI';
            const assignedCount = participants.filter(
              (p) => p.session_id === session.id || (!p.session_id && idx === 0)
            ).length;

            return (
              <div
                key={session.id}
                onClick={() => {
                  setSelectedScheduleId(session.id);
                  setActiveTabSession(idx + 1);
                }}
                className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-4 shadow-lg relative ${
                  selectedScheduleId === session.id ? 'ring-2 ring-amber-400 ' : ''
                }${
                  isRunning
                    ? 'bg-cyan-950/40 border-cyan-500/80 ring-2 ring-cyan-500/30'
                    : isReady
                    ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-80'
                }`}
              >
                {/* Session Header Badge */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60 uppercase">
                        {session.session_code}
                      </span>
                      <h3 className="font-bold text-white text-base tracking-tight">{session.session_name}</h3>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-500" />
                      <span>{session.room_name}</span>
                    </p>
                  </div>

                  {/* Status Indicator Tag */}
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 ${
                      isRunning
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/80 animate-pulse'
                        : isReady
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
                        : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isRunning ? 'bg-emerald-400 animate-ping' : isReady ? 'bg-cyan-400' : 'bg-slate-500'
                      }`}
                    />
                    {session.status}
                  </span>
                </div>

                {/* Session Details */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> Jam Ujian:
                    </span>
                    <strong className="font-mono text-amber-300">{session.start_time} - {session.end_time} WIB</strong>
                  </div>

                  <div className="flex items-center justify-between text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-cyan-400" /> Token Sesi:
                    </span>
                    <strong className="font-mono text-cyan-300 bg-cyan-950/90 px-2 py-0.5 rounded border border-cyan-800">
                      {session.session_token || 'TKA26'}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" /> Peserta Terdaftar:
                    </span>
                    <strong className="font-mono text-white">
                      {assignedCount} / {session.max_capacity || 40} Siswa
                    </strong>
                  </div>

                  {session.notes && (
                    <p className="text-[11px] text-slate-400 italic bg-slate-900/40 p-2 rounded-lg border border-slate-800/60">
                      💬 {session.notes}
                    </p>
                  )}
                </div>

                {/* Quick Status Control Bar */}
                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-slate-400 flex justify-between items-center">
                    <span>Ubah Status Pelaksanaan:</span>
                    <span className="text-cyan-400">Proktor Control</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => handleQuickStatusChange(session.id, 'BERJALAN')}
                      className={`py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                        isRunning
                          ? 'bg-emerald-600 text-white ring-1 ring-emerald-400'
                          : 'bg-slate-900 hover:bg-emerald-950 text-slate-300 hover:text-emerald-300 border border-slate-800'
                      }`}
                      title="Aktifkan Sesi Ujian"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Jalankan
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickStatusChange(session.id, 'SIAP')}
                      className={`py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                        isReady
                          ? 'bg-cyan-600 text-white ring-1 ring-cyan-400'
                          : 'bg-slate-900 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300 border border-slate-800'
                      }`}
                      title="Set Sesi Siap"
                    >
                      <Clock className="w-3 h-3" />
                      Siap
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickStatusChange(session.id, 'SELESAI')}
                      className={`py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                        isFinished
                          ? 'bg-slate-700 text-white ring-1 ring-slate-500'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                      }`}
                      title="Selesaikan Sesi"
                    >
                      <Check className="w-3 h-3" />
                      Selesai
                    </button>
                  </div>

                  {/* Edit / Delete Buttons */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenScheduleModal(session)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 border border-slate-700"
                    >
                      <Edit2 className="w-3 h-3 text-cyan-400" />
                      Edit Sesi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSchedule(session.id)}
                      className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 border border-rose-800/50"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Session Randomizer & Student Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Pilih Jumlah Pembagian Sesi Peserta Siswa (Maksimal 6 Sesi)</span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Total Peserta Terdaftar: <strong className="text-white">{participants.length} Siswa</strong>
          </span>
        </div>

        {/* 1 to 6 Session Selection Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map((num) => {
            const isSelected = sessionCount === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setSessionCount(num)}
                className={`p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 ring-2 ring-cyan-500/40 shadow-lg shadow-cyan-950/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xs font-mono font-bold uppercase">Membagi</span>
                <span className="text-lg font-black text-white">{num} Sesi</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ~${Math.ceil(participants.length / num)} siswa/sesi
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Official Printable Documents Actions + Upload KOP Sekolah */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Cetak Dokumen Resmi — {scheduleSessions.find((session) => session.id === selectedScheduleId)?.session_name || `Sesi ${activeTabSession}`}</span>
          </div>

          {/* Quick Upload KOP Sekolah Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <label className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload KOP Surat Utuh (Banner)</span>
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
                        const updated = {
                          ...settings,
                          kop_banner_url: evt.target.result as string,
                        };
                        saveInstitutionSettings(updated);
                        setSettings(updated);
                        showToast('Banner KOP Sekolah untuk Dokumen Kemendikbudristek berhasil diunggah!');
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>

            <label className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Upload Logo KOP Sekolah</span>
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
                        const updated = {
                          ...settings,
                          kop_logo_url: evt.target.result as string,
                        };
                        saveInstitutionSettings(updated);
                        setSettings(updated);
                        showToast('Logo KOP Sekolah berhasil diperbarui!');
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>

            {settings.kop_banner_url && (
              <button
                type="button"
                onClick={() => {
                  const updated = { ...settings, kop_banner_url: '' };
                  saveInstitutionSettings(updated);
                  setSettings(updated);
                  showToast('Banner KOP dihapus, kembali ke KOP Standar Kemendikbudristek.');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Banner</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setActiveDocModal('STUDENT_ATTENDANCE')}
            className="p-4 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-2xl transition cursor-pointer flex items-center justify-between text-left group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Daftar Hadir Siswa
              </div>
              <p className="text-xs text-slate-300 font-medium">Cetak Daftar Hadir Resmi Siswa (Sesi {activeTabSession})</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
          </button>

          <button
            type="button"
            onClick={() => setActiveDocModal('PROCTOR_ATTENDANCE')}
            className="p-4 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-2xl transition cursor-pointer flex items-center justify-between text-left group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                Daftar Hadir Pengawas
              </div>
              <p className="text-xs text-slate-300 font-medium">Cetak Daftar Hadir Pengawas Ruang (Sesi {activeTabSession})</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
          </button>

          <button
            type="button"
            onClick={() => setActiveDocModal('EXAM_REPORT')}
            className="p-4 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-2xl transition cursor-pointer flex items-center justify-between text-left group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Berita Acara Ujian
              </div>
              <p className="text-xs text-slate-300 font-medium">Cetak Berita Acara Pelaksanaan (BAU)</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition" />
          </button>
        </div>
      </div>

      {/* SECTION 4: Tabbed Session Student & Proctor Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
        {/* Session Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
          {[1, 2, 3, 4, 5, 6].slice(0, sessionCount).map((num) => {
            const isActive = activeTabSession === num;
            const count = sessionCounts[num] || 0;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setActiveTabSession(num)}
                className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                    : 'bg-slate-950/60 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span>Sesi {num}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  isActive ? 'bg-indigo-950 text-indigo-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {count} Siswa
                </span>
              </button>
            );
          })}
        </div>

        {/* Student List in Selected Session */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-1">
            <span>Daftar Peserta Siswa di Sesi {activeTabSession} ({activeSessionParticipants.length} Orang)</span>
            <span className="text-[11px] font-mono text-cyan-400">Pindah sesi manual tersedia di dropdown per siswa</span>
          </div>

          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">No</th>
                  <th className="py-3 px-4">No. Peserta</th>
                  <th className="py-3 px-4">Nama Lengkap Siswa</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Pindahkan Sesi Ujian</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {activeSessionParticipants.length > 0 ? (
                  activeSessionParticipants.map((st, idx) => (
                    <tr key={st.id} className="hover:bg-slate-900/60 transition">
                      <td className="py-3 px-4 font-mono text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-cyan-400">{st.exam_number}</td>
                      <td className="py-3 px-4 font-bold text-white">{st.full_name}</td>
                      <td className="py-3 px-4">{st.class_name}</td>
                      <td className="py-3 px-4">
                        <select
                          value={activeTabSession}
                          onChange={(e) => handleManualSessionChange(st.id, parseInt(e.target.value, 10))}
                          className="bg-slate-900 border border-slate-700 rounded-lg text-[11px] px-2.5 py-1 text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer font-mono"
                        >
                          {[1, 2, 3, 4, 5, 6].slice(0, sessionCount).map((sNum) => (
                            <option key={sNum} value={sNum}>
                              Pindah ke Sesi {sNum}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          st.status === 'SELESAI'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : st.status === 'SEDANG_UJIAN'
                            ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/50'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}>
                          {st.status === 'SELESAI' ? 'SELESAI' : st.status === 'SEDANG_UJIAN' ? 'SEDANG UJIAN' : 'BELUM UJIAN'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                      Tidak ada siswa di Sesi {activeTabSession}. Klik "Acak Sesi Seimbang" untuk membagikan siswa secara otomatis.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 5: Room Proctor Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Manajemen Pengawas Ruang Ujian</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Kelola data guru pengawas ruang untuk dicetak pada Daftar Hadir dan Berita Acara Ujian.</p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenProctorModal()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/40"
          >
            <Plus className="w-4 h-4" />
            Tambah Pengawas Ruang
          </button>
        </div>

        <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/60">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Nama Lengkap Pengawas</th>
                <th className="py-3 px-4">NIP / NUPTK</th>
                <th className="py-3 px-4">Asal Instansi / Sekolah</th>
                <th className="py-3 px-4">Penugasan Sesi</th>
                <th className="py-3 px-4">Ruang Tugas</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {proctors.length > 0 ? (
                proctors.map((pr, idx) => (
                  <tr key={pr.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3 px-4 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-white">{pr.fullName}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{pr.nip}</td>
                    <td className="py-3 px-4 text-slate-400">{pr.schoolOrigin || reportMeta.schoolName}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-800/50 rounded text-[10px] font-mono font-semibold">
                        Sesi {pr.assignedSession}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">{pr.assignedRoom}</td>
                    <td className="py-3 px-4 text-right flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenProctorModal(pr)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition cursor-pointer"
                        title="Edit Pengawas"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProctor(pr.id)}
                        className="p-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded-lg transition cursor-pointer"
                        title="Hapus Pengawas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500 italic">
                    Belum ada data Pengawas Ruang. Klik "Tambah Pengawas Ruang" untuk memasukkan data guru pengawas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 6: Exam Report Metadata Configuration Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-white pb-3 border-b border-slate-800">
          <Building className="w-4 h-4 text-cyan-400" />
          <span>Pengaturan Kop &amp; Metadata Berita Acara Ujian (BAU)</span>
        </div>

        <form onSubmit={handleSaveReportMeta} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nama Satuan Pendidikan / Sekolah</label>
              <input
                type="text"
                value={reportMeta.schoolName}
                onChange={(e) => setReportMeta({ ...reportMeta, schoolName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nama Acara Ujian / Asesmen</label>
              <input
                type="text"
                value={reportMeta.examEventName}
                onChange={(e) => setReportMeta({ ...reportMeta, examEventName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Mata Pelajaran Ujian</label>
              <input
                type="text"
                value={reportMeta.subjectName}
                onChange={(e) => setReportMeta({ ...reportMeta, subjectName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Kota / Kabupaten Tanggal Ujian</label>
              <input
                type="text"
                value={reportMeta.locationCity}
                onChange={(e) => setReportMeta({ ...reportMeta, locationCity: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nama Proktor Utama</label>
              <input
                type="text"
                value={reportMeta.chiefProctorName}
                onChange={(e) => setReportMeta({ ...reportMeta, chiefProctorName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">NIP Proktor Utama</label>
              <input
                type="text"
                value={reportMeta.chiefProctorNip}
                onChange={(e) => setReportMeta({ ...reportMeta, chiefProctorNip: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 text-xs">Catatan Kejadian Khusus Selama Ujian</label>
            <textarea
              rows={2}
              value={reportMeta.notes || ''}
              onChange={(e) => setReportMeta({ ...reportMeta, notes: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              placeholder="Misal: Pelaksanaan berjalan tertib tanpa kendala..."
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-950/40"
            >
              <Save className="w-4 h-4" />
              Simpan Metadata Berita Acara
            </button>
          </div>
        </form>
      </div>

      {/* Modal Add/Edit Schedule Session */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-white text-sm">
                  {editingSchedule ? 'Edit Jadwal Sesi Ujian' : 'Tambah Jadwal Sesi Ujian Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Nama Sesi</label>
                  <input
                    type="text"
                    value={schedName}
                    onChange={(e) => setSchedName(e.target.value)}
                    placeholder="e.g. Sesi 1 (Pagi)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Kode Sesi</label>
                  <input
                    type="text"
                    value={schedCode}
                    onChange={(e) => setSchedCode(e.target.value)}
                    placeholder="e.g. SESI-01"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono uppercase"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Jam Mulai</label>
                  <input
                    type="text"
                    value={schedStart}
                    onChange={(e) => setSchedStart(e.target.value)}
                    placeholder="07:30"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Jam Selesai</label>
                  <input
                    type="text"
                    value={schedEnd}
                    onChange={(e) => setSchedEnd(e.target.value)}
                    placeholder="09:30"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Ruang / Lab Ujian</label>
                  <input
                    type="text"
                    value={schedRoom}
                    onChange={(e) => setSchedRoom(e.target.value)}
                    placeholder="Lab Komputer 1 (Server A)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Token Sesi Khusus</label>
                  <input
                    type="text"
                    value={schedToken}
                    onChange={(e) => setSchedToken(e.target.value)}
                    placeholder="e.g. TKA26"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Status Pelaksanaan</label>
                  <select
                    value={schedStatus}
                    onChange={(e) => setSchedStatus(e.target.value as SessionExecutionStatus)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="SIAP">SIAP (Menunggu)</option>
                    <option value="BERJALAN">BERJALAN (Aktif)</option>
                    <option value="SELESAI">SELESAI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Kapasitas Maksimal Siswa</label>
                  <input
                    type="number"
                    value={schedCapacity}
                    onChange={(e) => setSchedCapacity(parseInt(e.target.value, 10) || 40)}
                    placeholder="40"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Catatan / Instruksi Sesi</label>
                <input
                  type="text"
                  value={schedNotes}
                  onChange={(e) => setSchedNotes(e.target.value)}
                  placeholder="e.g. Sesi 1 Khusus Kelas 9 Unggulan A & B"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold cursor-pointer"
                >
                  {editingSchedule ? 'Simpan Perubahan' : 'Tambah Sesi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add/Edit Proctor */}
      {isProctorModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-sm">
                {editingProctor ? 'Edit Pengawas Ruang' : 'Tambah Pengawas Ruang Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProctorModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProctor} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Nama Lengkap &amp; Gelar Pengawas</label>
                <input
                  type="text"
                  value={proctorFormName}
                  onChange={(e) => setProctorFormName(e.target.value)}
                  placeholder="e.g. Drs. Supriyanto, M.Pd."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">NIP / NUPTK</label>
                <input
                  type="text"
                  value={proctorFormNip}
                  onChange={(e) => setProctorFormNip(e.target.value)}
                  placeholder="e.g. 19750812 199903 1 004"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Asal Instansi / Sekolah</label>
                <input
                  type="text"
                  value={proctorFormSchool}
                  onChange={(e) => setProctorFormSchool(e.target.value)}
                  placeholder="e.g. SMP Negeri 1 Kemendikbud"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Penugasan Sesi</label>
                  <select
                    value={proctorFormSession}
                    onChange={(e) => setProctorFormSession(parseInt(e.target.value, 10))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>Sesi {num}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Ruang / Lab Ujian</label>
                  <input
                    type="text"
                    value={proctorFormRoom}
                    onChange={(e) => setProctorFormRoom(e.target.value)}
                    placeholder="e.g. Ruang 01 / Lab A"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProctorModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold cursor-pointer"
                >
                  {editingProctor ? 'Simpan Perubahan' : 'Tambah Pengawas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Render Official Kemendikbud Printable Docs Modal */}
      {activeDocModal && (
        <KemendikbudOfficialDocs
          documentType={activeDocModal}
          selectedSessionNumber={activeTabSession}
          schedule={scheduleSessions.find((session) => session.id === selectedScheduleId) || scheduleSessions[activeTabSession - 1] || null}
          participants={participants}
          proctors={proctors}
          reportMeta={reportMeta}
          settings={settings}
          onUpdateSettings={(updated) => setSettings(updated)}
          onClose={() => setActiveDocModal(null)}
        />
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
