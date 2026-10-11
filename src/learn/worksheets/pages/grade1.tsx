import { WorksheetHeader, type WorksheetDocumentProps } from '../WorksheetDocument';

const SENTENCES = [
  'The sun is hot.',
  'A bird can fly.',
  'I like to read.',
  'The cat is soft.',
  'I can run fast.',
  'We play a game.',
  'The moon is bright.',
  'A fish can swim.',
  'The dog can bark.',
  'I see a star.',
  'She has a pen.',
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
    <article className="worksheet-document">
      <WorksheetHeader title="Copy the Sentences" {...props} />
      <p className="worksheet-instruction">Copy each sentence onto the line.</p>
      <CopySentences sentences={SENTENCES} />
    </article>
  );
}

export function GradeOnePlantWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="Parts of a Plant" {...props} />
      <p className="worksheet-instruction">
        Write the word for each numbered part. Word bank: root, stem, leaf, flower.
      </p>
      <div className="worksheet-plant">
        <svg className="worksheet-plant-art" viewBox="0 0 160 220" aria-label="Plant outline">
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
    </article>
  );
}

export function GradeOneHindiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="वाक्य लिखो" {...props} />
      <p className="worksheet-instruction">वाक्य को लाइन पर लिखो।</p>
      <CopySentences sentences={HINDI_SENTENCES} devanagari />
    </article>
  );
}

export function GradeOneMarathiWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title="वाक्य लिहा" {...props} />
      <p className="worksheet-instruction">वाक्य ओळीवर लिहा.</p>
      <CopySentences sentences={MARATHI_SENTENCES} devanagari />
    </article>
  );
}
