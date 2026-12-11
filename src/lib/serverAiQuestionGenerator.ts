import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  getKemendikdasmenCurriculumContext,
  generateLksOfflineQuestion,
  generateBatchLksOfflineQuestions,
  keepDistinctQuestions,
  buildTkaTypeSchedule,
  type TkaMultipleChoiceType,
} from './kemendikdasmenCurriculum.ts';
import { type QuestionType, type CognitiveLevel, normalizeTargetClasses } from '../types/cbt.ts';

export interface GenerateQuestionParams {
  subjectName: string;
  topic?: string;
  gradeLevel?: string;
  targetClasses?: string[];
  questionType?: QuestionType;
  cognitiveLevel?: CognitiveLevel;
  includeImage?: boolean | 'auto';
  customInstruction?: string;
}

export interface GeneratedQuestionResponse {
  success: boolean;
  is_relevant: boolean;
  rejection_reason?: string;
  subject_match: string;
  topic: string;
  question_type: string;
  cognitive_level: string;
  score_weight: number;
  question_text: string;
  has_image: boolean;
  image_url?: string;
  image_position?: 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT';
  image_alignment?: 'left' | 'center' | 'right';
  image_size?: 'sm' | 'md' | 'lg' | 'full';

  // PG Sederhana (HANYA A s.d. D)
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  correct_answer?: 'A' | 'B' | 'C' | 'D';

  // PG Kompleks
  complex_options?: Array<{ key: string; text: string }>;
  correct_complex_answers?: string[];

  // PG Kategori
  category_statements?: Array<{ id: string; statement: string; correct_value: string }>;
  category_positive_label?: string;
  category_negative_label?: string;

  // Menjodohkan
  matching_premises?: Array<{ id: string; premise: string; correct_match_id: string }>;
  matching_targets?: Array<{ id: string; target: string }>;

  // Uraian
  essay_rubric?: {
    guidelines: string[];
    sample_answer: string;
  };

  target_classes?: string[];
  source_mode?: 'gemini-ai' | 'offline-lks';
  explanation: string;
}

/**
 * Sanitizes and converts raw SVG string to safe base64 data URI
 */
