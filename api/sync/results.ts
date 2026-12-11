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

const RESULTS_COL = 'results';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(RESULTS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await colRef.get();
      const results = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, results });
    } catch (err: any) {
      console.error('[Sync Results GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const results = Array.isArray(req.body) ? req.body : [req.body];
      if (!Array.isArray(results) || results.length === 0) {
        return res.status(400).json({ error: 'Expected array of results' });
      }

      const batch = db.batch();
      for (const r of results) {
        const ref = r.id ? colRef.doc(r.id) : colRef.doc();
        const { id, ...data } = r;
        batch.set(ref, { ...data, submittedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
      await batch.commit();
      return res.json({ success: true, count: results.length });
    } catch (err: any) {
      console.error('[Sync Results POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}