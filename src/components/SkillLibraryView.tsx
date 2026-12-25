import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, FolderKanban, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_COURSES } from '../utils/curriculumData';
import { upsertLearningProgress } from '../services/dataService';
import type { CourseData, DifficultyLevel, LearningProgressRecord, NavSection } from '../types';

interface SkillLibraryViewProps {
  initialCourseId?: string;
  remoteCourses: CourseData[];
  progress: LearningProgressRecord[];
  onProgressUpdated: () => void;
  onNavigate: (section: NavSection, payload?: { challengeId?: string }) => void;
}

export function SkillLibraryView({
  initialCourseId,
  remoteCourses,
  progress,
  onProgressUpdated,
  onNavigate,
}: SkillLibraryViewProps) {
  const { profile, language } = useAuth();
  const [difficulty, setDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId || INITIAL_COURSES[1].id);
  const [savingLesson, setSavingLesson] = useState(false);

  const courses = useMemo(() => {
    const merged = [...INITIAL_COURSES];
    for (const rc of remoteCourses) {
      if (!merged.some((m) => m.id === rc.id)) {
        merged.push(rc);
      }
    }
    return merged.sort((a, b) => a.sequence - b.sequence);
  }, [remoteCourses]);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (difficulty !== 'All' && c.difficulty !== difficulty) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [courses, difficulty, searchTerm]);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) || filtered[0] || INITIAL_COURSES[0];

  const activeLesson = activeCourse.lessons?.[0];
  const courseProg = progress.find((p) => p.courseId === activeCourse.id);

  const localizedLessonBody = activeLesson
    ? language === 'bn'
      ? activeLesson.contentBn || activeLesson.contentEn
      : language === 'hi'
        ? activeLesson.contentHi || activeLesson.contentEn
        : activeLesson.contentEn
    : activeCourse.description;

  async function markLessonComplete() {
    if (!profile) {
      onNavigate('practice_lab', { challengeId: activeCourse.challengeId });
      return;
    }
    setSavingLesson(true);
    try {
      await upsertLearningProgress({
        learnerId: profile.id,
        courseId: activeCourse.id,
        courseTitle: activeCourse.title,
        category: activeCourse.category,
        completionPercentage: 100,
        lessonsCompleted: 1,
        bestScore: Math.max(courseProg?.bestScore ?? 0, 80),
        competencyLevel: courseProg && courseProg.bestScore >= 90 ? 'Master' : 'Proficient',
      });
      onProgressUpdated();
    } finally {
      setSavingLesson(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#1F283B]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">Skill Library</h1>
          <p className="text-sm text-[#9AA7BD] mt-1">
            Seven structured digital literacy tracks with English, Bengali, and Hindi lessons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6F7E98] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search skills..."
              aria-label="Search skill library"
              className="pl-8 pr-3 py-1.5 text-xs bg-[#0F1420] border border-[#1F283B] rounded-lg text-white placeholder-[#6F7E98] focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0F1420] border border-[#1F283B] rounded-lg">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  difficulty === level ? 'bg-[#1D263B] text-white' : 'text-[#9AA7BD] hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Master-detail split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-8 text-center text-sm text-[#9AA7BD]">
              No modules match your filter. Try selecting All difficulties.
            </div>
          ) : (
            filtered.map((course) => {
              const selected = course.id === activeCourse.id;
              const prog = progress.find((p) => p.courseId === course.id);
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#151D30] border-violet-500/60'
                      : 'bg-[#0F1420] border-[#1F283B] hover:border-[#2D3A54]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6F7E98] mb-1.5">
                    <span className="truncate">{course.category}</span>
                    <span className="shrink-0">{course.difficulty}</span>
                  </div>
                  <div className="font-display text-base font-semibold text-white mb-1.5">
                    {course.titleLocalized?.[language] || course.title}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#9AA7BD]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {course.estimatedMinutes} min
                    </span>
                    {prog && prog.completionPercentage >= 100 && (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Completed
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Lesson reader */}
        <article className="lg:col-span-7 bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs text-cyan-400 mb-2">
              {activeCourse.category} · {activeCourse.difficulty} · {activeCourse.estimatedMinutes} min
            </div>
            <h2 className="font-display text-2xl font-semibold text-white mb-3">
              {activeCourse.titleLocalized?.[language] || activeCourse.title}
            </h2>
            <p className="text-sm text-[#9AA7BD] leading-relaxed">
              {activeCourse.descriptionLocalized?.[language] || activeCourse.description}
            </p>
          </div>

          <div className="pt-5 border-t border-[#1F283B]">
            <h3 className="text-xs font-semibold text-[#6F7E98] mb-3">Learning Objectives</h3>
            <ul className="space-y-2 text-sm text-[#DCE4F2]">
              {activeCourse.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-[#1F283B]">
            <div className="text-xs font-semibold text-[#6F7E98] mb-2">
              {activeLesson ? activeLesson.title : 'Lesson Content'}
            </div>
            <div className="bg-[#090C12] border border-[#1F283B] rounded-xl p-5 text-sm text-[#DCE4F2] leading-relaxed whitespace-pre-wrap">
              {localizedLessonBody}
            </div>
          </div>

          <div className="pt-4 border-t border-[#1F283B] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate('practice_lab', { challengeId: activeCourse.challengeId || 'challenge_organize_documents' })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
            >
              <FolderKanban className="w-4 h-4" aria-hidden="true" />
              Open Practice Activity
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {profile && (
              <button
                type="button"
                disabled={savingLesson}
                onClick={markLessonComplete}
                className="px-4 py-2.5 text-xs font-medium bg-[#141B2B] hover:bg-[#1C253A] text-white border border-[#26324B] rounded-lg cursor-pointer"
              >
                {savingLesson
                  ? 'Saving...'
                  : courseProg && courseProg.completionPercentage >= 100
                    ? 'Completed'
                    : 'Mark Lesson Completed'}
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
