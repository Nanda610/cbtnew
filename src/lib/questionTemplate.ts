import * as XLSX from 'xlsx';
import {
  Question,
  QuestionType,
  Exam,
  ImagePosition,
  ImageAlignment,
  ImageSize,
  formatTargetClassesLabel,
  parseTargetClassesInput,
  normalizeTargetClasses,
} from '@/src/types/cbt.ts';

// Sample questions designed for template
export const SAMPLE_TEMPLATE_QUESTIONS: Partial<Question>[] = [
  {
    question_number: 1,
    question_type: 'PG_SEDERHANA',
    target_classes: ['ALL'],
    question_text:
      'Perhatikan infografis penggunaan air bersih berikut. Berdasarkan data tersebut, rata-rata konsumsi air per kapita per hari keluarga di perkotaan adalah...',
    image_url:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" rx="12" fill="%230f172a"/><text x="20" y="35" fill="%2338bdf8" font-family="sans-serif" font-size="14" font-weight="bold">INFOGRAFIS PENGGUNAAN AIR BERSIH</text><rect x="30" y="60" width="120" height="30" rx="6" fill="%230284c7"/><text x="40" y="80" fill="%23ffffff" font-size="12" font-family="sans-serif">Mandi: 60 L</text><rect x="30" y="100" width="180" height="30" rx="6" fill="%230ea5e9"/><text x="40" y="120" fill="%23ffffff" font-size="12" font-family="sans-serif">Cuci & Masak: 90 L</text></svg>',
    image_position: 'TOP',
    image_alignment: 'center',
    image_size: 'md',
    score_weight: 10,
    option_a: '150 Liter per hari',
    option_b: '120 Liter per hari',
    option_c: '90 Liter per hari',
    option_d: '60 Liter per hari',
    correct_answer: 'A',
    explanation: 'Total konsumsi = 60 Liter + 90 Liter = 150 Liter per hari.',
  },
  {
    question_number: 2,
    question_type: 'PG_KOMPLEKS',
    question_text:
      'Berdasarkan prinsip pelestarian lingkungan hidup dan hemat energi, manakah DUA tindakan yang paling efektif untuk mengurangi emisi karbon rumah tangga?',
    score_weight: 10,
    complex_options: [
      { key: 'A', text: 'Mengganti lampu pijar dengan lampu LED hemat energi.' },
      { key: 'B', text: 'Membiarkan alat elektronik standby sepanjang malam.' },
      { key: 'C', text: 'Menggunakan transportasi umum atau bersepeda untuk jarak dekat.' },
      { key: 'D', text: 'Membakar sampah plastik di pekarangan rumah.' },
    ],
    correct_complex_answers: ['A', 'C'],
    explanation: 'Lampu LED dan transportasi ramah lingkungan terbukti menurunkan emisi karbon.',
  },
  {
    question_number: 3,
    question_type: 'PG_KATEGORI',
    question_text:
      'Tentukan nilai kebenaran (BENAR atau SALAH) untuk setiap pernyataan mengenai hak dan kewajiban warga negara berikut!',
    score_weight: 10,
    category_statements: [
      {
        id: 'cat-1',
        statement: 'Mendapatkan pendidikan dasar yang layak adalah hak konstitusional setiap warga negara.',
        correct_value: 'BENAR',
      },
      {
        id: 'cat-2',
        statement: 'Membayar pajak adalah kewajiban yang bersifat sukarela tanpa konsekuensi hukum.',
        correct_value: 'SALAH',
      },
      {
        id: 'cat-3',
        statement: 'Setiap warga negara berhak atas pekerjaan dan penghidupan yang layak bagi kemanusiaan.',
        correct_value: 'BENAR',
      },
    ],
    explanation: 'Pendidikan dan pekerjaan adalah hak (Pasal 31 dan 27 UUD 1945), sedangkan pajak adalah kewajiban wajib.',
  },
  {
    question_number: 4,
    question_type: 'PG_MENJODOHKAN',
    question_text:
      'Hubungkan nama perangkat keras komputer di kolom kiri dengan fungsi utamanya di kolom kanan dengan menarik garis!',
    score_weight: 10,
    matching_premises: [
      { id: 'p1', premise: 'Processor (CPU)', correct_match_id: 't1' },
      { id: 'p2', premise: 'RAM', correct_match_id: 't2' },
      { id: 'p3', premise: 'SSD / Harddisk', correct_match_id: 't3' },
    ],
    matching_targets: [
      { id: 't1', target: 'Otak pemroses instruksi komputasi' },
      { id: 't2', target: 'Penyimpan data sementara berkecepatan tinggi' },
      { id: 't3', target: 'Media penyimpan data permanen' },
      { id: 't4', target: 'Pencetak dokumen fisik ke kertas' },
    ],
    explanation: 'CPU pemroses utama, RAM memori sementara, SSD media penyimpanan permanen.',
  },
  {
    question_number: 5,
    question_type: 'URAIAN_ANALISIS',
    question_text:
      'Studi Kasus Penalaran Kritis: Sebuah desa menghadapi masalah pencemaran sungai akibat sampah domestik. Jelaskan langkah-langkah sistematis yang logis untuk menyelesaikan permasalahan tersebut dari aspek edukasi masyarakat, regulasi desa, dan teknologi pengelolaan sampah!',
    score_weight: 20,
    essay_rubric: {
      guidelines: [
        'Edukasi warga tentang pemilahan sampah organik dan anorganik.',
        'Penerbitan peraturan desa (Perdes) tentang larangan membuang sampah ke sungai.',
        'Penyediaan fasilitas TPS 3R (Reduce, Reuse, Recycle) dan bank sampah mandiri.',
      ],
      sample_answer:
        'Langkah pemecahan masalah: 1) Sosialisasi terstruktur di tingkat RT/RW tentang bahaya pencemaran sungai. 2) Penegakan sanksi sosial dan Perdes larangan buang sampah. 3) Pembangunan bank sampah dan sistem pengangkutan berkala.',
    },
    explanation: 'Uraian analisis dinilai berdasarkan kelogisan alur berpikir dan kelengkapan solusi.',
  },
];

