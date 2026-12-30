import type { ActivityResult } from '../storage/types';
import type { LevelId } from '../curriculum/levels';

export const SHORT_GAME_PRESETS = [
  {
    id: 'pack-order',
    level: 'nursery',
    skill: 'count-objects',
    contentLanguage: 'selected',
    revision: 1,
    sourceActivityIds: ['numbers-count-2', 'numbers-count-4', 'numbers-count-3'],
    templateLimits: { minQuantity: 2, maxQuantity: 5 },
  },
  {
    id: 'finish-order',
    level: 'skg',
    skill: 'missing-addend',
    contentLanguage: 'selected',
    revision: 1,
    sourceActivityIds: ['skg-math-missing-3', 'skg-math-missing-12', 'skg-math-missing-19', 'skg-math-missing-20'],
    templateLimits: { minTotal: 6, maxTotal: 10 },
  },
  {
    id: 'build-word',
    level: 'jkg',
    skill: 'word-building',
    contentLanguage: 'en',
    revision: 1,
    sourceActivityIds: ['jkg-words-build-map', 'jkg-words-build-mat', 'jkg-words-build-tap'],
    templateLimits: { maxLetters: 3, soundPattern: 'consonant-vowel-consonant' },
  },
  {
    id: 'shape-hunt',
    level: 'nursery',
    skill: 'shape-recognition',
    contentLanguage: 'selected',
    revision: 1,
    sourceActivityIds: [
      'shapes-find-circle',
      'shapes-find-square',
      'shapes-find-triangle',
      'shapes-find-rectangle',
      'shapes-find-oval',
    ],
    templateLimits: { choices: 5 },
  },
  {
    id: 'finish-pattern',
    level: 'jkg',
    skill: 'pattern-complete',
    contentLanguage: 'selected',
    revision: 1,
    sourceActivityIds: [
      'jkg-patterns-ab-red-blue-1',
      'jkg-patterns-ab-circle-square-2',
      'jkg-patterns-aab-star-3',
      'jkg-patterns-abc-colors-4',
      'jkg-patterns-grow-plant-5',
    ],
    templateLimits: { choices: 3 },
  },
] as const satisfies readonly {
  id: string;
  level: LevelId;
  skill: string;
  contentLanguage: 'selected' | 'en';
  revision: number;
  sourceActivityIds: readonly string[];
  templateLimits: Record<string, number | string>;
}[];

export type ShortGameId = (typeof SHORT_GAME_PRESETS)[number]['id'];

function latestGameResult(
  results: ActivityResult[],
  isGameTask: (activityId: string) => boolean,
): ActivityResult | undefined {
  return results
    .filter((result) => isGameTask(result.activityId))
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt))[0];
}

export function nextPackOrderTarget(results: ActivityResult[]): number {
  const latest = latestGameResult(results, (id) => /^game-pack-order-v\d+-fresh-/.test(id));
  if (!latest) return 3;
  const previousTarget = Number(latest.activityId.match(/fresh-(\d+)-/)?.[1] ?? 3);
  return Math.max(2, Math.min(5, previousTarget + (latest.firstAttemptCorrect ? 1 : -1)));
}

export function nextFinishOrderTarget(results: ActivityResult[]): number {
  const latest = latestGameResult(results, (id) => /^game-finish-order-v\d+-fresh-/.test(id));
  if (!latest) return 9;
  const previousTarget = Number(latest.activityId.match(/fresh-(\d+)-/)?.[1] ?? 9);
  return Math.max(6, Math.min(10, previousTarget + (latest.firstAttemptCorrect ? 1 : -1)));
}

export function selectFreshWordId(
  wordActivityIds: string[],
  results: ActivityResult[],
): string {
  const freshCandidates = wordActivityIds.filter(
    (id) => id !== 'jkg-words-build-map' && id !== 'jkg-words-build-mat',
  );
  const used = new Set(
    results
      .filter((result) => /^game-build-word-v\d+-fresh-/.test(result.activityId))
      .map((result) => result.activityId.replace(/^game-build-word-v\d+-fresh-/, '')),
  );
  if (used.size === 0 && freshCandidates.includes('jkg-words-build-tap')) {
    return 'jkg-words-build-tap';
  }
  const next = freshCandidates.find((id) => !used.has(id));
  if (next) return next;

  const mostRecent = latestGameResult(results, (id) => /^game-build-word-v\d+-fresh-/.test(id));
  const lastId = mostRecent?.activityId.replace(/^game-build-word-v\d+-fresh-/, '');
  return freshCandidates.find((id) => id !== lastId) ?? freshCandidates[0] ?? '';
}

export function selectFreshSourceId(
  gameId: string,
  sourceActivityIds: string[],
  results: ActivityResult[],
): string {
  const freshPrefix = new RegExp(`^game-${gameId}-v\\d+-fresh-`);
  const used = new Set(
    results
      .filter((result) => freshPrefix.test(result.activityId))
      .map((result) => result.activityId.replace(freshPrefix, '')),
  );
  const next = sourceActivityIds.find((id) => !used.has(id));
  if (next) return next;

  const latest = latestGameResult(results, (id) => freshPrefix.test(id));
  const lastId = latest?.activityId.replace(freshPrefix, '');
  return sourceActivityIds.find((id) => id !== lastId) ?? sourceActivityIds[0] ?? '';
}

export function getShortGameProgress(results: ActivityResult[], gameId: ShortGameId) {
  const matching = results.filter((result) => result.activityId.startsWith(`game-${gameId}-`));
  return {
    attempts: matching.length,
    correctFirstTry: matching.filter((result) => result.firstAttemptCorrect).length,
  };
}
