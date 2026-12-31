import { useEffect, useState } from 'react';
import { ActivityEngine } from '../activities/ActivityEngine';
import type { Activity } from '../app/types';
import type { OnActivityComplete } from '../progress/activity-completion';
import { contentLanguageForSubject } from '../curriculum/content-policy';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { AudioControls } from './AudioControls';

interface ActivityScreenProps {
  activity: Activity;
  subjectLabel: string;
  sessionProgress: { current: number; total: number };
  answerStreak: number;
  showPlaceValueScaffold?: boolean;
  onComplete: OnActivityComplete;
  onSkip: () => void;
  onBack: () => void;
}

export function ActivityScreen({
  activity,
  subjectLabel,
  sessionProgress,
  answerStreak,
  showPlaceValueScaffold,
  onComplete,
  onSkip,
  onBack,
}: ActivityScreenProps) {
  const { speakInstruction, stopSpeaking } = useLearnAudio();
  const { language, tUi, tUiDigits } = useLearnI18n();
  const [confirmExit, setConfirmExit] = useState(false);
  const [showSkip, setShowSkip] = useState(activity.type !== 'TRACING');
  const spokenContent = activity.type === 'CONCEPT_LESSON'
    ? [activity.instruction, activity.content.title, activity.content.explanation, activity.content.workedExample].join('. ')
    : activity.type === 'READ_COMPREHEND'
      ? [activity.instruction, ...activity.content.passage].join('. ')
      : activity.instruction;

  useEffect(() => {
    speakInstruction(
      spokenContent,
      contentLanguageForSubject(activity.subjectId, activity.skill, language),
    );
    return stopSpeaking;
  }, [activity.id, activity.skill, activity.subjectId, language, speakInstruction, spokenContent]);

  useEffect(() => {
    if (activity.type !== 'TRACING') {
      setShowSkip(true);
      return undefined;
    }
    setShowSkip(false);
    const timer = window.setTimeout(() => setShowSkip(true), 16000);
    return () => window.clearTimeout(timer);
  }, [activity.id, activity.type]);

  function handleBack() {
    setConfirmExit(true);
  }

  return (
    <>
      <header className="learn-header">
        <div>
          <h1 className="learn-title">{subjectLabel}</h1>
          <p className="learn-subtitle">
            {tUiDigits('activity.progress', {
              current: sessionProgress.current,
              total: sessionProgress.total,
            })}
          </p>
        </div>
        <button type="button" className="learn-icon-btn" aria-label={tUi('nav.backHome')} onClick={handleBack}>
          ←
        </button>
      </header>

      <AudioControls />

      <div className="learn-session-progress" aria-hidden="true">
        {Array.from({ length: sessionProgress.total }, (_, index) => (
          <span
            key={index}
            className={`learn-session-dot ${index < sessionProgress.current ? 'is-done' : ''}`.trim()}
          />
        ))}
      </div>

      {answerStreak >= 2 ? (
        <p className="learn-streak-banner learn-pop" role="status">
          {tUiDigits('activity.streak', { count: answerStreak })}
        </p>
      ) : null}

      <section className="learn-panel" aria-live="polite">
        <p className="learn-instruction" id="learn-current-instruction">{activity.instruction}</p>
        <ActivityEngine
          activity={activity}
          onComplete={onComplete}
          onUnlockSkip={() => setShowSkip(true)}
          showPlaceValueScaffold={showPlaceValueScaffold}
        />
        <div className="learn-activity-actions">
          {showSkip ? (
            <button
              type="button"
              className={`learn-btn learn-btn-secondary learn-skip-btn ${activity.type === 'TRACING' ? 'is-quiet' : ''}`.trim()}
              onClick={onSkip}
            >
              {tUi('activity.skip')}
            </button>
          ) : null}
        </div>
      </section>

      {confirmExit ? (
        <div className="learn-modal-overlay" role="dialog" aria-modal="true">
          <div className="learn-confirm-dialog">
            <p className="learn-confirm-text">{tUi('activity.confirmExit')}</p>
            <div className="learn-confirm-actions">
              <button type="button" className="learn-btn learn-btn-secondary" onClick={() => setConfirmExit(false)}>
                {tUi('activity.confirmStay')}
              </button>
              <button type="button" className="learn-btn" onClick={onBack}>
                {tUi('activity.confirmLeave')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
