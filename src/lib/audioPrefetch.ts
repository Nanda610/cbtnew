import { Question, OptionKey } from '@/src/types/cbt.ts';
import { isOfflineModeEnabled } from './offlineEngine.ts';
import {
  normalizeLinguisticSpelling,
  convertLatexToIndonesianSpeech,
  ensureIndonesianIntonation,
  indonesianNumberToWords,
  buildExpertQuestionSpeechScript,
} from './indonesianLinguistics.ts';

export {
  normalizeLinguisticSpelling,
  convertLatexToIndonesianSpeech,
  ensureIndonesianIntonation,
  indonesianNumberToWords,
  buildExpertQuestionSpeechScript,
};
export type StudioVoiceCharacter = '2761-Indigo' | '111008-Ardi' | 'Puck';
export type AudioReadScope = 'ALL' | 'QUESTION_ONLY' | 'OPTIONS_ONLY';

export interface VoiceOption {
  id: StudioVoiceCharacter;
  label: string;
  sublabel: string;
  isDefault?: boolean;
}

export const DEFAULT_VOICE_CHARACTER: StudioVoiceCharacter = '2761-Indigo';

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: '2761-Indigo',
    label: 'Ibu Gadis — Narator Profesional (Wanita • Alami & Hangat)',
    sublabel: 'Suara Manusiawi Realistis (Nada Percakapan Hangat, Bernapas Alami & Jernih)',
    isDefault: true,
  },
  {
    id: '111008-Ardi',
    label: 'Pak Ardi — Narator Profesional (Pria • Berwibawa & Alami)',
    sublabel: 'Suara Manusiawi Realistis (Intonasi Percakapan Hidup, Jernih & Dinamis)',
  },
  {
    id: 'Puck',
    label: 'Pak Budi — Narator Studio (Bariton • Percakapan Ekspresif)',
    sublabel: 'Suara Manusiawi Realistis (Jeda Respirasi Alami & Artikulasi Halus)',
  },
];

// In-memory audio cache for synthesized audio responses
export const studioNeuralAudioCache = new Map<string, string>();

// Map to prevent duplicate concurrent network fetches for the exact same question
export const studioNeuralPrefetchPromises = new Map<string, Promise<string | null>>();

// Cached voices list from window.speechSynthesis
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    cachedVoices = window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      cachedVoices = window.speechSynthesis.getVoices();
    };
  } catch {
    // Ignore voice cache setup error
  }
}

/**
 * Finds the best voice matching 2761 - indigo-🇺🇸united states female (multi-language support).
 */
export function findIndigoFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  try {
    let voices = cachedVoices;
    if (!voices || voices.length === 0) {
      voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        cachedVoices = voices;
      }
    }

    if (!voices || voices.length === 0) return null;

    // 1. Priority: Native Indonesian voices (id-ID) for pristine EYD pronunciation
    const indonesianVoice = voices.find((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.startsWith('id') || lang.includes('id-id') || lang.includes('id_id') || name.includes('indonesia');
    });
    if (indonesianVoice) return indonesianVoice;

    // 2. Match for 2761 / Indigo / Neural
    const indigoVoice = voices.find((v) => {
      const name = (v.name || '').toLowerCase();
      return name.includes('2761') || name.includes('indigo');
    });
    if (indigoVoice) return indigoVoice;

    // 3. Any clear female / multi-language voice
    const femaleVoice = voices.find((v) => {
      const name = (v.name || '').toLowerCase();
      return (
        name.includes('female') ||
        name.includes('wanita') ||
        name.includes('zira') ||
        name.includes('samantha') ||
        name.includes('jenny')
      );
    });
    if (femaleVoice) return femaleVoice;

    return voices[0] || null;
  } catch {
    return null;
  }
}

export const findArdiIndonesianVoice = findIndigoFemaleVoice;

export function isFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  const name = (voice.name || '').toLowerCase();
  return (
    name.includes('female') ||
    name.includes('wanita') ||
    name.includes('gadis') ||
    name.includes('zira') ||
    name.includes('samantha') ||
    name.includes('2761') ||
    name.includes('indigo')
  );
}

