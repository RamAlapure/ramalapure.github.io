import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DAILY_GOAL,
  DEFAULT_SESSION_LENGTH,
  MAX_DAILY_GOAL,
  SESSION_LENGTH_OPTIONS,
  defaultLearnPreferences,
  migrateLearnPreferences,
} from './preferences';

describe('learning preferences', () => {
  it('defaults to the minimum supported round length', () => {
    expect(SESSION_LENGTH_OPTIONS).toEqual([7, 10, 20]);
    expect(DEFAULT_SESSION_LENGTH).toBe(7);
    expect(defaultLearnPreferences().sessionLength).toBe(7);
  });

  it('moves legacy round lengths to the new default while preserving supported choices', () => {
    expect(migrateLearnPreferences({ sessionLength: 4 }, 'nursery').sessionLength).toBe(7);
    expect(migrateLearnPreferences({ sessionLength: 10 }, 'nursery').sessionLength).toBe(10);
  });

  it('allows daily goals up to 50 and clamps invalid saved goals', () => {
    expect(DEFAULT_DAILY_GOAL).toBe(12);
    expect(MAX_DAILY_GOAL).toBe(50);
    expect(migrateLearnPreferences({ dailyGoal: 50 }, 'nursery').dailyGoal).toBe(50);
    expect(migrateLearnPreferences({ dailyGoal: 80 }, 'nursery').dailyGoal).toBe(50);
    expect(migrateLearnPreferences({ dailyGoal: 0 }, 'nursery').dailyGoal).toBe(1);
  });
});
