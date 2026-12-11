import React, { useState } from 'react';
import {
  FileText,
  Copy,
  Check,
  ShieldAlert,
  Database,
  Cpu,
  Layers,
} from 'lucide-react';

export const PRDArchitectureViewer: React.FC = () => {
  const [copiedSQL, setCopiedSQL] = useState(false);

  const ddlSqlContent = `-- ============================================================================
-- SKEMA BASIS DATA RELASIONAL SISTEM CBT SEKOLAH / MADRASAH (POSTGRESQL 16 / SUPABASE)
-- DENGAN ROW LEVEL SECURITY (RLS) & INDEXING PERFORMA TINGGI (100+ KONKURENSI)
-- ============================================================================

-- 1. Pengaturan Institusi / Sekolah
CREATE TABLE IF NOT EXISTS institution_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_name VARCHAR(255) NOT NULL,
    logo_url TEXT,
    academic_year VARCHAR(20) NOT NULL DEFAULT '2025/2026',
    exam_event_name VARCHAR(255) NOT NULL,
    admin_pin VARCHAR(20) NOT NULL DEFAULT '123456',
    kkm_standard NUMERIC(5, 2) NOT NULL DEFAULT 75.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Daftar Ujian / Mata Pelajaran
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    randomize_questions BOOLEAN NOT NULL DEFAULT TRUE,
    kkm NUMERIC(5, 2) NOT NULL DEFAULT 75.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Peserta Ujian / Siswa
CREATE TABLE IF NOT EXISTS participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_number VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    nisn VARCHAR(30),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(30) NOT NULL DEFAULT 'BELUM_UJIAN' 
        CHECK (status IN ('BELUM_UJIAN', 'SEDANG_UJIAN', 'SELESAI', 'TERKUNCI_CURANG')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_participants_number ON participants(exam_number);
CREATE INDEX IF NOT EXISTS idx_participants_status ON participants(status);

-- 4. Bank Soal & Formula Sains
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    image_url TEXT,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    option_e TEXT NOT NULL,
    option_a_image TEXT,
    option_b_image TEXT,
    option_c_image TEXT,
    option_d_image TEXT,
    option_e_image TEXT,
    correct_answer VARCHAR(2) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E')),
    score_weight NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
    explanation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id);

-- 5. Sesi Ujian Siswa (Session Tracker & Anti-Cheat Violations)
CREATE TABLE IF NOT EXISTS exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    remaining_seconds INTEGER NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    violations_count INTEGER NOT NULL DEFAULT 0,
    ip_address VARCHAR(45),
    user_agent TEXT,
    CONSTRAINT unique_participant_exam UNIQUE (participant_id, exam_id)
);

CREATE INDEX IF NOT EXISTS idx_sessions_participant ON exam_sessions(participant_id);

-- 6. Log Pelanggaran Integritas (Anti-Cheat Audit Trail)
CREATE TABLE IF NOT EXISTS violation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES exam_sessions(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    duration_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Detail Lembar Jawaban Siswa (Per-Item Answer)
CREATE TABLE IF NOT EXISTS student_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES exam_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_option VARCHAR(2) CHECK (selected_option IN ('A', 'B', 'C', 'D', 'E')),
    is_doubtful BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_session_question UNIQUE (session_id, question_id)
);

-- 8. Rekapitulasi Nilai Akhir
CREATE TABLE IF NOT EXISTS exam_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    total_correct INTEGER NOT NULL DEFAULT 0,
    total_wrong INTEGER NOT NULL DEFAULT 0,
    total_empty INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    final_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    passing_status VARCHAR(20) NOT NULL CHECK (passing_status IN ('LULUS', 'TIDAK_LULUS')),
    violations_count INTEGER NOT NULL DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_results_exam ON exam_results(exam_id);
CREATE INDEX IF NOT EXISTS idx_results_participant ON exam_results(participant_id);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE institution_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Active Exams" ON exams FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Questions" ON questions FOR SELECT USING (true);
CREATE POLICY "Participant Access Answers" ON student_answers FOR ALL USING (true);
`;

  const handleCopySQL = () => {
    navigator.clipboard.writeText(ddlSqlContent);
    setCopiedSQL(true);
    setTimeout(() => setCopiedSQL(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-2">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="flex items-center gap-2.5 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
          <Layers className="w-4 h-4" /> Cetak Biru Arsitektur & Dokumen PRD
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
          Sistem CBT Penilaian Asesmen SMP/MTs
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
          Dokumen spesifikasi arsitektur teknis lengkap untuk penyelenggaraan Penilaian Asesmen
          jenjang SMP/MTs (Penalaran Numerasi, Literasi Sains IPA Terpadu) dengan audio pembaca soal disabilitas,
          perlindungan anti-curang bertingkat, dan rendering KaTeX instan.
        </p>
      </div>

      {/* Grid of Key Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-3">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-base mb-1">Anti-Cheating Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Fullscreen API enforcement, deteksi blur/visibility tab $\ge 5$ detik, batas toleransi 2
            kali peringatan, blokir klik kanan dan keyboard shortcuts (F12, DevTools, Ctrl+C/V).
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-base mb-1">High Concurrency & Offline Safe</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Mekanisme auto-save per item ke storage lokal instan (IndexedDB/localStorage) dengan
            sinkronisasi background ke server database secara debounced (100+ peserta simultan).
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-base mb-1">KaTeX Formula & Stimulus</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Rendering rumus matematika, kalkulus, matriks, serta persamaan reaksi kimia berbasis LaTeX
            KaTeX tanpa ketergantungan CDN eksternal lambat.
          </p>
        </div>
      </div>

      {/* PRD Details */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          Product Requirements Document (PRD) Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">Modul</th>
                <th className="py-2.5 px-3">Fitur Spesifik</th>
                <th className="py-2.5 px-3">Aturan Bisnis & Validasi</th>
                <th className="py-2.5 px-3">Penanganan Kegagalan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Login Peserta</td>
                <td className="py-3 px-3">Autentikasi No. Peserta & Nama</td>
                <td className="py-3 px-3">Validasi kecocokan DB, blokir peserta yang telah berstatus SELESAI.</td>
                <td className="py-3 px-3 text-amber-300">Tampilkan modal pop-up 'Data Tidak Ditemukan' / 'Sudah Ujian'.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Anti-Kecurangan</td>
                <td className="py-3 px-3">Fullscreen & Tab Switch Guard</td>
                <td className="py-3 px-3">Maksimal 2 kali toleransi meninggalkan tab atau keluar fullscreen.</td>
                <td className="py-3 px-3 text-rose-300">Pelanggaran ke-3 memicu Force Submit otomatis 'Dicurigai Curang'.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Workspace Ujian</td>
                <td className="py-3 px-3">Navigasi Soal, KaTeX & Audio TTS</td>
                <td className="py-3 px-3">Grid nomor interaktif (Hijau/Biru/Kuning/Abu), filter, audio pembaca soal disabilitas (0ms delay).</td>
                <td className="py-3 px-3 text-emerald-300">Jawaban tersimpan di memori lokal saat koneksi terputus.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Format Soal TKA</td>
                <td className="py-3 px-3">5 Format Resmi & Menjodohkan Tarik Garis</td>
                <td className="py-3 px-3">1) PG Sederhana, 2) PG Kompleks, 3) Kategori Benar/Salah, 4) Menjodohkan dengan model interaktif menarik garis (SVG bezier curves & snap), 5) Uraian Analisis pemecahan masalah.</td>
                <td className="py-3 px-3 text-amber-300">Dukungan sentuhan layar (touch drag), klik-ke-sambung, dan tombol putuskan/reset garis.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Bank Soal & Import</td>
                <td className="py-3 px-3">10 Mapel SMP & Template Excel/JSON</td>
                <td className="py-3 px-3">10 Mata Pelajaran Umum SMP (B. Indonesia, Mat, IPA, IPS, B. Inggris, PPKn, Informatika, PABP, PJOK, Seni Budaya). Dilengkapi unduh template Excel/JSON & parser import soal tervalidasi.</td>
                <td className="py-3 px-3 text-emerald-300">Pemeriksaan error per baris, pratinjau soal sebelum import, mode append / replace.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Panel Proktor &amp; Reset</td>
                <td className="py-3 px-3">Buka Kunci, Reset Sesi &amp; Pemulihan</td>
                <td className="py-3 px-3">1-klik buka kunci semua siswa terkunci curang, pembersihan riwayat nilai agar siswa dapat mengulang ujian, pencarian &amp; filter status, pencadangan/pemulihan database penuh (.json), serta reset pabrik.</td>
                <td className="py-3 px-3 text-emerald-300">Sesi macet dan riwayat terhapus sinkron di memori browser dan server.</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold text-white">Token &amp; Evaluasi Otomatis</td>
                <td className="py-3 px-3">Token Dinamis &amp; Koreksi Otomatis Esai</td>
                <td className="py-3 px-3">Manajemen token ujian 6 karakter acak dengan opsi wajib masuk, evaluasi otomatis Uraian Analisis (3 kriteria rubrik Dikdasmen), serta psikometri Analisis Butir Soal (P-value &amp; D-index) dan profil level kognitif HOTS (L1/L2/L3).</td>
                <td className="py-3 px-3 text-purple-300">Memberikan rekomendasi butir soal valid dan umpan balik logis instan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* SQL DDL Schema */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Skema Database PostgreSQL 16 (Supabase DDL)</h3>
          </div>
          <button
            onClick={handleCopySQL}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition cursor-pointer"
          >
            {copiedSQL ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Tersalin!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Salin DDL SQL
              </>
            )}
          </button>
        </div>

        <pre className="p-4 bg-slate-950 rounded-xl text-slate-300 font-mono text-xs overflow-x-auto max-h-96 border border-slate-800 leading-relaxed">
          {ddlSqlContent}
        </pre>
      </div>
    </div>
  );
};
