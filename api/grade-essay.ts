import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

const RUBRIC_CRITERIA = [
  { id: 'content', name: 'Kesesuaian Isi', weight: 30, description: 'Jawaban sesuai dengan kunci jawaban dan membahas poin-poin utama yang ditanyakan' },
  { id: 'accuracy', name: 'Ketepatan Konsep', weight: 25, description: 'Konsep/kunci jawaban yang digunakan tepat dan benar secara ilmiah' },
  { id: 'reasoning', name: 'Logika & Penalaran', weight: 20, description: 'Alur pemikiran logis, koheren, dan menunjukkan pemahaman mendalam' },
  { id: 'language', name: 'Bahasa & Ejaan', weight: 15, description: 'Penggunaan bahasa baku, ejaan yang benar (EYD), dan kalimat efektif' },
  { id: 'completeness', name: 'Kelengkapan Jawaban', weight: 10, description: 'Menjawab semua aspek pertanyaan tanpa meninggalkan poin penting' },
];

function buildLocalRubricPrompt(
  question: string,
  answerKey: string,
  studentAnswer: string,
  maxScore: number
): string {
  return `Anda adalah penilai esai profesional untuk sistem CBT Indonesia. Nilai jawaban siswa berikut dengan ketat dan objektif.

PERTANYAAN:
${question}

KUNCI JAWABAN (Rubric):
${answerKey}

JAWABAN SISWA:
${studentAnswer}

KRITERIA PENILAIAN (Total bobot 100%, Skor Maksimum: ${maxScore}):
${RUBRIC_CRITERIA.map((c, i) => `${i + 1}. ${c.name} (Bobot ${c.weight}%): ${c.description}`).join('\n')}

INSTRUKSI:
1. Berikan skor 0-100 untuk SETIAP kriteria di atas.
2. Hitung skor akhir = Σ (skor_kriteria × bobot_kriteria / 100), dibulatkan ke bilangan bulat terdekat.
3. Jika jawaban siswa kosong/tidak relevan, skor akhir = 0.
4. Berikan feedback konstruktif singkat (2-3 kalimat) dan saran perbaikan.
5. Output HANYA JSON valid dengan struktur:
{
  "criteriaScores": { "content": number, "accuracy": number, "reasoning": number, "language": number, "completeness": number },
  "finalScore": number,
  "feedback": "string",
  "suggestions": "string"
}`;
}

function assessWithLocalRubric(
  question: string,
  answerKey: string,
  studentAnswer: string,
  maxScore: number
): { criteriaScores: Record<string, number>; finalScore: number; feedback: string; suggestions: string } {
  const trimmedAnswer = studentAnswer.trim().toLowerCase();
  const trimmedKey = answerKey.trim().toLowerCase();

  if (!trimmedAnswer || trimmedAnswer.length < 10) {
    return {
      criteriaScores: { content: 0, accuracy: 0, reasoning: 0, language: 0, completeness: 0 },
      finalScore: 0,
      feedback: 'Jawaban kosong atau terlalu pendek untuk dinilai.',
      suggestions: 'Tulis jawaban yang lebih lengkap dan relevan dengan pertanyaan.',
    };
  }

  const keyWords = trimmedKey.split(/\s+/).filter((w) => w.length > 3);
  const answerWords = trimmedAnswer.split(/\s+/).filter((w) => w.length > 3);
  const matchedWords = keyWords.filter((kw) => answerWords.some((aw) => aw.includes(kw) || kw.includes(aw)));
  const contentMatchRatio = keyWords.length > 0 ? matchedWords.length / keyWords.length : 0;

  const contentScore = Math.round(Math.min(100, contentMatchRatio * 120));
  const accuracyScore = Math.round(Math.min(100, contentMatchRatio * 110 + 10));
  const reasoningScore = Math.round(Math.min(100, contentMatchRatio * 100 + (trimmedAnswer.length > 200 ? 15 : 0)));
  const languageScore = trimmedAnswer.includes('tidak') || trimmedAnswer.includes('bukan') ? 70 : 85;
  const completenessScore = Math.round(Math.min(100, contentMatchRatio * 100 + 20));

  const weights = { content: 0.3, accuracy: 0.25, reasoning: 0.2, language: 0.15, completeness: 0.1 };
  const finalScore = Math.round(
    contentScore * weights.content +
    accuracyScore * weights.accuracy +
    reasoningScore * weights.reasoning +
    languageScore * weights.language +
    completenessScore * weights.completeness
  );

  const feedback = contentMatchRatio > 0.6
    ? 'Jawaban menunjukkan pemahaman yang baik terhadap konsep utama. Alur penalaran cukup logis.'
    : contentMatchRatio > 0.3
    ? 'Jawaban menyentuh beberapa poin kunci namun kurang mendalam. Beberapa konsep belum tepat.'
    : 'Jawaban belum sesuai dengan kunci jawaban. Konsep yang digunakan kurang tepat.';

  const suggestions = contentMatchRatio > 0.6
    ? 'Perluas penjelasan dengan contoh konkret. Perbaiki ejaan dan struktur kalimat agar lebih efektif.'
    : 'Pelajari kembali konsep dasar yang ditanyakan. Latih menjawab dengan struktur: definisi → penjelasan → contoh.';

  return {
    criteriaScores: { content: contentScore, accuracy: accuracyScore, reasoning: reasoningScore, language: languageScore, completeness: completenessScore },
    finalScore: Math.min(maxScore, finalScore),
    feedback,
    suggestions,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { question, answerKey, studentAnswer, maxScore = 100 } = req.body;

    if (!question || !answerKey || !studentAnswer) {
      return res.status(400).json({ error: 'question, answerKey, and studentAnswer are required' });
    }

    if (!ai) {
      const result = assessWithLocalRubric(question, answerKey, studentAnswer, maxScore);
      return res.json({ success: true, ...result, engine: 'local-rubric' });
    }

    const prompt = buildLocalRubricPrompt(question, answerKey, studentAnswer, maxScore);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
      },
    });

    const text = response.text?.trim();
    if (!text) {
      throw new Error('Empty response from AI');
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Invalid JSON response from AI');
      }
    }

    const finalScore = Math.min(maxScore, Math.max(0, Math.round(parsed.finalScore || 0)));

    return res.json({
      success: true,
      criteriaScores: parsed.criteriaScores || {},
      finalScore,
      feedback: parsed.feedback || '',
      suggestions: parsed.suggestions || '',
      engine: 'gemini-2.5-flash',
    });
  } catch (err: any) {
    console.error('[Grade Essay API] Error:', err);
    const result = assessWithLocalRubric(req.body.question || '', req.body.answerKey || '', req.body.studentAnswer || '', req.body.maxScore || 100);
    return res.json({ success: true, ...result, engine: 'local-rubric-fallback' });
  }
}