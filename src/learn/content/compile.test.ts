import { describe, expect, it } from 'vitest';
import { compileActivity } from './compile';
import type { CountingAuthoring } from './types';

describe('compileActivity', () => {
  it('compiles counting activities with level metadata', () => {
    const definition: CountingAuthoring = {
      id: 'test-count',
      type: 'COUNTING',
      subjectId: 'numbers',
      skill: 'count-objects',
      instructionKey: 'numbers-count-1',
      instruction: 'How many apples?',
      itemEmoji: '🍎',
      count: 3,
      difficulty: 1,
    };

    const activity = compileActivity(definition, 'nursery');
    expect(activity.type).toBe('COUNTING');
    expect(activity.ageGroup).toBe('nursery');
    expect(activity.content.count).toBe(3);
  });

  it('compiles addition activities', () => {
    const definition = {
      id: 'jkg-math-add-test',
      type: 'ADDITION' as const,
      subjectId: 'math' as const,
      skill: 'addition-within-10',
      instructionKey: 'jkg-math-add-test',
      instruction: 'How many in all?',
      leftCount: 2,
      rightCount: 3,
      itemEmoji: '🍎',
      difficulty: 1,
    };
    const activity = compileActivity(definition, 'jkg');
    expect(activity.type).toBe('ADDITION');
    expect(activity.content.choices).toContain(5);
    expect(activity.content.mode).toBe('addition');
  });

  it('preserves outcomeCode on grade1 activities', () => {
    const definition = {
      id: 'g1-test-count',
      type: 'COUNTING' as const,
      subjectId: 'numbers' as const,
      skill: 'count-objects-100',
      instructionKey: 'g1-test-count',
      instruction: 'How many?',
      itemEmoji: '🍎',
      count: 50,
      outcomeCode: 'FS.N1.1',
      difficulty: 2,
    };
    const activity = compileActivity(definition, 'grade1');
    expect(activity.outcomeCode).toBe('FS.N1.1');
    expect(activity.ageGroup).toBe('grade1');
  });

  it('throws when instruction is missing', () => {
    const definition: CountingAuthoring = {
      id: 'test-count',
      type: 'COUNTING',
      subjectId: 'numbers',
      skill: 'count-objects',
      instructionKey: 'numbers-count-1',
      itemEmoji: '🍎',
      count: 3,
    };

    expect(() => compileActivity(definition, 'nursery')).toThrow(/missing a resolved instruction/);
  });
});
