import { useEffect, useMemo, useState } from 'react';
import type {
  Activity,
  AdditionContent,
  PatternCompleteContent,
  ShapeSelectionContent,
  WordBuildContent,
} from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { AudioControls } from '../components/AudioControls';
import { levelLabelKey, type LevelId } from '../curriculum/levels';
import { ensureActivitiesLoaded, getActivities } from '../curriculum/activities';
import type { LearnLanguage } from '../i18n/types';
import type { ActivityAttemptInput, ActivityResult } from '../storage/types';
import {
  getShortGameProgress,
  nextFinishOrderTarget,
  nextPackOrderTarget,
  selectFreshSourceId,
  selectFreshWordId,
  SHORT_GAME_PRESETS,
  type ShortGameId,
} from './short-games';

type GameStage = 'worked' | 'practice' | 'fresh';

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

type GameTask = PackOrderTask | FinishOrderTask | BuildWordTask | ShapeHuntTask | FinishPatternTask;

const GAME_EMOJI: Record<ShortGameId, string> = {
  'pack-order': '🧺',
  'finish-order': '🥤',
  'build-word': '🔤',
  'shape-hunt': '🔺',
  'finish-pattern': '🧩',
};

interface ShortGamesScreenProps {
  language: LearnLanguage;
  results: ActivityResult[];
  canRecordProgress: boolean;
  onRecordAttempt: (input: ActivityAttemptInput) => void;
  onBack: () => void;
}

function findActivity(activities: Activity[], id: string): Activity {
  const activity = activities.find((candidate) => candidate.id === id);
  if (!activity) throw new Error(`Short-game source activity not found: ${id}`);
  return activity;
}

function findWordActivity(activities: Activity[], id: string): Activity & { type: 'WORD_BUILD' } {
  const activity = findActivity(activities, id);
  if (activity.type !== 'WORD_BUILD') {
    throw new Error(`Short-game source activity must build a word: ${id}`);
  }
  return activity;
}

function findCountingActivity(activities: Activity[], quantity: number): Activity & { type: 'COUNTING' } {
  const activity = activities.find(
    (candidate) => candidate.type === 'COUNTING' && candidate.content.count === quantity,
  );
  if (!activity || activity.type !== 'COUNTING') {
    throw new Error(`Short-game counting source not found for quantity ${quantity}`);
  }
  return activity;
}

function findShapeActivity(activities: Activity[], id: string): Activity & { type: 'SHAPE_SELECTION' } {
  const activity = findActivity(activities, id);
  if (activity.type !== 'SHAPE_SELECTION') {
    throw new Error(`Short-game source must select a shape: ${id}`);
  }
  return activity;
}

function findPatternActivity(activities: Activity[], id: string): Activity & { type: 'PATTERN_COMPLETE' } {
  const activity = findActivity(activities, id);
  if (activity.type !== 'PATTERN_COMPLETE') {
    throw new Error(`Short-game source must complete a pattern: ${id}`);
  }
  return activity;
}

function findMissingAddendActivity(
  activities: Activity[],
  total: number,
  ready: number,
): Activity & { type: 'ADDITION' } {
  const activity = activities.find(
    (candidate) =>
      candidate.type === 'ADDITION' &&
      candidate.content.mode === 'missing-addend' &&
      candidate.content.sum === total &&
      candidate.content.leftCount === ready,
  );
  if (!activity || activity.type !== 'ADDITION') {
    throw new Error(`Short-game number-bond source not found for ${ready} to ${total}`);
  }
  return activity;
}

function makeTask(
  id: string,
  source: Activity,
  level: LevelId,
  stage: GameStage,
): GameTaskBase {
  return {
    id,
    source,
    subjectId: source.subjectId,
    skill: source.skill,
    difficulty: source.difficulty,
    level,
    stage,
  };
}

function gameTaskId(game: ShortGameId, revision: number, stage: GameStage, variant: string): string {
  return `game-${game}-v${revision}-${stage}-${variant}`;
}

