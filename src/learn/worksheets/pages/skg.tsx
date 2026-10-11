import {
  WorksheetChoiceRows,
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
} from '../WorksheetDocument';

const ENDING_SOUND_ROWS = [
  { prompt: 'cat', choices: ['P', 'T'] },
  { prompt: 'dog', choices: ['G', 'B'] },
  { prompt: 'sun', choices: ['N', 'M'] },
  { prompt: 'book', choices: ['T', 'K'] },
  { prompt: 'fish', choices: ['H', 'S'] },
  { prompt: 'lamp', choices: ['P', 'L'] },
  { prompt: 'cup', choices: ['P', 'B'] },
] as const;

const LIVING_ROWS = [
  { prompt: 'tree', choices: ['Non-living', 'Living'] },
  { prompt: 'rock', choices: ['Non-living', 'Living'] },
  { prompt: 'bird', choices: ['Living', 'Non-living'] },
  { prompt: 'car', choices: ['Living', 'Non-living'] },
  { prompt: 'fish', choices: ['Non-living', 'Living'] },
  { prompt: 'book', choices: ['Living', 'Non-living'] },
  { prompt: 'dog', choices: ['Living', 'Non-living'] },
] as const;

const CONSONANTS = ['क', 'ख', 'ग', 'घ', 'ङ'] as const;
const TRACE_CONSONANTS = [...CONSONANTS, ...CONSONANTS, ...CONSONANTS];

export function SeniorKgEndingSoundsWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Ending Sounds" {...props} />
      <p className="worksheet-instruction">Say each word. Circle its last letter.</p>
      <WorksheetChoiceRows rows={ENDING_SOUND_ROWS} />
    </article>
  );
}

export function SeniorKgLivingWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Living or Non-living" {...props} />
      <p className="worksheet-instruction">Circle living or non-living for each thing.</p>
      <WorksheetChoiceRows rows={LIVING_ROWS} />
    </article>
  );
}

export function SeniorKgHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="क ख ग घ ङ" {...props} />
      <p className="worksheet-instruction">हर अक्षर ट्रेस करो, फिर लाइन पर लिखो।</p>
      <WorksheetTraceList items={TRACE_CONSONANTS} devanagari />
    </article>
  );
}

export function SeniorKgMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="क ख ग घ ङ" {...props} />
      <p className="worksheet-instruction">प्रत्येक अक्षर ट्रेस करा, नंतर ओळीवर लिहा.</p>
      <WorksheetTraceList items={TRACE_CONSONANTS} devanagari />
    </article>
  );
}
