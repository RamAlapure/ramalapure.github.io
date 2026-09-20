/** Payload passed from an activity renderer when the child finishes. */
export interface ActivityCompletion {
  correct: boolean;
  /** Total tries within this activity (including the final successful one). */
  attempts: number;
  /** True when the first try was correct. */
  firstAttemptCorrect: boolean;
}

export function activityCompletion(
  correct: boolean,
  attempts = 1,
  firstAttemptCorrect = correct,
): ActivityCompletion {
  const safeAttempts = Math.max(1, attempts);
  return {
    correct,
    attempts: safeAttempts,
    firstAttemptCorrect: firstAttemptCorrect && correct,
  };
}

export function singleAttemptCompletion(correct: boolean): ActivityCompletion {
  return activityCompletion(correct, 1, correct);
}

export type OnActivityComplete = (completion: ActivityCompletion) => void;
