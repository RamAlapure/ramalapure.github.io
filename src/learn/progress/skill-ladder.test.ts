import { describe, expect, it } from 'vitest';
import type { LearnStore } from '../storage/types';
import {
  buildSkillStrandGroups,
  getSkillProgressState,
  isPrerequisiteMet,
  STRAND_ORDER,
} from './skill-ladder';
import { getSkillsForLevel } from '../curriculum/skills';

function baseStore(partial: Partial<LearnStore> = {}): LearnStore {
  return {
    profile: {
      id: 'child-1',
      name: 'Test',
      ageGroup: 'jkg',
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

describe('skill ladder', () => {
  it('locks skills until prerequisites reach the learning threshold', () => {
    const store = baseStore();
    const addition = getSkillsForLevel('jkg').find((skill) => skill.id === 'addition-within-10');
    expect(addition).toBeDefined();

    const locked = getSkillProgressState(store, 'jkg', addition!);
    expect(locked.state).toBe('locked');
    expect(locked.blockedBy).toContain('number-bonds');
  });

  it('unlocks a skill after prerequisites are strong enough', () => {
    const store = baseStore({
      skills: {
        'numeracy:number-bonds': {
          skill: 'number-bonds',
          subjectId: 'numeracy',
          correct: 3,
          attempts: 4,
        },
      },
      activityResults: Array.from({ length: 4 }, (_, index) => ({
        activityId: `bond-${index}`,
        subjectId: 'numeracy',
        skill: 'number-bonds',
        correct: index < 3,
        attempts: 1,
        responseTimeMs: 1000,
        completedAt: `2026-01-0${index + 1}T10:00:00.000Z`,
        difficulty: 2,
        level: 'jkg',
        firstAttemptCorrect: index < 3,
      })),
    });

    expect(isPrerequisiteMet(store, 'number-bonds', 'numeracy')).toBe(true);

    const addition = getSkillsForLevel('jkg').find((skill) => skill.id === 'addition-within-10');
    const unlocked = getSkillProgressState(store, 'jkg', addition!);
    expect(unlocked.state).toBe('not-started');
    expect(unlocked.blockedBy).toEqual([]);
  });

  it('groups nursery skills by strand in prerequisite order', () => {
    const store = baseStore({
      profile: { id: 'child-1', name: 'Test', ageGroup: 'nursery', createdAt: '2026-01-01T00:00:00.000Z' },
    });
    const groups = buildSkillStrandGroups(store, 'nursery');
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.map((group) => group.strand)).toEqual(
      STRAND_ORDER.filter((strand) => groups.some((group) => group.strand === strand)),
    );

    const numberGroup = groups.find((group) => group.strand === 'number');
    const countIndex = numberGroup?.skills.findIndex((skill) => skill.id === 'count-objects') ?? -1;
    const compareIndex = numberGroup?.skills.findIndex((skill) => skill.id === 'compare-quantity') ?? -1;
    expect(countIndex).toBeGreaterThanOrEqual(0);
    expect(compareIndex).toBeGreaterThan(countIndex);
  });
});