/**
 * Downloads question template in JSON format
 */
export function downloadQuestionTemplateJSON(): void {
  const jsonContent = JSON.stringify(SAMPLE_TEMPLATE_QUESTIONS, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'Template_Soal_TKA_SMP_2026.json');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads question template in Excel format (.xlsx)
 */
export function downloadQuestionTemplateExcel(): void {
  // Sheet 1: Format Soal Utama
  const excelData = [
    {
      'Nomor Soal': 1,
      'Tipe Soal': 'PG_SEDERHANA',
      'Kelas Target': 'Semua Kelas',
      'Teks Soal': 'Perhatikan infografis penggunaan air bersih berikut. Berdasarkan data tersebut, konsumsi harian keluarga perkotaan adalah...',
      'URL Gambar': 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400',
      'Posisi Gambar': 'TOP',
      'Pilihan A': '150 Liter per hari',
      'Pilihan B': '120 Liter per hari',
      'Pilihan C': '90 Liter per hari',
      'Pilihan D': '60 Liter per hari',
      'Kunci Jawaban': 'A',
      'Bobot Nilai': 10,
      'Penjelasan': 'Total konsumsi = 60L + 90L = 150 Liter per hari.',
      'Data Khusus / Format Kompleks': '',
    },
    {
      'Nomor Soal': 2,
      'Tipe Soal': 'PG_KOMPLEKS',
      'Kelas Target': 'Kelas 8, Kelas 9',
      'Teks Soal': 'Manakah DUA tindakan yang paling efektif untuk mengurangi emisi karbon rumah tangga?',
      'URL Gambar': '',
      'Posisi Gambar': '',
      'Pilihan A': 'Mengganti lampu pijar dengan lampu LED hemat energi.',
      'Pilihan B': 'Membiarkan alat elektronik standby sepanjang malam.',
      'Pilihan C': 'Menggunakan transportasi umum atau bersepeda.',
      'Pilihan D': 'Membakar sampah plastik di pekarangan rumah.',
      'Pilihan E': '',
      'Kunci Jawaban': 'A,C',
      'Bobot Nilai': 10,
      'Penjelasan': 'Lampu LED dan transportasi ramah lingkungan terbukti menurunkan emisi karbon.',
      'Data Khusus / Format Kompleks': '',
    },
    {
      'Nomor Soal': 3,
      'Tipe Soal': 'PG_KATEGORI',
      'Kelas Target': 'Kelas 9',
      'Teks Soal': 'Tentukan nilai kebenaran (BENAR atau SALAH) untuk pernyataan hak dan kewajiban warga negara berikut!',
      'URL Gambar': '',
      'Posisi Gambar': '',
      'Pilihan A': '',
      'Pilihan B': '',
      'Pilihan C': '',
      'Pilihan D': '',
      'Pilihan E': '',
      'Kunci Jawaban': 'BENAR,SALAH,BENAR',
      'Bobot Nilai': 10,
      'Penjelasan': 'Hak pendidikan dan pekerjaan dijamin pasal 31 dan 27 UUD 1945.',
      'Data Khusus / Format Kompleks': 'Pernyataan 1: Hak pendidikan (BENAR) | Pernyataan 2: Pajak sukarela (SALAH) | Pernyataan 3: Hak pekerjaan layak (BENAR)',
    },
    {
      'Nomor Soal': 4,
      'Tipe Soal': 'PG_MENJODOHKAN',
      'Kelas Target': 'Kelas 7',
      'Teks Soal': 'Hubungkan perangkat keras komputer di kolom kiri dengan fungsinya di kolom kanan!',
      'URL Gambar': '',
      'Posisi Gambar': '',
      'Pilihan A': '',
      'Pilihan B': '',
      'Pilihan C': '',
      'Pilihan D': '',
      'Pilihan E': '',
      'Kunci Jawaban': 'p1:t1; p2:t2; p3:t3',
      'Bobot Nilai': 10,
      'Penjelasan': 'CPU pemroses utama, RAM memori sementara, SSD penyimpanan permanen.',
      'Data Khusus / Format Kompleks': 'Premis: p1=CPU, p2=RAM, p3=SSD | Target: t1=Otak pemroses, t2=Memori sementara, t3=Penyimpan permanen, t4=Pencetak kertas',
    },
    {
      'Nomor Soal': 5,
      'Tipe Soal': 'URAIAN_ANALISIS',
      'Kelas Target': 'Semua Kelas',
      'Teks Soal': 'Jelaskan langkah-langkah pemecahan masalah pencemaran sungai di desa secara logis dan berkelanjutan!',
      'URL Gambar': '',
      'Posisi Gambar': '',
      'Pilihan A': '',
      'Pilihan B': '',
      'Pilihan C': '',
      'Pilihan D': '',
      'Pilihan E': '',
      'Kunci Jawaban': 'Uraian Analisis',
      'Bobot Nilai': 20,
      'Penjelasan': 'Penilaian berdasarkan rubrik pemecahan masalah dan alur berpikir kritis.',
      'Data Khusus / Format Kompleks': 'Rubrik 1: Edukasi warga | Rubrik 2: Penegakan Perdes | Rubrik 3: Pengadaan TPS 3R',
    },
  ];

  // Sheet 2: Panduan Pengisian
  const guideData = [
    {
      'Kolom / Panduan': 'Tipe Soal',
      'Pilihan Nilai yang Didukung': 'PG_SEDERHANA, PG_KOMPLEKS, PG_KATEGORI, PG_MENJODOHKAN, URAIAN_ANALISIS',
      'Keterangan': 'Pilih salah satu dari 5 format standar TKA 2026 Dikdasmen.',
    },
    {
      'Kolom / Panduan': 'Kelas Target',
      'Pilihan Nilai yang Didukung': 'Semua Kelas, Kelas 7, Kelas 8, Kelas 9, atau rombel spesifik (misal: IX-A, VIII-B)',
      'Keterangan': 'Opsional. Pisahkan dengan koma jika soal diberikan ke lebih dari satu kelas.',
    },
    {
      'Kolom / Panduan': 'Kunci Jawaban',
      'Pilihan Nilai yang Didukung': 'Contoh: A (untuk PG), A,C (untuk PG Kompleks), BENAR,SALAH (untuk Kategori)',
      'Keterangan': 'Pisahkan dengan koma jika memiliki lebih dari 1 kunci jawaban.',
    },
    {
      'Kolom / Panduan': 'URL Gambar',
      'Pilihan Nilai yang Didukung': 'URL Gambar (https://...) atau Data URI SVG/PNG',
      'Keterangan': 'Opsional. Dapat dikosongkan jika soal tidak memerlukan stimulus visual.',
    },
    {
      'Kolom / Panduan': 'Posisi Gambar',
      'Pilihan Nilai yang Didukung': 'TOP, BOTTOM, LEFT, RIGHT',
      'Keterangan': 'Menentukan peletakan gambar relatif terhadap teks stimulus.',
    },
    {
      'Kolom / Panduan': 'Bobot Nilai',
      'Pilihan Nilai yang Didukung': 'Angka bulat (misal: 10, 15, 20)',
      'Keterangan': 'Menentukan bobot skor perolehan siswa untuk soal ini.',
    },
  ];

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.json_to_sheet(excelData);
  const ws2 = XLSX.utils.json_to_sheet(guideData);

  // Set column widths
  ws1['!cols'] = [
    { wch: 12 }, // Nomor Soal
    { wch: 18 }, // Tipe Soal
    { wch: 18 }, // Kelas Target
    { wch: 45 }, // Teks Soal
    { wch: 25 }, // URL Gambar
    { wch: 14 }, // Posisi Gambar
    { wch: 25 }, // Pilihan A
    { wch: 25 }, // Pilihan B
    { wch: 25 }, // Pilihan C
    { wch: 25 }, // Pilihan D
    { wch: 25 }, // Pilihan E
    { wch: 15 }, // Kunci Jawaban
    { wch: 12 }, // Bobot Nilai
    { wch: 35 }, // Penjelasan
    { wch: 40 }, // Data Khusus
  ];

  ws2['!cols'] = [{ wch: 20 }, { wch: 45 }, { wch: 50 }];

  XLSX.utils.book_append_sheet(wb, ws1, 'Template_Soal');
  XLSX.utils.book_append_sheet(wb, ws2, 'Petunjuk_Format');

  XLSX.writeFile(wb, 'Template_Soal_TKA_SMP_2026.xlsx');
}

export interface ParseResult {
  validQuestions: Question[];
  errors: Array<{ row: number; message: string }>;
  stats: {
    total: number;
    valid: number;
    byType: Record<string, number>;
    withImages: number;
  };
}

/**
 * Parses uploaded JSON or Excel/CSV file content into CBT Question array
 */
function cell(row: Record<string, unknown>, names: string[]): unknown {
  const entries = Object.entries(row);
  for (const name of names) {
    const found = entries.find(([key]) => key.trim().toLowerCase() === name.toLowerCase());
    if (found && String(found[1] ?? '').trim()) return found[1];
  }
  return '';
}

function readQuestionRows(workbook: XLSX.WorkBook): Array<Record<string, unknown>> {
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    const direct = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Array<Record<string, unknown>>;
    if (direct.some((row) => String(cell(row, ['Teks Soal', 'Soal', 'question_text', 'Pertanyaan', 'Isi Soal'])).trim())) {
      return direct;
    }
    const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
    const headerIndex = matrix.findIndex((line) =>
      line.some((value) => /soal|pertanyaan|question/i.test(String(value || '')))
    );
    if (headerIndex < 0) continue;
    const headers = matrix[headerIndex].map((value) => String(value || '').trim());
    return matrix.slice(headerIndex + 1).map((line) => {
      const row: Record<string, unknown> = {};
      headers.forEach((header, index) => {
        if (header) row[header] = line[index];
      });
      return row;
    }).filter((row) => Object.values(row).some((value) => String(value || '').trim()));
  }
  return [];
}

