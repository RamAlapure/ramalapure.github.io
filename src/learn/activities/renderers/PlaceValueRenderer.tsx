import {useState} from 'react';
import type {Activity} from '../../app/types';
import type {OnActivityComplete} from '../../progress/activity-completion';
import {useLearnI18n} from '../../context/LearnI18nContext';
import {ActivityFeedback} from '../ActivityFeedback';
import {completeWithFeedback} from '../complete-with-feedback';

interface PlaceValueRendererProps {
  activity: Activity & { type: 'PLACE_VALUE' };
  onComplete: OnActivityComplete;
}

export function PlaceValueRenderer({ activity, onComplete }: PlaceValueRendererProps) {
  const { formatCount, tUi } = useLearnI18n();
  const { tens, ones, mode, choices } = activity.content;
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;

  let answer = 0;
  switch (mode) {
    case 'count-tens':
      answer = tens;
      break;
    case 'count-ones':
      answer = ones;
      break;
    case 'total':
      answer = tens * 10 + ones;
      break;
    default: {
      answer = mode;
    }
  }

  const correct = selected === answer;

  function handleSelect(value: number) {
    if (answered) return;
    setSelected(value);
    completeWithFeedback(value === answer, onComplete);
  }

  return (
    <>
      <div
        className="learn-place-value"
        role="img"
        aria-label={tUi('placeValue.display', {
          tens: formatCount(tens),
          ones: formatCount(ones),
        })}
      >
        <div className="learn-place-value-group">
          <span className="learn-place-value-label">{tUi('placeValue.tens')}</span>
          <span className="learn-place-value-blocks">
            {Array.from({ length: tens }, (_, index) => (
              <span key={index} className="learn-place-value-ten">🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦</span>
            ))}
          </span>
        </div>
        <div className="learn-place-value-group">
          <span className="learn-place-value-label">{tUi('placeValue.ones')}</span>
          <span className="learn-place-value-blocks">
            {Array.from({ length: ones }, (_, index) => (
              <span key={index} className="learn-place-value-one">🟩</span>
            ))}
          </span>
        </div>
      </div>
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
