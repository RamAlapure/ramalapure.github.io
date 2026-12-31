import { WorksheetHeader, type WorksheetDocumentProps, worksheetText } from '../WorksheetDocument';

interface WorksheetProblem {
  prompt: string;
  showWork?: boolean;
  groups?: number;
  itemsPerGroup?: number;
  areaModel?: boolean;
}

function PracticeSheet({
  instructionKey,
  problems,
  ...props
}: WorksheetDocumentProps & {
  instructionKey: string;
  problems: readonly WorksheetProblem[];
}) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, instructionKey)}</p>
      <ol className="worksheet-math-problems">
        {problems.map(({ prompt, showWork, groups, itemsPerGroup, areaModel }) => (
          <li key={prompt} className={showWork ? 'has-workspace' : undefined}>
            <span>{prompt}</span>
            {groups !== undefined && itemsPerGroup !== undefined ? (
              <MultiplicationWorksheetModel
                groups={groups}
                itemsPerGroup={itemsPerGroup}
                areaModel={areaModel}
              />
            ) : null}
            {showWork ? (
              <span className="worksheet-work-lines" aria-hidden="true">
                <span />
                <span />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </article>
  );
}

function MultiplicationWorksheetModel({
  groups,
  itemsPerGroup,
  areaModel = false,
}: {
  groups: number;
  itemsPerGroup: number;
  areaModel?: boolean;
}) {
  if (areaModel) {
    const tens = Math.floor(groups / 10) * 10;
    const ones = groups % 10;
    return (
      <span className="worksheet-multiplication-model">
        <span>{tens} × {itemsPerGroup}</span>
        {ones > 0 ? <span>{ones} × {itemsPerGroup}</span> : null}
      </span>
    );
  }
  return (
    <span className="worksheet-multiplication-groups" aria-hidden="true">
      {Array.from({ length: groups }, (_, groupIndex) => (
        <span className="worksheet-multiplication-group" key={groupIndex}>
          {Array.from({ length: itemsPerGroup }, (_, itemIndex) => <i key={itemIndex} />)}
        </span>
      ))}
    </span>
  );
}

function multiplicationProblems(
  language: WorksheetDocumentProps['language'],
  stage: 'count' | 'repeated-addition' | 'multiplication' | 'array' | 'area',
): WorksheetProblem[] {
  const examplesByStage = {
    count: [[2, 2], [3, 2], [2, 3], [3, 3]],
    'repeated-addition': [[2, 3], [3, 2], [3, 3], [4, 2], [3, 4], [4, 3]],
    multiplication: [[2, 3], [3, 4], [4, 2], [2, 5], [3, 3], [4, 3]],
    array: [[3, 4], [4, 3], [2, 6], [5, 3], [4, 5], [7, 2]],
    area: [[12, 3], [21, 4], [32, 3], [15, 5], [24, 4], [23, 4]],
  } as const;
  return examplesByStage[stage].map(([groups, itemsPerGroup], index) => {
    const key =
      stage === 'count'
        ? 'multiplication.countPrompt'
        : stage === 'repeated-addition'
          ? 'multiplication.repeatedPrompt'
          : stage === 'area'
            ? 'multiplication.areaPrompt'
            : 'multiplication.equationPrompt';
    const expression = Array.from({ length: groups }, () => itemsPerGroup).join(' + ');
    const tens = Math.floor(groups / 10) * 10;
    const ones = groups % 10;
    const prompt = worksheetText(language, key, {
      groups,
      each: itemsPerGroup,
      expression,
      tens,
      ones,
    });
    return {
      prompt,
      groups,
      itemsPerGroup,
      showWork: stage === 'area' && index >= 3,
      areaModel: stage === 'area',
    };
  });
}

function MultiplicationWorksheet({
  props,
  instructionKey,
  stage,
}: {
  props: WorksheetDocumentProps;
  instructionKey: string;
  stage: 'count' | 'repeated-addition' | 'multiplication' | 'array' | 'area';
}) {
  return (
    <PracticeSheet
      {...props}
      instructionKey={instructionKey}
      problems={multiplicationProblems(props.language, stage)}
    />
  );
}

export function NurseryGroupCountingWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.nurseryInstruction"
      stage="count"
    />
  );
}

export function JuniorKgEqualGroupsWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.jkgInstruction"
      stage="count"
    />
  );
}

export function SeniorKgRepeatedAdditionWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.skgInstruction"
      stage="repeated-addition"
    />
  );
}

export function GradeOneMultiplicationWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.grade1Instruction"
      stage="multiplication"
    />
  );
}

export function GradeTwoMultiplicationWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.grade2Instruction"
      stage="array"
    />
  );
}

export function GradeThreeMultiplicationWorksheet(props: WorksheetDocumentProps) {
  return (
    <MultiplicationWorksheet
      props={props}
      instructionKey="multiplication.grade3Instruction"
      stage="area"
    />
  );
}

