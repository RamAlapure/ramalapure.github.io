import type {
  Activity,
  AdditionContent,
  ClockReadContent,
  CoinCountContent,
  ColorSelectionContent,
  ConceptLessonContent,
  CountingContent,
  DrawingContent,
  ImageChoiceContent,
  ImageChoiceLayout,
  LetterSoundContent,
  MatchingContent,
  MathMode,
  MemoryMatchContent,
  MultipleChoiceContent,
  NumberLineContent,
  OpenWritingContent,
  OddOneOutContent,
  PatternCompleteContent,
  PlaceValueContent,
  PlaceValueMode,
  ReadComprehendContent,
  SentenceReadContent,
  SequenceOrderContent,
  ShapeKind,
  ShapeSelectionContent,
  SortCategoryContent,
  SpatialPuzzleContent,
  TenFrameContent,
  TracingContent,
  WordBuildContent,
  WordSortContent,
} from '../app/types';
import type {LevelId} from './levels';
import {canonicalSubjectId} from './subjects';

type Choice = { id: string; label: string; correct: boolean };

function base(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  difficulty: number,
  ageGroup: LevelId,
) {
  return {
    id,
    subjectId: canonicalSubjectId(subjectId, skill),
    skill,
    ageGroup,
    difficulty,
    instruction,
  };
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function multipleChoice(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  choices: Choice[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: MultipleChoiceContent = { choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'MULTIPLE_CHOICE', content };
}

export function imageChoice(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  choices: Array<Choice & { image: string; layout?: ImageChoiceLayout }>,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: ImageChoiceContent = { choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'IMAGE_CHOICE', content };
}

export function counting(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  itemEmoji: string,
  count: number,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const options = new Set<number>([count]);
  let offset = 1;
  while (options.size < 3) {
    options.add(Math.max(1, count + offset));
    if (options.size < 3) {
      options.add(Math.max(1, count - offset));
    }
    offset += 1;
  }

  const content: CountingContent = {
    itemEmoji,
    count,
    choices: shuffle([...options]),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'COUNTING', content };
}

const defaultSwatches = [
  { id: 'red', color: '#e74c3c', label: 'Red' },
  { id: 'blue', color: '#3498db', label: 'Blue' },
  { id: 'yellow', color: '#f1c40f', label: 'Yellow' },
  { id: 'green', color: '#2ecc71', label: 'Green' },
  { id: 'orange', color: '#e67e22', label: 'Orange' },
  { id: 'purple', color: '#9b59b6', label: 'Purple' },
  { id: 'black', color: '#2d3748', label: 'Black' },
  { id: 'white', color: '#f8fafc', label: 'White' },
  { id: 'brown', color: '#8b5e3c', label: 'Brown' },
  { id: 'pink', color: '#f472b6', label: 'Pink' },
];

export function colorSelection(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  targetId: string,
  difficulty = 1,
  swatchLabels?: Record<string, string>,
  level: LevelId = 'nursery',
): Activity {
  const content: ColorSelectionContent = {
    targetId,
    swatches: defaultSwatches
      .filter((swatch) =>
        ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'black', 'white', 'brown', 'pink'].includes(
          swatch.id,
        ),
      )
      .map((swatch) => ({
        ...swatch,
        label: swatchLabels?.[swatch.id] ?? swatch.label,
      })),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'COLOR_SELECTION', content };
}

const defaultShapes: Array<{ id: string; kind: ShapeKind; label: string }> = [
  { id: 'circle', kind: 'circle', label: 'Circle' },
  { id: 'square', kind: 'square', label: 'Square' },
  { id: 'triangle', kind: 'triangle', label: 'Triangle' },
  { id: 'rectangle', kind: 'rectangle', label: 'Rectangle' },
  { id: 'oval', kind: 'oval', label: 'Oval' },
];

export function shapeSelection(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  targetId: string,
  difficulty = 1,
  shapeLabels?: Record<string, string>,
  level: LevelId = 'nursery',
): Activity {
  const content: ShapeSelectionContent = {
    targetId,
    shapes: defaultShapes.map((shape) => ({
      ...shape,
      label: shapeLabels?.[shape.id] ?? shape.label,
    })),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'SHAPE_SELECTION', content };
}

export function matching(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  pairs: MatchingContent['pairs'],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: MatchingContent = { pairs };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'MATCHING', content };
}

