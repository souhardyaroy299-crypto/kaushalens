import { ArrowRight, Award, BookOpen, Clock, FolderKanban, MessageSquare, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_COURSES } from '../utils/curriculumData';
import type { AssessmentRecord, LearningProgressRecord, NavSection, PracticeSessionRecord } from '../types';

interface LearnerDashboardProps {
  assessments: AssessmentRecord[];
  sessions: PracticeSessionRecord[];
  progress: LearningProgressRecord[];
  onNavigate: (section: NavSection, payload?: { courseId?: string; challengeId?: string }) => void;
  onOpenAuth: () => void;
}

export function LearnerDashboard({
  assessments,
  sessions,
  progress,
  onNavigate,
  onOpenAuth,
}: LearnerDashboardProps) {
  const { profile, language, isApproved } = useAuth();

  const avgScore = assessments.length
    ? Math.round(assessments.reduce((acc, a) => acc + a.score, 0) / assessments.length)
    : 0;
  const completedAssessments = assessments.filter((a) => a.status === 'Completed').length;
  const lessonsDone = progress.reduce((acc, p) => acc + p.lessonsCompleted, 0);

  const recommendedCourse =
    INITIAL_COURSES.find((c) => !progress.some((p) => p.courseId === c.id && p.completionPercentage >= 100)) ||
    INITIAL_COURSES[1];

  const achievements = [
    {
      title: 'First Practice Attempt',
      unlocked: sessions.length > 0 || assessments.length > 0,
      note: 'Run your first interactive lab session.',
    },
    {
      title: 'Folder Organizer',
      unlocked: assessments.some((a) => a.challengeId === 'challenge_organize_documents' && a.status === 'Completed'),
      note: 'Pass Organize Your Documents challenge.',
    },
    {
      title: 'High Accuracy (90%+)',
      unlocked: assessments.some((a) => a.accuracy >= 90),
      note: 'Complete a task with minimal errors.',
    },
    {
      title: 'Independent Learner',
      unlocked: assessments.some((a) => a.hintsUsed === 0 && a.status === 'Completed'),
      note: 'Finish a challenge with zero hints.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1F283B]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            {profile ? `Welcome back, ${profile.name.split(' ')[0]}` : 'Welcome to KaushalLens'}
          </h1>
          <p className="text-sm text-[#9AA7BD] mt-1">
            {profile
              ? `${profile.role === 'super_admin' ? 'Super Administrator' : profile.role === 'instructor' ? 'Instructor' : 'Learner'} · Status: ${profile.approvalStatus}`
              : 'Guest preview mode — try the interactive lab freely or sign in with Google to save reports.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('practice_lab', { challengeId: 'challenge_organize_documents' })}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <FolderKanban className="w-4 h-4" aria-hidden="true" />
          Open Practice Lab
        </button>
      </div>

      {/* Pending approval notice (honest status, still allows free practice) */}
      {profile && !isApproved && (
        <div className="bg-[#0F1420] border border-amber-500/35 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-white">Pending administrator approval</div>
              <p className="text-xs text-[#9AA7BD] mt-0.5 leading-relaxed">
                Your Gmail is verified. Cloud cohort tracking unlocks once approved—you can still use the Practice Lab and Skill Library freely right now.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-xs font-medium text-amber-300 hover:text-amber-200 whitespace-nowrap cursor-pointer"
          >
            View status →
          </button>
        </div>
      )}

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Average Score', value: assessments.length ? `${avgScore}%` : '—', meta: `${assessments.length} graded` },
          { label: 'Challenges Passed', value: String(completedAssessments), meta: `of ${assessments.length} attempts` },
          { label: 'Practice Sessions', value: String(sessions.length), meta: 'Recorded lab runs' },
          { label: 'Lessons Completed', value: String(lessonsDone), meta: `Across ${INITIAL_COURSES.length} tracks` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-5">
            <div className="text-xs text-[#6F7E98] mb-2">{kpi.label}</div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              {kpi.value}
            </div>
            <div className="text-xs text-[#9AA7BD] mt-1">{kpi.meta}</div>
          </div>
        ))}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recommended next lesson */}
        <div className="lg:col-span-7 bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs text-cyan-400 mb-2">Recommended Next Module · {recommendedCourse.difficulty}</div>
            <h2 className="font-display text-xl font-semibold text-white mb-2">
              {recommendedCourse.titleLocalized?.[language] || recommendedCourse.title}
            </h2>
            <p className="text-sm text-[#9AA7BD] leading-relaxed mb-5">
              {recommendedCourse.descriptionLocalized?.[language] || recommendedCourse.description}
            </p>
            <div className="text-xs text-[#6F7E98] mb-6">
              {recommendedCourse.category} · {recommendedCourse.estimatedMinutes} min estimated
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#1F283B]">
            <button
              type="button"
              onClick={() => onNavigate('skill_library', { courseId: recommendedCourse.id })}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182033] hover:bg-[#212D47] text-white rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Read Lesson
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai_teacher')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              Ask AI Teacher
            </button>
          </div>
        </div>

        {/* Achievements */}
        <div className="lg:col-span-5 bg-[#0F1420] border border-[#1F283B] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-white">Achievements</h2>
            <span className="font-mono text-xs text-[#6F7E98] tabular-nums">
              {achievements.filter((a) => a.unlocked).length}/{achievements.length}
            </span>
          </div>
          <ul className="space-y-3.5">
            {achievements.map((ach) => (
              <li
                key={ach.title}
                className="flex items-start gap-3 pb-3 border-b border-[#1F283B]/70 last:border-b-0 last:pb-0"
              >
                <Award
                  className={`w-4 h-4 shrink-0 mt-0.5 ${ach.unlocked ? 'text-cyan-400' : 'text-[#3B475F]'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className={`text-sm font-medium ${ach.unlocked ? 'text-white' : 'text-[#6F7E98]'}`}>
                    {ach.title}
                  </div>
                  <div className="text-xs text-[#6F7E98] mt-0.5">{ach.note}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Assessments */}
      <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1F283B] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">Recent Assessments</h2>
          <button
            type="button"
            onClick={() => onNavigate('my_results')}
            className="text-xs font-medium text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
          >
            View full report
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {assessments.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock className="w-6 h-6 text-[#6F7E98] mx-auto mb-3" aria-hidden="true" />
            <div className="text-sm font-medium text-white mb-1">No assessments recorded yet</div>
            <p className="text-xs text-[#9AA7BD] mb-4 max-w-sm mx-auto">
              Complete a file management challenge in the Practice Lab to generate your first verified evaluation score.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('practice_lab')}
              className="px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
            >
              Start First Challenge
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1F283B] text-left text-xs text-[#6F7E98]">
                  <th className="py-3 px-6 font-medium">Challenge</th>
                  <th className="py-3 px-4 font-medium">Steps</th>
                  <th className="py-3 px-4 font-medium">Accuracy</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {assessments.slice(0, 6).map((row) => (
                  <tr key={row.id} className="border-b border-[#1F283B]/60 last:border-b-0 hover:bg-[#141B2B]/60">
                    <td className="py-3 px-6 text-white font-medium">{row.challengeTitle}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">
                      {row.stepsCompleted}/{row.totalSteps}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{row.accuracy}%</td>
                    <td className="py-3 px-4 text-xs text-[#DCE4F2]">{row.status}</td>
                    <td className="py-3 px-6 font-mono font-semibold text-right text-cyan-400 tabular-nums">
                      {row.score}/100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
