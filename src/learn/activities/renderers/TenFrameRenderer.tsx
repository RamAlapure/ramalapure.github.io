import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { digitLabel } from '../../i18n/letters';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface TenFrameRendererProps {
  activity: Activity & { type: 'TEN_FRAME' };
  onComplete: OnActivityComplete;
}

export function TenFrameRenderer({ activity, onComplete }: TenFrameRendererProps) {
  const { tUiDigits, language, formatCount } = useLearnI18n();
  const { count, itemEmoji, choices } = activity.content;
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === count;

  function choose(value: number) {
    if (answered) return;
    setSelected(value);
    completeWithFeedback(value === count, onComplete);
  }

  return (
    <>
      <div
        className="learn-ten-frame"
        role="img"
        aria-label={tUiDigits('tenFrame.display', { count })}
      >
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} className={`learn-ten-frame-cell ${index < count ? 'is-filled' : ''}`.trim()}>
            {index < count ? itemEmoji : null}
          </span>
        ))}
      </div>
      <div className="learn-choices learn-count-choices">
        {choices.map((value) => {
          const stateClass = answered && value === selected
            ? correct
              ? 'is-correct'
              : 'is-wrong'
            : '';
          return (
            <button
              key={value}
              type="button"
              className={`learn-choice ${stateClass}`.trim()}
              aria-label={formatCount(value)}
              onClick={() => choose(value)}
              disabled={answered}
            >
              {digitLabel(value, language)}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
