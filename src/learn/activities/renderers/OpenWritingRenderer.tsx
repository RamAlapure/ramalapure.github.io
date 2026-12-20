import { useState } from 'react';
import type { Activity } from '../../app/types';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { unassessedCompletion, type OnActivityComplete } from '../../progress/activity-completion';

interface OpenWritingRendererProps {
  activity: Activity & { type: 'OPEN_WRITING' };
  onComplete: OnActivityComplete;
}

export function OpenWritingRenderer({ activity, onComplete }: OpenWritingRendererProps) {
  const { tUi } = useLearnI18n();
  const [response, setResponse] = useState('');
  const responseLabelId = `${activity.id}-response-label`;
  const responseHintId = `${activity.id}-response-hint`;

  return (
    <div className="learn-open-writing">
      <label id={responseLabelId} htmlFor={`${activity.id}-response`}>
        {tUi('writing.responseLabel')}
      </label>
      <textarea
        id={`${activity.id}-response`}
        className="learn-open-writing-input"
        aria-labelledby={responseLabelId}
        aria-describedby={responseHintId}
        maxLength={activity.content.maxLength}
        rows={5}
        value={response}
        onChange={(event) => setResponse(event.target.value)}
      />
      <p id={responseHintId} className="learn-drawing-note">{tUi('writing.notScored')}</p>
      <div className="learn-actions">
        <button
          type="button"
          className="learn-btn"
          disabled={!response.trim()}
          onClick={() => onComplete(unassessedCompletion())}
        >
          {tUi('writing.done')}
        </button>
      </div>
    </div>
  );
}
