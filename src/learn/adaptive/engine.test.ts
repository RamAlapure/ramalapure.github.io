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

  it('varies formats and prompts within a seven-activity session', async () => {
    await ensureActivitiesLoaded('nursery');

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const plan = buildAdaptiveSubjectSession('evs', baseStore(), 7);
      const types = plan.activities.map((activity) => activity.type);
      const typeCounts = new Map<string, number>();
      for (const type of types) typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
      const prompts = plan.activities.map((activity) =>
        activity.instruction.trim().replace(/\s+/g, ' ').toLowerCase(),
      );

      expect(new Set(types).size).toBeGreaterThanOrEqual(4);
      expect(Math.max(...typeCounts.values())).toBeLessThanOrEqual(2);
      expect(types.every((type, index) => index === 0 || type !== types[index - 1])).toBe(true);
      expect(new Set(prompts).size).toBe(prompts.length);
    }
  });

  it('returns unique activities when the request exceeds the eligible pool', async () => {
    await ensureActivitiesLoaded('nursery');

    const plan = buildAdaptiveSubjectSession('hindi', baseStore(), 20);

    expect(plan.activities.length).toBeGreaterThan(0);
    expect(plan.activities.length).toBeLessThanOrEqual(20);
    expect(new Set(plan.activities.map((activity) => activity.id)).size).toBe(plan.activities.length);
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

  it('starts fresh Grade 2 strands with a lesson and rotates past lessons already seen', async () => {
    await ensureActivitiesLoaded('grade2');
    const store = baseStore({
      profile: {
        id: 'child-grade2',
        name: 'Test',
        ageGroup: 'grade2',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });

    const firstPlan = buildAdaptiveSubjectSession('numeracy', store, 4);
    expect(firstPlan.activities[0]?.type).toBe('CONCEPT_LESSON');
    expect(firstPlan.activities.some((activity) => activity.type === 'MULTIPLE_CHOICE')).toBe(true);

    const firstLesson = firstPlan.activities[0];
    if (!firstLesson || firstLesson.type !== 'CONCEPT_LESSON') {
      throw new Error('Expected the fresh Grade 2 session to start with a concept lesson.');
    }

    const nextStore = baseStore({
      ...store,
      activityResults: [{
        activityId: firstLesson.id,
        subjectId: 'numeracy',
        skill: firstLesson.skill,
        correct: true,
        attempts: 1,
        responseTimeMs: 1000,
        completedAt: new Date().toISOString(),
        difficulty: firstLesson.difficulty,
        level: 'grade2',
        firstAttemptCorrect: true,
      }],
    });
    const nextPlan = buildAdaptiveSubjectSession('numeracy', nextStore, 4);
    expect(nextPlan.activities[0]?.type).toBe('CONCEPT_LESSON');
    expect(nextPlan.activities[0]?.id).not.toBe(firstLesson.id);
  });
});
