import { useMemo, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SequenceOrderRendererProps {
  activity: Activity & { type: 'SEQUENCE_ORDER' };
  onComplete: OnActivityComplete;
}

function shuffleChoices<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function SequenceOrderRenderer({ activity, onComplete }: SequenceOrderRendererProps) {
  const correctOrder = activity.content.items;
  const choices = useMemo(
    () => activity.content.choices ?? shuffleChoices(correctOrder),
    [activity.content.choices, correctOrder],
  );
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const answered = pickedIds.length === correctOrder.length;
  const correct = answered && pickedIds.every((id, index) => id === correctOrder[index].id);

  function commitOrder(next: string[]) {
    setPickedIds(next);
    if (next.length === correctOrder.length) {
      completeWithFeedback(next.every((id, index) => id === correctOrder[index].id), onComplete);
    }
  }

  function handlePick(itemId: string) {
    if (answered || pickedIds.includes(itemId)) return;
    commitOrder([...pickedIds, itemId]);
  }

  function handleDrop(targetIndex: number, itemId: string) {
    if (answered) return;
    const next = pickedIds.filter((id) => id !== itemId);
    next.splice(Math.min(targetIndex, next.length), 0, itemId);
    commitOrder(next);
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
            <span
              key={index}
              className="learn-sequence-slot"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleDrop(index, event.dataTransfer.getData('text/plain'));
              }}
            >
              {picked ? (
                <>
                  <span className="learn-sequence-slot-num">{index + 1}</span>
                  <span className="learn-sequence-slot-item">{picked.image}</span>
                  {activity.content.showLabelsInSlots ? (
                    <span className="learn-sequence-slot-label">{picked.label}</span>
                  ) : null}
                </>
              ) : (
                <span className="learn-sequence-slot-num">{index + 1}</span>
              )}
            </span>
          );
        })}
      </div>
      <div className="learn-image-grid">
        {choices.map((item) => {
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
              draggable={!answered}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', item.id);
                event.dataTransfer.effectAllowed = 'move';
              }}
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
