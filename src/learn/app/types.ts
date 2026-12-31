import type { TracePatternId } from '../tracing/types';

export type { SubjectId } from '../curriculum/subjects';
export type { Subject } from '../curriculum/subjects';
export type { TracePatternId };

export type LearnScreen =
  | 'welcome'
  | 'home'
  | 'concepts'
  | 'worksheets'
  | 'games'
  | 'activity'
  | 'result'
  | 'parent';

export type ActivityType =
  | 'MULTIPLE_CHOICE'
  | 'IMAGE_CHOICE'
  | 'COUNTING'
  | 'MATCHING'
  | 'COLOR_SELECTION'
  | 'SHAPE_SELECTION'
  | 'TRACING'
  | 'LETTER_SOUND'
  | 'BEGINNING_SOUND'
  | 'WORD_BUILD'
  | 'NUMBER_LINE'
  | 'ADDITION'
  | 'PATTERN_COMPLETE'
  | 'WORD_SORT'
  | 'SENTENCE_READ'
  | 'READ_COMPREHEND'
  | 'PLACE_VALUE'
  | 'CLOCK_READ'
  | 'COIN_COUNT'
  | 'ODD_ONE_OUT'
  | 'SORT_CATEGORY'
  | 'SEQUENCE_ORDER'
  | 'TEN_FRAME'
  | 'MEMORY_MATCH'
  | 'SPATIAL_PUZZLE'
  | 'DRAWING'
  | 'OPEN_WRITING'
  | 'CONCEPT_LESSON';

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'rectangle' | 'oval';

export interface ActivityBase {
  id: string;
  type: ActivityType;
  subjectId: import('../curriculum/subjects').SubjectId;
  skill: string;
  ageGroup: string;
  difficulty: number;
  instruction: string;
  /** NCF-FS / CBSE outcome code for school-aligned packs. */
  outcomeCode?: string;
}

export interface MultipleChoiceContent {
  choices: Array<{ id: string; label: string; correct: boolean }>;
  placeValueQuestion?: PlaceValueQuestion;
  multiplicationQuestion?: MultiplicationQuestion;
  mathModelQuestion?: MathModelQuestion;
}

export type MeasurementUnit = 'cm' | 'm' | 'g' | 'kg' | 'ml' | 'l';

export type MathModelQuestion =
  | { kind: 'division'; total: number; groups: number; ask?: 'quotient' | 'remainder' }
  | {
      kind: 'fraction';
      numerator: number;
      denominator: number;
      compare?: { numerator: number; denominator: number };
    }
  | { kind: 'measurement'; amount: number; maximum: number; unit: MeasurementUnit }
  | { kind: 'area-perimeter'; rows: number; columns: number; focus: 'area' | 'perimeter' }
  | {
      kind: 'data-graph';
      display?: 'picture' | 'bar';
      categories: Array<{ labelKey: string; value: number; symbol?: string }>;
    };

export interface MultiplicationQuestion {
  groups: number;
  itemsPerGroup: number;
}

export type PlaceValuePlace = 'ones' | 'tens' | 'hundreds' | 'thousands';

export interface PlaceValueQuestion {
  number: number;
  digit: number;
  place: PlaceValuePlace;
}

export interface ImageChoiceLayout {
  items: Array<{ symbol: string; x: number; y: number; scale?: number }>;
}

export interface ImageChoiceContent {
  showChoiceLabels?: boolean;
  choices: Array<{
    id: string;
    label: string;
    image: string;
    correct: boolean;
    layout?: ImageChoiceLayout;
  }>;
}

export interface CountingContent {
  itemEmoji: string;
  count: number;
  choices: number[];
}

export interface MatchingContent {
  pairs: Array<{ id: string; left: string; right: string }>;
}

export interface ColorSelectionContent {
  targetId: string;
  swatches: Array<{ id: string; color: string; label: string }>;
}

export interface ShapeSelectionContent {
  targetId: string;
  shapes: Array<{ id: string; kind: ShapeKind; label: string }>;
}

export interface LetterSoundContent {
  promptText: string;
  choices: Array<{ id: string; label: string; correct: boolean }>;
}

export interface WordBuildContent {
  word: string;
  tiles: Array<{ id: string; letter: string }>;
}

export interface NumberLineContent {
  min: number;
  max: number;
  target: number;
  choices: number[];
}

export type MathMode = 'addition' | 'subtraction' | 'missing-addend';

export interface AdditionContent {
  mode: MathMode;
  itemEmoji: string;
  choices: number[];
  leftCount?: number;
  rightCount?: number;
  totalCount?: number;
  subtractCount?: number;
  sum?: number;
}

export interface WordSortContent {
  categories: Array<{ id: string; label: string }>;
  items: Array<{ id: string; label: string; categoryId: string }>;
}

export interface SentenceReadContent {
  sentence: string;
  showChoiceLabels?: boolean;
  choices: Array<{ id: string; label: string; image: string; correct: boolean }>;
}

export interface ReadComprehendContent {
  passage: string[];
  choices: Array<{ id: string; label: string; correct: boolean }>;
}

export type PlaceValueMode = 'count-tens' | 'count-ones' | 'total';

export interface PlaceValueContent {
  tens: number;
  ones: number;
  mode: PlaceValueMode;
  choices: number[];
}

