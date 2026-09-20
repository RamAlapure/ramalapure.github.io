import { describe, expect, it } from 'vitest';
import { badgeKey, normalizeBadgeKeys, parseBadgeKey } from './badges';

describe('badge keys', () => {
  it('builds level-scoped keys', () => {
    expect(badgeKey('nursery', 'literacy')).toBe('nursery:literacy');
  });

  it('migrates legacy subject-only badges', () => {
    expect(normalizeBadgeKeys(['alphabet', 'nursery:numbers'])).toEqual([
      'nursery:literacy',
      'nursery:numeracy',
    ]);
  });

  it('parses level-scoped keys', () => {
    expect(parseBadgeKey('jkg:phonics')).toEqual({ level: 'jkg', subjectId: 'literacy' });
    expect(parseBadgeKey('alphabet')).toEqual({ level: 'nursery', subjectId: 'literacy' });
  });
});
