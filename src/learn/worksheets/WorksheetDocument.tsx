import {translateUi} from '../i18n/translate';
import type {LearnLanguage} from '../i18n/types';

export interface WorksheetDocumentProps {
  learnerName?: string;
  classLabel?: string;
  documentTitle: string;
  language: LearnLanguage;
  reviewPeriodLabel?: string;
}

export function worksheetText(
  language: LearnLanguage,
  key: string,
  params?: Record<string, string | number>,
): string {
  return translateUi(language, `worksheets.print.${key}`, params);
}

type OutlineKind = 'sun' | 'lemon' | 'banana' | 'corn' | 'strawberry' | 'cucumber' | 'carrot' | 'blueberry';

export function WorksheetHeader({
  documentTitle,
  language,
  learnerName,
  classLabel,
  reviewPeriodLabel,
}: WorksheetDocumentProps) {
  return (
    <header className="worksheet-document-head">
      <div>
        <span className="worksheet-kicker">{worksheetText(language, 'brand')}</span>
        <h1>{documentTitle}</h1>
      </div>
      <div className="worksheet-details">
        <span>{worksheetText(language, 'name')}: {learnerName ?? '__________________'}</span>
        <span>{worksheetText(language, 'class')}: {classLabel ?? '__________________'}</span>
        {reviewPeriodLabel ? <span className="worksheet-review-period">{reviewPeriodLabel}</span> : null}
      </div>
    </header>
  );
}

function OutlineArt({ kind, language }: { kind: OutlineKind; language: WorksheetDocumentProps['language'] }) {
  const label = worksheetText(language, `yellow.${kind}`);
  switch (kind) {
    case 'sun':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <circle cx="60" cy="60" r="25" />
          <path d="M60 8v20M60 92v20M8 60h20M92 60h20M23 23l14 14M83 83l14 14M23 97l14-14M83 37l14-14" />
        </svg>
      );
    case 'lemon':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M22 64C22 31 49 18 83 27c20 6 22 31 3 53-21 24-53 20-64-16Z" />
          <path d="M28 30c8-13 19-18 32-19" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M18 45c23-19 57-21 83-6-4 30-28 53-62 46-13-3-22-17-21-40Z" />
          <path d="M19 45 12 35M101 39l7-10" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M40 20c-10 15-13 54 4 79 9 10 23 10 32 0 17-25 14-64 4-79-10-12-30-12-40 0Z" />
          <path d="M40 35h40M36 49h48M36 63h48M39 77h42M47 91h27M24 91c15-8 22-18 23-30M96 91c-15-8-22-18-23-30" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M60 31c-27-22-50 1-37 34 8 21 24 39 37 47 13-8 29-26 37-47 13-33-10-56-37-34Z" />
          <path d="M60 31c-8-16-21-18-31-13M60 31c8-16 21-18 31-13M60 31V13" />
          <circle cx="44" cy="47" r="2" /><circle cx="70" cy="49" r="2" /><circle cx="55" cy="65" r="2" />
          <circle cx="77" cy="71" r="2" /><circle cx="43" cy="79" r="2" />
        </svg>
      );
    case 'cucumber':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M22 69c-8-18 1-35 22-43l35-13c22-8 39 1 43 19 4 18-5 34-26 42l-35 13c-22 8-35 0-39-18Z" />
          <path d="m43 27 5 10m18-18 5 10m17-10 5 10M32 58l5 10m22-22 5 10m20-20 5 10m8 18 5 10" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <path d="M29 39c22-13 49-10 62 4-10 29-27 53-48 69-12-17-18-44-14-73Z" />
          <path d="M39 34c-6-14-2-24 5-30M54 31c1-15 9-23 18-25M69 32c8-12 18-14 27-11M41 59l15 4m-10 15 14 4m-8 14 11 4" />
        </svg>
      );
    case 'blueberry':
      return (
        <svg viewBox="0 0 120 120" aria-label={label}>
          <circle cx="45" cy="57" r="30" /><circle cx="79" cy="67" r="28" />
          <path d="m36 28 9 8 9-9m16 44 9 7 9-7" />
        </svg>
      );
    default: {
        throw new Error(`Unhandled outline art: ${kind}`);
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
  writeLine = true,
}: {
  rows: readonly { prompt: string; choices: readonly string[] }[];
  writeLine?: boolean;
}) {
  return (
    <div className="worksheet-choice-list">
      {rows.map((row) => (
        <div className="worksheet-choice-row" key={row.prompt}>
          <strong>{row.prompt}</strong>
          {row.choices.map((choice) => (
            <span key={choice}>{choice}</span>
          ))}
          {writeLine ? <span className="worksheet-write-line" /> : null}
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
  const pictures: readonly OutlineKind[] = [
    'sun',
    'lemon',
    'banana',
    'corn',
    'strawberry',
    'cucumber',
    'carrot',
    'blueberry',
  ];
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'nursery.yellow.instruction')}</p>
      <div className="worksheet-colour-swatch" aria-hidden="true" />
      <div className="worksheet-art-grid">
        {pictures.map((kind) => (
          <figure key={kind}>
            <OutlineArt kind={kind} language={props.language} />
            <figcaption>{worksheetText(props.language, `yellow.${kind}`)}</figcaption>
          </figure>
        ))}
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'nursery.yellow.ownExample')}</p>
        <span className="worksheet-write-line" />
      </div>
    </article>
  );
}

export function JuniorKgSoundsWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'jkg.sounds.instruction')}</p>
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
      <p className="worksheet-footer">{worksheetText(props.language, 'jkg.sounds.hint')}</p>
    </article>
  );
}

export function SeniorKgNumbersWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'skg.numberWords.instruction')}</p>
      <div className="worksheet-trace-list">
        {NUMBER_WORDS.map((word, index) => (
          <div key={word}>
            <b>{index + 1}</b>
            <span className="worksheet-trace-word">{word}</span>
            <span className="worksheet-write-line" />
          </div>
        ))}
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'skg.numberWords.matchPrompt')}</p>
        <div className="worksheet-number-match">
          <span>three = ______</span>
          <span>eight = ______</span>
        </div>
      </div>
    </article>
  );
}

export function GradeOneMathWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.maths.instruction')}</p>
      <div className="worksheet-facts">
        {MATH_FACTS.map((fact, index) => (
          <div key={fact}>
            <b>{index + 1}.</b> {fact} <span />
          </div>
        ))}
      </div>
      <div className="worksheet-strategy-practice">
        <p>{worksheetText(props.language, 'grade1.maths.strategyPrompt')}</p>
        <span className="worksheet-work-area" />
      </div>
      <p className="worksheet-footer">
        {worksheetText(props.language, 'grade1.maths.score', { total: MATH_FACTS.length })}
      </p>
    </article>
  );
}
