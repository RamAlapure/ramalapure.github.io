import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SpatialPuzzleRendererProps {
  activity: Activity & { type: 'SPATIAL_PUZZLE' };
  onComplete: OnActivityComplete;
}

export function SpatialPuzzleRenderer({ activity, onComplete }: SpatialPuzzleRendererProps) {
  const { tiles, columns, missingIndex, choices } = activity.content;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;

  function choose(id: string) {
    if (answered) return;
    setSelectedId(id);
    completeWithFeedback(choices.find((choice) => choice.id === id)?.correct ?? false, onComplete);
  }

  return (
    <>
      <div
        className="learn-spatial-board"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`${activity.instruction} ${tiles.map((tile, index) => (
          index === missingIndex ? '?' : tile
        )).join(' ')}`}
      >
        {tiles.map((tile, index) => (
          <span
            key={index}
            className={`learn-spatial-tile ${index === missingIndex ? 'is-missing' : ''}`.trim()}
          >
            {index === missingIndex ? selected?.image ?? '?' : tile}
          </span>
        ))}
      </div>
      <div className="learn-image-grid">
        {choices.map((choice) => {
          const stateClass = answered && choice.id === selectedId
            ? choice.correct
              ? 'is-correct'
              : 'is-wrong'
            : '';
          return (
            <button
              key={choice.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={choice.label}
              onClick={() => choose(choice.id)}
              disabled={answered}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{choice.image}</span>
              {activity.content.showChoiceLabels ? (
                <span className="learn-image-choice-label">{choice.label}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
