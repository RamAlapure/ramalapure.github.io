import { levelLabelKey, type LevelId } from '../curriculum/levels';
import { useLearnI18n } from '../context/LearnI18nContext';
import { getWorksheetsForLevel, type WorksheetId } from '../worksheets/registry';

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
      )}
    </section>
  );
}
