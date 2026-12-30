import { useEffect, useMemo, useState } from 'react';
import { levelLabelKey, type LevelId } from '../curriculum/levels';
import { translateUi } from '../i18n/translate';
import type { LearnLanguage } from '../i18n/types';
import { readLearnerPrintDetails } from '../worksheets/print-details';
import { parseReviewPackSelection, reviewPackBackHref } from '../worksheets/review-packs';

export function WorksheetReviewPackPage({ level }: { level: LevelId }) {
  const [query, setQuery] = useState<string | null>(null);
  const [learnerName, setLearnerName] = useState<string | undefined>();
  const [language, setLanguage] = useState<LearnLanguage>('en');

  useEffect(() => {
    const details = readLearnerPrintDetails();
    setLearnerName(details.name);
    setLanguage(details.language);
    setQuery(window.location.search);
  }, []);

  const selection = useMemo(
    () => (query === null ? null : parseReviewPackSelection(level, new URLSearchParams(query))),
    [level, query],
  );
  const quarterLabel =
    selection?.ok ? translateUi(language, `worksheets.review.${selection.quarter}`) : '';
  const printTitle =
    selection?.ok
      ? translateUi(language, 'worksheets.review.printTitle', { quarter: quarterLabel })
      : translateUi(language, 'worksheets.review.title');

  useEffect(() => {
    if (!selection?.ok) return undefined;
    document.title = printTitle;
    if (new URLSearchParams(query ?? '').get('print') !== '1') return undefined;

    const timer = window.setTimeout(() => window.print(), 300);
    const removeFrame = () => {
      const frame = window.frameElement;
      if (frame instanceof HTMLElement) frame.remove();
    };
    window.addEventListener('afterprint', removeFrame);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', removeFrame);
    };
  }, [printTitle, query, selection]);

  if (query === null) {
    return (
      <main className="worksheet-print-shell">
        <p>{translateUi(language, 'worksheets.review.loading')}</p>
      </main>
    );
  }

  if (!selection?.ok) {
    return (
      <main className="worksheet-print-shell">
        <div className="worksheet-print-controls">
          <a className="learn-back-btn" href="/learn/?worksheets=1">
            ← {translateUi(language, 'worksheets.printBack')}
          </a>
        </div>
        <p role="alert">{translateUi(language, 'worksheets.review.invalid')}</p>
      </main>
    );
  }

  return (
    <main className="worksheet-print-shell worksheet-review-pack-shell">
      <div className="worksheet-print-controls">
        <a
          className="learn-back-btn"
          href={reviewPackBackHref(selection.quarter)}
        >
          ← {translateUi(language, 'worksheets.review.back')}
        </a>
        <button type="button" onClick={() => window.print()}>
          {translateUi(language, 'worksheets.review.printAction')}
        </button>
      </div>
      <div className="worksheet-review-pack">
        {selection.worksheets.map((worksheet) => {
          const Document = worksheet.Renderer;
          return (
            <section className="worksheet-review-pack-item" key={worksheet.id}>
              <Document
                classLabel={translateUi(language, levelLabelKey(level))}
                documentTitle={translateUi(language, worksheet.titleKey)}
                language={language}
                learnerName={learnerName}
                reviewPeriodLabel={quarterLabel}
              />
            </section>
          );
        })}
      </div>
    </main>
  );
}