function MathModelsWorksheet({
  props,
  level,
  prompts,
}: {
  props: WorksheetDocumentProps;
  level: 'skg' | 'grade1' | 'grade2' | 'grade3';
  prompts: readonly string[];
}) {
  return (
    <PracticeSheet
      {...props}
      instructionKey={`mathModels.${level}Instruction`}
      problems={prompts.map((prompt) => ({ prompt, showWork: true }))}
    />
  );
}

export function SeniorKgMathModelsWorksheet(props: WorksheetDocumentProps) {
  return (
    <MathModelsWorksheet
      props={props}
      level="skg"
      prompts={['● ● | ● ●', '● ● ● | ● ● ●', '◯', '◯']}
    />
  );
}

export function GradeOneMathModelsWorksheet(props: WorksheetDocumentProps) {
  return (
    <MathModelsWorksheet
      props={props}
      level="grade1"
      prompts={['8 ÷ 2 = ___', '12 ÷ 3 = ___', '1/2 → ___', '🍎 5 | 🍌 3 | 🍊 2 → ___']}
    />
  );
}

export function GradeTwoMathModelsWorksheet(props: WorksheetDocumentProps) {
  return (
    <MathModelsWorksheet
      props={props}
      level="grade2"
      prompts={['24 ÷ 4 = ___', '35 ÷ 5 = ___', '3/4 → ___', '35 cm = ___ cm', '3 × 4 = ___ square units', '🍎 5 − 🍌 3 = ___']}
    />
  );
}

export function GradeThreeMathModelsWorksheet(props: WorksheetDocumentProps) {
  return (
    <MathModelsWorksheet
      props={props}
      level="grade3"
      prompts={['29 ÷ 4 = ___ remainder ___', '42 ÷ 6 = ___', '3/4 ___ 2/4', '1 m = ___ cm', '5 × 3: area ___; perimeter ___', '🍎 5 − 🍌 3 = ___']}
    />
  );
}

function makeTenProblems(): WorksheetProblem[] {
  return [
    '8 + ___ = 10',
    '7 + ___ = 10',
    '9 + ___ = 10',
    '6 + ___ = 10',
    '5 + ___ = 10',
    '4 + ___ = 10',
    '___ + 3 = 10',
    '___ + 2 = 10',
  ].map((prompt) => ({ prompt }));
}

export function JuniorKgNumberTo20Worksheet(props: WorksheetDocumentProps) {
  const problems: WorksheetProblem[] = [
    { prompt: '11, ___, 13' },
    { prompt: '14, ___, 16' },
    { prompt: '17, ___, 19' },
    { prompt: '___, 20' },
    { prompt: '12, 13, ___, 15' },
    { prompt: '7 + 2 = ___' },
    { prompt: '9 - 4 = ___' },
    { prompt: `${worksheetText(props.language, 'math.greaterNumber')}: 12, 15` },
  ];
  return (
    <PracticeSheet
      {...props}
      instructionKey="jkg.numberTo20.instruction"
      problems={problems}
    />
  );
}

export function SeniorKgNumberStrandWorksheet(props: WorksheetDocumentProps) {
  const tens = worksheetText(props.language, 'math.tens');
  const ones = worksheetText(props.language, 'math.ones');
  const problems: WorksheetProblem[] = [
    { prompt: `58 = ___ ${tens} + ___ ${ones}` },
    { prompt: `6 ${tens} + 3 ${ones} = ___` },
    { prompt: '46, 47, ___, 49' },
    { prompt: `${worksheetText(props.language, 'math.orderNumbers')}: 40, 64, 46` },
    { prompt: '8 + 7 = ___', showWork: true },
    { prompt: '17 - 9 = ___', showWork: true },
    { prompt: '___ + 6 = 14', showWork: true },
    { prompt: `${worksheetText(props.language, 'math.oddEven')}: 32, 45` },
  ];
  return (
    <PracticeSheet
      {...props}
      instructionKey="skg.numberStrand.instruction"
      problems={problems}
    />
  );
}

export function GradeOneNumberStrandWorksheet(props: WorksheetDocumentProps) {
  const tens = worksheetText(props.language, 'math.tens');
  const ones = worksheetText(props.language, 'math.ones');
  const problems: WorksheetProblem[] = [
    { prompt: `68 = ___ ${tens} + ___ ${ones}` },
    { prompt: `${worksheetText(props.language, 'math.expandedForm')} 57: ___ + ___` },
    { prompt: `${worksheetText(props.language, 'math.greaterNumber')}: 47, 74` },
    { prompt: '45, 46, ___, 48' },
    { prompt: '34 + 28 = ___', showWork: true },
    { prompt: '72 - 35 = ___', showWork: true },
    { prompt: '46 + 17 = ___', showWork: true },
    { prompt: '83 - 26 = ___', showWork: true },
  ];
  return (
    <PracticeSheet
      {...props}
      instructionKey="grade1.numberStrand.instruction"
      problems={problems}
    />
  );
}

