import { useEffect, useMemo, useState } from 'react';
import type {
  Activity,
  ColorSelectionContent,
  ImageChoiceContent,
  MatchingContent,
  MultipleChoiceContent,
  NumberLineContent,
  PatternCompleteContent,
  ShapeSelectionContent,
} from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { AudioControls } from '../components/AudioControls';
import { MultiplicationArrayVisual } from '../components/MultiplicationArrayVisual';
import { MathModelVisual } from '../components/MathModelVisual';
import { levelLabelKey, type LevelId } from '../curriculum/levels';
import { ensureActivitiesLoaded, getActivities } from '../curriculum/activities';
import type { LearnLanguage } from '../i18n/types';
import type { ActivityAttemptInput, ActivityResult } from '../storage/types';
import {
  getShortGameProgress,
  getAvailableShortGamePresets,
  getShortGameContentLevel,
  nextPackOrderTarget,
  selectFreshSourceIds,
  SHORT_GAME_PRESETS,
  type ShortGameId,
} from './short-games';

type GameStage = 'worked' | 'practice' | 'fresh';
const GAME_ROUND_COUNT = 7;
const FRESH_ROUND_COUNT = GAME_ROUND_COUNT - 2;

interface GameTaskBase {
  id: string;
  source: Activity;
  subjectId: Activity['subjectId'];
  skill: string;
  difficulty: number;
  level: LevelId;
  stage: GameStage;
}

interface PackOrderTask extends GameTaskBase {
  kind: 'pack';
  quantity: number;
  itemEmoji: string;
  itemLabelKey: string;
}

interface FinishOrderTask extends GameTaskBase {
  kind: 'finish';
  total: number;
  ready: number;
  itemEmoji: string;
  itemLabelKey: string;
}

interface BuildWordTask extends GameTaskBase {
  kind: 'word';
  word: string;
  tiles: string[];
  startLetters?: string[];
}

interface ShapeHuntTask extends GameTaskBase {
  kind: 'shape';
  content: ShapeSelectionContent;
}

interface FinishPatternTask extends GameTaskBase {
  kind: 'pattern';
  content: PatternCompleteContent;
}

interface NumberChallengeTask extends GameTaskBase {
  kind: 'math';
  source: Activity & { type: 'MULTIPLE_CHOICE' };
  content: MultipleChoiceContent;
}

interface NumberLineTask extends GameTaskBase {
  kind: 'number-line';
  source: Activity & { type: 'NUMBER_LINE' };
  content: NumberLineContent;
}

interface ColorMatchTask extends GameTaskBase {
  kind: 'color';
  source: Activity & { type: 'COLOR_SELECTION' };
  content: ColorSelectionContent;
}

interface PairMatchTask extends GameTaskBase {
  kind: 'pairs';
  source: Activity & { type: 'MATCHING' };
  content: MatchingContent;
}

interface PictureChoiceTask extends GameTaskBase {
  kind: 'picture';
  source: Activity & { type: 'IMAGE_CHOICE' };
  content: ImageChoiceContent;
}

type GameTask =
  | PackOrderTask
  | FinishOrderTask
  | BuildWordTask
  | ShapeHuntTask
  | FinishPatternTask
  | NumberChallengeTask
  | NumberLineTask
  | ColorMatchTask
  | PairMatchTask
  | PictureChoiceTask;

const GAME_EMOJI: Record<ShortGameId, string> = {
  'pack-order': '🧺',
  'number-challenge': '🔢',
  'multiplication-arrays': '✖️',
  'number-line': '➖',
  'color-match': '🎨',
  'pair-match': '🧩',
  'animal-spotter': '🐾',
  'quantity-compare': '⚖️',
  'finish-order': '🥤',
  'build-word': '🔤',
  'shape-hunt': '🔺',
  'finish-pattern': '🧩',
};

interface ShortGamesScreenProps {
  learnerLevel: LevelId;
  language: LearnLanguage;
  results: ActivityResult[];
  canRecordProgress: boolean;
  onRecordAttempt: (input: ActivityAttemptInput) => void;
  onBack: () => void;
}

function makeTask(
  id: string,
  source: Activity,
  level: LevelId,
  stage: GameStage,
  skill = source.skill,
): GameTaskBase {
  return {
    id,
    source,
    subjectId: source.subjectId,
    skill,
    difficulty: source.difficulty,
    level,
    stage,
  };
}

function gameTaskId(game: ShortGameId, revision: number, stage: GameStage, variant: string): string {
  return `game-${game}-v${revision}-${stage}-${variant}`;
}

function selectGameRoundSources<T extends Activity>(
  gameId: ShortGameId,
  level: LevelId,
  sources: T[],
  results: ActivityResult[],
): T[] {
  if (sources.length < GAME_ROUND_COUNT) {
    throw new Error(`${gameId} requires at least ${GAME_ROUND_COUNT} authored activities for ${level}.`);
  }
  const variantFor = (sourceId: string) => `level-${level}-${sourceId}`;
  const freshVariants = selectFreshSourceIds(
    gameId,
    sources.slice(2).map((source) => variantFor(source.id)),
    results,
    FRESH_ROUND_COUNT,
  );
  const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
  return [
    sources[0],
    sources[1],
    ...freshVariants.map((variant) => {
      const source = sourceByVariant.get(variant);
      if (!source) throw new Error(`${gameId} source activity not found: ${variant}`);
      return source;
    }),
  ];
}

