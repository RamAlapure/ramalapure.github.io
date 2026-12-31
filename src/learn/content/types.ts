import type {
  ActivityType,
  ImageChoiceLayout,
  MathModelQuestion,
  MathMode,
  MultiplicationQuestion,
  MultiplicationSimulation,
  PlaceValueMode,
  PlaceValueQuestion,
  PlaceValueSimulation,
  ShapeKind,
} from '../app/types';
import type { SubjectId } from '../curriculum/subjects';
import type { TracePatternId } from '../tracing/types';

/** Pack JSON may still use legacy folder subject ids; compile remaps to CBSE subjects. */
export type AuthoringSubjectId = SubjectId | string;

/** Author-friendly activity JSON — compiled into runtime `Activity` objects. */
export interface ActivityAuthoringBase {
  id: string;
  type: ActivityType;
  subjectId: AuthoringSubjectId;
  skill: string;
  /** Translation key — resolved to `instruction` at load time. */
  instructionKey: string;
  /** Populated by the localizer before compile; not stored in JSON. */
  instruction?: string;
  ageGroup?: string;
  difficulty?: number;
  /** NCF-FS outcome code — required for grade1 CBSE pack activities. */
  outcomeCode?: string;
}

export interface MultipleChoiceAuthoring extends ActivityAuthoringBase {
  type: 'MULTIPLE_CHOICE';
  options: Array<{ id: string; label: string }>;
  answer: string;
  placeValueQuestion?: PlaceValueQuestion;
  multiplicationQuestion?: MultiplicationQuestion;
  mathModelQuestion?: MathModelQuestion;
}

export interface ImageChoiceAuthoring extends ActivityAuthoringBase {
  type: 'IMAGE_CHOICE';
  options: Array<{ id: string; label: string; image: string; layout?: ImageChoiceLayout }>;
  answer: string;
}

export interface CountingAuthoring extends ActivityAuthoringBase {
  type: 'COUNTING';
  itemEmoji: string;
  count: number;
}

export interface MatchingAuthoring extends ActivityAuthoringBase {
  type: 'MATCHING';
  pairs: Array<{ id: string; left: string; right: string }>;
}

export interface ColorSelectionAuthoring extends ActivityAuthoringBase {
  type: 'COLOR_SELECTION';
  target: string;
  /** Populated by localizer for hi/mr swatch aria-labels. */
  swatchLabels?: Record<string, string>;
}

export interface ShapeSelectionAuthoring extends ActivityAuthoringBase {
  type: 'SHAPE_SELECTION';
  target: ShapeKind;
  /** Populated by localizer for hi/mr shape aria-labels. */
  shapeLabels?: Record<string, string>;
}

export interface LetterSoundAuthoring extends ActivityAuthoringBase {
  type: 'LETTER_SOUND';
  promptText: string;
  options: Array<{ id: string; label: string }>;
  answer: string;
}

export interface BeginningSoundAuthoring extends ActivityAuthoringBase {
  type: 'BEGINNING_SOUND';
  options: Array<{ id: string; label: string; image: string }>;
  answer: string;
}

export interface WordBuildAuthoring extends ActivityAuthoringBase {
  type: 'WORD_BUILD';
  word: string;
  tiles: string[];
}

export interface NumberLineAuthoring extends ActivityAuthoringBase {
  type: 'NUMBER_LINE';
  min: number;
  max: number;
  target: number;
}

export interface AdditionAuthoring extends ActivityAuthoringBase {
  type: 'ADDITION';
  mode?: MathMode;
  leftCount: number;
  rightCount?: number;
  totalCount?: number;
  subtractCount?: number;
  sum?: number;
  itemEmoji: string;
}

export interface WordSortAuthoring extends ActivityAuthoringBase {
  type: 'WORD_SORT';
  categories: Array<{ id: string; label: string }>;
  items: Array<{ id: string; label: string; categoryId: string }>;
}

export interface SentenceReadAuthoring extends ActivityAuthoringBase {
  type: 'SENTENCE_READ';
  sentence: string;
  options: Array<{ id: string; label: string; image: string }>;
  answer: string;
}

export interface ReadComprehendAuthoring extends ActivityAuthoringBase {
  type: 'READ_COMPREHEND';
  passage: string[];
  options: Array<{ id: string; label: string }>;
  answer: string;
}

