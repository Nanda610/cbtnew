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

const SETTINGS_DOC = 'settings/main';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getAdminDb();
  const settingsRef = db.doc(SETTINGS_DOC);

  if (req.method === 'GET') {
    try {
      const snap = await settingsRef.get();
      if (!snap.exists) {
        return res.status(404).json({ error: 'Settings not found' });
      }
      return res.json({ success: true, settings: snap.data() });
    } catch (err: any) {
      console.error('[Sync Settings GET] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const settings = req.body;
      if (!settings || typeof settings !== 'object') {
        return res.status(400).json({ error: 'Invalid settings payload' });
      }
      await settingsRef.set(settings, { merge: true });
      return res.json({ success: true, settings });
    } catch (err: any) {
      console.error('[Sync Settings POST] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}