export function buildGameTasks(
  gameId: ShortGameId,
  revision: number,
  activities: Activity[],
  results: ActivityResult[],
): GameTask[] {
  if (gameId === 'pack-order') {
    const sampleSource = findCountingActivity(activities, 2);
    const practiceSource = findCountingActivity(activities, 4);
    const quantity = nextPackOrderTarget(results);
    const freshSource = findCountingActivity(activities, quantity);
    return [
      {
        ...makeTask(gameTaskId(gameId, revision, 'worked', 'two-apples'), sampleSource, 'nursery', 'worked'),
        kind: 'pack',
        quantity: 2,
        itemEmoji: '🍎',
        itemLabelKey: 'games.item.apples',
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'practice', 'four-apples'), practiceSource, 'nursery', 'practice'),
        kind: 'pack',
        quantity: 4,
        itemEmoji: '🍎',
        itemLabelKey: 'games.item.apples',
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'fresh', `${quantity}-spoons`), freshSource, 'nursery', 'fresh'),
        kind: 'pack',
        quantity,
        itemEmoji: '🥄',
        itemLabelKey: 'games.item.spoons',
      },
    ];
  }

  if (gameId === 'finish-order') {
    const sampleSource = findMissingAddendActivity(activities, 5, 2);
    const practiceSource = findMissingAddendActivity(activities, 6, 4);
    const total = nextFinishOrderTarget(results);
    const ready = 5;
    const freshSource = findMissingAddendActivity(activities, total, ready);
    return [
      {
        ...makeTask(gameTaskId(gameId, revision, 'worked', 'five-plates'), sampleSource, 'skg', 'worked'),
        kind: 'finish',
        total: 5,
        ready: 2,
        itemEmoji: '🍽️',
        itemLabelKey: 'games.item.plates',
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'practice', 'six-cups'), practiceSource, 'skg', 'practice'),
        kind: 'finish',
        total: 6,
        ready: 4,
        itemEmoji: '🥤',
        itemLabelKey: 'games.item.cups',
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'fresh', `${total}-brushes`), freshSource, 'skg', 'fresh'),
        kind: 'finish',
        total,
        ready,
        itemEmoji: '🪥',
        itemLabelKey: 'games.item.brushes',
      },
    ];
  }

  if (gameId === 'shape-hunt') {
    const sampleSource = findShapeActivity(activities, 'shapes-find-circle');
    const practiceSource = findShapeActivity(activities, 'shapes-find-square');
    const freshSourceId = selectFreshSourceId(
      gameId,
      ['shapes-find-triangle', 'shapes-find-rectangle', 'shapes-find-oval'],
      results,
    );
    const freshSource = findShapeActivity(activities, freshSourceId);
    return [
      {
        ...makeTask(gameTaskId(gameId, revision, 'worked', 'circle'), sampleSource, 'nursery', 'worked'),
        kind: 'shape',
        content: sampleSource.content,
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'practice', 'square'), practiceSource, 'nursery', 'practice'),
        kind: 'shape',
        content: practiceSource.content,
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'fresh', freshSource.id), freshSource, 'nursery', 'fresh'),
        kind: 'shape',
        content: freshSource.content,
      },
    ];
  }

  if (gameId === 'finish-pattern') {
    const sampleSource = findPatternActivity(activities, 'jkg-patterns-ab-red-blue-1');
    const practiceSource = findPatternActivity(activities, 'jkg-patterns-ab-circle-square-2');
    const freshSourceId = selectFreshSourceId(
      gameId,
      [
        'jkg-patterns-aab-star-3',
        'jkg-patterns-abc-colors-4',
        'jkg-patterns-grow-plant-5',
      ],
      results,
    );
    const freshSource = findPatternActivity(activities, freshSourceId);
    return [
      {
        ...makeTask(gameTaskId(gameId, revision, 'worked', 'red-blue'), sampleSource, 'jkg', 'worked'),
        kind: 'pattern',
        content: sampleSource.content,
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'practice', 'circle-square'), practiceSource, 'jkg', 'practice'),
        kind: 'pattern',
        content: practiceSource.content,
      },
      {
        ...makeTask(gameTaskId(gameId, revision, 'fresh', freshSource.id), freshSource, 'jkg', 'fresh'),
        kind: 'pattern',
        content: freshSource.content,
      },
    ];
  }

  if (gameId !== 'build-word') {
    throw new Error(`Unsupported short game: ${gameId}`);
  }

  const mapSource = findWordActivity(activities, 'jkg-words-build-map');
  const matSource = findWordActivity(activities, 'jkg-words-build-mat');
  const wordSources = activities.filter(
    (activity): activity is Activity & { type: 'WORD_BUILD' } => activity.type === 'WORD_BUILD',
  );
  const selectedFreshId = selectFreshWordId(
    wordSources.map((activity) => activity.id),
    results,
  );
  const freshSource = findWordActivity(activities, selectedFreshId);
  const matContent: WordBuildContent = matSource.content;
  const freshContent: WordBuildContent = freshSource.content;
  return [
    {
      ...makeTask(gameTaskId(gameId, revision, 'worked', 'map'), mapSource, 'jkg', 'worked'),
      kind: 'word',
      word: mapSource.content.word,
      tiles: mapSource.content.tiles.map((tile) => tile.letter),
    },
    {
      ...makeTask(gameTaskId(gameId, revision, 'practice', 'mat'), matSource, 'jkg', 'practice'),
      kind: 'word',
      word: matContent.word,
      tiles: matContent.tiles.map((tile) => tile.letter),
      startLetters: ['M', 'A', 'P'],
    },
    {
      ...makeTask(gameTaskId(gameId, revision, 'fresh', freshSource.id), freshSource, 'jkg', 'fresh'),
      kind: 'word',
      word: freshContent.word,
      tiles: freshContent.tiles.map((tile) => tile.letter),
    },
  ];
}

