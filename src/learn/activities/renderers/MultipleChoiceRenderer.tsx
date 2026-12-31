import { useState } from 'react';
import type { Activity, PlaceValueQuestion } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';
import { MultiplicationArrayVisual } from '../../components/MultiplicationArrayVisual';
import { MathModelVisual } from '../../components/MathModelVisual';
import {
  getPlaceValuePlaceForAnswer,
  getPlaceValueQuestionDetails,
} from '../place-value-question';

interface MultipleChoiceRendererProps {
  activity: Activity & { type: 'MULTIPLE_CHOICE' };
  onComplete: OnActivityComplete;
  showPlaceValueScaffold?: boolean;
}

export function MultipleChoiceRenderer({
  activity,
  onComplete,
  showPlaceValueScaffold = false,
}: MultipleChoiceRendererProps) {
  const { formatCount, tUi, tUiDigits } = useLearnI18n();
  const indicLetters =
    (activity.subjectId === 'hindi' || activity.subjectId === 'marathi') &&
    activity.skill.includes('letter-recognition');
  const placeValueQuestion = activity.content.placeValueQuestion;
  const multiplicationQuestion = activity.content.multiplicationQuestion;
  const mathModelQuestion = activity.content.mathModelQuestion;
  const placeValueDetails = placeValueQuestion
    ? getPlaceValueQuestionDetails(placeValueQuestion)
    : undefined;
  const hasPlaceValueScaffold = Boolean(placeValueQuestion && showPlaceValueScaffold);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceValuePlace | null>(null);
  const [valueChoiceReady, setValueChoiceReady] = useState(!hasPlaceValueScaffold);
  const answered = selectedId !== null;
  const selected = activity.content.choices.find((choice) => choice.id === selectedId);
  const correct = selected?.correct ?? false;
  const placeValueExplanation =
    selected && placeValueQuestion && placeValueDetails
      ? getPlaceValueExplanation(
          placeValueQuestion,
          placeValueDetails.value,
          selected.id,
          correct,
          tUi,
          tUiDigits,
        )
      : undefined;
  const placeFound = selectedPlace === placeValueQuestion?.place;

  function handleSelect(choiceId: string, isCorrect: boolean) {
    if (answered) return;
    setSelectedId(choiceId);
    completeWithFeedback(isCorrect, onComplete);
  }

  return (
    <>
      {hasPlaceValueScaffold && placeValueQuestion && placeValueDetails ? (
        <section className="learn-place-value-guide" aria-labelledby="learn-place-value-guide-title">
          <h2 id="learn-place-value-guide-title">{tUi('placeValueGuide.title')}</h2>
          <p className="learn-place-value-guide-prompt">{tUi('placeValueGuide.findPlace')}</p>
          <table>
            <caption className="learn-visually-hidden">
              {tUiDigits('placeValueGuide.chartCaption', { number: placeValueQuestion.number })}
            </caption>
            <thead>
              <tr>
                {placeValueDetails.columns.map(({ place }) => (
                  <th scope="col" key={place}>{tUi(`concepts.place.${place}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {placeValueDetails.columns.map(({ digit }, index) => (
                  <td className={index === placeValueDetails.targetIndex ? 'is-target' : undefined} key={index}>
                    <span>{formatCount(digit)}</span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          {!valueChoiceReady && !placeFound ? (
            <>
              <div className="learn-place-value-place-choices" role="group" aria-label={tUi('placeValueGuide.findPlace')}>
                {placeValueDetails.columns.map(({ place }) => (
                  <button
                    type="button"
                    className={`learn-place-value-place-choice ${selectedPlace === place ? 'is-selected' : ''}`.trim()}
                    aria-pressed={selectedPlace === place}
                    key={place}
                    onClick={() => setSelectedPlace(place)}
                  >
                    {tUi(`concepts.place.${place}`)}
                  </button>
                ))}
              </div>
              {selectedPlace && !placeFound ? (
                <p className="learn-place-value-guide-retry" role="status">
                  {tUi('placeValueGuide.placeTryAgain')}
                </p>
              ) : null}
            </>
          ) : null}
          {placeFound || valueChoiceReady ? (
            <p className="learn-place-value-guide-callout">
              {tUiDigits('placeValueGuide.callout', {
                digit: placeValueQuestion.digit,
                place: tUi(`placeValueGuide.inPlace.${placeValueQuestion.place}`),
              })}
            </p>
          ) : null}
          {placeFound && !valueChoiceReady ? (
            <button
              type="button"
              className="learn-btn learn-place-value-guide-continue"
              onClick={() => setValueChoiceReady(true)}
            >
              {tUi('placeValueGuide.continue')}
            </button>
          ) : null}
        </section>
      ) : null}
      {multiplicationQuestion ? (
        <MultiplicationArrayVisual
          groups={multiplicationQuestion.groups}
          itemsPerGroup={multiplicationQuestion.itemsPerGroup}
          model={
            activity.skill === 'multiplication-partial-products'
              ? 'area-model'
              : activity.skill === 'multiplication-equal-groups'
                ? 'groups'
                : 'array'
          }
        />
      ) : null}
      {mathModelQuestion ? <MathModelVisual model={mathModelQuestion} showAnswerLabels={false} /> : null}
      {valueChoiceReady ? (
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
                className={`learn-choice ${indicLetters ? 'is-indic-letter' : ''} ${stateClass}`.trim()}
                aria-label={choice.label}
                onClick={() => handleSelect(choice.id, choice.correct)}
                disabled={answered}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      ) : null}
      <ActivityFeedback
        answered={answered}
        correct={correct}
        explanation={placeValueExplanation}
      />
    </>
  );
}

function getPlaceValueExplanation(
  question: PlaceValueQuestion,
  answer: number,
  selectedId: string,
  correct: boolean,
  tUi: (key: string) => string,
  tUiDigits: (key: string, params: Record<string, string | number>) => string,
): string {
  const placeLabel = tUi(`placeValueGuide.place.${question.place}`);
  if (correct) {
    return tUiDigits('placeValueGuide.correct', {
      digit: question.digit,
      place: placeLabel,
      answer,
    });
  }

  const selectedValue = Number(selectedId);
  const selectedPlace = getPlaceValuePlaceForAnswer(question.digit, selectedValue);
  if (!selectedPlace) {
    return tUiDigits('placeValueGuide.wrong', {
      digit: question.digit,
      place: tUi(`placeValueGuide.inPlace.${question.place}`),
      selected: selectedValue,
      answer,
    });
  }

  return tUiDigits('placeValueGuide.wrongPlace', {
    digit: question.digit,
    place: tUi(`placeValueGuide.inPlace.${question.place}`),
    selected: selectedValue,
    selectedPlace: tUi(`placeValueGuide.place.${selectedPlace}`),
    answer,
  });
}
