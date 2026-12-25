import { useMemo, useState, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  FilePlus2,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  HelpCircle,
  Home,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Undo2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_CHALLENGES } from '../utils/curriculumData';
import {
  createInitialFS,
  createNode,
  deleteNodeToTrash,
  getAllFolders,
  getChildren,
  getNodePath,
  moveNode,
  renameNode,
  restoreNodeFromTrash,
} from '../utils/filesystem';
import { evaluateChallenge, getCompetencyLevel } from '../utils/evaluator';
import { UI_COPY } from '../utils/i18n';
import {
  saveAssessmentRecord,
  savePracticeSessionRecord,
  upsertLearningProgress,
} from '../services/dataService';
import type {
  AssessmentRecord,
  EvaluationResult,
  FsActionEvent,
  PracticeChallenge,
  VirtualFS,
} from '../types';

const DESKTOP_WALLPAPER = '/src/assets/images/lab_desktop_backdrop_1798230845908.jpg';

interface PracticeLabProps {
  initialChallengeId?: string;
  previousAssessments: AssessmentRecord[];
  onAssessmentSaved: (record: AssessmentRecord) => void;
  onSessionSaved: () => void;
  onOpenAuth: () => void;
}

type ModalMode =
  | null
  | { kind: 'new_folder' }
  | { kind: 'new_file' }
  | { kind: 'rename'; nodeId: string; currentName: string }
  | { kind: 'move'; nodeId: string; currentName: string };

