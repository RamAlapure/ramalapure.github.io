import { describe, expect, it } from 'vitest';
import { LEVELS, nextLevel, normalizeLevel, previousLevel } from './levels';

describe('normalizeLevel', () => {
  it('maps legacy class1 to grade1', () => {
    expect(normalizeLevel('class1')).toBe('grade1');
  });

  it('preserves known levels', () => {
    for (const level of LEVELS) {
      expect(normalizeLevel(level)).toBe(level);
    }
  });

  it('falls back to nursery for unknown values', () => {
    expect(normalizeLevel('kindergarten')).toBe('nursery');
    expect(normalizeLevel(undefined)).toBe('nursery');
  });
});

describe('level order', () => {
  it('walks the ladder in sequence', () => {
    expect(previousLevel('jkg')).toBe('nursery');
    expect(nextLevel('nursery')).toBe('jkg');
    expect(nextLevel('grade1')).toBe('grade2');
    expect(nextLevel('grade2')).toBe('grade3');
    expect(nextLevel('grade3')).toBeNull();
    expect(previousLevel('grade3')).toBe('grade2');
    expect(previousLevel('nursery')).toBeNull();
  });
});
