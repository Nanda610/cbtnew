import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Video,
  VideoOff,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Search,
  Filter,
  RefreshCw,
  Bell,
  Lock,
  Unlock,
  Maximize2,
  X,
  Send,
  Eye,
  Clock,
  CheckCircle2,
  Trash2,
  LayoutGrid,
  HelpCircle,
  Activity,
  Wifi,
  Zap,
  SlidersHorizontal,
  Tv,
  Building2,
  Server,
  Layers,
  Play,
  Check,
  Key,
  Copy,
} from 'lucide-react';
import { Participant, StudentMonitoringFeed, MonitoringViolationLog, UserAccount, ExamScheduleSession, SessionExecutionStatus, InstitutionSettings, Exam } from '@/src/types/cbt.ts';
import {
  getMonitoringFeeds,
  getMonitoringViolationLogs,
  sendProctorWarning,
  resetParticipantSession,
  lockParticipantForCheating,
  clearMonitoringViolationLogs,
  subscribeToRealtimeSync,
  getGlobalStreamingResolution,
  saveGlobalStreamingResolution,
  StreamingResolutionOption,
  getExamScheduleSessions,
  saveExamScheduleSessions,
  getInstitutionSettings,
  saveInstitutionSettings,
  getExams,
  getRemainingTokenSeconds,
  rotateExamTokenIfExpired,
} from '@/src/lib/storage.ts';
import { subscribeToMonitoringBroadcasts } from '@/src/lib/broadcastSync.ts';

interface ProctorMonitoringRoomProps {
  participants: Participant[];
  loggedInUserAccount?: UserAccount | null;
  onBackToOverview?: () => void;
}