export function PracticeLab({
  initialChallengeId,
  previousAssessments,
  onAssessmentSaved,
  onSessionSaved,
  onOpenAuth,
}: PracticeLabProps) {
  const { profile, language, settings } = useAuth();
  const copy = UI_COPY[language];

  const [challengeId, setChallengeId] = useState<string>(
    initialChallengeId && INITIAL_CHALLENGES.some((c) => c.id === initialChallengeId)
      ? initialChallengeId
      : INITIAL_CHALLENGES[0].id,
  );

  const challenge: PracticeChallenge = useMemo(
    () => INITIAL_CHALLENGES.find((c) => c.id === challengeId) || INITIAL_CHALLENGES[0],
    [challengeId],
  );

  const [fs, setFs] = useState<VirtualFS>(() => createInitialFS(challenge.initialNodes));
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [viewingTrash, setViewingTrash] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [events, setEvents] = useState<FsActionEvent[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(1);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);
  const [inputValue, setInputValue] = useState('');
  const [moveTargetId, setMoveTargetId] = useState<string>('__ROOT__');
  const [evaluating, setEvaluating] = useState(false);
  const [lastReport, setLastReport] = useState<{
    evaluation: EvaluationResult;
    aiSummary: string;
    strengths: string[];
    improvements: string[];
    nextPractice: string;
    aiGenerated: boolean;
    aiNotice?: string;
    savedToCloud: boolean;
  } | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const idCounterRef = useRef<number>(1);

  function logEvent(
    action: FsActionEvent['action'],
    targetName: string,
    detail: string,
    isError = false,
  ) {
    setEvents((prev) => [
      {
        id: `ev_${Date.now()}_${idCounterRef.current++}`,
        action,
        targetName,
        detail,
        timestamp: Date.now(),
        isError,
      },
      ...prev.slice(0, 49),
    ]);
  }

  function resetChallenge(targetChallenge: PracticeChallenge = challenge, keepAttempts = false) {
    setFs(createInitialFS(targetChallenge.initialNodes));
    setCurrentFolderId(null);
    setViewingTrash(false);
    setSelectedId(null);
    setEvents([]);
    setActiveHint(null);
    setFeedbackError(null);
    setModal(null);
    setLastReport(null);
    startTimeRef.current = Date.now();
    if (!keepAttempts) {
      setAttempts((a) => a + 1);
      setHintsUsed(0);
    }
  }

  function switchChallenge(nextId: string) {
    const next = INITIAL_CHALLENGES.find((c) => c.id === nextId);
    if (!next) return;
    setChallengeId(nextId);
    setAttempts(1);
    setHintsUsed(0);
    resetChallenge(next, true);
  }

  const visibleItems = useMemo(
    () => getChildren(fs, viewingTrash ? null : currentFolderId, viewingTrash),
    [fs, currentFolderId, viewingTrash],
  );

  const currentPath = viewingTrash ? '/Recycle Bin' : getNodePath(fs, currentFolderId);
  const selectedNode = selectedId ? fs.nodes[selectedId] : undefined;
  const allFolders = useMemo(() => getAllFolders(fs), [fs]);

  // Live breadcrumb segments
  const breadcrumbs = useMemo(() => {
    if (viewingTrash) return [{ id: null as string | null, name: copy.trash }];
    const chain: Array<{ id: string | null; name: string }> = [{ id: null, name: copy.home }];
    if (!currentFolderId) return chain;
    const rev: Array<{ id: string | null; name: string }> = [];
    let cursor: (typeof fs.nodes)[string] | undefined = fs.nodes[currentFolderId];
    let guard = 0;
    while (cursor && guard < 16) {
      rev.unshift({ id: cursor.id, name: cursor.name });
      cursor = cursor.parentId ? fs.nodes[cursor.parentId] : undefined;
      guard += 1;
    }
    return [...chain, ...rev];
  }, [fs, currentFolderId, viewingTrash, copy.home, copy.trash]);

  // Live rule check count (non-invasive real-time progress)
  const liveEval = useMemo(
    () =>
      evaluateChallenge(challenge, fs, events, {
        language,
        hintsUsed,
        attempts,
        durationSeconds: (Date.now() - startTimeRef.current) / 1000,
        rubric: {
          passingScoreThreshold: settings.passingScoreThreshold,
          errorPenaltyPoints: settings.errorPenaltyPoints,
          hintPenaltyPoints: settings.hintPenaltyPoints,
        },
      }),
    [challenge, fs, events, language, hintsUsed, attempts, settings],
  );

  function openNewFolder() {
    setFeedbackError(null);
    setInputValue('');
    setModal({ kind: 'new_folder' });
  }

  function openNewFile() {
    setFeedbackError(null);
    setInputValue('');
    setModal({ kind: 'new_file' });
  }

  function openRename() {
    if (!selectedNode || selectedNode.trashed) return;
    setFeedbackError(null);
    setInputValue(selectedNode.name);
    setModal({ kind: 'rename', nodeId: selectedNode.id, currentName: selectedNode.name });
  }

  function openMove() {
    if (!selectedNode || selectedNode.trashed) return;
    setFeedbackError(null);
    const defaultDest = allFolders.find((f) => f.id !== selectedNode.id && f.id !== selectedNode.parentId);
    setMoveTargetId(defaultDest ? (defaultDest.id ?? '__ROOT__') : '__ROOT__');
    setModal({ kind: 'move', nodeId: selectedNode.id, currentName: selectedNode.name });
  }

  function handleModalSubmit() {
    if (!modal) return;
    setFeedbackError(null);

    if (modal.kind === 'new_folder' || modal.kind === 'new_file') {
      const nodeType = modal.kind === 'new_folder' ? 'folder' : 'file';
      const newId = `${nodeType}_${Date.now()}_${idCounterRef.current++}`;
      const res = createNode(fs, nodeType, inputValue, currentFolderId, newId);
      if (!res.ok) {
        setFeedbackError(res.error || 'Could not create item.');
        logEvent('error', inputValue || nodeType, res.error || 'Invalid name', true);
        return;
      }
      setFs(res.fs);
      setSelectedId(res.node!.id);
      logEvent(
        nodeType === 'folder' ? 'create_folder' : 'create_file',
        res.node!.name,
        `Created inside ${currentPath}`,
      );
      setModal(null);
      return;
    }

    if (modal.kind === 'rename') {
      const res = renameNode(fs, modal.nodeId, inputValue);
      if (!res.ok) {
        setFeedbackError(res.error || 'Could not rename item.');
        logEvent('error', inputValue, res.error || 'Rename failed', true);
        return;
      }
      setFs(res.fs);
      logEvent('rename', res.node!.name, `Renamed from "${modal.currentName}"`);
      setModal(null);
      return;
    }

    if (modal.kind === 'move') {
      const destId = moveTargetId === '__ROOT__' ? null : moveTargetId;
      const res = moveNode(fs, modal.nodeId, destId);
      if (!res.ok) {
        setFeedbackError(res.error || 'Could not move item.');
        logEvent('error', modal.currentName, res.error || 'Move failed', true);
        return;
      }
      const destPath = getNodePath(res.fs, destId);
      setFs(res.fs);
      logEvent('move', res.node!.name, `Moved into ${destPath}`);
      setModal(null);
    }
  }

  function handleDeleteSelected() {
    if (!selectedNode || selectedNode.trashed) return;
    const res = deleteNodeToTrash(fs, selectedNode.id);
    if (!res.ok) {
      setFeedbackError(res.error || 'Delete failed.');
      return;
    }
    setFs(res.fs);
    setSelectedId(null);
    logEvent('delete', selectedNode.name, 'Moved to Recycle Bin');
  }

  function handleRestore(nodeId: string, name: string) {
    const res = restoreNodeFromTrash(fs, nodeId);
    if (!res.ok) {
      setFeedbackError(res.error || 'Restore failed.');
      return;
    }
    setFs(res.fs);
    logEvent('restore', name, 'Restored from Recycle Bin');
  }

  function handleHint() {
    const list = challenge.hints[language] || challenge.hints.en;
    const idx = Math.min(hintsUsed, list.length - 1);
    setActiveHint(list[idx]);
    setHintsUsed((h) => h + 1);
  }

  async function handleEvaluate() {
    setEvaluating(true);
    setFeedbackError(null);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const prevBest = previousAssessments
      .filter((a) => a.challengeId === challenge.id)
      .reduce<number | null>((best, a) => (best === null || a.score > best ? a.score : best), null);

    const evaluation = evaluateChallenge(challenge, fs, events, {
      language,
      hintsUsed,
      attempts,
      durationSeconds,
      previousBestScore: prevBest,
      rubric: {
        passingScoreThreshold: settings.passingScoreThreshold,
        errorPenaltyPoints: settings.errorPenaltyPoints,
        hintPenaltyPoints: settings.hintPenaltyPoints,
      },
    });

    let aiSummary =
      evaluation.status === 'Completed'
        ? language === 'bn'
          ? `চমৎকার! আপনি সব ${evaluation.totalSteps}টি ধাপ সঠিকভাবে সম্পন্ন করেছেন। আপনার নির্ভুলতা ${evaluation.accuracy}%।`
          : language === 'hi'
            ? `बहुत बढ़िया! आपने सभी ${evaluation.totalSteps} चरण सही ढंग से पूरे किए। आपकी सटीकता ${evaluation.accuracy}% रही।`
            : `Well done. All ${evaluation.totalSteps} steps verified accurately with ${evaluation.accuracy}% task accuracy.`
        : language === 'bn'
          ? `${evaluation.totalSteps}টির মধ্যে ${evaluation.stepsCompleted}টি ধাপ সম্পন্ন হয়েছে। নিচের ভুলগুলো সংশোধন করে আবার চেষ্টা করুন।`
          : language === 'hi'
            ? `${evaluation.totalSteps} में से ${evaluation.stepsCompleted} चरण पूरे हुए। नीचे दिए गए सुझाव देखकर फिर से प्रयास करें।`
            : `Completed ${evaluation.stepsCompleted} of ${evaluation.totalSteps} verified steps. Review the missed items below and retry to reach mastery.`;

    let strengths = evaluation.completedStepLabels.slice(0, 3);
    let improvements = evaluation.mistakes.slice(0, 3).map((m) => m.correction);
    let nextPractice =
      evaluation.status === 'Completed'
        ? 'Try the next difficulty challenge in the Practice Lab.'
        : 'Fix the missed steps above and re-run Evaluate Challenge.';
    let aiGenerated = false;
    let aiNotice: string | undefined;

    try {
      const resp = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          challengeTitle: challenge.title[language] || challenge.title.en,
          score: evaluation.score,
          accuracy: evaluation.accuracy,
          stepsCompleted: evaluation.stepsCompleted,
          totalSteps: evaluation.totalSteps,
          errorCount: evaluation.errorCount,
          status: evaluation.status,
          completedStepLabels: evaluation.completedStepLabels,
          missedStepLabels: evaluation.missedStepLabels,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.aiGenerated) {
        aiSummary = data.summary || aiSummary;
        strengths = data.strengths?.length ? data.strengths : strengths;
        improvements = data.improvements?.length ? data.improvements : improvements;
        nextPractice = data.nextPractice || nextPractice;
        aiGenerated = true;
      } else {
        aiNotice = data.error || 'AI coaching unavailable; verified deterministic feedback shown.';
      }
    } catch {
      aiNotice = 'AI coaching service unreachable; verified deterministic feedback shown.';
    }

    let savedToCloud = false;
    if (profile) {
      try {
        await savePracticeSessionRecord({
          learnerId: profile.id,
          learnerName: profile.name,
          challengeId: challenge.id,
          challengeTitle: challenge.title.en,
          language,
          completionStatus: evaluation.status === 'Completed' ? 'completed' : 'needs_review',
          actionsCount: events.length,
          errorCount: evaluation.errorCount,
          hintsUsed,
          attempts,
          durationSeconds,
          actionLog: events.slice(0, 30).map((e) => ({
            action: e.action,
            targetName: e.targetName,
            detail: e.detail,
            isError: e.isError,
          })),
        });
        const saved = await saveAssessmentRecord({
          learnerId: profile.id,
          learnerName: profile.name,
          challengeId: challenge.id,
          challengeTitle: challenge.title.en,
          category: challenge.category,
          language,
          score: evaluation.score,
          accuracy: evaluation.accuracy,
          stepsCompleted: evaluation.stepsCompleted,
          totalSteps: evaluation.totalSteps,
          errorCount: evaluation.errorCount,
          attempts,
          hintsUsed,
          durationSeconds,
          status: evaluation.status,
          aiGenerated,
          dimensions: evaluation.dimensions,
          mistakes: evaluation.mistakes,
          completedStepLabels: evaluation.completedStepLabels,
          feedback: aiSummary,
          strengths,
          improvements,
          nextPractice,
        });
        await upsertLearningProgress({
          learnerId: profile.id,
          courseId: challenge.courseId,
          courseTitle: 'Organizing Files, Folders & Extensions',
          category: challenge.category,
          completionPercentage: evaluation.status === 'Completed' ? 100 : Math.max(30, evaluation.dimensions.stepCompletion),
          lessonsCompleted: evaluation.status === 'Completed' ? 1 : 0,
          bestScore: evaluation.score,
          competencyLevel: getCompetencyLevel(evaluation.score),
        });
        onAssessmentSaved(saved);
        onSessionSaved();
        savedToCloud = true;
      } catch (err) {
        console.error('Could not save assessment:', err);
        aiNotice = 'Evaluation completed locally, but saving to database failed.';
      }
    }

    setLastReport({
      evaluation,
      aiSummary,
      strengths,
      improvements,
      nextPractice,
      aiGenerated,
      aiNotice,
      savedToCloud,
    });
    setEvaluating(false);
  }

  return (
    <div className="space-y-6">
      {/* Header + Challenge switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#1F283B]">
        <div>
          <div className="text-xs text-cyan-400 mb-1">
            Isolated Virtual Filesystem · {challenge.difficulty} · {challenge.estimatedMinutes} min
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">
            {challenge.title[language] || challenge.title.en}
          </h1>
          <p className="text-sm text-[#9AA7BD] mt-1 max-w-2xl">
            {challenge.summary[language] || challenge.summary.en}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0F1420] border border-[#1F283B] rounded-lg self-start">
          {INITIAL_CHALLENGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchChallenge(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                item.id === challenge.id
                  ? 'bg-[#1D263B] text-white'
                  : 'text-[#9AA7BD] hover:text-white'
              }`}
            >
              {item.difficulty}
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Zone Simulation Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left/Center Virtual Desktop OS Stage (8 cols) */}
        <section
          aria-label="Simulated computer file manager"
          className="xl:col-span-8 bg-[#0F1420] border border-[#243047] rounded-xl overflow-hidden flex flex-col"
        >
          {/* OS Window Chrome & Action Toolbar */}
          <div className="bg-[#121826] border-b border-[#1F283B] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={viewingTrash}
                onClick={openNewFolder}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A2338] hover:bg-[#23304D] disabled:opacity-40 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderPlus className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                {copy.newFolder}
              </button>
              <button
                type="button"
                disabled={viewingTrash}
                onClick={openNewFile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A2338] hover:bg-[#23304D] disabled:opacity-40 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
                {copy.newFile}
              </button>
              <button
                type="button"
                disabled={!selectedNode || Boolean(selectedNode.trashed)}
                onClick={openRename}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A2338] hover:bg-[#23304D] disabled:opacity-35 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                {copy.rename}
              </button>
              <button
                type="button"
                disabled={!selectedNode || Boolean(selectedNode.trashed)}
                onClick={openMove}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A2338] hover:bg-[#23304D] disabled:opacity-35 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderInput className="w-3.5 h-3.5" aria-hidden="true" />
                {copy.move}
              </button>
              <button
                type="button"
                disabled={!selectedNode || Boolean(selectedNode.trashed)}
                onClick={handleDeleteSelected}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A2338] hover:bg-rose-500/20 disabled:opacity-35 text-rose-300 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                {copy.delete}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setViewingTrash((v) => !v);
                setSelectedId(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                viewingTrash
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-[#9AA7BD] hover:text-white hover:bg-[#1A2338]'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {copy.trash}
            </button>
          </div>

          {/* Breadcrumb path bar */}
          <div className="bg-[#0D121D] border-b border-[#1F283B] px-4 py-2 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0">
              {breadcrumbs.map((crumb, idx) => (
                <div key={`${crumb.id ?? 'root'}_${idx}`} className="flex items-center gap-1 shrink-0">
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#4E5C76]" aria-hidden="true" />}
                  <button
                    type="button"
                    onClick={() => {
                      if (viewingTrash) setViewingTrash(false);
                      setCurrentFolderId(crumb.id);
                      setSelectedId(null);
                    }}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#182135] cursor-pointer ${
                      idx === breadcrumbs.length - 1 ? 'text-white font-medium' : 'text-[#9AA7BD]'
                    }`}
                  >
                    {idx === 0 && !viewingTrash && <Home className="w-3 h-3" aria-hidden="true" />}
                    {crumb.name}
                  </button>
                </div>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#6F7E98] hidden sm:inline shrink-0">{currentPath}</span>
          </div>

          {/* Error banner */}
          {feedbackError && (
            <div className="px-4 py-2.5 bg-rose-500/12 border-b border-rose-500/30 flex items-center justify-between gap-2 text-xs text-rose-300" role="alert">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {feedbackError}
              </span>
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setFeedbackError(null)}
                className="text-rose-200 hover:text-white cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {/* Simulated Desktop Wallpaper Canvas */}
          <div className="relative min-h-[460px] p-5 overflow-hidden">
            <img
              src={DESKTOP_WALLPAPER}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
            />
            <div className="absolute inset-0 bg-[#090C12]/35 pointer-events-none" />

            <div className="relative z-10">
              {visibleItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Folder className="w-10 h-10 text-[#6F7E98] mb-3" aria-hidden="true" />
                  <div className="text-sm font-medium text-[#DCE4F2]">
                    {viewingTrash ? 'Recycle Bin is empty' : 'This folder is empty'}
                  </div>
                  <p className="text-xs text-[#9AA7BD] mt-1">
                    {viewingTrash
                      ? 'Deleted files appear here and can be restored anytime.'
                      : 'Use New Folder or New File above to create items here.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {visibleItems.map((node) => {
                    const isSelected = selectedId === node.id;
                    return (
                      <div key={node.id} className="relative">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(node.id);
                            logEvent('select', node.name, `Selected ${node.type}`);
                          }}
                          onDoubleClick={() => {
                            if (node.type === 'folder' && !node.trashed) {
                              setCurrentFolderId(node.id);
                              setSelectedId(null);
                              logEvent('navigate', node.name, `Opened folder ${getNodePath(fs, node.id)}`);
                            }
                          }}
                          aria-label={`${node.type === 'folder' ? 'Folder' : 'File'} ${node.name}${isSelected ? ', selected' : ''}`}
                          className={`w-full flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-colors cursor-pointer min-h-[112px] ${
                            isSelected
                              ? 'bg-violet-600/25 border-violet-400 text-white'
                              : 'bg-[#0F1420]/82 border-[#26324B]/85 text-[#EDF1F7] hover:bg-[#172033]/92'
                          }`}
                        >
                          {node.type === 'folder' ? (
                            <Folder className="w-8 h-8 text-cyan-400 mb-2" aria-hidden="true" />
                          ) : (
                            <FileText className="w-8 h-8 text-violet-300 mb-2" aria-hidden="true" />
                          )}
                          <span className="text-xs font-medium break-all line-clamp-2">{node.name}</span>
                          <span className="text-[10px] text-[#9AA7BD] mt-1">
                            {node.type === 'folder' ? 'Folder' : 'File'}
                          </span>
                        </button>

                        {node.type === 'folder' && !node.trashed && isSelected && (
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentFolderId(node.id);
                              setSelectedId(null);
                              logEvent('navigate', node.name, `Opened folder ${getNodePath(fs, node.id)}`);
                            }}
                            className="mt-1.5 w-full py-1 text-[11px] font-medium bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 rounded-md cursor-pointer"
                          >
                            Open folder
                          </button>
                        )}

                        {node.trashed && (
                          <button
                            type="button"
                            onClick={() => handleRestore(node.id, node.name)}
                            className="mt-1.5 w-full inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 rounded-md cursor-pointer"
                          >
                            <Undo2 className="w-3 h-3" aria-hidden="true" />
                            {copy.restore}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Inline footer action bar */}
          <div className="bg-[#0C1019] border-t border-[#1F283B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9AA7BD]">
            <span>
              {selectedNode ? `Selected: ${selectedNode.name}` : 'Click to select · Double-click folder to open'}
            </span>
            <span className="font-mono tabular-nums">
              {liveEval.stepsCompleted}/{liveEval.totalSteps} requirements verified · {events.length} actions
            </span>
          </div>
        </section>

        {/* Right Instructions & Controls Deck (4 cols) */}
        <aside className="xl:col-span-4 space-y-5">
          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold text-white">Task Checklist</h2>
              <span className="font-mono text-xs text-cyan-400 tabular-nums">
                {liveEval.stepsCompleted}/{liveEval.totalSteps}
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full bg-[#192235] rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-200"
                style={{
                  width: `${liveEval.totalSteps ? Math.round((liveEval.stepsCompleted / liveEval.totalSteps) * 100) : 0}%`,
                }}
              />
            </div>

            <ol className="space-y-3 mb-5">
              {(challenge.instructions[language] || challenge.instructions.en).map((text, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#DCE4F2] leading-relaxed">
                  <span className="font-mono text-[#6F7E98] tabular-nums shrink-0 mt-0.5">0{idx + 1}.</span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            {/* Verified rules live status */}
            <div className="pt-4 border-t border-[#1F283B] space-y-2 mb-5">
              <div className="text-[11px] font-medium text-[#6F7E98]">Verified System Checks</div>
              {liveEval.stepStatuses.map((step) => (
                <div key={step.index} className="flex items-start gap-2 text-xs">
                  {step.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[#4E5C76] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span className={step.passed ? 'text-emerald-200' : 'text-[#9AA7BD]'}>{step.label}</span>
                </div>
              ))}
            </div>

            {activeHint && (
              <div className="mb-4 p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-100 leading-relaxed">
                <strong className="font-semibold text-cyan-300">Hint: </strong>
                {activeHint}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={evaluating}
                onClick={handleEvaluate}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white rounded-lg transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {evaluating ? 'Evaluating...' : copy.evaluateBtn}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleHint}
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-[#141B2B] hover:bg-[#1C253A] text-white border border-[#26324B] rounded-lg cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  {copy.hintBtn} ({hintsUsed})
                </button>
                <button
                  type="button"
                  onClick={() => resetChallenge()}
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-[#141B2B] hover:bg-[#1C253A] text-[#DCE4F2] border border-[#26324B] rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  {copy.resetBtn}
                </button>
              </div>
            </div>
          </div>

          {/* Recorded Event Stream */}
          <div className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Action Log</h3>
              <span className="font-mono text-xs text-[#6F7E98] tabular-nums">{events.length} events</span>
            </div>
            {events.length === 0 ? (
              <p className="text-xs text-[#6F7E98]">Actions performed inside the virtual desktop are recorded here.</p>
            ) : (
              <ul className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {events.slice(0, 12).map((ev) => (
                  <li key={ev.id} className="text-xs flex items-start justify-between gap-2 pb-1.5 border-b border-[#1F283B]/50 last:border-b-0">
                    <span className={ev.isError ? 'text-rose-300' : 'text-[#DCE4F2]'}>
                      {ev.detail} ({ev.targetName})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      {/* Detailed Evaluation Report Card */}
      {lastReport && (
        <section
          aria-label="Evaluation report"
          className="bg-[#0F1420] border border-[#26324B] rounded-xl p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F283B]">
            <div>
              <div className="text-xs text-[#6F7E98] mb-1">
                {lastReport.savedToCloud ? 'Saved to your account' : 'Sandbox report (sign in to save permanently)'} ·{' '}
                {lastReport.aiGenerated ? 'AI-coached feedback' : 'Deterministic rule feedback'}
              </div>
              <h2 className="font-display text-2xl font-semibold text-white">
                {lastReport.evaluation.status}: {lastReport.evaluation.score}/100
              </h2>
            </div>

            {!profile && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer self-start sm:self-auto"
              >
                Sign in to save results
              </button>
            )}
          </div>

          {lastReport.aiNotice && (
            <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-4 py-2.5">
              {lastReport.aiNotice}
            </div>
          )}

          {/* 6 Dimension Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Task Accuracy', val: lastReport.evaluation.dimensions.taskAccuracy },
              { label: 'Step Completion', val: lastReport.evaluation.dimensions.stepCompletion },
              { label: 'Concept Score', val: lastReport.evaluation.dimensions.conceptUnderstanding },
              { label: 'Error Control', val: lastReport.evaluation.dimensions.errorFrequency },
              { label: 'Independence', val: lastReport.evaluation.dimensions.independence },
              { label: 'Improvement', val: lastReport.evaluation.dimensions.improvement },
            ].map((d) => (
              <div key={d.label} className="bg-[#090C12] border border-[#1F283B] rounded-lg p-3.5">
                <div className="text-[11px] text-[#6F7E98] mb-1">{d.label}</div>
                <div className="font-mono text-lg font-semibold text-cyan-400 tabular-nums">{d.val}%</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Summary Feedback</h3>
              <p className="text-sm text-[#DCE4F2] leading-relaxed mb-4">{lastReport.aiSummary}</p>

              {lastReport.strengths.length > 0 && (
                <>
                  <h4 className="text-xs font-semibold text-emerald-300 mb-2">Verified Strengths</h4>
                  <ul className="space-y-1.5 text-xs text-[#9AA7BD] mb-4">
                    {lastReport.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </>
              )}

              <div className="text-xs text-[#9AA7BD]">
                <strong className="text-white">Recommended next: </strong>
                {lastReport.nextPractice}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-2">
                Mistake Detection ({lastReport.evaluation.mistakes.length})
              </h3>
              {lastReport.evaluation.mistakes.length === 0 ? (
                <div className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-4">
                  Zero missed steps and zero operation errors. Every requirement passed verification.
                </div>
              ) : (
                <ul className="space-y-3">
                  {lastReport.evaluation.mistakes.slice(0, 5).map((m, idx) => (
                    <li key={idx} className="bg-[#090C12] border border-[#1F283B] rounded-lg p-3.5 text-xs">
                      <div className="font-medium text-rose-300 mb-1">{m.stepTitle}</div>
                      <div className="text-[#9AA7BD] mb-1">{m.reason}</div>
                      <div className="text-cyan-300">Correction: {m.correction}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Modal for Create / Rename / Move */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="File manager action"
        >
          <div className="w-full max-w-sm bg-[#0F1420] border border-[#26324B] rounded-xl p-6">
            <h3 className="font-display text-lg font-semibold text-white mb-4">
              {modal.kind === 'new_folder'
                ? 'Create New Folder'
                : modal.kind === 'new_file'
                  ? 'Create New Text File'
                  : modal.kind === 'rename'
                    ? `Rename "${modal.currentName}"`
                    : `Move "${modal.currentName}"`}
            </h3>

            {modal.kind === 'move' ? (
              <div>
                <label htmlFor="move-dest" className="block text-xs text-[#9AA7BD] mb-1.5">
                  Destination folder
                </label>
                <select
                  id="move-dest"
                  value={moveTargetId}
                  onChange={(e) => setMoveTargetId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                >
                  {allFolders
                    .filter((f) => f.id !== modal.nodeId)
                    .map((f) => (
                      <option key={f.id ?? '__ROOT__'} value={f.id ?? '__ROOT__'}>
                        {f.path}
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="fs-item-name" className="block text-xs text-[#9AA7BD] mb-1.5">
                  {modal.kind === 'new_folder' ? 'Folder name' : 'File name'}
                </label>
                <input
                  id="fs-item-name"
                  type="text"
                  autoFocus
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleModalSubmit();
                  }}
                  placeholder={modal.kind === 'new_folder' ? 'e.g. My Documents' : 'e.g. Introduction'}
                  className="w-full px-3 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            )}

            {feedbackError && (
              <p className="text-xs text-rose-400 mt-2.5" role="alert">
                {feedbackError}
              </p>
            )}

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setModal(null);
                  setFeedbackError(null);
                }}
                className="px-4 py-2 text-xs font-medium text-[#9AA7BD] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleModalSubmit}
                className="px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
