import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface OddOneOutRendererProps {
  activity: Activity & { type: 'ODD_ONE_OUT' };
  onComplete: OnActivityComplete;
}

export function OddOneOutRenderer({ activity, onComplete }: OddOneOutRendererProps) {
  const { items, answerId } = activity.content;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const correct = selectedId === answerId;

  function handleSelect(itemId: string) {
    if (answered) return;
    setSelectedId(itemId);
    completeWithFeedback(itemId === answerId, onComplete);
  }

  return (
    <>
      <div className="learn-image-grid">
        {items.map((item) => {
          const stateClass =
            answered && item.id === selectedId
              ? item.id === answerId
                ? 'is-correct'
                : 'is-wrong'
              : '';
          return (
            <button
              key={item.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={item.label}
              onClick={() => handleSelect(item.id)}
              disabled={answered}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{item.image}</span>
              {activity.content.showChoiceLabels ? (
                <span className="learn-image-choice-label">{item.label}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
