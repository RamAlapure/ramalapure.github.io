import { useEffect, useMemo, useRef, useState } from 'react';
import type { Activity } from '../../app/types';
import { useLearnAudio } from '../../context/LearnAudioContext';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { activityCompletion, type OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedbackDetailed } from '../complete-with-feedback';

interface MemoryMatchRendererProps {
  activity: Activity & { type: 'MEMORY_MATCH' };
  onComplete: OnActivityComplete;
}

interface MemoryCard {
  id: string;
  pairId: string;
  face: string;
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function MemoryMatchRenderer({ activity, onComplete }: MemoryMatchRendererProps) {
  const { tUi } = useLearnI18n();
  const { speakTryAgain } = useLearnAudio();
  const cards = useMemo(
    () => shuffle(activity.content.pairs.flatMap((pair) => [
      { id: `${pair.id}:left`, pairId: pair.id, face: pair.left },
      { id: `${pair.id}:right`, pairId: pair.id, face: pair.right },
    ])),
    [activity.content.pairs],
  );
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState(false);
  const [finished, setFinished] = useState(false);
  const mistakesRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
  }, []);

  function reveal(card: MemoryCard) {
    if (finished || mismatch || matchedIds.includes(card.pairId) || revealedIds.includes(card.id)) return;

    if (revealedIds.length === 0) {
      setRevealedIds([card.id]);
      return;
    }

    const first = cards.find((entry) => entry.id === revealedIds[0]);
    if (!first) return;
    if (first.pairId === card.pairId) {
      const nextMatched = [...matchedIds, card.pairId];
      setMatchedIds(nextMatched);
      setRevealedIds([]);
      if (nextMatched.length === activity.content.pairs.length) {
        setFinished(true);
        const mistakes = mistakesRef.current;
        completeWithFeedbackDetailed(
          activityCompletion(true, mistakes + activity.content.pairs.length, mistakes === 0),
          onComplete,
        );
      }
      return;
    }

    mistakesRef.current += 1;
    setMismatch(true);
    setRevealedIds((current) => [...current, card.id]);
    speakTryAgain();
    timeoutRef.current = window.setTimeout(() => {
      setRevealedIds([]);
      setMismatch(false);
      timeoutRef.current = null;
    }, 850);
  }

  const allMatched = matchedIds.length === activity.content.pairs.length;

  return (
    <>
      <div className="learn-memory-grid">
        {cards.map((card) => {
          const isVisible = revealedIds.includes(card.id) || matchedIds.includes(card.pairId);
          return (
            <button
              key={card.id}
              type="button"
              className={`learn-memory-card ${isVisible ? 'is-revealed' : ''} ${
                matchedIds.includes(card.pairId) ? 'is-matched' : ''
              }`.trim()}
              aria-label={isVisible ? card.face : tUi('memory.hiddenCard')}
              aria-pressed={isVisible}
              onClick={() => reveal(card)}
              disabled={finished || matchedIds.includes(card.pairId) || mismatch}
            >
              {isVisible ? card.face : '?'}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={finished} correct={allMatched} />
    </>
  );
}
