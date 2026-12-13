export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type ParticipantStatus = 'BELUM_UJIAN' | 'SEDANG_UJIAN' | 'SELESAI' | 'TERKUNCI_CURANG';

export type QuestionType =
  | 'PG_SEDERHANA'
  | 'PG_KOMPLEKS'
  | 'PG_KATEGORI'
  | 'PG_MENJODOHKAN'
  | 'URAIAN_ANALISIS';

export type ImagePosition = 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT';
export type ImageAlignment = 'left' | 'center' | 'right';
export type ImageSize = 'sm' | 'md' | 'lg' | 'full';

export type CognitiveLevel =
  | 'C1_MENGINGAT'
  | 'C2_MEMAHAMI'
  | 'C3_MENGAPLIKASI'
  | 'C3_MENERAPKAN'
  | 'C4_MENGANALISIS'
  | 'C5_MENGEVALUASI'
  | 'C6_MENCIPTA'
  | 'L1_PEMAHAMAN'
  | 'L2_APLIKASI'
  | 'L3_PENALARAN_HOTS';

export function formatCognitiveLevelLabel(level?: string): string {
  if (!level) return 'C2. Memahami';
  if (level === 'C1_MENGINGAT') return 'C1. Mengingat';
  if (level === 'C2_MEMAHAMI' || level === 'L1_PEMAHAMAN') return 'C2. Memahami';
  if (level === 'C3_MENGAPLIKASI' || level === 'C3_MENERAPKAN' || level === 'L2_APLIKASI') return 'C3. Menerapkan';
  if (level === 'C4_MENGANALISIS' || level === 'L3_PENALARAN_HOTS') return 'C4. Menganalisis';
  if (level === 'C5_MENGEVALUASI') return 'C5. Mengevaluasi';
  if (level === 'C6_MENCIPTA') return 'C6. Mencipta';
  return level;
}

export interface CategoryStatement {
  id: string;
  statement: string;
  correct_value: string; // 'BENAR' | 'SALAH' | 'SESUAI' | 'TIDAK_SESUAI' atau teks label manual lainnya
}

export interface MatchingPremise {
  id: string;
  premise: string;
  correct_match_id: string;
}

export interface MatchingTarget {
  id: string;
  target: string;
}

export interface EssayRubric {
  guidelines: string[];
  sample_answer: string;
}

export interface EssayAIEvaluation {
  score: number;
  maxScore: number;
  reasoning_quality: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Perbaikan';
  feedback: string;
  criteria_breakdown: {
    penalaran: string;
    argumen: string;
    langkah_sistematis: string;
  };
}

export type UserAccountRole = 'ADMIN' | 'GURU' | 'PENGAWAS';

export interface UserAccount {
  id: string;
  username: string;
  full_name: string;
  role: UserAccountRole;
  pin_code: string;
  subject_or_room?: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
  photo_url?: string; // Pas foto resmi guru / pengawas / proktor (3x4)
  nip?: string; // Nomor Induk Pegawai resmi
}

export interface InstitutionSettings {
  school_name: string;
  school_npsn?: string; // Nomor Pokok Sekolah Nasional (NPSN)
  school_address?: string; // Alamat Lengkap Sekolah
  school_city?: string; // Kota / Kabupaten Penetapan (mis. Pasuruan)
  logo_url: string;
  academic_year: string;
  exam_event_name: string;
  admin_pin: string;
  pengawas_pin?: string;
  guru_pin?: string;
  kkm_standard: number;
  active_exam_token?: string; // 6-digit active token for exam entry, e.g. "TKA26"
  is_token_required?: boolean; // whether token is enforced for student login
  token_updated_at?: string;
  headmaster_name?: string;
  headmaster_nip?: string;
  headmaster_city_date?: string;
  signature_url?: string; // Tanda Tangan Kepala Sekolah (Data URL/Image)
  stamp_url?: string; // Stempel Resmi Sekolah (Data URL/Image)
  proctor_name?: string;
  proctor_nip?: string;
  proctor_signature_url?: string;
  supervisor_name?: string;
  supervisor_nip?: string;
  supervisor_signature_url?: string;
  custom_watermark_url?: string; // Foto Watermark Kustom (Data URL/Image)
  kop_logo_url?: string; // Logo KOP Pertama / Kiri (Kemendikbudristek / Pemda) (Data URL/Image)
  kop_secondary_logo_url?: string; // Logo KOP Kedua / Kanan (Logo Sekolah / Tut Wuri / Kustom) (Data URL/Image)
  kop_banner_url?: string; // Gambar Banner KOP Surat Sekolah Utuh untuk Dokumen Resmi Kemendikbudristek (Data URL/Image)
  kop_dinas_name?: string; // Sub-instansi / Dinas Pendidikan pada KOP Dokumen Resmi Kemendikbudristek
  proctor_broadcast_message?: string; // Pengumuman / instruksi langsung dari proktor ke layar siswa
  proctor_broadcast_timestamp?: string;
}

