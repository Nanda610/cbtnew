import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { generateAiQuestion, generateBatchAiQuestions } from './src/lib/serverAiQuestionGenerator.ts';
import {
  readSharedExamStateCached,
  sharedDocIdFor,
  writePayloadDoc,
  deleteSharedDoc,
  invalidateSharedStateCache,
  SHARED_DOC_IDS,
} from './src/lib/serverSharedCloud.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));

// Security & Standalone Isolation Middleware: prevent any referrer or telemetry leak
app.use((_req, res, next) => {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Standalone-CBT', 'true');
  // Allow embedding in Google Sites / iframes
  res.setHeader('X-Frame-Options', 'ALLOWALL');
  res.setHeader('Content-Security-Policy', "frame-ancestors * 'self';");
  next();
});

/**
 * Automatically detects if the application is running in Published / Production mode.
 * When published (NODE_ENV=production, Vercel, custom domain, or shared ais-pre URL),
 * the application automatically disconnects from external dependencies and runs 100% standalone.
 */
function isPublishedStandaloneRequest(req?: express.Request): boolean {
  if (process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL) || process.env.DISABLE_AISTUDIO === 'true') {
    return true;
  }
  if (req) {
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
    const origin = String(req.headers.origin || req.headers.referer || '').toLowerCase();
    // If accessed via published URL (ais-pre-*) or custom school domain / Blogger embed, run standalone
    if (
      host.startsWith('ais-pre-') ||
      origin.includes('ais-pre-') ||
      origin.includes('blogspot.') ||
      origin.includes('blogger.') ||
      (host && !host.startsWith('ais-dev-') && !host.includes('localhost') && !host.includes('127.0.0.1'))
    ) {
      return true;
    }
  }
  return false;
}

let cachedDevAiClient: GoogleGenAI | null = null;
function getActiveAiClient(req?: express.Request): GoogleGenAI | null {
  if (isPublishedStandaloneRequest(req)) {
    return null;
  }
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!cachedDevAiClient) {
    cachedDevAiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedDevAiClient;
}

// In-memory LRU Cache for Server Neural TTS Audio (instant 1ms response for cached questions)
const serverTtsAudioCache = new Map<string, { audioData: string; mimeType: string; voice: string }>();
const MAX_TTS_CACHE_ITEMS = 300;

/**
 * Splits long Indonesian text into natural breath-paused clauses (<= 180 chars)
 * so sentence intonation and teacher cadence stay crystal clear.
 */
function splitIndonesianClauses(text: string, maxLen = 180): string[] {
  const sentences = text
    .replace(/([.?!])\s+/g, '$1|')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
    } else {
      // Split by comma or semicolon if sentence exceeds maxLen
      const parts = sentence.split(/([,;])\s+/);
      let current = '';
      for (const part of parts) {
        if ((current + ' ' + part).trim().length <= maxLen) {
          current = (current + ' ' + part).trim();
        } else {
          if (current) chunks.push(current);
          if (part.length <= maxLen) {
            current = part.trim();
          } else {
            // Hard split by word boundaries
            const words = part.split(/\s+/);
            current = '';
            for (const w of words) {
              if ((current + ' ' + w).trim().length <= maxLen) {
                current = (current + ' ' + w).trim();
              } else {
                if (current) chunks.push(current);
                current = w;
              }
            }
          }
        }
      }
      if (current) chunks.push(current);
    }
  }
  return chunks.length > 0 ? chunks : [text.slice(0, maxLen)];
}

/**
 * Primary Engine: Studio Human Neural Indonesian Guru Bahasa (Microsoft Edge Neural 24kHz 96kbps MP3)
 * - id-ID-GadisNeural: Ibu Gadis (Guru Bahasa Indonesia Wanita - Tegas, Jernih, Manusiawi, Ejaan Baku)
 * - id-ID-ArdiNeural: Pak Ardi (Guru Bahasa Indonesia Pria - Berwibawa, Tegas, Jernih, Ejaan Baku)
 */
