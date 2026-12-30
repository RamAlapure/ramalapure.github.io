import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnAudio } from '../../context/LearnAudioContext';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { contentLanguageForSubject } from '../../curriculum/content-policy';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SentenceReadRendererProps {
  activity: Activity & { type: 'SENTENCE_READ' };
  onComplete: OnActivityComplete;
}

export function SentenceReadRenderer({ activity, onComplete }: SentenceReadRendererProps) {
  const { speakInstruction } = useLearnAudio();
  const { language, tUi } = useLearnI18n();
  const { sentence, choices } = activity.content;
  const speechLanguage = contentLanguageForSubject(activity.subjectId, activity.skill, language);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      <p className="learn-reading-passage">{sentence}</p>
      <button
        type="button"
        className="learn-sound-prompt"
        aria-label={tUi('activity.replaySound')}
        onClick={() => speakInstruction(sentence, speechLanguage)}
      >
        🔊 {tUi('activity.replaySound')}
      </button>
      <div className="learn-image-grid">
        {choices.map((choice) => {
          const stateClass =
            answered && choice.id === selectedId
              ? choice.correct
                ? 'is-correct'
                : 'is-wrong'
              : '';
          return (
            <button
              key={choice.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={choice.label}
              onClick={() => handleSelect(choice.id, choice.correct)}
              disabled={answered}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{choice.image}</span>
              {activity.content.showChoiceLabels ? (
                <span className="learn-image-choice-label">{choice.label}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
