import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SequenceOrderRendererProps {
  activity: Activity & { type: 'SEQUENCE_ORDER' };
  onComplete: OnActivityComplete;
}

export function SequenceOrderRenderer({ activity, onComplete }: SequenceOrderRendererProps) {
  const correctOrder = activity.content.items;
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const answered = pickedIds.length === correctOrder.length;
  const correct = answered && pickedIds.every((id, index) => id === correctOrder[index].id);

  function handlePick(itemId: string) {
    if (answered || pickedIds.includes(itemId)) return;
    const next = [...pickedIds, itemId];
    setPickedIds(next);
    if (next.length === correctOrder.length) {
      const isCorrect = next.every((id, index) => id === correctOrder[index].id);
      completeWithFeedback(isCorrect, onComplete);
    }
  }

  return (
    <>
      <div className="learn-sequence-slots">
        {correctOrder.map((_, index) => {
          const pickedId = pickedIds[index];
          const picked = pickedId
            ? activity.content.items.find((item) => item.id === pickedId)
            : null;
          return (
            <span key={index} className="learn-sequence-slot">
              {picked ? (
                <>
                  <span className="learn-sequence-slot-num">{index + 1}</span>
                  <span className="learn-sequence-slot-item">{picked.image}</span>
                </>
              ) : (
                <span className="learn-sequence-slot-num">{index + 1}</span>
              )}
            </span>
          );
        })}
      </div>
      <div className="learn-image-grid">
        {activity.content.items.map((item) => {
          const pickIndex = pickedIds.indexOf(item.id);
          const stateClass = pickIndex >= 0
            ? answered
              ? pickIndex === correctOrder.findIndex((entry) => entry.id === item.id)
                ? 'is-correct'
                : 'is-wrong'
              : 'is-selected'
            : '';
          return (
            <button
              key={item.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={item.label}
              onClick={() => handlePick(item.id)}
              disabled={answered || pickIndex >= 0}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{item.image}</span>
              <span className="learn-image-choice-label">{item.label}</span>
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