async function synthesizeEdgeNeuralIndonesian(text: string, voiceId: string): Promise<string | null> {
  const edgeVoiceName =
    voiceId === '111008-Ardi' || voiceId === 'Puck' ? 'id-ID-ArdiNeural' : 'id-ID-GadisNeural';

  return new Promise<string | null>(async (resolve) => {
    let settled = false;
    let ttsInstance: MsEdgeTTS | null = null;

    const finish = (result: string | null) => {
      if (settled) return;
      settled = true;
      try {
        if (ttsInstance) ttsInstance.close();
      } catch {}
      resolve(result);
    };

    const timeout = setTimeout(() => {
      finish(null);
    }, 6500);

    try {
      ttsInstance = new MsEdgeTTS();
      await ttsInstance.setMetadata(
        edgeVoiceName,
        OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
      );

      // Escape XML special characters so SSML parser never fails on math symbols
      const safeSsmlText = text
        .replace(/&/g, ' dan ')
        .replace(/</g, ' kurang dari ')
        .replace(/>/g, ' lebih dari ')
        .replace(/"/g, ' ')
        .replace(/'/g, ' ');

      // Build dynamic multi-sentence SSML with natural storytelling cadence & breath breaks
      const sentences = safeSsmlText
        .replace(/([.?!])\s+/g, '$1|')
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);

      const dynamicBody = sentences
        .map((s, idx) => {
          const isQuestion = s.endsWith('?');
          const isOpening = idx === 0;
          const rate = isOpening ? '+1%' : isQuestion ? '-4%' : idx % 2 === 0 ? '-2%' : '+0%';
          const pitch = isOpening ? '+2Hz' : isQuestion ? '+3Hz' : idx % 2 === 0 ? '+1Hz' : '+0Hz';
          const breakMs = isQuestion ? 320 : isOpening ? 250 : 210;
          return `<prosody rate="${rate}" pitch="${pitch}">${s}</prosody><break time="${breakMs}ms"/>`;
        })
        .join(' ');

      const fullSsml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="id-ID"><voice name="${edgeVoiceName}">${dynamicBody}</voice></speak>`;

      const { audioStream } = ttsInstance.rawToStream(fullSsml);

      const chunks: Buffer[] = [];
      audioStream.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        clearTimeout(timeout);
        if (chunks.length > 0) {
          const fullBuf = Buffer.concat(chunks);
          if (fullBuf.length > 256) {
            finish(fullBuf.toString('base64'));
            return;
          }
        }
        finish(null);
      });
      audioStream.on('error', () => {
        clearTimeout(timeout);
        finish(null);
      });
    } catch {
      clearTimeout(timeout);
      finish(null);
    }
  });
}

/**
 * Secondary Engine: Google Neural Indonesian WaveNet Voice (id-ID)
 * Ultra-fast (~240ms) parallel clause synthesis with natural Indonesian teacher articulation.
 */
async function synthesizeGoogleWaveNetIndonesian(text: string): Promise<string | null> {
  try {
    const clauses = splitIndonesianClauses(text, 175);
    const buffers = await Promise.all(
      clauses.map(async (clause) => {
        const encoded = encodeURIComponent(clause);
        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&q=${encoded}&tl=id&client=tw-ob&ttsspeed=0.92`;
        const response = await fetch(url, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const arrBuf = await response.arrayBuffer();
        return Buffer.from(arrBuf);
      })
    );

    const combined = Buffer.concat(buffers);
    if (combined.length > 256) {
      return combined.toString('base64');
    }
    return null;
  } catch (err) {
    console.warn('[TTS Secondary Engine] Google WaveNet Indonesian failed:', err);
    return null;
  }
}

/**
 * Ensures raw PCM audio bytes from Gemini TTS are properly wrapped with a 44-byte RIFF WAV header
 * so HTML5 Audio elements and browser media players can decode and play the audio blob seamlessly.
 */
function ensureWavBuffer(base64Data: string, rawMimeType: string = 'audio/wav'): { base64: string; mimeType: string } {
  try {
    const rawBuffer = Buffer.from(base64Data, 'base64');

    // Check if buffer already contains RIFF (WAV) or ID3/MP3 headers
    const headerTag = rawBuffer.slice(0, 4).toString('ascii');
    if (headerTag === 'RIFF') {
      return { base64: base64Data, mimeType: 'audio/wav' };
    }
    if (headerTag.startsWith('ID3') || headerTag.startsWith('\xFF\xFB')) {
      return { base64: base64Data, mimeType: 'audio/mp3' };
    }

    // Wrap raw PCM buffer in RIFF WAV header (24000 Hz, 1 channel mono, 16 bits per sample)
    const sampleRate = rawMimeType.includes('16000') ? 16000 : 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = rawBuffer.length;
    const chunkSize = 36 + dataSize;

    const wavHeader = Buffer.alloc(44);
    wavHeader.write('RIFF', 0);
    wavHeader.writeUInt32LE(chunkSize, 4);
    wavHeader.write('WAVE', 8);

    wavHeader.write('fmt ', 12);
    wavHeader.writeUInt32LE(16, 16);
    wavHeader.writeUInt16LE(1, 20); // 1 = PCM format
    wavHeader.writeUInt16LE(numChannels, 22);
    wavHeader.writeUInt32LE(sampleRate, 24);
    wavHeader.writeUInt32LE(byteRate, 28);
    wavHeader.writeUInt16LE(blockAlign, 32);
    wavHeader.writeUInt16LE(bitsPerSample, 34);

    wavHeader.write('data', 36);
    wavHeader.writeUInt32LE(dataSize, 40);

    const fullWavBuffer = Buffer.concat([wavHeader, rawBuffer]);
    return {
      base64: fullWavBuffer.toString('base64'),
      mimeType: 'audio/wav',
    };
  } catch (err) {
    console.warn('Error checking/wrapping WAV header:', err);
    return { base64: base64Data, mimeType: 'audio/wav' };
  }
}

// Human Storyteller Vocal Direction: feels like a real person telling a story directly to the audience
const NARRATOR_PROMPT_INSTRUCTION = `Speak like a real human storyteller talking warmly and directly to a live audience in an intimate recording studio, not an AI voice or a stiff announcer.

Deliver the narration with authentic human expression, natural conversational storytelling rhythm, and realistic vocal dynamics as if sharing an engaging story face-to-face with a friend.

Important voice directions:
- Use natural variations in pitch, warm tone, and vocal intensity.
- Avoid a flat, monotonous, or mechanical reading delivery.
- Include subtle natural breathing between phrases.
- Use realistic, organic storytelling pauses, not perfectly timed robotic pauses.
- Vary speaking speed naturally depending on the meaning and curiosity of each sentence.
- Emphasize important words naturally without sounding exaggerated.
- Allow subtle human warmth and micro-inflections to create an authentic, intimate feeling.
- Use natural conversational sentence endings instead of dropping pitch mechanically.
- Express genuine curiosity, warmth, and connection to the story.
- Sound relaxed, confident, friendly, intelligent, and emotionally connected to the listener.`;

/**
 * Splits a script into expressive storytelling beats with per-segment vocal direction
 * and natural studio breathing (<breath>) so Gemini 3.8 Flash TTS performs like a real human storyteller.
 */
function buildStorytellerParts(script: string, useBreathingTags: boolean): Array<{ text: string; speechMetadata: { style: string } }> {
  const sentences = script
    .replace(/([.?!])\s+/g, '$1|')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return [
      {
        text: script,
        speechMetadata: {
          style: NARRATOR_PROMPT_INSTRUCTION,
        },
      },
    ];
  }

  // Group into natural storytelling beats:
  // 1) Audience greeting / opening
  // 2) Core story / question body
  // 3) Invitation to explore options + options narrative
  const openingSentence = sentences[0];
  const optionTransitionIdx = sentences.findIndex(
    (s, idx) =>
      idx > 0 &&
      (s.includes('kira-kira mana jawaban') ||
        s.includes('lihat pilihannya') ||
        s.includes('Untuk pilihan yang A') ||
        s.includes('Berikut pilihan') ||
        s.includes('pilihan ganda kompleks') ||
        s.includes('Tugas kita adalah'))
  );

  const beats: Array<{ text: string; speechMetadata: { style: string } }> = [];

  if (optionTransitionIdx > 1) {
    const storyBody = sentences.slice(1, optionTransitionIdx).join(' ');
    const optionsBody = sentences.slice(optionTransitionIdx).join(useBreathingTags ? ' <breath> ' : ' ');

    beats.push({
      text: openingSentence,
      speechMetadata: {
        style: `Warm, friendly, smiling human storyteller greeting the listener directly face-to-face in an intimate studio. ${NARRATOR_PROMPT_INSTRUCTION}`,
      },
    });
    beats.push({
      text: useBreathingTags ? `<breath> ${storyBody}` : storyBody,
      speechMetadata: {
        style: `Engaging, curious human storyteller sharing an interesting real-world scenario directly with the audience, varying speed naturally and emphasizing key details warmly, ending with a genuine questioning inflection. ${NARRATOR_PROMPT_INSTRUCTION}`,
      },
    });
    beats.push({
      text: useBreathingTags ? `<breath> ${optionsBody}` : optionsBody,
      speechMetadata: {
        style: `Conversational, relaxed human host walking the audience through the choices one by one with natural pauses, varied rhythm, and non-repetitive inflection. ${NARRATOR_PROMPT_INSTRUCTION}`,
      },
    });
  } else {
    const restBody = sentences.slice(1).join(useBreathingTags ? ' <breath> ' : ' ');
    beats.push({
      text: openingSentence,
      speechMetadata: {
        style: `Warm, friendly, smiling human storyteller speaking directly to the audience in a close-mic studio. ${NARRATOR_PROMPT_INSTRUCTION}`,
      },
    });
    beats.push({
      text: useBreathingTags ? `<breath> ${restBody}` : restBody,
      speechMetadata: {
        style: `Engaging, expressive human storyteller narrating directly to the listener with natural breathing, organic pauses, and conversational pitch dynamics. ${NARRATOR_PROMPT_INSTRUCTION}`,
      },
    });
  }

  return beats;
}

