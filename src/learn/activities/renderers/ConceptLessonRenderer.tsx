import type { Activity } from '../../app/types';
import { singleAttemptCompletion, type OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';

interface ConceptLessonRendererProps {
  activity: Activity;
  onComplete: OnActivityComplete;
}

export function ConceptLessonRenderer({ activity, onComplete }: ConceptLessonRendererProps) {
  const { tUi } = useLearnI18n();

  if (activity.type !== 'CONCEPT_LESSON') {
    throw new Error('ConceptLessonRenderer requires a concept lesson activity.');
  }

  return (
    <article className="learn-concept-lesson">
      <h2>{activity.content.title}</h2>
      <p>{activity.content.explanation}</p>
      <section className="learn-concept-example" aria-label={tUi('lesson.workedExample')}>
        <h3>{tUi('lesson.workedExample')}</h3>
        <p>{activity.content.workedExample}</p>
      </section>
      {activity.content.worksheetId ? (
        <a
          className="learn-btn learn-concept-worksheet"
          href={`/learn/worksheets/${activity.content.worksheetId}/`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {tUi('lesson.openWorksheet')}
        </a>
      ) : null}
      <button
        type="button"
        className="learn-btn learn-concept-continue"
        onClick={() => onComplete(singleAttemptCompletion(true))}
      >
        {tUi('lesson.continue')}
      </button>
    </article>
  );
}
