import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface ReadComprehendRendererProps {
  activity: Activity & { type: 'READ_COMPREHEND' };
  onComplete: OnActivityComplete;
}

export function ReadComprehendRenderer({ activity, onComplete }: ReadComprehendRendererProps) {
  const { passage, choices } = activity.content;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      <div className="learn-reading-passage">
        {passage.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
      <div className="learn-choices">
        {choices.map((choice) => {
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
              className={`learn-choice ${stateClass}`.trim()}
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
