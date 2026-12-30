import { describe, expect, it } from 'vitest';
import { validateSubjectPack } from './validate';

function subtractionPack(
  totalCount: number,
  subtractCount: number,
  skill = 'subtraction-within-10',
  ageGroup = 'jkg',
) {
  return {
    ageGroup,
    activities: [{
      id: 'jkg-subtraction-validation',
      type: 'ADDITION',
      subjectId: 'math',
      skill,
      ageGroup,
      difficulty: 1,
      instructionKey: 'jkg-math-add-1',
      mode: 'subtraction',
      leftCount: totalCount,
      rightCount: subtractCount,
      totalCount,
      subtractCount,
      itemEmoji: '🍎',
    }],
  };
}

describe('math activity validation', () => {
  it('rejects subtraction that removes more than the starting total', () => {
    const issues = validateSubjectPack(subtractionPack(2, 3), 'test/jkg/math/activities.json', 'jkg');

    expect(issues).toContainEqual({
      path: 'test/jkg/math/activities.json.activities[0].subtractCount',
      message: 'subtractCount cannot exceed totalCount.',
    });
  });

  it('accepts a valid scored subtraction activity', () => {
    expect(validateSubjectPack(subtractionPack(8, 3), 'test/jkg/math/activities.json', 'jkg')).toEqual([]);
  });

  it('rejects operands beyond the range declared by a skill', () => {
    const issues = validateSubjectPack(
      subtractionPack(101, 1, 'subtraction-within-100', 'grade1'),
      'test/grade1/math/activities.json',
      'grade1',
    );

    expect(issues).toContainEqual({
      path: 'test/grade1/math/activities.json.activities[0].skill',
      message: 'Activity result 101 exceeds the declared range of 100 for "subtraction-within-100".',
    });
  });
});
