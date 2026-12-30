import {
  WorksheetChoiceRows,
  WorksheetHeader,
  type WorksheetDocumentProps,
  worksheetText,
} from '../WorksheetDocument';

const SENTENCES = [
  'The sun is hot.',
  'A bird can fly.',
  'I like to read.',
  'The cat is soft.',
  'The moon is bright.',
  'A fish can swim.',
] as const;

const HINDI_SENTENCES = [
  'राम आम खाता है।',
  'यह एक बिल्ली है।',
  'सूरज गरम है।',
  'चिड़िया उड़ती है।',
  'मैं पढ़ता हूँ।',
  'हम खेलते हैं।',
  'चाँद सुंदर है।',
  'मछली तैरती है।',
  'कुत्ता भौंकता है।',
  'मैं तारा देखता हूँ।',
  'मेरे पास कलम है।',
] as const;

const MARATHI_SENTENCES = [
  'राम आंबा खातो.',
  'ही एक मांजर आहे.',
  'सूर्य गरम आहे.',
  'पक्षी उडतो.',
  'मी वाचतो.',
  'आम्ही खेळतो.',
  'चंद्र सुंदर आहे.',
  'मासा पोहतो.',
  'कुत्रा भुंकतो.',
  'मी तारा पाहतो.',
  'माझ्याकडे पेन आहे.',
] as const;

function CopySentences({
  sentences,
  devanagari = false,
}: {
  sentences: readonly string[];
  devanagari?: boolean;
}) {
  return (
    <div className="worksheet-copy-list">
      {sentences.map((sentence) => (
        <div key={sentence}>
          <p className={devanagari ? 'is-devanagari' : undefined}>{sentence}</p>
          <span className="worksheet-write-line" />
        </div>
      ))}
    </div>
  );
}

export function GradeOneSentencesWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-sentences-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.sentences.instruction')}</p>
      <CopySentences sentences={SENTENCES} />
      <WorksheetChoiceRows rows={[
        {
          prompt: worksheetText(props.language, 'grade1.sentences.readingQuestion'),
          choices: [
            worksheetText(props.language, 'grade1.sentences.bird'),
            worksheetText(props.language, 'grade1.sentences.fish'),
          ],
        },
        {
          prompt: worksheetText(props.language, 'grade1.sentences.swimmingQuestion'),
          choices: [
            worksheetText(props.language, 'grade1.sentences.fish'),
            worksheetText(props.language, 'grade1.sentences.bird'),
          ],
        },
      ]} writeLine={false} />
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.sentences.ownSentence')}</p>
        <span className="worksheet-write-line" />
        <span className="worksheet-write-line" />
        <span className="worksheet-write-line" />
      </div>
    </article>
  );
}

export function GradeOnePlantWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.plant.instruction')}</p>
      <p className="worksheet-word-bank">
        {worksheetText(props.language, 'grade1.plant.wordBank')}: {['root', 'stem', 'leaf', 'flower']
          .map((part) => worksheetText(props.language, `grade1.plant.${part}`))
          .join(', ')}
      </p>
      <div className="worksheet-plant">
        <svg
          className="worksheet-plant-art"
          viewBox="0 0 160 220"
          aria-label={worksheetText(props.language, 'grade1.plant.aria')}
        >
          <circle cx="80" cy="28" r="16" />
          <text x="80" y="33">1</text>
          <path d="M80 44v112" />
          <path d="M80 96c-40-6-52-30-42-48 22 10 38 24 42 48Z" />
          <text x="30" y="72">2</text>
          <text x="96" y="108">3</text>
          <path d="M80 156c-26 20-34 40-28 52M80 156c26 20 34 40 28 52" />
          <text x="124" y="198">4</text>
        </svg>
        <div className="worksheet-copy-list">
          {['1', '2', '3', '4'].map((part) => (
            <div key={part}>
              <p>{part}.</p>
              <span className="worksheet-write-line" />
            </div>
          ))}
        </div>
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.plant.challenge')}</p>
        <span className="worksheet-write-line" />
      </div>
    </article>
  );
}

export function GradeOneHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-grade1-language-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.hindi.instruction')}</p>
      <CopySentences sentences={HINDI_SENTENCES} devanagari />
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.hindi.question')}</p>
        <span className="worksheet-write-line" />
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.hindi.ownSentence')}</p>
        <span className="worksheet-write-line" />
      </div>
    </article>
  );
}

export function GradeOneMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document worksheet-grade1-language-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.marathi.instruction')}</p>
      <CopySentences sentences={MARATHI_SENTENCES} devanagari />
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.marathi.question')}</p>
        <span className="worksheet-write-line" />
      </div>
      <div className="worksheet-mini-practice">
        <p>{worksheetText(props.language, 'grade1.marathi.ownSentence')}</p>
        <span className="worksheet-write-line" />
      </div>
    </article>
  );
}
