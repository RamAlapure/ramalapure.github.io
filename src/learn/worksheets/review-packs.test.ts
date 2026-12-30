import { describe, expect, it } from 'vitest';
import {
  buildReviewPackHref,
  parseReviewPackSelection,
  parseReviewQuarter,
  parseSavedReviewWorksheets,
  reviewPackBackHref,
  reviewPackStorageKey,
} from './review-packs';

describe('worksheet review packs', () => {
  it('builds a quarter-specific link for selected worksheets in the same class', () => {
    expect(buildReviewPackHref('skg', 'q2', ['skg-make-ten', 'skg-subtraction'])).toBe(
      '/learn/worksheets/review/skg/?quarter=q2&worksheet=skg-make-ten&worksheet=skg-subtraction',
    );
  });

  it('parses valid worksheet selections and removes duplicates', () => {
    const result = parseReviewPackSelection(
      'skg',
      new URLSearchParams('quarter=q1&worksheet=skg-make-ten&worksheet=skg-make-ten'),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected a valid review pack.');
    expect(result.quarter).toBe('q1');
    expect(result.worksheets.map(({ id }) => id)).toEqual(['skg-make-ten']);
  });

  it('rejects invalid quarters, empty selections, unknown worksheets, and cross-grade sheets', () => {
    expect(parseReviewPackSelection('skg', new URLSearchParams('quarter=q5&worksheet=skg-make-ten'))).toEqual({
      ok: false,
      reason: 'invalid-quarter',
    });
    expect(parseReviewPackSelection('skg', new URLSearchParams('quarter=q1'))).toEqual({
      ok: false,
      reason: 'empty-selection',
    });
    expect(parseReviewPackSelection('skg', new URLSearchParams('quarter=q1&worksheet=unknown'))).toEqual({
      ok: false,
      reason: 'invalid-worksheet',
    });
    expect(parseReviewPackSelection('skg', new URLSearchParams('quarter=q1&worksheet=grade1-maths'))).toEqual({
      ok: false,
      reason: 'wrong-level',
    });
    expect(() => buildReviewPackHref('skg', 'q1', ['grade1-maths'])).toThrow(
      'Review pack worksheets must belong to the selected class.',
    );
  });

  it('saves and restores a validated quarter selection per class', () => {
    expect(reviewPackStorageKey('grade1', 'q3')).toBe('learn.worksheet-review.grade1.q3');
    expect(parseSavedReviewWorksheets('grade1', null)).toEqual({ ok: true, worksheetIds: [] });
    expect(parseSavedReviewWorksheets('grade1', '{"worksheetIds":["grade1-maths"]}')).toEqual({
      ok: true,
      worksheetIds: ['grade1-maths'],
    });
    expect(parseSavedReviewWorksheets('grade1', '{"worksheetIds":["skg-subtraction"]}')).toEqual({
      ok: false,
      reason: 'wrong-level',
    });
    expect(parseSavedReviewWorksheets('grade1', 'not json')).toEqual({
      ok: false,
      reason: 'invalid-worksheet',
    });
  });

  it('returns to the same quarter selection after printing', () => {
    expect(parseReviewQuarter('q4')).toBe('q4');
    expect(parseReviewQuarter('q0')).toBeUndefined();
    expect(reviewPackBackHref('q3')).toBe('/learn/?worksheets=1&reviewQuarter=q3');
  });
});
