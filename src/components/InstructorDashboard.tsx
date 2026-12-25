import { useEffect, useState, type FormEvent } from 'react';
import { Send, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createInstructorNote,
  fetchInstructorAssignments,
  fetchLearnerAssessments,
  fetchLearnerNotes,
} from '../services/dataService';
import type {
  AssessmentRecord,
  InstructorAssignmentRecord,
  InstructorNoteRecord,
} from '../types';

export function InstructorDashboard() {
  const { profile, isInstructor } = useAuth();
  const [assignments, setAssignments] = useState<InstructorAssignmentRecord[]>([]);
  const [selectedLearner, setSelectedLearner] = useState<InstructorAssignmentRecord | null>(null);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [notes, setNotes] = useState<InstructorNoteRecord[]>([]);
  const [noteDraft, setNoteDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    if (!profile || !isInstructor) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchInstructorAssignments(profile.id)
      .then((list) => {
        setAssignments(list);
        if (list.length > 0) setSelectedLearner(list[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [profile, isInstructor]);

  useEffect(() => {
    if (!selectedLearner) {
      setAssessments([]);
      setNotes([]);
      return;
    }
    Promise.all([
      fetchLearnerAssessments(selectedLearner.learnerId),
      fetchLearnerNotes(selectedLearner.learnerId),
    ])
      .then(([asmtList, noteList]) => {
        setAssessments(asmtList);
        setNotes(noteList);
      })
      .catch(() => {});
  }, [selectedLearner]);

  if (!isInstructor || !profile) {
    return (
      <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-8 text-center">
        <h1 className="font-display text-xl font-semibold text-white mb-2">Instructor Access Required</h1>
        <p className="text-sm text-[#9AA7BD]">
          Only approved instructors or administrators can inspect assigned learner reports.
        </p>
      </div>
    );
  }

  async function handleAddNote(e: FormEvent) {
    e.preventDefault();
    if (!selectedLearner || !noteDraft.trim() || !profile) return;
    setSavingNote(true);
    try {
      await createInstructorNote({
        instructorId: profile.id,
        instructorName: profile.name,
        learnerId: selectedLearner.learnerId,
        note: noteDraft,
      });
      setNoteDraft('');
      const updated = await fetchLearnerNotes(selectedLearner.learnerId);
      setNotes(updated);
    } finally {
      setSavingNote(false);
    }
  }

  const avgScore = assessments.length
    ? Math.round(assessments.reduce((a, b) => a + b.score, 0) / assessments.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#1F283B]">
        <h1 className="font-display text-2xl font-semibold text-white">Instructor Hub</h1>
        <p className="text-sm text-[#9AA7BD] mt-1">
          Review progress, mistake analyses, and leave guidance strictly for learners assigned to you.
        </p>
      </div>

      {loading ? (
        <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-8 text-sm text-[#9AA7BD]">
          Loading assigned learners...
        </div>
      ) : assignments.length === 0 ? (
        <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-12 text-center">
          <Users className="w-7 h-7 text-[#6F7E98] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white mb-1">No assigned learners yet</h2>
          <p className="text-xs text-[#9AA7BD] max-w-md mx-auto">
            An administrator can assign learners to your cohort from the Admin Console. Once assigned, their verified practice results appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 bg-[#0F1420] border border-[#1F283B] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#1F283B] text-xs font-semibold text-[#9AA7BD]">
              Assigned Learners ({assignments.length})
            </div>
            <ul className="divide-y divide-[#1F283B]">
              {assignments.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedLearner(a)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      selectedLearner?.learnerId === a.learnerId
                        ? 'bg-[#182135] text-white'
                        : 'text-[#DCE4F2] hover:bg-[#141B2B]'
                    }`}
                  >
                    <div className="text-sm font-medium">{a.learnerName}</div>
                    <div className="text-xs text-[#6F7E98]">Language: {a.learnerLanguage.toUpperCase()}</div>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="lg:col-span-8 space-y-5">
            {selectedLearner && (
              <>
                <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      {selectedLearner.learnerName}
                    </h2>
                    <p className="text-xs text-[#6F7E98] mt-0.5">
                      Preferred language: {selectedLearner.learnerLanguage.toUpperCase()} · {assessments.length} evaluations
                    </p>
                  </div>
                  <div className="font-mono text-2xl font-semibold text-cyan-400 tabular-nums">
                    {assessments.length ? `${avgScore}/100` : '—'}
                  </div>
                </div>

                <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 space-y-4">
                  <h3 className="text-sm font-semibold text-white">Assessment Reports & Mistakes</h3>
                  {assessments.length === 0 ? (
                    <p className="text-xs text-[#6F7E98]">This learner has not submitted an evaluated challenge yet.</p>
                  ) : (
                    assessments.map((a) => (
                      <div key={a.id} className="bg-[#090C12] border border-[#1F283B] rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-white">{a.challengeTitle}</span>
                          <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                            {a.score}/100
                          </span>
                        </div>
                        <div className="text-xs text-[#6F7E98]">
                          Accuracy: {a.accuracy}% · Steps: {a.stepsCompleted}/{a.totalSteps} · Errors: {a.errorCount}
                        </div>
                        <p className="text-xs text-[#DCE4F2] leading-relaxed">{a.feedback}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 space-y-4">
                  <h3 className="text-sm font-semibold text-white">Instructor Guidance Notes</h3>
                  <form onSubmit={handleAddNote} className="flex gap-2.5">
                    <label htmlFor="instructor-note" className="sr-only">
                      Write guidance note
                    </label>
                    <input
                      id="instructor-note"
                      type="text"
                      maxLength={1200}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Write practical encouragement or next steps..."
                      className="flex-1 px-3.5 py-2 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !noteDraft.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      Send
                    </button>
                  </form>

                  {notes.length > 0 && (
                    <ul className="space-y-2.5 pt-2">
                      {notes.map((n) => (
                        <li key={n.id} className="text-xs bg-[#090C12] border border-[#1F283B] rounded-lg p-3">
                          <div className="text-[#9AA7BD] mb-1">{n.instructorName}</div>
                          <div className="text-white">{n.note}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
