import { useMemo, useState, type ReactNode } from 'react';
import type { PlaceValueSimulation as SimulationConfig } from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { PlaceValueSimulation } from './PlaceValueSimulation';

type NumberLineStep =
  | { kind: 'start'; current: number }
  | { kind: 'jump'; from: number; to: number; amount: number }
  | { kind: 'complete'; current: number };

type TenFrameStep = 'start' | 'combine' | 'makeTen' | 'exchange' | 'subtract' | 'complete';

export function buildNumberLineSteps(config: SimulationConfig): NumberLineStep[] {
  const answer = getAnswer(config);
  const direction = config.operation === 'addition' ? 1 : -1;
  const jumps = config.right >= 10
    ? [Math.floor(config.right / 10) * 10, config.right % 10].filter((jump) => jump > 0)
    : config.right > 0
      ? [config.right]
      : [];
  const steps: NumberLineStep[] = [{ kind: 'start', current: config.left }];
  let current = config.left;
  for (const amount of jumps) {
    const from = current;
    current += direction * amount;
    steps.push({ kind: 'jump', from, to: current, amount });
  }
  steps.push({ kind: 'complete', current: answer });
  return steps;
}

export function buildTenFrameSteps(config: SimulationConfig): TenFrameStep[] {
  if (config.operation === 'addition') {
    const total = config.left + config.right;
    return ['start', 'combine', ...(total >= 10 ? ['makeTen' as const] : []), 'complete'];
  }
  const needsExchange = config.left % 10 < config.right % 10 && config.left >= 10;
  return ['start', ...(needsExchange ? ['exchange' as const] : []), 'subtract', 'complete'];
}

export function ConceptMathSimulation({ config }: { config: SimulationConfig }) {
  switch (config.model) {
    case 'objects':
      return <ObjectGroupsSimulation config={config} />;
    case 'number-line':
      return <NumberLineSimulation config={config} />;
    case 'ten-frame':
      return <TenFrameSimulation config={config} />;
    case 'place-value':
      return <PlaceValueSimulation config={config} />;
  }
}

function ObjectGroupsSimulation({ config }: { config: SimulationConfig }) {
  const { tUiDigits, language } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [stepIndex, setStepIndex] = useState(0);
  const steps = ['start', 'action', 'complete'] as const;
  const step = steps[stepIndex];
  if (!step) throw new Error('Object-groups simulation step is missing.');
  const answer = getAnswer(config);
  const explanationKey = config.operation === 'addition'
    ? `concepts.sim.objects.add${step === 'action' ? 'Join' : capitalize(step)}`
    : `concepts.sim.objects.subtract${step === 'action' ? 'Take' : capitalize(step)}`;
  const explanation = tUiDigits(explanationKey, {
    left: config.left,
    right: config.right,
    answer,
  });
  const icon = config.itemEmoji ?? '🔵';

  function moveTo(index: number) {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    setStepIndex(bounded);
    const target = steps[bounded];
    if (!target) return;
    const key = config.operation === 'addition'
      ? `concepts.sim.objects.add${target === 'action' ? 'Join' : capitalize(target)}`
      : `concepts.sim.objects.subtract${target === 'action' ? 'Take' : capitalize(target)}`;
    speakInstruction(tUiDigits(key, { left: config.left, right: config.right, answer }), language);
  }

  return (
    <SimulationFrame
      titleKey="concepts.sim.objectsTitle"
      hintKey="concepts.sim.objectsHint"
      stepIndex={stepIndex}
      total={steps.length}
      explanation={explanation}
      isComplete={step === 'complete'}
      onMove={moveTo}
    >
      <div className="learn-concept-object-board" role="img" aria-label={explanation}>
        {config.operation === 'addition' && step === 'action' ? (
          <>
            <ObjectGroup count={config.left} emoji={icon} />
            <span className="learn-concept-math-symbol" aria-hidden="true">+</span>
            <ObjectGroup count={config.right} emoji={icon} />
          </>
        ) : config.operation === 'subtraction' && step === 'action' ? (
          <ObjectGroup
            count={config.left}
            emoji={icon}
            crossedOutFrom={answer}
          />
        ) : (
          <ObjectGroup count={step === 'complete' ? answer : config.left} emoji={icon} />
        )}
      </div>
    </SimulationFrame>
  );
}

function ObjectGroup({
  count,
  emoji,
  crossedOutFrom = count,
}: {
  count: number;
  emoji: string;
  crossedOutFrom?: number;
}) {
  return (
    <span className="learn-concept-object-group" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span
          className={`learn-concept-object ${index >= crossedOutFrom ? 'is-crossed-out' : ''}`.trim()}
          key={index}
        >
          {emoji}
        </span>
      ))}
    </span>
  );
}

