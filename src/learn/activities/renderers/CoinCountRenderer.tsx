import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface CoinCountRendererProps {
  activity: Activity & { type: 'COIN_COUNT' };
  onComplete: OnActivityComplete;
}

const COIN_LABELS: Record<number, string> = {
  1: '₹1',
  2: '₹2',
  5: '₹5',
  10: '₹10',
};

export function CoinCountRenderer({ activity, onComplete }: CoinCountRendererProps) {
  const { formatCount, tUi } = useLearnI18n();
  const { targetAmount, coins } = activity.content;
  const [selected, setSelected] = useState<number[]>([]);
  const total = selected.reduce((sum, value) => sum + value, 0);
  const answered = total === targetAmount;
  const correct = answered;

  function handleCoin(value: number) {
    if (answered) return;
    setSelected((current) => [...current, value]);
  }

  function handleClear() {
    if (answered) return;
    setSelected([]);
  }

  function handleCheck() {
    if (answered || total !== targetAmount) return;
    completeWithFeedback(true, onComplete);
  }

  return (
    <>
      <p className="learn-coin-target">
        {tUi('activity.coinTarget')}: <strong>₹{formatCount(targetAmount)}</strong>
      </p>
      <p className="learn-coin-total">
        {tUi('activity.coinTotal')}: <strong>₹{formatCount(total)}</strong>
      </p>
      <div className="learn-coin-picked">
        {selected.map((value, index) => (
          <span key={`${value}-${index}`} className="learn-coin-chip">{COIN_LABELS[value]}</span>
        ))}
      </div>
      <div className="learn-choices">
        {coins.map((value) => (
          <button
            key={value}
            type="button"
            className="learn-choice"
            onClick={() => handleCoin(value)}
            disabled={answered}
          >
            {COIN_LABELS[value]}
          </button>
        ))}
      </div>
      <div className="learn-coin-actions">
        <button type="button" className="learn-btn learn-btn-secondary" onClick={handleClear} disabled={answered}>
          {tUi('activity.coinClear')}
        </button>
        <button
          type="button"
          className="learn-btn learn-btn-primary"
          onClick={handleCheck}
          disabled={answered || total !== targetAmount}
        >
          {tUi('activity.coinCheck')}
        </button>
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
