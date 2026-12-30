import { useEffect, useState } from 'react';
import { translateUi } from '../i18n/translate';
import { LEARN_LANGUAGES, type LearnLanguage } from '../i18n/types';
import { levelLabelKey } from '../curriculum/levels';
import { profileNeedsName, readStore } from '../storage/store';
import { getWorksheet, type WorksheetId } from '../worksheets/registry';

function isLearnLanguage(value: string | undefined): value is LearnLanguage {
  return LEARN_LANGUAGES.some((language) => language === value);
}

function readLearnerPrintDetails(): { name?: string; language: LearnLanguage } {
  if (typeof window === 'undefined') return { language: 'en' };
  const store = readStore();
  const rawName = store.profile?.name.trim();
  const name = rawName && !profileNeedsName(rawName) ? rawName : undefined;
  const language = isLearnLanguage(store.settings.language) ? store.settings.language : 'en';
  return { name, language };
}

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
