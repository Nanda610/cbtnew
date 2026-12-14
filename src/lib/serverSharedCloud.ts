const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCOvwgJTU7fQP7vDAB9uP8ZJCN05YzNezI',
  projectId: 'symmetric-streamer-fsmzh',
  databaseId: 'ai-studio-2f9a5ccf-9ed8-430c-827b-54ed90c6367a',
};

const DOC_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/${FIREBASE_CONFIG.databaseId}/documents/test`;
const CHUNK_LIMIT = 700_000;

function docUrl(id: string): string {
  return `${DOC_BASE}/${encodeURIComponent(id)}?key=${FIREBASE_CONFIG.apiKey}`;
}

function cleanValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

let cachedState: { value: any; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 20_000;
const docCache = new Map<string, { json: string | null; updatedAt: number; chunked: boolean; chunkCount: number; cachedAt: number }>();

export function invalidateSharedStateCache(): void {
  cachedState = null;
}

interface ReadResult<T> {
  payload: T | null;
  updatedAt: number;
}

async function readDocument(id: string): Promise<{ exists: boolean; json: string | null; updatedAt: number; chunked: boolean; chunkCount: number }> {
  const cached = docCache.get(id);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return { exists: true, ...cached };
  }
  const response = await fetch(docUrl(id), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (response.status === 404) {
    return { exists: false, json: null, updatedAt: 0, chunked: false, chunkCount: 0 };
  }
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firestore read ${response.status}: ${body.slice(0, 200)}`);
  }
  const doc = await response.json();
  const fields = doc?.fields || {};
  const parsed = {
    json: typeof fields?.json?.stringValue === 'string' ? fields.json.stringValue : null,
    updatedAt: Number(fields?.updatedAt?.integerValue || 0),
    chunked: fields?.chunked?.booleanValue === true,
    chunkCount: Number(fields?.chunkCount?.integerValue || 0),
  };
  docCache.set(id, { ...parsed, cachedAt: Date.now() });
  return { exists: true, ...parsed };
}

async function writeDocument(id: string, json: string | null, extra: Record<string, any> = {}): Promise<number> {
  const updatedAt = Date.now();
  const fields: Record<string, any> = {
    updatedAt: { integerValue: String(updatedAt) },
    ...extra,
  };
  if (json === null) {
    fields.json = { nullValue: null };
  } else {
    fields.json = { stringValue: json };
  }
  const mask = Object.keys(fields)
    .map((key) => `updateMask.fieldPaths=${key}`)
    .join('&');
  const response = await fetch(`${docUrl(id)}&${mask}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firestore write ${response.status}: ${body.slice(0, 200)}`);
  }
  docCache.set(id, {
    json,
    updatedAt,
    chunked: extra?.chunked?.booleanValue === true,
    chunkCount: Number(extra?.chunkCount?.integerValue || 0),
    cachedAt: Date.now(),
  });
  cachedState = null;
  return updatedAt;
}

async function readPayload<T>(id: string): Promise<ReadResult<T>> {
  const doc = await readDocument(id);
  if (!doc.exists) return { payload: null, updatedAt: 0 };
  if (doc.chunked && doc.chunkCount > 0) {
    const parts = await Promise.all(
      Array.from({ length: doc.chunkCount }, (_, index) => readDocument(`${id}__${index}`))
    );
    const merged = parts
      .map((part) => (part.json ? JSON.parse(part.json) : []))
      .reduce((acc: unknown[], part: unknown[]) => acc.concat(part), []);
    return { payload: merged as T, updatedAt: doc.updatedAt };
  }
  return {
    payload: doc.json ? (JSON.parse(doc.json) as T) : null,
    updatedAt: doc.updatedAt,
  };
}

export async function writePayloadDoc(id: string, payload: unknown): Promise<void> {
  const safe = cleanValue(payload);
  const encoded = JSON.stringify(safe);
  if (encoded.length < CHUNK_LIMIT || !Array.isArray(safe)) {
    await writeDocument(id, encoded, { chunked: { booleanValue: false }, chunkCount: { integerValue: '0' } });
    return;
  }

  const chunks: unknown[][] = [];
  let current: unknown[] = [];
  let currentSize = 2;
  for (const item of safe) {
    const itemSize = JSON.stringify(item).length + 1;
    if (current.length > 0 && currentSize + itemSize > CHUNK_LIMIT) {
      chunks.push(current);
      current = [];
      currentSize = 2;
    }
    current.push(item);
    currentSize += itemSize;
  }
  if (current.length > 0) chunks.push(current);

  await Promise.all(
    chunks.map((chunk, index) => writeDocument(`${id}__${index}`, JSON.stringify(chunk)))
  );
  await writeDocument(id, null, {
    chunked: { booleanValue: true },
    chunkCount: { integerValue: String(chunks.length) },
  });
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

export async function readSharedExamState() {
  const [
    settings,
    exams,
    participants,
    questions,
    results,
    accounts,
    scheduleSessions,
    sessions,
    violations,
    feeds,
    actions,
  ] = await Promise.all([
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

export async function readSharedExamStateCached() {
  if (cachedState && Date.now() - cachedState.fetchedAt < CACHE_TTL_MS) {
    return cachedState.value;
  }
  try {
    const value = await readSharedExamState();
    cachedState = { value, fetchedAt: Date.now() };
    return value;
  } catch (error) {
    if (cachedState) return cachedState.value;
    throw error;
  }
}

export async function deleteSharedDoc(id: string): Promise<void> {
  const response = await fetch(docUrl(id), { method: 'DELETE' });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Firestore delete ${response.status}`);
  }
  invalidateSharedStateCache();
}

export const SHARED_DOC_IDS = PUSH_DOC_IDS;
