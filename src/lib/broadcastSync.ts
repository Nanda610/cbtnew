/**
 * High-Performance BroadcastChannel API Real-Time Synchronization Bus
 * Provides instant zero-latency peer-to-peer data synchronization across sessions,
 * tabs, and windows for CCTV webcam monitoring feeds, facial detection status,
 * and proctor interventions without page refreshes.
 */

import { StudentMonitoringFeed, FaceStatus } from '@/src/types/cbt.ts';

const MONITORING_CHANNEL_NAME = 'cbt_smp_tka_broadcast_monitoring_v2';
const CORE_CHANNEL_NAME = 'cbt_smp_tka_broadcast_core_v2';

export type BroadcastMessageType =
  | 'FEED_UPDATE'
  | 'CAMERA_TOGGLE'
  | 'FACE_STATUS_CHANGE'
  | 'PROCTOR_WARNING'
  | 'PROCTOR_WARNING_CLEAR'
  | 'STUDENT_LOCKED'
  | 'STUDENT_RESET'
  | 'SETTINGS_SYNC'
  | 'EXAMS_SYNC'
  | 'PARTICIPANTS_SYNC';

export interface BroadcastMessagePayload {
  type: BroadcastMessageType;
  participantId?: string;
  feed?: StudentMonitoringFeed;
  faceStatus?: FaceStatus;
  faceMessage?: string;
  snapshotUrl?: string;
  cameraActive?: boolean;
  warningMessage?: string;
  lockReason?: string;
  data?: any;
  timestamp: number;
}

// In-Memory Live Feeds Cache for the current session
const liveFeedsMemoryStore = new Map<string, StudentMonitoringFeed>();

let monitoringChannel: BroadcastChannel | null = null;
let coreChannel: BroadcastChannel | null = null;

const feedListeners = new Set<(feed: StudentMonitoringFeed, allFeeds: Record<string, StudentMonitoringFeed>) => void>();
const proctorListeners = new Set<(payload: BroadcastMessagePayload) => void>();

function getBroadcastChannels(): {
  monitoring: BroadcastChannel | null;
  core: BroadcastChannel | null;
} {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    return { monitoring: null, core: null };
  }

  if (!monitoringChannel) {
    try {
      monitoringChannel = new BroadcastChannel(MONITORING_CHANNEL_NAME);
      monitoringChannel.onmessage = handleIncomingMessage;
      monitoringChannel.onmessageerror = (err) => {
        console.warn('Monitoring BroadcastChannel error:', err);
      };
    } catch (e) {
      console.warn('Failed to initialize monitoring BroadcastChannel:', e);
    }
  }

  if (!coreChannel) {
    try {
      coreChannel = new BroadcastChannel(CORE_CHANNEL_NAME);
      coreChannel.onmessage = handleIncomingMessage;
      coreChannel.onmessageerror = (err) => {
        console.warn('Core BroadcastChannel error:', err);
      };
    } catch (e) {
      console.warn('Failed to initialize core BroadcastChannel:', e);
    }
  }

  return { monitoring: monitoringChannel, core: coreChannel };
}

