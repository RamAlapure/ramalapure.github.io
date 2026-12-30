import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeLevel } from '../curriculum/levels';
import { badgeKey } from '../rewards/badges';
import { normalizeActivityResult } from './attempt-metadata';
import { readStore, recordConceptLessonViewed } from './store';

afterEach(() => vi.unstubAllGlobals());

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

  it('persists explored concepts separately from scored activity progress', () => {
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    });

    const first = recordConceptLessonViewed('grade3-addition-lesson');
    const repeated = recordConceptLessonViewed('grade3-addition-lesson');

    expect(readStore().conceptLessonsViewed).toEqual(['grade3-addition-lesson']);
    expect(repeated.activityResults).toEqual([]);
    expect(repeated.skills).toEqual({});
    expect(repeated.rewards.points).toBe(first.rewards.points);
  });
});
