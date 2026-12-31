import type { ActivityResult } from '../storage/types';
import { LEVEL_ORDER, type LevelId } from '../curriculum/levels';

export const SHORT_GAME_PRESETS = [
  {
    id: 'pack-order',
    minLevel: 'nursery',
    maxLevel: 'grade1',
    skill: 'count-objects',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'number-challenge',
    minLevel: 'nursery',
    skill: null,
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'multiplication-arrays',
    minLevel: 'grade1',
    skill: null,
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'number-line',
    minLevel: 'jkg',
    maxLevel: 'grade1',
    skill: null,
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'color-match',
    minLevel: 'nursery',
    maxLevel: 'nursery',
    skill: 'color-recognition',
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'pair-match',
    minLevel: 'nursery',
    maxLevel: 'nursery',
    skill: 'matching-pairs',
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'animal-spotter',
    minLevel: 'nursery',
    maxLevel: 'nursery',
    skill: 'animal-recognition',
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'quantity-compare',
    minLevel: 'nursery',
    maxLevel: 'nursery',
    skill: 'compare-quantity',
    contentLanguage: 'selected',
    revision: 1,
  },
  {
    id: 'finish-order',
    minLevel: 'jkg',
    maxLevel: 'grade1',
    skill: 'missing-addend',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'build-word',
    minLevel: 'jkg',
    maxLevel: 'grade1',
    skill: 'word-building',
    contentLanguage: 'en',
    revision: 2,
  },
  {
    id: 'shape-hunt',
    minLevel: 'nursery',
    maxLevel: 'grade1',
    skill: 'shape-recognition',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'finish-pattern',
    minLevel: 'jkg',
    maxLevel: 'grade1',
    skill: 'pattern-complete',
    contentLanguage: 'selected',
    revision: 2,
  },
] as const satisfies readonly {
  id: string;
  minLevel: LevelId;
  maxLevel?: LevelId;
  skill: string | null;
  contentLanguage: 'selected' | 'en';
  revision: number;
}[];

export type ShortGameId = (typeof SHORT_GAME_PRESETS)[number]['id'];

export function getShortGameContentLevel(level: LevelId): LevelId {
  return level;
}

export function getAvailableShortGamePresets(level: LevelId) {
  return SHORT_GAME_PRESETS.filter(
    (preset) =>
      LEVEL_ORDER[level] >= LEVEL_ORDER[preset.minLevel] &&
      (!('maxLevel' in preset) || LEVEL_ORDER[level] <= LEVEL_ORDER[preset.maxLevel]),
  );
}

function latestGameResult(
  results: ActivityResult[],
  isGameTask: (activityId: string) => boolean,
): ActivityResult | undefined {
  return results
    .filter((result) => isGameTask(result.activityId))
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt))[0];
}

export function nextPackOrderTarget(results: ActivityResult[], min = 2, max = 5): number {
  const latest = latestGameResult(results, (id) => /^game-pack-order-v\d+-fresh-/.test(id));
  const initialTarget = min === 2 && max === 5 ? 3 : Math.min(max, min + 2);
  if (!latest) return initialTarget;
  const previousTarget = Number(
    latest.activityId.match(/-q(\d+)$/)?.[1] ??
    latest.activityId.match(/fresh-(\d+)-/)?.[1] ??
    initialTarget,
  );
  return Math.max(min, Math.min(max, previousTarget + (latest.firstAttemptCorrect ? 1 : -1)));
}

export function selectFreshSourceIds(
  gameId: string,
  sourceActivityIds: string[],
  results: ActivityResult[],
  count: number,
): string[] {
  const freshPrefix = new RegExp(`^game-${gameId}-v\\d+-fresh-`);
  const used = new Set(
    results
      .filter((result) => freshPrefix.test(result.activityId))
      .map((result) => result.activityId.replace(freshPrefix, '').replace(/-q\d+$/, '')),
  );
  const next = sourceActivityIds.filter((id) => !used.has(id)).slice(0, count);
  if (next.length === count) return next;

  const latest = results
    .filter((result) => freshPrefix.test(result.activityId))
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt))
    .slice(0, count)
    .map((result) => result.activityId.replace(freshPrefix, '').replace(/-q\d+$/, ''));
  const fallback = sourceActivityIds.filter((id) => !next.includes(id) && !latest.includes(id));
  next.push(...fallback.slice(0, count - next.length));
  if (next.length < count) {
    next.push(...sourceActivityIds.filter((id) => !next.includes(id)).slice(0, count - next.length));
  }
  return next;
}

export function getShortGameProgress(results: ActivityResult[], gameId: ShortGameId) {
  const matching = results.filter((result) => result.activityId.startsWith(`game-${gameId}-`));
  return {
    attempts: matching.length,
    correctFirstTry: matching.filter((result) => result.firstAttemptCorrect).length,
  };
}
