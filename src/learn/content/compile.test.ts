import { describe, expect, it } from 'vitest';
import { compileActivity } from './compile';
import type {
  ActivityAuthoring,
  ConceptLessonAuthoring,
  CountingAuthoring,
  MultipleChoiceAuthoring,
} from './types';
import { serializeActivity } from './serialize';
import { validateSubjectPack } from './validate';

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

  it('preserves and validates authored place-value question details', () => {
    const definition: MultipleChoiceAuthoring = {
      id: 'grade3-place-value-test',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'place-value-to-10000',
      instructionKey: 'grade3-place-value-test',
      instruction: 'What is the value of 6 in 3,671?',
      options: [
        { id: '6000', label: '6,000' },
        { id: '600', label: '600' },
        { id: '60', label: '60' },
      ],
      answer: '600',
      placeValueQuestion: { number: 3671, digit: 6, place: 'hundreds' },
    };

    const activity = compileActivity(definition, 'grade3');
    expect(activity.type).toBe('MULTIPLE_CHOICE');
    if (activity.type !== 'MULTIPLE_CHOICE') throw new Error('Expected multiple-choice activity.');
    expect(activity.content.placeValueQuestion).toEqual(definition.placeValueQuestion);
    expect(serializeActivity(activity)).toMatchObject({
      placeValueQuestion: { number: 3671, digit: 6, place: 'hundreds' },
    });

    expect(() => compileActivity({ ...definition, answer: '60' }, 'grade3'))
      .toThrow(/place-value answer must be 600/);
    expect(() => compileActivity({
      ...definition,
      placeValueQuestion: { number: 3671, digit: 6, place: 'tens' },
    }, 'grade3')).toThrow(/does not match the specified place/);
  });

  it('preserves multiplication models and verifies the product answer', () => {
    const definition: MultipleChoiceAuthoring = {
      id: 'grade2-multiplication-test',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'multiplication-arrays',
      instructionKey: 'multiplication-practice-instruction',
      instruction: 'Count the array.',
      options: [
        { id: '10', label: '10' },
        { id: '12', label: '12' },
        { id: '14', label: '14' },
      ],
      answer: '12',
      multiplicationQuestion: { groups: 3, itemsPerGroup: 4 },
    };

    const activity = compileActivity(definition, 'grade2');
    expect(activity.type).toBe('MULTIPLE_CHOICE');
    if (activity.type !== 'MULTIPLE_CHOICE') throw new Error('Expected multiple-choice activity.');
    expect(activity.content.multiplicationQuestion).toEqual(definition.multiplicationQuestion);
    expect(serializeActivity(activity)).toMatchObject({
      multiplicationQuestion: { groups: 3, itemsPerGroup: 4 },
    });

    expect(() => compileActivity({ ...definition, answer: '14' }, 'grade2'))
      .toThrow(/multiplication answer must be 12/);
    expect(() => compileActivity({
      ...definition,
      multiplicationQuestion: { groups: 0, itemsPerGroup: 4 },
    }, 'grade2')).toThrow(/factors must be positive integers/);
  });

  it('preserves a non-multiplication math model and rejects competing scaffolds', () => {
    const definition: MultipleChoiceAuthoring = {
      id: 'grade3-division-model-test',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'division-remainders',
      instructionKey: 'division-remainder-instruction',
      instruction: 'How many objects are left over?',
      options: [
        { id: '0', label: '0' },
        { id: '1', label: '1' },
        { id: '2', label: '2' },
      ],
      answer: '1',
      mathModelQuestion: { kind: 'division', total: 29, groups: 4, ask: 'remainder' },
    };

    const activity = compileActivity(definition, 'grade3');
    expect(activity.type).toBe('MULTIPLE_CHOICE');
    if (activity.type !== 'MULTIPLE_CHOICE') throw new Error('Expected multiple-choice activity.');
    expect(activity.content.mathModelQuestion).toEqual(definition.mathModelQuestion);
    expect(serializeActivity(activity)).toMatchObject({
      mathModelQuestion: { kind: 'division', total: 29, groups: 4, ask: 'remainder' },
    });

    expect(() => compileActivity({
      ...definition,
      multiplicationQuestion: { groups: 2, itemsPerGroup: 3 },
    }, 'grade3')).toThrow(/only one question scaffold/);
  });

  it('rejects math model metadata outside its supported learning range', () => {
    const issues = validateSubjectPack({
      ageGroup: 'grade3',
      activities: [{
        id: 'grade3-invalid-fraction-test',
        type: 'MULTIPLE_CHOICE',
        subjectId: 'math',
        skill: 'division-remainders',
        instructionKey: 'division-remainder-instruction',
        options: [{ id: '1', label: '1' }, { id: '2', label: '2' }],
        answer: '1',
        mathModelQuestion: { kind: 'fraction', numerator: 5, denominator: 4 },
      }],
    }, 'grade3/math/activities.json', 'grade3');

    expect(issues.some((issue) =>
      issue.path.endsWith('.mathModelQuestion') &&
      issue.message.includes('outside the supported learning range'),
    )).toBe(true);
  });

  it('serializes the typed multiplication concept simulation', () => {
    const definition: ConceptLessonAuthoring = {
      id: 'grade1-multiplication-lesson-test',
      type: 'CONCEPT_LESSON',
      subjectId: 'math',
      skill: 'multiplication-equal-groups',
      instructionKey: 'multiplication-instruction',
      instruction: 'Build equal groups.',
      titleKey: 'multiplication-title',
      title: 'Multiply with equal groups',
      explanationKey: 'multiplication-explanation',
      explanation: 'Multiplication counts equal groups.',
      workedExampleKey: 'multiplication-example',
      workedExample: '3 groups of 4 make 12.',
      multiplicationSimulation: {
        leftFactor: 3,
        rightFactor: 4,
        model: 'equal-groups',
        notation: 'multiplication',
      },
    };

    const activity = compileActivity(definition, 'grade1');
    expect(activity.type).toBe('CONCEPT_LESSON');
    expect(serializeActivity(activity)).toMatchObject({
      multiplicationSimulation: {
        leftFactor: 3,
        rightFactor: 4,
        model: 'equal-groups',
        notation: 'multiplication',
      },
    });

  });

  it('serializes the typed math model concept simulation', () => {
    const definition: ConceptLessonAuthoring = {
      id: 'grade2-measurement-lesson-test',
      type: 'CONCEPT_LESSON',
      subjectId: 'math',
      skill: 'measurement-standard-units',
      instructionKey: 'measurement-model-instruction',
      instruction: 'Read the marked amount.',
      titleKey: 'measurement-model-title',
      title: 'Measure with standard units',
      explanationKey: 'measurement-model-explanation',
      explanation: 'Standard units help everyone measure in the same way.',
      workedExampleKey: 'measurement-model-example',
      workedExample: 'The ribbon is 25 cm long.',
      mathModelSimulation: { kind: 'measurement', amount: 25, maximum: 100, unit: 'cm' },
    };

    const activity = compileActivity(definition, 'grade2');
    expect(activity.type).toBe('CONCEPT_LESSON');
    expect(serializeActivity(activity)).toMatchObject({
      mathModelSimulation: { kind: 'measurement', amount: 25, maximum: 100, unit: 'cm' },
    });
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
