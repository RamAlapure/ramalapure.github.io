import { useEffect, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnAudio } from '../../context/LearnAudioContext';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface LetterSoundRendererProps {
  activity: Activity & { type: 'LETTER_SOUND' };
  onComplete: OnActivityComplete;
}

export function LetterSoundRenderer({ activity, onComplete }: LetterSoundRendererProps) {
  const { speakInstruction } = useLearnAudio();
  const { tUi } = useLearnI18n();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = activity.content.choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;

  useEffect(() => {
    speakInstruction(activity.content.promptText);
  }, [activity.content.promptText, speakInstruction]);

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      <button
        type="button"
        className="learn-sound-prompt"
        aria-label={tUi('activity.replaySound')}
        onClick={() => speakInstruction(activity.content.promptText)}
      >
        🔊 {tUi('activity.replaySound')}
      </button>
      <div className="learn-choices">
        {activity.content.choices.map((choice) => {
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
              className={`learn-choice is-letter ${stateClass}`.trim()}
              aria-label={choice.label}
              onClick={() => handleSelect(choice.id, choice.correct)}
              disabled={answered}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
