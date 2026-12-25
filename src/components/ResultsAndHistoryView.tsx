import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Clock } from 'lucide-react';
import type { AssessmentRecord, NavSection, PracticeSessionRecord } from '../types';

interface ResultsAndHistoryViewProps {
  mode: 'assessments' | 'my_results' | 'learning_history';
  assessments: AssessmentRecord[];
  sessions: PracticeSessionRecord[];
  onNavigate: (section: NavSection) => void;
}

export function ResultsAndHistoryView({
  mode,
  assessments,
  sessions,
  onNavigate,
}: ResultsAndHistoryViewProps) {
  const avgScore = assessments.length
    ? Math.round(assessments.reduce((s, a) => s + a.score, 0) / assessments.length)
    : 0;
  const avgAccuracy = assessments.length
    ? Math.round(assessments.reduce((s, a) => s + a.accuracy, 0) / assessments.length)
    : 0;

  const trendData = [...assessments]
    .reverse()
    .map((a, idx) => ({
      attempt: `#${idx + 1}`,
      score: a.score,
      accuracy: a.accuracy,
    }));

  const dimensionAverages = [
    { name: 'Accuracy', value: avg(assessments.map((a) => a.dimensions?.taskAccuracy ?? a.accuracy)) },
    { name: 'Steps', value: avg(assessments.map((a) => a.dimensions?.stepCompletion ?? Math.round((a.stepsCompleted / a.totalSteps) * 100))) },
    { name: 'Concept', value: avg(assessments.map((a) => a.dimensions?.conceptUnderstanding ?? a.score)) },
    { name: 'Errors', value: avg(assessments.map((a) => a.dimensions?.errorFrequency ?? Math.max(0, 100 - a.errorCount * 15))) },
    { name: 'Indep.', value: avg(assessments.map((a) => a.dimensions?.independence ?? Math.max(0, 100 - a.hintsUsed * 20))) },
  ];

  const title =
    mode === 'assessments'
      ? 'Assessments'
      : mode === 'my_results'
        ? 'My Results & Competency'
        : 'Learning History';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#1F283B]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">{title}</h1>
          <p className="text-sm text-[#9AA7BD] mt-1">
            Verified performance metrics and event-based practice logs belonging strictly to your account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('practice_lab')}
          className="px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer self-start sm:self-auto"
        >
          New Practice Run
        </button>
      </div>

      {mode !== 'learning_history' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Overall Score', value: assessments.length ? `${avgScore}/100` : '—' },
              { label: 'Mean Accuracy', value: assessments.length ? `${avgAccuracy}%` : '—' },
              { label: 'Completed Tasks', value: String(assessments.filter((a) => a.status === 'Completed').length) },
              { label: 'Total Evaluations', value: String(assessments.length) },
            ].map((k) => (
              <div key={k.label} className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-5">
                <div className="text-xs text-[#6F7E98] mb-1.5">{k.label}</div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums">{k.value}</div>
              </div>
            ))}
          </div>

          {assessments.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-white mb-4">Score & Accuracy Trend</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F283B" />
                      <XAxis dataKey="attempt" stroke="#6F7E98" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="#6F7E98" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F1420', borderColor: '#26324B', color: '#EDF1F7' }}
                      />
                      <Line type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="accuracy" stroke="#22D3EE" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-white mb-4">Dimension Breakdown</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dimensionAverages}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F283B" />
                      <XAxis dataKey="name" stroke="#6F7E98" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="#6F7E98" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F1420', borderColor: '#26324B', color: '#EDF1F7' }}
                      />
                      <Bar dataKey="value" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1F283B]">
              <h2 className="font-display text-base font-semibold text-white">Assessment Reports</h2>
            </div>

            {assessments.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <BarChart3 className="w-6 h-6 text-[#6F7E98] mx-auto mb-3" aria-hidden="true" />
                <div className="text-sm font-medium text-white mb-1">No assessment reports yet</div>
                <p className="text-xs text-[#9AA7BD] max-w-sm mx-auto">
                  Evaluate a challenge inside the Practice Lab to view detailed score trends and mistake coaching here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#1F283B]">
                {assessments.map((a) => (
                  <div key={a.id} className="p-6 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{a.challengeTitle}</div>
                        <div className="text-xs text-[#6F7E98]">
                          {a.category} · {a.language.toUpperCase()} · {a.stepsCompleted}/{a.totalSteps} steps · {a.errorCount} errors · {a.hintsUsed} hints
                        </div>
                      </div>
                      <div className="font-mono text-lg font-semibold text-cyan-400 tabular-nums">
                        {a.score}/100
                      </div>
                    </div>
                    <p className="text-xs text-[#DCE4F2] leading-relaxed">{a.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {mode === 'learning_history' && (
        <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1F283B]">
            <h2 className="font-display text-base font-semibold text-white">Practice Lab Session History</h2>
          </div>

          {sessions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Clock className="w-6 h-6 text-[#6F7E98] mx-auto mb-3" aria-hidden="true" />
              <div className="text-sm font-medium text-white mb-1">No recorded sessions yet</div>
              <p className="text-xs text-[#9AA7BD]">
                Sign in with Google and submit a challenge in the Practice Lab to track every attempt over time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1F283B] text-left text-xs text-[#6F7E98]">
                    <th className="py-3 px-6 font-medium">Challenge</th>
                    <th className="py-3 px-4 font-medium">Actions</th>
                    <th className="py-3 px-4 font-medium">Errors</th>
                    <th className="py-3 px-4 font-medium">Hints</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-6 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id} className="border-b border-[#1F283B]/60 last:border-b-0">
                      <td className="py-3 px-6 text-white font-medium">{s.challengeTitle}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{s.actionsCount}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{s.errorCount}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{s.hintsUsed}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#9AA7BD] tabular-nums">{s.durationSeconds}s</td>
                      <td className="py-3 px-6 text-xs text-right text-cyan-300">{s.completionStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function avg(values: number[]): number {
  if (!values.length) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}
