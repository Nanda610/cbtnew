/**
 * Real-Time Cloud Firestore Synchronization Engine for Multi-Device CBT
 * Enables real-time synchronization between Proctors, Teachers, and Students
 * running across multiple different devices and networks (including on Vercel).
 */

import {
  db,
  doc,
  collection,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  updateDoc,
  deleteDoc,
  writeBatch,
  handleFirestoreError,
  OperationType,
  Unsubscribe,
} from './firebase.ts';
import {
  InstitutionSettings,
  Exam,
  Participant,
  Question,
  ExamResult,
  ExamScheduleSession,
  UserAccount,
  ExamSession,
} from '@/src/types/cbt.ts';
import { ALL_SMP_GENERAL_EXAMS, ALL_SMP_TKA_QUESTIONS } from './defaultTkaQuestions.ts';
import {
  appendSharedList,
  listenSharedDoc,
  mergeSharedMap,
  readSharedDoc,
  SHARED_DOCS,
  writeSharedDoc,
  flushPendingPushes,
} from './sharedCloud.ts';

const SETTINGS_KEY = 'cbt_smp_tka_institution_settings_v3';
const EXAMS_KEY = 'cbt_smp_tka_exams_v3';
const PARTICIPANTS_KEY = 'cbt_smp_tka_participants_v3';
const QUESTIONS_KEY = 'cbt_smp_tka_questions_v3';
const DELETED_QUESTIONS_KEY = 'cbt_smp_tka_deleted_questions_v1';
const RESULTS_KEY = 'cbt_smp_tka_exam_results_v3';
const SCHEDULE_SESSIONS_KEY = 'cbt_smp_tka_schedule_sessions_v1';
const ACCOUNTS_KEY = 'cbt_smp_tka_user_accounts_v1';
const SESSIONS_KEY = 'cbt_smp_tka_sessions_v3';
const MONITORING_FEEDS_KEY = 'cbt_smp_tka_monitoring_feeds_v1';
const MONITORING_LOGS_KEY = 'cbt_smp_tka_monitoring_logs_v1';

let isSyncInitialized = false;
let activeUnsubscribers: Unsubscribe[] = [];
let isCloudOnline = false;

// Event helper to notify React components across the app
function notifyLocalChange(source: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cbt:datachanged', { detail: { source } }));
  }
}

/**
 * Checks if Firestore is currently reachable and real-time syncing is online.
 */
export function isFirestoreOnline(): boolean {
  return isCloudOnline;
}

/**
 * Clean data before sending to Firestore (strip undefined, circular refs)
 */
function sanitizePayload<T>(obj: T): T {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return obj;
  }
}

/**
 * Automatically seeds the Firestore database if empty on initial deployment.
 */
export async function seedFirestoreIfEmpty(): Promise<boolean> {
  try {
    const settingsRef = doc(db, 'settings', 'main');
    const snap = await getDoc(settingsRef);
    if (snap.exists()) {
      return false; // Database already seeded
    }

    console.log('[Firestore Sync] Empty database detected. Seeding initial data...');
    const batch = writeBatch(db);

    // 1. Initial Settings
    const defaultSettings: InstitutionSettings = {
      school_name: 'SMP NEGERI 1 INDONESIA',
      logo_url: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg',
      academic_year: '2025/2026',
      exam_event_name: 'Tes Kemampuan Akademik (TKA) SMP/MTs Berbasis Komputer',
      admin_pin: '123456',
      kkm_standard: 75,
      active_exam_token: 'TKA26',
      is_token_required: true,
      token_updated_at: new Date().toISOString(),
      proctor_broadcast_message: '',
      proctor_broadcast_timestamp: '',
    };
    batch.set(settingsRef, sanitizePayload(defaultSettings));

    // 2. Initial Exams
    for (const exam of ALL_SMP_GENERAL_EXAMS) {
      const examRef = doc(db, 'exams', exam.id);
      batch.set(examRef, sanitizePayload(exam));
    }

    await batch.commit();
    console.log('[Firestore Sync] Seed complete!');
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/main');
    return false;
  }
}

