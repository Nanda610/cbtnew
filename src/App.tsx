/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  InstitutionSettings,
  Exam,
  Participant,
  Question,
  ExamResult,
  ExamSession,
  UserAccountRole,
  UserAccount,
  doesClassMatchTarget,
  isAllClassesTarget,
} from '@/src/types/cbt.ts';
import {
  getInstitutionSettings,
  getExams,
  getParticipants,
  getQuestions,
  getExamResults,
  getActiveSession,
  saveActiveSession,
  initOnlineRealtimeSync,
  hydratePermanentQuestionBank,
  purgeLegacyLocalDataOnce,
  rotateExamTokenIfExpired,
} from '@/src/lib/storage.ts';
import { StudentLogin } from '@/src/components/cbt/StudentLogin.tsx';
import { ExamWorkspace } from '@/src/components/cbt/ExamWorkspace.tsx';
import { ExamResultCard } from '@/src/components/cbt/ExamResultCard.tsx';
import { AdminLogin } from '@/src/components/admin/AdminLogin.tsx';
import { AdminDashboard } from '@/src/components/admin/AdminDashboard.tsx';

type AppView = 'STUDENT_LOGIN' | 'STUDENT_EXAM' | 'STUDENT_RESULT' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD';

export default function App() {
  const [view, setView] = useState<AppView>('STUDENT_LOGIN');
  const [settings, setSettings] = useState<InstitutionSettings>(getInstitutionSettings);
  const [exams, setExams] = useState<Exam[]>(getExams);
  const [participants, setParticipants] = useState<Participant[]>(getParticipants);
  const [questions, setQuestions] = useState<Question[]>(getQuestions);
  const [results, setResults] = useState<ExamResult[]>(getExamResults);
  const [adminRole, setAdminRole] = useState<UserAccountRole>('ADMIN');
  const [loggedInUserAccount, setLoggedInUserAccount] = useState<UserAccount | null>(null);

  // Active student examination session
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null);
  const [currentExam, setCurrentExam] = useState<Exam | null>(null);
  const [currentSession, setCurrentSession] = useState<ExamSession | null>(null);
  const [currentResult, setCurrentResult] = useState<ExamResult | null>(null);

  // Sync state from storage on mount and real-time event listener
  useEffect(() => {
    // Automatic Published Standalone Guard: sever any opener/telemetry links when published
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname.toLowerCase();
      const isPublishedStandalone =
        import.meta.env.PROD ||
        hostname.startsWith('ais-pre-') ||
        (!hostname.startsWith('ais-dev-') && !hostname.includes('localhost') && !hostname.includes('127.0.0.1'));

      if (isPublishedStandalone) {
        try {
          if (window.opener) {
            window.opener = null;
          }
        } catch {}
      }
    }

    // Clear legacy local data once, then load everything from the shared server
    const purged = purgeLegacyLocalDataOnce();
    if (purged) {
      setSettings(getInstitutionSettings());
      setExams(getExams());
      setParticipants(getParticipants());
      setQuestions(getQuestions());
      setResults(getExamResults());
    }

    // Initialize Cloud Firestore real-time listeners and multi-client sync
    initOnlineRealtimeSync();
    const host = window.location.hostname.toLowerCase();
    if (!host.endsWith('.vercel.app') && !host.endsWith('.vercel.dev')) {
      void hydratePermanentQuestionBank();
    }
    const handleSync = (e?: Event) => {
      // Ignore high-frequency monitoring feed/camera frame broadcasts to prevent full app re-renders
      if (e && 'detail' in e) {
        const detail = (e as CustomEvent).detail;
        const source = String(detail?.source || detail?.type || '');
        if (
          source === 'monitoring_feed' ||
          source === 'monitoring_logs' ||
          source === 'firestore_feeds' ||
          source === 'firestore_sessions' ||
          source === 'firestore_violations'
        ) {
          return;
        }
      }
      if (e && e.type === 'storage') {
        const storageEvent = e as StorageEvent;
        if (storageEvent.key?.startsWith('cbt_smp_tka_monitoring')) {
          return;
        }
      }
      const nextSettings = getInstitutionSettings();
      const nextExams = getExams();
      const nextParticipants = getParticipants();
      const nextQuestions = getQuestions();
      const nextResults = getExamResults();
      setSettings((prev) => (JSON.stringify(prev) === JSON.stringify(nextSettings) ? prev : nextSettings));
      setExams((prev) => (JSON.stringify(prev) === JSON.stringify(nextExams) ? prev : nextExams));
      setParticipants((prev) => (JSON.stringify(prev) === JSON.stringify(nextParticipants) ? prev : nextParticipants));
      setQuestions((prev) => (JSON.stringify(prev) === JSON.stringify(nextQuestions) ? prev : nextQuestions));
      setResults((prev) => (JSON.stringify(prev) === JSON.stringify(nextResults) ? prev : nextResults));
    };

    handleSync();

    // Check and auto-rotate login token every 5 minutes (300 seconds)
    rotateExamTokenIfExpired();
    const tokenRotationTimer = setInterval(() => {
      const rotated = rotateExamTokenIfExpired();
      if (rotated) {
        setSettings(rotated);
      }
    }, 1000);

    window.addEventListener('storage', handleSync);
    window.addEventListener('cbt:datachanged', handleSync);

    return () => {
      clearInterval(tokenRotationTimer);
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('cbt:datachanged', handleSync);
    };
  }, []);

  // Start student exam
  const handleStartExam = (participant: Participant, exam: Exam) => {
    // Check if session exists or create a fresh one
    let session = getActiveSession(participant.id, exam.id);

    // Enforce strict grade-level separation: when questions in this exam target specific classes,
    // never leak questions from other grades (e.g. Kelas 8/9) into a Kelas 7 student's exam.
    const allForExam = questions.filter((q) => q.exam_id === exam.id);
    const hasClassSeparatedQuestions = allForExam.some((q) => !isAllClassesTarget(q.target_classes));
    const classMatchedQuestions = allForExam.filter((q) =>
      doesClassMatchTarget(participant.class_name, q.target_classes)
    );
    const examQuestions = hasClassSeparatedQuestions ? classMatchedQuestions : allForExam;
    let questionOrder = examQuestions.map((q) => q.id);

    if (exam.randomize_questions) {
      questionOrder = [...questionOrder].sort(() => Math.random() - 0.5);
    }

    if (
      session &&
      !session.is_completed &&
      hasClassSeparatedQuestions &&
      Object.keys(session.answers || {}).length === 0
    ) {
      const allowedIds = new Set(examQuestions.map((q) => q.id));
      const existingOrder = session.question_order || [];
      const hasMismatch =
        existingOrder.some((id) => !allowedIds.has(id)) ||
        existingOrder.length !== examQuestions.length;
      if (hasMismatch) {
        session = {
          ...session,
          question_order: questionOrder,
        };
        saveActiveSession(session);
      }
    }

    if (!session) {
      const durationSecs = exam.duration_minutes * 60;
      session = {
        session_id: `ses-${participant.id}-${exam.id}-${Date.now()}`,
        participant_id: participant.id,
        exam_id: exam.id,
        start_time: new Date().toISOString(),
        end_time: new Date(Date.now() + durationSecs * 1000).toISOString(),
        total_duration_seconds: durationSecs,
        remaining_seconds: durationSecs,
        is_completed: false,
        violations_count: 0,
        violation_logs: [],
        answers: {},
        question_order: questionOrder,
      };
      saveActiveSession(session);
    }

    setCurrentParticipant(participant);
    setCurrentExam(exam);
    setCurrentSession(session);
    setView('STUDENT_EXAM');
  };

  // Exam finished handler
  const handleFinishExam = (result: ExamResult) => {
    setCurrentResult(result);
    setResults(getExamResults());
    setParticipants(getParticipants());
    setView('STUDENT_RESULT');
  };

  // View existing result from login
  const handleViewExistingResult = (result: ExamResult) => {
    setCurrentResult(result);
    setView('STUDENT_RESULT');
  };

  // Logout student back to login
  const handleStudentLogout = () => {
    setCurrentParticipant(null);
    setCurrentExam(null);
    setCurrentSession(null);
    setCurrentResult(null);
    setView('STUDENT_LOGIN');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-600 selection:text-white">
      {/* 1. STUDENT LOGIN */}
      {view === 'STUDENT_LOGIN' && (
        <StudentLogin
          settings={settings}
          exams={exams}
          participants={participants}
          questions={questions}
          onStartExam={handleStartExam}
          onGoToAdmin={() => setView('ADMIN_LOGIN')}
          onViewResult={handleViewExistingResult}
          onUpdateSettings={(newSettings) => setSettings(newSettings)}
        />
      )}

      {/* 2. CBT EXAM WORKSPACE */}
      {view === 'STUDENT_EXAM' && currentParticipant && currentExam && currentSession && (
        <ExamWorkspace
          exam={currentExam}
          participant={currentParticipant}
          questions={
            // Maintain randomized question order if specified in session
            currentSession.question_order && currentSession.question_order.length > 0
              ? currentSession.question_order
                  .map((id) => questions.find((q) => q.id === id))
                  .filter((q): q is Question => !!q)
              : questions.filter((q) => q.exam_id === currentExam.id)
          }
          initialSession={currentSession}
          onFinishExam={handleFinishExam}
        />
      )}

      {/* 3. STUDENT EXAM RESULT SLIP */}
      {view === 'STUDENT_RESULT' && currentResult && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <ExamResultCard
            result={currentResult}
            settings={settings}
            questions={questions}
            onLogout={handleStudentLogout}
          />
        </div>
      )}

      {/* 4. ADMIN PROCTOR PIN AUTH */}
      {(view === 'ADMIN_LOGIN' ||
        (view === 'ADMIN_DASHBOARD' &&
          (!loggedInUserAccount ||
            !loggedInUserAccount.username?.trim() ||
            !loggedInUserAccount.pin_code?.trim() ||
            !loggedInUserAccount.is_active))) && (
        <AdminLogin
          settings={settings}
          onSuccess={(role = 'ADMIN', account) => {
            if (!account || !account.username?.trim() || !account.pin_code?.trim() || !account.is_active) {
              return;
            }
            setAdminRole(role);
            setLoggedInUserAccount(account);
            setView('ADMIN_DASHBOARD');
          }}
          onBackToStudent={() => setView('STUDENT_LOGIN')}
        />
      )}

      {/* 5. ADMIN PROCTOR FULL DASHBOARD */}
      {view === 'ADMIN_DASHBOARD' &&
        loggedInUserAccount &&
        loggedInUserAccount.username?.trim() &&
        loggedInUserAccount.pin_code?.trim() &&
        loggedInUserAccount.is_active && (
          <AdminDashboard
            settings={settings}
            exams={exams}
            participants={participants}
            questions={questions}
            results={results}
            userRole={adminRole}
            loggedInUserAccount={loggedInUserAccount}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            onUpdateExams={(newExams) => setExams(newExams)}
            onUpdateParticipants={(newParts) => setParticipants(newParts)}
            onUpdateQuestions={(newQuestions) => setQuestions(newQuestions)}
            onUpdateResults={(newResults) => setResults(newResults)}
            onLogoutAdmin={() => {
              setLoggedInUserAccount(null);
              setView('STUDENT_LOGIN');
            }}
          />
        )}
    </div>
  );
}
