import type {
  CompetencyLevel,
  EvaluationMistake,
  EvaluationResult,
  FsActionEvent,
  LanguageCode,
  PracticeChallenge,
  StepCheckRule,
  VirtualFS,
} from '../types';
import { findNodeByPath, getNodePath, normalizePath } from './filesystem';

export interface RubricWeights {
  passingScoreThreshold: number;
  errorPenaltyPoints: number;
  hintPenaltyPoints: number;
}

export const DEFAULT_RUBRIC: RubricWeights = {
  passingScoreThreshold: 70,
  errorPenaltyPoints: 4,
  hintPenaltyPoints: 5,
};

function evaluateRule(
  rule: StepCheckRule,
  fs: VirtualFS,
  events: FsActionEvent[],
): boolean {
  switch (rule.type) {
    case 'folder_exists': {
      const node = findNodeByPath(fs, rule.path, true);
      return Boolean(node && node.type === 'folder' && !node.trashed);
    }
    case 'file_exists': {
      const node = findNodeByPath(fs, rule.path, true);
      return Boolean(node && node.type === 'file' && !node.trashed);
    }
    case 'node_renamed': {
      const node = findNodeByPath(fs, rule.finalPath, true);
      return Boolean(node && node.type === 'file' && !node.trashed);
    }
    case 'node_moved': {
      const expectedDir = normalizePath(rule.destinationPath).toLowerCase();
      const targetLower = rule.targetNameIncludes.toLowerCase();
      const inFsNow = Object.values(fs.nodes).some((node) => {
        if (node.trashed || node.type !== 'file') return false;
        const parentPath = normalizePath(getNodePath(fs, node.parentId)).toLowerCase();
        return (
          parentPath === expectedDir &&
          node.name.toLowerCase().includes(targetLower)
        );
      });
      if (inFsNow) return true;
      return events.some(
        (ev) =>
          ev.action === 'move' &&
          !ev.isError &&
          ev.targetName.toLowerCase().includes(targetLower) &&
          ev.detail.toLowerCase().includes(expectedDir),
      );
    }
    case 'node_trashed': {
      const targetLower = rule.name.toLowerCase();
      return Object.values(fs.nodes).some(
        (node) => node.trashed && node.name.toLowerCase() === targetLower,
      );
    }
    case 'node_not_in_root': {
      const targetLower = rule.name.toLowerCase();
      const stillInRoot = Object.values(fs.nodes).some(
        (node) =>
          !node.trashed &&
          node.parentId === null &&
          node.name.toLowerCase() === targetLower,
      );
      return !stillInRoot;
    }
  }
}

export function getCompetencyLevel(score: number): CompetencyLevel {
  if (score >= 90) return 'Master';
  if (score >= 75) return 'Proficient';
  if (score >= 55) return 'Developing';
  return 'Novice';
}