function gradeTwoProblems(language: WorksheetDocumentProps['language']): WorksheetProblem[] {
  return [
    {
      prompt: `236 = ___ ${worksheetText(language, 'math.hundreds')} + ___ ${worksheetText(language, 'math.tens')} + ___ ${worksheetText(language, 'math.ones')}`,
    },
    {
      prompt: `4 ${worksheetText(language, 'math.hundreds')} + 2 ${worksheetText(language, 'math.tens')} + 8 ${worksheetText(language, 'math.ones')} = ___`,
    },
    {
      prompt: `${worksheetText(language, 'math.expandedForm')} 531: ___ + ___ + ___`,
    },
    {
      prompt: `${worksheetText(language, 'math.greaterNumber')} 482, 428: __________`,
    },
    { prompt: '368 + 247 = ___', showWork: true },
    { prompt: '485 + 326 = ___', showWork: true },
    { prompt: '632 - 218 = ___', showWork: true },
    { prompt: '704 - 356 = ___', showWork: true },
  ];
}

function gradeThreeProblems(language: WorksheetDocumentProps['language']): WorksheetProblem[] {
  return [
    {
      prompt: `3,482 = ___ ${worksheetText(language, 'math.thousands')} + ___ ${worksheetText(language, 'math.hundreds')} + ___ ${worksheetText(language, 'math.tens')} + ___ ${worksheetText(language, 'math.ones')}`,
    },
    {
      prompt: `5 ${worksheetText(language, 'math.thousands')} + 6 ${worksheetText(language, 'math.hundreds')} + 3 ${worksheetText(language, 'math.tens')} + 9 ${worksheetText(language, 'math.ones')} = ___`,
    },
    {
      prompt: `${worksheetText(language, 'math.expandedForm')} 4,206: ___ + ___ + ___ + ___`,
    },
    {
      prompt: `${worksheetText(language, 'math.greaterNumber')} 5,639, 5,369: __________`,
    },
    { prompt: '2,748 + 1,536 = ___', showWork: true },
    { prompt: '4,085 + 2,679 = ___', showWork: true },
    { prompt: '6,302 - 2,458 = ___', showWork: true },
    { prompt: '8,000 - 3,675 = ___', showWork: true },
  ];
}

export function SeniorKgMakeTenWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      instructionKey="skg.makeTen.instruction"
      problems={makeTenProblems()}
    />
  );
}

export function GradeOneMakeTenWorksheet(props: WorksheetDocumentProps) {
  return (
    <article className="worksheet-document" lang={props.language}>
      <WorksheetHeader {...props} />
      <p className="worksheet-instruction">{worksheetText(props.language, 'grade1.makeTen.instruction')}</p>
      <ol className="worksheet-math-problems">
        {[
          '8 + 5 = 10 + ___',
          '7 + 6 = 10 + ___',
          '9 + 4 = 10 + ___',
          '6 + 8 = 10 + ___',
          '10 + 3 = ___ + 5',
          '10 + 7 = ___ + 4',
          '8 + 7 = 10 + ___',
          '9 + 8 = 10 + ___',
        ].map((problem) => <li key={problem}>{problem}</li>)}
      </ol>
      <section className="worksheet-family-challenge">
        <h2>{worksheetText(props.language, 'family.heading')}</h2>
        <p>{worksheetText(props.language, 'family.instruction')}</p>
        <p className="worksheet-response-label">{worksheetText(props.language, 'family.drawLabel')}</p>
        <span className="worksheet-drawing-area" />
        <p className="worksheet-response-label">{worksheetText(props.language, 'family.explainLabel')}</p>
        <span className="worksheet-write-line" />
        <span className="worksheet-write-line" />
      </section>
    </article>
  );
}

export function GradeTwoNumberWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      instructionKey="grade2.numberStrand.instruction"
      problems={gradeTwoProblems(props.language)}
    />
  );
}

export function GradeThreeNumberWorksheet(props: WorksheetDocumentProps) {
  return (
    <PracticeSheet
      {...props}
      instructionKey="grade3.numberStrand.instruction"
      problems={gradeThreeProblems(props.language)}
    />
  );
}

export function SeniorKgSubtractionWorksheet(props: WorksheetDocumentProps) {
  const problems: WorksheetProblem[] = [
    { prompt: '12 - 5 = ___', showWork: true },
    { prompt: '13 - 6 = ___', showWork: true },
    { prompt: '14 - 7 = ___', showWork: true },
    { prompt: '15 - 8 = ___', showWork: true },
    { prompt: '16 - 9 = ___', showWork: true },
    { prompt: '17 - 8 = ___', showWork: true },
  ];
  return (
    <PracticeSheet
      {...props}
      instructionKey="skg.subtraction.instruction"
      problems={problems}
    />
  );
}
