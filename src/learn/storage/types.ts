import type { SubjectId } from '../app/types';
import type { LevelId } from '../curriculum/levels';
import type { LearnLanguage } from '../i18n/types';
import type { LearnerAvatar } from './profile-avatar';

export interface ChildProfile {
  id: string;
  name: string;
  ageGroup: string;
  avatar?: LearnerAvatar;
  language?: LearnLanguage;
  createdAt: string;
}

export interface ActivityResult {
  activityId: string;
  subjectId: SubjectId;
  skill: string;
  correct: boolean;
  attempts: number;
  responseTimeMs: number;
  completedAt: string;
  difficulty: number;
  level: LevelId;
  firstAttemptCorrect: boolean;
}

export interface SkillRecord {
  skill: string;
  subjectId: SubjectId;
  correct: number;
  attempts: number;
  lastPracticedAt?: string;
  /** Count of completions that were correct on the first in-activity try. */
  firstAttemptCorrect?: number;
  /** Highest activity difficulty completed correctly. */
  maxDifficulty?: number;
}

export type DifficultyMode = 'adaptive' | 'easier' | 'harder';

export interface LearnPreferences {
  sessionLength?: number;
  dailyGoal?: number;
  enabledSubjects?: SubjectId[];
  subjectSchemaVersion?: number;
  difficultyMode?: DifficultyMode;
  dailyLimitMinutes?: number;
}

export interface LearnSettings {
  soundEnabled: boolean;
  slowSpeech: boolean;
  highContrast: boolean;
  language: LearnLanguage;
  parentPin?: string;
}

export interface LearnRewards {
  points: number;
  totalStars: number;
  badges: string[];
  dailyStreak: number;
  lastPlayedDate?: string;
}

export interface LearnSessions {
  sessionsCompleted: number;
  bySubject: Partial<Record<LevelId, Partial<Record<SubjectId, number>>>>;
  lastSubject?: SubjectId;
}

export interface LearnStore {
  profile: ChildProfile | null;
  conceptLessonsViewed?: string[];
  activityResults: ActivityResult[];
  skills: Record<string, SkillRecord>;
  rewards: LearnRewards;
  sessions: LearnSessions;
  preferences: LearnPreferences;
  settings: LearnSettings;
}

export interface ActivityAttemptInput {
  activityId: string;
  subjectId: SubjectId;
  skill: string;
  correct: boolean;
  responseTimeMs: number;
  completedAt: string;
  difficulty: number;
  level: LevelId;
  attempts: number;
  firstAttemptCorrect: boolean;
}
