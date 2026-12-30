import { lazy, type ComponentType } from 'react';
import type { Activity, ActivityType } from '../app/types';
import type { OnActivityComplete } from '../progress/activity-completion';

interface ActivityRendererProps {
  activity: Activity;
  onComplete: OnActivityComplete;
  onUnlockSkip?: () => void;
  showPlaceValueScaffold?: boolean;
}

type RendererComponent = ComponentType<ActivityRendererProps>;

const rendererLoaders: Record<ActivityType, () => Promise<{ default: RendererComponent }>> = {
  MULTIPLE_CHOICE: () =>
    import('./renderers/MultipleChoiceRenderer').then((module) => ({
      default: module.MultipleChoiceRenderer,
    })),
  IMAGE_CHOICE: () =>
    import('./renderers/ImageChoiceRenderer').then((module) => ({
      default: module.ImageChoiceRenderer,
    })),
  COUNTING: () =>
    import('./renderers/CountingRenderer').then((module) => ({
      default: module.CountingRenderer,
    })),
  MATCHING: () =>
    import('./renderers/MatchingRenderer').then((module) => ({
      default: module.MatchingRenderer,
    })),
  COLOR_SELECTION: () =>
    import('./renderers/ColorSelectionRenderer').then((module) => ({
      default: module.ColorSelectionRenderer,
    })),
  SHAPE_SELECTION: () =>
    import('./renderers/ShapeSelectionRenderer').then((module) => ({
      default: module.ShapeSelectionRenderer,
    })),
  TRACING: () =>
    import('./renderers/TracingRenderer').then((module) => ({
      default: module.TracingRenderer,
    })),
  LETTER_SOUND: () =>
    import('./renderers/LetterSoundRenderer').then((module) => ({
      default: module.LetterSoundRenderer,
    })),
  BEGINNING_SOUND: () =>
    import('./renderers/ImageChoiceRenderer').then((module) => ({
      default: module.ImageChoiceRenderer,
    })),
  WORD_BUILD: () =>
    import('./renderers/WordBuildRenderer').then((module) => ({
      default: module.WordBuildRenderer,
    })),
  NUMBER_LINE: () =>
    import('./renderers/NumberLineRenderer').then((module) => ({
      default: module.NumberLineRenderer,
    })),
  ADDITION: () =>
    import('./renderers/AdditionRenderer').then((module) => ({
      default: module.AdditionRenderer,
    })),
  PATTERN_COMPLETE: () =>
    import('./renderers/PatternCompleteRenderer').then((module) => ({
      default: module.PatternCompleteRenderer,
    })),
  WORD_SORT: () =>
    import('./renderers/WordSortRenderer').then((module) => ({
      default: module.WordSortRenderer,
    })),
  SENTENCE_READ: () =>
    import('./renderers/SentenceReadRenderer').then((module) => ({
      default: module.SentenceReadRenderer,
    })),
  READ_COMPREHEND: () =>
    import('./renderers/ReadComprehendRenderer').then((module) => ({
      default: module.ReadComprehendRenderer,
    })),
  PLACE_VALUE: () =>
    import('./renderers/PlaceValueRenderer').then((module) => ({
      default: module.PlaceValueRenderer,
    })),
  CLOCK_READ: () =>
    import('./renderers/ClockReadRenderer').then((module) => ({
      default: module.ClockReadRenderer,
    })),
  COIN_COUNT: () =>
    import('./renderers/CoinCountRenderer').then((module) => ({
      default: module.CoinCountRenderer,
    })),
  ODD_ONE_OUT: () =>
    import('./renderers/OddOneOutRenderer').then((module) => ({
      default: module.OddOneOutRenderer,
    })),
  SORT_CATEGORY: () =>
    import('./renderers/SortCategoryRenderer').then((module) => ({
      default: module.SortCategoryRenderer,
    })),
  SEQUENCE_ORDER: () =>
    import('./renderers/SequenceOrderRenderer').then((module) => ({
      default: module.SequenceOrderRenderer,
    })),
  TEN_FRAME: () =>
    import('./renderers/TenFrameRenderer').then((module) => ({
      default: module.TenFrameRenderer,
    })),
  MEMORY_MATCH: () =>
    import('./renderers/MemoryMatchRenderer').then((module) => ({
      default: module.MemoryMatchRenderer,
    })),
  SPATIAL_PUZZLE: () =>
    import('./renderers/SpatialPuzzleRenderer').then((module) => ({
      default: module.SpatialPuzzleRenderer,
    })),
  DRAWING: () =>
    import('./renderers/DrawingRenderer').then((module) => ({
      default: module.DrawingRenderer,
    })),
  OPEN_WRITING: () =>
    import('./renderers/OpenWritingRenderer').then((module) => ({
      default: module.OpenWritingRenderer,
    })),
  CONCEPT_LESSON: () =>
    import('./renderers/ConceptLessonRenderer').then((module) => ({
      default: module.ConceptLessonRenderer,
    })),
};

export const activityRenderers: Record<ActivityType, RendererComponent> = {
  MULTIPLE_CHOICE: lazy(rendererLoaders.MULTIPLE_CHOICE),
  IMAGE_CHOICE: lazy(rendererLoaders.IMAGE_CHOICE),
  COUNTING: lazy(rendererLoaders.COUNTING),
  MATCHING: lazy(rendererLoaders.MATCHING),
  COLOR_SELECTION: lazy(rendererLoaders.COLOR_SELECTION),
  SHAPE_SELECTION: lazy(rendererLoaders.SHAPE_SELECTION),
  TRACING: lazy(rendererLoaders.TRACING),
  LETTER_SOUND: lazy(rendererLoaders.LETTER_SOUND),
  BEGINNING_SOUND: lazy(rendererLoaders.BEGINNING_SOUND),
  WORD_BUILD: lazy(rendererLoaders.WORD_BUILD),
  NUMBER_LINE: lazy(rendererLoaders.NUMBER_LINE),
  ADDITION: lazy(rendererLoaders.ADDITION),
  PATTERN_COMPLETE: lazy(rendererLoaders.PATTERN_COMPLETE),
  WORD_SORT: lazy(rendererLoaders.WORD_SORT),
  SENTENCE_READ: lazy(rendererLoaders.SENTENCE_READ),
  READ_COMPREHEND: lazy(rendererLoaders.READ_COMPREHEND),
  PLACE_VALUE: lazy(rendererLoaders.PLACE_VALUE),
  CLOCK_READ: lazy(rendererLoaders.CLOCK_READ),
  COIN_COUNT: lazy(rendererLoaders.COIN_COUNT),
  ODD_ONE_OUT: lazy(rendererLoaders.ODD_ONE_OUT),
  SORT_CATEGORY: lazy(rendererLoaders.SORT_CATEGORY),
  SEQUENCE_ORDER: lazy(rendererLoaders.SEQUENCE_ORDER),
  TEN_FRAME: lazy(rendererLoaders.TEN_FRAME),
  MEMORY_MATCH: lazy(rendererLoaders.MEMORY_MATCH),
  SPATIAL_PUZZLE: lazy(rendererLoaders.SPATIAL_PUZZLE),
  DRAWING: lazy(rendererLoaders.DRAWING),
  OPEN_WRITING: lazy(rendererLoaders.OPEN_WRITING),
  CONCEPT_LESSON: lazy(rendererLoaders.CONCEPT_LESSON),
};

export function getActivityRenderer(type: ActivityType): RendererComponent {
  const renderer = activityRenderers[type];
  if (!renderer) {
    throw new Error(`No renderer registered for activity type: ${type}`);
  }
  return renderer;
}