function svgToDataUri(rawSvg: string): string {
  try {
    let clean = rawSvg.trim();
    clean = clean.replace(/```(?:svg|xml|html)?/gi, '').replace(/```/g, '').trim();

    const startIdx = clean.indexOf('<svg');
    const endIdx = clean.lastIndexOf('</svg>');
    if (startIdx !== -1 && endIdx !== -1) {
      clean = clean.slice(startIdx, endIdx + 6);
    }

    if (!clean.startsWith('<svg')) return '';
    if (!clean.includes('xmlns=')) {
      clean = clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    const b64 = Buffer.from(clean, 'utf8').toString('base64');
    return `data:image/svg+xml;base64,${b64}`;
  } catch (err) {
    console.warn('Error converting SVG to data URI:', err);
    return '';
  }
}

/**
 * Validates if the requested topic is academically plausible or totally irrelevant spam
 */
function checkTopicRelevance(subject: string, topic?: string): { isRelevant: boolean; reason?: string } {
  if (!topic || topic.trim().length === 0) {
    return { isRelevant: true };
  }

  const cleanTopic = topic.toLowerCase().trim();
  const spamKeywords = [
    'gosip artis',
    'selebgram',
    'meme lucu',
    'judi online',
    'slot gacor',
    'prank',
    'toxic',
    'film porno',
    'curhat percintaan',
    'pacaran',
    'drama korea viral',
    'skandal',
  ];

  for (const spam of spamKeywords) {
    if (cleanTopic.includes(spam)) {
      return {
        isRelevant: false,
        reason: `Topik "${topic}" berada di luar materi akademik sekolah. Sistem Pembuat Soal hanya fokus pada materi LKS dan Buku Paket ${subject}.`,
      };
    }
  }

  return { isRelevant: true };
}

function stripJsonCodeFences(raw: string): string {
  let cleaned = (raw || '').trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

/**
 * Main Question Generation function focused strictly on Subject + Selected Class (7/8/9)
 * matching latest Kemendikdasmen Kurikulum Merdeka Buku Paket & LKS pedagogy.
 */
export async function generateAiQuestion(
  params: GenerateQuestionParams,
  aiClient: GoogleGenAI | null
): Promise<GeneratedQuestionResponse> {
  const {
    subjectName,
    topic = '',
    gradeLevel,
    targetClasses,
    questionType = 'PG_SEDERHANA',
    cognitiveLevel = 'C3_MENGAPLIKASI',
    includeImage = 'auto',
    customInstruction = '',
  } = params;

  if (!subjectName || subjectName.trim().length === 0) {
    throw new Error('Nama mata pelajaran wajib disertakan.');
  }

  const normalizedClasses = normalizeTargetClasses(targetClasses);

  // 1. Check strict educational relevance
  const relevanceCheck = checkTopicRelevance(subjectName, topic);
  if (!relevanceCheck.isRelevant) {
    return {
      success: false,
      is_relevant: false,
      rejection_reason: relevanceCheck.reason,
      subject_match: subjectName,
      topic,
      question_type: questionType,
      cognitive_level: cognitiveLevel,
      score_weight: 10,
      question_text: '',
      has_image: false,
      target_classes: normalizedClasses,
      explanation: '',
    };
  }

  const curriculumContext = getKemendikdasmenCurriculumContext(
    subjectName,
    normalizedClasses,
    gradeLevel,
    topic
  );

  // 2. Call Gemini 4 Hydrogen when server AI client is active
  if (aiClient && process.env.GEMINI_API_KEY) {
    const systemInstruction = `Anda adalah Guru Penggerak & Penulis Naskah Soal Ujian Sekolah / LKS / Buku Paket resmi SMP/MTs Kurikulum Merdeka Kemendikdasmen terbaru (Fase D).

PRINSIP UTAMA PENULISAN SOAL:
1. FOKUS KETAT PADA MATA PELAJARAN & TINGKAT KELAS:
   - Soal WAJIB sesuai mata pelajaran "${subjectName}" (${curriculumContext.canonicalSubject}) dan disesuaikan tingkat kesulitannya persis untuk ${curriculumContext.targetGradeSummary}.
   - Jangan mencampur materi kelas 9 ke dalam soal kelas 7, atau sebaliknya.
   - Jika topik yang diminta user secara jelas berasal dari mata pelajaran lain atau tidak layak secara akademis, set "is_relevant": false dan tuliskan alasan yang sopan pada "rejection_reason".
2. GAYA BAHASA NATURAL KHAS LKS & BUKU PAKET KEMENDIKDASMEN:
   - Gunakan bahasa Indonesia yang alami, mengalir, santun, komunikatif, dan akrab bagi siswa SMP di kelas (seperti soal latihan di Buku Paket Kemendikdasmen / LKS sekolah).
   - Berikan konteks sehari-hari yang konkret (misal: kegiatan OSIS/ekstrakurikuler, koperasi sekolah, praktikum IPA sederhana, pengamatan lingkungan sekitar, data tabel atau cuplikan bacaan pendek yang utuh).
   - JANGAN gunakan kalimat kaku/robotik khas AI seperti "prinsip utama berfokus pada keteraturan konsep secara ilmiah dan empiris" atau "seluruh variabel tidak memiliki dampak signifikan".
   - Jika mata pelajaran adalah Bahasa Inggris (*English for Nusantara*), tulis stimulus teks/dialog, pertanyaan, dan pilihan jawaban dalam bahasa Inggris yang natural untuk siswa SMP sesuai kelasnya (pembahasan boleh memakai bahasa Indonesia yang jelas).
   - Jika soal menanyakan bacaan, dialog, puisi, atau data, WAJIB sertakan kutipan bacaan/dialog/datanya secara lengkap di dalam "question_text" agar soal bisa langsung dikerjakan siswa tanpa mencari sumber luar.
3. ATURAN BENTUK SOAL:
   - Untuk 'PG_SEDERHANA', pilihan jawaban HANYA sampai D (option_a, option_b, option_c, option_d). Dilarang membuat opsi E. Keempat opsi harus homogen, masuk akal sebagai pengecoh, dan panjang kalimatnya seimbang.
   - Untuk 'PG_KOMPLEKS', sediakan 4–5 pernyataan (A, B, C, D) dan minimal 2 kunci benar pada "correct_complex_answers".
   - Untuk 'PG_KATEGORI', sediakan 3 pernyataan pada "category_statements" dengan label sesuai konteks ("Benar"/"Salah" atau "Sesuai"/"Tidak Sesuai").
   - Untuk 'PG_MENJODOHKAN', sediakan 3 premis dan 3–4 target pasangan yang logis.
   - Untuk 'URAIAN_ANALISIS', sediakan rubrik langkah penilaian dan contoh jawaban lengkap pada "essay_rubric".
4. STIMULUS GAMBAR SVG & RUMUS KATEX:
   - Bila includeImage = false, set "has_image": false dan "svg_code": "".
   - Bila includeImage = true atau materi membutuhkan visualisasi nyata (geometri, grafik, diagram gaya/tuas, rangkaian listrik, sel, flowchart, skala peta), buat SVG presisi di "svg_code" dengan root <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460" height="260"> dan pastikan setiap angka/label di SVG cocok 100% dengan soal dan pembahasan.
   - Bila materi adalah teks sastra/bacaan/norma yang tidak butuh diagram dan includeImage = "auto", utamakan "has_image": false agar soal terasa natural seperti naskah LKS/buku paket.
   - Gunakan sintaks KaTeX $...$ untuk rumus matematika, pecahan, akar, pangkat, derajat, dan satuan ilmiah.`;

    const prompt = `Susun SATU butir soal LKS / Ujian Sekolah yang natural dan siap uji sesuai spesifikasi berikut:

DATA TARGET KURIKULUM KEMENDIKDASMEN:
- Mata Pelajaran: "${subjectName}"
- Sasaran Kelas: ${curriculumContext.targetGradeSummary}
- Ruang Lingkup Bab Buku Paket / LKS Kelas Ini:
  ${curriculumContext.relevantChapters.slice(0, 8).map((c) => `• ${c}`).join('\n  ')}
- Arahan Pedagogi LKS Kelas Ini: ${curriculumContext.lksPedagogyNotes}

PERMINTAAN GURU:
- Topik / Pokok Bahasan Fokus: "${topic || curriculumContext.relevantChapters[0] || subjectName}"
- Bentuk Soal: "${questionType}"
- Level Kognitif: "${cognitiveLevel}"
- Preferensi Gambar Stimulus: ${JSON.stringify(includeImage)}
- Catatan Tambahan Guru: "${customInstruction || 'Gunakan konteks kehidupan nyata pelajar SMP yang natural seperti di LKS/Buku Paket Kemendikdasmen terbaru.'}"

KEMBALIKAN OUTPUT HANYA BERUPA OBJECT JSON VALID SESUAI STRUKTUR BERIKUT (tanpa teks pembuka atau markdown fence):
{
  "is_relevant": true,
  "rejection_reason": "",
  "subject_match": "${subjectName}",
  "topic": "${topic || subjectName}",
  "question_type": "${questionType}",
  "cognitive_level": "${cognitiveLevel}",
  "score_weight": ${questionType === 'URAIAN_ANALISIS' ? 20 : 10},
  "question_text": "<Narasi soal lengkap beserta stimulus teks/tabel/kasus yang natural>",
  "has_image": <true/false>,
  "svg_code": "<Kode <svg ...>...</svg> jika has_image true, atau string kosong jika false>",
  "image_position": "TOP",
  "image_alignment": "center",
  "image_size": "md",
  "option_a": "<Pilihan A>",
  "option_b": "<Pilihan B>",
  "option_c": "<Pilihan C>",
  "option_d": "<Pilihan D>",
  "correct_answer": "A",
  "complex_options": [
    { "key": "A", "text": "<Pernyataan A>" },
    { "key": "B", "text": "<Pernyataan B>" },
    { "key": "C", "text": "<Pernyataan C>" },
    { "key": "D", "text": "<Pernyataan D>" }
  ],
  "correct_complex_answers": ["A", "B"],
  "category_statements": [
    { "id": "cat-1", "statement": "<Pernyataan 1>", "correct_value": "Benar" },
    { "id": "cat-2", "statement": "<Pernyataan 2>", "correct_value": "Salah" },
    { "id": "cat-3", "statement": "<Pernyataan 3>", "correct_value": "Benar" }
  ],
  "category_positive_label": "Benar",
  "category_negative_label": "Salah",
  "matching_premises": [
    { "id": "p1", "premise": "<Premis 1>", "correct_match_id": "t1" },
    { "id": "p2", "premise": "<Premis 2>", "correct_match_id": "t2" },
    { "id": "p3", "premise": "<Premis 3>", "correct_match_id": "t3" }
  ],
  "matching_targets": [
    { "id": "t1", "target": "<Pasangan 1>" },
    { "id": "t2", "target": "<Pasangan 2>" },
    { "id": "t3", "target": "<Pasangan 3>" }
  ],
  "essay_rubric": {
    "guidelines": ["<Kriteria 1>", "<Kriteria 2>"],
    "sample_answer": "<Contoh penyelesaian lengkap>"
  },
  "explanation": "<Pembahasan singkat, jelas, dan langkah kunci jawaban sesuai materi kelas>"
}`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.MEDIUM,
        },
      },
    });

    const responseText = stripJsonCodeFences(response.text || '');
    if (!responseText) {
      throw new Error('Model AI tidak mengembalikan respons JSON yang valid.');
    }

    const parsed = JSON.parse(responseText);

    if (parsed.is_relevant === false) {
      return {
        success: false,
        is_relevant: false,
        rejection_reason:
          parsed.rejection_reason ||
          `Topik "${topic}" tidak sesuai dengan mata pelajaran ${subjectName} untuk ${curriculumContext.targetGradeSummary}.`,
        subject_match: subjectName,
        topic,
        question_type: questionType,
        cognitive_level: cognitiveLevel,
        score_weight: 10,
        question_text: '',
        has_image: false,
        target_classes: normalizedClasses,
        source_mode: 'gemini-ai',
        explanation: '',
      };
    }

    // Sanitize SVG if requested/generated
    let finalImageUrl: string | undefined;
    if (includeImage !== false) {
      const rawSvg = parsed.svg_code || parsed.image_url;
      if (rawSvg && typeof rawSvg === 'string' && rawSvg.includes('<svg')) {
        finalImageUrl = svgToDataUri(rawSvg);
      }
    }

    const safeCorrect = (['A', 'B', 'C', 'D'].includes(parsed.correct_answer)
      ? parsed.correct_answer
      : 'A') as 'A' | 'B' | 'C' | 'D';

    return {
      success: true,
      is_relevant: true,
      subject_match: parsed.subject_match || subjectName,
      topic: parsed.topic || topic || subjectName,
      question_type: parsed.question_type || questionType,
      cognitive_level: parsed.cognitive_level || cognitiveLevel,
      score_weight: Number(parsed.score_weight) || (questionType === 'URAIAN_ANALISIS' ? 20 : 10),
      question_text: parsed.question_text || 'Teks soal berhasil dibuat oleh AI.',
      has_image: Boolean(finalImageUrl),
      image_url: finalImageUrl,
      image_position: parsed.image_position || 'TOP',
      image_alignment: parsed.image_alignment || 'center',
      image_size: parsed.image_size || 'md',

      option_a: parsed.option_a || 'Pilihan A',
      option_b: parsed.option_b || 'Pilihan B',
      option_c: parsed.option_c || 'Pilihan C',
      option_d: parsed.option_d || 'Pilihan D',
      correct_answer: safeCorrect,

      complex_options: parsed.complex_options,
      correct_complex_answers: parsed.correct_complex_answers,

      category_statements: parsed.category_statements,
      category_positive_label: parsed.category_positive_label || 'Sesuai',
      category_negative_label: parsed.category_negative_label || 'Tidak Sesuai',

      matching_premises: parsed.matching_premises,
      matching_targets: parsed.matching_targets,

      essay_rubric: parsed.essay_rubric,

      target_classes: normalizedClasses,
      source_mode: 'gemini-ai',
      explanation: parsed.explanation || 'Pembahasan telah disesuaikan dengan Buku Paket dan LKS Kemendikdasmen.',
    };
  }

  // Fallback ONLY when running standalone / without server Gemini API key
  const offlineLks = generateLksOfflineQuestion({
    subjectName,
    topic,
    targetClasses: normalizedClasses,
    gradeLevel,
    questionType,
    cognitiveLevel,
    includeImage,
  });

  return {
    ...(offlineLks as GeneratedQuestionResponse),
    target_classes: normalizedClasses,
    source_mode: 'offline-lks',
  };
}

