import { describe, expect, it } from 'vitest';
import type { Activity, PlaceValueQuestion } from '../app/types';
import {
  firstPlaceValueQuestionId,
  getPlaceValuePlaceForAnswer,
  getPlaceValueQuestionDetails,
} from './place-value-question';

const question: PlaceValueQuestion = {
  number: 3671,
  digit: 6,
  place: 'hundreds',
};

function multipleChoice(
  id: string,
  placeValueQuestion?: PlaceValueQuestion,
): Extract<Activity, { type: 'MULTIPLE_CHOICE' }> {
  return {
    id,
    type: 'MULTIPLE_CHOICE',
    subjectId: 'math',
    skill: 'place-value-to-10000',
    ageGroup: 'grade3',
    difficulty: 2,
    instruction: 'Choose the value.',
    content: {
      choices: [],
      placeValueQuestion,
    },
  };
}

describe('place-value question helpers', () => {
  it('builds the place-value chart and target value for a digit question', () => {
    expect(getPlaceValueQuestionDetails(question)).toEqual({
      columns: [
        { place: 'thousands', digit: 3 },
        { place: 'hundreds', digit: 6 },
        { place: 'tens', digit: 7 },
        { place: 'ones', digit: 1 },
      ],
      targetIndex: 1,
      value: 600,
    });
  });

  it('identifies place-value distractors by their place', () => {
    expect(getPlaceValuePlaceForAnswer(6, 60)).toBe('tens');
    expect(getPlaceValuePlaceForAnswer(6, 6000)).toBe('thousands');
    expect(getPlaceValuePlaceForAnswer(6, 650)).toBeUndefined();
  });

  it('selects only the first place-value question in a session for the scaffold', () => {
    expect(firstPlaceValueQuestionId([
      multipleChoice('unscaffolded'),
      multipleChoice('first-place-value', question),
      multipleChoice('later-place-value', question),
    ])).toBe('first-place-value');
  });
});
