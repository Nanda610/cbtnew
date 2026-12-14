import { QuestionType, CognitiveLevel, EssayAIEvaluation } from '@/src/types/cbt.ts';
import {
  generateLksOfflineQuestion,
  generateBatchLksOfflineQuestions,
  type TkaMultipleChoiceType,
} from './kemendikdasmenCurriculum.ts';

const OFFLINE_MODE_KEY = 'cbt_smp_tka_offline_mode_v1';
const RELEASE_VERSION_LOCK_KEY = 'cbt_smp_tka_release_version_lock_v1';

export interface ReleaseVersionLockInfo {
  release_id: string;
  version_label: string;
  locked_at: string;
  isolated_from_aistudio: boolean;
  notes?: string;
}

declare global {
  interface Window {
    __CBT_STANDALONE_SNAPSHOT__?: {
      release_id: string;
      version_label: string;
      exported_at: string;
      isolated_from_aistudio: true;
      settings?: any;
      exams?: any[];
      participants?: any[];
      questions?: any[];
      results?: any[];
      accounts?: any[];
      scheduleSessions?: any[];
      roomProctors?: any[];
    };
  }
}

/**
 * Returns the embedded standalone snapshot if this app is running from an exported
 * standalone HTML / Hosting Luar package.
 */
export function getEmbeddedStandaloneSnapshot() {
  if (typeof window === 'undefined') return null;
  return window.__CBT_STANDALONE_SNAPSHOT__ || null;
}

/**
 * Checks whether the CBT application is running in 100% Offline Mandiri Mode.
 * Defaults to TRUE ("apliaksi jadikan offline") so the app operates 100% locally
 * via localStorage + BroadcastChannel + Web Speech API without requiring internet or external cloud.
 */
export function isOfflineModeEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname.toLowerCase();
  if (host.endsWith('.vercel.app') || host.endsWith('.vercel.dev')) {
    return false;
  }
  if (getEmbeddedStandaloneSnapshot()) {
    // Exported standalone HTML packages default to local offline storage isolation
    try {
      const stored = localStorage.getItem(OFFLINE_MODE_KEY);
      if (stored === null) {
        localStorage.setItem(OFFLINE_MODE_KEY, 'true');
        return true;
      }
      return stored !== 'false';
    } catch {
      return true;
    }
  }
  // Any non-local host is served by the shared CBT server, so always stay online
  // and follow the server state instead of an isolated local copy.
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  if (!isLocalHost) {
    return false;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }
  try {
    const stored = localStorage.getItem(OFFLINE_MODE_KEY);
    if (stored === null) {
      // Default to Online Mode enabled for multi-device realtime sync
      localStorage.setItem(OFFLINE_MODE_KEY, 'false');
      return false;
    }
    return stored !== 'false';
  } catch {
    return true;
  }
}

/**
 * Enables or disables 100% Offline Mandiri Mode and notifies all components.
 */
export function setOfflineModeEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(OFFLINE_MODE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(
      new CustomEvent('cbt:offline_mode_changed', {
        detail: { offline: enabled },
      })
    );
  } catch {
    // Ignore storage error
  }
}

/**
 * Gets the current Release Version Lock state.
 * Guarantees that once a release is published/exported to external hosting,
 * future changes in master never overwrite or affect this release.
 */
export function getReleaseVersionLock(): ReleaseVersionLockInfo {
  const embedded = getEmbeddedStandaloneSnapshot();
  if (embedded) {
    return {
      release_id: embedded.release_id || 'REL-STANDALONE-LOCKED',
      version_label: embedded.version_label || 'v1.0.0-Mandiri',
      locked_at: embedded.exported_at || new Date().toISOString(),
      isolated_from_aistudio: true,
      notes: 'Paket Rilis Mandiri Terkunci (Mode Terisolasi Permanen)',
    };
  }

  const defaultLock: ReleaseVersionLockInfo = {
    release_id: 'REL-2026-V1-MANDIRI',
    version_label: 'v1.0.0-Standalone',
    locked_at: new Date().toISOString(),
    isolated_from_aistudio: true,
    notes: 'Terisolasi 100% Mandiri & Database Lokal',
  };

  if (typeof window === 'undefined') return defaultLock;
  try {
    const raw = localStorage.getItem(RELEASE_VERSION_LOCK_KEY);
    if (!raw) {
      localStorage.setItem(RELEASE_VERSION_LOCK_KEY, JSON.stringify(defaultLock));
      return defaultLock;
    }
    return JSON.parse(raw);
  } catch {
    return defaultLock;
  }
}

