import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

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

async function synthesizeEdgeNeuralIndonesian(text: string, voiceId: string): Promise<string | null> {
  const edgeVoiceName =
    voiceId === '111008-Ardi' || voiceId === 'Puck' ? 'id-ID-ArdiNeural' : 'id-ID-GadisNeural';

  return new Promise<string | null>((resolve) => {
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
      ttsInstance.setMetadata(
        edgeVoiceName,
        OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
      );

      const safeSsmlText = text
        .replace(/&/g, ' dan ')
        .replace(/</g, ' kurang dari ')
        .replace(/>/g, ' lebih dari ')
        .replace(/"/g, ' ')
        .replace(/'/g, ' ');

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { text, voice = '2761-Indigo' } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    let audioBase64 = await synthesizeEdgeNeuralIndonesian(text, voice);

    if (!audioBase64) {
      audioBase64 = await synthesizeGoogleWaveNetIndonesian(text);
    }

    if (!audioBase64) {
      return res.status(500).json({ error: 'All TTS engines failed' });
    }

    return res.json({
      success: true,
      audioBase64,
      mimeType: 'audio/mp3',
    });
  } catch (err: any) {
    console.error('[TTS API] Error:', err);
    return res.status(500).json({ error: err.message || 'TTS generation failed' });
  }
}