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
} from '@/src/types/cbt.ts';
import { ALL_SMP_GENERAL_EXAMS, ALL_SMP_TKA_QUESTIONS } from './defaultTkaQuestions.ts';

const SETTINGS_KEY = 'cbt_smp_tka_institution_settings_v3';
const EXAMS_KEY = 'cbt_smp_tka_exams_v3';
const PARTICIPANTS_KEY = 'cbt_smp_tka_participants_v3';
const QUESTIONS_KEY = 'cbt_smp_tka_questions_v3';
const RESULTS_KEY = 'cbt_smp_tka_exam_results_v3';
const SCHEDULE_SESSIONS_KEY = 'cbt_smp_tka_schedule_sessions_v1';
const ACCOUNTS_KEY = 'cbt_smp_tka_user_accounts_v1';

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

    // 3. Initial Default Questions (sample subset for instant readiness)
    const seedQuestions = ALL_SMP_TKA_QUESTIONS.slice(0, 30);
    for (const q of seedQuestions) {
      const qRef = doc(db, 'questions', q.id);
      batch.set(qRef, sanitizePayload(q));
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
export function startFirestoreRealtimeSync(): () => void {
  if (typeof window === 'undefined' || isSyncInitialized) {
    return () => {};
  }

  isSyncInitialized = true;
  activeUnsubscribers = [];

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

export async function syncSettingsToCloud(settings: InstitutionSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'main'), sanitizePayload(settings));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'settings/main');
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
    const batch = writeBatch(db);
    exams.forEach((exam) => {
      batch.set(doc(db, 'exams', exam.id), sanitizePayload(exam));
    });
    await batch.commit();
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'exams');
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
    // Process in batches of 400 to respect Firestore limits
    for (let i = 0; i < participants.length; i += 400) {
      const slice = participants.slice(i, i + 400);
      const batch = writeBatch(db);
      slice.forEach((p) => {
        batch.set(doc(db, 'participants', p.id), sanitizePayload(p));
      });
      await batch.commit();
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'participants');
  }
}

export async function syncQuestionToCloud(question: Question): Promise<void> {
  try {
    await setDoc(doc(db, 'questions', question.id), sanitizePayload(question));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, `questions/${question.id}`);
  }
}

export async function syncQuestionsToCloud(questions: Question[]): Promise<void> {
  try {
    for (let i = 0; i < questions.length; i += 400) {
      const slice = questions.slice(i, i + 400);
      const batch = writeBatch(db);
      slice.forEach((q) => {
        batch.set(doc(db, 'questions', q.id), sanitizePayload(q));
      });
      await batch.commit();
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'questions');
  }
}

export async function syncResultToCloud(result: ExamResult): Promise<void> {
  const resultId = result.id || (result as any).result_id || `res_${result.participant_id}_${result.exam_id}_${Date.now()}`;
  try {
    await setDoc(doc(db, 'results', resultId), sanitizePayload(result));
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, `results/${resultId}`);
  }
}

export async function syncScheduleSessionsToCloud(sessions: ExamScheduleSession[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    sessions.forEach((s) => {
      batch.set(doc(db, 'schedule_sessions', s.id), sanitizePayload(s));
    });
    await batch.commit();
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'schedule_sessions');
  }
}

export async function syncAccountsToCloud(accounts: UserAccount[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    accounts.forEach((a) => {
      batch.set(doc(db, 'user_accounts', a.id), sanitizePayload(a));
    });
    await batch.commit();
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, 'user_accounts');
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
    await setDoc(
      doc(db, 'proctor_actions', actionId),
      sanitizePayload({
        ...action,
        id: actionId,
        timestamp: Date.now(),
      })
    );
  } catch (e) {
    handleFirestoreError(e, OperationType.CREATE, 'proctor_actions');
  }
}