/**
 * Initializes bidirectional real-time listeners across all core CBT entities.
 */
let sharedPollingTimer: ReturnType<typeof setInterval> | null = null;

export function startFirestoreRealtimeSync(): () => void {
  if (typeof window === 'undefined' || isSyncInitialized) {
    return () => {};
  }

  isSyncInitialized = true;
  activeUnsubscribers = [];

  const host = window.location.hostname.toLowerCase();
  const isPublishedHost = host.endsWith('.vercel.app') || host.endsWith('.vercel.dev');

  if (isPublishedHost) {
    // Public hosting: avoid per-document listeners (expensive reads).
    // Use a lightweight 60-second poll to /api/sync/all instead.
    void pullSharedStateForAllDevices();
    sharedPollingTimer = setInterval(() => {
      void pullSharedStateForAllDevices();
    }, 5_000);
  } else {
    // Local development: full real-time listeners are fine.
    activeUnsubscribers.push(...startSharedDocumentSync());
  }

  return () => {
    stopFirestoreRealtimeSync();
    if (sharedPollingTimer) {
      clearInterval(sharedPollingTimer);
      sharedPollingTimer = null;
    }
  };

  // Seed check in background
  seedFirestoreIfEmpty().catch(() => {});

  try {
    // 1. SETTINGS LISTENER (doc: settings/main)
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'main'),
      (docSnap) => {
        isCloudOnline = true;
        if (docSnap.exists()) {
          const remoteSettings = docSnap.data() as InstitutionSettings;
          const currentRaw = localStorage.getItem(SETTINGS_KEY);
          if (currentRaw !== JSON.stringify(remoteSettings)) {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(remoteSettings));
            notifyLocalChange('firestore_settings');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/main');
      }
    );
    activeUnsubscribers.push(unsubSettings);

    // 2. EXAMS LISTENER (collection: exams)
    const unsubExams = onSnapshot(
      collection(db, 'exams'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteExams: Exam[] = [];
          colSnap.forEach((doc) => {
            remoteExams.push(doc.data() as Exam);
          });
          if (remoteExams.length > 0) {
            localStorage.setItem(EXAMS_KEY, JSON.stringify(remoteExams));
            notifyLocalChange('firestore_exams');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'exams');
      }
    );
    activeUnsubscribers.push(unsubExams);

    // 3. PARTICIPANTS LISTENER (collection: participants)
    const unsubParticipants = onSnapshot(
      collection(db, 'participants'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteParts: Participant[] = [];
          colSnap.forEach((doc) => {
            remoteParts.push(doc.data() as Participant);
          });
          if (remoteParts.length > 0) {
            // Merge with local participants
            let localParts: Participant[] = [];
            try {
              const raw = localStorage.getItem(PARTICIPANTS_KEY);
              localParts = raw ? JSON.parse(raw) : [];
            } catch {}

            const mergedMap = new Map<string, Participant>();
            localParts.forEach((p) => mergedMap.set(p.id, p));
            remoteParts.forEach((p) => mergedMap.set(p.id, p));
            const merged = Array.from(mergedMap.values());

            localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(merged));
            notifyLocalChange('firestore_participants');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'participants');
      }
    );
    activeUnsubscribers.push(unsubParticipants);

    // 4. RESULTS LISTENER (collection: results)
    const unsubResults = onSnapshot(
      collection(db, 'results'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteResults: ExamResult[] = [];
          colSnap.forEach((doc) => {
            remoteResults.push(doc.data() as ExamResult);
          });
          if (remoteResults.length > 0) {
            let localResults: ExamResult[] = [];
            try {
              const raw = localStorage.getItem(RESULTS_KEY);
              localResults = raw ? JSON.parse(raw) : [];
            } catch {}

            const resMap = new Map<string, ExamResult>();
            localResults.forEach((r) => {
              const key = r.id || (r as any).result_id || `${r.participant_id}_${r.exam_id}`;
              resMap.set(key, r);
            });
            remoteResults.forEach((r) => {
              const key = r.id || (r as any).result_id || `${r.participant_id}_${r.exam_id}`;
              resMap.set(key, r);
            });
            const merged = Array.from(resMap.values());

            localStorage.setItem(RESULTS_KEY, JSON.stringify(merged));
            notifyLocalChange('firestore_results');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'results');
      }
    );
    activeUnsubscribers.push(unsubResults);

    // 5. SCHEDULE SESSIONS LISTENER (collection: schedule_sessions)
    const unsubSchedule = onSnapshot(
      collection(db, 'schedule_sessions'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const sessions: ExamScheduleSession[] = [];
          colSnap.forEach((doc) => {
            sessions.push(doc.data() as ExamScheduleSession);
          });
          if (sessions.length > 0) {
            localStorage.setItem(SCHEDULE_SESSIONS_KEY, JSON.stringify(sessions));
            notifyLocalChange('firestore_schedule');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'schedule_sessions');
      }
    );
    activeUnsubscribers.push(unsubSchedule);

    // 6. PROCTOR ACTIONS LISTENER (collection: proctor_actions)
    const unsubActions = onSnapshot(
      collection(db, 'proctor_actions'),
      (colSnap) => {
        isCloudOnline = true;
        colSnap.docChanges().forEach((change) => {
          if (change.type === 'added' || change.type === 'modified') {
            const data = change.doc.data();
            const now = Date.now();
            // Only handle recent actions (last 60 seconds)
            if (data && data.timestamp && now - Number(data.timestamp) < 60000) {
              window.dispatchEvent(
                new CustomEvent('cbt:proctor_cloud_action', { detail: data })
              );
            }
          }
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'proctor_actions');
      }
    );
    activeUnsubscribers.push(unsubActions);

    // 8. USER ACCOUNTS LISTENER (collection: user_accounts)
    const unsubAccounts = onSnapshot(
      collection(db, 'user_accounts'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteAccounts: UserAccount[] = [];
          colSnap.forEach((doc) => {
            remoteAccounts.push(doc.data() as UserAccount);
          });
          if (remoteAccounts.length > 0) {
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(remoteAccounts));
            notifyLocalChange('firestore_accounts');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'user_accounts');
      }
    );
    activeUnsubscribers.push(unsubAccounts);

    // 9. SESSIONS LISTENER (collection: sessions)
    const unsubSessions = onSnapshot(
      collection(db, 'sessions'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteSessions: Record<string, ExamSession> = {};
          colSnap.forEach((doc) => {
            remoteSessions[doc.id] = doc.data() as ExamSession;
          });
          if (Object.keys(remoteSessions).length > 0) {
            localStorage.setItem(SESSIONS_KEY, JSON.stringify(remoteSessions));
            notifyLocalChange('firestore_sessions');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'sessions');
      }
    );
    activeUnsubscribers.push(unsubSessions);

    // 10. MONITORING FEEDS LISTENER (collection: monitoringFeeds)
    const unsubFeeds = onSnapshot(
      collection(db, 'monitoringFeeds'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteFeeds: Record<string, any> = {};
          colSnap.forEach((doc) => {
            remoteFeeds[doc.id] = doc.data();
          });
          if (Object.keys(remoteFeeds).length > 0) {
            localStorage.setItem(MONITORING_FEEDS_KEY, JSON.stringify(remoteFeeds));
            notifyLocalChange('firestore_feeds');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'monitoringFeeds');
      }
    );
    activeUnsubscribers.push(unsubFeeds);

    // 11. VIOLATIONS LISTENER (collection: violations)
    const unsubViolations = onSnapshot(
      collection(db, 'violations'),
      (colSnap) => {
        isCloudOnline = true;
        if (!colSnap.empty) {
          const remoteViolations: any[] = [];
          colSnap.forEach((doc) => {
            remoteViolations.push({ id: doc.id, ...doc.data() });
          });
          if (remoteViolations.length > 0) {
            localStorage.setItem(MONITORING_LOGS_KEY, JSON.stringify(remoteViolations));
            notifyLocalChange('firestore_violations');
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'violations');
      }
    );
    activeUnsubscribers.push(unsubViolations);
  } catch (err) {
    console.warn('[Firestore Sync] Error setting up listeners:', err);
  }

  return () => {
    stopFirestoreRealtimeSync();
  };
}

