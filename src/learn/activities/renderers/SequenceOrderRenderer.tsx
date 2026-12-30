import { useMemo, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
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
  const { tUi } = useLearnI18n();
  const correctOrder = activity.content.items;
  const choices = useMemo(
    () => activity.content.choices ?? shuffleChoices(correctOrder),
    [activity.content.choices, correctOrder],
  );
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const correct = answered && pickedIds.every((id, index) => id === correctOrder[index].id);

  function updateOrder(next: string[]) {
    setPickedIds(next);
  }

  function handlePick(itemId: string) {
    if (answered) return;
    if (pickedIds.includes(itemId)) {
      updateOrder(pickedIds.filter((id) => id !== itemId));
      return;
    }
    updateOrder([...pickedIds, itemId]);
  }

  function handleDrop(targetIndex: number, itemId: string) {
    if (answered || !choices.some((item) => item.id === itemId)) return;
    const next = pickedIds.filter((id) => id !== itemId);
    next.splice(Math.min(targetIndex, next.length), 0, itemId);
    updateOrder(next);
  }

  function checkOrder() {
    if (answered || pickedIds.length !== correctOrder.length) return;
    const isCorrect = pickedIds.every((id, index) => id === correctOrder[index].id);
    setAnswered(true);
    completeWithFeedback(isCorrect, onComplete);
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
              aria-pressed={pickIndex >= 0}
              onClick={() => handlePick(item.id)}
              draggable={!answered}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', item.id);
                event.dataTransfer.effectAllowed = 'move';
              }}
              disabled={answered}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{item.image}</span>
              <span className="learn-image-choice-label">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="learn-actions">
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => updateOrder([])}
          disabled={answered || pickedIds.length === 0}
        >
          {tUi('activity.clear')}
        </button>
        <button
          type="button"
          className="learn-btn"
          onClick={checkOrder}
          disabled={answered || pickedIds.length !== correctOrder.length}
        >
          {tUi('games.check')}
        </button>
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