export interface PlaceValueAuthoring extends ActivityAuthoringBase {
  type: 'PLACE_VALUE';
  tens: number;
  ones: number;
  mode: PlaceValueMode;
}

export interface ClockReadAuthoring extends ActivityAuthoringBase {
  type: 'CLOCK_READ';
  hour: number;
  minute: number;
  options: Array<{ id: string; label: string }>;
  answer: string;
}

export interface CoinCountAuthoring extends ActivityAuthoringBase {
  type: 'COIN_COUNT';
  targetAmount: number;
}

export interface OddOneOutAuthoring extends ActivityAuthoringBase {
  type: 'ODD_ONE_OUT';
  items: Array<{ id: string; label: string; image: string }>;
  answer: string;
}

export interface SortCategoryAuthoring extends ActivityAuthoringBase {
  type: 'SORT_CATEGORY';
  categories: Array<{ id: string; label: string }>;
  items: Array<{ id: string; label: string; image: string; categoryId: string }>;
}

export interface SequenceOrderAuthoring extends ActivityAuthoringBase {
  type: 'SEQUENCE_ORDER';
  items: Array<{ id: string; label: string; image: string }>;
  showLabelsInSlots?: boolean;
}

export interface TenFrameAuthoring extends ActivityAuthoringBase {
  type: 'TEN_FRAME';
  count: number;
  itemEmoji: string;
  choices: number[];
}

export interface MemoryMatchAuthoring extends ActivityAuthoringBase {
  type: 'MEMORY_MATCH';
  pairs: Array<{ id: string; left: string; right: string }>;
}

export interface SpatialPuzzleAuthoring extends ActivityAuthoringBase {
  type: 'SPATIAL_PUZZLE';
  tiles: string[];
  columns: number;
  missingIndex: number;
  options: Array<{ id: string; label: string; image: string }>;
  answer: string;
}

export interface DrawingAuthoring extends ActivityAuthoringBase {
  type: 'DRAWING';
  palette: string[];
}

export interface OpenWritingAuthoring extends ActivityAuthoringBase {
  type: 'OPEN_WRITING';
  maxLength?: number;
}

export interface ConceptLessonAuthoring extends ActivityAuthoringBase {
  type: 'CONCEPT_LESSON';
  titleKey: string;
  explanationKey: string;
  workedExampleKey: string;
  worksheetId?: string;
  simulation?: PlaceValueSimulation;
  multiplicationSimulation?: MultiplicationSimulation;
  mathModelSimulation?: MathModelQuestion;
  /** Resolved by the localizer before compile. */
  title?: string;
  explanation?: string;
  workedExample?: string;
}

export interface PatternCompleteAuthoring extends ActivityAuthoringBase {
  type: 'PATTERN_COMPLETE';
  items: string[];
  options: Array<{ id: string; label: string }>;
  answer: string;
}

export interface TracingAuthoring extends ActivityAuthoringBase {
  type: 'TRACING';
  patternId: TracePatternId;
  displayLabel?: string;
}

export type ActivityAuthoring =
  | MultipleChoiceAuthoring
  | ImageChoiceAuthoring
  | CountingAuthoring
  | MatchingAuthoring
  | ColorSelectionAuthoring
  | ShapeSelectionAuthoring
  | LetterSoundAuthoring
  | BeginningSoundAuthoring
  | WordBuildAuthoring
  | NumberLineAuthoring
  | AdditionAuthoring
  | PatternCompleteAuthoring
  | TracingAuthoring
  | WordSortAuthoring
  | SentenceReadAuthoring
  | ReadComprehendAuthoring
  | PlaceValueAuthoring
  | ClockReadAuthoring
  | CoinCountAuthoring
  | OddOneOutAuthoring
  | SortCategoryAuthoring
  | SequenceOrderAuthoring
  | TenFrameAuthoring
  | MemoryMatchAuthoring
  | SpatialPuzzleAuthoring
  | DrawingAuthoring
  | OpenWritingAuthoring
  | ConceptLessonAuthoring;

export interface SubjectActivityPack {
  schemaVersion?: number;
  ageGroup: string;
  activities: ActivityAuthoring[];
}

export interface ContentValidationIssue {
  path: string;
  message: string;
}