/**
 * Unsubscribes from all Firestore realtime listeners.
 */
export function stopFirestoreRealtimeSync(): void {
  activeUnsubscribers.forEach((unsub) => {
    try {
      unsub();
    } catch {}
  });
  activeUnsubscribers = [];
  isSyncInitialized = false;
  isCloudOnline = false;
}

// ============================================================================
// OUTBOUND SYNC HELPERS (Call from storage.ts when user mutates data)
// ============================================================================

const SHARED_PAIRS: Array<[string, string, string]> = [
  [SHARED_DOCS.settings, SETTINGS_KEY, 'settings'],
  [SHARED_DOCS.exams, EXAMS_KEY, 'exams'],
  [SHARED_DOCS.participants, PARTICIPANTS_KEY, 'participants'],
  [SHARED_DOCS.questions, QUESTIONS_KEY, 'questions'],
  [SHARED_DOCS.results, RESULTS_KEY, 'results'],
  [SHARED_DOCS.accounts, ACCOUNTS_KEY, 'accounts'],
  [SHARED_DOCS.schedules, SCHEDULE_SESSIONS_KEY, 'schedules'],
];

function hasSharedData(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value && typeof value === 'object' && Object.keys(value as object).length > 0);
}

export async function pullSharedStateForAllDevices(): Promise<boolean> {
  let changed = false;
  try {
    await flushPendingPushes();
  } catch {}
  try {
    const response = await fetch('/api/sync/all');
    const state: any = await response.json();
    if (state?.source !== 'cloud') {
      throw new Error('shared cloud empty');
    }
    const serverPairs: Array<[string, string, string]> = [
      [state.settings, SETTINGS_KEY, 'settings'],
      [state.exams, EXAMS_KEY, 'exams'],
      [state.participants, PARTICIPANTS_KEY, 'participants'],
      [state.questions, QUESTIONS_KEY, 'questions'],
      [state.results, RESULTS_KEY, 'results'],
      [state.accounts, ACCOUNTS_KEY, 'accounts'],
      [state.scheduleSessions, SCHEDULE_SESSIONS_KEY, 'schedules'],
    ];
    for (const [value, key, kind] of serverPairs) {
      if (!hasSharedData(value)) continue;
      const next = JSON.stringify(value);
      if (localStorage.getItem(key) === next) continue;
      localStorage.setItem(key, next);
      if (key === QUESTIONS_KEY) localStorage.setItem('cbt_questions_permanent_backup_v1', next);
      const revisions = JSON.parse(localStorage.getItem('cbt_admin_revision_v1') || '{}');
      revisions[kind] = Date.now();
      localStorage.setItem('cbt_admin_revision_v1', JSON.stringify(revisions));
      changed = true;
    }
  } catch (error) {
    console.warn('[CloudSync] server pull skipped:', error);
  }
  for (const [id, key, kind] of SHARED_PAIRS) {
    try {
      const remote = await readSharedDoc<any>(id);
      if (!hasSharedData(remote)) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const local = JSON.parse(raw);
        if (!hasSharedData(local)) continue;
        await writeSharedDoc(id, local);
        continue;
      }
      localStorage.setItem(key, JSON.stringify(remote));
      if (key === QUESTIONS_KEY) localStorage.setItem('cbt_questions_permanent_backup_v1', JSON.stringify(remote));
      const revisions = JSON.parse(localStorage.getItem('cbt_admin_revision_v1') || '{}');
      revisions[kind] = Date.now();
      localStorage.setItem('cbt_admin_revision_v1', JSON.stringify(revisions));
      changed = true;
    } catch (error) {
      console.warn('[CloudSync] shared pull skipped:', id, error);
    }
  }
  if (changed) notifyLocalChange('shared_state');
  return changed;
}