function handleIncomingMessage(event: MessageEvent<BroadcastMessagePayload>) {
  const payload = event.data;
  if (!payload || !payload.type) return;

  switch (payload.type) {
    case 'FEED_UPDATE':
      if (payload.feed && payload.feed.participant_id) {
        liveFeedsMemoryStore.set(payload.feed.participant_id, payload.feed);
        notifyFeedListeners(payload.feed);
      }
      break;

    case 'CAMERA_TOGGLE':
      if (payload.participantId) {
        const existing = liveFeedsMemoryStore.get(payload.participantId);
        if (existing) {
          existing.camera_active = !!payload.cameraActive;
          existing.last_heartbeat = payload.timestamp;
          if (payload.snapshotUrl) existing.last_snapshot_url = payload.snapshotUrl;
          liveFeedsMemoryStore.set(payload.participantId, existing);
          notifyFeedListeners(existing);
        }
      }
      break;

    case 'FACE_STATUS_CHANGE':
      if (payload.participantId) {
        const existing = liveFeedsMemoryStore.get(payload.participantId);
        if (existing) {
          existing.face_status = payload.faceStatus || 'NORMAL';
          existing.face_status_message = payload.faceMessage || '';
          if (payload.snapshotUrl) existing.last_snapshot_url = payload.snapshotUrl;
          existing.last_heartbeat = payload.timestamp;
          liveFeedsMemoryStore.set(payload.participantId, existing);
          notifyFeedListeners(existing);
        }
      }
      break;

    case 'PROCTOR_WARNING':
    case 'PROCTOR_WARNING_CLEAR':
    case 'STUDENT_LOCKED':
    case 'STUDENT_RESET':
    case 'SETTINGS_SYNC':
    case 'EXAMS_SYNC':
    case 'PARTICIPANTS_SYNC':
      notifyProctorListeners(payload);
      break;

    default:
      break;
  }
}

function notifyFeedListeners(feed: StudentMonitoringFeed) {
  const all = getAllLiveBroadcastFeeds();
  feedListeners.forEach((listener) => {
    try {
      listener(feed, all);
    } catch (err) {
      console.warn('Feed listener error:', err);
    }
  });
}

function notifyProctorListeners(payload: BroadcastMessagePayload) {
  proctorListeners.forEach((listener) => {
    try {
      listener(payload);
    } catch (err) {
      console.warn('Proctor listener error:', err);
    }
  });
}

/**
 * Return all current live feeds from in-memory BroadcastChannel cache
 */
export function getAllLiveBroadcastFeeds(): Record<string, StudentMonitoringFeed> {
  const obj: Record<string, StudentMonitoringFeed> = {};
  liveFeedsMemoryStore.forEach((v, k) => {
    obj[k] = v;
  });
  return obj;
}

/**
 * Broadcast Student Monitoring CCTV Feed with video snapshot and face heuristics
 */
