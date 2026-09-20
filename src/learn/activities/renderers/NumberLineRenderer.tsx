import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface NumberLineRendererProps {
  activity: Activity & { type: 'NUMBER_LINE' };
  onComplete: OnActivityComplete;
}

export function NumberLineRenderer({ activity, onComplete }: NumberLineRendererProps) {
  const { formatCount } = useLearnI18n();
  const { min, max, target, choices } = activity.content;
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === target;

  const lineNumbers = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  function handleSelect(value: number) {
    if (answered) return;
    setSelected(value);
    completeWithFeedback(value === target, onComplete);
  }

  return (
    <>
      <div className="learn-number-line" role="group" aria-label={`${min} to ${max}`}>
        {lineNumbers.map((value) => (
          <button
            key={value}
            type="button"
            className={`learn-number-line-tick ${answered && value === selected ? (correct ? 'is-correct' : 'is-wrong') : ''} ${value === target && answered && correct ? 'is-target' : ''}`.trim()}
            onClick={() => handleSelect(value)}
            disabled={answered}
          >
            {formatCount(value)}
          </button>
        ))}
      </div>
      <div className="learn-choices learn-number-choices">
        {choices.map((value) => (
          <button
            key={value}
            type="button"
            className={`learn-choice ${answered && value === selected ? (correct ? 'is-correct' : 'is-wrong') : ''}`.trim()}
            onClick={() => handleSelect(value)}
            disabled={answered}
          >
            {formatCount(value)}
          </button>
        ))}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
