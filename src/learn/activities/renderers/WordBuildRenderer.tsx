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
  const [answered, setAnswered] = useState(false);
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
  }

  function handleRemoveTile(index: number) {
    if (answered) return;
    setFilled((current) => current.filter((_, tileIndex) => tileIndex !== index));
    setUsedTileIds((current) => current.filter((_, tileIndex) => tileIndex !== index));
  }

  function handleClear() {
    if (answered) return;
    setFilled([]);
    setUsedTileIds([]);
  }

  function checkWord() {
    if (answered || filled.length !== target.length) return;
    setAnswered(true);
    completeWithFeedback(built === target, onComplete);
  }

  return (
    <>
      <div className="learn-word-slots" aria-label={target}>
        {Array.from({ length: target.length }, (_, index) => (
          filled[index] ? (
            <button
              key={index}
              type="button"
              className="learn-word-slot"
              aria-label={tUi('games.word.removeLetter', { slot: index + 1, letter: filled[index] })}
              onClick={() => handleRemoveTile(index)}
              disabled={answered}
            >
              {filled[index]}
            </button>
          ) : (
            <span key={index} className="learn-word-slot">·</span>
          )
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
        <div className="learn-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary learn-word-clear"
            onClick={handleClear}
            disabled={filled.length === 0}
          >
            {tUi('activity.clear')}
          </button>
          <button
            type="button"
            className="learn-btn"
            onClick={checkWord}
            disabled={filled.length !== target.length}
          >
            {tUi('games.check')}
          </button>
        </div>
      ) : null}
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
