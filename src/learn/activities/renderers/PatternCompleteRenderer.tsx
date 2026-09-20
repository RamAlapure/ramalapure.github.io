import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface PatternCompleteRendererProps {
  activity: Activity & { type: 'PATTERN_COMPLETE' };
  onComplete: OnActivityComplete;
}

export function PatternCompleteRenderer({ activity, onComplete }: PatternCompleteRendererProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = activity.content.choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      <div className="learn-pattern-sequence" aria-hidden="true">
        {activity.content.items.map((item, index) => (
          <span key={index} className="learn-pattern-item">{item}</span>
        ))}
      </div>
      <div className="learn-choices">
        {activity.content.choices.map((choice) => {
          const stateClass =
            answered && choice.id === selectedId
              ? choice.correct
                ? 'is-correct'
                : 'is-wrong'
              : '';

          return (
            <button
              key={choice.id}
              type="button"
              className={`learn-choice learn-pattern-choice ${stateClass}`.trim()}
              aria-label={choice.label}
              onClick={() => handleSelect(choice.id, choice.correct)}
              disabled={answered}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