export interface Exam {
  id: string;
  title: string;
  subject_name: string;
  duration_minutes: number;
  is_active: boolean;
  randomize_questions: boolean;
  total_questions: number;
  kkm: number;
  target_classes?: string[]; // ['ALL'] atau ['Kelas 7', 'Kelas 8', 'Kelas 9'] atau rombel spesifik (mis. 'IX-A')
  created_at?: string;
}

export interface Question {
  id: string;
  exam_id: string;
  question_number: number;
  question_type: QuestionType;
  cognitive_level?: CognitiveLevel;
  target_classes?: string[]; // ['ALL'] atau ['Kelas 7', 'Kelas 8', 'Kelas 9'] atau rombel spesifik
  question_text: string;
  image_url?: string;
  image_position?: ImagePosition;
  image_alignment?: ImageAlignment;
  image_size?: ImageSize;
  score_weight: number;
  explanation?: string;

  // 1. PG Sederhana (1 Jawaban Benar)
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  option_e?: string;
  option_a_image?: string;
  option_b_image?: string;
  option_c_image?: string;
  option_d_image?: string;
  option_e_image?: string;
  correct_answer?: OptionKey;

  // 2. PG Kompleks (Jawaban Benar > 1)
  complex_options?: Array<{ key: string; text: string }>;
  correct_complex_answers?: string[]; // e.g. ['A', 'C']

  // 3. PG Kategori (Tabel Benar / Salah, Sesuai / Tidak Sesuai, atau Pengisian Manual)
  category_statements?: CategoryStatement[];
  category_positive_label?: string; // e.g. 'Benar' | 'Sesuai' | 'Ya' | 'Fakta' | custom text
  category_negative_label?: string; // e.g. 'Salah' | 'Tidak Sesuai' | 'Tidak' | 'Opini' | custom text

  // 4. PG Menjodohkan
  matching_premises?: MatchingPremise[];
  matching_targets?: MatchingTarget[];

  // 5. Uraian Analisis (Pemecahan Masalah)
  essay_rubric?: EssayRubric;
}

export const STANDARD_SMP_CLASS_LEVELS = ['Kelas 7', 'Kelas 8', 'Kelas 9'] as const;

export function normalizeTargetClasses(targetClasses?: string[]): string[] {
  if (!targetClasses || targetClasses.length === 0) return ['ALL'];
  const cleaned = Array.from(
    new Set(
      targetClasses
        .map((c) => (c || '').trim())
        .filter((c) => c.length > 0)
    )
  );
  if (
    cleaned.length === 0 ||
    cleaned.some((c) => {
      const upper = c.toUpperCase();
      return upper === 'ALL' || upper === 'SEMUA' || upper === 'SEMUA KELAS';
    })
  ) {
    return ['ALL'];
  }
  return cleaned;
}

export function isAllClassesTarget(targetClasses?: string[]): boolean {
  return normalizeTargetClasses(targetClasses)[0] === 'ALL';
}

export function getGradeNumberFromClassString(val: string): '7' | '8' | '9' | null {
  const clean = (val || '').trim();
  if (!clean) return null;
  if (/\bVIII\b/i.test(clean) || /^VIII[-_\s]/i.test(clean) || /\bKELAS\s*8\b/i.test(clean) || /^8[A-Z\s-]/i.test(clean) || /\b8\b/.test(clean)) {
    return '8';
  }
  if (/\bIX\b/i.test(clean) || /^IX[-_\s]/i.test(clean) || /\bKELAS\s*9\b/i.test(clean) || /^9[A-Z\s-]/i.test(clean) || /\b9\b/.test(clean)) {
    return '9';
  }
  if (/\bVII\b/i.test(clean) || /^VII[-_\s]/i.test(clean) || /\bKELAS\s*7\b/i.test(clean) || /^7[A-Z\s-]/i.test(clean) || /\b7\b/.test(clean)) {
    return '7';
  }
  return null;
}