export async function parseUploadedQuestionFile(
  file: File,
  targetExamId: string,
  startQuestionNumber = 1,
  defaultTargetClasses?: string[]
): Promise<ParseResult> {
  const isJson = file.name.endsWith('.json');
  const validQuestions: Question[] = [];
  const errors: Array<{ row: number; message: string }> = [];
  const byType: Record<string, number> = {
    PG_SEDERHANA: 0,
    PG_KOMPLEKS: 0,
    PG_KATEGORI: 0,
    PG_MENJODOHKAN: 0,
    URAIAN_ANALISIS: 0,
  };
  let withImages = 0;

  if (isJson) {
    const text = await file.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('File JSON tidak valid atau format rusak.');
    }

    const items = Array.isArray(parsed) ? parsed : [parsed];

    items.forEach((item, idx) => {
      const rowNum = idx + 1;
      if (!item || typeof item !== 'object') {
        errors.push({ row: rowNum, message: 'Objek soal tidak valid' });
        return;
      }

      const q = item as Record<string, unknown>;
      const questionText = String(q.question_text || q.teks_soal || q.soal || '').trim();

      if (!questionText) {
        errors.push({ row: rowNum, message: 'Teks soal (question_text) wajib diisi' });
        return;
      }

      // Detect question type
      let qType: QuestionType = 'PG_SEDERHANA';
      const rawType = String(q.question_type || q.tipe_soal || '').toUpperCase();
      if (rawType.includes('KOMPLEKS')) qType = 'PG_KOMPLEKS';
      else if (rawType.includes('KATEGORI') || rawType.includes('BENAR_SALAH') || rawType.includes('B/S')) qType = 'PG_KATEGORI';
      else if (rawType.includes('JODOH') || rawType.includes('MATCH')) qType = 'PG_MENJODOHKAN';
      else if (rawType.includes('URAIAN') || rawType.includes('ANALISIS') || rawType.includes('ESSAY')) qType = 'URAIAN_ANALISIS';

      const weight = Number(q.score_weight || q.bobot || 10) || 10;
      const imageUrl = q.image_url ? String(q.image_url).trim() : undefined;
      const imagePos = (['TOP', 'BOTTOM', 'LEFT', 'RIGHT'].includes(String(q.image_position).toUpperCase())
        ? String(q.image_position).toUpperCase()
        : 'TOP') as ImagePosition;

      if (imageUrl) withImages++;
      byType[qType] = (byType[qType] || 0) + 1;

      const parsedClasses = normalizeTargetClasses(defaultTargetClasses);

      const newQ: Question = {
        id: `q-imp-${Date.now()}-${idx}`,
        exam_id: targetExamId,
        question_number: startQuestionNumber + validQuestions.length,
        question_type: qType,
        target_classes: parsedClasses,
        question_text: questionText,
        image_url: imageUrl,
        image_position: imagePos,
        image_alignment: (q.image_alignment as ImageAlignment) || 'center',
        image_size: (q.image_size as ImageSize) || 'md',
        score_weight: weight,
        explanation: q.explanation ? String(q.explanation) : undefined,
      };

      if (qType === 'PG_SEDERHANA') {
        newQ.option_a = String(q.option_a || q.pilihan_a || 'Pilihan A');
        newQ.option_b = String(q.option_b || q.pilihan_b || 'Pilihan B');
        newQ.option_c = String(q.option_c || q.pilihan_c || 'Pilihan C');
        newQ.option_d = String(q.option_d || q.pilihan_d || 'Pilihan D');
        if (q.option_e || q.pilihan_e) newQ.option_e = String(q.option_e || q.pilihan_e);
        newQ.correct_answer = (String(q.correct_answer || q.kunci || 'A').toUpperCase() as any);
      } else if (qType === 'PG_KOMPLEKS') {
        newQ.complex_options = (Array.isArray(q.complex_options)
          ? q.complex_options
          : [
              { key: 'A', text: String(q.option_a || 'Opsi A') },
              { key: 'B', text: String(q.option_b || 'Opsi B') },
              { key: 'C', text: String(q.option_c || 'Opsi C') },
              { key: 'D', text: String(q.option_d || 'Opsi D') },
            ]) as Array<{ key: string; text: string }>;
        newQ.correct_complex_answers = Array.isArray(q.correct_complex_answers)
          ? (q.correct_complex_answers as string[])
          : String(q.correct_answer || q.kunci || 'A,B').split(',').map((s) => s.trim().toUpperCase());
      } else if (qType === 'PG_KATEGORI') {
        newQ.category_statements = Array.isArray(q.category_statements)
          ? (q.category_statements as any)
          : [
              { id: 'cat-1', statement: 'Pernyataan 1', correct_value: 'BENAR' },
              { id: 'cat-2', statement: 'Pernyataan 2', correct_value: 'SALAH' },
              { id: 'cat-3', statement: 'Pernyataan 3', correct_value: 'BENAR' },
            ];
      } else if (qType === 'PG_MENJODOHKAN') {
        newQ.matching_premises = Array.isArray(q.matching_premises)
          ? (q.matching_premises as any)
          : [
              { id: 'p1', premise: 'Premis 1', correct_match_id: 't1' },
              { id: 'p2', premise: 'Premis 2', correct_match_id: 't2' },
            ];
        newQ.matching_targets = Array.isArray(q.matching_targets)
          ? (q.matching_targets as any)
          : [
              { id: 't1', target: 'Jawaban 1' },
              { id: 't2', target: 'Jawaban 2' },
            ];
      } else if (qType === 'URAIAN_ANALISIS') {
        newQ.essay_rubric = (q.essay_rubric as any) || {
          guidelines: ['Pemaparan pemecahan masalah secara logis', 'Argumen berbasis bukti ilmiah'],
          sample_answer: 'Contoh jawaban analisis penalaran',
        };
      }

      validQuestions.push(newQ);
    });
  } else {
    // Excel or CSV parsing
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array' });
    const rows = readQuestionRows(wb);

    if (rows.length === 0) {
      throw new Error('Sheet data kosong atau tidak ada baris soal yang terdeteksi.');
    }

    rows.forEach((row, idx) => {
      const rowNum = idx + 2; // considering 1st row as header
      const questionText = String(
        cell(row, ['Teks Soal', 'Soal', 'question_text', 'Pertanyaan', 'Isi Soal', 'Uraian Soal'])
      ).trim();

      if (!questionText) {
        errors.push({ row: rowNum, message: 'Teks soal tidak boleh kosong' });
        return;
      }

      const rawType = String(row['Tipe Soal'] || row['question_type'] || 'PG_SEDERHANA').toUpperCase();
      let qType: QuestionType = 'PG_SEDERHANA';
      if (rawType.includes('KOMPLEKS')) qType = 'PG_KOMPLEKS';
      else if (rawType.includes('KATEGORI') || rawType.includes('BENAR') || rawType.includes('B/S')) qType = 'PG_KATEGORI';
      else if (rawType.includes('JODOH') || rawType.includes('MATCH')) qType = 'PG_MENJODOHKAN';
      else if (rawType.includes('URAIAN') || rawType.includes('ANALISIS') || rawType.includes('ESSAY')) qType = 'URAIAN_ANALISIS';

      const weight = Number(row['Bobot Nilai'] || row['Bobot'] || row['score_weight'] || 10) || 10;
      const imageUrl = row['URL Gambar'] || row['image_url'] ? String(row['URL Gambar'] || row['image_url']).trim() : undefined;
      const rawPos = String(row['Posisi Gambar'] || row['image_position'] || 'TOP').toUpperCase();
      const imagePos: ImagePosition = ['TOP', 'BOTTOM', 'LEFT', 'RIGHT'].includes(rawPos)
        ? (rawPos as ImagePosition)
        : 'TOP';

      if (imageUrl) withImages++;
      byType[qType] = (byType[qType] || 0) + 1;

      const parsedClasses = normalizeTargetClasses(defaultTargetClasses);

      const q: Question = {
        id: `q-imp-${Date.now()}-${idx}`,
        exam_id: targetExamId,
        question_number: startQuestionNumber + validQuestions.length,
        question_type: qType,
        target_classes: parsedClasses,
        question_text: questionText,
        image_url: imageUrl,
        image_position: imagePos,
        image_alignment: 'center',
        image_size: 'md',
        score_weight: weight,
        explanation: row['Penjelasan'] ? String(row['Penjelasan']) : undefined,
      };

      if (qType === 'PG_SEDERHANA') {
        q.option_a = String(cell(row, ['Pilihan A', 'Opsi A', 'A', 'option_a']) || 'A');
        q.option_b = String(cell(row, ['Pilihan B', 'Opsi B', 'B', 'option_b']) || 'B');
        q.option_c = String(cell(row, ['Pilihan C', 'Opsi C', 'C', 'option_c']) || 'C');
        q.option_d = String(cell(row, ['Pilihan D', 'Opsi D', 'D', 'option_d']) || 'D');
        if (row['Pilihan E'] || row['E']) q.option_e = String(row['Pilihan E'] || row['E']);
        const rawAns = String(cell(row, ['Kunci Jawaban', 'Kunci', 'Jawaban', 'correct_answer']) || 'A').trim().toUpperCase();
        q.correct_answer = (['A', 'B', 'C', 'D'].includes(rawAns) ? rawAns : 'A') as any;
      } else if (qType === 'PG_KOMPLEKS') {
        q.complex_options = [
          { key: 'A', text: String(row['Pilihan A'] || 'Opsi A') },
          { key: 'B', text: String(row['Pilihan B'] || 'Opsi B') },
          { key: 'C', text: String(row['Pilihan C'] || 'Opsi C') },
          { key: 'D', text: String(row['Pilihan D'] || 'Opsi D') },
        ];
        const rawAnswers = String(row['Kunci Jawaban'] || 'A,B')
          .split(',')
          .map((s) => s.trim().toUpperCase());
        q.correct_complex_answers = rawAnswers.length > 0 ? rawAnswers : ['A', 'B'];
      } else if (qType === 'PG_KATEGORI') {
        // Parse from 'Data Khusus' or raw Kunci
        const rawData = String(row['Data Khusus / Format Kompleks'] || '');
        const posLabel = String(row['Pilihan A'] || 'Benar').trim() || 'Benar';
        const negLabel = String(row['Pilihan B'] || 'Salah').trim() || 'Salah';
        q.category_positive_label = posLabel;
        q.category_negative_label = negLabel;

        if (rawData.includes('|')) {
          const parts = rawData.split('|').map((p) => p.trim());
          q.category_statements = parts.map((part, pIdx) => {
            const isNegative =
              part.toUpperCase().includes('SALAH') ||
              part.toUpperCase().includes('TIDAK SESUAI') ||
              part.toUpperCase().includes('TIDAK_SESUAI') ||
              part.toUpperCase().includes('OPINI') ||
              part.toUpperCase().includes(negLabel.toUpperCase());
            const cleanText = part
              .replace(/\((BENAR|SALAH|SESUAI|TIDAK SESUAI|FAKTA|OPINI)\)/gi, '')
              .replace(/^Pernyataan \d+:\s*/i, '')
              .trim();
            return {
              id: `cat-imp-${pIdx}`,
              statement: cleanText || `Pernyataan ke-${pIdx + 1}`,
              correct_value: isNegative ? negLabel : posLabel,
            };
          });
        } else {
          q.category_statements = [
            { id: 'cat-imp-1', statement: 'Pernyataan Analisis 1', correct_value: posLabel },
            { id: 'cat-imp-2', statement: 'Pernyataan Analisis 2', correct_value: negLabel },
            { id: 'cat-imp-3', statement: 'Pernyataan Analisis 3', correct_value: posLabel },
          ];
        }
      } else if (qType === 'PG_MENJODOHKAN') {
        q.matching_premises = [
          { id: 'p1', premise: 'Premis Hubungan 1', correct_match_id: 't1' },
          { id: 'p2', premise: 'Premis Hubungan 2', correct_match_id: 't2' },
          { id: 'p3', premise: 'Premis Hubungan 3', correct_match_id: 't3' },
        ];
        q.matching_targets = [
          { id: 't1', target: 'Jawaban Pasangan 1' },
          { id: 't2', target: 'Jawaban Pasangan 2' },
          { id: 't3', target: 'Jawaban Pasangan 3' },
        ];
      } else if (qType === 'URAIAN_ANALISIS') {
        const rawData = String(row['Data Khusus / Format Kompleks'] || '');
        const guidelines = rawData.includes('|')
          ? rawData.split('|').map((s) => s.trim())
          : ['Pemaparan pemecahan masalah secara logis', 'Langkah penyelesaian terstruktur'];
        q.essay_rubric = {
          guidelines,
          sample_answer: String(row['Penjelasan'] || 'Jawaban analisis pemecahan masalah'),
        };
      }

      validQuestions.push(q);
    });
  }

  return {
    validQuestions,
    errors,
    stats: {
      total: validQuestions.length + errors.length,
      valid: validQuestions.length,
      byType,
      withImages,
    },
  };
}

