import type { Activity } from '../app/types';
import type { LevelId } from '../curriculum/levels';
import {
  addition,
  beginningSound,
  clockRead,
  coinCount,
  colorSelection,
  conceptLesson,
  counting,
  drawing,
  imageChoice,
  letterSound,
  memoryMatch,
  matching,
  multipleChoice,
  numberLine,
  oddOneOut,
  openWriting,
  patternComplete,
  placeValue,
  readComprehend,
  sentenceRead,
  sequenceOrder,
  shapeSelection,
  spatialPuzzle,
  sortCategory,
  tenFrame,
  tracing,
  wordBuild,
  wordSort,
} from '../curriculum/builders';
import type { ActivityAuthoring } from './types';
import { getPlaceValueQuestionDetails } from '../activities/place-value-question';
import { getMultiplicationQuestionProduct } from '../activities/multiplication-question';

function assertAnswerInOptions(
  answer: string,
  options: Array<{ id: string }>,
  activityId: string,
): void {
  if (!options.some((option) => option.id === answer)) {
    throw new Error(`Activity "${activityId}": answer "${answer}" is not in options.`);
  }
}

type CompileHandler = (definition: ActivityAuthoring, level: LevelId) => Activity;

export const compileHandlers: Record<ActivityAuthoring['type'], CompileHandler> = {
  MULTIPLE_CHOICE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'MULTIPLE_CHOICE' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    const activity = multipleChoice(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
    if (
      def.placeValueQuestion === undefined &&
      def.multiplicationQuestion === undefined &&
      def.mathModelQuestion === undefined
    ) return activity;
    const scaffoldCount = [
      def.placeValueQuestion,
      def.multiplicationQuestion,
      def.mathModelQuestion,
    ].filter((scaffold) => scaffold !== undefined).length;
    if (scaffoldCount > 1) {
      throw new Error(`Activity "${def.id}": use only one question scaffold.`);
    }
    if (def.placeValueQuestion !== undefined) {
      const details = getPlaceValueQuestionDetails(def.placeValueQuestion);
      if (def.answer !== String(details.value)) {
        throw new Error(`Activity "${def.id}": place-value answer must be ${details.value}.`);
      }
    }
    if (def.multiplicationQuestion !== undefined) {
      const product = getMultiplicationQuestionProduct(def.multiplicationQuestion);
      if (def.answer !== String(product)) {
        throw new Error(`Activity "${def.id}": multiplication answer must be ${product}.`);
      }
    }
    if (activity.type !== 'MULTIPLE_CHOICE') {
      throw new Error(`Activity "${def.id}": multiple-choice compiler returned an invalid activity.`);
    }
    return {
      ...activity,
      content: {
        ...activity.content,
        ...(def.placeValueQuestion !== undefined ? { placeValueQuestion: def.placeValueQuestion } : {}),
        ...(def.multiplicationQuestion !== undefined ? { multiplicationQuestion: def.multiplicationQuestion } : {}),
        ...(def.mathModelQuestion !== undefined ? { mathModelQuestion: def.mathModelQuestion } : {}),
      },
    };
  },
  IMAGE_CHOICE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'IMAGE_CHOICE' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return imageChoice(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        image: option.image,
        layout: option.layout,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  COUNTING(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'COUNTING' }>;
    return counting(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.itemEmoji,
      def.count,
      def.difficulty ?? 1,
      level,
    );
  },
  MATCHING(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'MATCHING' }>;
    return matching(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.pairs,
      def.difficulty ?? 1,
      level,
    );
  },
  COLOR_SELECTION(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'COLOR_SELECTION' }>;
    return colorSelection(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.target,
      def.difficulty ?? 1,
      def.swatchLabels,
      level,
    );
  },
  SHAPE_SELECTION(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'SHAPE_SELECTION' }>;
    return shapeSelection(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.target,
      def.difficulty ?? 1,
      def.shapeLabels,
      level,
    );
  },
  TRACING(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'TRACING' }>;
    return tracing(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.patternId,
      def.displayLabel,
      def.difficulty ?? 1,
      level,
    );
  },
  LETTER_SOUND(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'LETTER_SOUND' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return letterSound(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.promptText,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  BEGINNING_SOUND(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'BEGINNING_SOUND' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return beginningSound(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        image: option.image,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  WORD_BUILD(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'WORD_BUILD' }>;
    return wordBuild(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.word,
      def.tiles,
      def.difficulty ?? 1,
      level,
    );
  },
  NUMBER_LINE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'NUMBER_LINE' }>;
    return numberLine(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.min,
      def.max,
      def.target,
      def.difficulty ?? 1,
      level,
    );
  },
  ADDITION(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'ADDITION' }>;
    const mode = def.mode ?? 'addition';
    return addition(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.leftCount,
      def.rightCount ?? 0,
      def.itemEmoji,
      def.difficulty ?? 1,
      level,
      mode,
      { totalCount: def.totalCount, subtractCount: def.subtractCount, sum: def.sum },
    );
  },
  WORD_SORT(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'WORD_SORT' }>;
    return wordSort(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.categories,
      def.items,
      def.difficulty ?? 1,
      level,
    );
  },
  SENTENCE_READ(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'SENTENCE_READ' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return sentenceRead(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.sentence,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        image: option.image,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  READ_COMPREHEND(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'READ_COMPREHEND' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return readComprehend(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.passage,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  PLACE_VALUE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'PLACE_VALUE' }>;
    return placeValue(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.tens,
      def.ones,
      def.mode,
      def.difficulty ?? 1,
      level,
    );
  },
  CLOCK_READ(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'CLOCK_READ' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return clockRead(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.hour,
      def.minute,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  COIN_COUNT(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'COIN_COUNT' }>;
    return coinCount(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.targetAmount,
      def.difficulty ?? 1,
      level,
    );
  },
  ODD_ONE_OUT(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'ODD_ONE_OUT' }>;
    assertAnswerInOptions(def.answer, def.items, def.id);
    return oddOneOut(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.items,
      def.answer,
      def.difficulty ?? 1,
      level,
    );
  },
  SORT_CATEGORY(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'SORT_CATEGORY' }>;
    return sortCategory(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.categories,
      def.items,
      def.difficulty ?? 1,
      level,
    );
  },
  SEQUENCE_ORDER(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'SEQUENCE_ORDER' }>;
    return sequenceOrder(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.items,
      def.difficulty ?? 1,
      level,
      def.showLabelsInSlots ?? false,
    );
  },
  PATTERN_COMPLETE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'PATTERN_COMPLETE' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return patternComplete(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.items,
      def.options.map((option) => ({
        id: option.id,
        label: option.label,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  TEN_FRAME(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'TEN_FRAME' }>;
    return tenFrame(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.count,
      def.itemEmoji,
      def.choices,
      def.difficulty ?? 1,
      level,
    );
  },
  MEMORY_MATCH(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'MEMORY_MATCH' }>;
    return memoryMatch(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.pairs,
      def.difficulty ?? 1,
      level,
    );
  },
  SPATIAL_PUZZLE(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'SPATIAL_PUZZLE' }>;
    assertAnswerInOptions(def.answer, def.options, def.id);
    return spatialPuzzle(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.tiles,
      def.columns,
      def.missingIndex,
      def.options.map((option) => ({
        ...option,
        correct: option.id === def.answer,
      })),
      def.difficulty ?? 1,
      level,
    );
  },
  DRAWING(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'DRAWING' }>;
    return drawing(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.palette,
      def.difficulty ?? 1,
      level,
    );
  },
  OPEN_WRITING(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'OPEN_WRITING' }>;
    return openWriting(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.maxLength ?? 500,
      def.difficulty ?? 1,
      level,
    );
  },
  CONCEPT_LESSON(definition, level) {
    const def = definition as Extract<ActivityAuthoring, { type: 'CONCEPT_LESSON' }>;
    if (!def.title || !def.explanation || !def.workedExample) {
      throw new Error(`Activity "${def.id}" is missing resolved lesson content.`);
    }
    return conceptLesson(
      def.id,
      def.subjectId,
      def.skill,
      def.instruction!,
      def.title,
      def.explanation,
      def.workedExample,
      def.titleKey,
      def.explanationKey,
      def.workedExampleKey,
      def.worksheetId,
      def.simulation,
      def.difficulty ?? 1,
      level,
      def.multiplicationSimulation,
      def.mathModelSimulation,
    );
  },
};