/**
 * Locks and stamps a new release version so the current state is frozen for external hosting.
 */
export function lockCurrentReleaseVersion(versionLabel: string, notes?: string): ReleaseVersionLockInfo {
  const cleanLabel = (versionLabel || 'v1.0.0-Standalone').trim();
  const info: ReleaseVersionLockInfo = {
    release_id: `REL-${Date.now().toString(36).toUpperCase()}`,
    version_label: cleanLabel,
    locked_at: new Date().toISOString(),
    isolated_from_aistudio: true,
    notes:
      notes ||
      'Versi terkunci mandiri. Perubahan master selanjutnya tidak akan mengubah versi ini.',
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(RELEASE_VERSION_LOCK_KEY, JSON.stringify(info));
      window.dispatchEvent(new CustomEvent('cbt:version_lock_changed', { detail: info }));
    } catch {}
  }
  return info;
}

/**
 * Generates and downloads a 100% self-contained single-file HTML application (.html)
 * containing all compiled JS, CSS, KaTeX, and the frozen database snapshot.
 * When uploaded to Hosting Luar (cPanel, Netlify, Vercel, GitHub Pages, Blogger) or run offline,
 * it has ZERO external server dependencies and NEVER follows future edits made in master.
 */
export async function exportStandaloneHostingHtmlFile(
  snapshotData: Record<string, any>,
  versionLabel: string = 'v1.0-Mandiri'
): Promise<{ success: boolean; filename: string; mode: 'full-bundle' | 'client-bundle' }> {
  const lockInfo = lockCurrentReleaseVersion(versionLabel);
  const fullSnapshot = {
    release_id: lockInfo.release_id,
    version_label: lockInfo.version_label,
    exported_at: lockInfo.locked_at,
    isolated_from_aistudio: true as const,
    ...snapshotData,
  };

  const safeVer = lockInfo.version_label.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `CBT_TKA_SMP_Hosting_Mandiri_${safeVer}.html`;

  // 1. Try server-side compiler (/api/export-standalone-html) which inlines dist/assets/*.js & *.css
  try {
    const res = await fetch('/api/export-standalone-html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshot: fullSnapshot }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.html && typeof data.html === 'string') {
        const blob = new Blob([data.html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { success: true, filename, mode: 'full-bundle' };
      }
    }
  } catch {
    // Fallback to client-side inliner below if offline or static host
  }

  // 2. Client-side standalone builder fallback (collects current CSS & JS bundles from DOM/Cache)
  const styles: string[] = [];
  for (const sheet of Array.from(document.querySelectorAll('style'))) {
    if (sheet.textContent) styles.push(`<style>${sheet.textContent}</style>`);
  }
  for (const link of Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))) {
    try {
      const cssResp = await fetch(link.href);
      if (cssResp.ok) {
        const cssText = await cssResp.text();
        styles.push(`<style>${cssText}</style>`);
      }
    } catch {}
  }

  const scripts: string[] = [];
  for (const scr of Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))) {
    try {
      const jsResp = await fetch(scr.src);
      if (jsResp.ok) {
        const jsText = await jsResp.text();
        // Escape closing script tags inside JS string literals
        const safeJs = jsText.replace(/<\/script>/gi, '<\\/script>');
        scripts.push(`<script type="module">${safeJs}</script>`);
      }
    } catch {}
  }

  const snapshotJson = JSON.stringify(fullSnapshot).replace(/<\/script>/gi, '<\\/script>');
  const standaloneHtml = `<!doctype html>
<html lang="id" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="referrer" content="no-referrer" />
  <title>CBT TKA SMP - Aplikasi Mandiri (${lockInfo.version_label})</title>
  <script>
    // PAKET RILIS MANDIRI TERKUNCI - 100% MODE MANDIRI TERISOLASI
    // Perubahan master selanjutnya TIDAK AKAN mempengaruhi aplikasi ini.
    window.__CBT_STANDALONE_SNAPSHOT__ = ${snapshotJson};
  </script>
  ${styles.join('\n  ')}
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen font-sans antialiased selection:bg-indigo-600 selection:text-white">
  <div id="root"></div>
  ${scripts.join('\n  ')}
</body>
</html>`;

  const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return { success: true, filename, mode: 'client-bundle' };
}

/**
 * Converts raw SVG string to a browser-safe base64 data URI without Node Buffer
 */
