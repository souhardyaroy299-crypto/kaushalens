import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { AppShell } from './components/AppShell';
import { AuthGateModal } from './components/AuthGateModal';
import { LearnerDashboard } from './components/LearnerDashboard';
import { AITeacherView } from './components/AITeacherView';
import { SkillLibraryView } from './components/SkillLibraryView';
import { PracticeLab } from './components/PracticeLab';
import { ResultsAndHistoryView } from './components/ResultsAndHistoryView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { InstructorDashboard } from './components/InstructorDashboard';
import { AdminCommandCenter } from './components/AdminCommandCenter';
import {
  fetchLearnerAssessments,
  fetchLearnerProgress,
  fetchLearnerSessions,
  fetchPublishedCourses,
} from './services/dataService';
import type {
  AssessmentRecord,
  CourseData,
  LearningProgressRecord,
  NavSection,
  PracticeSessionRecord,
} from './types';

function KaushalLensApp() {
  const { profile, authReady } = useAuth();
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'practice_lab';
    return 'landing';
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [focusedCourseId, setFocusedCourseId] = useState<string | undefined>(undefined);
  const [focusedChallengeId, setFocusedChallengeId] = useState<string | undefined>(undefined);

  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>([]);
  const [progress, setProgress] = useState<LearningProgressRecord[]>([]);
  const [remoteCourses, setRemoteCourses] = useState<CourseData[]>([]);

  const loadWorkspaceData = useCallback(async () => {
    fetchPublishedCourses()
      .then((c) => setRemoteCourses(c))
      .catch(() => {});

    if (!profile) {
      setAssessments([]);
      setSessions([]);
      setProgress([]);
      return;
    }

    try {
      const [asmtList, sessList, progList] = await Promise.all([
        fetchLearnerAssessments(profile.id),
        fetchLearnerSessions(profile.id),
        fetchLearnerProgress(profile.id),
      ]);
      setAssessments(asmtList);
      setSessions(sessList);
      setProgress(progList);
    } catch (err) {
      console.error('Error loading learner workspace:', err);
    }
  }, [profile]);

  useEffect(() => {
    if (authReady) {
      loadWorkspaceData();
    }
  }, [authReady, loadWorkspaceData]);

  function handleNavigate(
    section: NavSection,
    payload?: { courseId?: string; challengeId?: string },
  ) {
    if (payload?.courseId) setFocusedCourseId(payload.courseId);
    if (payload?.challengeId) setFocusedChallengeId(payload.challengeId);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      {activeSection === 'landing' ? (
        <LandingView
          onNavigate={handleNavigate}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
      ) : (
        <AppShell
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenAuth={() => setAuthModalOpen(true)}
        >
          {activeSection === 'dashboard' && (
            <LearnerDashboard
              assessments={assessments}
              sessions={sessions}
              progress={progress}
              onNavigate={handleNavigate}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activeSection === 'ai_teacher' && <AITeacherView />}
          {activeSection === 'skill_library' && (
            <SkillLibraryView
              initialCourseId={focusedCourseId}
              remoteCourses={remoteCourses}
              progress={progress}
              onProgressUpdated={loadWorkspaceData}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'practice_lab' && (
            <PracticeLab
              initialChallengeId={focusedChallengeId}
              previousAssessments={assessments}
              onAssessmentSaved={(record) => {
                setAssessments((prev) => [record, ...prev]);
                loadWorkspaceData();
              }}
              onSessionSaved={loadWorkspaceData}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activeSection === 'assessments' && (
            <ResultsAndHistoryView
              mode="assessments"
              assessments={assessments}
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'my_results' && (
            <ResultsAndHistoryView
              mode="my_results"
              assessments={assessments}
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'learning_history' && (
            <ResultsAndHistoryView
              mode="learning_history"
              assessments={assessments}
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'profile' && (
            <ProfileSettingsView onOpenAuth={() => setAuthModalOpen(true)} />
          )}
          {activeSection === 'instructor' && <InstructorDashboard />}
          {activeSection === 'admin' && <AdminCommandCenter />}
        </AppShell>
      )}

      <AuthGateModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onNavigate={handleNavigate}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <KaushalLensApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
