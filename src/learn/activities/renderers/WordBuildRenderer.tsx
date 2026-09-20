import { useMemo, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface WordBuildRendererProps {
  activity: Activity & { type: 'WORD_BUILD' };
  onComplete: OnActivityComplete;
}

export function WordBuildRenderer({ activity, onComplete }: WordBuildRendererProps) {
  const { tUi } = useLearnI18n();
  const target = activity.content.word.toUpperCase();
  const [filled, setFilled] = useState<string[]>([]);
  const [usedTileIds, setUsedTileIds] = useState<string[]>([]);
  const answered = filled.length === target.length;
  const built = filled.join('');
  const correct = answered && built === target;

  const remainingTiles = useMemo(
    () => activity.content.tiles.filter((tile) => !usedTileIds.includes(tile.id)),
    [activity.content.tiles, usedTileIds],
  );

  function handleTile(tileId: string, letter: string) {
    if (answered || usedTileIds.includes(tileId)) return;
    const nextFilled = [...filled, letter];
    const nextUsed = [...usedTileIds, tileId];
    setFilled(nextFilled);
    setUsedTileIds(nextUsed);
    if (nextFilled.length === target.length) {
      const isCorrect = nextFilled.join('') === target;
      completeWithFeedback(isCorrect, onComplete);
    }
  }

  function handleClear() {
    if (answered) return;
    setFilled([]);
    setUsedTileIds([]);
  }

  return (
    <>
      <div className="learn-word-slots" aria-label={target}>
        {Array.from({ length: target.length }, (_, index) => (
          <span key={index} className="learn-word-slot">
            {filled[index] ?? '·'}
          </span>
        ))}
      </div>
      <div className="learn-word-tiles">
        {remainingTiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="learn-choice is-letter"
            onClick={() => handleTile(tile.id, tile.letter)}
            disabled={answered}
          >
            {tile.letter}
          </button>
        ))}
      </div>
      {!answered ? (
        <button type="button" className="learn-btn learn-btn-secondary learn-word-clear" onClick={handleClear}>
          {tUi('activity.wordClear')}
        </button>
      ) : null}
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
