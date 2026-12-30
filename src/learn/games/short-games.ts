import type { ActivityResult } from '../storage/types';
import { LEVEL_ORDER, type LevelId } from '../curriculum/levels';

export const SHORT_GAME_PRESETS = [
  {
    id: 'pack-order',
    minLevel: 'nursery',
    skill: 'count-objects',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'finish-order',
    minLevel: 'jkg',
    skill: 'missing-addend',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'build-word',
    minLevel: 'jkg',
    skill: 'word-building',
    contentLanguage: 'en',
    revision: 2,
  },
  {
    id: 'shape-hunt',
    minLevel: 'nursery',
    skill: 'shape-recognition',
    contentLanguage: 'selected',
    revision: 2,
  },
  {
    id: 'finish-pattern',
    minLevel: 'jkg',
    skill: 'pattern-complete',
    contentLanguage: 'selected',
    revision: 2,
  },
] as const satisfies readonly {
  id: string;
  minLevel: LevelId;
  skill: string;
  contentLanguage: 'selected' | 'en';
  revision: number;
}[];

export type ShortGameId = (typeof SHORT_GAME_PRESETS)[number]['id'];

export function getShortGameContentLevel(level: LevelId): LevelId {
  return LEVEL_ORDER[level] > LEVEL_ORDER.grade1 ? 'grade1' : level;
}

export function getAvailableShortGamePresets(level: LevelId) {
  const contentLevel = getShortGameContentLevel(level);
  return SHORT_GAME_PRESETS.filter(
    (preset) => LEVEL_ORDER[contentLevel] >= LEVEL_ORDER[preset.minLevel],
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