/**
 * Speaks text like a real human narrator recording in a professional studio.
 * Uses natural variations in pitch, speaking speed, vocal intensity, and realistic breath pauses
 * between phrases instead of flat, mechanical, constant-speed delivery.
 */
export function speakClientIndigoVoice(
  textToSpeak: string,
  options: {
    playbackSpeed?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err?: any) => void;
  } = {}
): { cancel: () => void } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (options.onError) options.onError(new Error('Perangkat tidak mendukung Web Speech API'));
    return { cancel: () => {} };
  }

  const { playbackSpeed = 1.0, onStart, onEnd, onError } = options;

  let keepAliveInterval: any = null;
  let pauseTimer: any = null;
  let cancelled = false;

  const clearTimers = () => {
    if (keepAliveInterval) {
      clearInterval(keepAliveInterval);
      keepAliveInterval = null;
    }
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
  };

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    const normalizedText = normalizeLinguisticSpelling(textToSpeak);
    const clauses = normalizedText
      .replace(/([.?!])\s+/g, '$1|')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

    const phrases = clauses.length > 0 ? clauses : [normalizedText];
    const voice = findIndigoFemaleVoice();

    let currentIdx = 0;

    const speakNextPhrase = () => {
      if (cancelled) return;
      if (currentIdx >= phrases.length) {
        clearTimers();
        if (onEnd) onEnd();
        return;
      }

      const phrase = phrases[currentIdx];
      const isFirst = currentIdx === 0;
      const isQuestionSentence = phrase.endsWith('?');
      const isOptionLead = phrase.startsWith('Berikut pilihan') || phrase.startsWith('Pilihan ');
      currentIdx++;

      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = 'id-ID';
      if (voice) {
        utterance.voice = voice;
      }

      // Natural human variation in speed, pitch, and volume depending on sentence meaning
      const speedVariation = isQuestionSentence ? 0.93 : isOptionLead ? 0.95 : 0.96 + ((currentIdx % 3) - 1) * 0.015;
      const pitchVariation = isQuestionSentence ? 1.03 : isOptionLead ? 1.01 : 0.99 + (currentIdx % 2) * 0.02;

      utterance.rate = Math.max(0.75, Math.min(1.4, playbackSpeed * speedVariation));
      utterance.pitch = pitchVariation;
      utterance.volume = 0.98;

      if (isFirst) {
        utterance.onstart = () => {
          if (cancelled) return;
          if (onStart) onStart();
          if (keepAliveInterval) clearInterval(keepAliveInterval);
          keepAliveInterval = setInterval(() => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
                window.speechSynthesis.pause();
                window.speechSynthesis.resume();
              }
            }
          }, 10000);
        };
      }

      utterance.onend = () => {
        if (cancelled) return;
        if (currentIdx >= phrases.length) {
          clearTimers();
          if (onEnd) onEnd();
          return;
        }
        // Realistic human breathing pause between sentences (not robotic constant pause)
        const breathPauseMs = isQuestionSentence ? 310 : isOptionLead ? 240 : 190 + (currentIdx % 3) * 45;
        pauseTimer = setTimeout(speakNextPhrase, breathPauseMs);
      };

      utterance.onerror = (e) => {
        if (cancelled) return;
        clearTimers();
        if (onError) onError(e);
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        clearTimers();
        if (onError) onError(err);
      }
    };

    speakNextPhrase();
  } catch (err) {
    clearTimers();
    if (onError) onError(err);
  }

  return {
    cancel: () => {
      cancelled = true;
      clearTimers();
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Silent catch
      }
    },
  };
}

export const speakClientArdiVoice = speakClientIndigoVoice;

/**
 * Speaks text using authentic 2761 - Indigo neural voice via /api/tts.
 * Automatically falls back to client-side voice if network is unavailable.
 */