export function evaluateChallenge(
  challenge: PracticeChallenge,
  fs: VirtualFS,
  events: FsActionEvent[],
  options: {
    language: LanguageCode;
    hintsUsed: number;
    attempts: number;
    durationSeconds: number;
    previousBestScore?: number | null;
    rubric?: Partial<RubricWeights>;
  },
): EvaluationResult {
  const rubric: RubricWeights = {
    ...DEFAULT_RUBRIC,
    ...options.rubric,
  };

  const lang = options.language;
  const totalSteps = challenge.steps.length;
  const stepStatuses: EvaluationResult['stepStatuses'] = [];
  const completedStepLabels: string[] = [];
  const missedStepLabels: string[] = [];
  const mistakes: EvaluationMistake[] = [];

  challenge.steps.forEach((rule, index) => {
    const label = rule.label[lang] || rule.label.en;
    const passed = evaluateRule(rule, fs, events);
    stepStatuses.push({ index, label, passed, concept: rule.concept });
    if (passed) {
      completedStepLabels.push(label);
    } else {
      missedStepLabels.push(label);
      mistakes.push({
        stepTitle: label,
        reason: getMistakeReason(rule, lang),
        correction: getCorrectionTip(rule, lang),
        severity: 'missing',
      });
    }
  });

  const errorEvents = events.filter((e) => e.isError || e.action === 'error');
  const errorCount = errorEvents.length;

  for (const errEv of errorEvents.slice(0, 5)) {
    mistakes.push({
      stepTitle: errEv.targetName || 'Operation error',
      reason: errEv.detail,
      correction:
        lang === 'bn'
          ? 'কাজটি করার আগে ফোল্ডারের নাম ও লক্ষ্য অবস্থানটি আবার দেখে নিন।'
          : lang === 'hi'
            ? 'क्रिया करने से पहले फ़ोल्डर का नाम और गंतव्य स्थान दोबारा जांचें।'
            : 'Double-check the item name, destination folder, and file extension before repeating the action.',
      severity: 'operation_error',
    });
  }

  const stepsCompleted = completedStepLabels.length;
  const completionRatio = totalSteps > 0 ? stepsCompleted / totalSteps : 0;

  const taskAccuracyRaw = completionRatio * 100 - errorCount * rubric.errorPenaltyPoints;
  const taskAccuracy = Math.max(0, Math.min(100, Math.round(taskAccuracyRaw)));

  const stepCompletion = Math.round(completionRatio * 100);

  const uniqueConcepts = new Set(stepStatuses.map((s) => s.concept));
  const passedConcepts = new Set(stepStatuses.filter((s) => s.passed).map((s) => s.concept));
  const conceptUnderstanding = uniqueConcepts.size
    ? Math.round((passedConcepts.size / uniqueConcepts.size) * 100)
    : 100;

  const errorFrequency = Math.max(0, Math.min(100, Math.round(100 - errorCount * 15)));
  const independence = Math.max(
    0,
    Math.min(100, Math.round(100 - options.hintsUsed * rubric.hintPenaltyPoints * 4)),
  );

  const currentCompositeBeforeImprovement =
    taskAccuracy * 0.35 +
    stepCompletion * 0.3 +
    conceptUnderstanding * 0.15 +
    errorFrequency * 0.1 +
    independence * 0.1;

  let improvement = 80;
  if (options.previousBestScore !== undefined && options.previousBestScore !== null) {
    const delta = Math.round(currentCompositeBeforeImprovement - options.previousBestScore);
    improvement = Math.max(0, Math.min(100, 75 + delta));
  } else if (options.attempts === 1 && stepsCompleted === totalSteps && errorCount === 0) {
    improvement = 100;
  }

  const weightedScore =
    taskAccuracy * 0.3 +
    stepCompletion * 0.25 +
    conceptUnderstanding * 0.15 +
    errorFrequency * 0.1 +
    independence * 0.1 +
    improvement * 0.1;

  const score = Math.max(0, Math.min(100, Math.round(weightedScore)));
  const status: EvaluationResult['status'] =
    stepsCompleted === totalSteps && score >= rubric.passingScoreThreshold
      ? 'Completed'
      : 'Needs Improvement';

  return {
    score,
    accuracy: taskAccuracy,
    stepsCompleted,
    totalSteps,
    errorCount,
    hintsUsed: options.hintsUsed,
    attempts: options.attempts,
    durationSeconds: Math.max(1, Math.round(options.durationSeconds)),
    status,
    dimensions: {
      taskAccuracy,
      stepCompletion,
      conceptUnderstanding,
      errorFrequency,
      independence,
      improvement,
    },
    completedStepLabels,
    missedStepLabels,
    mistakes,
    stepStatuses,
  };
}

