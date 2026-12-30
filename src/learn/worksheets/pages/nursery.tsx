import {
  WorksheetChoiceRows,
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
  worksheetText,
} from '../WorksheetDocument';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const HINDI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ'] as const;
const MARATHI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ'] as const;
const COUNT_GROUPS = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5] as const;

export function NurseryLettersWorksheet(props: WorksheetDocumentProps) {
  const checks = LETTERS.map((letter, index) => ({
    prompt: worksheetText(props.language, 'nursery.letters.find', { letter }),
    choices: [letter, LETTERS[(index + 2) % LETTERS.length]!],
  }));
  return (
    <article className="worksheet-document worksheet-nursery-letter-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'nursery.letters.instruction')}</p>
      <WorksheetTraceList items={[...LETTERS, ...LETTERS]} />
      <WorksheetChoiceRows rows={checks} writeLine={false} />
    </article>
  );
}

export function NurseryCountWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-nursery-count-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'nursery.count.instruction')}</p>
      <div className="worksheet-count-list">
        {COUNT_GROUPS.map((count, index) => (
          <div key={`${count}-${index}`}>
            <span
              className="worksheet-dots"
              aria-label={worksheetText(props.language, 'nursery.count.dots', { count })}
            >
              {Array.from({ length: count }, (_, dot) => (
                <i key={dot} />
              ))}
            </span>
            <span className="worksheet-write-line" />
          </div>
        ))}
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'nursery.count.orderPrompt')}</p>
        <span>1, ______, 3, ______, 5</span>
      </div>
      <div className="worksheet-number-facts">
        <p>{worksheetText(props.language, 'nursery.count.factPrompt')}</p>
        <div>
          <span aria-label={worksheetText(props.language, 'nursery.count.addition', { left: 3, right: 1 })}>
            ● ● ● + ● = ______
          </span>
          <span className="worksheet-write-line" />
        </div>
        <div>
          <span aria-label={worksheetText(props.language, 'nursery.count.subtraction', { left: 4, right: 1 })}>
            ● ● ● ● − ● = ______
          </span>
          <span className="worksheet-write-line" />
        </div>
      </div>
    </article>
  );
}

export function NurseryHindiWorksheet(props: WorksheetDocumentProps) {
  const checks = HINDI_LETTERS.map((letter, index) => ({
    prompt: worksheetText(props.language, 'nursery.letters.find', { letter }),
    choices: [letter, HINDI_LETTERS[(index + 2) % HINDI_LETTERS.length]!],
  }));
  return (
    <article className="worksheet-document worksheet-nursery-letter-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'nursery.hindi.instruction')}</p>
      <WorksheetTraceList items={[...HINDI_LETTERS, ...HINDI_LETTERS]} devanagari />
      <WorksheetChoiceRows rows={checks} writeLine={false} />
    </article>
  );
}

export function NurseryMarathiWorksheet(props: WorksheetDocumentProps) {
  const checks = MARATHI_LETTERS.map((letter, index) => ({
    prompt: worksheetText(props.language, 'nursery.letters.find', { letter }),
    choices: [letter, MARATHI_LETTERS[(index + 2) % MARATHI_LETTERS.length]!],
  }));
  return (
    <article className="worksheet-document worksheet-nursery-letter-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'nursery.marathi.instruction')}</p>
      <WorksheetTraceList items={[...MARATHI_LETTERS, ...MARATHI_LETTERS]} devanagari />
      <WorksheetChoiceRows rows={checks} writeLine={false} />
    </article>
  );
}
