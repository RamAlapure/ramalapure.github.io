import { describe, expect, it } from 'vitest';
import type { Activity } from '../app/types';
import {
  activityDifficultyBand,
  difficultyDistance,
  targetDifficultyForMastery,
} from './difficulty';

function activity(difficulty: number): Activity {
  return {
    id: `test-${difficulty}`,
    type: 'MULTIPLE_CHOICE',
    subjectId: 'math',
    skill: 'compare-quantity',
    instructionKey: 'test',
    instruction: 'Test',
    difficulty,
    ageGroup: 'jkg',
    content: {
      prompt: 'Pick',
      choices: [
        { id: 'a', label: 'A', correct: true },
        { id: 'b', label: 'B', correct: false },
      ],
    },
  };
}

describe('activityDifficultyBand', () => {
  it('uses authored difficulty on activities', () => {
    expect(activityDifficultyBand(activity(3))).toBe(3);
  });
});

describe('difficultyDistance', () => {
  it('measures distance from authored band', () => {
    expect(difficultyDistance(activity(2), 3)).toBe(1);
    expect(difficultyDistance(activity(3), 3)).toBe(0);
  });
});

describe('targetDifficultyForMastery', () => {
  it('falls back to overall mastery when no band history exists', () => {
    expect(targetDifficultyForMastery(80, 5)).toBe(3);
    expect(targetDifficultyForMastery(40, 4)).toBe(1);
  });
});