function getMistakeReason(rule: StepCheckRule, lang: LanguageCode): string {
  if (rule.type === 'folder_exists') {
    if (lang === 'bn') return `প্রত্যাশিত ফোল্ডার "${rule.path}" পাওয়া যায়নি।`;
    if (lang === 'hi') return `अपेक्षित फ़ोल्डर "${rule.path}" नहीं मिला।`;
    return `Expected folder "${rule.path}" was not found in the active workspace.`;
  }
  if (rule.type === 'file_exists' || rule.type === 'node_renamed') {
    const path = rule.type === 'file_exists' ? rule.path : rule.finalPath;
    if (lang === 'bn') return `ফাইল "${path}" সঠিক নামে বা সঠিক স্থানে নেই।`;
    if (lang === 'hi') return `फ़ाइल "${path}" सही नाम या सही स्थान पर नहीं है।`;
    return `File "${path}" is missing, renamed differently, or placed inside another directory.`;
  }
  if (rule.type === 'node_moved') {
    if (lang === 'bn') return `"${rule.targetNameIncludes}" ফাইলটি "${rule.destinationPath}" ফোল্ডারে সরানো হয়নি।`;
    if (lang === 'hi') return `"${rule.targetNameIncludes}" फ़ाइल को "${rule.destinationPath}" में नहीं ले जाया गया।`;
    return `The item matching "${rule.targetNameIncludes}" was not moved into "${rule.destinationPath}".`;
  }
  if (rule.type === 'node_trashed') {
    if (lang === 'bn') return `"${rule.name}" রিসাইকেল বিনে পাঠানো হয়নি।`;
    if (lang === 'hi') return `"${rule.name}" को रीसायकल बिन में नहीं भेजा गया।`;
    return `"${rule.name}" is still active and has not been moved to the Recycle Bin.`;
  }
  if (lang === 'bn') return `"${rule.name}" এখনো মূল ডেস্কটপে রয়ে গেছে।`;
  if (lang === 'hi') return `"${rule.name}" अभी भी डेस्कटॉप पर ही है।`;
  return `"${rule.name}" is still sitting on the root Desktop.`;
}

function getCorrectionTip(rule: StepCheckRule, lang: LanguageCode): string {
  if (rule.type === 'folder_exists') {
    const parts = normalizePath(rule.path).split('/').filter(Boolean);
    const folderName = parts[parts.length - 1];
    if (lang === 'bn') return `সঠিক লোকেশনে গিয়ে "নতুন ফোল্ডার" ক্লিক করুন এবং নাম দিন "${folderName}"।`;
    if (lang === 'hi') return `सही स्थान पर जाकर "नया फ़ोल्डर" चुनें और नाम "${folderName}" रखें।`;
    return `Open the parent directory, click "New Folder", and name it "${folderName}".`;
  }
  if (rule.type === 'file_exists' || rule.type === 'node_renamed') {
    const target = rule.type === 'file_exists' ? rule.path : rule.finalPath;
    const parts = normalizePath(target).split('/').filter(Boolean);
    const fileName = parts[parts.length - 1];
    if (lang === 'bn') return `ফাইলটি নির্বাচন করে Rename দিয়ে সঠিক নাম দিন: "${fileName}"।`;
    if (lang === 'hi') return `फ़ाइल चुनकर Rename से सही नाम लिखें: "${fileName}"।`;
    return `Select the file, click Rename, and enter "${fileName}" including the extension.`;
  }
  if (rule.type === 'node_moved') {
    if (lang === 'bn') return `ফাইলটি নির্বাচন করে "সরান" বোতামে চাপ দিন এবং "${rule.destinationPath}" বেছে নিন।`;
    if (lang === 'hi') return `फ़ाइल चुनकर "स्थानांतरित करें" दबाएं और "${rule.destinationPath}" चुनें।`;
    return `Select the file, click "Move To", and choose "${rule.destinationPath}".`;
  }
  if (lang === 'bn') return `"${rule.type === 'node_trashed' ? rule.name : rule.name}" নির্বাচন করে Delete ক্লিক করুন।`;
  if (lang === 'hi') return `"${rule.type === 'node_trashed' ? rule.name : rule.name}" चुनकर Delete पर क्लिक करें।`;
  return `Select "${rule.name}" and move it to the Recycle Bin or a proper subfolder.`;
}
