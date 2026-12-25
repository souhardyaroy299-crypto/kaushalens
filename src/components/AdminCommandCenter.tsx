import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Download, Plus, RefreshCw, Shield, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  assignLearnerToInstructor,
  fetchAllAssessments,
  fetchAllAssignmentsAdmin,
  fetchAllCoursesAdmin,
  fetchAllSessions,
  fetchAllUsers,
  savePlatformSettings,
  updateUserAccess,
  upsertCourseAdmin,
} from '../services/dataService';
import { buildCsv, triggerCsvDownload } from '../utils/csv';
import { INITIAL_COURSES, SKILL_CATEGORIES } from '../utils/curriculumData';
import type {
  AssessmentRecord,
  CourseData,
  DifficultyLevel,
  InstructorAssignmentRecord,
  LanguageCode,
  PlatformSettings,
  PracticeSessionRecord,
  UserProfile,
} from '../types';

type AdminTab = 'users' | 'analytics' | 'curriculum' | 'reports' | 'settings';

const PIE_COLORS = ['#8B5CF6', '#06B6D4', '#3B82F6', '#10B981'];

export function AdminCommandCenter() {
  const { profile, isAdmin, settings, refreshSettings } = useAuth();
  const [tab, setTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>([]);
  const [remoteCourses, setRemoteCourses] = useState<CourseData[]>([]);
  const [assignments, setAssignments] = useState<InstructorAssignmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Learner Intelligence panel
  const [inspectedUser, setInspectedUser] = useState<UserProfile | null>(null);
  const [assignInstructorId, setAssignInstructorId] = useState('');

  // Curriculum creation form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [newDifficulty, setNewDifficulty] = useState<DifficultyLevel>('Beginner');
  const [newDesc, setNewDesc] = useState('');

  // Reports filters
  const [filterLang, setFilterLang] = useState<'all' | LanguageCode>('all');
  const [filterLevel, setFilterLevel] = useState<'all' | 'high' | 'mid' | 'low'>('all');
  const [filterLearner, setFilterLearner] = useState('');

  // Settings draft
  const [draftSettings, setDraftSettings] = useState<PlatformSettings>(settings);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [u, a, s, c, asgn] = await Promise.all([
        fetchAllUsers(),
        fetchAllAssessments(),
        fetchAllSessions(),
        fetchAllCoursesAdmin(),
        fetchAllAssignmentsAdmin(),
      ]);
      setUsers(u);
      setAssessments(a);
      setSessions(s);
      setRemoteCourses(c);
      setAssignments(asgn);
    } catch (err) {
      console.error('Admin fetch error:', err);
      setActionMsg('Some administrative collections could not be loaded yet.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const instructors = useMemo(
    () => users.filter((u) => u.role === 'instructor' || u.role === 'super_admin'),
    [users],
  );

  const filteredReports = useMemo(() => {
    return assessments.filter((a) => {
      if (filterLang !== 'all' && a.language !== filterLang) return false;
      if (filterLevel === 'high' && a.score < 80) return false;
      if (filterLevel === 'mid' && (a.score < 55 || a.score >= 80)) return false;
      if (filterLevel === 'low' && a.score >= 55) return false;
      if (filterLearner.trim() && !a.learnerName.toLowerCase().includes(filterLearner.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [assessments, filterLang, filterLevel, filterLearner]);

  const scoreDistData = useMemo(() => {
    const bins = [
      { range: '0-49', count: 0 },
      { range: '50-69', count: 0 },
      { range: '70-84', count: 0 },
      { range: '85-100', count: 0 },
    ];
    for (const a of assessments) {
      if (a.score < 50) bins[0].count += 1;
      else if (a.score < 70) bins[1].count += 1;
      else if (a.score < 85) bins[2].count += 1;
      else bins[3].count += 1;
    }
    return bins;
  }, [assessments]);

  const langDistData = useMemo(() => {
    const map: Record<string, number> = { English: 0, Bengali: 0, Hindi: 0 };
    for (const u of users) {
      if (u.preferredLanguage === 'bn') map.Bengali += 1;
      else if (u.preferredLanguage === 'hi') map.Hindi += 1;
      else map.English += 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [users]);

  if (!isAdmin) {
    return (
      <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-10 text-center">
        <Shield className="w-8 h-8 text-rose-400 mx-auto mb-3" aria-hidden="true" />
        <h1 className="font-display text-xl font-semibold text-white mb-2">Administrator Access Only</h1>
        <p className="text-sm text-[#9AA7BD]">
          Sign in with the authorized Super Administrator account to access platform-wide management tools.
        </p>
      </div>
    );
  }

  const pendingCount = users.filter((u) => u.approvalStatus === 'pending').length;
  const approvedCount = users.filter((u) => u.approvalStatus === 'approved').length;
  const avgScore = assessments.length
    ? Math.round(assessments.reduce((s, a) => s + a.score, 0) / assessments.length)
    : 0;

  async function handleStatusChange(user: UserProfile, approvalStatus: UserProfile['approvalStatus'], role?: UserProfile['role']) {
    try {
      await updateUserAccess(user.id, { approvalStatus, role });
      setActionMsg(`Updated ${user.name} → ${approvalStatus}${role ? ` (${role})` : ''}.`);
      await loadAll();
    } catch {
      setActionMsg(`Could not update ${user.name}.`);
    }
  }

  async function handleAssignLearner() {
    if (!inspectedUser || !assignInstructorId || !profile) return;
    await assignLearnerToInstructor({
      instructorId: assignInstructorId,
      learnerId: inspectedUser.id,
      learnerName: inspectedUser.name,
      learnerLanguage: inspectedUser.preferredLanguage,
      assignedBy: profile.id,
    });
    setActionMsg(`Assigned ${inspectedUser.name} to selected instructor.`);
    await loadAll();
  }

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    const id = `course_${Date.now()}`;
    await upsertCourseAdmin({
      id,
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      difficulty: newDifficulty,
      estimatedMinutes: 20,
      objectives: ['Complete guided reading and practical evaluation.'],
      prerequisites: ['None'],
      published: true,
      sequence: INITIAL_COURSES.length + remoteCourses.length + 1,
    });
    setNewTitle('');
    setNewDesc('');
    setActionMsg('New course created and published.');
    await loadAll();
  }

  function handleExportCsv() {
    const headers = ['Learner', 'Challenge', 'Category', 'Language', 'Score', 'Accuracy', 'Steps', 'Errors', 'Status'];
    const rows = filteredReports.map((a) => [
      a.learnerName,
      a.challengeTitle,
      a.category,
      a.language.toUpperCase(),
      a.score,
      `${a.accuracy}%`,
      `${a.stepsCompleted}/${a.totalSteps}`,
      a.errorCount,
      a.status,
    ]);
    triggerCsvDownload(`kaushallens-reports-${new Date().toISOString().slice(0, 10)}.csv`, buildCsv(headers, rows));
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    await savePlatformSettings(draftSettings, profile.id);
    await refreshSettings();
    setActionMsg('Platform settings saved.');
  }

  const allCourses = [...INITIAL_COURSES, ...remoteCourses.filter((rc) => !INITIAL_COURSES.some((ic) => ic.id === rc.id))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#1F283B]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">Super Admin Command Center</h1>
          <p className="text-sm text-[#9AA7BD] mt-1">
            Live database figures across all accounts, assessments, and curriculum modules.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#141B2B] hover:bg-[#1C253A] text-white border border-[#26324B] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh Data
        </button>
      </div>

      {actionMsg && (
        <div className="px-4 py-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg flex items-center justify-between text-xs text-cyan-200">
          <span>{actionMsg}</span>
          <button type="button" onClick={() => setActionMsg(null)} aria-label="Dismiss message" className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Real Database Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: String(users.length), sub: `${approvedCount} approved · ${pendingCount} pending` },
          { label: 'Instructors', value: String(instructors.length), sub: `${assignments.length} active assignments` },
          { label: 'Practice Sessions', value: String(sessions.length), sub: 'Recorded lab attempts' },
          { label: 'Assessments / Avg', value: `${assessments.length} / ${avgScore}%`, sub: 'Verified evaluations' },
        ].map((card) => (
          <div key={card.label} className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-5">
            <div className="text-xs text-[#6F7E98] mb-1.5">{card.label}</div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">{card.value}</div>
            <div className="text-xs text-[#9AA7BD] mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0F1420] border border-[#1F283B] rounded-lg w-fit">
        {(
          [
            ['users', 'User Management'],
            ['analytics', 'Analytics'],
            ['curriculum', 'Curriculum'],
            ['reports', 'Reports & CSV'],
            ['settings', 'Settings'],
          ] as Array<[AdminTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === id ? 'bg-[#1D263B] text-white' : 'text-[#9AA7BD] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* USER MANAGEMENT */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className={`${inspectedUser ? 'xl:col-span-8' : 'xl:col-span-12'} bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1F283B] text-left text-xs text-[#6F7E98]">
                    <th className="py-3 px-5 font-medium">Name / Email</th>
                    <th className="py-3 px-3 font-medium">Role</th>
                    <th className="py-3 px-3 font-medium">Lang</th>
                    <th className="py-3 px-3 font-medium">Status</th>
                    <th className="py-3 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-xs text-[#6F7E98]">
                        No registered user records loaded yet.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="border-b border-[#1F283B]/60 last:border-b-0 hover:bg-[#141B2B]/50">
                        <td className="py-3 px-5">
                          <div className="text-white font-medium">{u.name}</div>
                          <div className="text-xs text-[#6F7E98]">{u.email}</div>
                        </td>
                        <td className="py-3 px-3 text-xs text-[#DCE4F2]">
                          {u.role}
                          {u.requestedRole === 'instructor' && u.role === 'learner' ? ' (req: instructor)' : ''}
                        </td>
                        <td className="py-3 px-3 text-xs text-[#9AA7BD]">{u.preferredLanguage.toUpperCase()}</td>
                        <td className="py-3 px-3 text-xs text-cyan-300">{u.approvalStatus}</td>
                        <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setInspectedUser(u)}
                            className="text-xs text-[#DCE4F2] hover:text-white underline cursor-pointer"
                          >
                            Inspect
                          </button>
                          {u.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(
                                  u,
                                  'approved',
                                  u.requestedRole === 'instructor' ? 'instructor' : u.role,
                                )
                              }
                              className="px-2.5 py-1 text-xs font-medium bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 rounded cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {u.approvalStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(u, 'rejected')}
                              className="px-2.5 py-1 text-xs font-medium bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 rounded cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          {u.role !== 'super_admin' && u.approvalStatus === 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(u, 'suspended')}
                              className="px-2.5 py-1 text-xs font-medium bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 rounded cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {inspectedUser && (
            <aside className="xl:col-span-4 bg-[#0F1420] border border-[#26324B] rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-cyan-400">Learner Intelligence</div>
                  <h2 className="font-display text-lg font-semibold text-white">{inspectedUser.name}</h2>
                  <p className="text-xs text-[#6F7E98]">{inspectedUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedUser(null)}
                  aria-label="Close learner panel"
                  className="p-1 text-[#6F7E98] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-[#9AA7BD] space-y-1 pt-2 border-t border-[#1F283B]">
                <div>Role: <span className="text-white">{inspectedUser.role}</span></div>
                <div>Language: <span className="text-white">{inspectedUser.preferredLanguage.toUpperCase()}</span></div>
                <div>
                  Assessments:{' '}
                  <span className="text-white font-mono tabular-nums">
                    {assessments.filter((a) => a.learnerId === inspectedUser.id).length}
                  </span>
                </div>
              </div>

              {inspectedUser.role === 'learner' && instructors.length > 0 && (
                <div className="pt-3 border-t border-[#1F283B] space-y-2">
                  <label htmlFor="assign-inst" className="block text-xs text-[#9AA7BD]">
                    Assign to Instructor
                  </label>
                  <select
                    id="assign-inst"
                    value={assignInstructorId}
                    onChange={(e) => setAssignInstructorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#090C12] border border-[#26324B] rounded-lg text-white"
                  >
                    <option value="">Choose instructor...</option>
                    {instructors.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name} ({inst.role})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!assignInstructorId}
                    onClick={handleAssignLearner}
                    className="w-full py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg cursor-pointer"
                  >
                    Assign Learner
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-[#1F283B] space-y-2 max-h-60 overflow-y-auto">
                <div className="text-xs font-semibold text-white">Recent Evaluations</div>
                {assessments.filter((a) => a.learnerId === inspectedUser.id).length === 0 ? (
                  <p className="text-xs text-[#6F7E98]">No evaluations recorded for this account yet.</p>
                ) : (
                  assessments
                    .filter((a) => a.learnerId === inspectedUser.id)
                    .map((a) => (
                      <div key={a.id} className="bg-[#090C12] border border-[#1F283B] rounded-lg p-3 text-xs">
                        <div className="flex justify-between text-white font-medium">
                          <span>{a.challengeTitle}</span>
                          <span className="font-mono text-cyan-400 tabular-nums">{a.score}/100</span>
                        </div>
                        <div className="text-[#6F7E98] mt-1">{a.status} · {a.errorCount} errors</div>
                      </div>
                    ))
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-white mb-4">Assessment Score Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDistData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F283B" />
                  <XAxis dataKey="range" stroke="#6F7E98" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#6F7E98" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F1420', borderColor: '#26324B', color: '#EDF1F7' }} />
                  <Bar dataKey="count" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-white mb-4">User Language Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={langDistData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                    {langDistData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F1420', borderColor: '#26324B', color: '#EDF1F7' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CURRICULUM */}
      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreateCourse} className="lg:col-span-5 bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Add New Course Module</h2>
            <div>
              <label htmlFor="c-title" className="block text-xs text-[#9AA7BD] mb-1">Course title</label>
              <input
                id="c-title"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              />
            </div>
            <div>
              <label htmlFor="c-cat" className="block text-xs text-[#9AA7BD] mb-1">Category</label>
              <select
                id="c-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-diff" className="block text-xs text-[#9AA7BD] mb-1">Difficulty</label>
              <select
                id="c-diff"
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="c-desc" className="block text-xs text-[#9AA7BD] mb-1">Description</label>
              <textarea
                id="c-desc"
                rows={3}
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Publish Course
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1F283B] text-xs font-semibold text-[#9AA7BD]">
              Active Curriculum ({allCourses.length})
            </div>
            <ul className="divide-y divide-[#1F283B]">
              {allCourses.map((c) => (
                <li key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-white">{c.title}</div>
                    <div className="text-xs text-[#6F7E98]">{c.category} · {c.difficulty}</div>
                  </div>
                  <span className="text-xs text-emerald-400">{c.published ? 'Published' : 'Draft'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* REPORTS & CSV EXPORT */}
      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={filterLearner}
                onChange={(e) => setFilterLearner(e.target.value)}
                placeholder="Filter learner name..."
                className="px-3 py-1.5 text-xs bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              />
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value as 'all' | LanguageCode)}
                className="px-3 py-1.5 text-xs bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              >
                <option value="all">All languages</option>
                <option value="en">English</option>
                <option value="bn">Bengali</option>
                <option value="hi">Hindi</option>
              </select>
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value as 'all' | 'high' | 'mid' | 'low')}
                className="px-3 py-1.5 text-xs bg-[#090C12] border border-[#26324B] rounded-lg text-white"
              >
                <option value="all">All scores</option>
                <option value="high">High (80+)</option>
                <option value="mid">Developing (55-79)</option>
                <option value="low">Needs Support (&lt;55)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV ({filteredReports.length})
            </button>
          </div>

          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1F283B] text-left text-xs text-[#6F7E98]">
                    <th className="py-3 px-5 font-medium">Learner</th>
                    <th className="py-3 px-4 font-medium">Challenge</th>
                    <th className="py-3 px-4 font-medium">Lang</th>
                    <th className="py-3 px-4 font-medium">Accuracy</th>
                    <th className="py-3 px-5 font-medium text-right">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-xs text-[#6F7E98]">
                        No assessment records match these filters.
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((a) => (
                      <tr key={a.id} className="border-b border-[#1F283B]/60 last:border-b-0">
                        <td className="py-3 px-5 text-white">{a.learnerName}</td>
                        <td className="py-3 px-4 text-xs text-[#DCE4F2]">{a.challengeTitle}</td>
                        <td className="py-3 px-4 text-xs text-[#9AA7BD]">{a.language.toUpperCase()}</td>
                        <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{a.accuracy}%</td>
                        <td className="py-3 px-5 font-mono text-right font-semibold text-cyan-400 tabular-nums">{a.score}/100</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PLATFORM SETTINGS */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="max-w-xl bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-white">Evaluation & Access Settings</h2>

          <label className="flex items-center justify-between gap-4 text-sm text-[#DCE4F2] cursor-pointer">
            <span>Require admin approval for cloud cohort dashboards</span>
            <input
              type="checkbox"
              checked={draftSettings.requireApprovalForCloud}
              onChange={(e) => setDraftSettings({ ...draftSettings, requireApprovalForCloud: e.target.checked })}
              className="w-4 h-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4 text-sm text-[#DCE4F2] cursor-pointer">
            <span>Keep Practice Lab sandbox freely open to everyone</span>
            <input
              type="checkbox"
              checked={draftSettings.allowPublicPracticeLab}
              onChange={(e) => setDraftSettings({ ...draftSettings, allowPublicPracticeLab: e.target.checked })}
              className="w-4 h-4 accent-violet-500"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="s-pass" className="block text-xs text-[#9AA7BD] mb-1">Passing Score</label>
              <input
                id="s-pass"
                type="number"
                min={40}
                max={95}
                value={draftSettings.passingScoreThreshold}
                onChange={(e) => setDraftSettings({ ...draftSettings, passingScoreThreshold: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white font-mono"
              />
            </div>
            <div>
              <label htmlFor="s-err" className="block text-xs text-[#9AA7BD] mb-1">Error Penalty</label>
              <input
                id="s-err"
                type="number"
                min={0}
                max={25}
                value={draftSettings.errorPenaltyPoints}
                onChange={(e) => setDraftSettings({ ...draftSettings, errorPenaltyPoints: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white font-mono"
              />
            </div>
            <div>
              <label htmlFor="s-hint" className="block text-xs text-[#9AA7BD] mb-1">Hint Penalty</label>
              <input
                id="s-hint"
                type="number"
                min={0}
                max={20}
                value={draftSettings.hintPenaltyPoints}
                onChange={(e) => setDraftSettings({ ...draftSettings, hintPenaltyPoints: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            Save Platform Settings
          </button>
        </form>
      )}
    </div>
  );
}