export function tracing(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  patternId: TracingContent['patternId'],
  displayLabel?: string,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: TracingContent = { patternId, displayLabel };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'TRACING', content };
}

function numericChoices(correct: number, spread = 2): number[] {
  const options = new Set<number>([correct]);
  const maxOffset = Number.isFinite(spread) ? Math.max(2, Math.floor(Math.abs(spread))) : 2;
  let offset = 1;
  while (options.size < 3 && offset <= maxOffset) {
    options.add(Math.max(0, correct + offset));
    if (options.size < 3) {
      options.add(Math.max(0, correct - offset));
    }
    offset += 1;
  }
  return shuffle([...options]);
}

export function letterSound(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  promptText: string,
  choices: Choice[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: LetterSoundContent = { promptText, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'LETTER_SOUND', content };
}

export function beginningSound(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  choices: Array<Choice & { image: string }>,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: ImageChoiceContent = { choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'BEGINNING_SOUND', content };
}

export function wordBuild(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  word: string,
  tiles: string[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: WordBuildContent = {
    word,
    tiles: shuffle(tiles.map((letter, index) => ({ id: `tile-${index}`, letter }))),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'WORD_BUILD', content };
}

export function numberLine(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  min: number,
  max: number,
  target: number,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: NumberLineContent = {
    min,
    max,
    target,
    choices: numericChoices(target),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'NUMBER_LINE', content };
}

export function addition(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  leftCount: number,
  rightCount: number,
  itemEmoji: string,
  difficulty = 1,
  level: LevelId = 'nursery',
  mode: MathMode = 'addition',
  extras?: { totalCount?: number; subtractCount?: number; sum?: number },
): Activity {
  const mathMode = mode;
  let answer = leftCount + rightCount;
  const content: AdditionContent = {
    mode: mathMode,
    leftCount,
    rightCount,
    itemEmoji,
    choices: numericChoices(answer),
  };

  if (mathMode === 'subtraction') {
    const totalCount = extras?.totalCount ?? leftCount + rightCount;
    const subtractCount = extras?.subtractCount ?? rightCount;
    answer = totalCount - subtractCount;
    content.totalCount = totalCount;
    content.subtractCount = subtractCount;
    content.leftCount = undefined;
    content.rightCount = undefined;
    content.choices = numericChoices(answer);
  } else if (mathMode === 'missing-addend') {
    const sum = extras?.sum ?? leftCount + (rightCount ?? 0);
    answer = sum - leftCount;
    content.sum = sum;
    content.rightCount = undefined;
    content.choices = numericChoices(answer);
  }

  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'ADDITION', content };
}

export function wordSort(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  categories: WordSortContent['categories'],
  items: WordSortContent['items'],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: WordSortContent = { categories, items: shuffle(items) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'WORD_SORT', content };
}

export function sentenceRead(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  sentence: string,
  choices: Array<{ id: string; label: string; image: string; correct: boolean }>,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: SentenceReadContent = { sentence, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'SENTENCE_READ', content };
}

export function readComprehend(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  passage: string[],
  choices: Choice[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: ReadComprehendContent = { passage, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'READ_COMPREHEND', content };
}

function placeValueAnswer(tens: number, ones: number, mode: PlaceValueMode): number {
  switch (mode) {
    case 'count-tens':
      return tens;
    case 'count-ones':
      return ones;
    case 'total':
      return tens * 10 + ones;
    default:
      throw new Error('Unsupported place-value mode.');
  }
}

export function placeValue(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  tens: number,
  ones: number,
  mode: PlaceValueMode,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const answer = placeValueAnswer(tens, ones, mode);
  const content: PlaceValueContent = {
    tens,
    ones,
    mode,
    choices: numericChoices(answer, mode === 'total' ? 10 : 2),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'PLACE_VALUE', content };
}

export function clockRead(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  hour: number,
  minute: number,
  choices: Choice[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: ClockReadContent = { hour, minute, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'CLOCK_READ', content };
}

export function coinCount(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  targetAmount: number,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: CoinCountContent = { targetAmount, coins: [1, 2, 5, 10] };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'COIN_COUNT', content };
}

export function oddOneOut(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  items: OddOneOutContent['items'],
  answerId: string,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: OddOneOutContent = { items: shuffle(items), answerId };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'ODD_ONE_OUT', content };
}

export function sortCategory(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  categories: SortCategoryContent['categories'],
  items: SortCategoryContent['items'],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: SortCategoryContent = { categories, items: shuffle(items) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'SORT_CATEGORY', content };
}

export function sequenceOrder(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  items: SequenceOrderContent['items'],
  difficulty = 1,
  level: LevelId = 'nursery',
  showLabelsInSlots = false,
): Activity {
  const content: SequenceOrderContent = { items, choices: shuffle(items), showLabelsInSlots };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'SEQUENCE_ORDER', content };
}