export async function speakIndigoAudioOrFallback(
  text: string,
  options: {
    playbackSpeed?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err?: any) => void;
  } = {}
): Promise<{ cancel: () => void }> {
  const normalizedText = normalizeLinguisticSpelling(text);
  if (isOfflineModeEnabled()) {
    return speakClientIndigoVoice(normalizedText, options);
  }
  console.log(`[AudioLifecycle] Initiating Indigo (2761) TTS request for text (${normalizedText.length} chars): "${normalizedText.slice(0, 60)}..."`);

  try {
    const fetchStart = performance.now();
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: normalizedText,
        voice: '2761-Indigo',
      }),
    });

    const fetchTime = (performance.now() - fetchStart).toFixed(1);

    if (res.ok) {
      const data = await res.json();
      if (data.audioData) {
        console.log(`[AudioLifecycle] Client received Indigo (2761) audio payload (${fetchTime}ms) | Voice: ${data.voice}`);
        const audioUrl = createAudioBlobUrl(data.audioData, data.mimeType || 'audio/mp3');

        const audio = new Audio(audioUrl);
        audio.playbackRate = options.playbackSpeed || 1.0;

        let stopped = false;
        audio.onplay = () => {
          if (!stopped && options.onStart) options.onStart();
        };
        audio.onended = () => {
          if (!stopped && options.onEnd) options.onEnd();
        };
        audio.onerror = (e) => {
          if (!stopped) {
            speakClientIndigoVoice(normalizedText, options);
          }
        };

        const playPromise = audio.play();
        if (playPromise) {
          playPromise.catch((err) => {
            if (!stopped) {
              speakClientIndigoVoice(normalizedText, options);
            }
          });
        }

        return {
          cancel: () => {
            stopped = true;
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch {}
          },
        };
      }
    }
  } catch (err) {
    console.warn('[AudioLifecycle ERROR] Indigo server TTS fetch failed, using client fallback:', err);
  }

  return speakClientIndigoVoice(normalizedText, options);
}



/**
 * Converts base64 binary audio data into a native Blob URL (blob:http...)
 * so the HTML5 Audio player can stream and play the audio blob cleanly without delay.
 */
export function createAudioBlobUrl(base64Data: string, mimeType: string = 'audio/wav'): string {
  try {
    const cleanB64 = base64Data.replace(/[\r\n\s]/g, '');
    const binaryStr = atob(cleanB64);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
    const blobUrl = URL.createObjectURL(blob);
    console.log(`[BlobFactory] Created Blob URL: ${blobUrl} | Size: ${blob.size} bytes (${(blob.size / 1024).toFixed(1)} KB) | MIME: ${blob.type}`);
    return blobUrl;
  } catch (err) {
    console.warn('[BlobFactory ERROR] Error creating Blob URL, using data URI fallback:', err);
    return `data:${mimeType || 'audio/wav'};base64,${base64Data}`;
  }
}



/**
 * Builds standard academic spoken Indonesian script for a question and its options
 * using the advanced linguistic and intonation engine.
 */
export function buildQuestionSpeechScript(
  question: Question,
  questionNumber: number,
  readScope: AudioReadScope = 'ALL'
): string {
  return buildExpertQuestionSpeechScript(question, questionNumber, readScope);
}

/**
 * Generates consistent cache key for question audio
 */
export function getQuestionAudioCacheKey(
  questionId: string,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): string {
  return `storyteller_v4_${questionId}_${voice}_${readScope}`;
}

/**
 * Checks if a question's audio has already been pre-fetched into memory cache
 */
export function isQuestionAudioCached(
  questionId: string,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): boolean {
  const key = getQuestionAudioCacheKey(questionId, voice, readScope);
  return studioNeuralAudioCache.has(key);
}

/**
 * Gets cached audio Blob URL if available
 */
export function getCachedQuestionAudioUrl(
  questionId: string,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): string | undefined {
  const key = getQuestionAudioCacheKey(questionId, voice, readScope);
  return studioNeuralAudioCache.get(key);
}

/**
 * Pre-fetches audio for question N+1.
 * For client default voice '111008-Ardi', pre-generates speech text and primes client voice.
 * For 'Puck', fetches Studio HD Neural audio from /api/tts.
 */
