import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  HelpCircle,
  Eye,
  ArrowRight,
  Layers,
  Image as ImageIcon,
  CheckSquare,
  ArrowRightLeft,
  FileText,
} from 'lucide-react';
import {
  Exam,
  Question,
  QuestionType,
  STANDARD_SMP_CLASS_LEVELS,
  normalizeTargetClasses,
  formatTargetClassesLabel,
  getGradeNumberFromClassString,
} from '@/src/types/cbt.ts';
import {
  downloadQuestionTemplateExcel,
  downloadQuestionTemplateJSON,
  parseUploadedQuestionFile,
  exportExamQuestionsToExcel,
  exportExamQuestionsToJSON,
  ParseResult,
} from '@/src/lib/questionTemplate.ts';
import { ClassTargetSelector } from './ClassTargetSelector.tsx';

interface QuestionImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  exams: Exam[];
  selectedExamId: string;
  preferredClasses?: string[];
  availableClasses?: string[];
  onQuestionsImported: (newQuestions: Question[], targetExamId: string, mode: 'append' | 'replace') => void;
  allQuestions: Question[];
}

export const QuestionImportExportModal: React.FC<QuestionImportExportModalProps> = ({
  isOpen,
  onClose,
  exams,
  selectedExamId,
  preferredClasses,
  availableClasses = [...STANDARD_SMP_CLASS_LEVELS],
  onQuestionsImported,
  allQuestions,
}) => {
  const [activeTab, setActiveTab] = useState<'IMPORT' | 'TEMPLATE' | 'EXPORT'>('IMPORT');
  const [targetExam, setTargetExam] = useState<string>(selectedExamId || exams[0]?.id || '');
  const [lockedClass, setLockedClass] = useState<'7' | '8' | '9'>('7');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');

  // File upload & parsing state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [parseError, setParseError] = useState<string>('');
  const [successToast, setSuccessToast] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (selectedExamId) {
      setTargetExam(selectedExamId);
      const ex = exams.find((e) => e.id === selectedExamId);
      const preferred = (preferredClasses || []).map((item) => getGradeNumberFromClassString(item)).find(Boolean);
      if (preferred) setLockedClass(preferred);
    }
  }, [selectedExamId, exams, isOpen, preferredClasses]);

  if (!isOpen) return null;

  const activeExamObj = exams.find((e) => e.id === targetExam) || exams[0];
  const examQuestionsCount = allQuestions.filter((q) => q.exam_id === targetExam).length;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const processFile = async (file: File) => {
    setSelectedFile(file);
    setParseError('');
    setParseResult(null);
    setIsParsing(true);

    try {
      const startNum = importMode === 'append' ? examQuestionsCount + 1 : 1;
      const result = await parseUploadedQuestionFile(file, targetExam, startNum, [lockedClass]);
      if (result.validQuestions.length === 0) {
        setParseError('Tidak ada soal valid yang berhasil diekstrak dari file ini. Periksa kembali struktur file.');
      } else {
        setParseResult(result);
      }
    } catch (err: any) {
      setParseError(err.message || 'Gagal memproses file. Pastikan format file sesuai template.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirmImport = () => {
    if (!parseResult || parseResult.validQuestions.length === 0) return;

    // Attach targetExam & target_classes correctly to all questions
    const finalQuestions = parseResult.validQuestions.map((q, idx) => ({
      ...q,
      id: q.id || `import_${targetExam}_${lockedClass}_${Date.now()}_${idx}`,
      exam_id: targetExam,
      target_classes: [lockedClass],
      question_number: importMode === 'append' ? examQuestionsCount + idx + 1 : idx + 1,
    }));

    onQuestionsImported(finalQuestions, targetExam, importMode);
    setSuccessToast(`Berhasil mengimpor ${finalQuestions.length} soal ke mata pelajaran ${activeExamObj?.subject_name}!`);
    setTimeout(() => {
      setSuccessToast('');
      onClose();
    }, 1500);
  };

  const handleExportExcel = () => {
    const questionsToExport = allQuestions.filter((q) => q.exam_id === targetExam);
    if (!activeExamObj) return;
    exportExamQuestionsToExcel(questionsToExport, activeExamObj);
  };

  const handleExportJSON = () => {
    const questionsToExport = allQuestions.filter((q) => q.exam_id === targetExam);
    if (!activeExamObj) return;
    exportExamQuestionsToJSON(questionsToExport, activeExamObj);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[calc(100vh-2rem)] md:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* HEADER */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Manajemen Template &amp; Import Soal CBT
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  TKA 2026 Ready
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Rancang dan unggah soal ujian dengan cepat menggunakan template Excel (.xlsx) atau JSON.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-5 sm:px-6 pt-2 shrink-0">
          <button
            onClick={() => setActiveTab('IMPORT')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'IMPORT'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Import Soal (Unggah &amp; Validasi)
          </button>
          <button
            onClick={() => setActiveTab('TEMPLATE')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'TEMPLATE'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Unduh Template &amp; Panduan
          </button>
          <button
            onClick={() => setActiveTab('EXPORT')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'EXPORT'
                ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            Ekspor Soal Ujian Saat Ini
          </button>
        </div>

        {/* CONTENT BODY */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          {successToast && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 flex items-center gap-2 font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successToast}</span>
            </div>
          )}

          {/* TAB 1: IMPORT SOAL */}
          {activeTab === 'IMPORT' && (
            <div className="space-y-4">
              {/* Target Exam & Mode Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Pilih Mata Pelajaran / Ujian Tujuan:
                  </label>
                  <select
                    value={targetExam}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setTargetExam(nextId);
                      const found = exams.find((ex) => ex.id === nextId);
                      setTargetClasses(normalizeTargetClasses(found?.target_classes));
                    }}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-bold outline-none cursor-pointer"
                  >
                    {exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.subject_name} — {ex.title}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Jumlah soal saat ini di ujian ini:{' '}
                    <strong className="text-indigo-400">{examQuestionsCount} soal</strong>
                  </span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Metode Import Soal:
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setImportMode('append')}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                        importMode === 'append'
                          ? 'bg-indigo-600/20 border-indigo-500 text-white font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs">
                        <Layers className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Tambahkan</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5 font-normal">
                        Gabung ke soal lama
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode('replace')}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                        importMode === 'replace'
                          ? 'bg-rose-600/20 border-rose-500 text-white font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                        <span>Gantikan</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5 font-normal">
                        Hapus &amp; timpa soal lama
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Target Class Selection for Imported Questions */}
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-xs font-bold text-amber-100">Kelas terkunci untuk seluruh soal dalam file</p>
                <div className="mt-2 flex gap-2">
                  {(['7', '8', '9'] as const).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setLockedClass(grade)}
                      className={`rounded-lg px-4 py-2 text-sm font-black ${lockedClass === grade ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-200'}`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-amber-200/80">Kelas di dalam file diabaikan. Semua soal yang diimpor dikunci ke kelas {lockedClass} dan tidak berubah sendiri.</p>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-slate-950/40 hover:bg-slate-950/80 rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-600/10 group-hover:bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 transition">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  Tarik &amp; Lepaskan File Soal di Sini atau Klik untuk Memilih
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Mendukung format file <strong>Excel (.xlsx, .xls)</strong>, <strong>CSV (.csv)</strong>, dan <strong>JSON (.json)</strong>.
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] text-slate-300 font-mono">
                    .xlsx
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] text-slate-300 font-mono">
                    .csv
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] text-slate-300 font-mono">
                    .json
                  </span>
                </div>
              </div>

              {/* Parse Error Display */}
              {parseError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-rose-300">Gagal Memvalidasi Soal</h5>
                    <p className="text-rose-200 mt-0.5">{parseError}</p>
                  </div>
                </div>
              )}

              {/* Parsing Loading */}
              {isParsing && (
                <div className="p-6 text-center text-slate-400 space-y-2">
                  <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="font-semibold text-slate-300">Memeriksa struktur dan memvalidasi soal...</p>
                </div>
              )}

              {/* Preview & Validation Summary */}
              {parseResult && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px] font-semibold">TOTAL SOAL TERDETEKSI</span>
                      <span className="text-lg font-bold text-white font-mono">{parseResult.stats.total}</span>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-emerald-900/40">
                      <span className="text-emerald-400 block text-[10px] font-semibold">SOAL VALID</span>
                      <span className="text-lg font-bold text-emerald-400 font-mono">{parseResult.stats.valid}</span>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-amber-900/40">
                      <span className="text-amber-400 block text-[10px] font-semibold">SOAL DENGAN GAMBAR</span>
                      <span className="text-lg font-bold text-amber-400 font-mono">{parseResult.stats.withImages}</span>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-purple-900/40">
                      <span className="text-purple-400 block text-[10px] font-semibold">FORMAT TKA</span>
                      <span className="text-xs font-semibold text-purple-300 mt-1 block">
                        5 Ragam Terdeteksi
                      </span>
                    </div>
                  </div>

                  {/* Question Types Distribution */}
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {Object.entries(parseResult.stats.byType).map(([typeKey, count]) => {
                      if (count === 0) return null;
                      return (
                        <span
                          key={typeKey}
                          className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center gap-1.5"
                        >
                          <span className="font-bold text-indigo-400">{count}x</span>
                          <span>
                            {typeKey === 'PG_SEDERHANA'
                              ? 'PG Sederhana'
                              : typeKey === 'PG_KOMPLEKS'
                              ? 'PG Kompleks'
                              : typeKey === 'PG_KATEGORI'
                              ? 'PG Kategori B/S'
                              : typeKey === 'PG_MENJODOHKAN'
                              ? 'Menjodohkan'
                              : 'Uraian Analisis'}
                          </span>
                        </span>
                      );
                    })}
                  </div>

                  {/* Errors if any */}
                  {parseResult.errors.length > 0 && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1">
                      <h5 className="font-bold text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Peringatan Validasi ({parseResult.errors.length} baris dilewati):
                      </h5>
                      <ul className="list-disc list-inside text-amber-200/90 text-[11px] max-h-24 overflow-y-auto space-y-0.5">
                        {parseResult.errors.map((err, i) => (
                          <li key={i}>
                            Baris #{err.row}: {err.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Preview Table */}
                  <div className="border border-slate-800 rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">No</th>
                          <th className="py-2.5 px-3">Tipe Soal</th>
                          <th className="py-2.5 px-3">Kelas Target</th>
                          <th className="py-2.5 px-3">Cuplikan Teks Soal</th>
                          <th className="py-2.5 px-3">Kunci / Stimulus</th>
                          <th className="py-2.5 px-3">Bobot</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-300">
                        {parseResult.validQuestions.map((q, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/30">
                            <td className="py-2 px-3 font-mono font-bold text-white">{idx + 1}</td>
                            <td className="py-2 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
                                {q.question_type}
                              </span>
                            </td>
                            <td className="py-2 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                                {formatTargetClassesLabel(q.target_classes || targetClasses)}
                              </span>
                            </td>
                            <td className="py-2 px-3 max-w-xs truncate" title={q.question_text}>
                              {q.question_text}
                            </td>
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-1.5">
                                {q.image_url && (
                                  <span className="p-1 rounded bg-amber-500/20 text-amber-300" title="Memiliki Gambar">
                                    <ImageIcon className="w-3 h-3" />
                                  </span>
                                )}
                                <span className="font-mono font-bold text-emerald-400">
                                  {q.correct_answer || (q.correct_complex_answers?.join(',')) || 'Tercatat'}
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-3 font-mono">{q.score_weight}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Action Confirmation Button */}
                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setParseResult(null)}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Konfirmasi &amp; Simpan ke Bank Soal ({parseResult.validQuestions.length} Soal)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: UNDUH TEMPLATE & PANDUAN */}
          {activeTab === 'TEMPLATE' && (
            <div className="space-y-6">
              {/* Download Buttons Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-900/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-emerald-400">
                    <FileSpreadsheet className="w-5 h-5" />
                    <h4 className="font-bold text-white text-sm">Template Microsoft Excel (.xlsx)</h4>
                  </div>
                  <p className="text-slate-400 text-xs">
                    Format tabel standar sekolah dengan lembar isian soal dan panduan kolom. Sangat mudah diedit menggunakan Microsoft Excel atau Google Sheets.
                  </p>
                  <button
                    onClick={downloadQuestionTemplateExcel}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer transition"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Template Excel (.xlsx)
                  </button>
                </div>

                <div className="bg-slate-950 p-5 rounded-2xl border border-indigo-900/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-indigo-400">
                    <FileCode2 className="w-5 h-5" />
                    <h4 className="font-bold text-white text-sm">Template Standar JSON (.json)</h4>
                  </div>
                  <p className="text-slate-400 text-xs">
                    Format objek terstruktur lengkap dengan seluruh properti TKA (premis menjodohkan, tabel kategori, rubrik analisis, dan posisi gambar stimulus).
                  </p>
                  <button
                    onClick={downloadQuestionTemplateJSON}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer transition"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Template JSON (.json)
                  </button>
                </div>
              </div>

              {/* Format Specifications Guide */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Panduan Format 5 Bentuk Soal Standar TKA 2026 Dikdasmen
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
                  <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">1</span>
                      PG Sederhana (1 Jawaban Benar)
                    </span>
                    <p className="text-slate-400">
                      Isi kolom <code>Pilihan A</code> s.d. <code>Pilihan E</code>. Isi <code>Kunci Jawaban</code> dengan 1 huruf kapital (misal: <code>A</code>).
                    </p>
                  </div>

                  <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">2</span>
                      PG Kompleks (Jawaban Benar &gt; 1)
                    </span>
                    <p className="text-slate-400">
                      Opsi pilihan jamak. Isi <code>Kunci Jawaban</code> dipisahkan tanda koma (misal: <code>A,C</code>).
                    </p>
                  </div>

                  <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">3</span>
                      PG Kategori (Tabel Benar / Salah)
                    </span>
                    <p className="text-slate-400">
                      Siswa menilai setiap baris pernyataan apakah <code>BENAR</code> atau <code>SALAH</code>.
                    </p>
                  </div>

                  <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">4</span>
                      PG Menjodohkan (Model Menarik Garis)
                    </span>
                    <p className="text-slate-400">
                      Menghubungkan premis sebelah kiri dengan target pilihan di sebelah kanan secara interaktif.
                    </p>
                  </div>

                  <div className="md:col-span-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">5</span>
                      Uraian Analisis (HOTS Pemecahan Masalah)
                    </span>
                    <p className="text-slate-400">
                      Menuntut kemampuan bernalar kritis, menjelaskan argumen, dan memaparkan langkah penyelesaian secara logis.
                    </p>
                  </div>
                </div>

                {/* Stimulus Image Placement Guide */}
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1">
                  <h5 className="font-bold text-amber-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Panduan Fleksibilitas Gambar Stimulus:
                  </h5>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    Kolom <code>Posisi Gambar</code> dapat diisi: <code>TOP</code> (gambar di atas teks soal), <code>BOTTOM</code> (di bawah teks soal), <code>LEFT</code> (gambar di sebelah kiri teks), atau <code>RIGHT</code> (gambar di sebelah kanan teks).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EKSPOR SOAL */}
          {activeTab === 'EXPORT' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <label className="block text-slate-300 font-semibold mb-1">
                  Pilih Ujian yang Ingin Diekspor:
                </label>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-bold outline-none cursor-pointer"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.subject_name} — {ex.title}
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl text-slate-300 text-xs">
                  <span>Jumlah Soal Tersimpan:</span>
                  <span className="font-bold font-mono text-indigo-400 text-sm">
                    {examQuestionsCount} Soal
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={handleExportExcel}
                  disabled={examQuestionsCount === 0}
                  className="p-4 rounded-2xl border border-emerald-900/60 bg-emerald-950/20 hover:bg-emerald-900/40 text-emerald-300 font-bold flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  <span>Ekspor ke Microsoft Excel (.xlsx)</span>
                </button>

                <button
                  onClick={handleExportJSON}
                  disabled={examQuestionsCount === 0}
                  className="p-4 rounded-2xl border border-indigo-900/60 bg-indigo-950/20 hover:bg-indigo-900/40 text-indigo-300 font-bold flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileCode2 className="w-5 h-5 text-indigo-400" />
                  <span>Ekspor ke JSON (.json)</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95">
          <span className="text-[11px] text-slate-400">
            SMP Standar TKA 2026 Dikdasmen Kemendikbudristek
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
