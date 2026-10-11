import {
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
} from '../WorksheetDocument';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const HINDI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ'] as const;
const MARATHI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'ळ'] as const;
const COUNT_GROUPS = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5] as const;

export function NurseryLettersWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Trace A to E" {...props} />
      <p className="worksheet-instruction">Trace each letter, then write it again on the line.</p>
      <WorksheetTraceList items={[...LETTERS, ...LETTERS, ...LETTERS]} />
    </article>
  );
}

export function NurseryCountWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Count 1 to 5" {...props} />
      <p className="worksheet-instruction">Count the dots. Write the number on the line.</p>
      <div className="worksheet-count-list">
        {COUNT_GROUPS.map((count, index) => (
          <div key={`${count}-${index}`}>
            <span className="worksheet-dots" aria-label={`${count} dots`}>
              {Array.from({ length: count }, (_, dot) => (
                <i key={dot} />
              ))}
            </span>
            <span className="worksheet-write-line" />
          </div>
        ))}
      </div>
    </article>
  );
}

export function NurseryHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="अ आ इ ई उ" {...props} />
      <p className="worksheet-instruction">हर अक्षर ट्रेस करो, फिर लाइन पर लिखो।</p>
      <WorksheetTraceList items={[...HINDI_LETTERS, ...HINDI_LETTERS, ...HINDI_LETTERS]} devanagari />
    </article>
  );
}

export function NurseryMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="अ आ इ ई ळ" {...props} />
      <p className="worksheet-instruction">प्रत्येक अक्षर ट्रेस करा, नंतर ओळीवर लिहा.</p>
      <WorksheetTraceList items={[...MARATHI_LETTERS, ...MARATHI_LETTERS, ...MARATHI_LETTERS]} devanagari />
    </article>
  );
}
