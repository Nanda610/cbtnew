import { doc, getDoc, onSnapshot, runTransaction, setDoc, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase.ts';

const DOC = {
  settings: 'cbt_settings',
  exams: 'cbt_exams',
  participants: 'cbt_participants',
  questions: 'cbt_questions',
  results: 'cbt_results',
  accounts: 'cbt_accounts',
  schedules: 'cbt_schedules',
  sessions: 'cbt_sessions',
  feeds: 'cbt_feeds',
  violations: 'cbt_violations',
  actions: 'cbt_actions',
  deletedQuestions: 'cbt_deleted_questions',
} as const;

function ref(id: string) {
  return doc(db, 'test', id);
}

function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export async function writeSharedDoc(id: string, payload: unknown): Promise<void> {
  const safePayload = clean(payload);
  const updatedAt = Date.now();
  const encoded = JSON.stringify(safePayload);
  if (encoded.length < 700000 || !Array.isArray(safePayload)) {
    await setDoc(ref(id), { payload: safePayload, updatedAt, chunked: false });
    return;
  }

  const chunks: unknown[][] = [];
  let current: unknown[] = [];
  let currentSize = 2;
  for (const item of safePayload) {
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

  await Promise.all(chunks.map((chunk, index) => setDoc(ref(`${id}__${index}`), { payload: chunk, updatedAt })));
  await setDoc(ref(id), { payload: null, updatedAt, chunked: true, chunkCount: chunks.length });
}

export async function readSharedDoc<T>(id: string): Promise<T | null> {
  const snap = await getDoc(ref(id));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (data.chunked && Number(data.chunkCount) > 0) {
    return (await readChunkedPayload(id, Number(data.chunkCount))) as T;
  }
  return (data.payload ?? null) as T;
}

export async function mergeSharedMap(id: string, key: string, value: unknown): Promise<void> {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref(id));
    const current = snap.exists() && snap.data().payload && typeof snap.data().payload === 'object'
      ? snap.data().payload
      : {};
    tx.set(ref(id), {
      payload: { ...current, [key]: clean(value) },
      updatedAt: Date.now(),
    });
  });
}

export async function appendSharedList(id: string, item: unknown, limit = 150): Promise<void> {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref(id));
    const current = snap.exists() && Array.isArray(snap.data().payload) ? snap.data().payload : [];
    tx.set(ref(id), {
      payload: [clean(item), ...current].slice(0, limit),
      updatedAt: Date.now(),
    });
  });
}

async function readChunkedPayload(id: string, count: number): Promise<unknown[]> {
  const chunks = await Promise.all(
    Array.from({ length: count }, (_, index) => getDoc(ref(`${id}__${index}`)))
  );
  return chunks.flatMap((snap) => (snap.exists() && Array.isArray(snap.data().payload) ? snap.data().payload : []));
}

export function listenSharedDoc(
  id: string,
  onPayload: (payload: any, updatedAt?: number, meta?: { cleared?: boolean }) => void
): Unsubscribe {
  return onSnapshot(
    ref(id),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      const updatedAt = Number(data.updatedAt || 0);
      if (data.chunked && Number(data.chunkCount) > 0) {
        void readChunkedPayload(id, Number(data.chunkCount)).then((payload) =>
          onPayload(payload, updatedAt, { cleared: Boolean(data.cleared) })
        );
        return;
      }
      onPayload(data.payload, updatedAt, { cleared: Boolean(data.cleared) });
    },
    (error) => {
      console.warn(`[CloudSync] ${id}:`, error);
    }
  );
}

export const SHARED_DOCS = DOC;