function isGeneralGradeLevelToken(val: string): boolean {
  const lower = (val || '').trim().toLowerCase();
  return (
    lower === 'kelas 7' ||
    lower === 'kelas 8' ||
    lower === 'kelas 9' ||
    lower === 'kelas 7 (vii)' ||
    lower === 'kelas 8 (viii)' ||
    lower === 'kelas 9 (ix)' ||
    lower === '7' ||
    lower === '8' ||
    lower === '9' ||
    lower === 'vii' ||
    lower === 'viii' ||
    lower === 'ix'
  );
}

export function doesClassMatchTarget(studentClassName: string, targetClasses?: string[]): boolean {
  const normalized = normalizeTargetClasses(targetClasses);
  if (normalized[0] === 'ALL') return true;

  const studentClean = (studentClassName || '').trim().toLowerCase();
  if (!studentClean) return false;

  const studentGrade = getGradeNumberFromClassString(studentClassName);

  return normalized.some((target) => {
    const targetClean = target.trim().toLowerCase();
    if (
      studentClean === targetClean ||
      studentClean.startsWith(`${targetClean} `) ||
      studentClean.startsWith(`${targetClean}(`) ||
      targetClean.startsWith(`${studentClean} `) ||
      targetClean.startsWith(`${studentClean}(`)
    ) {
      return true;
    }

    if (isGeneralGradeLevelToken(targetClean)) {
      const targetGrade = getGradeNumberFromClassString(targetClean);
      return Boolean(targetGrade && studentGrade && targetGrade === studentGrade);
    }

    return false;
  });
}

export function formatTargetClassesLabel(targetClasses?: string[]): string {
  const normalized = normalizeTargetClasses(targetClasses);
  if (normalized[0] === 'ALL') return 'Semua Kelas';
  return normalized.join(', ');
}

export function extractAvailableClassOptions(participants: Array<{ class_name?: string }>): string[] {
  const standard: string[] = [...STANDARD_SMP_CLASS_LEVELS];
  const standardSet = new Set(standard.map((s) => s.toLowerCase()));
  const rombels = Array.from(
    new Set(
      participants
        .map((p) => (p.class_name || '').trim())
        .filter((c) => c.length > 0 && !standardSet.has(c.toLowerCase()))
    )
  ).sort((a, b) => a.localeCompare(b, 'id'));
  return [...standard, ...rombels];
}

export function parseTargetClassesInput(raw?: unknown): string[] | undefined {
  if (!raw) return undefined;
  const parts = Array.isArray(raw)
    ? raw.map((item) => String(item || '').trim())
    : String(raw)
        .split(/[,;|]+/)
        .map((s) => s.trim());

  const mapped = parts
    .filter((p) => p.length > 0)
    .map((p) => {
      const lower = p.toLowerCase();
      if (lower === 'all' || lower === 'semua' || lower === 'semua kelas') return 'ALL';
      if (lower === '7' || lower === 'vii' || lower === 'kelas 7' || lower === 'kelas vii' || lower === 'kelas 7 (vii)') {
        return 'Kelas 7';
      }
      if (lower === '8' || lower === 'viii' || lower === 'kelas 8' || lower === 'kelas viii' || lower === 'kelas 8 (viii)') {
        return 'Kelas 8';
      }
      if (lower === '9' || lower === 'ix' || lower === 'kelas 9' || lower === 'kelas ix' || lower === 'kelas 9 (ix)') {
        return 'Kelas 9';
      }
      return p;
    });

  if (mapped.length === 0) return undefined;
  return normalizeTargetClasses(mapped);
}

export function toAiGradeLevelLabel(targetClasses?: string[]): string {
  const normalized = normalizeTargetClasses(targetClasses);
  if (normalized[0] === 'ALL') return 'SMP/MTs Semua Tingkat (Kelas 7, 8, & 9 - Fase D)';
  const grades = Array.from(
    new Set(
      normalized.map((c) => {
        const g = getGradeNumberFromClassString(c);
        return g ? `Kelas ${g}` : c;
      })
    )
  );
  return `SMP/MTs ${grades.join(', ')} (Fase D)`;
}

