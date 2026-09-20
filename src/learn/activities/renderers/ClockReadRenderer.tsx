import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface ClockReadRendererProps {
  activity: Activity & { type: 'CLOCK_READ' };
  onComplete: OnActivityComplete;
}

function handAngles(hour: number, minute: number): { hourDeg: number; minuteDeg: number } {
  const minuteDeg = (minute / 60) * 360;
  const hourDeg = ((hour % 12) / 12) * 360 + minuteDeg / 12;
  return { hourDeg, minuteDeg };
}

export function ClockReadRenderer({ activity, onComplete }: ClockReadRendererProps) {
  const { hour, minute, choices } = activity.content;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const answered = selectedId !== null;
  const selected = choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;
  const { hourDeg, minuteDeg } = handAngles(hour, minute);

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      <div className="learn-clock" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="learn-clock-face">
          <circle cx="50" cy="50" r="46" className="learn-clock-rim" />
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 38;
            const y = 50 + Math.sin(angle) * 38;
            return (
              <text key={index} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="learn-clock-tick">
                {index === 0 ? 12 : index}
              </text>
            );
          })}
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="24"
            className="learn-clock-hand learn-clock-hand-minute"
            transform={`rotate(${minuteDeg} 50 50)`}
          />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="32"
            className="learn-clock-hand learn-clock-hand-hour"
            transform={`rotate(${hourDeg} 50 50)`}
          />
          <circle cx="50" cy="50" r="2.5" className="learn-clock-center" />
        </svg>
      </div>
      <div className="learn-choices">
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
              className={`learn-choice ${stateClass}`.trim()}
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
