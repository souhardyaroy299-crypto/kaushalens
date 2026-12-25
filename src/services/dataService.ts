import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AIConversationRecord,
  ApprovalStatus,
  AssessmentRecord,
  ChatMessage,
  CourseData,
  InstructorAssignmentRecord,
  InstructorNoteRecord,
  LanguageCode,
  LearningProgressRecord,
  PlatformSettings,
  PracticeSessionRecord,
  UserProfile,
  UserRole,
} from '../types';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 'global',
  requireApprovalForCloud: true,
  allowPublicPracticeLab: true,
  passingScoreThreshold: 70,
  errorPenaltyPoints: 4,
  hintPenaltyPoints: 5,
  defaultLanguage: 'en',
};

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function fetchPlatformSettings(): Promise<PlatformSettings> {
  try {
    const snap = await getDoc(doc(db, 'platformSettings', 'global'));
    if (!snap.exists()) return DEFAULT_PLATFORM_SETTINGS;
    return snap.data() as PlatformSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'platformSettings/global');
  }
}

export async function savePlatformSettings(
  settings: Omit<PlatformSettings, 'updatedAt'>,
  updatedBy: string,
): Promise<void> {
  const path = 'platformSettings/global';
  try {
    const ref = doc(db, 'platformSettings', 'global');
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        requireApprovalForCloud: settings.requireApprovalForCloud,
        allowPublicPracticeLab: settings.allowPublicPracticeLab,
        passingScoreThreshold: Math.min(95, Math.max(40, Math.round(settings.passingScoreThreshold))),
        errorPenaltyPoints: Math.min(25, Math.max(0, Math.round(settings.errorPenaltyPoints))),
        hintPenaltyPoints: Math.min(20, Math.max(0, Math.round(settings.hintPenaltyPoints))),
        defaultLanguage: settings.defaultLanguage,
        updatedBy: sanitizeId(updatedBy),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: 'global',
        requireApprovalForCloud: settings.requireApprovalForCloud,
        allowPublicPracticeLab: settings.allowPublicPracticeLab,
        passingScoreThreshold: Math.min(95, Math.max(40, Math.round(settings.passingScoreThreshold))),
        errorPenaltyPoints: Math.min(25, Math.max(0, Math.round(settings.errorPenaltyPoints))),
        hintPenaltyPoints: Math.min(20, Math.max(0, Math.round(settings.hintPenaltyPoints))),
        defaultLanguage: settings.defaultLanguage,
        updatedBy: sanitizeId(updatedBy),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserAccess(
  userId: string,
  updates: { approvalStatus?: ApprovalStatus; role?: UserRole },
): Promise<void> {
  const path = `users/${userId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.approvalStatus) payload.approvalStatus = updates.approvalStatus;
    if (updates.role) payload.role = updates.role;
    await updateDoc(doc(db, 'users', userId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOwnProfile(
  userId: string,
  updates: { name: string; preferredLanguage: LanguageCode; bio: string; requestedRole?: 'learner' | 'instructor' },
): Promise<void> {
  const path = `users/${userId}`;
  try {
    const payload: Record<string, unknown> = {
      name: updates.name.trim().slice(0, 100) || 'Learner',
      preferredLanguage: updates.preferredLanguage,
      bio: updates.bio.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    };
    if (updates.requestedRole) payload.requestedRole = updates.requestedRole;
    await updateDoc(doc(db, 'users', userId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveAssessmentRecord(
  record: Omit<AssessmentRecord, 'id' | 'createdAt'>,
): Promise<AssessmentRecord> {
  const id = sanitizeId(`asmt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const path = `assessments/${id}`;
  try {
    const payload = {
      id,
      learnerId: record.learnerId,
      learnerName: record.learnerName.slice(0, 100),
      challengeId: sanitizeId(record.challengeId),
      challengeTitle: record.challengeTitle.slice(0, 160),
      category: record.category.slice(0, 100),
      language: record.language,
      score: Math.min(100, Math.max(0, Math.round(record.score))),
      accuracy: Math.min(100, Math.max(0, Math.round(record.accuracy))),
      stepsCompleted: Math.min(record.totalSteps, Math.max(0, Math.round(record.stepsCompleted))),
      totalSteps: Math.max(1, Math.round(record.totalSteps)),
      errorCount: Math.max(0, Math.round(record.errorCount)),
      attempts: Math.max(1, Math.round(record.attempts)),
      hintsUsed: Math.max(0, Math.round(record.hintsUsed)),
      durationSeconds: Math.max(1, Math.round(record.durationSeconds ?? 1)),
      status: record.status,
      aiGenerated: Boolean(record.aiGenerated),
      ...(record.dimensions ? { dimensions: record.dimensions } : {}),
      mistakes: (record.mistakes ?? []).slice(0, 15),
      completedStepLabels: (record.completedStepLabels ?? []).slice(0, 20),
      feedback: (record.feedback || 'Evaluation recorded.').slice(0, 4000),
      strengths: (record.strengths ?? []).slice(0, 8),
      improvements: (record.improvements ?? []).slice(0, 8),
      nextPractice: (record.nextPractice ?? '').slice(0, 400),
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'assessments', id), payload);
    return { ...payload, createdAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function savePracticeSessionRecord(
  record: Omit<PracticeSessionRecord, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = sanitizeId(`sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const path = `practiceSessions/${id}`;
  try {
    await setDoc(doc(db, 'practiceSessions', id), {
      id,
      learnerId: record.learnerId,
      learnerName: record.learnerName.slice(0, 100),
      challengeId: sanitizeId(record.challengeId),
      challengeTitle: record.challengeTitle.slice(0, 160),
      language: record.language,
      completionStatus: record.completionStatus,
      actionsCount: Math.min(500, Math.max(0, Math.round(record.actionsCount))),
      errorCount: Math.min(200, Math.max(0, Math.round(record.errorCount))),
      hintsUsed: Math.min(50, Math.max(0, Math.round(record.hintsUsed))),
      attempts: Math.min(200, Math.max(1, Math.round(record.attempts))),
      durationSeconds: Math.min(86400, Math.max(0, Math.round(record.durationSeconds))),
      actionLog: (record.actionLog ?? []).slice(-40).map((ev) => ({
        action: String(ev.action).slice(0, 32),
        targetName: String(ev.targetName).slice(0, 80),
        detail: String(ev.detail).slice(0, 160),
        isError: Boolean(ev.isError),
      })),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function upsertLearningProgress(
  record: Omit<LearningProgressRecord, 'id' | 'updatedAt'>,
): Promise<void> {
  const id = sanitizeId(`${record.learnerId}_${record.courseId}`);
  const path = `learningProgress/${id}`;
  try {
    const ref = doc(db, 'learningProgress', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const prev = snap.data() as LearningProgressRecord;
      await updateDoc(ref, {
        completionPercentage: Math.max(prev.completionPercentage, Math.min(100, Math.round(record.completionPercentage))),
        lessonsCompleted: Math.max(prev.lessonsCompleted, Math.round(record.lessonsCompleted)),
        bestScore: Math.max(prev.bestScore, Math.min(100, Math.round(record.bestScore))),
        competencyLevel: record.competencyLevel,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        learnerId: record.learnerId,
        courseId: sanitizeId(record.courseId),
        courseTitle: record.courseTitle.slice(0, 160),
        category: record.category.slice(0, 100),
        completionPercentage: Math.min(100, Math.max(0, Math.round(record.completionPercentage))),
        lessonsCompleted: Math.max(0, Math.round(record.lessonsCompleted)),
        bestScore: Math.min(100, Math.max(0, Math.round(record.bestScore))),
        competencyLevel: record.competencyLevel,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchLearnerAssessments(learnerId: string): Promise<AssessmentRecord[]> {
  try {
    const q = query(
      collection(db, 'assessments'),
      where('learnerId', '==', learnerId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AssessmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'assessments');
  }
}

export async function fetchAllAssessments(): Promise<AssessmentRecord[]> {
  try {
    const q = query(collection(db, 'assessments'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AssessmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'assessments');
  }
}

export async function fetchLearnerSessions(learnerId: string): Promise<PracticeSessionRecord[]> {
  try {
    const q = query(
      collection(db, 'practiceSessions'),
      where('learnerId', '==', learnerId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PracticeSessionRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'practiceSessions');
  }
}

export async function fetchAllSessions(): Promise<PracticeSessionRecord[]> {
  try {
    const q = query(collection(db, 'practiceSessions'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PracticeSessionRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'practiceSessions');
  }
}

export async function fetchLearnerProgress(learnerId: string): Promise<LearningProgressRecord[]> {
  try {
    const q = query(
      collection(db, 'learningProgress'),
      where('learnerId', '==', learnerId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LearningProgressRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'learningProgress');
  }
}

export async function fetchAIConversations(learnerId: string): Promise<AIConversationRecord[]> {
  try {
    const q = query(
      collection(db, 'aiConversations'),
      where('learnerId', '==', learnerId),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AIConversationRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'aiConversations');
  }
}

export async function saveAIConversation(params: {
  id?: string;
  learnerId: string;
  title: string;
  language: LanguageCode;
  messages: ChatMessage[];
}): Promise<string> {
  const id = params.id ? sanitizeId(params.id) : sanitizeId(`chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `aiConversations/${id}`;
  try {
    const ref = doc(db, 'aiConversations', id);
    const snap = await getDoc(ref);
    const trimmed = params.messages.slice(-40).map((m) => ({
      role: m.role,
      content: m.content.slice(0, 3000),
      timestamp: m.timestamp,
      aiGenerated: Boolean(m.aiGenerated),
    }));
    if (snap.exists()) {
      await updateDoc(ref, {
        title: params.title.slice(0, 160),
        language: params.language,
        messages: trimmed,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        learnerId: params.learnerId,
        title: params.title.slice(0, 160),
        language: params.language,
        messages: trimmed,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublishedCourses(): Promise<CourseData[]> {
  try {
    const q = query(
      collection(db, 'courses'),
      where('published', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CourseData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function fetchAllCoursesAdmin(): Promise<CourseData[]> {
  try {
    const q = query(collection(db, 'courses'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CourseData);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function upsertCourseAdmin(course: CourseData): Promise<void> {
  const id = sanitizeId(course.id);
  const path = `courses/${id}`;
  try {
    const ref = doc(db, 'courses', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: course.title.slice(0, 160),
        description: course.description.slice(0, 1200),
        category: course.category.slice(0, 100),
        difficulty: course.difficulty,
        estimatedMinutes: Math.min(600, Math.max(1, Math.round(course.estimatedMinutes))),
        objectives: (course.objectives ?? []).slice(0, 12),
        prerequisites: (course.prerequisites ?? []).slice(0, 10),
        published: Boolean(course.published),
        sequence: Math.max(0, Math.round(course.sequence)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        title: course.title.slice(0, 160),
        description: course.description.slice(0, 1200),
        category: course.category.slice(0, 100),
        difficulty: course.difficulty,
        estimatedMinutes: Math.min(600, Math.max(1, Math.round(course.estimatedMinutes))),
        objectives: (course.objectives ?? []).slice(0, 12),
        prerequisites: (course.prerequisites ?? []).slice(0, 10),
        published: Boolean(course.published),
        sequence: Math.max(0, Math.round(course.sequence)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function assignLearnerToInstructor(params: {
  instructorId: string;
  learnerId: string;
  learnerName: string;
  learnerLanguage: LanguageCode;
  assignedBy: string;
}): Promise<void> {
  const id = `${params.instructorId}_${params.learnerId}`;
  const path = `instructorAssignments/${id}`;
  try {
    await setDoc(doc(db, 'instructorAssignments', id), {
      id,
      instructorId: params.instructorId,
      learnerId: params.learnerId,
      learnerName: params.learnerName.slice(0, 100),
      learnerLanguage: params.learnerLanguage,
      assignedBy: params.assignedBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInstructorAssignments(instructorId: string): Promise<InstructorAssignmentRecord[]> {
  try {
    const q = query(
      collection(db, 'instructorAssignments'),
      where('instructorId', '==', instructorId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InstructorAssignmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'instructorAssignments');
  }
}

export async function fetchAllAssignmentsAdmin(): Promise<InstructorAssignmentRecord[]> {
  try {
    const q = query(collection(db, 'instructorAssignments'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InstructorAssignmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'instructorAssignments');
  }
}

export async function removeInstructorAssignment(assignmentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'instructorAssignments', assignmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `instructorAssignments/${assignmentId}`);
  }
}

export async function createInstructorNote(params: {
  instructorId: string;
  instructorName: string;
  learnerId: string;
  note: string;
}): Promise<void> {
  const id = sanitizeId(`note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `instructorNotes/${id}`;
  try {
    await setDoc(doc(db, 'instructorNotes', id), {
      id,
      instructorId: params.instructorId,
      instructorName: params.instructorName.slice(0, 100),
      learnerId: params.learnerId,
      note: params.note.trim().slice(0, 1200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchLearnerNotes(learnerId: string): Promise<InstructorNoteRecord[]> {
  try {
    const q = query(
      collection(db, 'instructorNotes'),
      where('learnerId', '==', learnerId),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InstructorNoteRecord);
  } catch {
    // Fallback without composite index if needed
    try {
      const q = query(
        collection(db, 'instructorNotes'),
        where('learnerId', '==', learnerId),
        limit(50),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as InstructorNoteRecord);
    } catch (inner) {
      handleFirestoreError(inner, OperationType.LIST, 'instructorNotes');
    }
  }
}
