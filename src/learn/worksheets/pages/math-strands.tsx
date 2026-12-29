import { WorksheetHeader, type WorksheetDocumentProps } from '../WorksheetDocument';

const MAKE_TEN_ROWS = [
  '8 + 5 = 10 + ___',
  '7 + 6 = 10 + ___',
  '9 + 4 = 10 + ___',
  '6 + 8 = 10 + ___',
  '10 + 3 = ___ + 5',
  '10 + 7 = ___ + 4',
] as const;

const GRADE2_ROWS = [
  '236 = ___ hundreds + ___ tens + ___ ones',
  '4 hundreds + 2 tens + 8 ones = ___',
  '368 + 247 = ___',
  '485 + 326 = ___',
  '632 - 218 = ___',
  '704 - 356 = ___',
] as const;

const GRADE3_ROWS = [
  '3,482 = ___ thousands + ___ hundreds + ___ tens + ___ ones',
  '5 thousands + 6 hundreds + 3 tens + 9 ones = ___',
  '2,748 + 1,536 = ___',
  '4,085 + 2,679 = ___',
  '6,302 - 2,458 = ___',
  '8,000 - 3,675 = ___',
] as const;

function PracticeSheet({
  title,
  instruction,
  problems,
  familyChallenge = false,
  ...props
}: WorksheetDocumentProps & {
  title: string;
  instruction: string;
  problems: readonly string[];
  familyChallenge?: boolean;
}) {
  return (
    <article className="worksheet-document">
      <WorksheetHeader title={title} {...props} />
      <p className="worksheet-instruction">{instruction}</p>
      <ol className="worksheet-math-problems">
        {problems.map((problem) => <li key={problem}>{problem}</li>)}
      </ol>
      {familyChallenge ? (
        <section className="worksheet-family-challenge">
          <h2>Try it together</h2>
          <p>
            Put out 8 small objects, then add 5 more. Move 2 from the second group to fill the first
            ten. Show that 8 + 5 and 10 + 3 have the same total, and tell why moving objects did not
            change how many there are.
          </p>
        </section>
      ) : null}
    </article>
  );
}

export function SeniorKgMakeTenWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      title="Make ten"
      instruction="Complete each number bond. How many more make ten?"
      problems={['8 + ___ = 10', '7 + ___ = 10', '9 + ___ = 10', '6 + ___ = 10']}
    />
  );
}

export function GradeOneMakeTenWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      title="Make ten, keep the total"
      instruction="Move some ones to make ten. Complete each equivalent sum."
      problems={MAKE_TEN_ROWS}
      familyChallenge
    />
  );
}

export function GradeTwoNumberWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      title="Numbers to 1,000"
      instruction="Use place value to solve. Show your regrouping."
      problems={GRADE2_ROWS}
    />
  );
}

export function GradeThreeNumberWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      title="Numbers to 10,000"
      instruction="Use place value to solve. Show your regrouping."
      problems={GRADE3_ROWS}
    />
  );
}
