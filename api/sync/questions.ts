import type { VercelRequest, VercelResponse } from '@vercel/node';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

function getAdminDb() {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID || 'symmetric-streamer-fsmzh';
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (clientEmail && privateKey) {
      initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
        projectId,
      });
    } else {
      initializeApp({ projectId });
    }
  }
  return getFirestore();
}

const QUESTIONS_COL = 'questions';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(QUESTIONS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await colRef.get();
      const questions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, questions });
    } catch (err: any) {
      console.error('[Sync Questions GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const questions = req.body;
      if (!Array.isArray(questions)) {
        return res.status(400).json({ error: 'Expected array of questions' });
      }

      const batch = db.batch();
      for (const q of questions) {
        if (!q.id) continue;
        const ref = colRef.doc(q.id);
        const { id, ...data } = q;
        batch.set(ref, { ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
      await batch.commit();
      return res.json({ success: true, count: questions.length });
    } catch (err: any) {
      console.error('[Sync Questions POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Question ID required' });
      }
      await colRef.doc(id).delete();
      return res.json({ success: true });
    } catch (err: any) {
      console.error('[Sync Questions DELETE] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}