function remoteIsOlderThanLocalSave(kind: string, remoteUpdatedAt = 0): boolean {
  try {
    const revisions = JSON.parse(localStorage.getItem('cbt_admin_revision_v1') || '{}');
    return Number(remoteUpdatedAt || 0) < Number(revisions?.[kind] || 0);
  } catch {
    return false;
  }
}

function applyJson(key: string, value: unknown, source: string, kind: string, remoteUpdatedAt = 0) {
  const host = window.location.hostname.toLowerCase();
  const sharedHost = host.endsWith('.vercel.app') || host.endsWith('.vercel.dev');
  if (!sharedHost && remoteIsOlderThanLocalSave(kind, remoteUpdatedAt)) return;
  const next = JSON.stringify(value);
  if (localStorage.getItem(key) !== next) {
    localStorage.setItem(key, next);
    notifyLocalChange(source);
  }
}

function startSharedDocumentSync(): Unsubscribe[] {
  const seenActions = new Set<string>();
  void pullSharedStateForAllDevices();
  return [
    listenSharedDoc(SHARED_DOCS.settings, (payload, updatedAt) => {
      isCloudOnline = true;
      if (!payload) return;
      void readSharedDoc<Record<string, string>>('cbt_settings_media').then((media) => {
        const merged = { ...payload };
        if (media) {
          for (const [key, value] of Object.entries(media)) {
            if (merged[key] === `cloud-media:${key}`) merged[key] = value;
          }
        }
        applyJson(SETTINGS_KEY, merged, 'firestore_settings', 'settings', updatedAt);
      });
    }),
    listenSharedDoc(SHARED_DOCS.exams, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(EXAMS_KEY, payload, 'firestore_exams', 'exams', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.participants, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(PARTICIPANTS_KEY, payload, 'firestore_participants', 'participants', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.questions, (payload, updatedAt) => {
      isCloudOnline = true;
      if (!Array.isArray(payload) || payload.length === 0) return;
      applyJson(QUESTIONS_KEY, payload, 'firestore_questions', 'questions', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.deletedQuestions, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(DELETED_QUESTIONS_KEY, payload, 'firestore_deleted_questions', 'deleted_questions', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.results, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(RESULTS_KEY, payload, 'firestore_results', 'results', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.accounts, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(ACCOUNTS_KEY, payload, 'firestore_accounts', 'accounts', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.schedules, (payload, updatedAt) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(SCHEDULE_SESSIONS_KEY, payload, 'firestore_schedule', 'schedules', updatedAt);
    }),
    listenSharedDoc(SHARED_DOCS.sessions, (payload) => {
      isCloudOnline = true;
      if (!payload || typeof payload !== 'object') return;
      Object.values(payload as Record<string, ExamSession>).forEach((session) => {
        if (!session?.participant_id || !session?.exam_id) return;
        localStorage.setItem(`${SESSIONS_KEY}_${session.participant_id}_${session.exam_id}`, JSON.stringify(session));
      });
      notifyLocalChange('firestore_sessions');
    }),
    listenSharedDoc(SHARED_DOCS.feeds, (payload) => {
      isCloudOnline = true;
      if (payload && typeof payload === 'object') applyJson(MONITORING_FEEDS_KEY, payload, 'firestore_feeds');
    }),
    listenSharedDoc(SHARED_DOCS.violations, (payload) => {
      isCloudOnline = true;
      if (Array.isArray(payload)) applyJson(MONITORING_LOGS_KEY, payload, 'firestore_violations');
    }),
    listenSharedDoc(SHARED_DOCS.actions, (payload) => {
      isCloudOnline = true;
      if (!Array.isArray(payload)) return;
      const now = Date.now();
      payload.forEach((action) => {
        if (!action?.id || seenActions.has(action.id)) return;
        if (now - Number(action.timestamp || 0) > 60000) return;
        seenActions.add(action.id);
        window.dispatchEvent(new CustomEvent('cbt:proctor_cloud_action', { detail: action }));
      });
    }),
  ];
}

const SETTINGS_MEDIA_KEYS = [
  'logo_url',
  'stamp_url',
  'signature_url',
  'kop_banner_url',
  'kop_logo_url',
  'kop_secondary_logo_url',
] as const;

export async function syncSettingsToCloud(settings: InstitutionSettings): Promise<void> {
  const slim: InstitutionSettings = { ...settings };
  const media: Record<string, string> = {};
  for (const key of SETTINGS_MEDIA_KEYS) {
    const value = slim[key];
    if (typeof value === 'string' && value.length > 20000) {
      media[key] = value;
      slim[key] = `cloud-media:${key}`;
    }
  }
  await writeSharedDoc(SHARED_DOCS.settings, slim);
  if (Object.keys(media).length > 0) {
    await writeSharedDoc('cbt_settings_media', media);
  }
}

export async function syncExamToCloud(exam: Exam): Promise<void> {
  try {
    await setDoc(doc(db, 'exams', exam.id), sanitizePayload(exam));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, `exams/${exam.id}`);
  }
}

export async function syncExamsToCloud(exams: Exam[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.exams, exams);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_exams');
  }
}

export async function syncParticipantToCloud(participant: Participant): Promise<void> {
  try {
    await setDoc(doc(db, 'participants', participant.id), sanitizePayload(participant));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, `participants/${participant.id}`);
  }
}

export async function syncParticipantsToCloud(participants: Participant[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.participants, participants);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_participants');
  }
}

export async function syncQuestionToCloud(question: Question): Promise<void> {
  try {
    await setDoc(doc(db, 'questions', question.id), sanitizePayload(question));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, `questions/${question.id}`);
  }
}

export async function syncDeletedQuestionsToCloud(items: unknown[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.deletedQuestions, items);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_deleted_questions');
  }
}

