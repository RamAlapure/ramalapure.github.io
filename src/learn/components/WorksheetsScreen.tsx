import { useEffect, useState } from 'react';
import { levelLabelKey, type LevelId } from '../curriculum/levels';
import { useLearnI18n } from '../context/LearnI18nContext';
import { getWorksheetsForLevel, type WorksheetId } from '../worksheets/registry';
import {
  buildReviewPackHref,
  parseReviewQuarter,
  parseSavedReviewWorksheets,
  REVIEW_QUARTERS,
  reviewPackStorageKey,
  type ReviewQuarter,
} from '../worksheets/review-packs';

function printWorksheet(id: WorksheetId) {
  document.getElementById('worksheet-print-frame')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'worksheet-print-frame';
  frame.className = 'learn-worksheet-print-frame';
  frame.title = 'Print worksheet';
  frame.src = `/learn/worksheets/${id}/?print=1`;
  document.body.appendChild(frame);
}

export function WorksheetsScreen({
  level,
  learnerName,
  returnScreen,
  onBack,
}: {
  level: LevelId;
  learnerName?: string;
  returnScreen: 'home' | 'welcome';
  onBack: () => void;
}) {
  const { tUi, tSubject } = useLearnI18n();
  const worksheets = getWorksheetsForLevel(level);
  const [quarter, setQuarter] = useState<ReviewQuarter>('q1');
  const [selectedIds, setSelectedIds] = useState<WorksheetId[]>([]);
  const [reviewError, setReviewError] = useState<'invalid' | 'storage' | null>(null);
  useEffect(() => {
    const requestedQuarter = new URLSearchParams(window.location.search).get('reviewQuarter');
    if (requestedQuarter === null) return;
    const validQuarter = parseReviewQuarter(requestedQuarter);
    if (!validQuarter) {
      setReviewError('invalid');
      return;
    }
    setQuarter(validQuarter);
  }, []);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(reviewPackStorageKey(level, quarter));
      const parsed = parseSavedReviewWorksheets(level, saved);
      if (!parsed.ok) {
        setSelectedIds([]);
        setReviewError('invalid');
        return;
      }
      setSelectedIds(parsed.worksheetIds);
      setReviewError(null);
    } catch {
      setSelectedIds([]);
      setReviewError('storage');
    }
  }, [level, quarter]);
  const namedLearner = learnerName?.trim();
  const backLabel =
    returnScreen === 'welcome'
      ? tUi('welcome.backToProfiles')
      : namedLearner
        ? tUi('worksheets.backToChild', { name: namedLearner })
        : tUi('worksheets.back');

  return (
    <section className="learn-panel learn-worksheets-screen">
      <button type="button" className="learn-back-btn" onClick={onBack}>
        ← {backLabel}
      </button>
      <h1 className="learn-title">{tUi('worksheets.title')}</h1>
      <p className="learn-subtitle">{tUi('worksheets.subtitle')}</p>
      <p className="learn-worksheets-class">
        {tUi('worksheets.classLabel')}: {tUi(levelLabelKey(level))}
      </p>
      {worksheets.length === 0 ? (
        <p className="learn-worksheets-empty">{tUi('worksheets.empty')}</p>
      ) : (
        <>
          <section className="learn-worksheet-review-builder" aria-labelledby="worksheet-review-title">
            <h2 id="worksheet-review-title">{tUi('worksheets.review.title')}</h2>
            <p>{tUi('worksheets.review.note')}</p>
            <label className="learn-worksheet-review-quarter">
              <span>{tUi('worksheets.review.quarterLabel')}</span>
              <select
                value={quarter}
                onChange={(event) => {
                  const selectedQuarter = REVIEW_QUARTERS.find(
                    (reviewQuarter) => reviewQuarter === event.currentTarget.value,
                  );
                  if (!selectedQuarter) {
                    setReviewError('invalid');
                    return;
                  }
                  setQuarter(selectedQuarter);
                }}
              >
                {REVIEW_QUARTERS.map((reviewQuarter) => (
                  <option key={reviewQuarter} value={reviewQuarter}>
                    {tUi(`worksheets.review.${reviewQuarter}`)}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="learn-worksheet-review-options">
              <legend>{tUi('worksheets.review.chooseTopics')}</legend>
              {worksheets.map((worksheet) => (
                <label key={worksheet.id}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(worksheet.id)}
                    onChange={(event) => {
                      const checked = event.currentTarget.checked;
                      const next = checked
                        ? [...selectedIds, worksheet.id]
                        : selectedIds.filter((id) => id !== worksheet.id);
                      setSelectedIds(next);
                      try {
                        localStorage.setItem(
                          reviewPackStorageKey(level, quarter),
                          JSON.stringify({ worksheetIds: next }),
                        );
                        setReviewError(null);
                      } catch {
                        setReviewError('storage');
                      }
                    }}
                  />
                  <span>{tUi(worksheet.titleKey)}</span>
                  <small>{tSubject(worksheet.subjectId)}</small>
                </label>
              ))}
            </fieldset>
            <div className="learn-worksheet-review-actions">
              <span>
                {tUi('worksheets.review.selected', { count: selectedIds.length })}
              </span>
              <button
                type="button"
                className="learn-worksheet-action learn-worksheet-print"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  try {
                    window.location.assign(buildReviewPackHref(level, quarter, selectedIds));
                  } catch {
                    setReviewError('invalid');
                  }
                }}
              >
                {tUi('worksheets.review.build')}
              </button>
            </div>
            {reviewError ? (
              <p role="alert">
                {tUi(`worksheets.review.${reviewError === 'storage' ? 'storageError' : 'invalid'}`)}
              </p>
            ) : null}
          </section>
          <div className="learn-worksheet-list">
            {worksheets.map((worksheet) => (
              <article className="learn-worksheet-card" key={worksheet.id}>
                <span aria-hidden="true">🖨️</span>
                <div>
                  <h2>{tUi(worksheet.titleKey)}</h2>
                  <p>{tUi(worksheet.descriptionKey)}</p>
                  <small>{tSubject(worksheet.subjectId)}</small>
                </div>
                <div className="learn-worksheet-actions">
                  <a className="learn-worksheet-action learn-worksheet-preview" href={`/learn/worksheets/${worksheet.id}/`}>
                    {tUi('worksheets.preview')}
                  </a>
                  <button
                    type="button"
                    className="learn-worksheet-action learn-worksheet-print"
                    onClick={() => printWorksheet(worksheet.id)}
                  >
                    {tUi('worksheets.print')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
