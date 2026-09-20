import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface MultipleChoiceRendererProps {
  activity: Activity & { type: 'MULTIPLE_CHOICE' };
  onComplete: OnActivityComplete;
}

export function MultipleChoiceRenderer({ activity, onComplete }: MultipleChoiceRendererProps) {
  const indicLetters =
    (activity.subjectId === 'hindi' || activity.subjectId === 'marathi') &&
    activity.skill.includes('letter-recognition');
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
              className={`learn-choice ${indicLetters ? 'is-indic-letter' : ''} ${stateClass}`.trim()}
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
