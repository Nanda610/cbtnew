import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

const SUBJECT_PROMPTS: Record<string, string> = {
  'matematika': 'Matematika SMP/MTs (Aljabar, Geometri, Statistika, Peluang, Logika)',
  'bahasa_indonesia': 'Bahasa Indonesia SMP/MTs (Teks Eksposisi, Teks Narasi, Teks Prosedur, Puisi, Drama, Kaidah Bahasa/EYD)',
  'bahasa_inggris': 'Bahasa Inggris SMP/MTs (Reading Comprehension, Grammar, Vocabulary, Text Types)',
  'ipa': 'IPA SMP/MTs (Fisika: Gerak, Energi, Gelombang; Kimia: Unsur, Senyawa, Reaksi; Biologi: Sel, Organ, Ekosistem; Ilmu Bumi: Tata Surya, Lapisan Bumi)',
  'ips': 'IPS SMP/MTs (Sejarah: Peradaban, Kemerdekaan; Geografi: Lingkungan, Sumber Daya; Ekonomi: Kegiatan Usaha; Sosiologi: Masyarakat, Budaya; PKN: Pancasila, UUD, HAM, Demokrasi)',
  'ppkn': 'Pendidikan Pancasila dan Kewarganegaraan SMP/MTs (Pancasila, UUD 1945, HAM, Demokrasi, Negara Hukum, Warga Negara)',
  'agama_islam': 'Pendidikan Agama Islam SMP/MTs (Al-Qur\'an, Hadits, Aqidah, Ibadah, Akhlak, Sejarah Islam)',
  'agama_kristen': 'Pendidikan Agama Kristen SMP/MTs (Alkitab, Iman, Ibadah, Pelayanan, Sejarah Gereja, Etika Kristiani)',
  'seni_budaya': 'Seni Budaya SMP/MTs (Seni Rupa, Seni Tari, Seni Musik, Seni Teater, Apresiasi Karya Seni)',
  'pjas': 'Pendidikan Jasmani, Olahraga, dan Kesehatan SMP/MTs (Kebugaran, Olahraga, Kesehatan, Keselamatan)',
  'tik': 'Teknologi Informasi dan Komunikasi SMP/MTs (Komputasi, Jaringan, Pemrograman Dasar, Etika Digital, Keamanan Siber)',
  'tka_umum': 'Tes Kemampuan Akademik (TKA) Umum SMP/MTs (Penalaran Verbal, Penalaran Kuantitatif, Penalaran Figural, Pengetahuan Umum)',
};

function buildBatchPrompt(
  subject: string,
  topic: string,
  difficulty: 'mudah' | 'sedang' | 'sulit',
  questionType: 'pg' | 'pg_complex' | 'true_false',
  count: number
): string {
  const subjectDesc = SUBJECT_PROMPTS[subject] || subject;
  const typeDesc = {
    pg: 'Pilihan Ganda Sederhana (4 opsi A-D, 1 kunci benar)',
    pg_complex: 'Pilihan Ganda Kompleks (5 opsi A-E, 1-2 kunci benar, soal gabungan/kasus)',
    true_false: 'Benar/Salah (Pernyataan, jawaban Benar atau Salah)',
  }[questionType];

  const difficultyDesc = {
    mudah: 'Mudah (C1-C2: Mengingat, Memahami) - Fakta, definisi, konsep dasar',
    sedang: 'Sedang (C3-C4: Menerapkan, Menganalisis) - Penerapan konteks, analisis sederhana',
    sulit: 'Sulit (C5-C6: Mengevaluasi, Mencipta) - Pemecahan masalah kompleks, sintesis, evaluasi kritis',
  }[difficulty];

  return `Anda adalah generator soal CBT profesional untuk ${subjectDesc}.

Buatkan ${count} soal ${typeDesc} dengan tingkat kesulitan ${difficultyDesc}.
Topik/Fokus: ${topic}

KELUARAN HARUS BERUPA JSON VALID SAJA dengan struktur:
{
  "questions": [
    {
      "id": "q_${Date.now()}_1",
      "subject": "${subject}",
      "topic": "${topic}",
      "difficulty": "${difficulty}",
      "type": "${questionType}",
      "question": "Teks soal lengkap (gunakan HTML untuk formatting, <sup>, <sub>, &times;, &divide;, √, π, dll jika perlu)",
      "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],
      "correctAnswer": "A",
      "explanation": "Penjelasan singkat mengapa jawaban benar dan mengapa opsi lain salah",
      "points": ${questionType === 'pg_complex' ? 5 : 4},
      "cognitiveLevel": "${difficulty === 'mudah' ? 'C1-C2' : difficulty === 'sedang' ? 'C3-C4' : 'C5-C6'}",
      "diagramDescription": null
    }
  ]
}

ATURAN KETAT:
- Semua soal harus ORIGINAL, unik, dan tidak duplikat.
- Variasikan konteks dan sudut pandang setiap soal.
- Gunakan konteks kehidupan sehari-hari siswa SMP/MTs Indonesia.
- Untuk Matematika/IPA: gunakan notasi matematika standar (HTML entities).
- Pastikan hanya 1 kunci jawaban benar untuk PG sederhana.
- Untuk PG Kompleks: buat skenario/kasus berbeda per soal.
- Hindari bias gender, SARA, atau konten sensitif.
- Output HANYA JSON, tanpa markdown atau teks tambahan.`;
}

