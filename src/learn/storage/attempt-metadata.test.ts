import { describe, expect, it } from 'vitest';
import {
  clampActivityDifficulty,
  mergeSkillRecord,
  normalizeActivityResult,
} from './attempt-metadata';

describe('clampActivityDifficulty', () => {
  it('clamps values to 1-4 and rounds', () => {
    expect(clampActivityDifficulty(2.6)).toBe(3);
    expect(clampActivityDifficulty(0)).toBe(1);
    expect(clampActivityDifficulty(9)).toBe(4);
    expect(clampActivityDifficulty('x', 2)).toBe(2);
  });
});

describe('normalizeActivityResult', () => {
  it('fills legacy rows with defaults', () => {
    const result = normalizeActivityResult(
      {
        activityId: 'a1',
        subjectId: 'math',
        skill: 'counting',
        correct: true,
        responseTimeMs: 1200,
        completedAt: '2026-01-01T00:00:00.000Z',
      },
      'nursery',
    );

    expect(result).toMatchObject({
      attempts: 1,
      difficulty: 2,
      level: 'nursery',
      firstAttemptCorrect: true,
    });
  });

  it('preserves explicit attempt metadata', () => {
    const result = normalizeActivityResult(
      {
        activityId: 'a2',
        subjectId: 'literacy',
        skill: 'phonics',
        correct: true,
        attempts: 3,
        firstAttemptCorrect: false,
        difficulty: 4,
        level: 'grade1',
        responseTimeMs: 800,
        completedAt: '2026-01-02T00:00:00.000Z',
      },
      'nursery',
    );

    expect(result).toMatchObject({
      attempts: 3,
      difficulty: 4,
      level: 'grade1',
      firstAttemptCorrect: false,
    });
  });
});

describe('mergeSkillRecord', () => {
  it('accumulates first-attempt and max difficulty on success', () => {
    const merged = mergeSkillRecord(
      {
        skill: 'counting',
        subjectId: 'math',
        correct: 2,
        attempts: 3,
        firstAttemptCorrect: 1,
        maxDifficulty: 2,
      },
      {
        skill: 'counting',
        subjectId: 'math',
        correct: true,
        attempts: 2,
        firstAttemptCorrect: false,
        difficulty: 3,
        completedAt: '2026-01-03T00:00:00.000Z',
      },
    );

    expect(merged).toMatchObject({
      correct: 3,
      attempts: 4,
      firstAttemptCorrect: 1,
      maxDifficulty: 3,
      lastPracticedAt: '2026-01-03T00:00:00.000Z',
    });
  });

  it('does not raise max difficulty on incorrect completion', () => {
    const merged = mergeSkillRecord(
      {
        skill: 'counting',
        subjectId: 'math',
        correct: 1,
        attempts: 1,
        maxDifficulty: 2,
      },
      {
        skill: 'counting',
        subjectId: 'math',
        correct: false,
        attempts: 4,
        firstAttemptCorrect: false,
        difficulty: 4,
        completedAt: '2026-01-04T00:00:00.000Z',
      },
    );

    expect(merged.maxDifficulty).toBe(2);
    expect(merged.attempts).toBe(2);
  });
});
