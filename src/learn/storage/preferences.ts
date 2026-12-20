import type { SubjectId } from '../app/types';
import {
  canonicalSubjectId,
  getSubjectsForLevel,
  LEGACY_SUBJECT_IDS,
} from '../curriculum/subjects';
import type { LevelId } from '../curriculum/levels';
import { normalizeLevel } from '../curriculum/levels';
import type { DifficultyMode, LearnPreferences, LearnStore } from './types';

export const DEFAULT_DAILY_GOAL = 12;
export const MAX_DAILY_GOAL = 50;
export const DEFAULT_SESSION_LENGTH = 7;
export const SUBJECT_SCHEMA_VERSION = 3;

export const SESSION_LENGTH_OPTIONS = [7, 10, 20] as const;
export const DAILY_LIMIT_OPTIONS = [0, 15, 30] as const;

function isSessionLength(value: number | undefined): value is (typeof SESSION_LENGTH_OPTIONS)[number] {
  return SESSION_LENGTH_OPTIONS.some((option) => option === value);
}

function normalizeDailyGoal(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.min(MAX_DAILY_GOAL, Math.max(1, Math.trunc(value)));
}

export function defaultLearnPreferences(level = 'nursery' as const): LearnPreferences {
  return {
    sessionLength: DEFAULT_SESSION_LENGTH,
    dailyGoal: DEFAULT_DAILY_GOAL,
    enabledSubjects: getSubjectsForLevel(level).map((subject) => subject.id),
    subjectSchemaVersion: SUBJECT_SCHEMA_VERSION,
    difficultyMode: 'adaptive',
    dailyLimitMinutes: 0,
  };
}

function usesLegacySubjectIds(enabledSubjects: SubjectId[] | undefined): boolean {
  if (!enabledSubjects) return false;
  return enabledSubjects.some((subjectId) =>
    LEGACY_SUBJECT_IDS.includes(subjectId as (typeof LEGACY_SUBJECT_IDS)[number]),
  );
}

export function migrateLearnPreferences(
  prefs: Partial<LearnPreferences>,
  level: LevelId,
): LearnPreferences {
  const defaults = defaultLearnPreferences(level);
  const merged: LearnPreferences = {
    sessionLength: isSessionLength(prefs.sessionLength) ? prefs.sessionLength : defaults.sessionLength,
    dailyGoal: normalizeDailyGoal(prefs.dailyGoal, defaults.dailyGoal ?? DEFAULT_DAILY_GOAL),
    enabledSubjects: prefs.enabledSubjects ?? defaults.enabledSubjects,
    subjectSchemaVersion: prefs.subjectSchemaVersion ?? 0,
    difficultyMode: prefs.difficultyMode ?? defaults.difficultyMode,
    dailyLimitMinutes: prefs.dailyLimitMinutes ?? defaults.dailyLimitMinutes,
  };

  if ((merged.subjectSchemaVersion ?? 0) >= SUBJECT_SCHEMA_VERSION) {
    return merged;
  }

  const valid = getSubjectsForLevel(level).map((subject) => subject.id);
  const raw = merged.enabledSubjects ?? [];

  if (usesLegacySubjectIds(raw)) {
    return {
      ...merged,
      enabledSubjects: valid,
      subjectSchemaVersion: SUBJECT_SCHEMA_VERSION,
    };
  }

  const mapped = [...new Set(raw.map((subjectId) => canonicalSubjectId(subjectId)))].filter(
    (subjectId) => valid.includes(subjectId),
  );
  const enabledSubjects = mapped.length > 0 ? mapped : valid;

  for (const subjectId of ['hindi', 'marathi'] as SubjectId[]) {
    if (valid.includes(subjectId) && !enabledSubjects.includes(subjectId)) {
      enabledSubjects.push(subjectId);
    }
  }

  return {
    ...merged,
    enabledSubjects,
    subjectSchemaVersion: SUBJECT_SCHEMA_VERSION,
  };
}

export function getLearnPreferences(store: LearnStore): LearnPreferences {
  const level = normalizeLevel(store.profile?.ageGroup);
  return migrateLearnPreferences(store.preferences ?? {}, level);
}

export function getSessionLength(store: LearnStore): number {
  return getLearnPreferences(store).sessionLength ?? DEFAULT_SESSION_LENGTH;
}

export function getDailyGoal(store: LearnStore): number {
  return getLearnPreferences(store).dailyGoal ?? DEFAULT_DAILY_GOAL;
}

export function getDifficultyMode(store: LearnStore): DifficultyMode {
  return getLearnPreferences(store).difficultyMode ?? 'adaptive';
}

export function getEnabledSubjects(store: LearnStore): SubjectId[] {
  const level = normalizeLevel(store.profile?.ageGroup);
  const valid = getSubjectsForLevel(level).map((subject) => subject.id);
  const enabled = getLearnPreferences(store).enabledSubjects;
  if (!enabled || enabled.length === 0) {
    return valid;
  }
  const mapped = [...new Set(enabled.map((subjectId) => canonicalSubjectId(subjectId)))];
  const filtered = mapped.filter((subjectId) => valid.includes(subjectId));
  return filtered.length > 0 ? filtered : valid;
}

export function isSubjectEnabled(store: LearnStore, subjectId: SubjectId): boolean {
  return getEnabledSubjects(store).includes(subjectId);
}

export function applyDifficultyOverride(target: number, mode: DifficultyMode): number {
  switch (mode) {
    case 'easier':
      return Math.min(target, 2);
    case 'harder':
      return Math.max(target, 3);
    default:
      return target;
  }
}