export interface Participant {
  id: string;
  exam_number: string;
  full_name: string;
  class_name: string;
  nisn: string;
  is_active: boolean;
  status: ParticipantStatus;
  photo_url?: string; // Pasfoto Siswa (Data URL / Image)
  session_id?: string; // Sesi ujian siswa (e.g. 'sesi-1')
  session_name?: string; // Nama sesi (e.g. 'Sesi 1 (Pagi)')
}

export interface StudentAnswer {
  question_id: string;
  question_type?: QuestionType;

  // 1. PG Sederhana
  selected_option: OptionKey | null;

  // 2. PG Kompleks
  selected_complex_options?: string[];

  // 3. PG Kategori (Tabel Benar/Salah, Sesuai/Tidak Sesuai, atau Kustom)
  category_answers?: Record<string, string>;

  // 4. PG Menjodohkan
  matching_answers?: Record<string, string>;

  // 5. Uraian Analisis
  essay_answer?: string;

  is_doubtful: boolean;
  saved_at: string;
}

export interface ViolationLog {
  timestamp: string;
  reason: string;
  duration_seconds?: number;
}

export interface ExamSession {
  session_id: string;
  participant_id: string;
  exam_id: string;
  start_time: string;
  end_time: string;
  total_duration_seconds: number;
  remaining_seconds: number;
  is_completed: boolean;
  violations_count: number;
  violation_logs: ViolationLog[];
  answers: Record<string, StudentAnswer>;
  question_order: string[]; // ids
  is_offline_simulated?: boolean;
}

export interface ExamResult {
  id: string;
  exam_id: string;
  exam_title: string;
  subject_name: string;
  participant_id: string;
  participant_name: string;
  exam_number: string;
  class_name: string;
  total_correct: number;
  total_wrong: number;
  total_empty: number;
  total_questions: number;
  final_score: number;
  passing_status: 'LULUS' | 'TIDAK_LULUS';
  violations_count: number;
  completed_at: string;
  detail_answers: Record<string, any>;
  essay_responses?: Record<string, { question_text: string; student_essay: string; rubric: string }>;
  essay_ai_feedback?: Record<string, EssayAIEvaluation>;
  score_source?: 'AUTO' | 'MANUAL';
  manual_note?: string;
  manual_corrected_at?: string;
  manual_item_status?: Record<string, 'BENAR' | 'SALAH' | 'KOSONG'>;
}

export interface DatabaseBackup {
  version: string;
  app_name: string;
  exported_at: string;
  settings: InstitutionSettings;
  exams: Exam[];
  participants: Participant[];
  questions: Question[];
  results: ExamResult[];
}

export interface ItemAnalysis {
  question_id: string;
  exam_id: string;
  question_number: number;
  question_type: QuestionType;
  cognitive_level?: CognitiveLevel;
  difficulty_index: number; // 0.0 - 1.0 (P-value)
  difficulty_category: 'Sukar' | 'Sedang' | 'Mudah';
  discrimination_index: number; // -1.0 - 1.0 (D-value)
  discrimination_category: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Jelek / Revisi';
  total_answered: number;
  correct_count: number;
}

export function isQuestionAnswered(q: Question, ans?: StudentAnswer): boolean {
  if (!ans) return false;
  const type = q.question_type || 'PG_SEDERHANA';
  if (type === 'PG_SEDERHANA') {
    return !!ans.selected_option;
  }
  if (type === 'PG_KOMPLEKS') {
    return !!(ans.selected_complex_options && ans.selected_complex_options.length > 0);
  }
  if (type === 'PG_KATEGORI') {
    if (!ans.category_answers || !q.category_statements || q.category_statements.length === 0) return false;
    return q.category_statements.every((s) => !!ans.category_answers?.[s.id]);
  }
  if (type === 'PG_MENJODOHKAN') {
    if (!ans.matching_answers || !q.matching_premises || q.matching_premises.length === 0) return false;
    return q.matching_premises.every((p) => !!ans.matching_answers?.[p.id]);
  }
  if (type === 'URAIAN_ANALISIS') {
    return !!(ans.essay_answer && ans.essay_answer.trim().length > 0);
  }
  return !!ans.selected_option;
}