export function tenFrame(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  count: number,
  itemEmoji: string,
  choices: number[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: TenFrameContent = { count, itemEmoji, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'TEN_FRAME', content };
}

export function memoryMatch(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  pairs: MemoryMatchContent['pairs'],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: MemoryMatchContent = { pairs };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'MEMORY_MATCH', content };
}

export function spatialPuzzle(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  tiles: string[],
  columns: number,
  missingIndex: number,
  choices: Array<{ id: string; label: string; image: string; correct: boolean }>,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: SpatialPuzzleContent = {
    tiles,
    columns,
    missingIndex,
    choices: shuffle(choices),
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'SPATIAL_PUZZLE', content };
}

export function drawing(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  palette: string[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: DrawingContent = { palette };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'DRAWING', content };
}

export function openWriting(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  maxLength = 500,
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: OpenWritingContent = { maxLength };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'OPEN_WRITING', content };
}

export function conceptLesson(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  title: string,
  explanation: string,
  workedExample: string,
  titleKey: string,
  explanationKey: string,
  workedExampleKey: string,
  worksheetId?: string,
  simulation?: ConceptLessonContent['simulation'],
  difficulty = 1,
  level: LevelId = 'nursery',
  multiplicationSimulation?: ConceptLessonContent['multiplicationSimulation'],
  mathModelSimulation?: ConceptLessonContent['mathModelSimulation'],
): Activity {
  const content: ConceptLessonContent = {
    title,
    explanation,
    workedExample,
    titleKey,
    explanationKey,
    workedExampleKey,
    worksheetId,
    simulation,
    multiplicationSimulation,
    mathModelSimulation,
  };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'CONCEPT_LESSON', content };
}

export function patternComplete(
  id: string,
  subjectId: string,
  skill: string,
  instruction: string,
  items: string[],
  choices: Choice[],
  difficulty = 1,
  level: LevelId = 'nursery',
): Activity {
  const content: PatternCompleteContent = { items, choices: shuffle(choices) };
  return { ...base(id, subjectId, skill, instruction, difficulty, level), type: 'PATTERN_COMPLETE', content };
}

export function letterChoices(correct: string, pool: string[]): Choice[] {
  const wrong = shuffle(pool.filter((letter) => letter !== correct)).slice(0, 2);
  return shuffle([
    { id: correct.toLowerCase(), label: correct, correct: true },
    ...wrong.map((letter) => ({ id: letter.toLowerCase(), label: letter, correct: false })),
  ]);
}
