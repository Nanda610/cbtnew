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

function buildQuestionPrompt(
  subject: string,
  topic: string,
  difficulty: 'mudah' | 'sedang' | 'sulit',
  questionType: 'pg' | 'essay' | 'pg_complex' | 'true_false',
  includeDiagram: boolean
): string {
  const subjectDesc = SUBJECT_PROMPTS[subject] || subject;
  const typeDesc = {
    pg: 'Pilihan Ganda Sederhana (4 opsi A-D, 1 kunci benar)',
    pg_complex: 'Pilihan Ganda Kompleks (5 opsi A-E, 1-2 kunci benar, soal gabungan/kasus)',
    essay: 'Uraian/Essay (butir soal terbuka, memerlukan penjelasan/penalaran)',
    true_false: 'Benar/Salah (Pernyataan, jawaban Benar atau Salah)',
  }[questionType];

  const difficultyDesc = {
    mudah: 'Mudah (C1-C2: Mengingat, Memahami) - Fakta, definisi, konsep dasar',
    sedang: 'Sedang (C3-C4: Menerapkan, Menganalisis) - Penerapan konteks, analisis sederhana',
    sulit: 'Sulit (C5-C6: Mengevaluasi, Mencipta) - Pemecahan masalah kompleks, sintesis, evaluasi kritis',
  }[difficulty];

  const diagramInstruction = includeDiagram
    ? '\n- Jika relevan, sertakan deskripsi diagram/grafik/tabel dalam field "diagramDescription" untuk divisualisasikan (misal: grafik fungsi, diagram alur, tabel data, bentuk geometri).'
    : '';

  return `Anda adalah generator soal CBT profesional untuk ${subjectDesc}.

Buatkan 1 soal ${typeDesc} dengan tingkat kesulitan ${difficultyDesc}.
Topik/Fokus: ${topic}${diagramInstruction}

KELUARAN HARUS BERUPA JSON VALID SAJA dengan struktur:
{
  "id": "q_${Date.now()}_${Math.random().toString(36).slice(2,7)}",
  "subject": "${subject}",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "type": "${questionType}",
  "question": "Teks soal lengkap (gunakan HTML untuk formatting, <sup>, <sub>, &times;, &divide;, √, π, dll jika perlu)",
  "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],  // untuk pg/pg_complex/true_false
  "correctAnswer": "A",  // atau ["A","C"] untuk pg_complex, atau "Benar"/"Salah" untuk true_false
  "explanation": "Penjelasan singkat mengapa jawaban benar dan mengapa opsi lain salah",
  "points": ${questionType === 'essay' ? 20 : questionType === 'pg_complex' ? 5 : 4},
  "cognitiveLevel": "${difficulty === 'mudah' ? 'C1-C2' : difficulty === 'sedang' ? 'C3-C4' : 'C5-C6'}",
  "diagramDescription": "string atau null"  // deskripsi visual jika includeDiagram=true
}

ATURAN KETAT:
- Soal harus ORIGINAL, tidak menyalin dari bank soal publik.
- Gunakan konteks kehidupan sehari-hari siswa SMP/MTs Indonesia.
- Untuk Matematika/IPA: gunakan notasi matematika standar (HTML entities).
- Untuk Bahasa: gunakan teks yang natural, tidak terjemahan mesin kaku.
- Hindari bias gender, SARA, atau konten sensitif.
- Pastikan hanya 1 kunci jawaban benar untuk PG sederhana.
- Untuk PG Kompleks: buat skenario/kasus dengan 2 pertanyaan terhubung.
- Untuk Essay: buat soal yang meminta penalaran/argumen, bukan hafal definisi.`;
}

function generateLocalFallback(subject: string, topic: string, difficulty: string, questionType: string) {
  const templates: Record<string, any> = {
    pg: {
      question: `Manakah pernyataan yang paling tepat mengenai ${topic}?`,
      options: [
        `Pernyataan A tentang ${topic} yang benar secara konseptual`,
        `Pernyataan B tentang ${topic} yang umum disalahartikan`,
        `Pernyataan C tentang ${topic} yang bersifat parsial/tidak lengkap`,
        `Pernyataan D tentang ${topic} yang kontradiktif dengan teori`,
      ],
      correctAnswer: 'A',
    },
    pg_complex: {
      question: `Berdasarkan skenario berikut: [Kasus terkait ${topic}]. Manakah pernyataan yang BENAR?`,
      options: [
        `Kesimpulan A yang logis dari kasus`,
        `Kesimpulan B yang menyimpang dari data`,
        `Kesimpulan C yang terlalu umum`,
        `Kesimpulan D yang bertentangan dengan bukti`,
        `Kesimpulan E yang tidak relevan`,
      ],
      correctAnswer: ['A'],
    },
    essay: {
      question: `Jelaskan dengan alur penalaran yang logis: Bagaimana ${topic} memengaruhi kehidupan sehari-hari? Berikan contoh nyata dan analisis dampaknya.`,
      options: [],
      correctAnswer: '',
    },
    true_false: {
      question: `Pernyataan: "${topic} bersifat universal dan tidak tergantung konteks."`,
      options: [],
      correctAnswer: 'Salah',
    },
  };

  const t = templates[questionType] || templates.pg;
  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
    subject,
    topic,
    difficulty,
    type: questionType,
    question: t.question,
    options: t.options,
    correctAnswer: t.correctAnswer,
    explanation: `Ini adalah soal cadangan lokal untuk ${subject} - ${topic}. Gunakan koneksi internet untuk soal AI yang lebih berkualitas.`,
    points: questionType === 'essay' ? 20 : questionType === 'pg_complex' ? 5 : 4,
    cognitiveLevel: difficulty === 'mudah' ? 'C1-C2' : difficulty === 'sedang' ? 'C3-C4' : 'C5-C6',
    diagramDescription: null,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { subject, topic, difficulty = 'sedang', questionType = 'pg', includeDiagram = false } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({ error: 'subject and topic are required' });
    }

    if (!ai) {
      return res.json({ success: true, question: generateLocalFallback(subject, topic, difficulty, questionType), engine: 'local-fallback' });
    }

    const prompt = buildQuestionPrompt(subject, topic, difficulty, questionType, includeDiagram);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 2048,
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

    return res.json({ success: true, question: parsed, engine: 'gemini-2.5-flash' });
  } catch (err: any) {
    console.error('[Generate Question AI] Error:', err);
    const fallback = generateLocalFallback(req.body.subject, req.body.topic, req.body.difficulty, req.body.questionType);
    return res.json({ success: true, question: fallback, engine: 'local-fallback' });
  }
}