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

const PARTICIPANTS_COL = 'participants';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(PARTICIPANTS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await colRef.get();
      const participants = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, participants });
    } catch (err: any) {
      console.error('[Sync Participants GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const incoming = Array.isArray(req.body) ? req.body : req.body?.participants;
      if (!Array.isArray(incoming)) {
        return res.status(400).json({ error: 'Expected array of participants' });
      }

      const batch = db.batch();
      for (const p of incoming) {
        if (!p.id) continue;
        const ref = colRef.doc(p.id);
        const { id, ...data } = p;
        batch.set(ref, { ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
      await batch.commit();
      return res.json({ success: true, count: incoming.length });
    } catch (err: any) {
      console.error('[Sync Participants POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Participant ID required' });
      }
      await colRef.doc(id).delete();
      return res.json({ success: true });
    } catch (err: any) {
      console.error('[Sync Participants DELETE] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}