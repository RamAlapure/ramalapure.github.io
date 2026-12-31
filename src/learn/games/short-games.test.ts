import { describe, expect, it } from 'vitest';
import { ensureAuthoredActivitiesLoaded } from '../content/load';
import type { LevelId } from '../curriculum/levels';
import type { ActivityResult } from '../storage/types';
import { buildGameTasks } from './ShortGamesScreen';
import {
  getAvailableShortGamePresets,
  getShortGameContentLevel,
  getShortGameProgress,
  nextPackOrderTarget,
  selectFreshSourceIds,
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
    expect(nextPackOrderTarget([], 4, 10)).toBe(6);
    expect(nextPackOrderTarget([result('game-pack-order-v2-fresh-level-grade1-count-q6', true)], 4, 10)).toBe(7);
  });

  it('selects fresh tasks before repeating and reports child progress', () => {
    const sources = ['source-a', 'source-b', 'source-c', 'source-d'];
    expect(selectFreshSourceIds('pack-order', sources, [], 2)).toEqual(['source-a', 'source-b']);
    expect(selectFreshSourceIds(
      'pack-order',
      sources,
      [result('game-pack-order-v2-fresh-source-a-q4', true)],
      2,
    )).toEqual(['source-b', 'source-c']);
    expect(getShortGameProgress([
      result('game-pack-order-v1-practice-4-apples', true),
      result('game-pack-order-v1-fresh-3-spoons', false),
    ], 'pack-order')).toEqual({ attempts: 2, correctFirstTry: 1 });
  });

  it('includes shape and pattern games', () => {
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('shape-hunt');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('finish-pattern');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('number-challenge');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('multiplication-arrays');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toContain('number-line');
    expect(SHORT_GAME_PRESETS.map((preset) => preset.id)).toEqual(expect.arrayContaining([
      'color-match',
      'pair-match',
      'animal-spotter',
      'quantity-compare',
    ]));
  });

  it('offers current-grade games and builds seven distinct number rounds through Grade 3', async () => {
    const levels: LevelId[] = ['nursery', 'jkg', 'skg', 'grade1', 'grade2', 'grade3'];
    const activitiesByLevel = new Map(
      await Promise.all(
        levels.map(async (level) => [
          level,
          await ensureAuthoredActivitiesLoaded(level, 'en'),
        ] as const),
      ),
    );

    expect(getAvailableShortGamePresets('nursery').map((preset) => preset.id)).toEqual([
      'pack-order',
      'number-challenge',
      'color-match',
      'pair-match',
      'animal-spotter',
      'quantity-compare',
      'shape-hunt',
    ]);
    for (const level of levels.slice(1, 4)) {
      expect(getAvailableShortGamePresets(level)).toHaveLength(level === 'grade1' ? 8 : 7);
    }
    for (const level of levels.slice(4)) {
      expect(getAvailableShortGamePresets(level).map((preset) => preset.id)).toEqual([
        'number-challenge',
        'multiplication-arrays',
      ]);
      expect(getShortGameContentLevel(level)).toBe(level);
    }

    for (const level of levels) {
      const activities = activitiesByLevel.get(level);
      if (!activities) throw new Error(`Missing test content for ${level}.`);
      const shapeActivities = level === 'nursery'
        ? activities
        : [...activitiesByLevel.get('nursery')!, ...activities];
      for (const preset of getAvailableShortGamePresets(level)) {
        const tasks = buildGameTasks(
          preset.id,
          preset.revision,
          preset.id === 'shape-hunt' ? shapeActivities : activities,
          [],
          level,
        );
        expect(tasks).toHaveLength(7);
        expect(tasks.map((task) => task.stage)).toEqual([
          'worked',
          'practice',
          'fresh',
          'fresh',
          'fresh',
          'fresh',
          'fresh',
        ]);
        expect(new Set(tasks.map((task) => task.id)).size).toBe(7);
        expect(tasks.every(
          (task) => task.level === level &&
            task.skill === (preset.skill ?? task.source.skill),
        )).toBe(true);
        if (preset.id === 'number-challenge') {
          expect(new Set(tasks.map((task) => task.source.id)).size).toBe(7);
          expect(tasks.every((task) => task.source.subjectId === 'numeracy')).toBe(true);
        }
        if (preset.id === 'number-line') {
          expect(new Set(tasks.map((task) => task.source.id)).size).toBe(7);
          expect(tasks.every((task) => task.kind === 'number-line')).toBe(true);
          expect(tasks.every((task) => task.source.subjectId === 'numeracy')).toBe(true);
        }
        if (preset.id === 'multiplication-arrays') {
          expect(new Set(tasks.map((task) => task.source.id)).size).toBe(7);
          expect(tasks.every(
            (task) =>
              task.kind === 'math' &&
              task.content.multiplicationQuestion !== undefined &&
              task.source.subjectId === 'numeracy',
          )).toBe(true);
        }
        if (['color-match', 'pair-match', 'animal-spotter', 'quantity-compare'].includes(preset.id)) {
          expect(new Set(tasks.map((task) => task.source.id)).size).toBe(7);
          expect(tasks.every((task) => task.level === 'nursery')).toBe(true);
          expect(tasks.every((task) => task.source.ageGroup === 'nursery')).toBe(true);
        }
        if (preset.id === 'pack-order') {
          expect(tasks.every((task) => task.kind !== 'pack' || task.quantity <= 10)).toBe(true);
        }
        if (preset.id === 'finish-order') {
          expect(tasks.every((task) => task.kind !== 'finish' || task.total <= 20)).toBe(true);
        }
      }
    }
  });
});
