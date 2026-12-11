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

const EXAMS_COL = 'exams';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const examsRef = db.collection(EXAMS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await examsRef.get();
      const exams = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, exams });
    } catch (err: any) {
      console.error('[Sync Exams GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const exams = req.body;
      if (!Array.isArray(exams)) {
        return res.status(400).json({ error: 'Expected array of exams' });
      }

      const batch = db.batch();
      for (const exam of exams) {
        if (!exam.id) continue;
        const ref = examsRef.doc(exam.id);
        const { id, ...data } = exam;
        batch.set(ref, { ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
      await batch.commit();
      return res.json({ success: true, count: exams.length });
    } catch (err: any) {
      console.error('[Sync Exams POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Exam ID required' });
      }
      await examsRef.doc(id).delete();
      return res.json({ success: true });
    } catch (err: any) {
      console.error('[Sync Exams DELETE] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}