export function browserSvgToDataUri(rawSvg: string): string {
  try {
    let clean = rawSvg.trim();
    if (!clean.includes('xmlns=')) {
      clean = clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const encoded = btoa(unescape(encodeURIComponent(clean)));
    return `data:image/svg+xml;base64,${encoded}`;
  } catch {
    return `data:image/svg+xml;utf8,${encodeURIComponent(rawSvg)}`;
  }
}

/**
 * Generates an educational SVG diagram stimulus 100% offline in the browser
 */
export function generateOfflineSubjectSvg(subject: string, topic: string): string {
  const s = (subject || '').toLowerCase();
  const t = (topic || '').toLowerCase();

  if (s.includes('matematika') || t.includes('pythagoras') || t.includes('segitiga') || t.includes('geometri')) {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="460" height="280">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="460" height="280" rx="16" fill="url(#bg)" stroke="#334155" stroke-width="2"/>
      <text x="230" y="32" fill="#38bdf8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">STIMULUS GEOMETRI • TEOREMA PYTHAGORAS</text>
      <polygon points="120,220 340,220 120,80" fill="rgba(14, 165, 233, 0.15)" stroke="#38bdf8" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 120,200 L 140,200 L 140,220" fill="none" stroke="#f59e0b" stroke-width="2"/>
      <circle cx="120" cy="80" r="5" fill="#f43f5e"/>
      <text x="105" y="75" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">A</text>
      <circle cx="120" cy="220" r="5" fill="#f43f5e"/>
      <text x="100" y="235" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">B (90°)</text>
      <circle cx="340" cy="220" r="5" fill="#f43f5e"/>
      <text x="355" y="230" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">C</text>
      <text x="75" y="155" fill="#a5f3fc" font-family="sans-serif" font-size="13" font-weight="bold">AB = 6 cm</text>
      <text x="220" y="245" fill="#a5f3fc" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">BC = 8 cm</text>
      <text x="245" y="140" fill="#fde047" font-family="sans-serif" font-size="14" font-weight="bold">AC = ? cm</text>
    </svg>`;
    return browserSvgToDataUri(raw);
  }

  if (s.includes('ipa') || s.includes('fisika') || t.includes('listrik') || t.includes('ohm')) {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="460" height="280">
      <rect width="460" height="280" rx="16" fill="#090d16" stroke="#4338ca" stroke-width="2"/>
      <text x="230" y="32" fill="#818cf8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">DIAGRAM RANGKAIAN LISTRIK TERTUTUP</text>
      <rect x="80" y="65" width="300" height="150" fill="none" stroke="#38bdf8" stroke-width="3" rx="8"/>
      <rect x="200" y="60" width="60" height="10" fill="#090d16"/>
      <line x1="215" y1="52" x2="215" y2="78" stroke="#f43f5e" stroke-width="4"/>
      <line x1="240" y1="58" x2="240" y2="72" stroke="#60a5fa" stroke-width="3"/>
      <text x="228" y="44" fill="#fbbf24" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">V = 12 Volt</text>
      <rect x="68" y="120" width="24" height="40" fill="#090d16" stroke="#a855f7" stroke-width="2" rx="4"/>
      <text x="45" y="145" fill="#c084fc" font-family="sans-serif" font-size="12" font-weight="bold">R₁ = 4Ω</text>
      <rect x="368" y="120" width="24" height="40" fill="#090d16" stroke="#a855f7" stroke-width="2" rx="4"/>
      <text x="400" y="145" fill="#c084fc" font-family="sans-serif" font-size="12" font-weight="bold">R₂ = 2Ω</text>
      <path d="M 130,65 L 145,60 L 145,70 Z" fill="#22c55e"/>
      <text x="140" y="90" fill="#4ade80" font-family="sans-serif" font-size="12" font-weight="bold">I = ? Ampere</text>
    </svg>`;
    return browserSvgToDataUri(raw);
  }

  if (s.includes('biologi') || t.includes('sel') || t.includes('tumbuhan')) {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="460" height="280">
      <rect width="460" height="280" rx="16" fill="#022c22" stroke="#059669" stroke-width="2"/>
      <text x="230" y="32" fill="#34d399" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">STRUKTUR SEL TUMBUHAN (BIOLOGI)</text>
      <polygon points="100,70 360,70 400,210 140,210" fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" stroke-width="4"/>
      <ellipse cx="230" cy="140" rx="70" ry="35" fill="rgba(56, 189, 248, 0.3)" stroke="#38bdf8" stroke-width="2"/>
      <text x="230" y="145" fill="#bae6fd" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Vakuola Besar</text>
      <circle cx="330" cy="120" r="22" fill="#6366f1" stroke="#818cf8" stroke-width="2"/>
      <circle cx="330" cy="120" r="8" fill="#e0e7ff"/>
      <text x="330" y="160" fill="#e0e7ff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Nukleus</text>
      <ellipse cx="150" cy="120" rx="18" ry="10" fill="#15803d" stroke="#4ade80" stroke-width="2"/>
      <text x="150" y="145" fill="#86efac" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Kloroplas</text>
    </svg>`;
    return browserSvgToDataUri(raw);
  }

  if (s.includes('informatika') || t.includes('algoritma') || t.includes('flowchart')) {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="460" height="280">
      <rect width="460" height="280" rx="16" fill="#0f172a" stroke="#3b82f6" stroke-width="2"/>
      <text x="230" y="32" fill="#60a5fa" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">DIAGRAM ALIR (FLOWCHART) ALGORITMA</text>
      <rect x="180" y="55" width="100" height="30" rx="15" fill="#2563eb" stroke="#93c5fd" stroke-width="2"/>
      <text x="230" y="75" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">MULAI</text>
      <line x1="230" y1="85" x2="230" y2="115" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="230,115 300,150 230,185 160,150" fill="#d97706" stroke="#fcd34d" stroke-width="2"/>
      <text x="230" y="153" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Nilai ≥ 75?</text>
      <text x="315" y="145" fill="#4ade80" font-family="sans-serif" font-size="11" font-weight="bold">Ya</text>
      <line x1="300" y1="150" x2="350" y2="150" stroke="#4ade80" stroke-width="2"/>
      <rect x="350" y="135" width="90" height="30" rx="6" fill="#16a34a"/>
      <text x="395" y="154" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">TUNTAS</text>
      <text x="240" y="205" fill="#f87171" font-family="sans-serif" font-size="11" font-weight="bold">Tidak</text>
      <line x1="230" y1="185" x2="230" y2="225" stroke="#f87171" stroke-width="2"/>
      <rect x="180" y="225" width="100" height="30" rx="6" fill="#dc2626"/>
      <text x="230" y="245" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">REMEDIAL</text>
    </svg>`;
    return browserSvgToDataUri(raw);
  }

  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="460" height="280">
    <rect width="460" height="280" rx="16" fill="#090d16" stroke="#475569" stroke-width="2"/>
    <rect x="25" y="25" width="410" height="230" rx="12" fill="#1e293b" stroke="#334155"/>
    <text x="230" y="55" fill="#38bdf8" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">STIMULUS LITERASI • ${(subject || 'KURIKULUM SMP').toUpperCase()}</text>
    <line x1="50" y1="70" x2="410" y2="70" stroke="#475569" stroke-width="1.5"/>
    <rect x="50" y="90" width="110" height="85" rx="8" fill="#3b82f6" fill-opacity="0.2" stroke="#60a5fa"/>
    <text x="105" y="138" fill="#93c5fd" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">INFOGRAFIS</text>
    <rect x="180" y="95" width="220" height="12" rx="3" fill="#cbd5e1"/>
    <rect x="180" y="115" width="200" height="10" rx="3" fill="#94a3b8"/>
    <rect x="180" y="135" width="210" height="10" rx="3" fill="#94a3b8"/>
    <rect x="180" y="155" width="160" height="10" rx="3" fill="#94a3b8"/>
    <rect x="50" y="195" width="350" height="40" rx="6" fill="#0f172a" stroke="#475569"/>
    <text x="225" y="220" fill="#fde047" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle">Konsep: ${topic || subject} (Kurikulum Nasional)</text>
  </svg>`;
  return browserSvgToDataUri(raw);
}

/**
 * Generates a complete TKA SMP curriculum question 100% offline in the client browser
 * tailored to the selected subject, topic, and class level (Kelas 7, 8, or 9 LKS Kemendikdasmen).
 */
export function generateOfflineQuestionClient(params: {
  subjectName: string;
  topic?: string;
  questionType?: QuestionType;
  cognitiveLevel?: CognitiveLevel;
  includeImage?: boolean | 'auto';
  customInstruction?: string;
  gradeLevel?: string;
  targetClasses?: string[];
}) {
  const {
    subjectName,
    topic = '',
    questionType = 'PG_SEDERHANA',
    cognitiveLevel = 'C3_MENGAPLIKASI',
    includeImage = 'auto',
    gradeLevel,
    targetClasses,
  } = params;

  const cleanTopic = topic.toLowerCase().trim();
  const spamKeywords = ['gosip artis', 'selebgram', 'judi online', 'slot gacor', 'prank', 'film porno'];
  for (const spam of spamKeywords) {
    if (cleanTopic.includes(spam)) {
      return {
        success: false,
        is_relevant: false,
        rejection_reason: `Topik "${topic}" berada di luar materi akademik kurikulum ${subjectName}.`,
        subject_match: subjectName,
        topic,
        question_type: questionType,
        cognitive_level: cognitiveLevel,
        score_weight: 10,
        question_text: '',
        has_image: false,
        explanation: '',
      };
    }
  }

  return {
    ...generateLksOfflineQuestion({
      subjectName,
      topic,
      targetClasses,
      gradeLevel,
      questionType,
      cognitiveLevel,
      includeImage,
    }),
    source_mode: 'offline-lks' as const,
  };
}

/**
 * Generates a batch of TKA multiple-choice questions (PG Sederhana, PG Kompleks, PG Benar-Salah)
 * tailored to the selected subject and class level offline.
 */
export function generateOfflineBatchQuestionsClient(params: {
  subjectName: string;
  topic?: string;
  questionCount?: number;
  tkaTypes?: TkaMultipleChoiceType[];
  cognitiveLevel?: CognitiveLevel | 'AUTO_MIX';
  includeImage?: boolean | 'auto';
  gradeLevel?: string;
  targetClasses?: string[];
}) {
  return generateBatchLksOfflineQuestions(params);
}

/**
 * Evaluates a student's essay answer 100% offline in the browser using rubric keyword & length heuristics
 */
export function gradeEssayOfflineClient(params: {
  questionText: string;
  studentAnswer: string;
  guidelines?: string[];
  sampleAnswer?: string;
  maxScore?: number;
}): EssayAIEvaluation {
  const { studentAnswer = '', guidelines = [], sampleAnswer = '', maxScore = 20 } = params;
  const cleanAnswer = studentAnswer.trim();
  const max = Number(maxScore) || 20;

  if (!cleanAnswer) {
    return {
      score: 0,
      maxScore: max,
      reasoning_quality: 'Perlu Perbaikan',
      feedback: 'Peserta belum menuliskan jawaban uraian (Evaluasi Offline Lokal).',
      criteria_breakdown: {
        penalaran: 'Belum ada jawaban yang dituliskan.',
        argumen: 'Argumen pendukung belum disertakan.',
        langkah_sistematis: 'Langkah penyelesaian belum diuraikan.',
      },
    };
  }

  const refWords = `${sampleAnswer} ${guidelines.join(' ')}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const uniqueKeywords = Array.from(new Set(refWords));
  const ansLower = cleanAnswer.toLowerCase();
  const matchedKeywords = uniqueKeywords.filter((kw) => ansLower.includes(kw));

  const keywordRatio =
    uniqueKeywords.length > 0 ? Math.min(1, (matchedKeywords.length / uniqueKeywords.length) * 1.45) : 0.75;
  const lengthRatio = Math.min(1, cleanAnswer.length / Math.max(40, (sampleAnswer || '').length * 0.65));

  const accuracy = Math.min(100, Math.round((keywordRatio * 0.65 + lengthRatio * 0.35) * 100));
  const score = Math.round((accuracy / 100) * max * 10) / 10;

  const reasoningQuality: EssayAIEvaluation['reasoning_quality'] =
    accuracy >= 85
      ? 'Sangat Baik'
      : accuracy >= 70
      ? 'Baik'
      : accuracy >= 50
      ? 'Cukup'
      : 'Perlu Perbaikan';

  return {
    score,
    maxScore: max,
    reasoning_quality: reasoningQuality,
    feedback:
      accuracy >= 80
        ? 'Jawaban sangat baik, argumentasi logis dan memenuhi kriteria rubrik penilaian (Evaluasi Offline Lokal).'
        : accuracy >= 55
        ? 'Jawaban cukup relevan namun masih dapat dilengkapi dengan penjabaran konsep yang lebih rinci (Evaluasi Offline Lokal).'
        : 'Jawaban masih terlalu singkat dan belum mencakup konsep kunci pada rubrik (Evaluasi Offline Lokal).',
    criteria_breakdown: {
      penalaran:
        accuracy >= 70
          ? 'Konsep utama dan hubungan sebab-akibat dipahami dengan baik.'
          : 'Penalaran konsep masih perlu diperjelas sesuai rubrik.',
      argumen:
        matchedKeywords.length > 0
          ? `Memuat kata kunci materi (${matchedKeywords.slice(0, 5).join(', ')}).`
          : 'Perlu menambahkan istilah kunci ilmiah sesuai materi.',
      langkah_sistematis:
        cleanAnswer.length >= 60
          ? 'Uraian disusun secara runtut dan memadai.'
          : 'Penjabaran langkah penyelesaian masih terlalu ringkas.',
    },
  };
}

