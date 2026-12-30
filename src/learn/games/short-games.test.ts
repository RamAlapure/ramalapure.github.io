import { describe, expect, it } from 'vitest';
import { ensureAuthoredActivitiesLoaded } from '../content/load';
import type { ActivityResult } from '../storage/types';
import { buildGameTasks } from './ShortGamesScreen';
import {
  getShortGameProgress,
  nextFinishOrderTarget,
  nextPackOrderTarget,
  selectFreshSourceId,
  selectFreshWordId,
  SHORT_GAME_PRESETS,
} from './short-games';

function result(activityId: string, firstAttemptCorrect: boolean): ActivityResult {
  return {
    activityId,
    subjectId: 'numeracy',
    skill: 'count-objects',
    correct: true,
    attempts: firstAttemptCorrect ? 1 : 2,
    responseTimeMs: 5000,
    completedAt: '2026-12-30T00:00:00.000Z',
    difficulty: 1,
    level: 'nursery',
    firstAttemptCorrect,
  };
}

describe('short-game progression', () => {
  it('uses the pilot fresh task first, then adjusts packing quantity from first-try success', () => {
    expect(nextPackOrderTarget([])).toBe(3);
    expect(nextPackOrderTarget([result('game-pack-order-v1-fresh-3-spoons', true)])).toBe(4);
    expect(nextPackOrderTarget([result('game-pack-order-v1-fresh-3-spoons', false)])).toBe(2);
  });

  it('raises or lowers the next finish-order quantity within its reviewed range', () => {
    expect(nextFinishOrderTarget([])).toBe(9);
    expect(nextFinishOrderTarget([result('game-finish-order-v1-fresh-9-brushes', true)])).toBe(10);
    expect(nextFinishOrderTarget([result('game-finish-order-v1-fresh-9-brushes', false)])).toBe(8);
    expect(nextFinishOrderTarget([result('game-finish-order-v1-fresh-10-brushes', true)])).toBe(10);
  });

  it('selects a fresh word task before reusing one and reports child progress', () => {
    const words = ['jkg-words-build-map', 'jkg-words-build-mat', 'jkg-words-build-tap', 'jkg-words-build-cat'];
    expect(selectFreshWordId(words, [])).toBe('jkg-words-build-tap');
    expect(selectFreshWordId(words, [result('game-build-word-v1-fresh-jkg-words-build-tap', true)])).toBe('jkg-words-build-cat');
    expect(getShortGameProgress([
      result('game-pack-order-v1-practice-4-apples', true),
      result('game-pack-order-v1-fresh-3-spoons', false),
    ], 'pack-order')).toEqual({ attempts: 2, correctFirstTry: 1 });
  });

  it('includes shape and pattern games and rotates their fresh source tasks', () => {
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('shape-hunt');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('finish-pattern');
    const candidates = ['shapes-find-triangle', 'shapes-find-rectangle'];
    expect(selectFreshSourceId('shape-hunt', candidates, [])).toBe(candidates[0]);
    expect(selectFreshSourceId(
      'shape-hunt',
      candidates,
      [result('game-shape-hunt-v1-fresh-shapes-find-triangle', true)],
    )).toBe(candidates[1]);
  });

  it('builds three stages for shape and pattern games from authored activities', async () => {
    const localizedLevels = await Promise.all((['en', 'hi', 'mr'] as const).map(async (language) => ({
      nursery: await ensureAuthoredActivitiesLoaded('nursery', language),
      jkg: await ensureAuthoredActivitiesLoaded('jkg', language),
    })));

    for (const { nursery, jkg } of localizedLevels) {
      const shapeTasks = buildGameTasks('shape-hunt', 1, nursery, []);
      const patternTasks = buildGameTasks('finish-pattern', 1, jkg, []);
      expect(shapeTasks.map((task) => task.stage)).toEqual(['worked', 'practice', 'fresh']);
      expect(shapeTasks.map((task) => task.kind)).toEqual(['shape', 'shape', 'shape']);
      expect(patternTasks.map((task) => task.stage)).toEqual(['worked', 'practice', 'fresh']);
      expect(patternTasks.map((task) => task.kind)).toEqual(['pattern', 'pattern', 'pattern']);
    }
  });
});
