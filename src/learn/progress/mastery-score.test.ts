import { describe, expect, it } from 'vitest';
import type { ActivityResult } from '../storage/types';
import {
  buildDifficultyBands,
  computeWeightedMasteryPercent,
  recentMasteryPercent,
  targetDifficultyFromBands,
} from './mastery-score';

function result(partial: Partial<ActivityResult> & Pick<ActivityResult, 'correct'>): ActivityResult {
  return {
    activityId: partial.activityId ?? 'a1',
    subjectId: partial.subjectId ?? 'math',
    skill: partial.skill ?? 'count-objects',
    correct: partial.correct,
    attempts: partial.attempts ?? 1,
    responseTimeMs: partial.responseTimeMs ?? 1000,
    completedAt: partial.completedAt ?? '2026-01-01T10:00:00.000Z',
    difficulty: partial.difficulty ?? 2,
    level: partial.level ?? 'nursery',
    firstAttemptCorrect: partial.firstAttemptCorrect ?? partial.correct,
  };
}

describe('recentMasteryPercent', () => {
  it('weights only the latest window', () => {
    const results = [
      ...Array.from({ length: 8 }, (_, index) =>
        result({ correct: true, completedAt: `2026-01-0${index + 1}T10:00:00.000Z` }),
      ),
      result({ correct: false, completedAt: '2026-01-09T10:00:00.000Z' }),
      result({ correct: false, completedAt: '2026-01-10T10:00:00.000Z' }),
    ];

    expect(recentMasteryPercent(results, 10)).toBe(80);
  });
});

describe('computeWeightedMasteryPercent', () => {
  it('applies recent/lifetime weighting with difficulty bonus', () => {
    const results = [
      result({ correct: true, difficulty: 3, completedAt: '2026-01-01T10:00:00.000Z' }),
      result({ correct: true, difficulty: 3, completedAt: '2026-01-02T10:00:00.000Z' }),
      result({ correct: true, difficulty: 3, completedAt: '2026-01-03T10:00:00.000Z' }),
      result({ correct: false, completedAt: '2026-01-04T10:00:00.000Z' }),
    ];

    const score = computeWeightedMasteryPercent(results, {
      skill: 'count-objects',
      subjectId: 'math',
      correct: 3,
      attempts: 4,
      maxDifficulty: 3,
    });

    expect(score).toBeGreaterThanOrEqual(80);
  });

  it('penalizes cramming on a single day', () => {
    const results = Array.from({ length: 4 }, () =>
      result({ correct: true, completedAt: '2026-01-01T10:00:00.000Z' }),
    );

    const score = computeWeightedMasteryPercent(results);
    expect(score).toBe(90);
  });
});

describe('targetDifficultyFromBands', () => {
  it('promotes to the next band after solid mastery', () => {
    const bands = buildDifficultyBands([
      result({ correct: true, difficulty: 1 }),
      result({ correct: true, difficulty: 1 }),
      result({ correct: true, difficulty: 2 }),
      result({ correct: true, difficulty: 2 }),
    ]);

    expect(targetDifficultyFromBands(bands, 100, 4)).toBe(3);
  });

  it('remediates the weakest practiced band', () => {
    const bands = buildDifficultyBands([
      result({ correct: true, difficulty: 1 }),
      result({ correct: true, difficulty: 1 }),
      result({ correct: false, difficulty: 2 }),
    ]);

    expect(targetDifficultyFromBands(bands, 67, 3)).toBe(2);
  });

  it('starts new skills at difficulty 1', () => {
    expect(targetDifficultyFromBands([], 0, 0)).toBe(1);
  });
});