function NumberLineSimulation({ config }: { config: SimulationConfig }) {
  const { tUi, tUiDigits, language } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [stepIndex, setStepIndex] = useState(0);
  const steps = useMemo(() => buildNumberLineSteps(config), [config]);
  const step = steps[stepIndex];
  if (!step) throw new Error('Number-line simulation step is missing.');
  const answer = getAnswer(config);
  const rangeStart = Math.max(0, Math.floor(Math.min(config.left, answer) / 10) * 10 - 10);
  const rangeEnd = Math.min(100, Math.ceil(Math.max(config.left, answer) / 10) * 10 + 10);
  const range = Math.max(10, rangeEnd - rangeStart);
  const position = (value: number) => ((value - rangeStart) / range) * 100;
  const explanation = getNumberLineExplanation(step, config, answer, tUiDigits);

  function moveTo(index: number) {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    setStepIndex(bounded);
    const target = steps[bounded];
    if (target) speakInstruction(getNumberLineExplanation(target, config, answer, tUiDigits), language);
  }

  return (
    <SimulationFrame
      titleKey="concepts.sim.numberLineTitle"
      hintKey="concepts.sim.numberLineHint"
      stepIndex={stepIndex}
      total={steps.length}
      explanation={explanation}
      isComplete={step.kind === 'complete'}
      onMove={moveTo}
    >
      <div className="learn-concept-number-line" role="img" aria-label={tUi('concepts.sim.numberLineAria')}>
        <div className="learn-concept-number-line-track">
          {step.kind === 'jump' ? (
            <span
              className={`learn-concept-number-line-jump ${step.to < step.from ? 'is-backward' : ''}`.trim()}
              style={{
                left: `${position(Math.min(step.from, step.to))}%`,
                width: `${Math.max(5, Math.abs(position(step.to) - position(step.from)))}%`,
              }}
            >
              {step.to < step.from ? '←' : '→'} {tUiDigits('concepts.sim.jumpLabel', { amount: step.amount })}
            </span>
          ) : null}
          <span
            className="learn-concept-number-line-marker"
            style={{ left: `${position(step.kind === 'jump' ? step.to : step.current)}%` }}
            aria-hidden="true"
          >
            {tUiDigits('concepts.sim.numberLineTick', {
              value: step.kind === 'jump' ? step.to : step.current,
            })}
          </span>
        </div>
        <div className="learn-concept-number-line-ticks" aria-hidden="true">
          {Array.from({ length: rangeEnd / 10 - rangeStart / 10 + 1 }, (_, index) => (
            <span key={index}>{tUiDigits('concepts.sim.numberLineTick', { value: rangeStart + index * 10 })}</span>
          ))}
        </div>
      </div>
    </SimulationFrame>
  );
}