export interface BatchGenerateQuestionsParams {
  subjectName: string;
  topic?: string;
  gradeLevel?: string;
  targetClasses?: string[];
  questionCount?: number;
  tkaTypes?: TkaMultipleChoiceType[];
  cognitiveLevel?: CognitiveLevel | 'AUTO_MIX';
  includeImage?: boolean | 'auto';
  customInstruction?: string;
}

export interface BatchGenerateQuestionsResponse {
  success: boolean;
  is_relevant: boolean;
  rejection_reason?: string;
  questions: GeneratedQuestionResponse[];
  summary: {
    total: number;
    pg_sederhana: number;
    pg_kompleks: number;
    pg_kategori: number;
  };
  source_mode: 'gemini-ai' | 'offline-lks';
}

const BATCH_COG_LEVELS: CognitiveLevel[] = [
  'C2_MEMAHAMI',
  'C3_MENGAPLIKASI',
  'C4_MENGANALISIS',
];

function normalizeBatchItem(
  rawItem: any,
  fallbackType: TkaMultipleChoiceType,
  fallbackCognitive: CognitiveLevel,
  subjectName: string,
  fallbackTopic: string,
  normalizedClasses: string[],
  includeImage: boolean | 'auto'
): GeneratedQuestionResponse {
  const qTypeRaw = String(rawItem?.question_type || fallbackType).toUpperCase();
  const qType: TkaMultipleChoiceType =
    qTypeRaw === 'PG_KOMPLEKS' || qTypeRaw === 'PG_KATEGORI' || qTypeRaw === 'PG_SEDERHANA'
      ? (qTypeRaw as TkaMultipleChoiceType)
      : fallbackType;

  let finalImageUrl: string | undefined;
  if (includeImage !== false) {
    const rawSvg = rawItem?.svg_code || rawItem?.image_url;
    if (rawSvg && typeof rawSvg === 'string' && rawSvg.includes('<svg')) {
      finalImageUrl = svgToDataUri(rawSvg);
    }
  }

  const safeCorrect = (['A', 'B', 'C', 'D'].includes(rawItem?.correct_answer)
    ? rawItem.correct_answer
    : 'A') as 'A' | 'B' | 'C' | 'D';

  const rawComplexOptions = Array.isArray(rawItem?.complex_options) && rawItem.complex_options.length >= 2
    ? rawItem.complex_options.slice(0, 4).map((opt: any, i: number) => ({
        key: String(opt?.key || ['A', 'B', 'C', 'D'][i] || 'A'),
        text: String(opt?.text || `Pernyataan ${['A', 'B', 'C', 'D'][i]}`),
      }))
    : [
        { key: 'A', text: String(rawItem?.option_a || 'Pernyataan A sesuai konsep materi.') },
        { key: 'B', text: String(rawItem?.option_b || 'Pernyataan B mendukung penyelesaian masalah.') },
        { key: 'C', text: String(rawItem?.option_c || 'Pernyataan C merupakan pengecoh yang kurang tepat.') },
        { key: 'D', text: String(rawItem?.option_d || 'Pernyataan D bertentangan dengan data pada stimulus.') },
      ];

  const validComplexKeys = rawComplexOptions.map((o: { key: string }) => o.key);
  let safeComplexAnswers = Array.isArray(rawItem?.correct_complex_answers)
    ? rawItem.correct_complex_answers
        .map((k: any) => String(k).trim().toUpperCase())
        .filter((k: string) => validComplexKeys.includes(k))
    : [];
  if (safeComplexAnswers.length < 2) {
    safeComplexAnswers = validComplexKeys.slice(0, 2);
  }

  const rawCategoryStatements =
    Array.isArray(rawItem?.category_statements) && rawItem.category_statements.length > 0
      ? rawItem.category_statements.slice(0, 4).map((st: any, idx: number) => {
          const valRaw = String(st?.correct_value || 'Benar').trim().toLowerCase();
          const isFalse = valRaw === 'salah' || valRaw === 'tidak sesuai' || valRaw === 'false' || valRaw === 'tidak';
          return {
            id: String(st?.id || `cat-${idx + 1}`),
            statement: String(st?.statement || `Pernyataan evaluasi ${idx + 1}`),
            correct_value: isFalse ? 'Salah' : 'Benar',
          };
        })
      : [
          { id: 'cat-1', statement: 'Pernyataan 1 sesuai dengan konsep utama materi.', correct_value: 'Benar' },
          { id: 'cat-2', statement: 'Pernyataan 2 mencerminkan penerapan prinsip yang tepat.', correct_value: 'Benar' },
          { id: 'cat-3', statement: 'Pernyataan 3 bertentangan dengan fakta pada stimulus.', correct_value: 'Salah' },
        ];

  return {
    success: true,
    is_relevant: true,
    subject_match: String(rawItem?.subject_match || subjectName),
    topic: String(rawItem?.topic || fallbackTopic || subjectName),
    question_type: qType,
    cognitive_level: String(rawItem?.cognitive_level || fallbackCognitive),
    score_weight: Number(rawItem?.score_weight) || 10,
    question_text: String(rawItem?.question_text || `Soal ${subjectName} (${fallbackTopic})`),
    has_image: Boolean(finalImageUrl),
    image_url: finalImageUrl,
    image_position: rawItem?.image_position || 'TOP',
    image_alignment: rawItem?.image_alignment || 'center',
    image_size: rawItem?.image_size || 'md',

    option_a: qType === 'PG_SEDERHANA' ? String(rawItem?.option_a || 'Pilihan A') : undefined,
    option_b: qType === 'PG_SEDERHANA' ? String(rawItem?.option_b || 'Pilihan B') : undefined,
    option_c: qType === 'PG_SEDERHANA' ? String(rawItem?.option_c || 'Pilihan C') : undefined,
    option_d: qType === 'PG_SEDERHANA' ? String(rawItem?.option_d || 'Pilihan D') : undefined,
    correct_answer: qType === 'PG_SEDERHANA' ? safeCorrect : undefined,

    complex_options: qType === 'PG_KOMPLEKS' ? rawComplexOptions : undefined,
    correct_complex_answers: qType === 'PG_KOMPLEKS' ? safeComplexAnswers : undefined,

    category_statements: qType === 'PG_KATEGORI' ? rawCategoryStatements : undefined,
    category_positive_label: qType === 'PG_KATEGORI' ? 'Benar' : undefined,
    category_negative_label: qType === 'PG_KATEGORI' ? 'Salah' : undefined,

    target_classes: normalizedClasses,
    source_mode: 'gemini-ai',
    explanation: String(
      rawItem?.explanation || 'Pembahasan disusun selaras dengan Buku Paket dan LKS Kemendikdasmen terbaru.'
    ),
  };
}