export function isCategoryAnswerCorrect(
  userAnswer?: string,
  correctValue?: string,
  positiveLabel?: string,
  negativeLabel?: string
): boolean {
  if (!userAnswer || !correctValue) return false;
  const user = userAnswer.trim().toUpperCase();
  const correct = correctValue.trim().toUpperCase();
  if (user === correct) return true;

  const pos = (positiveLabel || 'Benar').trim().toUpperCase();
  const neg = (negativeLabel || 'Salah').trim().toUpperCase();

  const isUserPos =
    user === pos ||
    user === 'BENAR' ||
    user === 'SESUAI' ||
    user === 'YA' ||
    user === 'FAKTA' ||
    user === 'SETUJU';
  const isCorrectPos =
    correct === pos ||
    correct === 'BENAR' ||
    correct === 'SESUAI' ||
    correct === 'YA' ||
    correct === 'FAKTA' ||
    correct === 'SETUJU';

  if (isUserPos && isCorrectPos) return true;

  const isUserNeg =
    user === neg ||
    user === 'SALAH' ||
    user === 'TIDAK SESUAI' ||
    user === 'TIDAK_SESUAI' ||
    user === 'TIDAK' ||
    user === 'OPINI' ||
    user === 'TIDAK SETUJU';
  const isCorrectNeg =
    correct === neg ||
    correct === 'SALAH' ||
    correct === 'TIDAK SESUAI' ||
    correct === 'TIDAK_SESUAI' ||
    correct === 'TIDAK' ||
    correct === 'OPINI' ||
    correct === 'TIDAK SETUJU';

  if (isUserNeg && isCorrectNeg) return true;

  return false;
}

export type FaceStatus = 'NORMAL' | 'LOOKING_AWAY' | 'NO_FACE' | 'SUSPICIOUS';

export interface StudentMonitoringFeed {
  participant_id: string;
  participant_name: string;
  participant_number: string;
  exam_id: string;
  exam_title?: string;
  camera_active: boolean;
  last_snapshot_url?: string;
  last_heartbeat: number;
  face_status: FaceStatus;
  face_status_message?: string;
  current_question: number;
  total_questions: number;
  answered_count: number;
  remaining_seconds: number;
  is_locked_cheating?: boolean;
  proctor_warning_message?: string;
  warning_timestamp?: number;
  violation_count: number;
  last_violation_reason?: string;
  fps?: number;
  latency_ms?: number;
  is_ultra_low?: boolean;
  network_quality?: 'GOOD' | 'FAIR' | 'POOR';
}

export interface MonitoringViolationLog {
  id: string;
  participant_id: string;
  participant_name: string;
  participant_number: string;
  timestamp: number;
  violation_type: 'LOOKING_AWAY' | 'NO_FACE' | 'TAB_SWITCH' | 'SUSPICIOUS';
  description: string;
  snapshot_url?: string;
}

export type SessionExecutionStatus = 'BERJALAN' | 'SIAP' | 'SELESAI';

export interface ExamScheduleSession {
  id: string;
  session_name: string; // e.g. "Sesi 1 (Pagi)", "Sesi 2 (Siang)", "Sesi 3 (Sore)"
  session_code: string; // e.g. "SESI-1", "SESI-2"
  start_time: string; // e.g. "07:30"
  end_time: string; // e.g. "09:30"
  room_name: string; // e.g. "Lab Komputer 1"
  status: SessionExecutionStatus;
  assigned_exam_ids: string[]; // Mata pelajaran yang dijadwalkan pada sesi ini
  active_subject_id?: string; // ID Mata pelajaran yang sedang diaktifkan proktor
  active_subject_name?: string; // Nama Mata pelajaran aktif (e.g. Matematika, IPA)
  session_token?: string; // Token dinamis khusus sesi (e.g. "TKA26-S1")
  max_capacity?: number;
  notes?: string;
}

export interface RoomProctor {
  id: string;
  fullName: string;
  nip: string;
  schoolOrigin?: string;
  assignedSession: number; // 1 s.d. 6
  assignedRoom: string;    // e.g. "Ruang 01 / Lab Komputer A"
  role: 'PENGAWAS_UTAMA' | 'PENGAWAS_PENDAMPING' | 'PROCTOR';
  phone?: string;
  photo_url?: string; // Pas foto resmi pengawas (3x4)
}

export interface ExamReportMetadata {
  schoolName: string;
  academicYear: string;
  examEventName: string;
  subjectName: string;
  examDate: string;
  locationCity: string;
  chiefProctorName: string;
  chiefProctorNip: string;
  notes?: string;
}


