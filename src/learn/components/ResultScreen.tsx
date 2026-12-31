import { useEffect } from 'react';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import type { SubjectId } from '../app/types';
import { normalizeLevel } from '../curriculum/levels';
import type { Badge } from '../rewards/badges';
import { getBadgesForLevel, hasBadge } from '../rewards/badges';
import { renderStars } from '../rewards/stars';

interface ResultScreenProps {
  subjectLabel: string;
  subjectEmoji: string;
  correctCount: number;
  totalCount: number;
  starsEarned: number;
  sessionPoints: number;
  sessionFocus?: string;
  badgeUnlocked: Badge | null;
  earnedBadges: string[];
  learnerLevel: string;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function ResultScreen({
  subjectLabel,
  subjectEmoji,
  correctCount,
  totalCount,
  starsEarned,
  sessionPoints,
  sessionFocus,
  badgeUnlocked,
  earnedBadges,
  learnerLevel,
  onPlayAgain,
  onHome,
}: ResultScreenProps) {
  const { speakCompletion, stopSpeaking } = useLearnAudio();
  const { tUi, tUiDigits, tBadge } = useLearnI18n();
  const perfectRound = totalCount > 0 && correctCount === totalCount;
  const level = normalizeLevel(learnerLevel);
  const levelBadges = getBadgesForLevel(level);
  const nextBadge = levelBadges.find(
    (badge) => !hasBadge(earnedBadges, level, badge.id as SubjectId),
  );
  const starsToNext = Math.max(0, 3 - starsEarned);

  useEffect(() => {
    if (totalCount > 0) speakCompletion(subjectLabel, correctCount, totalCount);
    return stopSpeaking;
  }, [correctCount, speakCompletion, stopSpeaking, subjectLabel, totalCount]);

  return (
    <section className="learn-panel learn-celebrate learn-result">
      <h1 className="learn-result-title">🎉 {tUi('result.title')}</h1>
      <p className="learn-subtitle learn-result-subtitle">
        {subjectEmoji} {tUi('result.completed', { subject: subjectLabel })}
      </p>

      <div
        className="learn-stars learn-stars-animated"
        aria-label={tUiDigits('result.starsAria', { count: starsEarned })}
      >
          {renderStars(starsEarned)
            .split('')
            .map((star, index) => (
              <span key={index} style={{ animationDelay: `${index * 0.1}s` }}>{star}</span>
            ))}
        </div>

        {totalCount > 0 ? (
          <>
            <p className="learn-instruction">
              {tUiDigits('result.score', { correct: correctCount, total: totalCount })}
            </p>
            {sessionPoints > 0 ? (
              <p className="learn-subtitle">
                {tUiDigits('result.pointsRound', { points: sessionPoints })}
              </p>
            ) : null}
            <p className="learn-subtitle">
              {perfectRound ? tUi('result.perfect') : tUi('result.greatEffort')}
            </p>
          </>
        ) : (
          <p className="learn-subtitle">{tUi('result.unscored')}</p>
        )}

        {nextBadge && !badgeUnlocked ? (
          <div className="learn-next-reward-card">
            <div className="learn-next-reward-row">
              <span>{tUi('result.nextBadge', { badge: tBadge(nextBadge.id) })}</span>
              <span>{tUiDigits('result.starsToGo', { count: starsToNext })}</span>
            </div>
            <div className="learn-next-reward-bar" aria-hidden="true">
              <span style={{ width: `${Math.max(20, ((starsEarned / 3) * 100))}%` }} />
            </div>
          </div>
        ) : null}

        {sessionFocus ? <p className="learn-subtitle">{tUi('result.focus', { focus: sessionFocus })}</p> : null}

        {badgeUnlocked ? (
          <div className="learn-badge-unlock learn-pop" role="status">
            <p className="learn-badge-label">{tUi('result.newBadgeLabel')}</p>
            <p className="learn-badge-name">
              <span aria-hidden="true">{badgeUnlocked.emoji}</span>{' '}
              {tUi('result.badge', { badge: tBadge(badgeUnlocked.id) })}
            </p>
          </div>
        ) : null}

        <div className="learn-actions">
          <button type="button" className="learn-btn" onClick={onPlayAgain}>
            {tUi('result.playAgain')}
          </button>
          <button type="button" className="learn-btn learn-btn-secondary" onClick={onHome}>
            {tUi('result.home')}
          </button>
        </div>
    </section>
  );
}