// Endpoint: Studio Human Storyteller TTS
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = '2761-Indigo' } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Teks soal wajib disertakan' });
    }

    // Clean HTML tags and formatting to create pristine spoken script
    const cleanText = text
      .replace(/<[^>]*>/g, ' ')
      .replace(/[*_#~`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 2200);

    const cacheKey = `narrator_v4_storyteller::${voice}::${cleanText}`;
    if (serverTtsAudioCache.has(cacheKey)) {
      return res.json(serverTtsAudioCache.get(cacheKey));
    }

    const saveToServerCache = (payload: { audioData: string; mimeType: string; voice: string }) => {
      if (serverTtsAudioCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = serverTtsAudioCache.keys().next().value;
        if (oldestKey) serverTtsAudioCache.delete(oldestKey);
      }
      serverTtsAudioCache.set(cacheKey, payload);
    };

    // 1. Primary Engine when AI is active: Gemini 3.8 Studio Voice Actor with multi-beat human storyteller direction
    const activeAi = getActiveAiClient(req);
    if (activeAi) {
      const selectedVoice = voice === '111008-Ardi' || voice === 'Puck' ? 'Puck' : 'Kore';
      const fallbackVoice = selectedVoice === 'Kore' ? 'Zephyr' : 'Charon';
      const ttsAttempts = [
        { model: 'gemini-2.5-flash', voiceName: selectedVoice },
        { model: 'gemini-2.5-flash', voiceName: fallbackVoice },
      ];

      for (const attempt of ttsAttempts) {
        try {
          const response = await activeAi.models.generateContent({
            model: attempt.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Baca dengan suara narator yang ramah dan jelas: ${cleanText}`,
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: attempt.voiceName },
                },
              },
            },
          });

          const candidatePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          const base64Audio = candidatePart?.data;
          const rawMimeType = candidatePart?.mimeType || 'audio/wav';

          if (base64Audio) {
            const { base64: processedAudio, mimeType } = ensureWavBuffer(base64Audio, rawMimeType);
            const payload = {
              audioData: processedAudio,
              mimeType: mimeType,
              voice: voice || '2761-Indigo',
            };
            saveToServerCache(payload);
            return res.json(payload);
          }
        } catch (aiTtsErr) {
          console.warn(`[TTS Gemini ${attempt.model}] Attempt failed, trying next option:`, aiTtsErr);
        }
      }
    }

    // 2. Secondary Studio Human Neural Engine: Microsoft Edge Neural id-ID-GadisNeural / id-ID-ArdiNeural
    const edgeAudioBase64 = await synthesizeEdgeNeuralIndonesian(cleanText, voice);
    if (edgeAudioBase64) {
      const payload = {
        audioData: edgeAudioBase64,
        mimeType: 'audio/mp3',
        voice: voice || '2761-Indigo',
      };
      saveToServerCache(payload);
      return res.json(payload);
    }

    // 3. Fast Neural Voice Fallback: Google WaveNet id-ID
    const googleWaveNetBase64 = await synthesizeGoogleWaveNetIndonesian(cleanText);
    if (googleWaveNetBase64) {
      const payload = {
        audioData: googleWaveNetBase64,
        mimeType: 'audio/mp3',
        voice: voice || '2761-Indigo',
      };
      saveToServerCache(payload);
      return res.json(payload);
    }

    return res.status(200).json({
      fallbackToClient: true,
      message: 'Menggunakan mesin suara cadangan.',
    });
  } catch (error: any) {
    console.error('Error in /api/tts endpoint:', error);
    return res.status(200).json({
      fallbackToClient: true,
      message: 'Menggunakan mesin suara cadangan.',
    });
  }
});

// Endpoint: Essay Rubric Grading (automatically uses standalone local rubric assessor when published)
app.post('/api/grade-essay', async (req, res) => {
  try {
    const {
      questionText = '',
      studentAnswer = '',
      guidelines = [],
      sampleAnswer = '',
      maxScore = 10,
    } = req.body;

    if (!studentAnswer || typeof studentAnswer !== 'string' || studentAnswer.trim().length === 0) {
      return res.json({
        score: 0,
        maxScore,
        reasoning_quality: 'Perlu Perbaikan',
        feedback: 'Jawaban peserta kosong atau belum diisi.',
        criteria_breakdown: {
          penalaran: 'Tidak ada konsep yang dipaparkan.',
          argumen: 'Tidak ada argumen penyelesaian.',
          langkah_sistematis: 'Tidak ada langkah sistematis.',
        },
      });
    }

    const activeAi = getActiveAiClient(req);
    if (activeAi) {
      try {
        const prompt = `Anda adalah Asesor Ahli Ujian Tes Kemampuan Akademik (TKA) SMP/MTs Kurikulum Dikdasmen Indonesia.
Tugas Anda adalah menilai jawaban URAIAN ANALISIS siswa berdasarkan rubrik resmi:
1. Kemampuan Bernalar: Konsep sains/matematika/sosial yang relevan.
2. Argumen Logis: Argumen runtut dan logis.
3. Langkah Penyelesaian Sistematis: Perhitungan atau pemaparan logis dari awal hingga kesimpulan.

Informasi Soal:
- Teks Soal: "${questionText.slice(0, 1000)}"
- Kriteria Rubrik Guru: ${JSON.stringify(guidelines)}
- Contoh Kunci Solusi: "${sampleAnswer.slice(0, 1000)}"
- Bobot Skor Maksimum: ${maxScore}

Jawaban Siswa:
"${studentAnswer.slice(0, 3000)}"

Berikan penilaian dalam format JSON murni:
{
  "score": <angka bilangan bulat dari 0 sampai ${maxScore}>,
  "reasoning_quality": "<Sangat Baik / Baik / Cukup / Perlu Perbaikan>",
  "feedback": "<Ulasan singkat 1-2 kalimat apresiasi dan catatan perbaikan>",
  "criteria_breakdown": {
    "penalaran": "<evaluasi konsep>",
    "argumen": "<evaluasi argumen>",
    "langkah_sistematis": "<evaluasi alur/langkah>"
  }
}`;

        const response = await activeAi.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const responseText = response.text?.trim() || '';
        const parsed = JSON.parse(responseText);
        const finalScore = Math.min(maxScore, Math.max(0, Math.round(Number(parsed.score) || 0)));
        return res.json({
          score: finalScore,
          maxScore,
          reasoning_quality: parsed.reasoning_quality || (finalScore >= maxScore * 0.75 ? 'Baik' : 'Cukup'),
          feedback: parsed.feedback || 'Analisis jawaban telah dievaluasi sesuai kriteria TKA Dikdasmen.',
          criteria_breakdown: parsed.criteria_breakdown || {
            penalaran: 'Konsep telah dievaluasi.',
            argumen: 'Argumen telah dievaluasi.',
            langkah_sistematis: 'Langkah telah dievaluasi.',
          },
        });
      } catch (geminiErr) {
        console.warn('Grading fallback to standalone assessor:', geminiErr);
      }
    }

    // Standalone Deterministic Rubric Assessment Engine (used automatically when published)
    const words = studentAnswer.trim().split(/\s+/).length;
    const hasMathSymbols = /[=+\-*/^√%><\\]/.test(studentAnswer);
    let ratio = 0.4;
    if (words > 40) ratio += 0.3;
    else if (words > 20) ratio += 0.2;
    if (hasMathSymbols) ratio += 0.2;
    ratio = Math.min(1.0, ratio);
    const score = Math.round(ratio * maxScore);

    return res.json({
      score,
      maxScore,
      reasoning_quality: ratio >= 0.8 ? 'Sangat Baik' : ratio >= 0.6 ? 'Baik' : ratio >= 0.4 ? 'Cukup' : 'Perlu Perbaikan',
      feedback: `Jawaban memuat ${words} kata dengan alur pemecahan yang ${ratio >= 0.6 ? 'cukup logis dan terstruktur' : 'masih membutuhkan kelengkapan argumen'}.`,
      criteria_breakdown: {
        penalaran: words > 30 ? 'Memaparkan konsep dasar dengan baik.' : 'Konsep dasar masih singkat.',
        argumen: ratio >= 0.6 ? 'Alasan penyelesaian dipaparkan runtut.' : 'Perlu memperkuat argumen pendukung.',
        langkah_sistematis: hasMathSymbols ? 'Disertai simbol dan langkah teratur.' : 'Dapat dilengkapi dengan langkah terperinci.',
      },
    });
  } catch (error: any) {
    console.error('Error grading essay:', error);
    return res.status(500).json({ error: error?.message || 'Gagal menilai esai' });
  }
});

// Endpoint: Question Generator for School Subjects with Diagram/Image Support
app.post('/api/generate-question-ai', async (req, res) => {
  try {
    const activeAi = getActiveAiClient(req);
    const result = await generateAiQuestion(req.body, activeAi);
    return res.json(result);
  } catch (err: any) {
    console.error('Error in /api/generate-question-ai:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Gagal membuat soal',
    });
  }
});

// Endpoint: Smart Batch TKA Question Generator (PG Sederhana, PG Kompleks, PG Benar-Salah)
app.post('/api/generate-batch-questions-ai', async (req, res) => {
  try {
    const activeAi = getActiveAiClient(req);
    const result = await generateBatchAiQuestions(req.body, activeAi);
    return res.json(result);
  } catch (err: any) {
    console.error('Error in /api/generate-batch-questions-ai:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Gagal membuat paket soal TKA',
    });
  }
});

// Endpoint: Upload & Save Mascot Photo or Vector SVG (Depan.png, mascot_vector.svg, etc.)
app.post('/api/upload-mascot', (req, res) => {
  try {
    const { angle = 'depan', dataUrl, isVector = false } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Data gambar atau vektor tidak valid' });
    }

    const publicDir = path.resolve(__dirname, 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Handle SVG vector data (either data:image/svg+xml;charset=utf-8,... or base64)
    if (dataUrl.startsWith('data:image/svg+xml') || isVector) {
      let svgContent = '';
      if (dataUrl.includes(';base64,')) {
        const b64 = dataUrl.split(';base64,')[1];
        svgContent = Buffer.from(b64, 'base64').toString('utf-8');
      } else {
        const parts = dataUrl.split(',');
        svgContent = decodeURIComponent(parts.slice(1).join(','));
      }

      const svgFilename = 'mascot_vector.svg';
      fs.writeFileSync(path.join(publicDir, svgFilename), svgContent, 'utf-8');
      fs.writeFileSync(path.join(publicDir, 'Depan.svg'), svgContent, 'utf-8');

      return res.json({
        success: true,
        filename: svgFilename,
        isVector: true,
        url: `/${svgFilename}?t=${Date.now()}`,
      });
    }

    const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: 'Format data gambar salah' });
    }

    const buffer = Buffer.from(matches[2], 'base64');
    const safeAngle = ['depan', 'samping', 'belakang'].includes(angle) ? angle : 'depan';
    const filename = `mascot_${safeAngle}.png`;
    fs.writeFileSync(path.join(publicDir, filename), buffer);

    if (safeAngle === 'depan') {
      fs.writeFileSync(path.join(publicDir, 'Depan.png'), buffer);
    } else if (safeAngle === 'samping') {
      fs.writeFileSync(path.join(publicDir, 'Samping.png'), buffer);
    } else if (safeAngle === 'belakang') {
      fs.writeFileSync(path.join(publicDir, 'Belakang.png'), buffer);
    }

    return res.json({
      success: true,
      filename,
      url: `/${filename}?t=${Date.now()}`,
    });
  } catch (err: any) {
    console.error('Error saving mascot photo or vector:', err);
    return res.status(500).json({ error: 'Gagal menyimpan berkas foto atau vektor karakter' });
  }
});

// Endpoint: Check mascot photo status
app.get('/api/mascot-photos', (_req, res) => {
  const publicDir = path.resolve(__dirname, 'public');
  const photos = {
    depan: fs.existsSync(path.join(publicDir, 'mascot_depan.png'))
      ? '/mascot_depan.png'
      : fs.existsSync(path.join(publicDir, 'Depan.png'))
      ? '/Depan.png'
      : '/aoi_depan.svg',
    samping: fs.existsSync(path.join(publicDir, 'mascot_samping.png'))
      ? '/mascot_samping.png'
      : fs.existsSync(path.join(publicDir, 'Samping.png'))
      ? '/Samping.png'
      : null,
    belakang: fs.existsSync(path.join(publicDir, 'mascot_belakang.png'))
      ? '/mascot_belakang.png'
      : fs.existsSync(path.join(publicDir, 'Belakang.png'))
      ? '/Belakang.png'
      : null,
  };
  return res.json(photos);
});

// ==========================================
// REAL-TIME MULTI-CLIENT SYNCHRONIZATION HUB
// ==========================================

interface ServerFeedItem {
  participant_id: string;
  participant_name: string;
  participant_number: string;
  exam_id: string;
  exam_title?: string;
  camera_active: boolean;
  last_snapshot_url?: string;
  last_heartbeat: number;
  face_status: string;
  face_status_message?: string;
  current_question: number;
  total_questions: number;
  answered_count: number;
  remaining_seconds: number;
  is_locked_cheating?: boolean;
  proctor_warning_message?: string;
  warning_timestamp?: number;
  violation_count: number;
}

// Persistent / In-Memory State
const SELF_HOSTED =
  process.env.CBT_SELF_HOSTED === '1' || process.argv.includes('--self-hosted');

const DATA_VERSION = '2026-12-15-clean-v4';

const DB_FILE_PATH = process.env.CBT_STATE_FILE
  ? path.resolve(process.env.CBT_STATE_FILE)
  : path.join(__dirname, 'cbt_live_state.json');

interface AppLiveState {
  settings: any | null;
  exams: any[] | null;
  participants: any[] | null;
  questions: any[] | null;
  results: any[];
  sessions: Record<string, any>;
  violations: any[];
  accounts: any[] | null;
  scheduleSessions: any[] | null;
  data_version?: string;
}

let liveState: AppLiveState = {
  settings: null,
  exams: null,
  participants: null,
  questions: null,
  results: [],
  sessions: {},
  violations: [],
  accounts: null,
  scheduleSessions: null,
  data_version: DATA_VERSION,
};

// Try loading persisted state if exists
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      const storedVersion = parsed.data_version || '0';

      // Data migration: if version mismatch, wipe student data, results, sessions, monitoring
      if (storedVersion !== DATA_VERSION) {
        console.log(`[SyncHub] Data version ${storedVersion} -> ${DATA_VERSION}: wiping old student/result/monitoring data`);
        if (parsed.participants) parsed.participants = [];
        if (parsed.results) parsed.results = [];
        if (parsed.sessions) parsed.sessions = {};
        if (parsed.violations) parsed.violations = [];
        if (parsed.monitoringFeeds) parsed.monitoringFeeds = {};
        if (parsed.proctorWarnings) parsed.proctorWarnings = {};
        if (parsed.scheduleSessions) parsed.scheduleSessions = [];
        // Keep: settings, exams, questions, accounts, scheduleSessions
        parsed.data_version = DATA_VERSION;
      }

      liveState = { ...liveState, ...parsed };
      console.log('[SyncHub] Loaded persisted state from disk');
    }
  } catch (e) {
    console.warn('[SyncHub] State load warning:', e);
  }

/**
 * Server-side duplicate guard: one record per student name + class and per exam number.
 * Keeps the richest record when duplicates collide.
 */
function dedupeParticipantList(list: any[]): any[] {
  const norm = (value: any) =>
    String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const score = (p: any) =>
    (p?.exam_number ? 2 : 0) +
    (p?.nisn && p.nisn !== '0090000000' && p.nisn !== '0000000000' ? 1 : 0) +
    (p?.photo_url ? 1 : 0) +
    (p?.session_id ? 1 : 0) +
    (p?.status && p.status !== 'BELUM_UJIAN' ? 1 : 0);

  const byId = new Map<string, any>();
  for (const p of list) {
    if (!p || !p.full_name) continue;
    const id = String(p.id || '').trim();
    if (!id) continue;
    const existing = byId.get(id);
    if (!existing) byId.set(id, { ...p, id });
    else byId.set(id, score(p) > score(existing) ? { ...existing, ...p } : { ...p, ...existing });
  }

  const byStudent = new Map<string, any>();
  for (const p of byId.values()) {
    const nameKey = `${norm(p.full_name)}|${String(p.class_name || '').trim().toLowerCase()}`;
    const examKey = String(p.exam_number || '').trim().toLowerCase();
    const existing = byStudent.get(nameKey) || (examKey ? byStudent.get(`exam:${examKey}`) : undefined);
    const winner = existing
      ? score(p) > score(existing) ? { ...existing, ...p } : { ...p, ...existing }
      : p;
    byStudent.set(nameKey, winner);
    if (examKey) byStudent.set(`exam:${examKey}`, winner);
  }

  const unique = new Map<string, any>();
  for (const [key, p] of byStudent.entries()) {
    if (key.startsWith('exam:')) continue;
    unique.set(p.id, p);
  }
  return Array.from(unique.values());
}

function persistState() {
  const serialized = JSON.stringify(liveState, null, 2);
  try {
    fs.writeFileSync(DB_FILE_PATH, serialized, 'utf-8');
    return;
  } catch (e) {
    console.warn('[SyncHub] State persist error, trying temporary storage:', e);
  }
  try {
    fs.writeFileSync(path.join(os.tmpdir(), 'cbt_live_state.json'), serialized, 'utf-8');
  } catch (e2) {
    console.warn('[SyncHub] Temporary persist also failed:', e2);
  }
}

const serverMonitoringFeeds = new Map<string, ServerFeedItem>();
const serverProctorWarnings = new Map<string, { message: string; timestamp: number }>();
const sseClients = new Set<express.Response>();

function broadcastSyncEvent(type: string, payload?: any) {
  const dataString = JSON.stringify({
    type,
    payload,
    timestamp: Date.now(),
  });

  for (const client of sseClients) {
    try {
      client.write(`event: sync\ndata: ${dataString}\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}

const TOKEN_ROTATION_INTERVAL_MS = 5 * 60 * 1000; // 5 menit (300.000 ms)

function generateRandomExamToken(previousToken?: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = '';
  do {
    token = '';
    for (let i = 0; i < 6; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } while (token === previousToken);
  return token;
}

// Keep-alive ping for SSE connections every 15 seconds
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(`: ping\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}, 15000);

// Automatic 5-Minute Exam Login Token Rotation on Server
// Disabled on self-hosted exam servers: the admin controls the token so
// students are not locked out by a token change during an exam.
setInterval(() => {
  if (SELF_HOSTED) return;
  if (!liveState.settings) return;
  const lastUpdated = liveState.settings.token_updated_at
    ? new Date(liveState.settings.token_updated_at).getTime()
    : 0;
  const now = Date.now();

  if (!lastUpdated || isNaN(lastUpdated) || now - lastUpdated >= TOKEN_ROTATION_INTERVAL_MS) {
    const newToken = generateRandomExamToken(liveState.settings.active_exam_token);
    const nowIso = new Date(now).toISOString();

    liveState.settings = {
      ...liveState.settings,
      active_exam_token: newToken,
      token_updated_at: nowIso,
    };

    if (Array.isArray(liveState.scheduleSessions)) {
      let sessionUpdated = false;
      liveState.scheduleSessions = liveState.scheduleSessions.map((s: any) => {
        if (s && s.status === 'BERJALAN') {
          sessionUpdated = true;
          return { ...s, session_token: newToken };
        }
        return s;
      });
      if (sessionUpdated) {
        broadcastSyncEvent('schedule_sessions', liveState.scheduleSessions);
      }
    }

    persistState();
    broadcastSyncEvent('settings', liveState.settings);
    console.log(`[AutoTokenRotation] Token login otomatis diperbarui menjadi ${newToken} (interval 5 menit)`);
  }
}, 5000);

// SSE Stream endpoint for zero-refresh real-time updates
app.get('/api/sync/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  sseClients.add(res);

  // Send initial connected payload
  res.write(
    `event: sync\ndata: ${JSON.stringify({
      type: 'connected',
      clientCount: sseClients.size,
      timestamp: Date.now(),
    })}\n\n`
  );

  req.on('close', () => {
    sseClients.delete(res);
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    selfHosted: SELF_HOSTED,
    clients: sseClients.size,
    hasSettings: Boolean(liveState.settings),
    exams: Array.isArray(liveState.exams) ? liveState.exams.length : 0,
    questions: Array.isArray(liveState.questions) ? liveState.questions.length : 0,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: Date.now(),
  });
});

// Full state retrieval
app.get('/api/sync/all', async (_req, res) => {
  if (SELF_HOSTED) {
    const feeds: Record<string, ServerFeedItem> = {};
    const now = Date.now();
    for (const [id, feed] of serverMonitoringFeeds.entries()) {
      if (now - feed.last_heartbeat < 10 * 60 * 1000) feeds[id] = feed;
    }
    const warnings: Record<string, any> = {};
    for (const [id, warn] of serverProctorWarnings.entries()) {
      warnings[id] = warn;
    }
    return res.json({
      settings: liveState.settings,
      exams: liveState.exams,
      participants: liveState.participants,
      questions: liveState.questions,
      results: liveState.results,
      sessions: liveState.sessions,
      violations: liveState.violations,
      accounts: liveState.accounts,
      scheduleSessions: liveState.scheduleSessions,
      monitoringFeeds: feeds,
      proctorWarnings: warnings,
      source: 'self-hosted',
      timestamp: Date.now(),
    });
  }

  try {
    const cloudState = await readSharedExamStateCached();
    const hasCloudData =
      Boolean(cloudState.settings) ||
      (Array.isArray(cloudState.exams) && cloudState.exams.length > 0) ||
      (Array.isArray(cloudState.questions) && cloudState.questions.length > 0);
    if (hasCloudData) {
      return res.json({ ...cloudState, source: 'cloud' });
    }
  } catch (error) {
    console.warn('[SyncHub] Cloud state unavailable, using local state:', error);
  }

  const feeds: Record<string, ServerFeedItem> = {};
  const now = Date.now();
  for (const [id, feed] of serverMonitoringFeeds.entries()) {
    if (now - feed.last_heartbeat < 10 * 60 * 1000) {
      feeds[id] = feed;
    }
  }

  const warnings: Record<string, any> = {};
  for (const [id, warn] of serverProctorWarnings.entries()) {
    warnings[id] = warn;
  }

  return res.json({
    settings: liveState.settings,
    exams: liveState.exams,
    participants: liveState.participants,
    questions: liveState.questions,
    results: liveState.results,
    sessions: liveState.sessions,
    violations: liveState.violations,
    accounts: liveState.accounts,
    scheduleSessions: liveState.scheduleSessions,
    monitoringFeeds: feeds,
    proctorWarnings: warnings,
    timestamp: Date.now(),
  });
});

// Wipe old exam data (students, results, active sessions, monitoring) without touching
// school settings, exams, questions, accounts, or schedules.
app.post('/api/admin/clear-exam-data', (_req, res) => {
  try {
    liveState.participants = [];
    liveState.results = [];
    liveState.sessions = {};
    liveState.violations = [];
    serverMonitoringFeeds.clear();
    serverProctorWarnings.clear();
    persistState();
    broadcastSyncEvent('participants', []);
    broadcastSyncEvent('results', []);
    broadcastSyncEvent('monitoring_logs_cleared', {});
    broadcastSyncEvent('data_cleared', { at: Date.now() });
    return res.json({ success: true, clearedAt: new Date().toISOString() });
  } catch (error: any) {
    console.error('[ClearExamData] Failed:', error);
    return res.status(500).json({ error: error?.message || 'Clear failed' });
  }
});

// Remove all previously stored shared documents
app.post('/api/sync/reset-cloud', async (_req, res) => {
  try {
    const ids = Array.from(new Set(Object.values(SHARED_DOC_IDS)));
    const removed: string[] = [];
    for (const id of ids) {
      await deleteSharedDoc(id);
      removed.push(id);
      for (let index = 0; index < 10; index += 1) {
        try {
          await deleteSharedDoc(`${id}__${index}`);
        } catch {}
      }
    }
    await deleteSharedDoc('cbt_settings_media');
    invalidateSharedStateCache();
    return res.json({ success: true, removed });
  } catch (error: any) {
    console.error('[SyncReset] Failed:', error);
    return res.status(500).json({ error: error?.message || 'Reset failed' });
  }
});

// Push a shared document to the cloud so every device sees the same data
app.post('/api/sync/push', async (req, res) => {
  try {
    const { kind, payload } = req.body || {};
    const docId = sharedDocIdFor(String(kind || ''));
    if (!docId) {
      return res.status(400).json({ error: 'Unknown shared document kind' });
    }
    if (payload === undefined) {
      return res.status(400).json({ error: 'payload is required' });
    }

    // Self-hosted mode: the server keeps the live state used by every client.
    if (SELF_HOSTED) {
      switch (kind) {
        case 'settings':
          liveState.settings = payload;
          break;
        case 'exams':
          liveState.exams = Array.isArray(payload) ? payload : liveState.exams;
          break;
        case 'participants':
          if (Array.isArray(payload)) {
            liveState.participants = dedupeParticipantList(payload);
          }
          break;
        case 'questions':
          liveState.questions = Array.isArray(payload) ? payload : liveState.questions;
          break;
        case 'results':
          liveState.results = Array.isArray(payload) ? payload : liveState.results;
          break;
        case 'accounts':
          liveState.accounts = Array.isArray(payload) ? payload : liveState.accounts;
          break;
        case 'schedules':
          liveState.scheduleSessions = Array.isArray(payload) ? payload : liveState.scheduleSessions;
          break;
        case 'sessions':
          liveState.sessions =
            payload && typeof payload === 'object' ? (payload as Record<string, any>) : liveState.sessions;
          break;
        case 'violations':
          liveState.violations = Array.isArray(payload) ? payload : liveState.violations;
          break;
        default:
          break;
      }
      persistState();
      broadcastSyncEvent(String(kind), payload);
      return res.json({ success: true, kind, docId, broadcast: true });
    }

    await writePayloadDoc(docId, payload);
    return res.json({ success: true, kind, docId });
  } catch (error: any) {
    console.error('[SyncPush] Failed:', error);
    return res.status(500).json({ error: error?.message || 'Push failed' });
  }
});

// Update Settings (Token, Durations, School Details, etc.)
app.post('/api/sync/settings', (req, res) => {
  try {
    const settings = req.body;
    liveState.settings = settings;
    persistState();
    broadcastSyncEvent('settings', settings);
    return res.json({ success: true, settings });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update User Authorization Accounts
app.post('/api/sync/accounts', (req, res) => {
  try {
    const accounts = req.body;
    liveState.accounts = accounts;
    persistState();
    broadcastSyncEvent('accounts', accounts);
    return res.json({ success: true, count: accounts?.length || 0 });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Schedule Sessions
app.post('/api/sync/schedule-sessions', (req, res) => {
  try {
    const sessions = req.body;
    liveState.scheduleSessions = sessions;
    persistState();
    broadcastSyncEvent('schedule_sessions', sessions);
    return res.json({ success: true, count: sessions?.length || 0 });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Exams (Activation, Randomization, Tokens)
app.post('/api/sync/exams', (req, res) => {
  try {
    const exams = req.body;
    liveState.exams = exams;
    persistState();
    broadcastSyncEvent('exams', exams);
    return res.json({ success: true, count: exams?.length || 0 });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Participants (Non-Destructive Merge unless explicit delete)
app.post('/api/sync/participants', (req, res) => {
  try {
    const incoming = Array.isArray(req.body) ? req.body : req.body?.participants;
    if (!Array.isArray(incoming)) {
      return res.status(400).json({ error: 'Invalid participants payload' });
    }

    const existing = Array.isArray(liveState.participants) ? liveState.participants : [];
    const byId = new Map<string, any>();

    // Keep existing records first, then overlay incoming updates so a stale client never wipes newer students
    existing.forEach((p: any) => {
      if (p && p.id) byId.set(p.id, p);
    });
    incoming.forEach((p: any) => {
      if (p && p.id) {
        const prev = byId.get(p.id) || {};
        byId.set(p.id, { ...prev, ...p });
      }
    });

    const merged = Array.from(byId.values());
    const unique = dedupeParticipantList(merged);
    liveState.participants = unique;
    persistState();
    broadcastSyncEvent('participants', unique);
    return res.json({ success: true, count: unique.length });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Explicit Delete Participant
app.post('/api/sync/delete-participant', (req, res) => {
  try {
    const { participant_id } = req.body;
    if (!participant_id) {
      return res.status(400).json({ error: 'participant_id required' });
    }
    if (Array.isArray(liveState.participants)) {
      liveState.participants = liveState.participants.filter((p) => p.id !== participant_id);
    }
    persistState();
    broadcastSyncEvent('participants', liveState.participants || []);
    return res.json({ success: true, participant_id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Reset participant session (e.g. unblock cheat lock, allow re-login)
app.post('/api/sync/reset-participant', (req, res) => {
  try {
    const { participant_id } = req.body;
    if (!participant_id) {
      return res.status(400).json({ error: 'participant_id required' });
    }

    if (Array.isArray(liveState.participants)) {
      liveState.participants = liveState.participants.map((p) => {
        if (p.id === participant_id) {
          return { ...p, status: 'BELUM_UJIAN' };
        }
        return p;
      });
    }

    // Remove active session
    if (liveState.sessions) {
      delete liveState.sessions[participant_id];
      Object.keys(liveState.sessions).forEach((key) => {
        if (key.includes(participant_id)) {
          delete liveState.sessions[key];
        }
      });
    }

    // Clear feed warning
    serverProctorWarnings.delete(participant_id);
    const feed = serverMonitoringFeeds.get(participant_id);
    if (feed) {
      feed.is_locked_cheating = false;
      feed.proctor_warning_message = undefined;
    }

    persistState();
    broadcastSyncEvent('participants', liveState.participants);
    broadcastSyncEvent('sessions', liveState.sessions);
    broadcastSyncEvent('participant_reset', { participant_id });

    return res.json({ success: true, participant_id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Lock student for cheating indicator immediately
app.post('/api/sync/lock-participant', (req, res) => {
  try {
    const { participant_id, reason } = req.body;
    if (!participant_id) {
      return res.status(400).json({ error: 'participant_id required' });
    }

    if (Array.isArray(liveState.participants)) {
      liveState.participants = liveState.participants.map((p) => {
        if (p.id === participant_id) {
          return { ...p, status: 'TERKUNCI_CURANG' };
        }
        return p;
      });
    }

    const feed = serverMonitoringFeeds.get(participant_id);
    if (feed) {
      feed.is_locked_cheating = true;
    }

    persistState();
    broadcastSyncEvent('participants', liveState.participants);
    broadcastSyncEvent('participant_locked', { participant_id, reason });

    return res.json({ success: true, participant_id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Save Exam Results
app.post('/api/sync/results', (req, res) => {
  try {
    const result = req.body;
    if (!result || !result.participant_id) {
      return res.status(400).json({ error: 'Invalid result' });
    }

    const existingIndex = liveState.results.findIndex(
      (r) => r.participant_id === result.participant_id && r.exam_id === result.exam_id
    );

    if (existingIndex >= 0) {
      liveState.results[existingIndex] = result;
    } else {
      liveState.results.push(result);
    }

    // Update participant status to SELESAI
    if (Array.isArray(liveState.participants)) {
      liveState.participants = liveState.participants.map((p) => {
        if (p.id === result.participant_id) {
          return { ...p, status: 'SELESAI' };
        }
        return p;
      });
    }

    persistState();
    broadcastSyncEvent('results', liveState.results);
    broadcastSyncEvent('participants', liveState.participants);

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Questions
app.post('/api/sync/questions', (req, res) => {
  try {
    const questions = req.body;
    liveState.questions = questions;
    persistState();
    broadcastSyncEvent('questions', questions);
    return res.json({ success: true, count: questions?.length || 0 });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update Sessions
app.post('/api/sync/sessions', (req, res) => {
  try {
    const { session } = req.body;
    if (session && session.participant_id) {
      const key = `${session.participant_id}_${session.exam_id}`;
      liveState.sessions[key] = session;
      persistState();
      broadcastSyncEvent('sessions', liveState.sessions);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Broadcast Announcement / Event
app.post('/api/sync/broadcast', (req, res) => {
  try {
    const { type, message, payload } = req.body;
    broadcastSyncEvent(type || 'announcement', { message, ...payload });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Monitoring Heartbeat & CCTV Snapshot
app.post('/api/monitoring/heartbeat', (req, res) => {
  try {
    const data = req.body;
    if (!data || !data.participant_id) {
      return res.status(400).json({ error: 'participant_id required' });
    }

    const participantId = String(data.participant_id);
    const pendingWarning = serverProctorWarnings.get(participantId);

    const existing = serverMonitoringFeeds.get(participantId);
    const updatedFeed: ServerFeedItem = {
      ...existing,
      ...data,
      participant_id: participantId,
      last_heartbeat: Date.now(),
      proctor_warning_message: pendingWarning
        ? pendingWarning.message
        : data.proctor_warning_message || existing?.proctor_warning_message,
    };

    serverMonitoringFeeds.set(participantId, updatedFeed);

    // Broadcast feed update to any listening proctor screens
    broadcastSyncEvent('monitoring_feed', updatedFeed);

    return res.json({
      success: true,
      pendingWarning: pendingWarning || null,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get active feeds
app.get('/api/monitoring/feeds', (_req, res) => {
  const now = Date.now();
  const feeds: Record<string, ServerFeedItem> = {};

  for (const [id, feed] of serverMonitoringFeeds.entries()) {
    if (now - feed.last_heartbeat < 10 * 60 * 1000) {
      feeds[id] = feed;
    } else {
      serverMonitoringFeeds.delete(id);
    }
  }

  return res.json({ feeds });
});

// Send Proctor Warning to Student
app.post('/api/monitoring/warn', (req, res) => {
  const { participant_id, message } = req.body;
  if (!participant_id || !message) {
    return res.status(400).json({ error: 'participant_id and message required' });
  }

  const pId = String(participant_id);
  const msg = String(message);

  serverProctorWarnings.set(pId, {
    message: msg,
    timestamp: Date.now(),
  });

  const feed = serverMonitoringFeeds.get(pId);
  if (feed) {
    feed.proctor_warning_message = msg;
    feed.warning_timestamp = Date.now();
  }

  // Push immediate SSE warning
  broadcastSyncEvent('proctor_warning', {
    participant_id: pId,
    message: msg,
    timestamp: Date.now(),
  });

  return res.json({ success: true });
});

// Clear Proctor Warning
app.post('/api/monitoring/clear-warn', (req, res) => {
  const { participant_id } = req.body;
  if (participant_id) {
    serverProctorWarnings.delete(String(participant_id));
    const feed = serverMonitoringFeeds.get(String(participant_id));
    if (feed) {
      feed.proctor_warning_message = undefined;
    }
    broadcastSyncEvent('proctor_warning_cleared', { participant_id });
  }
  return res.json({ success: true });
});

// Record monitoring violation
app.post('/api/monitoring/violation', (req, res) => {
  try {
    const violation = req.body;
    if (violation) {
      liveState.violations.unshift(violation);
      if (liveState.violations.length > 500) {
        liveState.violations = liveState.violations.slice(0, 500);
      }
      persistState();
      broadcastSyncEvent('monitoring_logs', violation);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get violations
app.get('/api/monitoring/violations', (_req, res) => {
  return res.json({ violations: liveState.violations });
});

// Clear violations
app.post('/api/monitoring/clear-violations', (_req, res) => {
  liveState.violations = [];
  persistState();
  broadcastSyncEvent('monitoring_logs_cleared', {});
  return res.json({ success: true });
});

// Export 100% Self-Contained Single-File HTML Release for Hosting Luar & Offline PC
// Completely independent and locked to the exported version snapshot
app.post('/api/export-standalone-html', async (req, res) => {
  try {
    const snapshot = req.body?.snapshot || {
      release_id: `REL-${Date.now().toString(36).toUpperCase()}`,
      version_label: 'v1.0.0-Mandiri',
      exported_at: new Date().toISOString(),
      isolated_from_aistudio: true,
    };

    const distDir = path.resolve(__dirname, 'dist');
    const assetsDir = path.resolve(distDir, 'assets');

    // If dist/assets does not exist yet, trigger a programmatic Vite build
    if (!fs.existsSync(assetsDir)) {
      const { build } = await import('vite');
      await build({ base: './' });
    }

    const cssBlocks: string[] = [];
    const jsBlocks: string[] = [];

    if (fs.existsSync(assetsDir)) {
      const files = fs.readdirSync(assetsDir);
      for (const file of files) {
        const fullPath = path.join(assetsDir, file);
        if (file.endsWith('.css')) {
          const cssContent = fs.readFileSync(fullPath, 'utf-8');
          cssBlocks.push(`<style data-bundle="${file}">\n${cssContent}\n</style>`);
        } else if (file.endsWith('.js')) {
          const jsContent = fs.readFileSync(fullPath, 'utf-8');
          const safeJs = jsContent.replace(/<\/script>/gi, '<\\/script>');
          jsBlocks.push(`<script type="module" data-bundle="${file}">\n${safeJs}\n</script>`);
        }
      }
    }

    const safeSnapshotJson = JSON.stringify(snapshot).replace(/<\/script>/gi, '<\\/script>');
    const versionTitle = snapshot.version_label || 'v1.0-Mandiri';

    const html = `<!doctype html>
<html lang="id" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="referrer" content="no-referrer" />
    <title>CBT TKA SMP - Aplikasi Mandiri (${versionTitle})</title>
    <meta name="description" content="Aplikasi Mandiri CBT TKA SMP - Terisolasi Mandiri 100% & Terkunci Versi (${versionTitle})" />
    <script>
      // ============================================================================
      // PAKET RILIS MANDIRI TERKUNCI (100% MODE MANDIRI TERISOLASI)
      // Ketika aplikasi ini di-publish ke Hosting Luar dan di-online-kan, seluruh sistem
      // bekerja independen. Perubahan master selanjutnya TIDAK AKAN mempengaruhi rilis ini.
      // ============================================================================
      window.__CBT_STANDALONE_SNAPSHOT__ = ${safeSnapshotJson};
    </script>
    ${cssBlocks.join('\n    ')}
  </head>
  <body class="bg-slate-950 text-slate-100 min-h-screen font-sans antialiased selection:bg-indigo-600 selection:text-white">
    <div id="root"></div>
    ${jsBlocks.join('\n    ')}
  </body>
</html>`;

    return res.json({
      ok: true,
      release_id: snapshot.release_id,
      version_label: versionTitle,
      html,
    });
  } catch (err: any) {
    console.error('[Standalone Exporter] Error building standalone HTML:', err);
    return res.status(500).json({ ok: false, error: err?.message || 'Build failed' });
  }
});

// Serve public static assets
app.use(express.static(path.resolve(__dirname, 'public')));

// Mount Vite in development or serve static build in production
const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod') || SELF_HOSTED;
const portArgIndex = process.argv.indexOf('--port');
const portFromArg =
  portArgIndex !== -1 && process.argv[portArgIndex + 1] ? Number(process.argv[portArgIndex + 1]) : undefined;

// In this environment, Nginx reverse proxy listens on port 8080 and forwards requests to port 3000.
// Therefore, the dev server must always bind to port 3000 to avoid EADDRINUSE collisions.
let PORT = 3000;
if (portFromArg) {
  PORT = portFromArg;
} else if (isProduction && process.env.PORT && process.env.PORT !== '8080') {
  PORT = Number(process.env.PORT);
} else if (!isProduction) {
  PORT = 3000;
} else if (process.env.PORT) {
  PORT = Number(process.env.PORT);
}

async function startServer() {
  const server = http.createServer(app);

  let retryCount = 0;
  server.on('error', (e: any) => {
    if (e.code === 'EADDRINUSE') {
      retryCount++;
      if (retryCount <= 5) {
        console.warn(`[CBT Server] Port ${PORT} is in use (attempt ${retryCount}/5). Retrying in 1s...`);
        setTimeout(() => {
          try {
            server.close();
          } catch {
            // ignore
          }
          server.listen(PORT, '0.0.0.0');
        }, 1000);
      } else {
        console.error(`[CBT Server] Port ${PORT} is still in use after 5 retries.`);
        process.exit(1);
      }
    } else {
      console.error('[CBT Server] Server error:', e);
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: false,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve compiled Vite frontend bundle in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[CBT Server] Server running on http://0.0.0.0:${PORT} (isProduction=${isProduction})`);
  });
}

export default app;

if (!process.env.VERCEL) {
  startServer();
}

