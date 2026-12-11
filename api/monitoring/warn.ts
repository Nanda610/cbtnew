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

const WARNINGS_COL = 'proctorWarnings';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const colRef = db.collection(WARNINGS_COL);

  if (req.method === 'POST') {
    try {
      const { participant_id, message } = req.body;
      if (!participant_id || !message) {
        return res.status(400).json({ error: 'participant_id and message are required' });
      }

      const ref = colRef.doc(participant_id);
      await ref.set(
        {
          participant_id,
          message,
          timestamp: Date.now(),
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return res.json({ success: true });
    } catch (err: any) {
      console.error('[Monitoring Warn] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}