export function buildGameTasks(
  gameId: ShortGameId,
  revision: number,
  activities: Activity[],
  results: ActivityResult[],
  level: LevelId,
): GameTask[] {
  const preset = SHORT_GAME_PRESETS.find((candidate) => candidate.id === gameId);
  if (!preset) throw new Error(`Unknown short game: ${gameId}`);
  const makeGameTask = (source: Activity, stage: GameStage, variant: string) =>
    makeTask(
      gameTaskId(gameId, revision, stage, variant),
      source,
      level,
      stage,
      preset.skill ?? source.skill,
    );
  const variantFor = (sourceId: string) => `level-${level}-${sourceId}`;

  if (gameId === 'multiplication-arrays') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'MULTIPLE_CHOICE' } =>
          activity.type === 'MULTIPLE_CHOICE' &&
          activity.subjectId === 'numeracy' &&
          activity.content.multiplicationQuestion !== undefined,
      )
      .sort((left, right) => left.id.localeCompare(right.id));
    const selectedSources = selectGameRoundSources(gameId, level, sources, results);
    const challengeTask = (
      source: Activity & { type: 'MULTIPLE_CHOICE' },
      stage: GameStage,
    ): NumberChallengeTask => ({
      ...makeGameTask(source, stage, variantFor(source.id)),
      kind: 'math',
      source,
      content: source.content,
    });
    return selectedSources.map((source, index) =>
      challengeTask(source, index === 0 ? 'worked' : index === 1 ? 'practice' : 'fresh'),
    );
  }

  if (gameId === 'number-challenge') {
    const sourceGroups = new Map<string, Array<Activity & { type: 'MULTIPLE_CHOICE' }>>();
    for (const activity of activities) {
      if (activity.type !== 'MULTIPLE_CHOICE' || activity.subjectId !== 'numeracy') continue;
      const group = sourceGroups.get(activity.skill) ?? [];
      group.push(activity);
      sourceGroups.set(activity.skill, group);
    }
    for (const group of sourceGroups.values()) {
      group.sort((left, right) => left.id.localeCompare(right.id));
    }
    const skills = [...sourceGroups.keys()].sort();
    const sources: Array<Activity & { type: 'MULTIPLE_CHOICE' }> = [];
    for (let index = 0; ; index += 1) {
      let foundSource = false;
      for (const skill of skills) {
        const source = sourceGroups.get(skill)?.[index];
        if (source) {
          sources.push(source);
          foundSource = true;
        }
      }
      if (!foundSource) break;
    }
    if (sources.length < GAME_ROUND_COUNT) {
      throw new Error(`Number-challenge requires at least ${GAME_ROUND_COUNT} numeracy choices for ${level}.`);
    }
    const freshSources = selectFreshSourceIds(
      gameId,
      sources.slice(2).map((source) => variantFor(source.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
    const challengeTask = (source: Activity & { type: 'MULTIPLE_CHOICE' }, stage: GameStage): NumberChallengeTask => ({
      ...makeGameTask(source, stage, variantFor(source.id)),
      kind: 'math',
      source,
      content: source.content,
    });
    const worked = sources[0];
    const practice = sources[1];
    if (!worked || !practice) throw new Error(`Number-challenge sources are incomplete for ${level}.`);
    return [
      challengeTask(worked, 'worked'),
      challengeTask(practice, 'practice'),
      ...freshSources.map((variant) => {
        const source = sourceByVariant.get(variant);
        if (!source) throw new Error(`Number-challenge source activity not found: ${variant}`);
        return challengeTask(source, 'fresh');
      }),
    ];
  }

  if (gameId === 'number-line') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'NUMBER_LINE' } =>
          activity.type === 'NUMBER_LINE' && activity.subjectId === 'numeracy',
      )
      .sort((left, right) =>
        left.content.target - right.content.target || left.id.localeCompare(right.id),
      );
    if (sources.length < GAME_ROUND_COUNT) {
      throw new Error(`Number-line requires at least ${GAME_ROUND_COUNT} number-line activities for ${level}.`);
    }
    const freshSources = selectFreshSourceIds(
      gameId,
      sources.slice(2).map((source) => variantFor(source.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
    const numberLineTask = (
      source: Activity & { type: 'NUMBER_LINE' },
      stage: GameStage,
    ): NumberLineTask => ({
      ...makeGameTask(source, stage, variantFor(source.id)),
      kind: 'number-line',
      source,
      content: source.content,
    });
    const worked = sources[0];
    const practice = sources[1];
    if (!worked || !practice) throw new Error(`Number-line sources are incomplete for ${level}.`);
    return [
      numberLineTask(worked, 'worked'),
      numberLineTask(practice, 'practice'),
      ...freshSources.map((variant) => {
        const source = sourceByVariant.get(variant);
        if (!source) throw new Error(`Number-line source activity not found: ${variant}`);
        return numberLineTask(source, 'fresh');
      }),
    ];
  }

  if (gameId === 'color-match') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'COLOR_SELECTION' } =>
          activity.type === 'COLOR_SELECTION' && activity.skill === preset.skill,
      )
      .sort((left, right) => left.id.localeCompare(right.id));
    return selectGameRoundSources(gameId, level, sources, results).map((source, index) => ({
      ...makeGameTask(
        source,
        index === 0 ? 'worked' : index === 1 ? 'practice' : 'fresh',
        variantFor(source.id),
      ),
      kind: 'color',
      source,
      content: source.content,
    }));
  }

  if (gameId === 'pair-match') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'MATCHING' } =>
          activity.type === 'MATCHING' && activity.skill === preset.skill,
      )
      .sort((left, right) => left.id.localeCompare(right.id));
    return selectGameRoundSources(gameId, level, sources, results).map((source, index) => ({
      ...makeGameTask(
        source,
        index === 0 ? 'worked' : index === 1 ? 'practice' : 'fresh',
        variantFor(source.id),
      ),
      kind: 'pairs',
      source,
      content: source.content,
    }));
  }

  if (gameId === 'animal-spotter' || gameId === 'quantity-compare') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'IMAGE_CHOICE' } =>
          activity.type === 'IMAGE_CHOICE' && activity.skill === preset.skill,
      )
      .sort((left, right) => left.id.localeCompare(right.id));
    return selectGameRoundSources(gameId, level, sources, results).map((source, index) => ({
      ...makeGameTask(
        source,
        index === 0 ? 'worked' : index === 1 ? 'practice' : 'fresh',
        variantFor(source.id),
      ),
      kind: 'picture',
      source,
      content: source.content,
    }));
  }

  if (gameId === 'pack-order') {
    const sources = activities
      .filter((activity): activity is Activity & { type: 'COUNTING' } => activity.type === 'COUNTING')
      .sort((left, right) => left.content.count - right.content.count || left.id.localeCompare(right.id));
    if (sources.length < GAME_ROUND_COUNT) {
      throw new Error(`Pack-order requires at least ${GAME_ROUND_COUNT} counting activities for ${level}.`);
    }
    const contentLevel = getShortGameContentLevel(level);
    const quantityRange: Record<LevelId, { min: number; max: number }> = {
      nursery: { min: 1, max: 5 },
      jkg: { min: 2, max: 8 },
      skg: { min: 3, max: 9 },
      grade1: { min: 4, max: 10 },
      grade2: { min: 4, max: 10 },
      grade3: { min: 4, max: 10 },
    };
    const { min, max } = quantityRange[contentLevel];
    const packTask = (
      source: Activity & { type: 'COUNTING' },
      stage: GameStage,
      quantity: number,
    ): PackOrderTask => {
      return {
        ...makeGameTask(source, stage, `${variantFor(source.id)}-q${quantity}`),
        kind: 'pack',
        quantity,
        itemEmoji: source.content.itemEmoji,
        itemLabelKey: 'games.item.objects',
      };
    };
    const freshSources = selectFreshSourceIds(
      gameId,
      sources.slice(2).map((source) => variantFor(source.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
    const freshTarget = nextPackOrderTarget(results, min, max);
    return [
      packTask(sources[0], 'worked', min),
      packTask(sources[1], 'practice', Math.min(max, min + 1)),
      ...freshSources.map((variant, index) => {
        const source = sourceByVariant.get(variant);
        if (!source) throw new Error(`Pack-order source activity not found: ${variant}`);
        return packTask(source, 'fresh', Math.min(max, freshTarget + index));
      }),
    ];
  }

  if (gameId === 'finish-order') {
    const sources = activities
      .filter(
        (activity): activity is Activity & { type: 'ADDITION' } =>
          activity.type === 'ADDITION' &&
          activity.content.mode === 'missing-addend' &&
          activity.content.sum !== undefined &&
          activity.content.sum <= 20 &&
          activity.content.leftCount !== undefined,
      )
      .sort(
        (left, right) =>
          (left.content.sum ?? 0) - (right.content.sum ?? 0) ||
          (left.content.leftCount ?? 0) - (right.content.leftCount ?? 0) ||
          left.id.localeCompare(right.id),
      );
    if (sources.length < GAME_ROUND_COUNT) {
      throw new Error(`Finish-order requires at least ${GAME_ROUND_COUNT} number-bond activities for ${level}.`);
    }
    const finishTask = (source: Activity & { type: 'ADDITION' }, stage: GameStage): FinishOrderTask => {
      const { sum, leftCount } = source.content;
      if (sum === undefined || leftCount === undefined) {
        throw new Error(`Finish-order source must include a total and a ready quantity: ${source.id}`);
      }
      return {
        ...makeGameTask(source, stage, variantFor(source.id)),
        kind: 'finish',
        total: sum,
        ready: leftCount,
        itemEmoji: '🍽️',
        itemLabelKey: 'games.item.plates',
      };
    };
    const freshSources = selectFreshSourceIds(
      gameId,
      sources.slice(2).map((source) => variantFor(source.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
    return [
      finishTask(sources[0], 'worked'),
      finishTask(sources[1], 'practice'),
      ...freshSources.map((variant) => {
        const source = sourceByVariant.get(variant);
        if (!source) throw new Error(`Finish-order source activity not found: ${variant}`);
        return finishTask(source, 'fresh');
      }),
    ];
  }

  if (gameId === 'shape-hunt') {
    const shapeSources = activities
      .filter((activity): activity is Activity & { type: 'SHAPE_SELECTION' } => activity.type === 'SHAPE_SELECTION')
      .sort((left, right) => left.id.localeCompare(right.id));
    if (shapeSources.length === 0) throw new Error('Shape-hunt requires authored shape-selection activities.');
    const variants = Array.from({ length: GAME_ROUND_COUNT }, (_, index) => {
      const source = shapeSources[index % shapeSources.length];
      const shapes = source.content.shapes;
      const offset = index % shapes.length;
      const ordered = [...shapes.slice(offset), ...shapes.slice(0, offset)];
      if (index >= shapes.length) ordered.reverse();
      return {
        id: `${source.id}-layout-${index + 1}`,
        source,
        content: { ...source.content, shapes: ordered },
      };
    });
    const variantForShape = (id: string) => variantFor(id);
    const freshVariants = selectFreshSourceIds(
      gameId,
      variants.slice(2).map((variant) => variantForShape(variant.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const variantById = new Map(variants.map((variant) => [variantForShape(variant.id), variant]));
    const shapeTask = (variant: (typeof variants)[number], stage: GameStage): ShapeHuntTask => ({
      ...makeGameTask(variant.source, stage, variantForShape(variant.id)),
      kind: 'shape',
      content: variant.content,
    });
    return [
      shapeTask(variants[0], 'worked'),
      shapeTask(variants[1], 'practice'),
      ...freshVariants.map((id) => {
        const variant = variantById.get(id);
        if (!variant) throw new Error(`Shape-hunt source activity not found: ${id}`);
        return shapeTask(variant, 'fresh');
      }),
    ];
  }

  if (gameId === 'finish-pattern') {
    const sources = activities
      .filter((activity): activity is Activity & { type: 'PATTERN_COMPLETE' } => activity.type === 'PATTERN_COMPLETE')
      .sort((left, right) => left.id.localeCompare(right.id));
    if (sources.length < GAME_ROUND_COUNT) {
      throw new Error(`Finish-pattern requires at least ${GAME_ROUND_COUNT} pattern activities for ${level}.`);
    }
    const patternTask = (source: Activity & { type: 'PATTERN_COMPLETE' }, stage: GameStage): FinishPatternTask => ({
      ...makeGameTask(source, stage, variantFor(source.id)),
      kind: 'pattern',
      content: source.content,
    });
    const freshSources = selectFreshSourceIds(
      gameId,
      sources.slice(2).map((source) => variantFor(source.id)),
      results,
      FRESH_ROUND_COUNT,
    );
    const sourceByVariant = new Map(sources.map((source) => [variantFor(source.id), source]));
    return [
      patternTask(sources[0], 'worked'),
      patternTask(sources[1], 'practice'),
      ...freshSources.map((variant) => {
        const source = sourceByVariant.get(variant);
        if (!source) throw new Error(`Finish-pattern source activity not found: ${variant}`);
        return patternTask(source, 'fresh');
      }),
    ];
  }

  if (gameId !== 'build-word') {
    throw new Error(`Unsupported short game: ${gameId}`);
  }

  const wordSources = activities
    .filter((activity): activity is Activity & { type: 'WORD_BUILD' } => activity.type === 'WORD_BUILD')
    .sort((left, right) => {
      const preferredOrder = ['jkg-words-build-map', 'jkg-words-build-mat'];
      const leftRank = preferredOrder.indexOf(left.id);
      const rightRank = preferredOrder.indexOf(right.id);
      if (leftRank >= 0 || rightRank >= 0) {
        return (leftRank < 0 ? Number.MAX_SAFE_INTEGER : leftRank) -
          (rightRank < 0 ? Number.MAX_SAFE_INTEGER : rightRank);
      }
      return left.id.localeCompare(right.id);
    });
  if (wordSources.length < GAME_ROUND_COUNT) {
    throw new Error(`Build-word requires at least ${GAME_ROUND_COUNT} word-building activities for ${level}.`);
  }
  const wordTask = (source: Activity & { type: 'WORD_BUILD' }, stage: GameStage): BuildWordTask => ({
    ...makeGameTask(source, stage, variantFor(source.id)),
    kind: 'word',
    word: source.content.word,
    tiles: source.content.tiles.map((tile) => tile.letter),
    ...(source.id === 'jkg-words-build-mat' ? { startLetters: ['M', 'A', 'P'] } : {}),
  });
  const freshSources = selectFreshSourceIds(
    gameId,
    wordSources.slice(2).map((source) => variantFor(source.id)),
    results,
    FRESH_ROUND_COUNT,
  );
  const sourceByVariant = new Map(wordSources.map((source) => [variantFor(source.id), source]));
  return [
    wordTask(wordSources[0], 'worked'),
    wordTask(wordSources[1], 'practice'),
    ...freshSources.map((variant) => {
      const source = sourceByVariant.get(variant);
      if (!source) throw new Error(`Build-word source activity not found: ${variant}`);
      return wordTask(source, 'fresh');
    }),
  ];
}

export function ShortGamesScreen({
  learnerLevel,
  language,
  results,
  canRecordProgress,
  onRecordAttempt,
  onBack,
}: ShortGamesScreenProps) {
  const { tUi, tUiDigits } = useLearnI18n();
  const { speakInstruction, stopSpeaking } = useLearnAudio();
  const [mode, setMode] = useState<'catalog' | 'loading' | 'round' | 'done'>('catalog');
  const [selectedGame, setSelectedGame] = useState<ShortGameId | null>(null);
  const [tasks, setTasks] = useState<GameTask[]>([]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const contentLevel = getShortGameContentLevel(learnerLevel);
  const currentTask = tasks[taskIndex];
  const spokenInstruction = currentTask
    ? getSpokenTaskInstruction(currentTask, tUi, tUiDigits)
    : '';

  useEffect(() => {
    if (mode === 'round' && spokenInstruction) {
      speakInstruction(spokenInstruction, language);
    }
    return stopSpeaking;
  }, [currentTask?.id, language, mode, speakInstruction, spokenInstruction, stopSpeaking]);

  async function startGame(gameId: ShortGameId) {
    const preset = SHORT_GAME_PRESETS.find((candidate) => candidate.id === gameId);
    if (!preset) throw new Error(`Unknown short game: ${gameId}`);
    if (getAvailableShortGamePresets(learnerLevel).every((candidate) => candidate.id !== gameId)) {
      throw new Error(`Short game ${gameId} is not available for ${learnerLevel}.`);
    }
    setMode('loading');
    setLoadError(null);
    const contentLanguage = preset.contentLanguage === 'selected' ? language : preset.contentLanguage;
    try {
      await ensureActivitiesLoaded(contentLevel, contentLanguage);
      if (gameId === 'shape-hunt' && contentLevel !== 'nursery') {
        await ensureActivitiesLoaded('nursery', language);
      }
    } catch (error) {
      console.error('Failed to load short-game content', error);
      setLoadError(tUi('games.loadError'));
      setMode('catalog');
      return;
    }
    const activities = [
      ...(gameId === 'shape-hunt' && contentLevel !== 'nursery'
        ? getActivities('nursery', language)
        : []),
      ...getActivities(contentLevel, contentLanguage),
    ];
    const nextTasks = buildGameTasks(
      gameId,
      preset.revision,
      activities,
      results,
      learnerLevel,
    );
    if (nextTasks.some(
      (task) => task.level !== learnerLevel || task.skill !== (preset.skill ?? task.source.skill),
    )) {
      throw new Error(`Short-game preset ${gameId} does not match the learner's class and skill.`);
    }
    setSelectedGame(gameId);
    setTasks(nextTasks);
    setTaskIndex(0);
    setMode('round');
  }

  function recordTaskSuccess(task: GameTask, attempts: number, startedAt: number) {
    if (!canRecordProgress || task.stage === 'worked') return;
    onRecordAttempt({
      activityId: task.id,
      subjectId: task.subjectId,
      skill: task.skill,
      correct: true,
      attempts,
      firstAttemptCorrect: attempts === 1,
      difficulty: task.difficulty,
      level: task.level,
      responseTimeMs: Math.max(0, Date.now() - startedAt),
      completedAt: new Date().toISOString(),
    });
  }

  function advanceRound() {
    if (taskIndex + 1 < tasks.length) {
      setTaskIndex((index) => index + 1);
      return;
    }
    setMode('done');
  }

  function openCatalog() {
    setMode('catalog');
    setSelectedGame(null);
    setTasks([]);
    setTaskIndex(0);
  }

  if (mode === 'loading') {
    return <div className="learn-loading learn-loading-text" aria-busy="true" />;
  }

  if (mode === 'catalog') {
    return (
      <>
        <header className="learn-header">
          <div>
            <h1 className="learn-title">{tUi('games.title')}</h1>
            <p className="learn-subtitle">{tUi('games.homeHint')}</p>
          </div>
          <button type="button" className="learn-icon-btn" aria-label={tUi('nav.backHome')} onClick={onBack}>
            ←
          </button>
        </header>
        {loadError ? <p className="learn-form-error" role="alert">{loadError}</p> : null}
        <div className="learn-grid learn-game-grid">
          {getAvailableShortGamePresets(learnerLevel).map((preset) => {
            const progress = getShortGameProgress(results, preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                className="learn-card learn-game-card"
                onClick={() => void startGame(preset.id)}
              >
                <span className="learn-card-emoji" aria-hidden="true">
                  {GAME_EMOJI[preset.id]}
                </span>
                <span className="learn-card-label">{tUi(`games.${preset.id}.title`)}</span>
                <span className="learn-subtitle">{tUi(levelLabelKey(contentLevel))}</span>
                <span className="learn-subtitle">{tUi(`games.${preset.id}.hint`)}</span>
                <span className="learn-game-progress">
                  {tUiDigits('games.progress', {
                    attempts: progress.attempts,
                    correct: progress.correctFirstTry,
                  })}
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  if (mode === 'done') {
    return (
      <section className="learn-panel learn-game-result" aria-live="polite">
        <span className="learn-game-result-emoji" aria-hidden="true">🌟</span>
        <h1 className="learn-title">{tUi('games.completeTitle')}</h1>
        <p className="learn-subtitle">{tUi('games.completeHint')}</p>
        <button type="button" className="learn-btn" onClick={openCatalog}>
          {tUi('games.backToGames')}
        </button>
      </section>
    );
  }

  if (!currentTask || !selectedGame) {
    throw new Error('Short-game round state is incomplete.');
  }

  const stageIndex = taskIndex;
  const stageKey = currentTask.stage;
  const stageName = tUi(`games.stage.${stageKey}`);
  const instruction = getTaskInstruction(currentTask, tUi, tUiDigits);

  return (
    <>
      <header className="learn-header">
        <div>
          <h1 className="learn-title">{tUi(`games.${selectedGame}.title`)}</h1>
          <p className="learn-subtitle">
            {tUiDigits('games.round', { current: stageIndex + 1, total: tasks.length })} · {stageName}
          </p>
        </div>
        <button type="button" className="learn-icon-btn" aria-label={tUi('games.backToGames')} onClick={openCatalog}>
          ←
        </button>
      </header>
      <div className="learn-session-progress" aria-hidden="true">
        {tasks.map((task, index) => (
          <span key={task.id} className={`learn-session-dot ${index <= taskIndex ? 'is-done' : ''}`.trim()} />
        ))}
      </div>
      <AudioControls />
      <section className="learn-panel learn-game-panel" aria-live="polite">
        <p className="learn-instruction">{instruction}</p>
        {currentTask.stage === 'worked' ? (
          <WorkedExample task={currentTask} onContinue={advanceRound} />
        ) : (
          <InteractiveTask
            key={currentTask.id}
            task={currentTask}
            tUi={tUi}
            tUiDigits={tUiDigits}
            onContinue={advanceRound}
            onSuccess={(attempts, startedAt) => {
              recordTaskSuccess(currentTask, attempts, startedAt);
            }}
          />
        )}
      </section>
    </>
  );
}

function getTaskInstruction(
  task: GameTask,
  tUi: (key: string, params?: Record<string, string | number>) => string,
  tUiDigits: (key: string, params?: Record<string, string | number>) => string,
) {
  if (task.kind === 'pack') {
    return tUiDigits('games.pack.instruction', {
      quantity: task.quantity,
      item: tUi(task.itemLabelKey),
    });
  }
  if (task.kind === 'finish') {
    return tUiDigits('games.finish.instruction', {
      total: task.total,
      item: tUi(task.itemLabelKey),
      ready: task.ready,
    });
  }
  if (task.kind === 'word') return tUi('games.word.instruction', { word: task.word });
  return task.source.instruction;
}

function getSpokenTaskInstruction(
  task: GameTask,
  tUi: (key: string, params?: Record<string, string | number>) => string,
  tUiDigits: (key: string, params?: Record<string, string | number>) => string,
): string {
  const prompt = getTaskInstruction(task, tUi, tUiDigits);
  if (task.stage !== 'worked') return prompt;
  if (task.kind === 'pack') return `${prompt} ${tUi('games.pack.worked')}`;
  if (task.kind === 'finish') {
    const missing = task.total - task.ready;
    return `${prompt} ${tUiDigits('games.finish.worked', {
      ready: task.ready,
      added: missing,
      total: task.total,
    })}`;
  }
  if (task.kind === 'word') {
    return `${prompt} ${tUiDigits('games.word.worked', { word: task.word })}`;
  }
  if (task.kind === 'math') return `${prompt} ${tUi('games.math.worked')}`;
  if (task.kind === 'number-line') {
    return `${prompt} ${tUiDigits('games.number-line.worked', { answer: task.content.target })}`;
  }
  if (task.kind === 'color') {
    const target = task.content.swatches.find((swatch) => swatch.id === task.content.targetId);
    if (!target) throw new Error(`Color source has no target: ${task.source.id}`);
    return `${prompt} ${tUi('games.color.worked', { color: target.label })}`;
  }
  if (task.kind === 'pairs') {
    const pair = task.content.pairs[0];
    if (!pair) throw new Error(`Pair-match source has no pairs: ${task.source.id}`);
    return `${prompt} ${tUi('games.pairs.worked', { left: pair.left, right: pair.right })}`;
  }
  if (task.kind === 'picture') {
    const answer = task.content.choices.find((choice) => choice.correct);
    if (!answer) throw new Error(`Picture-choice source has no correct choice: ${task.source.id}`);
    return `${prompt} ${tUi('games.picture.worked', { answer: answer.label })}`;
  }
  return `${prompt} ${tUi(task.kind === 'shape' ? 'games.shape.worked' : 'games.pattern.worked')}`;
}

interface WorkedExampleProps {
  task: GameTask;
  onContinue: () => void;
}

function WorkedExample({ task, onContinue }: WorkedExampleProps) {
  const { tUi, tUiDigits } = useLearnI18n();
  if (task.kind === 'pack') {
    return (
      <div className="learn-game-example">
        <p>{tUi('games.pack.worked')}</p>
        <div className="learn-game-basket" aria-label={tUi('games.pack.basket')}>
          {Array.from({ length: task.quantity }, (_, index) => (
            <span key={index} aria-hidden="true">{task.itemEmoji}</span>
          ))}
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'finish') {
    const missing = task.total - task.ready;
    return (
      <div className="learn-game-example">
        <p>{tUiDigits('games.finish.worked', { ready: task.ready, added: missing, total: task.total })}</p>
        <div className="learn-game-items" aria-hidden="true">
          {Array.from({ length: task.total }, (_, index) => (
            <span key={index} className={index >= task.ready ? 'is-added' : ''}>{task.itemEmoji}</span>
          ))}
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'word') {
    return <WorkedWordExample task={task} onContinue={onContinue} />;
  }
  if (task.kind === 'shape') {
    return (
      <div className="learn-game-example">
        <p>{tUi('games.shape.worked')}</p>
        <div className="learn-shape-grid" role="group" aria-label={tUi('games.shape.choices')}>
          {task.content.shapes.map((shape) => (
            <div
              key={shape.id}
              className={`learn-shape-choice ${shape.id === task.content.targetId ? 'is-correct' : ''}`.trim()}
            >
              <span className={`learn-shape learn-shape-${shape.kind}`} aria-hidden="true" />
              <span className="learn-shape-label">{shape.label}</span>
            </div>
          ))}
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'pattern') {
    const answer = task.content.choices.find((choice) => choice.correct);
    if (!answer) throw new Error(`Pattern source has no correct choice: ${task.source.id}`);
    return (
      <div className="learn-game-example">
        <p>{tUi('games.pattern.worked')}</p>
        <div className="learn-game-pattern" role="img" aria-label={task.source.instruction}>
          {task.content.items.map((item, index) => (
            <span key={index} className="learn-game-pattern-item">
              {item === '?' ? answer.label : item}
            </span>
          ))}
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'math') {
    const answer = task.content.choices.find((choice) => choice.correct);
    if (!answer) throw new Error(`Number-challenge source has no correct choice: ${task.source.id}`);
    return (
      <div className="learn-game-example">
        <p>{tUi('games.math.worked')}</p>
        {task.content.multiplicationQuestion ? (
          <MultiplicationArrayVisual
            groups={task.content.multiplicationQuestion.groups}
            itemsPerGroup={task.content.multiplicationQuestion.itemsPerGroup}
            model={
              task.source.skill === 'multiplication-partial-products'
                ? 'area-model'
                : task.source.skill === 'multiplication-equal-groups'
                  ? 'groups'
                  : 'array'
            }
          />
        ) : null}
        {task.content.mathModelQuestion ? (
          <MathModelVisual model={task.content.mathModelQuestion} />
        ) : null}
        <p className="learn-choice is-correct">{answer.label}</p>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'number-line') {
    return (
      <div className="learn-game-example">
        <p>{tUiDigits('games.number-line.worked', { answer: task.content.target })}</p>
        <div className="learn-number-line-scroll">
          <div
            className="learn-number-line learn-number-answer-line"
            role="group"
            aria-label={tUiDigits('games.number-line.range', {
              min: task.content.min,
              max: task.content.max,
            })}
          >
            {Array.from(
              { length: task.content.max - task.content.min + 1 },
              (_, index) => task.content.min + index,
            ).map((value) => (
              <span
                key={value}
                className={`learn-number-line-tick ${value === task.content.target ? 'is-correct' : ''}`.trim()}
              >
                {tUiDigits('games.number-line.value', { value })}
              </span>
            ))}
          </div>
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'color') {
    const target = task.content.swatches.find((swatch) => swatch.id === task.content.targetId);
    if (!target) throw new Error(`Color source has no target: ${task.source.id}`);
    return (
      <div className="learn-game-example">
        <p>{tUi('games.color.worked', { color: target.label })}</p>
        <div className="learn-color-grid" role="img" aria-label={target.label}>
          <span className="learn-color-swatch is-correct" style={{ backgroundColor: target.color }} />
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'pairs') {
    const pair = task.content.pairs[0];
    if (!pair) throw new Error(`Pair-match source has no pairs: ${task.source.id}`);
    return (
      <div className="learn-game-example">
        <p>{tUi('games.pairs.worked', { left: pair.left, right: pair.right })}</p>
        <div className="learn-match-board" role="group" aria-label={tUi('games.pairs.board')}>
          <div className="learn-match-column"><span className="learn-match-item is-correct">{pair.left}</span></div>
          <div className="learn-match-column"><span className="learn-match-item is-correct">{pair.right}</span></div>
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  if (task.kind === 'picture') {
    const answer = task.content.choices.find((choice) => choice.correct);
    if (!answer) throw new Error(`Picture-choice source has no correct choice: ${task.source.id}`);
    return (
      <div className="learn-game-example">
        <p>{tUi('games.picture.worked', { answer: answer.label })}</p>
        <div className="learn-image-grid" role="group" aria-label={tUi('games.picture.choices')}>
          <div className="learn-image-choice is-correct">
            <GamePicture choice={answer} />
            {task.content.showChoiceLabels ? (
              <span className="learn-image-choice-label">{answer.label}</span>
            ) : null}
          </div>
        </div>
        <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
      </div>
    );
  }
  throw new Error('Unsupported worked-example task.');
}

function GamePicture({ choice }: { choice: ImageChoiceContent['choices'][number] }) {
  return (
    <span className={`learn-image-choice-symbol ${choice.layout ? 'has-layout' : ''}`.trim()} aria-hidden="true">
      {choice.layout ? (
        <span className="learn-image-choice-layout">
          {choice.layout.items.map((item, index) => (
            <span
              key={`${choice.id}-${index}`}
              className="learn-image-choice-layout-item"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `translate(-50%, -50%) scale(${item.scale ?? 1})`,
              }}
            >
              {item.symbol}
            </span>
          ))}
        </span>
      ) : choice.image}
    </span>
  );
}

function shuffleGameItems<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function WorkedWordExample({
  task,
  onContinue,
}: {
  task: BuildWordTask;
  onContinue: () => void;
}) {
  const { tUi, tUiDigits } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const letters = task.word.split('');
  const tileOrder = useMemo(() => {
    const indices = task.tiles.map((_, index) => index);
    for (let index = indices.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
    }
    return indices;
  }, [task]);
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'retry' | 'success' | null>(null);
  const step = pickedTiles.length;
  const complete = step === letters.length;
  const usedTiles = new Set(pickedTiles);

  function chooseTile(tileIndex: number) {
    if (complete || usedTiles.has(tileIndex)) return;
    const expectedLetter = letters[step].toUpperCase();
    if (task.tiles[tileIndex].toUpperCase() !== expectedLetter) {
      const retry = tUi('games.word.workedRetry');
      setMessage(retry);
      setMessageType('retry');
      speakInstruction(retry);
      return;
    }

    const nextTiles = [...pickedTiles, tileIndex];
    setPickedTiles(nextTiles);
    if (nextTiles.length === letters.length) {
      const finished = tUiDigits('games.word.workedFinished', { word: task.word });
      setMessage('');
      setMessageType(null);
      speakInstruction(finished);
    } else {
      const next = tUi('games.word.workedCorrect');
      setMessage(next);
      setMessageType('success');
      speakInstruction(next);
    }
  }

  return (
    <div className="learn-game-example">
      <p>
        {complete
          ? tUiDigits('games.word.workedFinished', { word: task.word })
          : tUiDigits('games.word.workedStep', { part: step + 1, total: letters.length })}
      </p>
      <div className="learn-word-slots" role="group" aria-label={tUi('games.word.slots')}>
        {letters.map((_, index) => {
          const tileIndex = pickedTiles[index];
          return (
            <span
              key={index}
              className={`learn-word-slot ${index === step && !complete ? 'is-current' : ''}`.trim()}
              aria-label={tUiDigits(
                tileIndex === undefined ? 'games.word.emptySlot' : 'games.word.placedLetter',
                tileIndex === undefined
                  ? { slot: index + 1 }
                  : { letter: task.tiles[tileIndex], slot: index + 1 },
              )}
            >
              {tileIndex === undefined ? '·' : task.tiles[tileIndex].toUpperCase()}
            </span>
          );
        })}
      </div>
      {complete ? (
        <div className="learn-game-sounds">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => speakInstruction(task.word.toLowerCase(), 'en')}
          >
            {tUi('games.word.playWord')}
          </button>
          <button type="button" className="learn-btn" onClick={onContinue}>
            {tUi('games.continue')}
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            aria-label={tUiDigits('games.word.hearSound', { part: step + 1 })}
            onClick={() => speakInstruction(letters[step].toLowerCase(), 'en')}
          >
            {tUiDigits('games.word.hearSound', { part: step + 1 })}
          </button>
          <div className="learn-word-tiles">
            {tileOrder.map((index) => {
              const tile = task.tiles[index];
              return (
                <button
                  key={`${tile}-${index}`}
                  type="button"
                  className="learn-choice is-letter"
                  disabled={usedTiles.has(index)}
                  aria-label={tUi('games.word.chooseLetter', { letter: tile })}
                  onClick={() => chooseTile(index)}
                >
                  {tile.toUpperCase()}
                </button>
              );
            })}
          </div>
        </>
      )}
      {message ? (
        <p className={`learn-game-message ${messageType === 'success' ? 'is-success' : ''}`.trim()} role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

interface InteractiveTaskProps {
  task: Exclude<GameTask, { stage: 'worked' }>;
  tUi: (key: string, params?: Record<string, string | number>) => string;
  tUiDigits: (key: string, params?: Record<string, string | number>) => string;
  onSuccess: (attempts: number, startedAt: number) => void;
  onContinue: () => void;
}

function InteractiveTask({ task, tUi, tUiDigits, onSuccess, onContinue }: InteractiveTaskProps) {
  const startedAt = useMemo(() => Date.now(), [task.id]);
  if (task.kind === 'pack') {
    return <PackOrderInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'finish') {
    return <FinishOrderInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'shape') {
    return <ShapeHuntInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'pattern') {
    return <FinishPatternInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'math') {
    return <NumberChallengeInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'number-line') {
    return <NumberLineInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'color') {
    return <ColorMatchInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'pairs') {
    return <PairMatchInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  if (task.kind === 'picture') {
    return <PictureChoiceInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
  }
  return <BuildWordInteraction task={task} tUi={tUi} tUiDigits={tUiDigits} onSuccess={onSuccess} onContinue={onContinue} startedAt={startedAt} />;
}

interface InteractionProps<T extends GameTask> {
  task: T;
  tUi: (key: string, params?: Record<string, string | number>) => string;
  tUiDigits: (key: string, params?: Record<string, string | number>) => string;
  onSuccess: (attempts: number, startedAt: number) => void;
  onContinue: () => void;
  startedAt: number;
}

function PackOrderInteraction({
  task,
  tUi,
  tUiDigits,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<PackOrderTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const inventoryCount = Math.max(task.quantity + 2, 5);
  const [basket, setBasket] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const items = Array.from({ length: inventoryCount }, (_, index) => index);

  function checkBasket() {
    if (solved) return;
    if (basket.length === task.quantity) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    const retryText = tUi('games.pack.mismatch');
    setMessage(retryText);
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-game-items" role="group" aria-label={tUi('games.pack.available')}>
        {items.filter((index) => !basket.includes(index)).map((index) => (
          <button
            key={index}
            type="button"
            className="learn-game-object"
            aria-label={tUiDigits('games.pack.moveAria', { item: index + 1 })}
            onClick={() => {
              if (solved) return;
              setMessage('');
              setBasket((current) => [...current, index]);
            }}
          >
            {task.itemEmoji}
          </button>
        ))}
      </div>
      <div className="learn-game-basket" role="group" aria-label={tUi('games.pack.basket')}>
        {basket.map((index, position) => (
          <button
            key={index}
            type="button"
            className="learn-game-object is-in-basket"
            aria-label={tUiDigits('games.pack.removeAria', { item: position + 1 })}
            onClick={() => {
              if (solved) return;
              setMessage('');
              setBasket((current) => current.filter((item) => item !== index));
            }}
          >
            {task.itemEmoji}
          </button>
        ))}
        {basket.length === 0 ? <span className="learn-subtitle">{tUi('games.pack.basketEmpty')}</span> : null}
      </div>
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.pack.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.pack.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
          <button type="button" className="learn-btn" onClick={checkBasket}>{tUi('games.check')}</button>
        </div>
      )}
    </div>
  );
}

function FinishOrderInteraction({
  task,
  tUi,
  tUiDigits,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<FinishOrderTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const [added, setAdded] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const missing = task.total - task.ready;

  function checkOrder() {
    if (solved) return;
    if (added.length === missing) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.finish.mismatch'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-game-tray" role="group" aria-label={tUiDigits('games.finish.ready', { count: task.ready })}>
        {Array.from({ length: task.ready }, (_, index) => (
          <span key={index} className="learn-game-object is-ready" aria-hidden="true">{task.itemEmoji}</span>
        ))}
      </div>
      <p className="learn-subtitle">{tUi('games.finish.addSome')}</p>
      <div className="learn-game-tray" role="group" aria-label={tUiDigits('games.finish.added', { count: added.length })}>
        {added.map((item) => (
          <button
            key={item}
            type="button"
            className="learn-game-object is-added"
            aria-label={tUiDigits('games.finish.removeAria', { item: added.indexOf(item) + 1 })}
            onClick={() => {
              if (solved) return;
              setMessage('');
              setAdded((current) => current.filter((entry) => entry !== item));
            }}
          >
            {task.itemEmoji}
          </button>
        ))}
      </div>
      <div className="learn-number-line" role="group" aria-label={tUi('games.finish.addItems')}>
        {Array.from({ length: missing + 1 }, (_, index) => index).map((item) => (
          <button
            key={item}
            type="button"
            className="learn-number-line-tick"
            disabled={added.includes(item)}
            aria-label={tUiDigits('games.finish.addAria', { item: item + 1 })}
            onClick={() => {
              if (solved) return;
              setMessage('');
              setAdded((current) => [...current, item]);
            }}
          >
            {task.itemEmoji}
          </button>
        ))}
      </div>
      {hintVisible ? (
        <p className="learn-game-hint" role="status">
          {tUiDigits('games.finish.hint', { ready: task.ready, total: task.total })}
        </p>
      ) : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUiDigits('games.finish.hint', { ready: task.ready, total: task.total }));
            }}
          >
            {tUi('games.hint')}
          </button>
          <button type="button" className="learn-btn" onClick={checkOrder}>{tUi('games.check')}</button>
        </div>
      )}
    </div>
  );
}

function ShapeHuntInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<ShapeHuntTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const targetId = task.content.targetId;
  const target = task.content.shapes.find((shape) => shape.id === targetId);
  if (!target) throw new Error(`Shape source has no target: ${task.source.id}`);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);

  function chooseShape(shapeId: string) {
    if (solved) return;
    setSelectedId(shapeId);
    setMessage('');
    if (shapeId === targetId) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.shape.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-shape-grid" role="group" aria-label={tUi('games.shape.choices')}>
        {task.content.shapes.map((shape) => {
          const stateClass = selectedId === shape.id
            ? shape.id === targetId ? 'is-correct' : 'is-wrong'
            : '';
          return (
            <button
              key={shape.id}
              type="button"
              className={`learn-shape-choice ${stateClass}`.trim()}
              aria-label={shape.label}
              aria-pressed={selectedId === shape.id}
              disabled={solved}
              onClick={() => chooseShape(shape.id)}
            >
              <span className={`learn-shape learn-shape-${shape.kind}`} aria-hidden="true" />
              <span className="learn-shape-label">{shape.label}</span>
            </button>
          );
        })}
      </div>
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.shape.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.shape.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
        </div>
      )}
    </div>
  );
}

function FinishPatternInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<FinishPatternTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);

  function chooseOption(choiceId: string, correct: boolean) {
    if (solved) return;
    setSelectedId(choiceId);
    setMessage('');
    if (correct) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.pattern.tryAgain'));
    speakTryAgain();
  }

  const completedChoice = solved
    ? task.content.choices.find((choice) => choice.id === selectedId)
    : undefined;

  return (
    <div className="learn-game-interaction">
      <div className="learn-game-pattern" role="img" aria-label={task.source.instruction}>
        {task.content.items.map((item, index) => (
          <span
            key={index}
            className={`learn-game-pattern-item ${item === '?' && !solved ? 'is-missing' : ''}`.trim()}
          >
            {item === '?' && completedChoice ? completedChoice.label : item}
          </span>
        ))}
      </div>
      {!solved ? (
        <div className="learn-game-pattern-choices">
          {task.content.choices.map((choice) => {
            const stateClass = selectedId === choice.id
              ? choice.correct ? 'is-correct' : 'is-wrong'
              : '';
            return (
              <button
                key={choice.id}
                type="button"
                className={`learn-choice ${stateClass}`.trim()}
                aria-label={choice.label}
                aria-pressed={selectedId === choice.id}
                onClick={() => chooseOption(choice.id, choice.correct)}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      ) : null}
      {hintVisible && !solved ? <p className="learn-game-hint" role="status">{tUi('games.pattern.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.pattern.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
        </div>
      )}
    </div>
  );
}

function NumberChallengeInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<NumberChallengeTask>) {
  const { speakSuccess, speakTryAgain } = useLearnAudio();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);

  function chooseOption(choiceId: string, correct: boolean) {
    if (solved) return;
    setSelectedId(choiceId);
    setMessage('');
    if (correct) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.math.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      {task.content.multiplicationQuestion ? (
        <MultiplicationArrayVisual
          groups={task.content.multiplicationQuestion.groups}
          itemsPerGroup={task.content.multiplicationQuestion.itemsPerGroup}
          model={
            task.source.skill === 'multiplication-partial-products'
              ? 'area-model'
              : task.source.skill === 'multiplication-equal-groups'
                ? 'groups'
                : 'array'
          }
        />
      ) : null}
      {task.content.mathModelQuestion ? (
        <MathModelVisual model={task.content.mathModelQuestion} showAnswerLabels={false} />
      ) : null}
      <div className="learn-choices" role="group" aria-label={tUi('games.math.choices')}>
        {task.content.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className={`learn-choice ${selectedId === choice.id ? choice.correct ? 'is-correct' : 'is-wrong' : ''}`.trim()}
            aria-pressed={selectedId === choice.id}
            disabled={solved}
            onClick={() => chooseOption(choice.id, choice.correct)}
          >
            {choice.label}
          </button>
        ))}
      </div>
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : null}
    </div>
  );
}

function NumberLineInteraction({
  task,
  tUi,
  tUiDigits,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<NumberLineTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const numbers = Array.from(
    { length: task.content.max - task.content.min + 1 },
    (_, index) => task.content.min + index,
  );

  function chooseNumber(value: number) {
    if (solved) return;
    setSelectedValue(value);
    setMessage('');
    if (value === task.content.target) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.number-line.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-number-line-scroll">
        <div
          className="learn-number-line learn-number-answer-line"
          role="group"
          aria-label={tUiDigits('games.number-line.range', {
            min: task.content.min,
            max: task.content.max,
          })}
        >
          {numbers.map((value) => (
            <button
              key={value}
              type="button"
              className={`learn-number-line-tick ${
                selectedValue === value ? value === task.content.target ? 'is-correct' : 'is-wrong' : ''
              }`.trim()}
              aria-label={tUiDigits('games.number-line.number', { value })}
              aria-pressed={selectedValue === value}
              disabled={solved}
              onClick={() => chooseNumber(value)}
            >
              {tUiDigits('games.number-line.value', { value })}
            </button>
          ))}
        </div>
      </div>
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.number-line.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.number-line.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
        </div>
      )}
    </div>
  );
}

function ColorMatchInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<ColorMatchTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const targetId = task.content.targetId;
  const target = task.content.swatches.find((swatch) => swatch.id === targetId);
  if (!target) throw new Error(`Color source has no target: ${task.source.id}`);

  function chooseColor(swatchId: string) {
    if (solved) return;
    setSelectedId(swatchId);
    setMessage('');
    if (swatchId === targetId) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.color.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-color-grid" role="group" aria-label={tUi('games.color.choices')}>
        {task.content.swatches.map((swatch) => {
          const stateClass = selectedId === swatch.id
            ? swatch.id === target.id ? 'is-correct' : 'is-wrong'
            : '';
          return (
            <button
              key={swatch.id}
              type="button"
              className={`learn-color-swatch ${stateClass}`.trim()}
              style={{ backgroundColor: swatch.color }}
              aria-label={swatch.label}
              aria-pressed={selectedId === swatch.id}
              disabled={solved}
              onClick={() => chooseColor(swatch.id)}
            />
          );
        })}
      </div>
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.color.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.color.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
        </div>
      )}
    </div>
  );
}

function PairMatchInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<PairMatchTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const [selection, setSelection] = useState<{ side: 'left' | 'right'; value: string } | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [matchedRights, setMatchedRights] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const rightItems = useMemo(
    () => shuffleGameItems(task.content.pairs.map((pair) => pair.right)),
    [task.id, task.content.pairs],
  );

  function choosePairItem(side: 'left' | 'right', value: string) {
    if (solved) return;
    setMessage('');
    if (side === 'left' && matchedLefts.includes(value)) return;
    if (side === 'right' && matchedRights.includes(value)) return;
    if (!selection || selection.side === side) {
      setSelection({ side, value });
      return;
    }

    const left = selection.side === 'left' ? selection.value : value;
    const right = selection.side === 'right' ? selection.value : value;
    const pair = task.content.pairs.find((candidate) => candidate.left === left);
    if (pair?.right === right) {
      const nextMatchedRights = [...matchedRights, right];
      setMatchedLefts((current) => [...current, left]);
      setMatchedRights(nextMatchedRights);
      setSelection(null);
      if (nextMatchedRights.length === task.content.pairs.length) {
        setSolved(true);
        speakSuccess();
        onSuccess(attempts + 1, startedAt);
      }
      return;
    }

    setSelection(null);
    setAttempts((count) => count + 1);
    setMessage(tUi('games.pairs.tryAgain'));
    speakTryAgain();
  }

  function itemClass(side: 'left' | 'right', value: string) {
    const matched = side === 'left' ? matchedLefts.includes(value) : matchedRights.includes(value);
    const selected = selection?.side === side && selection.value === value;
    return `learn-match-item ${matched ? 'is-correct' : selected ? 'is-selected' : ''}`.trim();
  }

  return (
    <div className="learn-game-interaction">
      <p className="learn-match-hint">{tUi('games.pairs.hint')}</p>
      <div className="learn-match-board" role="group" aria-label={tUi('games.pairs.board')}>
        <div className="learn-match-column">
          {task.content.pairs.map((pair) => (
            <button
              key={`left-${pair.id}`}
              type="button"
              className={itemClass('left', pair.left)}
              aria-label={tUi('matching.item', { value: pair.left })}
              aria-pressed={selection?.side === 'left' && selection.value === pair.left}
              onClick={() => choosePairItem('left', pair.left)}
              disabled={solved || matchedLefts.includes(pair.left)}
            >
              {pair.left}
            </button>
          ))}
        </div>
        <div className="learn-match-column">
          {rightItems.map((value) => (
            <button
              key={`right-${value}`}
              type="button"
              className={itemClass('right', value)}
              aria-label={tUi('matching.option', { value })}
              aria-pressed={selection?.side === 'right' && selection.value === value}
              onClick={() => choosePairItem('right', value)}
              disabled={solved || matchedRights.includes(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.pairs.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.pairs.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
        </div>
      )}
    </div>
  );
}

function PictureChoiceInteraction({
  task,
  tUi,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<PictureChoiceTask>) {
  const { speakSuccess, speakTryAgain } = useLearnAudio();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);

  function choosePicture(choiceId: string, correct: boolean) {
    if (solved) return;
    setSelectedId(choiceId);
    setMessage('');
    if (correct) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.picture.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-image-grid" role="group" aria-label={tUi('games.picture.choices')}>
        {task.content.choices.map((choice) => {
          const stateClass = selectedId === choice.id
            ? choice.correct ? 'is-correct' : 'is-wrong'
            : '';
          return (
            <button
              key={choice.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={choice.label}
              aria-pressed={selectedId === choice.id}
              disabled={solved}
              onClick={() => choosePicture(choice.id, choice.correct)}
            >
              <GamePicture choice={choice} />
              {task.content.showChoiceLabels ? (
                <span className="learn-image-choice-label">{choice.label}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : null}
    </div>
  );
}

function BuildWordInteraction({
  task,
  tUi,
  tUiDigits,
  onSuccess,
  onContinue,
  startedAt,
}: InteractionProps<BuildWordTask>) {
  const { speakInstruction, speakSuccess, speakTryAgain } = useLearnAudio();
  const initialSlots = useMemo(() => {
    const available = new Set(task.tiles.map((_, index) => index));
    return (task.startLetters ?? []).map((letter) => {
      const tileIndex = task.tiles.findIndex(
        (candidate, index) => available.has(index) && candidate.toUpperCase() === letter,
      );
      if (tileIndex < 0) throw new Error(`Word game is missing the starting tile ${letter}.`);
      available.delete(tileIndex);
      return tileIndex;
    }).concat(Array(Math.max(0, task.word.length - (task.startLetters?.length ?? 0))).fill(-1));
  }, [task]);
  const [slots, setSlots] = useState<number[]>(initialSlots);
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const used = new Set(slots.filter((index) => index >= 0));
  const builtWord = slots.map((index) => index >= 0 ? task.tiles[index].toUpperCase() : '').join('');
  const segments = task.word.toLowerCase().split('');

  function addTile(tileIndex: number) {
    if (solved) return;
    if (used.has(tileIndex)) return;
    const emptyIndex = slots.findIndex((index) => index < 0);
    if (emptyIndex < 0) return;
    setMessage('');
    setSlots((current) => current.map((index, slot) => slot === emptyIndex ? tileIndex : index));
  }

  function checkWord() {
    if (solved) return;
    if (slots.some((index) => index < 0)) {
      const fillText = tUi('games.word.fillSlots');
      setMessage(fillText);
      speakInstruction(fillText);
      return;
    }
    if (builtWord === task.word) {
      setSolved(true);
      speakSuccess();
      onSuccess(attempts + 1, startedAt);
      return;
    }
    setAttempts((count) => count + 1);
    setMessage(tUi('games.word.tryAgain'));
    speakTryAgain();
  }

  return (
    <div className="learn-game-interaction">
      <div className="learn-game-sounds" role="group" aria-label={tUi('games.word.soundCue')}>
        {segments.map((segment, index) => (
          <button
            key={`${segment}-${index}`}
            type="button"
            className="learn-btn learn-btn-secondary"
            aria-label={tUiDigits('games.word.soundPart', { part: index + 1, total: segments.length })}
            onClick={() => speakInstruction(segment, 'en')}
          >
            {segment.toUpperCase()}
          </button>
        ))}
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => speakInstruction(task.word.toLowerCase(), 'en')}
        >
          {tUi('games.word.playWord')}
        </button>
      </div>
      <div className="learn-word-slots" role="group" aria-label={tUi('games.word.slots')}>
        {slots.map((tileIndex, index) => (
          <button
            key={index}
            type="button"
            className="learn-word-slot learn-game-word-slot"
            disabled={tileIndex < 0 || solved}
            aria-label={
              tileIndex < 0
                ? tUiDigits('games.word.emptySlot', { slot: index + 1 })
                : tUiDigits('games.word.removeLetter', { letter: task.tiles[tileIndex], slot: index + 1 })
            }
            onClick={() => {
              if (solved) return;
              if (tileIndex >= 0) {
                setMessage('');
                setSlots((current) => current.map((value, slot) => slot === index ? -1 : value));
              }
            }}
          >
            {tileIndex < 0 ? '·' : task.tiles[tileIndex].toUpperCase()}
          </button>
        ))}
      </div>
      <div className="learn-word-tiles">
        {task.tiles.map((tile, index) => (
          <button
            key={`${tile}-${index}`}
            type="button"
            className="learn-choice is-letter"
            disabled={used.has(index)}
            aria-label={tUi('games.word.chooseLetter', { letter: tile })}
            onClick={() => addTile(index)}
          >
            {tile.toUpperCase()}
          </button>
        ))}
      </div>
      {task.startLetters ? (
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => {
            if (solved) return;
            setMessage('');
            setSlots(Array(task.word.length).fill(-1));
          }}
        >
          {tUi('games.word.startOver')}
        </button>
      ) : null}
      {hintVisible ? <p className="learn-game-hint" role="status">{tUi('games.word.hint')}</p> : null}
      {message ? <p className="learn-game-message" role="status">{message}</p> : null}
      {solved ? <SuccessContinue tUi={tUi} onContinue={onContinue} /> : (
        <div className="learn-activity-actions">
          <button
            type="button"
            className="learn-btn learn-btn-secondary"
            onClick={() => {
              setHintVisible(true);
              speakInstruction(tUi('games.word.hint'));
            }}
          >
            {tUi('games.hint')}
          </button>
          <button type="button" className="learn-btn" onClick={checkWord}>{tUi('games.check')}</button>
        </div>
      )}
      <span className="sr-only" lang="en">{builtWord}</span>
    </div>
  );
}

function SuccessContinue({
  tUi,
  onContinue,
}: {
  tUi: (key: string) => string;
  onContinue: () => void;
}) {
  return (
    <div className="learn-game-success" role="status" aria-live="polite">
      <p className="learn-feedback is-correct">🎉 {tUi('feedback.great')}</p>
      <button type="button" className="learn-btn" onClick={onContinue}>{tUi('games.continue')}</button>
    </div>
  );
}
