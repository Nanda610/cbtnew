import type { VercelRequest, VercelResponse } from '@vercel/node';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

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

const FEEDS_COL = 'monitoringFeeds';
const WARNINGS_COL = 'proctorWarnings';
const TEN_MINUTES_MS = 10 * 60 * 1000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const feedsRef = db.collection(FEEDS_COL);
  const warningsRef = db.collection(WARNINGS_COL);

  if (req.method === 'GET') {
    try {
      const now = Date.now();
      const feedsSnap = await feedsRef.get();
      const feeds: Record<string, any> = {};

      for (const doc of feedsSnap.docs) {
        const data = doc.data();
        if (now - (data.last_heartbeat || 0) < TEN_MINUTES_MS) {
          feeds[doc.id] = { id: doc.id, ...data };
        }
      }

      const warningsSnap = await warningsRef.get();
      const warnings: Record<string, any> = {};
      for (const doc of warningsSnap.docs) {
        warnings[doc.id] = { id: doc.id, ...doc.data() };
      }

      return res.json({ success: true, feeds, warnings });
    } catch (err: any) {
      console.error('[Monitoring Feeds GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}