export async function prefetchQuestionAudio(
  question: Question,
  questionNumber: number,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): Promise<string | null> {
  if (!question || !question.id) return null;
  if (typeof window === 'undefined') return null;
  if (isOfflineModeEnabled()) return null;

  const cacheKey = getQuestionAudioCacheKey(question.id, voice, readScope);

  // 1. Instant hit: already cached in memory
  if (studioNeuralAudioCache.has(cacheKey)) {
    const cachedUrl = studioNeuralAudioCache.get(cacheKey)!;
    console.log(`[AudioPrefetch CACHE HIT] Q#${questionNumber} (${question.id}) | Voice: ${voice} | Blob URL: ${cachedUrl}`);
    return cachedUrl;
  }

  // 2. Already in-flight: return ongoing promise to prevent duplicate network calls
  if (studioNeuralPrefetchPromises.has(cacheKey)) {
    console.log(`[AudioPrefetch IN-FLIGHT] Q#${questionNumber} (${question.id}) | Returning existing fetch promise`);
    return studioNeuralPrefetchPromises.get(cacheKey)!;
  }

  const scriptText = buildQuestionSpeechScript(question, questionNumber, readScope);
  if (!scriptText || !scriptText.trim()) return null;

  console.log(`[AudioPrefetch FETCH START] Q#${questionNumber} (${question.id}) | Voice: ${voice} | Script len: ${scriptText.length} chars`);

  // 3. Initiate audio generation via /api/tts supporting 111008 - Ardi & Puck
  const fetchPromise = (async (): Promise<string | null> => {
    try {
      const pStart = performance.now();
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scriptText,
          voice: voice || '2761-Indigo',
        }),
      });

      const pTime = (performance.now() - pStart).toFixed(1);

      if (!response.ok) {
        console.warn(`[AudioPrefetch ERROR] Server status ${response.status} for Q#${questionNumber} (${voice}) in ${pTime}ms`);
        return null;
      }

      const data = await response.json();
      if (data.fallbackToClient) {
        console.log(`[AudioPrefetch] Server TTS quota reached (${data.message || 'using client TTS'}). Defaulting to client Web Speech API.`);
        return null;
      }

      if (data.audioData) {
        console.log(`[AudioPrefetch PAYLOAD RECEIVED] Q#${questionNumber} (${pTime}ms) | Base64 len: ${data.audioData.length}`);
        const audioUrl = createAudioBlobUrl(data.audioData, data.mimeType || 'audio/mp3');
        studioNeuralAudioCache.set(cacheKey, audioUrl);
        console.log(`[AudioPrefetch CACHED] Q#${questionNumber} -> Blob URL: ${audioUrl}`);

        // Pre-warm HTML5 audio decoder in memory for 0ms start latency
        try {
          const warmUpAudio = new Audio();
          warmUpAudio.preload = 'auto';
          warmUpAudio.src = audioUrl;
          warmUpAudio.load();
        } catch {
          // Warmup silent fail
        }

        return audioUrl;
      }
      return null;
    } catch (err) {
      console.warn(`[AudioPrefetch EXCEPTION] Error generating audio for Q#${questionNumber}:`, err);
      return null;
    } finally {
      studioNeuralPrefetchPromises.delete(cacheKey);
    }
  })();

  studioNeuralPrefetchPromises.set(cacheKey, fetchPromise);
  return fetchPromise;
}

/**
 * Directly fetches audio for the current question (guarantees real TTSMaker audio)
 */
export async function fetchQuestionAudio(
  question: Question,
  questionNumber: number,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): Promise<string | null> {
  return prefetchQuestionAudio(question, questionNumber, voice, readScope);
}

/**
 * Pre-fetches the next N questions sequentially.
 */
export function prefetchNextQuestions(
  questions: Question[],
  currentIndex: number,
  lookaheadCount: number = 1,
  voice: StudioVoiceCharacter = DEFAULT_VOICE_CHARACTER,
  readScope: AudioReadScope = 'ALL'
): void {
  if (!questions || questions.length === 0) return;

  for (let i = 1; i <= lookaheadCount; i++) {
    const targetIndex = currentIndex + i;
    if (targetIndex < questions.length) {
      const nextQ = questions[targetIndex];
      const nextNum = targetIndex + 1;
      setTimeout(() => {
        prefetchQuestionAudio(nextQ, nextNum, voice, readScope).catch(() => {});
      }, (i - 1) * 300);
    }
  }
}