export const ProctorMonitoringRoom: React.FC<ProctorMonitoringRoomProps> = ({
  participants,
  loggedInUserAccount,
  onBackToOverview,
}) => {
  const isLab1User = Boolean(
    loggedInUserAccount?.full_name?.includes('Lab Komputer 1') ||
      loggedInUserAccount?.subject_or_room?.includes('Lab Komputer 1')
  );
  const isLab2User = Boolean(
    loggedInUserAccount?.full_name?.includes('Lab Komputer 2') ||
      loggedInUserAccount?.subject_or_room?.includes('Lab Komputer 2')
  );

  const [selectedRoom, setSelectedRoom] = useState<'LAB_1' | 'LAB_2'>(() => {
    if (isLab2User) return 'LAB_2';
    return 'LAB_1';
  });

  // Strict Room Isolation Security Rule
  const activeRoom = isLab1User ? 'LAB_1' : isLab2User ? 'LAB_2' : selectedRoom;
  const [feeds, setFeeds] = useState<Record<string, StudentMonitoringFeed>>({});
  const [violationLogs, setViolationLogs] = useState<MonitoringViolationLog[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'WARNING' | 'LOCKED' | 'OFFLINE'>('ALL');
  const [gridLayout, setGridLayout] = useState<'AUTO' | '2x2' | '3x3' | '4x4'>('AUTO');
  const [selectedFeed, setSelectedFeed] = useState<StudentMonitoringFeed | null>(null);
  const [isWarningModalOpen, setIsWarningModalOpen] = useState<boolean>(false);
  const [warningTarget, setWarningTarget] = useState<StudentMonitoringFeed | null>(null);
  const [customWarningText, setCustomWarningText] = useState<string>('');
  const [isLogPanelOpen, setIsLogPanelOpen] = useState<boolean>(false);
  const [isStreamingGuideOpen, setIsStreamingGuideOpen] = useState<boolean>(false);
  const [selectedResolution, setSelectedResolution] = useState<StreamingResolutionOption>(() => getGlobalStreamingResolution());
  const [isResolutionMenuOpen, setIsResolutionMenuOpen] = useState<boolean>(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number>(Date.now());
  const [scheduleSessions, setScheduleSessions] = useState<ExamScheduleSession[]>(() => getExamScheduleSessions());
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);

  const [settings, setSettings] = useState<InstitutionSettings>(() => getInstitutionSettings());
  const [exams, setExams] = useState<Exam[]>(() => getExams());
  const [copiedTokenToast, setCopiedTokenToast] = useState<boolean>(false);
  const [tokenRemainingSecs, setTokenRemainingSecs] = useState<number>(() =>
    getRemainingTokenSeconds(getInstitutionSettings())
  );

  useEffect(() => {
    setTokenRemainingSecs(getRemainingTokenSeconds(settings));
    const timer = setInterval(() => {
      const rem = getRemainingTokenSeconds(settings);
      if (rem <= 0) {
        const rotated = rotateExamTokenIfExpired();
        if (rotated) {
          setSettings(rotated);
          setScheduleSessions(getExamScheduleSessions());
        }
        setTokenRemainingSecs(300);
      } else {
        setTokenRemainingSecs(rem);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [settings]);

  const formattedTokenCountdown = `${String(Math.floor(tokenRemainingSecs / 60)).padStart(2, '0')}:${String(
    tokenRemainingSecs % 60
  ).padStart(2, '0')}`;

  // Active running session for this proctor's room
  const activeRunningSession = useMemo(() => {
    const targetRoomName = activeRoom === 'LAB_1' ? 'Lab Komputer 1' : 'Lab Komputer 2';
    const match = scheduleSessions.find(
      (s) => s.status === 'BERJALAN' && (s.room_name.includes(targetRoomName) || (activeRoom === 'LAB_1' ? s.id === 'sesi-1' : s.id === 'sesi-2'))
    ) || scheduleSessions[0];
    return match;
  }, [scheduleSessions, activeRoom]);

  // Selected active subject for this proctor
  const currentActiveSubject = useMemo(() => {
    if (activeRunningSession?.active_subject_id) {
      const found = exams.find((e) => e.id === activeRunningSession.active_subject_id);
      if (found) return found;
    }
    return exams[0];
  }, [activeRunningSession, exams]);

  // Custom Alert & Confirm Modal States (replaces native browser alert & confirm)
  const [accessAlertMsg, setAccessAlertMsg] = useState<string | null>(null);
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

  // Handler: Change active subject for session
  const handleSelectActiveSubject = (examId: string) => {
    const targetExam = exams.find((e) => e.id === examId);
    if (!targetExam || !activeRunningSession) return;

    const updatedSessions = scheduleSessions.map((s) => {
      if (s.id === activeRunningSession.id) {
        return {
          ...s,
          active_subject_id: targetExam.id,
          active_subject_name: targetExam.subject_name,
        };
      }
      return s;
    });

    saveExamScheduleSessions(updatedSessions);
    setScheduleSessions(updatedSessions);
  };

  // Handler: Generate random new token
  const handleGenerateNewToken = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let newToken = '';
    for (let i = 0; i < 6; i++) {
      newToken += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const updatedSettings = {
      ...settings,
      active_exam_token: newToken,
      token_updated_at: new Date().toISOString(),
    };
    saveInstitutionSettings(updatedSettings);
    setSettings(updatedSettings);

    if (activeRunningSession) {
      const updatedSessions = scheduleSessions.map((s) => {
        if (s.id === activeRunningSession.id) {
          return { ...s, session_token: newToken };
        }
        return s;
      });
      saveExamScheduleSessions(updatedSessions);
      setScheduleSessions(updatedSessions);
    }
  };

  // Handler: Copy token
  const handleCopyToken = (tok: string) => {
    navigator.clipboard.writeText(tok);
    setCopiedTokenToast(true);
    setTimeout(() => setCopiedTokenToast(false), 2500);
  };

  const handleResolutionChange = useCallback((res: StreamingResolutionOption) => {
    setSelectedResolution(res);
    saveGlobalStreamingResolution(res);
  }, []);

  // Quick preset warning templates
  const PRESET_WARNINGS = [
    'Peringatan Pengawas: Harap tetap menghadap lurus ke layar kamera monitor!',
    'Peringatan Pengawas: Wajah Anda tidak terlihat di kamera. Harap posisikan duduk tegak!',
    'Peringatan: Dilarang menoleh ke samping atau berbicara selama ujian!',
    'Perhatian: Pastikan pencahayaan cukup dan wajah berada di dalam bingkai!',
  ];

  // Refresh feeds and logs from storage & backend API
  const refreshData = useCallback(() => {
    // 1. Storage feeds
    const localFeeds = getMonitoringFeeds();
    const localLogs = getMonitoringViolationLogs();

    // 2. Try fetching from server relay as well to merge
    fetch('/api/monitoring/feeds')
      .then((res) => res.json())
      .then((data) => {
        if (data?.feeds) {
          setFeeds((prev) => ({
            ...prev,
            ...localFeeds,
            ...data.feeds,
          }));
        } else {
          setFeeds(localFeeds);
        }
      })
      .catch(() => {
        setFeeds(localFeeds);
      });

    setViolationLogs(localLogs);
    setLastRefreshedAt(Date.now());
  }, []);

  // Adaptive background polling: reduce polling to 12s when tab is hidden, 5s when active
  useEffect(() => {
    refreshData();
    let intervalId: NodeJS.Timeout | null = null;

    const setupInterval = () => {
      if (intervalId) clearInterval(intervalId);
      const isHidden = typeof document !== 'undefined' && document.hidden;
      const pollDelay = isHidden ? 12000 : 5000;
      intervalId = setInterval(refreshData, pollDelay);
    };

    setupInterval();

    const handleVisibility = () => {
      if (typeof document === 'undefined') return;
      if (!document.hidden) {
        refreshData();
      }
      setupInterval();
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshData]);

  // Subscribe to real-time events from server & storage
  useEffect(() => {
    const unsubscribe = subscribeToRealtimeSync((type) => {
      if (type === 'monitoring_feed') {
        const localFeeds = getMonitoringFeeds();
        setFeeds((prev) => ({ ...prev, ...localFeeds }));
      } else if (type === 'monitoring_logs' || type === 'all') {
        refreshData();
      }
    });
    return () => unsubscribe();
  }, [refreshData]);

  // High-performance batched feed synchronization via BroadcastChannel API
  // Merges incoming student camera snapshots within 120ms to eliminate React virtual DOM thrashing
  useEffect(() => {
    let pendingUpdates: Record<string, StudentMonitoringFeed> = {};
    let debounceTimer: NodeJS.Timeout | null = null;
    let animFrameId: number | null = null;

    const commitBatch = () => {
      const keys = Object.keys(pendingUpdates);
      if (keys.length === 0) return;
      const batch = { ...pendingUpdates };
      pendingUpdates = {};

      setFeeds((prev) => {
        const next = { ...prev };
        for (const id of keys) {
          next[id] = {
            ...(prev[id] || {}),
            ...batch[id],
            last_heartbeat: Date.now(),
          };
        }
        return next;
      });
    };

    const unsubscribeBroadcast = subscribeToMonitoringBroadcasts((feed) => {
      pendingUpdates[feed.participant_id] = feed;

      if (!debounceTimer) {
        debounceTimer = setTimeout(() => {
          debounceTimer = null;
          animFrameId = requestAnimationFrame(commitBatch);
        }, 120);
      }
    });

    return () => {
      unsubscribeBroadcast();
      if (debounceTimer) clearTimeout(debounceTimer);
      if (animFrameId) cancelAnimationFrame(animFrameId);
    };
  }, []);

  // Merge registered participants with active monitoring feeds
  const combinedList = useMemo(() => {
    const list: Array<
      StudentMonitoringFeed & {
        registeredParticipant?: Participant;
        isOnline: boolean;
      }
    > = [];

    // Map feeds by participant_id or participant_number
    const processedIds = new Set<string>();

    // First process active feeds
    Object.values(feeds).forEach((feed) => {
      processedIds.add(feed.participant_id);
      const matchedParticipant = participants.find(
        (p) => p.id === feed.participant_id || p.exam_number === feed.participant_number
      );
      const isOnline = Date.now() - feed.last_heartbeat < 25000; // active within 25s

      list.push({
        ...feed,
        registeredParticipant: matchedParticipant,
        isOnline,
      });
    });

    // Also include participants who don't have an active feed yet
    participants.forEach((p) => {
      if (!processedIds.has(p.id)) {
        list.push({
          participant_id: p.id,
          participant_name: p.full_name,
          participant_number: p.exam_number,
          exam_id: '',
          camera_active: false,
          last_heartbeat: 0,
          face_status: 'NORMAL',
          current_question: 1,
          total_questions: 1,
          answered_count: 0,
          remaining_seconds: 0,
          violation_count: 0,
          registeredParticipant: p,
          isOnline: false,
          is_locked_cheating: p.status === 'TERKUNCI_CURANG',
        });
      }
    });

    return list;
  }, [feeds, participants]);

  // Filter and search by room/session
  const filteredList = useMemo(() => {
    return combinedList.filter((item, idx) => {
      // Room / Session Filter logic
      const pSession = item.registeredParticipant?.session_id;
      const isSesi2 =
        pSession === 'sesi-2' ||
        pSession?.toLowerCase().includes('sesi 2') ||
        pSession?.toLowerCase().includes('sesi-2') ||
        (pSession === undefined && idx % 2 === 1);

      if (activeRoom === 'LAB_1') {
        if (pSession === 'sesi-2' || (pSession === undefined && idx % 2 === 1)) return false;
      } else if (activeRoom === 'LAB_2') {
        if (pSession === 'sesi-1' || (pSession === undefined && idx % 2 === 0)) return false;
      }

      // Search
      const matchSearch =
        item.participant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.participant_number.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchSearch) return false;

      // Status Filter
      if (statusFilter === 'WARNING') {
        return item.face_status === 'LOOKING_AWAY' || item.face_status === 'NO_FACE';
      }
      if (statusFilter === 'LOCKED') {
        return item.is_locked_cheating || item.registeredParticipant?.status === 'TERKUNCI_CURANG';
      }
      if (statusFilter === 'OFFLINE') {
        return !item.isOnline || !item.camera_active;
      }
      return true;
    });
  }, [combinedList, searchQuery, statusFilter, activeRoom]);

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = combinedList.length;
    const online = combinedList.filter((i) => i.isOnline && i.camera_active).length;
    const warning = combinedList.filter(
      (i) => i.isOnline && (i.face_status === 'LOOKING_AWAY' || i.face_status === 'NO_FACE')
    ).length;
    const locked = combinedList.filter(
      (i) => i.is_locked_cheating || i.registeredParticipant?.status === 'TERKUNCI_CURANG'
    ).length;
    const normal = combinedList.filter((i) => i.isOnline && i.face_status === 'NORMAL').length;
    return { total, online, warning, locked, normal };
  }, [combinedList]);

  // Handle Send Warning
  const handleOpenWarning = (target: StudentMonitoringFeed) => {
    setWarningTarget(target);
    setCustomWarningText('');
    setIsWarningModalOpen(true);
  };

  const handleSendWarning = (textToSend?: string) => {
    const msg = textToSend || customWarningText;
    if (!warningTarget || !msg.trim()) return;

    sendProctorWarning(warningTarget.participant_id, msg.trim());

    // Also send to backend relay
    fetch('/api/monitoring/warn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participant_id: warningTarget.participant_id,
        message: msg.trim(),
      }),
    }).catch(() => {});

    setIsWarningModalOpen(false);
    setWarningTarget(null);
    setCustomWarningText('');
    refreshData();
  };

  // Handle Unlock Cheating Student
  const handleUnlockStudent = (participantId: string) => {
    resetParticipantSession(participantId);
    refreshData();
  };

  // Handle Clear Logs
  const handleClearLogs = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Bersihkan Riwayat Pelanggaran',
      message: 'Bersihkan semua catatan riwayat pelanggaran monitoring?',
      onConfirm: () => {
        clearMonitoringViolationLogs();
        setViolationLogs([]);
      },
    });
  };

  // Grid style class
  const gridClass = useMemo(() => {
    if (gridLayout === '2x2') return 'grid-cols-1 sm:grid-cols-2';
    if (gridLayout === '3x3') return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    if (gridLayout === '4x4') return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
    return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
  }, [gridLayout]);

  return (
    <div className="space-y-5 text-slate-100">
      {/* Top Header & CCTV Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Ruang Monitoring CCTV Proktor
                </h2>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-mono text-emerald-400 font-semibold uppercase">
                  Live Streaming
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Pengawasan visual multi-kamera siswa secara real-time dengan deteksi orientasi wajah
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Switcher Ruang Pengawas - Enforce strict room rules */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  if (isLab2User) {
                    setAccessAlertMsg('HAK AKSES DIBATASI: Anda terdaftar sebagai Pengawas Lab Komputer 2. Anda tidak diizinkan mengakses Ruang Monitoring Lab Komputer 1.');
                    return;
                  }
                  setSelectedRoom('LAB_1');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeRoom === 'LAB_1'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : isLab2User
                    ? 'text-slate-600 cursor-not-allowed opacity-50 bg-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 cursor-pointer'
                }`}
                title={
                  isLab2User
                    ? 'Dibatasi: Pengawas Lab 2 tidak diizinkan mengakses Monitoring Lab 1'
                    : 'Akses Pengawas Lab Komputer 1 (Monitoring Ujian Sesi 1)'
                }
              >
                <Building2 className="w-3.5 h-3.5 text-cyan-300" />
                <span>Pengawas Lab Komputer 1</span>
                {isLab2User ? (
                  <span className="px-1.5 py-0.2 text-[9px] bg-rose-500/20 text-rose-400 rounded border border-rose-500/30 font-mono flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" /> Dibatasi
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 text-[9px] bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30 font-mono">
                    Sesi 1
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isLab1User) {
                    setAccessAlertMsg('HAK AKSES DIBATASI: Anda terdaftar sebagai Pengawas Lab Komputer 1. Anda tidak diizinkan mengakses Ruang Monitoring Lab Komputer 2.');
                    return;
                  }
                  setSelectedRoom('LAB_2');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeRoom === 'LAB_2'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : isLab1User
                    ? 'text-slate-600 cursor-not-allowed opacity-50 bg-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 cursor-pointer'
                }`}
                title={
                  isLab1User
                    ? 'Dibatasi: Pengawas Lab 1 tidak diizinkan mengakses Monitoring Lab 2'
                    : 'Akses Pengawas Lab Komputer 2 (Monitoring Ujian Sesi 2)'
                }
              >
                <Server className="w-3.5 h-3.5 text-indigo-300" />
                <span>Pengawas Lab Komputer 2</span>
                {isLab1User ? (
                  <span className="px-1.5 py-0.2 text-[9px] bg-rose-500/20 text-rose-400 rounded border border-rose-500/30 font-mono flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" /> Dibatasi
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 text-[9px] bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30 font-mono">
                    Sesi 2
                  </span>
                )}
              </button>
            </div>

            {/* Menu Pengaturan Resolusi Video Streaming CCTV */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsResolutionMenuOpen(!isResolutionMenuOpen)}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 rounded-xl text-xs font-semibold text-cyan-300 transition-colors cursor-pointer shadow-sm"
                title="Atur Resolusi Streaming Video CCTV Pengawasan"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Resolusi: <strong className="font-mono text-white bg-cyan-500/20 px-1.5 py-0.5 rounded border border-cyan-500/30">{selectedResolution}</strong></span>
              </button>

              {isResolutionMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Tv className="w-4 h-4 text-cyan-400" />
                      <span>Menu Resolusi Video Streaming</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsResolutionMenuOpen(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">
                    Atur resolusi tangkapan kamera siswa secara terpusat untuk menyesuaikan kecepatan bandwidth internet lab sekolah:
                  </p>

                  <div className="space-y-1.5">
                    {[
                      {
                        id: '144p',
                        label: '144p Super Hemat (Disarankan)',
                        desc: '256x144, 8 FPS (~12 KB/s per siswa) - Tanpa lag untuk 30+ kamera',
                        color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
                      },
                      {
                        id: '240p',
                        label: '240p Hemat Bandwidth',
                        desc: '426x240, 10 FPS (~25 KB/s per siswa) - Cukup jelas & gerakan lancar',
                        color: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300',
                      },
                      {
                        id: '360p',
                        label: '360p SD Standar',
                        desc: '640x360, 10 FPS (~45 KB/s per siswa) - Ketajaman wajah standar',
                        color: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
                      },
                      {
                        id: '480p',
                        label: '480p HQ Tinggi',
                        desc: '854x480, 12 FPS (~90 KB/s per siswa) - Kualitas tinggi (membutuhkan koneksi cepat)',
                        color: 'border-purple-500/50 bg-purple-500/10 text-purple-300',
                      },
                      {
                        id: 'AUTO',
                        label: 'AUTO (Adaptif Otomatis)',
                        desc: 'Penyesuaian otomatis berdasarkan latensi & kestabilan jaringan siswa',
                        color: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          handleResolutionChange(opt.id as StreamingResolutionOption);
                          setIsResolutionMenuOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                          selectedResolution === opt.id
                            ? opt.color + ' font-semibold shadow-sm'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{opt.label}</span>
                          {selectedResolution === opt.id && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setScheduleSessions(getExamScheduleSessions());
                setIsScheduleModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-950/80 hover:bg-indigo-900/90 border border-indigo-500/50 rounded-xl text-xs font-semibold text-indigo-300 transition-colors cursor-pointer shadow-sm"
              title="Atur & Lihat Jadwal Sesi Ujian"
            >
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Jadwal Sesi Ujian</span>
            </button>

            <button
              type="button"
              onClick={() => setIsStreamingGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl text-xs font-semibold text-amber-300 transition-colors cursor-pointer"
              title="Saran & Solusi Atasi Video Lag / Patah-patah"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Solusi Lag Streaming</span>
            </button>

            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              title="Perbarui Feed"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setIsLogPanelOpen(!isLogPanelOpen)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isLogPanelOpen
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-rose-400" />
              <span>Log Pelanggaran</span>
              {violationLogs.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-mono font-bold">
                  {violationLogs.length}
                </span>
              )}
            </button>

            {onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              >
                Kembali ke Overview
              </button>
            )}
          </div>
        </div>

        {/* PANEL CONTROL: MATA PELAJARAN AKTIF PROKTOR & TOKEN DENGAN SYNC OTOMATIS */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-indigo-500/50 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
            {/* Subject Selector Column */}
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-indigo-300 font-mono text-[11px] font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Mata Pelajaran Aktif Ujian (Proctor Session Control)</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-md text-[10px] border border-emerald-500/40 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  SESI BERJALAN
                </span>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative min-w-[260px]">
                  <select
                    value={currentActiveSubject?.id || ''}
                    onChange={(e) => handleSelectActiveSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-indigo-500/60 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none cursor-pointer shadow-inner"
                  >
                    {exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.subject_name} ({ex.title} - {ex.duration_minutes} Mnt)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className="text-slate-400">Sesi Ujian:</span>
                  <span className="px-2.5 py-1 bg-cyan-950 text-cyan-300 rounded-lg border border-cyan-800 font-mono font-bold">
                    {activeRunningSession?.session_name || 'Sesi 1 (Pagi)'}
                  </span>
                  <span className="text-slate-400">Ruang:</span>
                  <span className="px-2.5 py-1 bg-slate-950 text-slate-300 rounded-lg border border-slate-800 font-mono">
                    {activeRunningSession?.room_name || 'Lab Komputer 1'}
                  </span>
                </div>
              </div>
            </div>

            {/* Token Control Column */}
            <div className="flex items-center gap-3 bg-slate-950/90 border border-indigo-500/60 p-3.5 rounded-2xl shrink-0 shadow-xl">
              <div className="space-y-1">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-cyan-400" />
                  <span>TOKEN UJIAN AKTIF (AUTO 5 MENIT • {formattedTokenCountdown}):</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xl font-black text-amber-300 tracking-widest bg-amber-500/10 px-3.5 py-1 rounded-xl border border-amber-500/40">
                    {settings.active_exam_token || activeRunningSession?.session_token || 'TKA26'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyToken(settings.active_exam_token || activeRunningSession?.session_token || 'TKA26')}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-bold shadow-md"
                    title="Salin Token Ujian"
                  >
                    {copiedTokenToast ? (
                      <Check className="w-4 h-4 text-emerald-300" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedTokenToast ? 'Tersalin!' : 'Salin Token'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateNewToken}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold border border-slate-700"
                    title="Buat Token Acak Baru"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Acak Baru</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between">
            <span className="text-slate-400 font-medium">Total Siswa Terdaftar</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-bold font-mono text-white tabular-nums">
                {metrics.total}
              </span>
              <span className="text-[11px] text-slate-500">peserta</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Kamera Online
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
                {metrics.online}
              </span>
              <span className="text-[11px] text-emerald-500/80">terhubung</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              Wajah Normal
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-bold font-mono text-cyan-300 tabular-nums">
                {metrics.normal}
              </span>
              <span className="text-[11px] text-cyan-500/80">fokus</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Peringatan Wajah
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-bold font-mono text-amber-400 tabular-nums">
                {metrics.warning}
              </span>
              <span className="text-[11px] text-amber-500/80">menoleh/hilang</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between col-span-2 sm:col-span-1">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-rose-400" />
              Terkunci Curang
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-bold font-mono text-rose-400 tabular-nums">
                {metrics.locked}
              </span>
              <span className="text-[11px] text-rose-500/80">terkunci</span>
            </div>
          </div>
        </div>

        {/* Filters & Grid Layout Selector */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama / nomor peserta..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none transition-colors"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Semua ({combinedList.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('WARNING')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === 'WARNING'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Peringatan ({metrics.warning})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('LOCKED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === 'LOCKED'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Terkunci ({metrics.locked})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('OFFLINE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === 'OFFLINE'
                  ? 'bg-slate-700 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Offline / Tanpa Kamera
            </button>
          </div>

          {/* Grid Layout Toggle */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setGridLayout('2x2')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                gridLayout === '2x2' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Layout 2 Kolom"
            >
              2x2
            </button>
            <button
              type="button"
              onClick={() => setGridLayout('3x3')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                gridLayout === '3x3' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Layout 3 Kolom"
            >
              3x3
            </button>
            <button
              type="button"
              onClick={() => setGridLayout('4x4')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                gridLayout === '4x4' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Layout 4 Kolom"
            >
              4x4
            </button>
          </div>
        </div>
      </div>



      {/* Main CCTV Grid Area (Component 2) - Akses Monitoring Ujian Real-time Sesi 1 & Sesi 2 */}
      <div className="grid gap-4.5">
        {/* Session & Room Active Indicator Banner */}
        <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold shadow-sm ${
          activeRoom === 'LAB_2'
            ? 'bg-indigo-950/70 border-indigo-500/40 text-indigo-300'
            : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
        }`}>
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <span>
              {activeRoom === 'LAB_2'
                ? 'Monitoring Aktif: Pengawas Ruang Lab Komputer 2 — Ujian Shift Sesi 2'
                : 'Monitoring Aktif: Pengawas Ruang Lab Komputer 1 — Ujian Shift Sesi 1'}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isLab1User ? (
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] flex items-center gap-1 font-bold">
                <Lock className="w-3 h-3 text-emerald-400" /> Terkunci Khusus Akses Lab 1
              </span>
            ) : isLab2User ? (
              <span className="px-2.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-[10px] flex items-center gap-1 font-bold">
                <Lock className="w-3 h-3 text-indigo-400" /> Terkunci Khusus Akses Lab 2
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10px] flex items-center gap-1 fabric font-bold">
                🛡️ Hak Akses Admin Multilab
              </span>
            )}
            <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 font-bold">
              {filteredList.length} Kamera Terhubung
            </span>
          </div>
        </div>
          {filteredList.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-3">
              <VideoOff className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-sm font-semibold text-slate-300">
                Tidak ada feed siswa yang sesuai dengan filter
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Periksa kata kunci pencarian atau ganti filter status untuk melihat seluruh peserta ujian.
              </p>
            </div>
          ) : (
            <div className={`grid ${gridClass} gap-4`}>
              {filteredList.map((item) => {
                const isLocked =
                  item.is_locked_cheating || item.registeredParticipant?.status === 'TERKUNCI_CURANG';
                const isWarning =
                  item.isOnline && (item.face_status === 'LOOKING_AWAY' || item.face_status === 'NO_FACE');

                return (
                  <div
                    key={item.participant_id}
                    className={`bg-slate-900 rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col shadow-lg relative group ${
                      isLocked
                        ? 'border-rose-500 shadow-rose-500/10'
                        : isWarning
                        ? 'border-amber-500 shadow-amber-500/10'
                        : item.isOnline && item.camera_active
                        ? 'border-slate-800 hover:border-cyan-500/60'
                        : 'border-slate-800/80 opacity-75'
                    }`}
                  >
                    {/* Top Bar of CCTV Tile */}
                    <div className="bg-slate-950/80 px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
                      <div className="truncate flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.isOnline && item.camera_active
                              ? 'bg-emerald-500 animate-pulse'
                              : item.isOnline
                              ? 'bg-amber-500'
                              : 'bg-slate-600'
                          }`}
                        />
                        <span className="font-bold text-white truncate text-xs">
                          {item.participant_name}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-2">
                        {item.participant_number}
                      </span>
                    </div>

                    {/* Video Snapshot Feed Container */}
                    <div className="relative aspect-video w-full bg-slate-950 overflow-hidden flex items-center justify-center">
                      {item.last_snapshot_url && item.isOnline ? (
                        <img
                          src={item.last_snapshot_url}
                          alt={`CCTV ${item.participant_name}`}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover transform scale-x-[-1] will-change-transform transform-gpu transition-opacity duration-150"
                        />
                      ) : item.isOnline && item.camera_active ? (
                        <div className="flex flex-col items-center justify-center gap-1 text-slate-500">
                          <Video className="w-6 h-6 animate-pulse text-cyan-400" />
                          <span className="text-[10px] text-slate-400">Menghubungkan stream...</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 text-slate-600 p-4 text-center">
                          <VideoOff className="w-7 h-7 text-slate-600" />
                          <span className="text-[11px] text-slate-400 font-medium">
                            {item.isOnline ? 'Kamera Belum Diaktifkan' : 'Siswa Belum Masuk Ujian'}
                          </span>
                        </div>
                      )}

                      {/* Corner Crosshairs */}
                      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-white/30 pointer-events-none" />
                      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-white/30 pointer-events-none" />
                      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-white/30 pointer-events-none" />
                      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-white/30 pointer-events-none" />

                      {/* Status Badge Tag */}
                      <div className="absolute top-2 left-2 flex items-center gap-1">
                        {isLocked ? (
                          <span className="bg-rose-950/80 border border-rose-500 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                            <Lock className="w-2.5 h-2.5" />
                            TERKUNCI CURANG
                          </span>
                        ) : item.face_status === 'LOOKING_AWAY' && item.isOnline ? (
                          <span className="bg-amber-950/80 border border-amber-500 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md animate-pulse">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            MENOLEH DARI LAYAR
                          </span>
                        ) : item.face_status === 'NO_FACE' && item.isOnline ? (
                          <span className="bg-rose-950/80 border border-rose-500 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md animate-pulse">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            WAJAH TIDAK TERLIHAT
                          </span>
                        ) : item.isOnline && item.camera_active ? (
                          <span className="bg-slate-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {item.face_status_message?.includes('Verifikasi') ? 'VERIFIKASI KAMERA' : 'WAJAH NORMAL'}
                          </span>
                        ) : null}
                      </div>

                      {/* Network Diagnostic & Quality Indicator Pill */}
                      {item.isOnline && item.camera_active && (
                        <div className="absolute top-2 right-2 bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-lg px-2 py-1 text-[9px] font-mono text-emerald-400 flex items-center gap-1.5 shadow-md">
                          <span className={`w-1.5 h-1.5 rounded-full ${item.is_ultra_low ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
                          <span className="font-bold text-slate-200">
                            {item.is_ultra_low ? '108p Ultra' : '144p (8 FPS)'}
                          </span>
                          <span className="text-slate-600">|</span>
                          <span className={item.network_quality === 'POOR' ? 'text-rose-400 font-bold' : item.network_quality === 'FAIR' ? 'text-amber-300' : 'text-emerald-400'}>
                            {item.latency_ms ? `${item.latency_ms}ms` : Date.now() - item.last_heartbeat < 2500 ? '<100ms' : `${Math.round((Date.now() - item.last_heartbeat) / 1000)}s`}
                          </span>
                        </div>
                      )}

                      {/* Quick Expand Button Hover */}
                      <button
                        type="button"
                        onClick={() => setSelectedFeed(item)}
                        className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
                        title="Perbesar Feed Siswa"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Tile Bottom Info & Action Buttons */}
                    <div className="p-3 bg-slate-900/90 flex flex-col gap-2.5 flex-1 justify-between text-xs">
                      {/* Exam Progress Row */}
                      <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                        <div className="flex items-center gap-1">
                          <span>Soal #{item.current_question || 1}</span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-300 font-semibold font-mono">
                            {item.answered_count || 0}/{item.total_questions || 1}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 font-mono text-slate-300 tabular-nums">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>
                            {Math.floor((item.remaining_seconds || 0) / 60)}m{' '}
                            {(item.remaining_seconds || 0) % 60}s
                          </span>
                        </div>
                      </div>

                      {/* Active Warning Notice if any */}
                      {item.proctor_warning_message && (
                        <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-1.5 text-[10px] text-rose-300 truncate">
                          <span className="font-bold">Teguran Aktif: </span>
                          {item.proctor_warning_message}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleOpenWarning(item)}
                          className="flex-1 py-1.5 px-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          title="Kirim Teguran ke Siswa"
                        >
                          <Bell className="w-3 h-3" />
                          Tegur
                        </button>

                        {isLocked ? (
                          <button
                            type="button"
                            onClick={() => handleUnlockStudent(item.participant_id)}
                            className="flex-1 py-1.5 px-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-md shadow-emerald-600/20"
                            title="Buka Kunci Akun Siswa (Reset Sesi)"
                          >
                            <Unlock className="w-3 h-3" />
                            Buka Kunci
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmModal({
                                isOpen: true,
                                title: 'Kunci Akun Siswa',
                                message: `Kunci akun ${item.participant_name} karena indikasi kecurangan?`,
                                onConfirm: () => {
                                  lockParticipantForCheating(item.participant_id, 'Dikunci langsung oleh Proktor via Ruang Monitoring CCTV');
                                  refreshData();
                                },
                              });
                            }}
                            className="py-1.5 px-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            title="Kunci Siswa (Curang)"
                          >
                            <Lock className="w-3 h-3" />
                            Kunci
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedFeed(item)}
                          className="py-1.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          title="Perbesar Layar CCTV"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      {isLogPanelOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Log Riwayat Pelanggaran</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsLogPanelOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {violationLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                Belum ada insiden pelanggaran yang tercatat selama sesi monitoring ini.
              </div>
            ) : (
              violationLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{log.participant_name}</span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="text-[11px] text-amber-300 font-medium">
                    {log.description}
                  </p>

                  <div className="text-[10px] text-slate-500 font-mono">
                    No: {log.participant_number} · Tipe: {log.violation_type}
                  </div>
                </div>
              ))
            )}
          </div>

          {violationLogs.length > 0 && (
            <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <span className="text-xs text-slate-400">{violationLogs.length} catatan total</span>
              <button
                type="button"
                onClick={handleClearLogs}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Semua Log
              </button>
            </div>
          )}
        </div>
      )}

      {/* Warning Modal (Tegur Siswa) */}
      {isWarningModalOpen && warningTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Kirim Teguran ke Siswa
                  </h3>
                  <p className="text-xs text-slate-400">
                    {warningTarget.participant_name} ({warningTarget.participant_number})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsWarningModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Pilih Pesan Cepat:</label>
              <div className="space-y-1.5">
                {PRESET_WARNINGS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendWarning(preset)}
                    className="w-full text-left p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-200 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-slate-300">Atau Tulis Pesan Kustom:</label>
              <textarea
                value={customWarningText}
                onChange={(e) => setCustomWarningText(e.target.value)}
                placeholder="Tulis instruksi khusus yang akan langsung muncul di monitor siswa..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none resize-none h-20"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsWarningModalOpen(false)}
                className="px-4 py-2 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleSendWarning()}
                disabled={!customWarningText.trim()}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  customWarningText.trim()
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                Kirim Peringatan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail / Full-View Modal Inspector */}
      {selectedFeed && (() => {
        const liveSelectedFeed = feeds[selectedFeed.participant_id] || selectedFeed;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-4 text-white">
              <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Feed CCTV: {liveSelectedFeed.participant_name}</span>
                    <span className="text-xs font-mono text-slate-400">
                      ({liveSelectedFeed.participant_number})
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Status: {liveSelectedFeed.face_status_message || 'Normal'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFeed(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Large Snapshot / Feed */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner">
                {liveSelectedFeed.last_snapshot_url ? (
                  <img
                    src={liveSelectedFeed.last_snapshot_url}
                    alt={liveSelectedFeed.participant_name}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover transform scale-x-[-1] will-change-transform transform-gpu"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <VideoOff className="w-10 h-10" />
                    <span className="text-xs">Tidak ada frame video aktif</span>
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-slate-950/85 backdrop-blur-sm border border-slate-700/80 rounded px-2 py-0.5 text-[10px] font-mono text-emerald-400 flex items-center gap-1 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>LIVE</span>
                </div>
              </div>

              {/* Metrics Breakdown */}
              <div className="grid grid-cols-3 gap-3 text-xs bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div>
                  <span className="text-slate-400">Soal Dikerjakan:</span>
                  <p className="font-bold text-white text-sm font-mono mt-0.5">
                    #{liveSelectedFeed.current_question || 1} ({liveSelectedFeed.answered_count || 0}/
                    {liveSelectedFeed.total_questions || 1})
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Sisa Waktu:</span>
                  <p className="font-bold text-white text-sm font-mono mt-0.5">
                    {Math.floor((liveSelectedFeed.remaining_seconds || 0) / 60)} menit
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Jumlah Pelanggaran:</span>
                  <p className="font-bold text-rose-400 text-sm font-mono mt-0.5">
                    {liveSelectedFeed.violation_count || 0} kali
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFeed(null);
                    handleOpenWarning(liveSelectedFeed);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-amber-600/20"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Tegur Siswa Ini
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeed(null)}
                  className="px-4 py-2 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Solusi Lag Streaming & Troubleshooting Guide Modal */}
      {isStreamingGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-5 text-white max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Panduan & Solusi Atasi Streaming Lag / Patah-patah
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Rekomendasi optimasi jaringan, bitrate, dan performa peramban untuk pengawasan CBT
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStreamingGuideOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Configuration Summary */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                <span className="text-slate-400 font-semibold">Pengaturan Aktif Streaming:</span>
                <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  256x144 (144p) @ 8 FPS (JPEG 0.35)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Kualitas video telah diturunkan ke resolusi **144p (256x144 8 FPS)** dengan kompresi JPEG 0.35. Format ultra-ringan ini menghemat bandwidth hingga **92%** dibanding resolusi HD standar (hanya ~12-15 KB/s per siswa).
              </p>
            </div>

            {/* Actionable Advice Cards */}
            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider text-amber-400">
                Saran Apabila Video Masih Mengalami Lag atau Delay:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span>1. Fitur Auto-Fallback Ultra Rendah</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Sistem CBT secara otomatis menurunkan resolusi ke **192x108 4 FPS** (JPEG 0.20) apabila latensi jaringan siswa melonjak di atas 800ms, dan otomatis pulih saat internet stabil kembali.
                  </p>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <LayoutGrid className="w-4 h-4 text-indigo-400" />
                    <span>2. Sesuaikan Layout Grid Monitor</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Jika memantau &gt;30 peserta di komputer spec standar, ubah layout dari <strong>4x4</strong> menjadi <strong>2x2 atau 3x3</strong> untuk mengurangi beban komputasi GPU/Canvas browser.
                  </p>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span>3. Periksa Kuota Upload Internet</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Pastikan bandwidth upload Wi-Fi lab minimal <strong>1 Mbps untuk setiap 10 siswa aktif</strong>. Jaringan seluler 4G/Wi-Fi 5GHz disarankan dibanding 2.4GHz yang padat frekuensi.
                  </p>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <Activity className="w-4 h-4 text-rose-400" />
                    <span>4. Tutup Aplikasi Latar Belakang</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Himbau siswa untuk menutup tab browser lain, aplikasi Zoom/Teams, WhatsApp Web, atau streaming video di latar belakang PC/Laptop mereka.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setIsStreamingGuideOpen(false)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-lg shadow-indigo-600/20"
              >
                Paham &amp; Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Jadwal Sesi Ujian */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white text-base">Jadwal &amp; Status Sesi Ujian (Shift)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Pantau dan aktifkan jadwal sesi ujian untuk mengatur jalannya asesmen secara terstruktur.
            </p>

            <div className="space-y-3">
              {scheduleSessions.map((sess) => {
                const isRunning = sess.status === 'BERJALAN';
                const isReady = sess.status === 'SIAP';
                return (
                  <div
                    key={sess.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isRunning
                        ? 'bg-cyan-950/40 border-cyan-500/80'
                        : isReady
                        ? 'bg-slate-950 border-slate-800'
                        : 'bg-slate-950/60 border-slate-800/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                          {sess.session_code}
                        </span>
                        <h4 className="font-bold text-white text-sm">{sess.session_name}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                            isRunning
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/80 animate-pulse'
                              : isReady
                              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                              : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}
                        >
                          {sess.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400 font-mono flex-wrap pt-1">
                        <span>⏰ {sess.start_time} - {sess.end_time} WIB</span>
                        <span>🏢 {sess.room_name}</span>
                        <span className="text-cyan-300 font-bold">🔑 Token: {sess.session_token || 'TKA26'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = scheduleSessions.map((s) => (s.id === sess.id ? { ...s, status: 'BERJALAN' as SessionExecutionStatus } : s));
                          saveExamScheduleSessions(updated);
                          setScheduleSessions(updated);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                          isRunning ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-emerald-950 text-slate-300 hover:text-emerald-300'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" /> Jalankan
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = scheduleSessions.map((s) => (s.id === sess.id ? { ...s, status: 'SIAP' as SessionExecutionStatus } : s));
                          saveExamScheduleSessions(updated);
                          setScheduleSessions(updated);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isReady ? 'bg-cyan-600 text-white' : 'bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300'
                        }`}
                      >
                        Set Siap
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Tutup Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Access Restriction Notice */}
      {accessAlertMsg && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Akses Dibatasi Proktor</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{accessAlertMsg}</p>
            <button
              type="button"
              onClick={() => setAccessAlertMsg(null)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Modal: Custom Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{confirmModal.title}</h3>
                <p className="text-xs text-slate-400">Peringatan Proktor</p>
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
                Oke, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
