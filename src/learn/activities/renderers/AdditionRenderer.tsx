import { useState, type ReactNode } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface AdditionRendererProps {
  activity: Activity & { type: 'ADDITION' };
  onComplete: OnActivityComplete;
}

function renderGroup(emoji: string, count: number): string {
  return Array.from({ length: count }, () => emoji).join(' ');
}

export function AdditionRenderer({ activity, onComplete }: AdditionRendererProps) {
  const { formatCount } = useLearnI18n();
  const { mode, itemEmoji, choices } = activity.content;
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;

  let answer = 0;
  let equation: ReactNode;

  if (mode === 'subtraction') {
    const totalCount = activity.content.totalCount ?? 0;
    const subtractCount = activity.content.subtractCount ?? 0;
    answer = totalCount - subtractCount;
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, totalCount)}</span>
        <span className="learn-addition-op">−</span>
        <span className="learn-addition-group">{renderGroup(itemEmoji, subtractCount)}</span>
        <span className="learn-addition-op">=</span>
        <span className="learn-addition-op">?</span>
      </>
    );
  } else if (mode === 'missing-addend') {
    const leftCount = activity.content.leftCount ?? 0;
    const sum = activity.content.sum ?? 0;
    answer = sum - leftCount;
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, leftCount)}</span>
        <span className="learn-addition-op">+</span>
        <span className="learn-addition-op">?</span>
        <span className="learn-addition-op">=</span>
        <span className="learn-addition-group">{formatCount(sum)}</span>
      </>
    );
  } else {
    const leftCount = activity.content.leftCount ?? 0;
    const rightCount = activity.content.rightCount ?? 0;
    answer = leftCount + rightCount;
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, leftCount)}</span>
        <span className="learn-addition-op">+</span>
        <span className="learn-addition-group">{renderGroup(itemEmoji, rightCount)}</span>
        <span className="learn-addition-op">=</span>
        <span className="learn-addition-op">?</span>
      </>
    );
  }

  const correct = selected === answer;

  function handleSelect(value: number) {
    if (answered) return;
    setSelected(value);
    completeWithFeedback(value === answer, onComplete);
  }

  return (
    <>
      <div className="learn-addition-groups" aria-hidden="true">{equation}</div>
      <div className="learn-choices">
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
