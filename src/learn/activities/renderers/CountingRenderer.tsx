import { useMemo, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { digitLabel } from '../../i18n/letters';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface CountingRendererProps {
  activity: Activity & { type: 'COUNTING' };
  onComplete: OnActivityComplete;
}

const DECADE_ROW_SIZE = 10;
const DECADE_ROW_THRESHOLD = 16;

function buildDecadeRows(count: number): number[] {
  const rows: number[] = [];
  let remaining = count;
  while (remaining > 0) {
    const rowSize = Math.min(DECADE_ROW_SIZE, remaining);
    rows.push(rowSize);
    remaining -= rowSize;
  }
  return rows;
}

function densityClass(count: number, useDecadeRows: boolean): string {
  if (useDecadeRows) return 'is-decade';
  if (count >= 13) return 'is-compact';
  if (count >= 7) return 'is-dense';
  return '';
}

export function CountingRenderer({ activity, onComplete }: CountingRendererProps) {
  const { tUi, tUiDigits, language, formatCount } = useLearnI18n();
  const count = activity.content.count;
  const useDecadeRows = count >= DECADE_ROW_THRESHOLD;
  const tapToCount = count >= 7;
  const [tapOrder, setTapOrder] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === count;
  const items = useMemo(() => Array.from({ length: count }, (_, index) => index), [count]);
  const decadeRows = useMemo(() => buildDecadeRows(count), [count]);

  const tappedTotal = useMemo(() => {
    if (!useDecadeRows) return tapOrder.length;
    return tapOrder.reduce((sum, rowIndex) => sum + decadeRows[rowIndex], 0);
  }, [decadeRows, tapOrder, useDecadeRows]);

  function handleTap(index: number) {
    if (!tapToCount || answered || tapOrder.includes(index)) return;
    setTapOrder((current) => [...current, index]);
  }

  function handleRowTap(rowIndex: number) {
    if (!tapToCount || answered || tapOrder.includes(rowIndex)) return;
    setTapOrder((current) => [...current, rowIndex]);
  }

  function rowTally(rowIndex: number): string | null {
    const order = tapOrder.indexOf(rowIndex);
    if (order < 0) return null;
    let total = 0;
    for (let index = 0; index <= order; index += 1) {
      total += decadeRows[tapOrder[index]];
    }
    return digitLabel(total, language);
  }

  function handleSelect(value: number) {
    if (answered) return;
    setSelected(value);
    completeWithFeedback(value === count, onComplete);
  }

  const stageClass = `learn-count-stage ${
    useDecadeRows && decadeRows.length > 6 ? 'is-scrollable' : count >= 13 ? 'is-scrollable' : ''
  }`.trim();

  return (
    <>
      {tapToCount ? (
        <p className="learn-count-hint">
          {useDecadeRows ? tUi('counting.tapEachRow') : tUi('counting.tapEach')}
        </p>
      ) : null}
      <div className={stageClass}>
        {useDecadeRows ? (
          <div
            className="learn-count-decades"
            aria-label={tUiDigits('counting.itemsAria', { count })}
          >
            {decadeRows.map((rowSize, rowIndex) => {
              const isTapped = tapOrder.includes(rowIndex);
              const tally = rowTally(rowIndex);
              return (
                <button
                  key={rowIndex}
                  type="button"
                  className={`learn-count-row ${isTapped ? 'is-tapped' : ''}`.trim()}
                  onClick={() => handleRowTap(rowIndex)}
                  disabled={!tapToCount || answered || isTapped}
                  aria-label={tUiDigits('counting.rowAria', { count: rowSize })}
                >
                  {Array.from({ length: rowSize }, (_, itemIndex) => (
                    <span key={itemIndex} className="learn-count-emoji" aria-hidden="true">
                      {activity.content.itemEmoji}
                    </span>
                  ))}
                  {tally ? (
                    <span className="learn-count-row-badge" aria-hidden="true">{tally}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className={`learn-count-display ${tapToCount ? 'is-tappable' : ''} ${densityClass(
              count,
              false,
            )}`.trim()}
            aria-label={tUiDigits('counting.itemsAria', { count })}
          >
            {items.map((index) => {
              const order = tapOrder.indexOf(index);
              const isTapped = order >= 0;
              return (
                <button
                  key={index}
                  type="button"
                  className={`learn-count-item ${isTapped ? 'is-tapped' : ''}`.trim()}
                  onClick={() => handleTap(index)}
                  disabled={!tapToCount || answered || isTapped}
                  aria-label={tUiDigits('counting.itemAria', { index: index + 1 })}
                >
                  <span className="learn-count-emoji" aria-hidden="true">{activity.content.itemEmoji}</span>
                  {isTapped ? (
                    <span className="learn-count-order" aria-hidden="true">
                      {digitLabel(order + 1, language)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {tapToCount && tappedTotal > 0 ? (
        <p className="learn-count-tally" aria-live="polite">
          {tUi('counting.tapped', { count: digitLabel(tappedTotal, language) })}
        </p>
      ) : null}
      <div className="learn-choices learn-count-choices">
        {activity.content.choices.map((value) => {
          const stateClass =
            answered && value === selected
              ? correct
                ? 'is-correct'
                : 'is-wrong'
              : '';

          return (
            <button
              key={value}
              type="button"
              className={`learn-choice ${stateClass}`.trim()}
              aria-label={formatCount(value)}
              onClick={() => handleSelect(value)}
              disabled={answered}
            >
              {digitLabel(value, language)}
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
