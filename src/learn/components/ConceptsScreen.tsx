import { useEffect, useState } from 'react';
import type { Activity } from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { contentLanguageForSubject } from '../curriculum/content-policy';
import { ensureActivitiesLoaded } from '../curriculum/activities';
import { levelLabelKey, type LevelId } from '../curriculum/levels';
import type { LearnLanguage } from '../i18n/types';
import { AudioControls } from './AudioControls';
import { ConceptMathSimulation } from './ConceptMathSimulation';
import { MultiplicationSimulation } from './MultiplicationSimulation';
import { MathModelSimulation } from './MathModelSimulation';

type ConceptLessonActivity = Extract<Activity, { type: 'CONCEPT_LESSON' }>;

interface ConceptsScreenProps {
  level: LevelId;
  language: LearnLanguage;
  viewedLessonIds: string[];
  onMarkViewed: (activityId: string) => void;
  onBack: () => void;
}

export function ConceptsScreen({
  level,
  language,
  viewedLessonIds,
  onMarkViewed,
  onBack,
}: ConceptsScreenProps) {
  const { tUi, tSubject } = useLearnI18n();
  const { speakInstruction, stopSpeaking } = useLearnAudio();
  const [lessons, setLessons] = useState<ConceptLessonActivity[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const selectedLesson = lessons.find((activity) => activity.id === selectedId);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    ensureActivitiesLoaded(level, language)
      .then((activities) => {
        if (!cancelled) {
          setLessons(activities.filter(
            (activity): activity is ConceptLessonActivity => activity.type === 'CONCEPT_LESSON',
          ));
          setLoading(false);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load concept lessons', error);
        if (!cancelled) {
          setLoadError(true);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [level, language, loadAttempt]);

  useEffect(() => {
    if (!selectedLesson) return;
    speakInstruction(
      [selectedLesson.instruction, selectedLesson.content.title, selectedLesson.content.explanation].join('. '),
      contentLanguageForSubject(selectedLesson.subjectId, selectedLesson.skill, language),
    );
    return stopSpeaking;
  }, [language, selectedLesson, speakInstruction, stopSpeaking]);

  function openLesson(lesson: ConceptLessonActivity) {
    setSelectedId(lesson.id);
    onMarkViewed(lesson.id);
  }

  if (loading) {
    return <div className="learn-loading learn-loading-text" aria-busy="true" />;
  }

  if (loadError) {
    return (
      <section className="learn-panel learn-concepts-screen">
        <button type="button" className="learn-back-btn" onClick={onBack}>
          ← {tUi('nav.backHome')}
        </button>
        <p className="learn-form-error" role="alert">{tUi('concepts.loadError')}</p>
        <button type="button" className="learn-btn" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
          {tUi('concepts.retry')}
        </button>
      </section>
    );
  }

  if (selectedLesson) {
    return (
      <>
        <header className="learn-header">
          <div>
            <h1 className="learn-title">{tUi('concepts.homeTitle')}</h1>
            <p className="learn-subtitle">{selectedLesson.content.title}</p>
          </div>
          <button type="button" className="learn-icon-btn" aria-label={tUi('concepts.backToList')} onClick={() => setSelectedId(null)}>
            ←
          </button>
        </header>
        <AudioControls />
        <section className="learn-panel learn-concepts-screen">
          <p className="learn-instruction">{selectedLesson.instruction}</p>
          <article className="learn-concept-lesson">
            <h2>{selectedLesson.content.title}</h2>
            <p>{selectedLesson.content.explanation}</p>
            {selectedLesson.content.mathModelSimulation ? (
              <MathModelSimulation
                key={selectedLesson.id}
                config={selectedLesson.content.mathModelSimulation}
              />
            ) : selectedLesson.content.multiplicationSimulation ? (
              <MultiplicationSimulation
                key={selectedLesson.id}
                config={selectedLesson.content.multiplicationSimulation}
              />
            ) : selectedLesson.content.simulation ? (
              <ConceptMathSimulation
                key={selectedLesson.id}
                config={selectedLesson.content.simulation}
              />
            ) : (
              <section className="learn-concept-example" aria-label={tUi('concepts.workedExample')}>
                <h3>{tUi('concepts.workedExample')}</h3>
                <p>{selectedLesson.content.workedExample}</p>
              </section>
            )}
            {selectedLesson.content.worksheetId ? (
              <a
                className="learn-btn learn-concept-worksheet"
                href={`/learn/worksheets/${selectedLesson.content.worksheetId}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tUi('concepts.openWorksheet')}
              </a>
            ) : null}
          </article>
        </section>
      </>
    );
  }

  return (
    <>
      <header className="learn-header">
        <div>
          <h1 className="learn-title">{tUi('concepts.homeTitle')}</h1>
          <p className="learn-subtitle">{tUi('concepts.homeHint')}</p>
        </div>
        <button type="button" className="learn-icon-btn" aria-label={tUi('nav.backHome')} onClick={onBack}>
          ←
        </button>
      </header>
      <p className="learn-worksheets-class">{tUi('worksheets.classLabel')}: {tUi(levelLabelKey(level))}</p>
      {lessons.length === 0 ? (
        <p className="learn-worksheets-empty">{tUi('concepts.empty')}</p>
      ) : (
        <div className="learn-grid learn-concepts-grid">
          {lessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              className="learn-card learn-concept-card"
              onClick={() => openLesson(lesson)}
            >
              <span className="learn-card-emoji" aria-hidden="true">
                {lesson.content.mathModelSimulation
                  ? '📊'
                  : lesson.content.multiplicationSimulation
                  ? '✖️'
                  : lesson.content.simulation?.operation === 'addition'
                    ? '➕'
                    : lesson.content.simulation?.operation === 'subtraction'
                      ? '➖'
                      : '🧩'}
              </span>
              <span className="learn-card-label">{lesson.content.title}</span>
              <span className="learn-subtitle">{tSubject(lesson.subjectId)}</span>
              <span className="learn-concept-card-description">{lesson.content.explanation}</span>
              <span className="learn-game-progress">
                {viewedLessonIds.includes(lesson.id)
                  ? tUi('concepts.viewed')
                  : lesson.content.simulation || lesson.content.multiplicationSimulation || lesson.content.mathModelSimulation
                    ? tUi('concepts.hasSimulation')
                    : tUi('concepts.readThrough')}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
