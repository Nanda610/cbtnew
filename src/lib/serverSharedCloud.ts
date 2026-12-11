import { initializeApp, getApps } from 'firebase/app';
import { doc, getDoc, getFirestore } from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      appId: firebaseConfig.appId,
    });

const cloud = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function readPayload<T>(id: string): Promise<T | null> {
  const snap = await getDoc(doc(cloud, 'test', id));
  if (!snap.exists()) return null;
  return (snap.data().payload ?? null) as T;
}

export async function readSharedExamState() {
  const [settings, exams, participants, questions, results, accounts, scheduleSessions, sessions, violations, feeds, actions] =
    await Promise.all([
      readPayload<any>('cbt_settings'),
      readPayload<any[]>('cbt_exams'),
      readPayload<any[]>('cbt_participants'),
      readPayload<any[]>('cbt_questions'),
      readPayload<any[]>('cbt_results'),
      readPayload<any[]>('cbt_accounts'),
      readPayload<any[]>('cbt_schedules'),
      readPayload<Record<string, any>>('cbt_sessions'),
      readPayload<any[]>('cbt_violations'),
      readPayload<Record<string, any>>('cbt_feeds'),
      readPayload<any[]>('cbt_actions'),
    ]);

  const warnings: Record<string, any> = {};
  for (const action of actions || []) {
    if (action?.action_type === 'WARNING' && action.participant_id) {
      warnings[action.participant_id] = { message: action.message, timestamp: action.timestamp };
    }
    if (action?.action_type === 'CLEAR_WARNING' && action.participant_id) {
      delete warnings[action.participant_id];
    }
  }

  return {
    settings,
    exams,
    participants,
    questions,
    results: results || [],
    sessions: sessions || {},
    violations: violations || [],
    accounts,
    scheduleSessions,
    monitoringFeeds: feeds || {},
    proctorWarnings: warnings,
    timestamp: Date.now(),
  };
}
