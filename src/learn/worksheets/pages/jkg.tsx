import {
  WorksheetChoiceRows,
  WorksheetHeader,
  WorksheetTraceList,
  type WorksheetDocumentProps,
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
    <article className="worksheet-document">
      <WorksheetHeader title="Numbers 1 to 10" {...props} />
      <p className="worksheet-instruction">Trace each number, then write it again on the line.</p>
      <WorksheetTraceList items={['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']} />
    </article>
  );
}

export function JuniorKgAnimalsWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Animal Words" {...props} />
      <p className="worksheet-instruction">Circle the animal word in each row.</p>
      <WorksheetChoiceRows rows={ANIMAL_ROWS} />
    </article>
  );
}

export function JuniorKgHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="शुरुआती अक्षर" {...props} />
      <p className="worksheet-instruction">हर शब्द का पहला अक्षर घेरो।</p>
      <WorksheetChoiceRows rows={HINDI_SOUND_ROWS} />
    </article>
  );
}

export function JuniorKgMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="सुरुवातीचे अक्षर" {...props} />
      <p className="worksheet-instruction">प्रत्येक शब्दाचे पहिले अक्षर गोल करा.</p>
      <WorksheetChoiceRows rows={MARATHI_SOUND_ROWS} />
    </article>
  );
}
