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

function renderGroup(
  emoji: string,
  count: number,
  formatCount: (value: number | string) => string,
): ReactNode {
  if (count <= 10) {
    return Array.from({ length: count }, () => emoji).join(' ');
  }

  const tens = Math.floor(count / 10);
  const ones = count % 10;
  return (
    <>
      {Array.from({ length: tens }, (_, index) => (
        <span className="learn-addition-ten-bundle" key={index}>
          {formatCount(10)} × {emoji}
        </span>
      ))}
      {ones > 0 && (
        <span className="learn-addition-ones">
          {renderGroup(emoji, ones, formatCount)}
        </span>
      )}
    </>
  );
}

export function AdditionRenderer({ activity, onComplete }: AdditionRendererProps) {
  const { formatCount, tUi } = useLearnI18n();
  const { mode, itemEmoji, choices } = activity.content;
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;

  let answer = 0;
  let equation: ReactNode;
  let equationLabel: string;

  if (mode === 'subtraction') {
    const totalCount = activity.content.totalCount ?? 0;
    const subtractCount = activity.content.subtractCount ?? 0;
    answer = totalCount - subtractCount;
    equationLabel = tUi('math.equation.subtraction', {
      total: formatCount(totalCount),
      subtract: formatCount(subtractCount),
    });
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, totalCount, formatCount)}</span>
        <span className="learn-addition-op">−</span>
        <span className="learn-addition-group">{renderGroup(itemEmoji, subtractCount, formatCount)}</span>
        <span className="learn-addition-op">=</span>
        <span className="learn-addition-op">?</span>
      </>
    );
  } else if (mode === 'missing-addend') {
    const leftCount = activity.content.leftCount ?? 0;
    const sum = activity.content.sum ?? 0;
    answer = sum - leftCount;
    equationLabel = tUi('math.equation.missingAddend', {
      left: formatCount(leftCount),
      sum: formatCount(sum),
    });
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, leftCount, formatCount)}</span>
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
    equationLabel = tUi('math.equation.addition', {
      left: formatCount(leftCount),
      right: formatCount(rightCount),
    });
    equation = (
      <>
        <span className="learn-addition-group">{renderGroup(itemEmoji, leftCount, formatCount)}</span>
        <span className="learn-addition-op">+</span>
        <span className="learn-addition-group">{renderGroup(itemEmoji, rightCount, formatCount)}</span>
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
      <div className="learn-addition-groups" role="img" aria-label={equationLabel}>{equation}</div>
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
