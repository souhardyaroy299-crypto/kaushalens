export type LanguageCode = 'en' | 'bn' | 'hi';

export type UserRole = 'super_admin' | 'instructor' | 'learner';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type CompetencyLevel = 'Novice' | 'Developing' | 'Proficient' | 'Master';

export type NavSection =
  | 'landing'
  | 'dashboard'
  | 'ai_teacher'
  | 'skill_library'
  | 'practice_lab'
  | 'assessments'
  | 'my_results'
  | 'learning_history'
  | 'profile'
  | 'instructor'
  | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  requestedRole?: 'instructor' | 'learner';
  preferredLanguage: LanguageCode;
  approvalStatus: ApprovalStatus;
  bio?: string;
  photoUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  lastActiveAt?: unknown;
}

export interface LocalizedText {
  en: string;
  bn: string;
  hi: string;
}

export interface LessonData {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  contentEn: string;
  contentBn: string;
  contentHi: string;
  sequence: number;
  estimatedMinutes: number;
  published: boolean;
}

export interface CourseData {
  id: string;
  title: string;
  titleLocalized?: LocalizedText;
  description: string;
  descriptionLocalized?: LocalizedText;
  category: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  objectives: string[];
  prerequisites: string[];
  published: boolean;
  sequence: number;
  lessons?: LessonData[];
  challengeId?: string;
}

export type FsNodeType = 'folder' | 'file';

export interface FsNode {
  id: string;
  name: string;
  type: FsNodeType;
  parentId: string | null;
  content?: string;
  trashed?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface VirtualFS {
  nodes: Record<string, FsNode>;
}

export interface FsActionEvent {
  id: string;
  action:
    | 'create_folder'
    | 'create_file'
    | 'rename'
    | 'move'
    | 'delete'
    | 'restore'
    | 'navigate'
    | 'select'
    | 'error';
  targetName: string;
  detail: string;
  timestamp: number;
  isError?: boolean;
}

export type StepCheckRule =
  | { type: 'folder_exists'; path: string; label: LocalizedText; concept: string }
  | { type: 'file_exists'; path: string; label: LocalizedText; concept: string }
  | { type: 'node_moved'; actionType: 'move'; targetNameIncludes: string; destinationPath: string; label: LocalizedText; concept: string }
  | { type: 'node_renamed'; finalPath: string; label: LocalizedText; concept: string }
  | { type: 'node_trashed'; name: string; label: LocalizedText; concept: string }
  | { type: 'node_not_in_root'; name: string; label: LocalizedText; concept: string };

export interface PracticeChallenge {
  id: string;
  courseId: string;
  lessonId: string;
  category: string;
  difficulty: DifficultyLevel;
  title: LocalizedText;
  summary: LocalizedText;
  instructions: {
    en: string[];
    bn: string[];
    hi: string[];
  };
  hints: {
    en: string[];
    bn: string[];
    hi: string[];
  };
  initialNodes: Omit<FsNode, 'createdAt' | 'updatedAt'>[];
  steps: StepCheckRule[];
  estimatedMinutes: number;
}

export interface EvaluationMistake {
  stepTitle: string;
  reason: string;
  correction: string;
  severity: 'missing' | 'operation_error';
}

export interface AssessmentDimensions {
  taskAccuracy: number;
  stepCompletion: number;
  conceptUnderstanding: number;
  errorFrequency: number;
  independence: number;
  improvement: number;
}

export interface EvaluationResult {
  score: number;
  accuracy: number;
  stepsCompleted: number;
  totalSteps: number;
  errorCount: number;
  hintsUsed: number;
  attempts: number;
  durationSeconds: number;
  status: 'Completed' | 'Needs Improvement';
  dimensions: AssessmentDimensions;
  completedStepLabels: string[];
  missedStepLabels: string[];
  mistakes: EvaluationMistake[];
  stepStatuses: Array<{
    index: number;
    label: string;
    passed: boolean;
    concept: string;
  }>;
}

export interface AssessmentRecord {
  id: string;
  learnerId: string;
  learnerName: string;
  challengeId: string;
  challengeTitle: string;
  category: string;
  language: LanguageCode;
  score: number;
  accuracy: number;
  stepsCompleted: number;
  totalSteps: number;
  errorCount: number;
  attempts: number;
  hintsUsed: number;
  durationSeconds?: number;
  status: 'Completed' | 'Needs Improvement';
  aiGenerated?: boolean;
  dimensions?: AssessmentDimensions;
  mistakes?: EvaluationMistake[];
  completedStepLabels?: string[];
  feedback: string;
  strengths?: string[];
  improvements?: string[];
  nextPractice?: string;
  createdAt?: unknown;
}

export interface LearningProgressRecord {
  id: string;
  learnerId: string;
  courseId: string;
  courseTitle: string;
  category: string;
  completionPercentage: number;
  lessonsCompleted: number;
  bestScore: number;
  competencyLevel: CompetencyLevel;
  updatedAt?: unknown;
}

export interface PracticeSessionRecord {
  id: string;
  learnerId: string;
  learnerName: string;
  challengeId: string;
  challengeTitle: string;
  language: LanguageCode;
  completionStatus: 'in_progress' | 'completed' | 'needs_review';
  actionsCount: number;
  errorCount: number;
  hintsUsed: number;
  attempts: number;
  durationSeconds: number;
  actionLog?: Array<{ action: string; targetName: string; detail: string; isError?: boolean }>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InstructorAssignmentRecord {
  id: string;
  instructorId: string;
  learnerId: string;
  learnerName: string;
  learnerLanguage: LanguageCode;
  assignedBy: string;
  createdAt?: unknown;
}

export interface InstructorNoteRecord {
  id: string;
  instructorId: string;
  instructorName: string;
  learnerId: string;
  note: string;
  createdAt?: unknown;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  aiGenerated?: boolean;
  fallbackNotice?: string;
}

export interface AIConversationRecord {
  id: string;
  learnerId: string;
  title: string;
  language: LanguageCode;
  messages: ChatMessage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlatformSettings {
  id: string;
  requireApprovalForCloud: boolean;
  allowPublicPracticeLab: boolean;
  passingScoreThreshold: number;
  errorPenaltyPoints: number;
  hintPenaltyPoints: number;
  defaultLanguage: LanguageCode;
  updatedBy?: string;
  updatedAt?: unknown;
}
