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

const SESSIONS_COL = 'scheduleSessions';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(SESSIONS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await colRef.get();
      const sessions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, sessions });
    } catch (err: any) {
      console.error('[Sync Schedule Sessions GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const sessions = req.body;
      if (!Array.isArray(sessions)) {
        return res.status(400).json({ error: 'Expected array of sessions' });
      }

      const batch = db.batch();
      for (const s of sessions) {
        if (!s.id) continue;
        const ref = colRef.doc(s.id);
        const { id, ...data } = s;
        batch.set(ref, { ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
      await batch.commit();
      return res.json({ success: true, count: sessions.length });
    } catch (err: any) {
      console.error('[Sync Schedule Sessions POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}