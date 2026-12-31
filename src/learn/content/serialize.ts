import type { Activity, ShapeKind } from '../app/types';
import type { ActivityAuthoring, SubjectActivityPack } from './types';

function correctId(choices: Array<{ id: string; correct: boolean }>): string {
  const match = choices.find((choice) => choice.correct);
  if (!match) {
    throw new Error('Activity is missing a correct choice.');
  }
  return match.id;
}

export function serializeActivity(activity: Activity): ActivityAuthoring {
  const base = {
    id: activity.id,
    type: activity.type,
    subjectId: activity.subjectId,
    skill: activity.skill,
    instructionKey: activity.id,
    ageGroup: activity.ageGroup,
    difficulty: activity.difficulty,
  };

  switch (activity.type) {
    case 'MULTIPLE_CHOICE':
      return {
        ...base,
        type: 'MULTIPLE_CHOICE',
        options: activity.content.choices.map((choice) => ({ id: choice.id, label: choice.label })),
        answer: correctId(activity.content.choices),
        placeValueQuestion: activity.content.placeValueQuestion,
        multiplicationQuestion: activity.content.multiplicationQuestion,
        mathModelQuestion: activity.content.mathModelQuestion,
      };
    case 'IMAGE_CHOICE':
      return {
        ...base,
        type: 'IMAGE_CHOICE',
        options: activity.content.choices.map((choice) => ({
          id: choice.id,
          label: choice.label,
          image: choice.image,
          layout: choice.layout,
        })),
        answer: correctId(activity.content.choices),
      };
    case 'COUNTING':
      return {
        ...base,
        type: 'COUNTING',
        itemEmoji: activity.content.itemEmoji,
        count: activity.content.count,
      };
    case 'MATCHING':
      return {
        ...base,
        type: 'MATCHING',
        pairs: activity.content.pairs,
      };
    case 'SEQUENCE_ORDER':
      return {
        ...base,
        type: 'SEQUENCE_ORDER',
        items: activity.content.items,
        showLabelsInSlots: activity.content.showLabelsInSlots,
      };
    case 'TEN_FRAME':
      return {
        ...base,
        type: 'TEN_FRAME',
        count: activity.content.count,
        itemEmoji: activity.content.itemEmoji,
        choices: activity.content.choices,
      };
    case 'MEMORY_MATCH':
      return {
        ...base,
        type: 'MEMORY_MATCH',
        pairs: activity.content.pairs,
      };
    case 'SPATIAL_PUZZLE':
      return {
        ...base,
        type: 'SPATIAL_PUZZLE',
        tiles: activity.content.tiles,
        columns: activity.content.columns,
        missingIndex: activity.content.missingIndex,
        options: activity.content.choices.map(({ id, label, image }) => ({ id, label, image })),
        answer: correctId(activity.content.choices),
      };
    case 'DRAWING':
      return {
        ...base,
        type: 'DRAWING',
        palette: activity.content.palette,
      };
    case 'OPEN_WRITING':
      return {
        ...base,
        type: 'OPEN_WRITING',
        maxLength: activity.content.maxLength,
      };
    case 'CONCEPT_LESSON':
      return {
        ...base,
        type: 'CONCEPT_LESSON',
        titleKey: activity.content.titleKey,
        explanationKey: activity.content.explanationKey,
        workedExampleKey: activity.content.workedExampleKey,
        worksheetId: activity.content.worksheetId,
        simulation: activity.content.simulation,
        multiplicationSimulation: activity.content.multiplicationSimulation,
        mathModelSimulation: activity.content.mathModelSimulation,
      };
    case 'COLOR_SELECTION':
      return {
        ...base,
        type: 'COLOR_SELECTION',
        target: activity.content.targetId,
      };
    case 'SHAPE_SELECTION':
      return {
        ...base,
        type: 'SHAPE_SELECTION',
        target: activity.content.targetId as ShapeKind,
      };
    case 'TRACING':
      return {
        ...base,
        type: 'TRACING',
        patternId: activity.content.patternId,
        displayLabel: activity.content.displayLabel,
      };
    default: {
      const unexpected: never = activity;
      throw new Error(`Cannot serialize activity type: ${(unexpected as Activity).type}`);
    }
  }
}

export function serializeSubjectPack(
  activities: Activity[],
  ageGroup = 'nursery',
): SubjectActivityPack {
  return {
    ageGroup,
    activities: activities.map(serializeActivity),
  };
}