export interface ClockReadContent {
  hour: number;
  minute: number;
  choices: Array<{ id: string; label: string; correct: boolean }>;
}

export interface CoinCountContent {
  targetAmount: number;
  coins: number[];
}

export interface OddOneOutContent {
  showChoiceLabels?: boolean;
  items: Array<{ id: string; label: string; image: string }>;
  answerId: string;
}

export interface SortCategoryContent {
  categories: Array<{ id: string; label: string }>;
  items: Array<{ id: string; label: string; image: string; categoryId: string }>;
}

export interface SequenceOrderContent {
  items: Array<{ id: string; label: string; image: string }>;
  choices?: Array<{ id: string; label: string; image: string }>;
  showLabelsInSlots?: boolean;
}

export interface TenFrameContent {
  count: number;
  itemEmoji: string;
  choices: number[];
}

export interface MemoryMatchContent {
  pairs: Array<{ id: string; left: string; right: string }>;
}

export interface SpatialPuzzleContent {
  tiles: string[];
  columns: number;
  missingIndex: number;
  showChoiceLabels?: boolean;
  choices: Array<{ id: string; label: string; image: string; correct: boolean }>;
}

export interface DrawingContent {
  palette: string[];
}

export interface OpenWritingContent {
  maxLength: number;
}

export interface ConceptLessonContent {
  title: string;
  explanation: string;
  workedExample: string;
  titleKey: string;
  explanationKey: string;
  workedExampleKey: string;
  worksheetId?: string;
  simulation?: PlaceValueSimulation;
  multiplicationSimulation?: MultiplicationSimulation;
  mathModelSimulation?: MathModelQuestion;
}

export interface MultiplicationSimulation {
  leftFactor: number;
  rightFactor: number;
  model: 'equal-groups' | 'array' | 'area-model';
  notation: 'groups' | 'repeated-addition' | 'multiplication';
  itemEmoji?: string;
}

export interface PlaceValueSimulation {
  operation: 'addition' | 'subtraction';
  left: number;
  right: number;
  model: 'objects' | 'number-line' | 'ten-frame' | 'place-value';
  itemEmoji?: string;
}

export interface PatternCompleteContent {
  items: string[];
  choices: Array<{ id: string; label: string; correct: boolean }>;
}

export interface TracingContent {
  patternId: TracePatternId;
  displayLabel?: string;
}

export type Activity =
  | (ActivityBase & { type: 'MULTIPLE_CHOICE'; content: MultipleChoiceContent })
  | (ActivityBase & { type: 'IMAGE_CHOICE'; content: ImageChoiceContent })
  | (ActivityBase & { type: 'COUNTING'; content: CountingContent })
  | (ActivityBase & { type: 'MATCHING'; content: MatchingContent })
  | (ActivityBase & { type: 'COLOR_SELECTION'; content: ColorSelectionContent })
  | (ActivityBase & { type: 'SHAPE_SELECTION'; content: ShapeSelectionContent })
  | (ActivityBase & { type: 'TRACING'; content: TracingContent })
  | (ActivityBase & { type: 'LETTER_SOUND'; content: LetterSoundContent })
  | (ActivityBase & { type: 'BEGINNING_SOUND'; content: ImageChoiceContent })
  | (ActivityBase & { type: 'WORD_BUILD'; content: WordBuildContent })
  | (ActivityBase & { type: 'NUMBER_LINE'; content: NumberLineContent })
  | (ActivityBase & { type: 'ADDITION'; content: AdditionContent })
  | (ActivityBase & { type: 'PATTERN_COMPLETE'; content: PatternCompleteContent })
  | (ActivityBase & { type: 'WORD_SORT'; content: WordSortContent })
  | (ActivityBase & { type: 'SENTENCE_READ'; content: SentenceReadContent })
  | (ActivityBase & { type: 'READ_COMPREHEND'; content: ReadComprehendContent })
  | (ActivityBase & { type: 'PLACE_VALUE'; content: PlaceValueContent })
  | (ActivityBase & { type: 'CLOCK_READ'; content: ClockReadContent })
  | (ActivityBase & { type: 'COIN_COUNT'; content: CoinCountContent })
  | (ActivityBase & { type: 'ODD_ONE_OUT'; content: OddOneOutContent })
  | (ActivityBase & { type: 'SORT_CATEGORY'; content: SortCategoryContent })
  | (ActivityBase & { type: 'SEQUENCE_ORDER'; content: SequenceOrderContent })
  | (ActivityBase & { type: 'TEN_FRAME'; content: TenFrameContent })
  | (ActivityBase & { type: 'MEMORY_MATCH'; content: MemoryMatchContent })
  | (ActivityBase & { type: 'SPATIAL_PUZZLE'; content: SpatialPuzzleContent })
  | (ActivityBase & { type: 'DRAWING'; content: DrawingContent })
  | (ActivityBase & { type: 'OPEN_WRITING'; content: OpenWritingContent })
  | (ActivityBase & { type: 'CONCEPT_LESSON'; content: ConceptLessonContent });

export interface SessionResult {
  subjectId: import('../curriculum/subjects').SubjectId;
  activityId: string;
  correct: boolean;
  completedAt: string;
}