export async function syncQuestionsToCloud(questions: Question[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.questions, questions);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_questions');
  }
}

export async function syncResultsToCloud(results: ExamResult[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.results, results);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_results');
  }
}

export async function syncResultToCloud(result: ExamResult): Promise<void> {
  try {
    const resultId = result.id || `${result.participant_id}_${result.exam_id}`;
    let tombstones: string[] = [];
    try {
      tombstones = JSON.parse(localStorage.getItem('cbt_result_tombstones_v1') || '[]');
    } catch {}
    if (tombstones.includes(resultId)) return;
    const current = (await readSharedDoc<ExamResult[]>(SHARED_DOCS.results)) || [];
    const dead = new Set(tombstones);
    const next = current.filter((item) => {
      const id = item.id || `${item.participant_id}_${item.exam_id}`;
      return id !== resultId && !dead.has(id);
    });
    next.unshift({ ...result, id: resultId });
    await writeSharedDoc(SHARED_DOCS.results, next);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_results');
  }
}

export async function syncScheduleSessionsToCloud(sessions: ExamScheduleSession[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.schedules, sessions);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_schedules');
  }
}

export async function syncAccountsToCloud(accounts: UserAccount[]): Promise<void> {
  try {
    await writeSharedDoc(SHARED_DOCS.accounts, accounts);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_accounts');
  }
}