function sourceAddition(task: FinishOrderTask): AdditionContent {
  if (task.source.type !== 'ADDITION') throw new Error('Finish-order task requires number-bond content.');
  return task.source.content;
}

export function ShortGamesScreen({
  language,
  results,
  canRecordProgress,
  onRecordAttempt,
  onBack,
}: ShortGamesScreenProps) {
  const { tUi, tUiDigits } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [mode, setMode] = useState<'catalog' | 'loading' | 'round' | 'done'>('catalog');
  const [selectedGame, setSelectedGame] = useState<ShortGameId | null>(null);
  const [tasks, setTasks] = useState<GameTask[]>([]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const currentTask = tasks[taskIndex];
  const spokenInstruction = currentTask
    ? getSpokenTaskInstruction(currentTask, tUi, tUiDigits)
    : '';

  useEffect(() => {
    if (mode === 'round' && spokenInstruction) {
      speakInstruction(spokenInstruction, language);
    }
  }, [currentTask?.id, language, mode, speakInstruction, spokenInstruction]);

  async function startGame(gameId: ShortGameId) {
    const preset = SHORT_GAME_PRESETS.find((candidate) => candidate.id === gameId);
    if (!preset) throw new Error(`Unknown short game: ${gameId}`);
    setMode('loading');
    setLoadError(null);
    const contentLanguage = preset.contentLanguage === 'selected' ? language : preset.contentLanguage;
    try {
      await ensureActivitiesLoaded(preset.level, contentLanguage);
    } catch (error) {
      console.error('Failed to load short-game content', error);
      setLoadError(tUi('games.loadError'));
      setMode('catalog');
      return;
    }
    const nextTasks = buildGameTasks(
      gameId,
      preset.revision,
      getActivities(preset.level, contentLanguage),
      results,
    );
    if (nextTasks.some((task) => task.level !== preset.level || task.skill !== preset.skill)) {
      throw new Error(`Short-game preset ${gameId} does not match its class and skill.`);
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
          {SHORT_GAME_PRESETS.map((preset) => {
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
                <span className="learn-subtitle">{tUi(levelLabelKey(preset.level))}</span>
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
    const addition = sourceAddition(task);
    if (addition.sum === undefined || addition.leftCount === undefined) {
      throw new Error('Finish-order source must include a total and a ready quantity.');
    }
    const missing = addition.sum - addition.leftCount;
    return `${prompt} ${tUiDigits('games.finish.worked', {
      ready: task.ready,
      added: missing,
      total: task.total,
    })}`;
  }
  if (task.kind === 'word') {
    return `${prompt} ${tUiDigits('games.word.worked', { word: task.word })}`;
  }
  return `${prompt} ${tUi(task.kind === 'shape' ? 'games.shape.worked' : 'games.pattern.worked')}`;
}

interface WorkedExampleProps {
  task: GameTask;
  onContinue: () => void;
}

function WorkedExample({ task, onContinue }: WorkedExampleProps) {
  const { tUi, tUiDigits } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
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
    const addition = sourceAddition(task);
    if (addition.sum === undefined || addition.leftCount === undefined) {
      throw new Error('Finish-order source must include a total and a ready quantity.');
    }
    const missing = addition.sum - addition.leftCount;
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
  throw new Error('Unsupported worked-example task.');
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
  const target = task.content.shapes.find((shape) => shape.id === task.content.targetId);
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
    if (shapeId === target.id) {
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
            ? shape.id === target.id ? 'is-correct' : 'is-wrong'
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
