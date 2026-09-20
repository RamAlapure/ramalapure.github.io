import { describe, expect, it } from 'vitest';
import { ensureActivitiesLoaded } from '../curriculum/activities';
import { computeSkillMasteryMetrics } from '../progress/mastery-score';
import { buildAdaptiveSubjectSession } from './engine';
import type { LearnStore } from '../storage/types';

function baseStore(partial: Partial<LearnStore> = {}): LearnStore {
  return {
    profile: {
      id: 'child-1',
      name: 'Test',
      ageGroup: 'nursery',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    activityResults: [],
    skills: {},
    rewards: { points: 0, totalStars: 0, badges: [], dailyStreak: 0 },
    sessions: { sessionsCompleted: 0, bySubject: {} },
    preferences: {},
    settings: { soundEnabled: true, slowSpeech: false, highContrast: false, language: 'en' },
    ...partial,
  };
}

describe('buildAdaptiveSubjectSession', () => {
  it('builds a numeracy session once content is loaded', async () => {
    await ensureActivitiesLoaded('nursery');

    const plan = buildAdaptiveSubjectSession('numeracy', baseStore(), 5);
    expect(plan.activities.length).toBeGreaterThan(0);
    expect(plan.activities.every((activity) => activity.subjectId === 'numeracy')).toBe(true);
  });

  it('targets the next difficulty band after solid mastery at the current band', async () => {
    await ensureActivitiesLoaded('nursery');

    const store = baseStore({
      skills: {
        'numeracy:compare-quantity': {
          skill: 'compare-quantity',
          subjectId: 'numeracy',
          correct: 2,
          attempts: 4,
          maxDifficulty: 1,
        },
      },
      activityResults: [
        {
          activityId: 'numbers-compare-stars',
          subjectId: 'numeracy',
          skill: 'compare-quantity',
          correct: true,
          attempts: 1,
          responseTimeMs: 1000,
          completedAt: '2026-01-01T10:00:00.000Z',
          difficulty: 1,
          level: 'nursery',
          firstAttemptCorrect: true,
        },
        {
          activityId: 'numbers-compare-balls',
          subjectId: 'numeracy',
          skill: 'compare-quantity',
          correct: true,
          attempts: 1,
          responseTimeMs: 1000,
          completedAt: '2026-01-02T10:00:00.000Z',
          difficulty: 1,
          level: 'nursery',
          firstAttemptCorrect: true,
        },
        {
          activityId: 'numbers-compare-more',
          subjectId: 'numeracy',
          skill: 'compare-quantity',
          correct: false,
          attempts: 2,
          responseTimeMs: 1000,
          completedAt: '2026-01-03T10:00:00.000Z',
          difficulty: 2,
          level: 'nursery',
          firstAttemptCorrect: false,
        },
      ],
    });

    const metrics = computeSkillMasteryMetrics(store, 'numeracy', 'compare-quantity');
    expect(metrics.targetDifficulty).toBe(2);
  });

  it('returns an empty plan when a subject has no activities', async () => {
    await ensureActivitiesLoaded('nursery');
    const plan = buildAdaptiveSubjectSession('time', baseStore(), 5);
    expect(plan.activities).toEqual([]);
  });
});