function generateLocalBatchFallback(subject: string, topic: string, difficulty: string, questionType: string, count: number) {
  const templates: Record<string, any> = {
    pg: (i: number) => ({
      question: `Soal ${i + 1}: Manakah pernyataan yang paling tepat mengenai ${topic} (variasi ${i + 1})?`,
      options: [
        `Pernyataan A${i + 1} tentang ${topic} yang benar secara konseptual`,
        `Pernyataan B${i + 1} tentang ${topic} yang umum disalahartikan`,
        `Pernyataan C${i + 1} tentang ${topic} yang bersifat parsial/tidak lengkap`,
        `Pernyataan D${i + 1} tentang ${topic} yang kontradiktif dengan teori`,
      ],
      correctAnswer: 'A',
    }),
    pg_complex: (i: number) => ({
      question: `Soal ${i + 1}: Berdasarkan skenario kasus ${i + 1} terkait ${topic}. Manakah kesimpulan yang BENAR?`,
      options: [
        `Kesimpulan A${i + 1} yang logis dari kasus`,
        `Kesimpulan B${i + 1} yang menyimpang dari data`,
        `Kesimpulan C${i + 1} yang terlalu umum`,
        `Kesimpulan D${i + 1} yang bertentangan dengan bukti`,
        `Kesimpulan E${i + 1} yang tidak relevan`,
      ],
      correctAnswer: ['A'],
    }),
    true_false: (i: number) => ({
      question: `Soal ${i + 1}: Pernyataan: "${topic} bersifat universal dan tidak tergantung konteks (variasi ${i + 1})."`,
      options: [],
      correctAnswer: i % 2 === 0 ? 'Benar' : 'Salah',
    }),
  };

  const gen = templates[questionType] || templates.pg;
  return Array.from({ length: count }, (_, i) => {
    const t = gen(i);
    return {
      id: `q_local_${Date.now()}_${i}`,
      subject,
      topic,
      difficulty,
      type: questionType,
      question: t.question,
      options: t.options,
      correctAnswer: t.correctAnswer,
      explanation: `Ini adalah soal cadangan lokal ${i + 1} untuk ${subject} - ${topic}. Gunakan koneksi internet untuk soal AI yang lebih berkualitas.`,
      points: questionType === 'pg_complex' ? 5 : 4,
      cognitiveLevel: difficulty === 'mudah' ? 'C1-C2' : difficulty === 'sedang' ? 'C3-C4' : 'C5-C6',
      diagramDescription: null,
    };
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { subject, topic, difficulty = 'sedang', questionType = 'pg', count = 10 } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({ error: 'subject and topic are required' });
    }

    const safeCount = Math.min(Math.max(1, count), 50);

    if (!ai) {
      return res.json({ success: true, questions: generateLocalBatchFallback(subject, topic, difficulty, questionType, safeCount), engine: 'local-fallback' });
    }

    const prompt = buildBatchPrompt(subject, topic, difficulty, questionType, safeCount);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    });

    const text = response.text?.trim();
    if (!text) throw new Error('Empty response from AI');

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
      else throw new Error('Invalid JSON response from AI');
    }

    return res.json({ success: true, questions: parsed.questions || [], engine: 'gemini-2.5-flash' });
  } catch (err: any) {
    console.error('[Generate Batch Questions AI] Error:', err);
    const fallback = generateLocalBatchFallback(req.body.subject, req.body.topic, req.body.difficulty, req.body.questionType, req.body.count || 10);
    return res.json({ success: true, questions: fallback, engine: 'local-fallback' });
  }
}