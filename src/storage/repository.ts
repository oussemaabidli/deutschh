import type { UserProgress, UserSettings } from '../types/domain';

export const PROGRESS_SCHEMA_VERSION = 1;

export function createDefaultSettings(): UserSettings {
  return {
    userName: 'Apprenant',
    learningGoal: 'Atteindre le niveau B2 pour étudier ou travailler en Allemagne',
    dailyMinutesTarget: 20,
    dailyNewCardsCap: 10,
    dailyReviewTarget: 20,
    passScore: 80,
    showDerja: true,
    theme: 'light',
    notificationsEnabled: false,
    ttsRate: 1,
  };
}

export function createDefaultProgress(): UserProgress {
  return {
    version: PROGRESS_SCHEMA_VERSION,
    settings: createDefaultSettings(),
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    streakFreezesUsedWeekKey: null,
    unlockedLevels: ['A0'],
    completedPracticeLessonIds: [],
    completedLessonIds: [],
    lessonBestScores: {},
    passedModuleIds: [],
    passedLevelExamIds: [],
    unlockedAchievementIds: [],
    dailyActivity: {},
    srsCards: {},
    topicMastery: {},
    quizAttempts: [],
    mistakes: [],
    examResults: [],
    recentQuestionIdsBySession: [],
  };
}

export interface StorageRepository {
  readonly driverName: 'dexie' | 'memory' | 'supabase';
  loadProgress(): Promise<UserProgress>;
  saveProgress(progress: UserProgress): Promise<void>;
  resetProgress(): Promise<UserProgress>;
  exportJson(progress: UserProgress): string;
  importJson(rawJson: string): Promise<UserProgress>;
}

export function parseAndValidateImportedProgress(rawJson: string): UserProgress {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Fichier JSON invalide : impossible de lire les données.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Structure de sauvegarde invalide.');
  }

  const candidate = parsed as Partial<UserProgress>;
  if (typeof candidate.xp !== 'number' || !candidate.settings || typeof candidate.settings !== 'object') {
    throw new Error('Le fichier ne correspond pas à une sauvegarde Deutsch Master valide.');
  }

  const defaults = createDefaultProgress();
  return {
    ...defaults,
    ...candidate,
    version: PROGRESS_SCHEMA_VERSION,
    settings: {
      ...defaults.settings,
      ...candidate.settings,
    },
    unlockedLevels: Array.isArray(candidate.unlockedLevels) && candidate.unlockedLevels.length > 0
      ? candidate.unlockedLevels
      : ['A0'],
    completedPracticeLessonIds: Array.isArray(candidate.completedPracticeLessonIds)
      ? candidate.completedPracticeLessonIds
      : [],
    completedLessonIds: Array.isArray(candidate.completedLessonIds)
      ? candidate.completedLessonIds
      : [],
    passedModuleIds: Array.isArray(candidate.passedModuleIds) ? candidate.passedModuleIds : [],
    passedLevelExamIds: Array.isArray(candidate.passedLevelExamIds)
      ? candidate.passedLevelExamIds
      : [],
    unlockedAchievementIds: Array.isArray(candidate.unlockedAchievementIds)
      ? candidate.unlockedAchievementIds
      : [],
    quizAttempts: Array.isArray(candidate.quizAttempts) ? candidate.quizAttempts : [],
    mistakes: Array.isArray(candidate.mistakes) ? candidate.mistakes : [],
    examResults: Array.isArray(candidate.examResults) ? candidate.examResults : [],
    recentQuestionIdsBySession: Array.isArray(candidate.recentQuestionIdsBySession)
      ? candidate.recentQuestionIdsBySession
      : [],
  };
}
