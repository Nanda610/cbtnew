import { Question } from '@/src/types/cbt.ts';

const DB_NAME = 'cbt-question-bank';
const STORE = 'bank';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveQuestionBankPermanent(questions: Question[], savedAt = Date.now()): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({ questions, savedAt }, 'questions');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function loadQuestionBankPermanent(): Promise<{ questions: Question[]; savedAt: number }> {
  const db = await openDb();
  const stored = await new Promise<{ questions: Question[]; savedAt: number }>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get('questions');
    request.onsuccess = () => {
      const value = request.result;
      if (Array.isArray(value)) resolve({ questions: value, savedAt: 0 });
      else resolve({ questions: Array.isArray(value?.questions) ? value.questions : [], savedAt: Number(value?.savedAt || 0) });
    };
    request.onerror = () => reject(request.error);
  });
  db.close();
  return stored;
}
