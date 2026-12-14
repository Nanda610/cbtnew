import { initializeApp, getApps } from 'firebase/app';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: 'AIzaSyCOvwgJTU7fQP7vDAB9uP8ZJCN05YzNezI',
  authDomain: 'symmetric-streamer-fsmzh.firebaseapp.com',
  projectId: 'symmetric-streamer-fsmzh',
  appId: '1:783056563025:web:6ab29c50bf51e5d1940170',
  firestoreDatabaseId: 'ai-studio-2f9a5ccf-9ed8-430c-827b-54ed90c6367a',
};

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      appId: firebaseConfig.appId,
    });

const cloud = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function readPayload<T>(id: string): Promise<{ payload: T | null; updatedAt: number }> {
  const snap = await getDoc(doc(cloud, 'test', id));
  if (!snap.exists()) return { payload: null, updatedAt: 0 };
  const data = snap.data();
  if (data.chunked && Number(data.chunkCount) > 0) {
    const chunks = await Promise.all(
      Array.from({ length: Number(data.chunkCount) }, (_, index) => getDoc(doc(cloud, 'test', `${id}__${index}`)))
    );
    const payload = chunks.flatMap((chunk) =>
      chunk.exists() && Array.isArray(chunk.data().payload) ? chunk.data().payload : []
    );
    return { payload: payload as T, updatedAt: Number(data.updatedAt || 0) };
  }
  return {
    payload: (data.payload ?? null) as T,
    updatedAt: Number(data.updatedAt || 0),
  };
}

function cleanValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export async function writePayloadDoc(id: string, payload: unknown): Promise<void> {
  invalidateSharedStateCache();
  const safe = cleanValue(payload);
  const updatedAt = Date.now();
  const encoded = JSON.stringify(safe);
  if (encoded.length < 700000 || !Array.isArray(safe)) {
    await setDoc(doc(cloud, 'test', id), { payload: safe, updatedAt, chunked: false });
    return;
  }
  const chunks: unknown[][] = [];
  let current: unknown[] = [];
  let currentSize = 2;
  for (const item of safe) {
    const itemSize = JSON.stringify(item).length + 1;
    if (current.length > 0 && currentSize + itemSize > 700000) {
      chunks.push(current);
      current = [];
      currentSize = 2;
    }
    current.push(item);
    currentSize += itemSize;
  }
  if (current.length > 0) chunks.push(current);
  await Promise.all(chunks.map((chunk, index) => setDoc(doc(cloud, 'test', `${id}__${index}`), { payload: chunk, updatedAt })));
  await setDoc(doc(cloud, 'test', id), { payload: null, updatedAt, chunked: true, chunkCount: chunks.length });
}

const PUSH_DOC_IDS: Record<string, string> = {
  settings: 'cbt_settings',
  exams: 'cbt_exams',
  participants: 'cbt_participants',
  questions: 'cbt_questions',
  results: 'cbt_results',
  accounts: 'cbt_accounts',
  schedules: 'cbt_schedules',
  sessions: 'cbt_sessions',
  violations: 'cbt_violations',
  feeds: 'cbt_feeds',
  actions: 'cbt_actions',
  deleted_questions: 'cbt_deleted_questions',
};

export function sharedDocIdFor(kind: string): string | null {
  return PUSH_DOC_IDS[kind] || null;
}

let cachedState: { value: any; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 20_000;

export async function readSharedExamStateCached() {
  if (cachedState && Date.now() - cachedState.fetchedAt < CACHE_TTL_MS) {
    return cachedState.value;
  }
  const value = await readSharedExamState();
  cachedState = { value, fetchedAt: Date.now() };
  return value;
}

export function invalidateSharedStateCache(): void {
  cachedState = null;
}

export async function readSharedExamState() {
  const [settings, exams, participants, questions, results, accounts, scheduleSessions, sessions, violations, feeds, actions] =
    await Promise.all([
      readPayload<any>('cbt_settings'),
      readPayload<any[]>('cbt_exams'),
      readPayload<any[]>('cbt_participants'),
      readPayload<any[]>('cbt_questions'),
      readPayload<any[]>('cbt_results'),
      readPayload<any[]>('cbt_accounts'),
      readPayload<any[]>('cbt_schedules'),
      readPayload<Record<string, any>>('cbt_sessions'),
      readPayload<any[]>('cbt_violations'),
      readPayload<Record<string, any>>('cbt_feeds'),
      readPayload<any[]>('cbt_actions'),
    ]);

  const warnings: Record<string, any> = {};
  for (const action of actions.payload || []) {
    if (action?.action_type === 'WARNING' && action.participant_id) {
      warnings[action.participant_id] = { message: action.message, timestamp: action.timestamp };
    }
    if (action?.action_type === 'CLEAR_WARNING' && action.participant_id) {
      delete warnings[action.participant_id];
    }
  }

  return {
    settings: settings.payload,
    exams: exams.payload,
    participants: participants.payload,
    questions: questions.payload,
    results: results.payload || [],
    sessions: sessions.payload || {},
    violations: violations.payload || [],
    accounts: accounts.payload,
    scheduleSessions: scheduleSessions.payload,
    monitoringFeeds: feeds.payload || {},
    proctorWarnings: warnings,
    revisions: {
      settings: settings.updatedAt,
      exams: exams.updatedAt,
      participants: participants.updatedAt,
      questions: questions.updatedAt,
      results: results.updatedAt,
      accounts: accounts.updatedAt,
      schedules: scheduleSessions.updatedAt,
    },
    timestamp: Date.now(),
  };
}
