import {
  WorksheetChoiceRows,
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
  worksheetText,
} from '../WorksheetDocument';

const ANIMAL_ROWS = [
  { prompt: '1', choices: ['cup', 'cat'] },
  { prompt: '2', choices: ['dog', 'dot'] },
  { prompt: '3', choices: ['car', 'cow'] },
  { prompt: '4', choices: ['bird', 'book'] },
  { prompt: '5', choices: ['fan', 'fish'] },
  { prompt: '6', choices: ['hat', 'hen'] },
  { prompt: '7', choices: ['log', 'lion'] },
] as const;

const HINDI_SOUND_ROWS = [
  { prompt: 'आम', choices: ['अ', 'आ'] },
  { prompt: 'इमली', choices: ['ई', 'इ'] },
  { prompt: 'ऊन', choices: ['उ', 'ऊ'] },
  { prompt: 'एक', choices: ['ए', 'ऐ'] },
  { prompt: 'ओखली', choices: ['औ', 'ओ'] },
  { prompt: 'ऊँट', choices: ['ऊ', 'उ'] },
  { prompt: 'ऐनक', choices: ['ऐ', 'ए'] },
] as const;

const MARATHI_SOUND_ROWS = [
  { prompt: 'आंबा', choices: ['अ', 'आ'] },
  { prompt: 'इमारत', choices: ['ई', 'इ'] },
  { prompt: 'ऊस', choices: ['ऊ', 'उ'] },
  { prompt: 'एक', choices: ['ऐ', 'ए'] },
  { prompt: 'ओठ', choices: ['ओ', 'औ'] },
  { prompt: 'आई', choices: ['अ', 'आ'] },
  { prompt: 'ईश्वर', choices: ['ई', 'इ'] },
] as const;

export function JuniorKgNumbersWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'jkg.numbers.instruction')}</p>
      <WorksheetTraceList items={['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']} />
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'jkg.numbers.sequencePrompt')}</p>
        <span>2, ______, 4, ______, 6</span>
      </div>
      <div className="worksheet-number-facts">
        <p>{worksheetText(props.language, 'jkg.numbers.factPrompt')}</p>
        <div>4 + 3 = ______</div>
        <div>8 − 3 = ______</div>
      </div>
    </article>
  );
}

export function JuniorKgAnimalsWorksheet(props: WorksheetDocumentProps) {
  const rows = ANIMAL_ROWS.map((row) => ({
    ...row,
    choices: row.choices.map((word) =>
      worksheetText(props.language, `jkg.animals.${word}`),
    ),
  }));
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'jkg.animals.instruction')}</p>
      <WorksheetChoiceRows rows={rows} />
    </article>
  );
}

export function JuniorKgHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'jkg.hindi.instruction')}</p>
      <WorksheetChoiceRows rows={HINDI_SOUND_ROWS} />
    </article>
  );
}

export function JuniorKgMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'jkg.marathi.instruction')}</p>
      <WorksheetChoiceRows rows={MARATHI_SOUND_ROWS} />
    </article>
  );
}