function TenFrameSimulation({ config }: { config: SimulationConfig }) {
  const { tUi, tUiDigits, language } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [stepIndex, setStepIndex] = useState(0);
  const steps = useMemo(() => buildTenFrameSteps(config), [config]);
  const step = steps[stepIndex];
  if (!step) throw new Error('Ten-frame simulation step is missing.');
  const answer = getAnswer(config);
  const total = config.left + config.right;
  const displayedCount =
    step === 'combine' || step === 'makeTen'
      ? total
      : config.operation === 'subtraction' && step === 'complete'
        ? answer
        : config.left;
  const crossedOutFrom = config.operation === 'subtraction' && step === 'subtract' ? answer : displayedCount;
  const explanation = getTenFrameExplanation(step, config, answer, total, tUiDigits);
  const emoji = config.itemEmoji ?? '🔵';

  function moveTo(index: number) {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    setStepIndex(bounded);
    const target = steps[bounded];
    if (target) speakInstruction(getTenFrameExplanation(target, config, answer, total, tUiDigits), language);
  }

  return (
    <SimulationFrame
      titleKey="concepts.sim.tenFrameTitle"
      hintKey="concepts.sim.tenFrameHint"
      stepIndex={stepIndex}
      total={steps.length}
      explanation={explanation}
      isComplete={step === 'complete'}
      onMove={moveTo}
    >
      <div
        className="learn-concept-ten-frames"
        role="img"
        aria-label={tUiDigits('concepts.sim.tenFrameCount', { count: displayedCount })}
      >
        {Array.from({ length: Math.max(1, Math.ceil(displayedCount / 10)) }, (_, frameIndex) => (
          <div className="learn-concept-ten-frame" key={frameIndex}>
            {Array.from({ length: 10 }, (_, cellIndex) => {
              const index = frameIndex * 10 + cellIndex;
              const filled = index < displayedCount;
              const isTaken = filled && index >= crossedOutFrom;
              const groupClass = config.operation === 'addition' && step !== 'start' && index >= config.left
                ? 'is-right'
                : 'is-left';
              return (
                <span
                  className={[
                    'learn-concept-ten-cell',
                    filled ? 'is-filled' : '',
                    filled && config.operation === 'addition' ? groupClass : '',
                    isTaken ? 'is-taken' : '',
                  ].filter(Boolean).join(' ')}
                  key={cellIndex}
                  aria-hidden="true"
                >
                  {filled ? emoji : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </SimulationFrame>
  );
}

function SimulationFrame({
  titleKey,
  hintKey,
  stepIndex,
  total,
  explanation,
  isComplete,
  onMove,
  children,
}: {
  titleKey: string;
  hintKey: string;
  stepIndex: number;
  total: number;
  explanation: string;
  isComplete: boolean;
  onMove: (index: number) => void;
  children: ReactNode;
}) {
  const { tUi, tUiDigits } = useLearnI18n();
  return (
    <section className="learn-place-simulation" aria-labelledby="learn-concept-simulation-title">
      <div className="learn-place-simulation-heading">
        <h2 id="learn-concept-simulation-title">{tUi(titleKey)}</h2>
        <p>{tUi(hintKey)}</p>
      </div>
      <p className="learn-place-simulation-step" aria-live="polite">
        {tUiDigits('concepts.sim.step', { current: stepIndex + 1, total })}
      </p>
      {children}
      <p className="learn-place-simulation-explanation" aria-live="polite">{explanation}</p>
      <div className="learn-place-simulation-actions">
        {isComplete ? (
          <button type="button" className="learn-btn" onClick={() => onMove(0)}>
            {tUi('concepts.sim.startAgain')}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="learn-btn learn-btn-secondary"
              disabled={stepIndex === 0}
              onClick={() => onMove(stepIndex - 1)}
            >
              {tUi('concepts.sim.previous')}
            </button>
            <button type="button" className="learn-btn" onClick={() => onMove(stepIndex + 1)}>
              {tUi('concepts.sim.next')}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function getNumberLineExplanation(
  step: NumberLineStep,
  config: SimulationConfig,
  answer: number,
  tUiDigits: (key: string, params?: Record<string, string | number>) => string,
): string {
  if (step.kind === 'start') {
    return tUiDigits('concepts.sim.numberLineStart', { value: step.current });
  }
  if (step.kind === 'jump') {
    return tUiDigits(step.to < step.from ? 'concepts.sim.numberLineBackward' : 'concepts.sim.numberLineForward', {
      amount: step.amount,
      from: step.from,
      to: step.to,
    });
  }
  return tUiDigits(
    config.operation === 'addition'
      ? 'concepts.sim.numberLineAddComplete'
      : 'concepts.sim.numberLineSubtractComplete',
    {
      answer,
      left: config.left,
      right: config.right,
    },
  );
}

function getTenFrameExplanation(
  step: TenFrameStep,
  config: SimulationConfig,
  answer: number,
  total: number,
  tUiDigits: (key: string, params?: Record<string, string | number>) => string,
): string {
  if (step === 'start') {
    return tUiDigits(
      config.operation === 'addition' ? 'concepts.sim.tenFrame.addStart' : 'concepts.sim.tenFrame.subtractStart',
      { left: config.left },
    );
  }
  if (step === 'combine') {
    return tUiDigits('concepts.sim.tenFrame.addJoin', {
      left: config.left,
      right: config.right,
      total,
    });
  }
  if (step === 'makeTen') {
    return tUiDigits('concepts.sim.tenFrame.addMakeTen', { remainder: total - 10 });
  }
  if (step === 'exchange') {
    return tUiDigits('concepts.sim.tenFrame.subtractExchange');
  }
  if (step === 'subtract') {
    return tUiDigits('concepts.sim.tenFrame.subtractTake', { right: config.right });
  }
  return tUiDigits('concepts.sim.tenFrame.complete', {
    answer,
    left: config.left,
    right: config.right,
    symbol: config.operation === 'addition' ? '+' : '−',
  });
}

function getAnswer(config: SimulationConfig): number {
  return config.operation === 'addition'
    ? config.left + config.right
    : config.left - config.right;
}

function capitalize(value: string): string {
  return value[0]!.toUpperCase() + value.slice(1);
}
