import type { ActivityCompletion } from '../progress/activity-completion';
import { singleAttemptCompletion } from '../progress/activity-completion';

export function completeWithFeedback(
  correct: boolean,
  onComplete: (completion: ActivityCompletion) => void,
  delayMs = 900,
): ReturnType<typeof setTimeout> {
  return window.setTimeout(() => onComplete(singleAttemptCompletion(correct)), delayMs);
}

export function completeWithFeedbackDetailed(
  completion: ActivityCompletion,
  onComplete: (completion: ActivityCompletion) => void,
  delayMs = 900,
): ReturnType<typeof setTimeout> {
  return window.setTimeout(() => onComplete(completion), delayMs);
}