function buildSummary(questions: GeneratedQuestionResponse[]) {
  return {
    total: questions.length,
    pg_sederhana: questions.filter((q) => q.question_type === 'PG_SEDERHANA').length,
    pg_kompleks: questions.filter((q) => q.question_type === 'PG_KOMPLEKS').length,
    pg_kategori: questions.filter((q) => q.question_type === 'PG_KATEGORI').length,
  };
}

/**
 * Smart Batch Generator: generates multiple TKA multiple-choice questions
 * (PG_SEDERHANA, PG_KOMPLEKS, PG_KATEGORI Benar-Salah) strictly matched to
 * the active exam subject, selected class(es), and Kemendikdasmen LKS chapters.
 */
export async function generateBatchAiQuestions(
  params: BatchGenerateQuestionsParams,
  aiClient: GoogleGenAI | null
): Promise<BatchGenerateQuestionsResponse> {
  const {
    subjectName,
    topic = '',
    gradeLevel,
    targetClasses,
    questionCount = 5,
    tkaTypes,
    cognitiveLevel = 'AUTO_MIX',
    includeImage = 'auto',
    customInstruction = '',
  } = params;

  if (!subjectName || subjectName.trim().length === 0) {
    throw new Error('Nama mata pelajaran wajib disertakan.');
  }

  const safeCount = Math.max(1, Math.min(40, Math.round(Number(questionCount) || 5)));
  const normalizedClasses = normalizeTargetClasses(targetClasses);

  const relevanceCheck = checkTopicRelevance(subjectName, topic);
  if (!relevanceCheck.isRelevant) {
    return {
      success: false,
      is_relevant: false,
      rejection_reason: relevanceCheck.reason,
      questions: [],
      summary: { total: 0, pg_sederhana: 0, pg_kompleks: 0, pg_kategori: 0 },
      source_mode: aiClient && process.env.GEMINI_API_KEY ? 'gemini-ai' : 'offline-lks',
    };
  }

  const curriculumContext = getKemendikdasmenCurriculumContext(
    subjectName,
    normalizedClasses,
    gradeLevel,
    topic
  );
  const schedule = buildTkaTypeSchedule(safeCount, tkaTypes);

  if (aiClient && process.env.GEMINI_API_KEY) {
    const chapterPool =
      topic.trim().length > 0
        ? [
            topic.trim(),
            ...curriculumContext.relevantChapters.filter(
              (c) => !c.toLowerCase().includes(topic.trim().toLowerCase())
            ),
          ]
        : curriculumContext.relevantChapters;

    const systemInstruction = `Anda adalah Tim Penyusun Soal Resmi Tes Kemampuan Akademik (TKA) & Asesmen LKS Kemendikdasmen SMP/MTs Kurikulum Merdeka terbaru (Fase D).

ATURAN MUTLAK PENYUSUNAN PAKET SOAL TKA:
1. FOKUS MAPEL & KELAS:
   - Seluruh soal WAJIB sesuai mata pelajaran "${subjectName}" (${curriculumContext.canonicalSubject}) dan disesuaikan secara ketat dengan level kompetensi ${curriculumContext.targetGradeSummary}.
   - Dilarang mencampur materi kelas yang tidak dipilih.
    2. KEUNIKAN SETIAP BUTIR:
   - Setiap soal wajib memakai skenario, data, dan sudut tanya yang berbeda.
   - Dilarang mengulang stem, pilihan jawaban, atau kesimpulan yang hanya berbeda nomor soal atau nama bab.
   - Jika fokus bab sama, ubah jenis tugas: keputusan, analisis data, evaluasi kesimpulan, perbandingan, atau urutan kerja.
    3. FORMAT KHUSUS TIGA RAGAM PILIHAN GANDA TKA:
   - PG_SEDERHANA: Pilihan HANYA A, B, C, D (tanpa E) dengan tepat 1 "correct_answer".
   - PG_KOMPLEKS: Sediakan 4 pernyataan A, B, C, D pada "complex_options" dan MINIMAL 2 kunci jawaban benar pada "correct_complex_answers".
   - PG_KATEGORI: Sediakan 3 pernyataan terstruktur pada "category_statements" dengan "category_positive_label": "Benar", "category_negative_label": "Salah".`;

    const chunkSize = 5;
    const allGenerated: GeneratedQuestionResponse[] = [];

    try {
      for (let offset = 0; offset < schedule.length; offset += chunkSize) {
        const chunkTypes = schedule.slice(offset, offset + chunkSize);
        const specs = chunkTypes.map((qType, localIdx) => {
          const globalIdx = offset + localIdx;
          const chapter =
            chapterPool[globalIdx % Math.max(1, chapterPool.length)] || subjectName;
          const cog: CognitiveLevel =
            cognitiveLevel === 'AUTO_MIX'
              ? BATCH_COG_LEVELS[globalIdx % BATCH_COG_LEVELS.length]
              : cognitiveLevel;
          return {
            slot: globalIdx + 1,
            question_type: qType,
            cognitive_level: cog,
            suggested_chapter: topic.trim() && globalIdx === 0 ? topic.trim() : chapter,
          };
        });

        const prompt = `Buatkan TEPAT ${specs.length} butir soal TKA berbeda sekaligus dalam format JSON object tunggal untuk ${subjectName} ${curriculumContext.targetGradeSummary}.
Daftar slot soal:
${specs.map((sp) => `- Butir #${sp.slot}: bentuk="${sp.question_type}", level="${sp.cognitive_level}", fokus="${sp.suggested_chapter}"`).join('\n')}

Kembalikan HANYA object JSON valid:
{
  "is_relevant": true,
  "rejection_reason": "",
  "questions": [
    {
      "topic": "...",
      "question_type": "PG_SEDERHANA | PG_KOMPLEKS | PG_KATEGORI",
      "cognitive_level": "...",
      "score_weight": 10,
      "question_text": "...",
      "has_image": false,
      "svg_code": "",
      "image_position": "TOP",
      "image_alignment": "center",
      "image_size": "md",
      "option_a": "...",
      "option_b": "...",
      "option_c": "...",
      "option_d": "...",
      "correct_answer": "A",
      "complex_options": [{"key":"A","text":"..."},{"key":"B","text":"..."},{"key":"C","text":"..."},{"key":"D","text":"..."}],
      "correct_complex_answers": ["A", "B"],
      "category_positive_label": "Benar",
      "category_negative_label": "Salah",
      "category_statements": [{"id":"cat-1","statement":"...","correct_value":"Benar"}],
      "explanation": "..."
    }
  ]
}`;

        const response = await aiClient.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        });

        const responseText = stripJsonCodeFences(response.text || '');
        if (!responseText) {
          throw new Error('Respons AI kosong.');
        }

        const parsed = JSON.parse(responseText);
        const rawList = Array.isArray(parsed?.questions) ? parsed.questions : [];

        specs.forEach((sp, localIdx) => {
          const rawItem = rawList[localIdx];
          if (rawItem) {
            allGenerated.push(
              normalizeBatchItem(
                rawItem,
                sp.question_type,
                sp.cognitive_level,
                subjectName,
                sp.suggested_chapter,
                normalizedClasses,
                includeImage
              )
            );
          } else {
            const singleFallback = generateLksOfflineQuestion({
              subjectName,
              topic: sp.suggested_chapter,
              targetClasses: normalizedClasses,
              gradeLevel,
              questionType: sp.question_type,
              cognitiveLevel: sp.cognitive_level,
              includeImage: false,
            });
            allGenerated.push({
              ...(singleFallback as GeneratedQuestionResponse),
              target_classes: normalizedClasses,
              source_mode: 'gemini-ai',
            });
          }
        });
      }

      const uniqueGenerated = keepDistinctQuestions(allGenerated, safeCount);

      return {
        success: true,
        is_relevant: true,
        questions: uniqueGenerated,
        summary: buildSummary(uniqueGenerated),
        source_mode: 'gemini-ai',
      };
    } catch (aiErr) {
      console.warn('AI batch generation encountered high demand / overload error, automatically falling back to robust offline LKS generator:', aiErr);
      const offlineBatch = generateBatchLksOfflineQuestions({
        subjectName,
        topic,
        targetClasses: normalizedClasses,
        gradeLevel,
        questionCount: safeCount,
        tkaTypes,
        cognitiveLevel,
        includeImage,
      }) as GeneratedQuestionResponse[];

      return {
        success: true,
        is_relevant: true,
        questions: offlineBatch,
        summary: buildSummary(offlineBatch),
        source_mode: 'offline-lks',
      };
    }
  }

  // Standalone / offline mode
  const offlineBatch = generateBatchLksOfflineQuestions({
    subjectName,
    topic,
    targetClasses: normalizedClasses,
    gradeLevel,
    questionCount: safeCount,
    tkaTypes,
    cognitiveLevel,
    includeImage,
  }) as GeneratedQuestionResponse[];

  return {
    success: true,
    is_relevant: true,
    questions: offlineBatch,
    summary: buildSummary(offlineBatch),
    source_mode: 'offline-lks',
  };
}