export async function syncSessionToCloud(session: ExamSession): Promise<void> {
  const sessionId = `${session.participant_id}_${session.exam_id}`;
  try {
    await mergeSharedMap(SHARED_DOCS.sessions, sessionId, session);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_sessions');
  }
}

export async function syncMonitoringFeedToCloud(feed: any): Promise<void> {
  if (!feed?.participant_id) return;
  try {
    await mergeSharedMap(SHARED_DOCS.feeds, feed.participant_id, feed);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_feeds');
  }
}

export async function syncViolationToCloud(violation: any): Promise<void> {
  try {
    await appendSharedList(SHARED_DOCS.violations, violation, 150);
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'test/cbt_violations');
  }
}

export async function broadcastProctorActionToCloud(action: {
  action_type: 'WARNING' | 'CLEAR_WARNING' | 'LOCK_STUDENT' | 'RESET_STUDENT';
  participant_id: string;
  message?: string;
  lock_reason?: string;
}): Promise<void> {
  try {
    const actionId = `action_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await appendSharedList(
      SHARED_DOCS.actions,
      {
        ...action,
        id: actionId,
        timestamp: Date.now(),
      },
      50
    );
  } catch (e) {
    handleFirestoreError(e, OperationType.CREATE, 'proctor_actions');
  }
}