export function broadcastStudentFeed(
  feedUpdate: Partial<StudentMonitoringFeed> & { participant_id: string }
): void {
  const now = Date.now();
  const existing = liveFeedsMemoryStore.get(feedUpdate.participant_id) || {
    participant_id: feedUpdate.participant_id,
    participant_name: feedUpdate.participant_name || 'Siswa',
    participant_number: feedUpdate.participant_number || feedUpdate.participant_id,
    exam_id: feedUpdate.exam_id || '',
    camera_active: false,
    last_heartbeat: now,
    face_status: 'NORMAL',
    current_question: 1,
    total_questions: 1,
    answered_count: 0,
    remaining_seconds: 0,
    violation_count: 0,
  };

  const updatedFeed: StudentMonitoringFeed = {
    ...existing,
    ...feedUpdate,
    last_heartbeat: now,
  };

  // Update local memory cache immediately
  liveFeedsMemoryStore.set(feedUpdate.participant_id, updatedFeed);

  // Notify listeners in the current tab/session
  notifyFeedListeners(updatedFeed);

  // Post via BroadcastChannel to other tabs/sessions instantly
  const { monitoring } = getBroadcastChannels();
  if (monitoring) {
    try {
      monitoring.postMessage({
        type: 'FEED_UPDATE',
        participantId: feedUpdate.participant_id,
        feed: updatedFeed,
        timestamp: now,
      });
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast instant face status change (e.g. NORMAL, LOOKING_AWAY, NO_FACE)
 */
export function broadcastFaceStatusChange(
  participantId: string,
  faceStatus: FaceStatus,
  faceMessage: string,
  snapshotUrl?: string
): void {
  const now = Date.now();
  const existing = liveFeedsMemoryStore.get(participantId);
  if (existing) {
    existing.face_status = faceStatus;
    existing.face_status_message = faceMessage;
    if (snapshotUrl) existing.last_snapshot_url = snapshotUrl;
    existing.last_heartbeat = now;
    liveFeedsMemoryStore.set(participantId, existing);
    notifyFeedListeners(existing);
  }

  const { monitoring } = getBroadcastChannels();
  if (monitoring) {
    try {
      monitoring.postMessage({
        type: 'FACE_STATUS_CHANGE',
        participantId,
        faceStatus,
        faceMessage,
        snapshotUrl,
        timestamp: now,
      });
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast camera toggle state (online / offline)
 */
export function broadcastCameraToggle(
  participantId: string,
  cameraActive: boolean,
  snapshotUrl?: string
): void {
  const now = Date.now();
  const existing = liveFeedsMemoryStore.get(participantId);
  if (existing) {
    existing.camera_active = cameraActive;
    existing.last_heartbeat = now;
    if (snapshotUrl) existing.last_snapshot_url = snapshotUrl;
    liveFeedsMemoryStore.set(participantId, existing);
    notifyFeedListeners(existing);
  }

  const { monitoring } = getBroadcastChannels();
  if (monitoring) {
    try {
      monitoring.postMessage({
        type: 'CAMERA_TOGGLE',
        participantId,
        cameraActive,
        snapshotUrl,
        timestamp: now,
      });
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast Proctor Warning to Student
 */
export function broadcastProctorWarning(participantId: string, message: string): void {
  const now = Date.now();
  const { core } = getBroadcastChannels();
  const payload: BroadcastMessagePayload = {
    type: 'PROCTOR_WARNING',
    participantId,
    warningMessage: message,
    timestamp: now,
  };

  notifyProctorListeners(payload);

  if (core) {
    try {
      core.postMessage(payload);
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast Proctor Warning Dismissal
 */
export function broadcastClearProctorWarning(participantId: string): void {
  const now = Date.now();
  const { core } = getBroadcastChannels();
  const payload: BroadcastMessagePayload = {
    type: 'PROCTOR_WARNING_CLEAR',
    participantId,
    timestamp: now,
  };

  notifyProctorListeners(payload);

  if (core) {
    try {
      core.postMessage(payload);
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast Lock Participant for Cheating
 */
export function broadcastLockStudent(participantId: string, lockReason: string): void {
  const now = Date.now();
  const { core } = getBroadcastChannels();
  const payload: BroadcastMessagePayload = {
    type: 'STUDENT_LOCKED',
    participantId,
    lockReason,
    timestamp: now,
  };

  notifyProctorListeners(payload);

  if (core) {
    try {
      core.postMessage(payload);
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Broadcast Unlock / Reset Student Session
 */
export function broadcastResetStudent(participantId: string): void {
  const now = Date.now();
  const { core } = getBroadcastChannels();
  const payload: BroadcastMessagePayload = {
    type: 'STUDENT_RESET',
    participantId,
    timestamp: now,
  };

  notifyProctorListeners(payload);

  if (core) {
    try {
      core.postMessage(payload);
    } catch (err) {
      console.warn('BroadcastChannel post error:', err);
    }
  }
}

/**
 * Subscribe to Live CCTV Monitoring Feeds broadcasted by any student session
 */
export function subscribeToMonitoringBroadcasts(
  callback: (feed: StudentMonitoringFeed, allFeeds: Record<string, StudentMonitoringFeed>) => void
): () => void {
  getBroadcastChannels(); // Ensure channel is initialized
  feedListeners.add(callback);

  // Deliver current in-memory feeds immediately on subscription
  const current = getAllLiveBroadcastFeeds();
  Object.values(current).forEach((feed) => {
    try {
      callback(feed, current);
    } catch (err) {
      console.warn('Initial feed delivery error:', err);
    }
  });

  return () => {
    feedListeners.delete(callback);
  };
}

/**
 * Subscribe to Proctor Intervention Broadcasts (Warnings, Locks, Resets)
 */
export function subscribeToProctorBroadcasts(
  callback: (payload: BroadcastMessagePayload) => void
): () => void {
  getBroadcastChannels();
  proctorListeners.add(callback);
  return () => {
    proctorListeners.delete(callback);
  };
}
