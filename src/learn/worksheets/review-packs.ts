import type { LevelId } from '../curriculum/levels';
import { getWorksheet, type WorksheetDefinition, type WorksheetId } from './registry';

export const REVIEW_QUARTERS = ['q1', 'q2', 'q3', 'q4'] as const;
export type ReviewQuarter = (typeof REVIEW_QUARTERS)[number];

export type ReviewPackSelection =
  | {
      ok: true;
      quarter: ReviewQuarter;
      worksheets: WorksheetDefinition[];
    }
  | {
      ok: false;
      reason: 'invalid-quarter' | 'empty-selection' | 'invalid-worksheet' | 'wrong-level';
    };

export type SavedReviewWorksheets =
  | { ok: true; worksheetIds: WorksheetId[] }
  | { ok: false; reason: 'invalid-worksheet' | 'wrong-level' };

export function reviewPackStorageKey(level: LevelId, quarter: ReviewQuarter): string {
  return `learn.worksheet-review.${level}.${quarter}`;
}

export function parseReviewQuarter(value: string | null): ReviewQuarter | undefined {
  return REVIEW_QUARTERS.find((quarter) => quarter === value);
}

export function reviewPackBackHref(quarter: ReviewQuarter): string {
  return `/learn/?worksheets=1&reviewQuarter=${quarter}`;
}

export function parseSavedReviewWorksheets(level: LevelId, value: string | null): SavedReviewWorksheets {
  if (value === null) return { ok: true, worksheetIds: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return { ok: false, reason: 'invalid-worksheet' };
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('worksheetIds' in parsed) ||
    !Array.isArray(parsed.worksheetIds) ||
    !parsed.worksheetIds.every((id): id is string => typeof id === 'string')
  ) {
    return { ok: false, reason: 'invalid-worksheet' };
  }

  const worksheets = [...new Set(parsed.worksheetIds)].map((id) => getWorksheet(id));
  if (worksheets.some((worksheet) => !worksheet)) {
    return { ok: false, reason: 'invalid-worksheet' };
  }
  const validWorksheets = worksheets.filter(
    (worksheet): worksheet is WorksheetDefinition => worksheet !== undefined,
  );
  if (validWorksheets.some((worksheet) => worksheet.level !== level)) {
    return { ok: false, reason: 'wrong-level' };
  }

  return { ok: true, worksheetIds: validWorksheets.map(({ id }) => id) };
}

export function parseReviewPackSelection(level: LevelId, params: URLSearchParams): ReviewPackSelection {
  const quarter = parseReviewQuarter(params.get('quarter'));
  if (!quarter) return { ok: false, reason: 'invalid-quarter' };

  const requestedIds = params.getAll('worksheet');
  if (requestedIds.length === 0 || requestedIds.every((id) => !id.trim())) {
    return { ok: false, reason: 'empty-selection' };
  }
  if (requestedIds.some((id) => !id.trim())) return { ok: false, reason: 'invalid-worksheet' };

  const worksheets = [...new Set(requestedIds)].map((id) => getWorksheet(id));
  if (worksheets.some((worksheet) => !worksheet)) {
    return { ok: false, reason: 'invalid-worksheet' };
  }

  const validWorksheets = worksheets.filter(
    (worksheet): worksheet is WorksheetDefinition => worksheet !== undefined,
  );
  if (validWorksheets.some((worksheet) => worksheet.level !== level)) {
    return { ok: false, reason: 'wrong-level' };
  }

  return { ok: true, quarter, worksheets: validWorksheets };
}

export function buildReviewPackHref(
  level: LevelId,
  quarter: ReviewQuarter,
  worksheetIds: readonly WorksheetId[],
): string {
  if (worksheetIds.length === 0) throw new Error('A review pack needs at least one worksheet.');

  const worksheets = [...new Set(worksheetIds)].map((id) => getWorksheet(id));
  if (worksheets.some((worksheet) => !worksheet || worksheet.level !== level)) {
    throw new Error('Review pack worksheets must belong to the selected class.');
  }

  const params = new URLSearchParams({ quarter });
  for (const worksheetId of new Set(worksheetIds)) {
    params.append('worksheet', worksheetId);
  }

  return `/learn/worksheets/review/${level}/?${params.toString()}`;
}
