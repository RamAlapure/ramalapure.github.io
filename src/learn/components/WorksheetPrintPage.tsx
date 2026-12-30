import { useEffect, useState } from 'react';
import { translateUi } from '../i18n/translate';
import type { LearnLanguage } from '../i18n/types';
import { levelLabelKey } from '../curriculum/levels';
import { getWorksheet, type WorksheetId } from '../worksheets/registry';
import { readLearnerPrintDetails } from '../worksheets/print-details';

export function WorksheetPrintPage({
  worksheetId,
}: {
  worksheetId: WorksheetId;
}) {
  const worksheet = getWorksheet(worksheetId);
  const [learnerName, setLearnerName] = useState<string | undefined>();
  const [language, setLanguage] = useState<LearnLanguage>('en');

  useEffect(() => {
    const details = readLearnerPrintDetails();
    setLearnerName(details.name);
    setLanguage(details.language);
  }, []);

  useEffect(() => {
    if (!worksheet) return undefined;
    document.title = translateUi(language, worksheet.titleKey);
    if (new URLSearchParams(window.location.search).get('print') !== '1') return undefined;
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
  }, [language, worksheet]);

  if (!worksheet) return null;

  const Document = worksheet.Renderer;

  return (
    <main className="worksheet-print-shell">
      <div className="worksheet-print-controls">
        <a className="learn-back-btn" href="/learn/?worksheets=1">
          ← {translateUi(language, 'worksheets.printBack')}
        </a>
        <button
          type="button"
          onClick={() => {
            document.title = worksheet.printTitle;
            window.print();
          }}
        >
          {translateUi(language, 'worksheets.printAction')}
        </button>
      </div>
      <Document
        classLabel={translateUi(language, levelLabelKey(worksheet.level))}
        documentTitle={translateUi(language, worksheet.titleKey)}
        language={language}
        learnerName={learnerName}
      />
    </main>
  );
}
