export interface WorksheetDocumentProps {
  learnerName?: string;
  classLabel?: string;
}

type OutlineKind = 'sun' | 'flower' | 'lemon' | 'duck';

export function WorksheetHeader({
  title,
  learnerName,
  classLabel,
}: WorksheetDocumentProps & { title: string }) {
  return (
    <header className="worksheet-document-head">
      <div>
        <span className="worksheet-kicker">Learn Playground</span>
        <h1>{title}</h1>
      </div>
      <div className="worksheet-details">
        <span>Name: {learnerName ?? '__________________'}</span>
        <span>Class: {classLabel ?? '__________________'}</span>
      </div>
    </header>
  );
}

function OutlineArt({ kind }: { kind: OutlineKind }) {
  switch (kind) {
    case 'sun':
      return (
        <svg viewBox="0 0 120 120" aria-label="Sun outline">
          <circle cx="60" cy="60" r="25" />
          <path d="M60 8v20M60 92v20M8 60h20M92 60h20M23 23l14 14M83 83l14 14M23 97l14-14M83 37l14-14" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 120 120" aria-label="Flower outline">
          <circle cx="60" cy="44" r="12" />
          <circle cx="60" cy="23" r="17" />
          <circle cx="82" cy="38" r="17" />
          <circle cx="74" cy="62" r="17" />
          <circle cx="46" cy="62" r="17" />
          <circle cx="38" cy="38" r="17" />
          <path d="M60 73v39M60 94c-15-12-25-5-30 0M60 100c15-12 25-5 30 0" />
        </svg>
      );
    case 'lemon':
      return (
        <svg viewBox="0 0 120 120" aria-label="Lemon outline">
          <path d="M22 64C22 31 49 18 83 27c20 6 22 31 3 53-21 24-53 20-64-16Z" />
          <path d="M28 30c8-13 19-18 32-19" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 120 120" aria-label="Duck outline">
          <path d="M28 68c0-24 14-39 35-39 19 0 31 14 31 31 0 23-15 36-39 36-16 0-27-9-27-28Z" />
          <path d="M29 59 8 49l5 20 16 4M82 42l13-8M46 96l-4 17M68 96l4 17" />
          <circle cx="74" cy="49" r="2" />
        </svg>
      );
    default: {
      const unexpected: never = kind;
      throw new Error(`Unhandled outline art: ${unexpected}`);
    }
  }
}

export function WorksheetTraceList({
  items,
  devanagari = false,
}: {
  items: readonly string[];
  devanagari?: boolean;
}) {
  return (
    <div className="worksheet-trace-list">
      {items.map((item, index) => (
        <div key={`${item}-${index}`}>
          <b>{index + 1}</b>
          <span className={devanagari ? 'worksheet-trace-word is-devanagari' : 'worksheet-trace-word'}>{item}</span>
          <span className="worksheet-write-line" />
        </div>
      ))}
    </div>
  );
}

export function WorksheetChoiceRows({
  rows,
}: {
  rows: readonly { prompt: string; choices: readonly string[] }[];
}) {
  return (
    <div className="worksheet-choice-list">
      {rows.map((row) => (
        <div className="worksheet-choice-row" key={row.prompt}>
          <strong>{row.prompt}</strong>
          {row.choices.map((choice) => (
            <span key={choice}>{choice}</span>
          ))}
          <span className="worksheet-write-line" />
        </div>
      ))}
    </div>
  );
}

export const SOUND_ITEMS = [
  { word: 'apple', letters: ['S', 'A'] },
  { word: 'bus', letters: ['B', 'M'] },
  { word: 'cat', letters: ['K', 'C'] },
  { word: 'dog', letters: ['D', 'T'] },
  { word: 'fish', letters: ['P', 'F'] },
  { word: 'moon', letters: ['M', 'N'] },
  { word: 'nest', letters: ['N', 'M'] },
] as const;

const NUMBER_WORDS = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
] as const;

const MATH_FACTS = [
  '4 + 5 =',
  '8 - 3 =',
  '6 + 7 =',
  '12 - 4 =',
  '9 + 8 =',
  '15 - 6 =',
  '7 + 9 =',
  '18 - 9 =',
  '11 + 6 =',
  '14 - 5 =',
  '3 + 8 =',
  '16 - 7 =',
] as const;

export function NurseryYellowWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Colour Yellow" {...props} />
      <p className="worksheet-instruction">
        Colour the things that can be yellow. Say each picture aloud.
      </p>
      <div className="worksheet-colour-swatch" aria-hidden="true" />
      <div className="worksheet-art-grid">
        {(['sun', 'flower', 'lemon', 'duck'] as const).map((kind) => (
          <figure key={kind}>
            <OutlineArt kind={kind} />
            <figcaption>{kind}</figcaption>
          </figure>
        ))}
      </div>
      <p className="worksheet-footer">My yellow words: sun, flower, lemon, duck</p>
    </article>
  );
}

export function JuniorKgSoundsWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Beginning Sounds" {...props} />
      <p className="worksheet-instruction">Say each word. Circle the letter it begins with.</p>
      <div className="worksheet-sound-grid">
        {SOUND_ITEMS.map((item) => (
          <div className="worksheet-sound-row" key={item.word}>
            <strong>{item.word}</strong>
            {item.letters.map((letter) => (
              <span key={letter}>{letter}</span>
            ))}
            <span className="worksheet-write-line" />
          </div>
        ))}
      </div>
      <p className="worksheet-footer">Try saying the first sound slowly before you circle a letter.</p>
    </article>
  );
}

export function SeniorKgNumbersWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Number Words 1 to 10" {...props} />
      <p className="worksheet-instruction">Trace each number word, then write it again on the line.</p>
      <div className="worksheet-trace-list">
        {NUMBER_WORDS.map((word, index) => (
          <div key={word}>
            <b>{index + 1}</b>
            <span className="worksheet-trace-word">{word}</span>
            <span className="worksheet-write-line" />
          </div>
        ))}
      </div>
    </article>
  );
}

export function GradeOneMathWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Math Facts to 20" {...props} />
      <p className="worksheet-instruction">
        Solve each addition or subtraction fact. Show your thinking if you need to.
      </p>
      <div className="worksheet-facts">
        {MATH_FACTS.map((fact, index) => (
          <div key={fact}>
            <b>{index + 1}.</b> {fact} <span />
          </div>
        ))}
      </div>
      <p className="worksheet-footer">Score: ____ / {MATH_FACTS.length} &nbsp; Great effort!</p>
    </article>
  );
}