/**
 * Export exam questions to Excel
 */
export function exportExamQuestionsToExcel(questions: Question[], exam: Exam): void {
  const data = questions.map((q, idx) => ({
    'Nomor Soal': idx + 1,
    'Tipe Soal': q.question_type,
    'Kelas Target': formatTargetClassesLabel(q.target_classes || exam.target_classes),
    'Teks Soal': q.question_text,
    'URL Gambar': q.image_url || '',
    'Posisi Gambar': q.image_position || 'TOP',
    'Pilihan A': q.option_a || (q.complex_options?.[0]?.text) || '',
    'Pilihan B': q.option_b || (q.complex_options?.[1]?.text) || '',
    'Pilihan C': q.option_c || (q.complex_options?.[2]?.text) || '',
    'Pilihan D': q.option_d || (q.complex_options?.[3]?.text) || '',
    'Pilihan E': q.option_e || '',
    'Kunci Jawaban': q.correct_answer || (q.correct_complex_answers?.join(',')) || '',
    'Bobot Nilai': q.score_weight,
    'Penjelasan': q.explanation || '',
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Soal_Ujian');
  const safeTitle = exam.title.replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(wb, `Export_Soal_${safeTitle}.xlsx`);
}

/**
 * Export exam questions to JSON
 */
export function exportExamQuestionsToJSON(questions: Question[], exam: Exam): void {
  const jsonContent = JSON.stringify(questions, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeTitle = exam.title.replace(/[^a-zA-Z0-9_-]/g, '_');
  link.setAttribute('download', `Export_Soal_${safeTitle}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
