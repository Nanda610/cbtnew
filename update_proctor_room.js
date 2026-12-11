import fs from 'fs';

const filePath = 'src/components/admin/ProctorMonitoringRoom.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Ensure lucide-react imports include BookOpen, Copy, Sparkles
if (!content.includes('BookOpen,')) {
  content = content.replace(
    "  Key,\n} from 'lucide-react';",
    "  Key,\n  BookOpen,\n  Copy,\n  Sparkles,\n} from 'lucide-react';"
  );
}

// 2. Ensure storage imports include getInstitutionSettings, saveInstitutionSettings, getExams
if (!content.includes('getInstitutionSettings')) {
  content = content.replace(
    "  saveExamScheduleSessions,\n} from '@/src/lib/storage.ts';",
    "  saveExamScheduleSessions,\n  getInstitutionSettings,\n  saveInstitutionSettings,\n  getExams,\n} from '@/src/lib/storage.ts';"
  );
}

// 3. Ensure types imports include Exam, InstitutionSettings
if (!content.includes('InstitutionSettings')) {
  content = content.replace(
    "import { Participant, StudentMonitoringFeed, MonitoringViolationLog, UserAccount, ExamScheduleSession, SessionExecutionStatus } from '@/src/types/cbt.ts';",
    "import { Participant, StudentMonitoringFeed, MonitoringViolationLog, UserAccount, ExamScheduleSession, SessionExecutionStatus, InstitutionSettings, Exam } from '@/src/types/cbt.ts';"
  );
}

// 4. Add state logic for settings, exams, active subject, and token handling
const stateAnchor = "  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);";
const newStateCode = `  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);

  const [settings, setSettings] = useState<InstitutionSettings>(() => getInstitutionSettings());
  const [exams, setExams] = useState<Exam[]>(() => getExams());
  const [copiedTokenToast, setCopiedTokenToast] = useState<boolean>(false);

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
  };`;

if (!content.includes('activeRunningSession')) {
  content = content.replace(stateAnchor, newStateCode);
}

// 5. Insert Panel Control component right before Live Metrics Strip
const metricsAnchor = "{/* Live Metrics Strip */}";
const panelComponent = `{/* PANEL CONTROL: MATA PELAJARAN AKTIF PROKTOR & TOKEN DENGAN SYNC OTOMATIS */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-indigo-500/50 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
            {/* Subject Selector Column */}
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-indigo-300 font-mono text-[11px] font-bold uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-cyan-400" />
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
                  <span>TOKEN UJIAN AKTIF:</span>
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

        ` + metricsAnchor;

if (!content.includes('PANEL CONTROL: MATA PELAJARAN AKTIF PROKTOR')) {
  content = content.replace(metricsAnchor, panelComponent);
}

fs.writeFileSync(filePath, content);
console.log('ProctorMonitoringRoom.tsx updated with subject & token control panel!');
