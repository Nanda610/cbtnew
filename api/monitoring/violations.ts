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

const VIOLATIONS_COL = 'violations';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(VIOLATIONS_COL);

  if (req.method === 'GET') {
    try {
      const snap = await colRef.orderBy('timestamp', 'desc').limit(500).get();
      const violations = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return res.json({ success: true, violations });
    } catch (err: any) {
      console.error('[Monitoring Violations GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const violation = req.body;
      if (!violation || !violation.participant_id) {
        return res.status(400).json({ error: 'violation with participant_id is required' });
      }

      const ref = colRef.doc();
      await ref.set({
        ...violation,
        timestamp: Date.now(),
        createdAt: FieldValue.serverTimestamp(),
      });

      return res.json({ success: true, id: ref.id });
    } catch (err: any) {
      console.error('[Monitoring Violations POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const batch = db.batch();
      const snap = await colRef.get();
      for (const doc of snap.docs) {
        batch.delete(doc.ref);
      }
      await batch.commit();
      return res.json({ success: true, cleared: snap.size });
    } catch (err: any) {
      console.error('[Monitoring Violations DELETE] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}