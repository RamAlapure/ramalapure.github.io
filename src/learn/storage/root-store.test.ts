import { describe, expect, it } from 'vitest';
import { normalizeLevel } from '../curriculum/levels';
import { badgeKey } from '../rewards/badges';
import { normalizeActivityResult } from './attempt-metadata';

describe('profile and rewards migration shapes', () => {
  it('normalizes legacy class1 profiles to grade1', () => {
    expect(normalizeLevel('class1')).toBe('grade1');
  });

  it('uses nursery-prefixed badge keys for legacy badges', () => {
    expect(badgeKey('nursery', 'literacy')).toBe('nursery:literacy');
  });

  it('defaults missing activity attempt fields during migration', () => {
    const migrated = normalizeActivityResult(
      {
        activityId: 'legacy-1',
        subjectId: 'math',
        skill: 'shapes',
        correct: false,
        responseTimeMs: 500,
        completedAt: '2025-06-01T12:00:00.000Z',
      },
      'jkg',
    );

    expect(migrated).toMatchObject({
      attempts: 1,
      difficulty: 2,
      level: 'jkg',
      firstAttemptCorrect: false,
    });
  });
});
