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
} as const;

function ref(id: string) {
  return doc(db, 'test', id);
}

function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export async function writeSharedDoc(id: string, payload: unknown): Promise<void> {
  await setDoc(ref(id), { payload: clean(payload), updatedAt: Date.now() });
}

export async function readSharedDoc<T>(id: string): Promise<T | null> {
  const snap = await getDoc(ref(id));
  if (!snap.exists()) return null;
  return (snap.data().payload ?? null) as T;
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

export function listenSharedDoc(id: string, onPayload: (payload: any) => void): Unsubscribe {
  return onSnapshot(
    ref(id),
    (snap) => {
      if (snap.exists()) onPayload(snap.data().payload);
    },
    (error) => {
      console.warn(`[CloudSync] ${id}:`, error);
    }
  );
}

export const SHARED_DOCS = DOC;
