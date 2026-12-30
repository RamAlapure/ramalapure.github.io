import {
  WorksheetChoiceRows,
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
  worksheetText,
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

const SKG_LETTERS = ['क', 'ख', 'ग', 'घ', 'च'] as const;
const HINDI_WORDS = ['कमल', 'खरगोश', 'गमला', 'घर', 'चम्मच'] as const;
const MARATHI_WORDS = ['कमळ', 'खडू', 'गवत', 'घर', 'चेंडू'] as const;
const TRACE_CONSONANTS = SKG_LETTERS;

function makeInitialSoundChecks(words: readonly string[]) {
  return words.map((word, index) => ({
    prompt: word,
    choices: [SKG_LETTERS[index]!, SKG_LETTERS[(index + 2) % SKG_LETTERS.length]!],
  }));
}

export function SeniorKgEndingSoundsWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'skg.ending.instruction')}</p>
      <WorksheetChoiceRows rows={ENDING_SOUND_ROWS} />
    </article>
  );
}

export function SeniorKgLivingWorksheet(props: WorksheetDocumentProps) {
  const rows = LIVING_ROWS.map((row) => ({
    prompt: worksheetText(props.language, `skg.living.object.${row.prompt}`),
    choices: [
      worksheetText(props.language, 'skg.living.living'),
      worksheetText(props.language, 'skg.living.nonLiving'),
    ],
  }));
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'skg.living.instruction')}</p>
      <WorksheetChoiceRows rows={rows} />
    </article>
  );
}

export function SeniorKgHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-skg-consonant-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'skg.hindi.instruction')}</p>
      <WorksheetTraceList items={TRACE_CONSONANTS} devanagari />
      <WorksheetChoiceRows rows={makeInitialSoundChecks(HINDI_WORDS)} />
    </article>
  );
}

export function SeniorKgMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-skg-consonant-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'skg.marathi.instruction')}</p>
      <WorksheetTraceList items={TRACE_CONSONANTS} devanagari />
      <WorksheetChoiceRows rows={makeInitialSoundChecks(MARATHI_WORDS)} />
    </article>
  );
}
