import { describe, expect, it } from 'vitest';
import { compileActivity } from './compile';
import type { ActivityAuthoring, CountingAuthoring } from './types';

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

  it('compiles the new interaction varieties', () => {
    const definitions: ActivityAuthoring[] = [
      {
        id: 'test-sequence',
        type: 'SEQUENCE_ORDER',
        subjectId: 'games',
        skill: 'sequence',
        instructionKey: 'test-sequence',
        instruction: 'Put these in order.',
        showLabelsInSlots: true,
        items: [
          { id: 'first', label: 'First', image: '1' },
          { id: 'second', label: 'Second', image: '2' },
        ],
      },
      {
        id: 'test-ten-frame',
        type: 'TEN_FRAME',
        subjectId: 'numbers',
        skill: 'ten-frame',
        instructionKey: 'test-ten-frame',
        instruction: 'How many counters?',
        itemEmoji: '🔵',
        count: 4,
        choices: [3, 4, 5],
      },
      {
        id: 'test-memory',
        type: 'MEMORY_MATCH',
        subjectId: 'games',
        skill: 'memory-pairs',
        instructionKey: 'test-memory',
        instruction: 'Find the pairs.',
        pairs: [{ id: 'one', left: '1', right: '⚫' }],
      },
      {
        id: 'test-spatial',
        type: 'SPATIAL_PUZZLE',
        subjectId: 'games',
        skill: 'spatial-puzzles',
        instructionKey: 'test-spatial',
        instruction: 'Complete the grid.',
        tiles: ['🔴', '?'],
        columns: 2,
        missingIndex: 1,
        options: [
          { id: 'red', label: 'Red', image: '🔴' },
          { id: 'blue', label: 'Blue', image: '🔵' },
        ],
        answer: 'red',
      },
      {
        id: 'test-drawing',
        type: 'DRAWING',
        subjectId: 'art',
        skill: 'creative-art',
        instructionKey: 'test-drawing',
        instruction: 'Draw a picture.',
        palette: ['#000000', '#ffffff'],
      },
      {
        id: 'test-open-writing',
        type: 'OPEN_WRITING',
        subjectId: 'writing',
        skill: 'open-writing',
        instructionKey: 'test-open-writing',
        instruction: 'Write a sentence.',
      },
    ];

    const activities = definitions.map((definition) => compileActivity(definition));
    expect(activities.map((activity) => activity.type)).toEqual([
      'SEQUENCE_ORDER',
      'TEN_FRAME',
      'MEMORY_MATCH',
      'SPATIAL_PUZZLE',
      'DRAWING',
      'OPEN_WRITING',
    ]);

    const sequence = activities[0];
    expect(sequence.type === 'SEQUENCE_ORDER' && sequence.content.choices?.map(({ id }) => id).sort())
      .toEqual(['first', 'second']);
    expect(sequence.type === 'SEQUENCE_ORDER' && sequence.content.showLabelsInSlots).toBe(true);
    const puzzle = activities[3];
    expect(puzzle.type === 'SPATIAL_PUZZLE' && puzzle.content.choices.find(({ correct }) => correct)?.id)
      .toBe('red');
    const writing = activities[5];
    expect(writing.type === 'OPEN_WRITING' && writing.content.maxLength).toBe(500);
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
