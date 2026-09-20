import type { SubjectId } from '../app/types';
import { clampDifficulty } from '../adaptive/difficulty';
import type { ActivityResult, LearnStore, SkillRecord } from '../storage/types';
import type { MasteryLevel } from './mastery';

export const RECENT_WINDOW = 10;
export const RECENT_WEIGHT = 0.7;
export const LIFETIME_WEIGHT = 0.3;
export const HIGH_DIFFICULTY_BONUS = 5;
export const SINGLE_DAY_PENALTY = 10;
export const MIN_ATTEMPTS_FOR_SINGLE_DAY_PENALTY = 3;

function skillResultKey(subjectId: SubjectId, skill: string): string {
  return `${subjectId}:${skill}`;
}

function lifetimePercent(correct: number, attempts: number): number {
  if (attempts === 0) return 0;
  return Math.round((correct / attempts) * 100);
}

function levelFromPercent(percent: number): MasteryLevel {
  if (percent >= 90) return 'mastered';
  if (percent >= 75) return 'good';
  if (percent >= 50) return 'learning';
  return 'needs-practice';
}

export interface DifficultyBandStats {
  difficulty: number;
  correct: number;
  attempts: number;
  percent: number;
}

export interface SkillMasteryMetrics {
  percent: number;
  attempts: number;
  level: MasteryLevel;
  recentPercent: number;
  lifetimePercent: number;
  distinctDays: number;
  maxDifficulty: number;
  targetDifficulty: number;
}

export function getSkillResults(
  store: LearnStore,
  subjectId: SubjectId,
  skill: string,
): ActivityResult[] {
  return (store.activityResults ?? []).filter(
    (result) => result.subjectId === subjectId && result.skill === skill,
  );
}

export function recentMasteryPercent(
  results: ActivityResult[],
  window = RECENT_WINDOW,
): number {
  const sorted = [...results].sort((left, right) =>
    right.completedAt.localeCompare(left.completedAt),
  );
  const recent = sorted.slice(0, window);
  if (recent.length === 0) return 0;
  const correct = recent.filter((result) => result.correct).length;
  return Math.round((correct / recent.length) * 100);
}

export function lifetimeMasteryPercent(
  results: ActivityResult[],
  record?: SkillRecord,
): number {
  if (record && record.attempts > 0) {
    return lifetimePercent(record.correct, record.attempts);
  }
  if (results.length === 0) return 0;
  const correct = results.filter((result) => result.correct).length;
  return Math.round((correct / results.length) * 100);
}

export function distinctPracticeDays(results: ActivityResult[]): number {
  return new Set(results.map((result) => result.completedAt.slice(0, 10))).size;
}

export function maxDifficultyAchieved(
  results: ActivityResult[],
  record?: SkillRecord,
): number {
  const fromResults = results
    .filter((result) => result.correct)
    .reduce((max, result) => Math.max(max, clampDifficulty(result.difficulty)), 0);
  return Math.max(record?.maxDifficulty ?? 0, fromResults);
}

export function buildDifficultyBands(results: ActivityResult[]): DifficultyBandStats[] {
  const bands = new Map<number, { correct: number; attempts: number }>();

  for (const result of results) {
    const difficulty = clampDifficulty(result.difficulty);
    const existing = bands.get(difficulty) ?? { correct: 0, attempts: 0 };
    bands.set(difficulty, {
      correct: existing.correct + (result.correct ? 1 : 0),
      attempts: existing.attempts + 1,
    });
  }

  return [...bands.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([difficulty, stats]) => ({
      difficulty,
      correct: stats.correct,
      attempts: stats.attempts,
      percent:
        stats.attempts > 0
          ? Math.round((stats.correct / stats.attempts) * 100)
          : 0,
    }));
}

/** Mastery v2: recent window + lifetime + difficulty/day adjustments. */
export function computeWeightedMasteryPercent(
  results: ActivityResult[],
  record?: SkillRecord,
): number {
  const attempts = record?.attempts ?? results.length;
  if (attempts === 0) return 0;

  const recent = recentMasteryPercent(results);
  const lifetime = lifetimeMasteryPercent(results, record);
  let score = recent * RECENT_WEIGHT + lifetime * LIFETIME_WEIGHT;

  const maxDifficulty = maxDifficultyAchieved(results, record);
  if (maxDifficulty >= 3 && score >= 50) {
    score += HIGH_DIFFICULTY_BONUS;
  }

  const days = distinctPracticeDays(results);
  if (days <= 1 && attempts >= MIN_ATTEMPTS_FOR_SINGLE_DAY_PENALTY) {
    score -= SINGLE_DAY_PENALTY;
  }

  return Math.round(Math.min(100, Math.max(0, score)));
}

/**
 * Pick the next authored difficulty band to practice within a skill.
 * Promotes after solid mastery at a band; otherwise remediates the weakest band.
 */
export function targetDifficultyFromBands(
  bands: DifficultyBandStats[],
  overallPercent: number,
  totalAttempts: number,
): number {
  if (totalAttempts === 0) return 1;

  for (let index = bands.length - 1; index >= 0; index -= 1) {
    const band = bands[index];
    if (band.attempts >= 2 && band.percent >= 75) {
      return clampDifficulty(band.difficulty + 1);
    }
  }

  for (const band of bands) {
    if (band.attempts < 2 || band.percent < 50) {
      return band.difficulty;
    }
  }

  if (overallPercent >= 90) return 4;
  if (overallPercent >= 70) return 3;
  if (overallPercent >= 50) return 2;
  return 1;
}

export function computeSkillMasteryMetrics(
  store: LearnStore,
  subjectId: SubjectId,
  skill: string,
): SkillMasteryMetrics {
  const record = store.skills[skillResultKey(subjectId, skill)];
  const results = getSkillResults(store, subjectId, skill);
  const attempts = record?.attempts ?? results.length;
  const percent = computeWeightedMasteryPercent(results, record);
  const bands = buildDifficultyBands(results);

  return {
    percent,
    attempts,
    level: levelFromPercent(percent),
    recentPercent: recentMasteryPercent(results),
    lifetimePercent: lifetimeMasteryPercent(results, record),
    distinctDays: distinctPracticeDays(results),
    maxDifficulty: maxDifficultyAchieved(results, record),
    targetDifficulty: targetDifficultyFromBands(bands, percent, attempts),
  };
}
