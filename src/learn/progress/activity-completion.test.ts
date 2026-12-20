import { describe, expect, it } from 'vitest';
import { activityCompletion, unassessedCompletion } from './activity-completion';

describe('activityCompletion', () => {
  it('marks creative completion as unassessed', () => {
    expect(unassessedCompletion()).toEqual({
      correct: true,
      attempts: 1,
      firstAttemptCorrect: false,
      assessed: false,
    });
  });

  it('keeps scored activities assessed by default', () => {
    expect(activityCompletion(true).assessed).toBe(true);
  });
});
