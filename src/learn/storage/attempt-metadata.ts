import type { LevelId } from '../curriculum/levels';
import { normalizeLevel } from '../curriculum/levels';
import type { ActivityResult, SkillRecord } from '../storage/types';

export const ACTIVITY_RESULT_SCHEMA_VERSION = 1;

export function clampActivityDifficulty(value: unknown, fallback = 2): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(4, Math.max(1, Math.round(value)));
}

export function normalizeActivityResult(
  result: Partial<ActivityResult>,
  profileLevel: LevelId,
): ActivityResult {
  const correct = Boolean(result.correct);
  const attempts =
    typeof result.attempts === 'number' && result.attempts > 0
      ? Math.round(result.attempts)
      : 1;
  const firstAttemptCorrect =
    typeof result.firstAttemptCorrect === 'boolean'
      ? result.firstAttemptCorrect
      : correct;

  return {
    activityId: String(result.activityId ?? ''),
    subjectId: result.subjectId!,
    skill: String(result.skill ?? ''),
    correct,
    attempts,
    responseTimeMs: typeof result.responseTimeMs === 'number' ? result.responseTimeMs : 0,
    completedAt: String(result.completedAt ?? new Date(0).toISOString()),
    difficulty: clampActivityDifficulty(result.difficulty),
    level: result.level ? normalizeLevel(result.level) : profileLevel,
    firstAttemptCorrect,
  };
}

export function mergeSkillRecord(
  existing: SkillRecord | undefined,
  input: Pick<
    ActivityResult,
    'skill' | 'subjectId' | 'correct' | 'attempts' | 'firstAttemptCorrect' | 'difficulty' | 'completedAt'
  >,
): SkillRecord {
  const base: SkillRecord = existing ?? {
    skill: input.skill,
    subjectId: input.subjectId,
    correct: 0,
    attempts: 0,
  };

  return {
    ...base,
    correct: base.correct + (input.correct ? 1 : 0),
    attempts: base.attempts + 1,
    lastPracticedAt: input.completedAt,
    firstAttemptCorrect:
      (base.firstAttemptCorrect ?? 0) + (input.firstAttemptCorrect ? 1 : 0),
    maxDifficulty:
      input.correct
        ? Math.max(base.maxDifficulty ?? 0, input.difficulty)
        : base.maxDifficulty,
  };
}
