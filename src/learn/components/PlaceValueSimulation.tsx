import { useMemo, useState } from 'react';
import type { PlaceValueSimulation as PlaceValueSimulationConfig } from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';

type PlaceValueStep =
  | { kind: 'start'; values: number[] }
  | {
      kind: 'add';
      placeIndex: number;
      left: number;
      right: number;
      carryIn: number;
      total: number;
      digit: number;
      values: Array<number | null>;
    }
  | {
      kind: 'subtract';
      placeIndex: number;
      left: number;
      right: number;
      digit: number;
      values: number[];
    }
  | {
      kind: 'exchange';
      fromIndex: number;
      toIndex: number;
      carryDigit?: number;
      values: Array<number | null>;
    }
  | { kind: 'complete'; values: Array<number | null> };

const PLACE_KEYS = ['ones', 'tens', 'hundreds', 'thousands', 'tenThousands'] as const;

function getPlaceKeys(width: number): string[] {
  return Array.from({ length: width }, (_, index) => PLACE_KEYS[width - index - 1]);
}

function toDigits(value: number, width: number): number[] {
  return String(value).padStart(width, '0').split('').map(Number);
}

export function buildPlaceValueSimulationSteps(
  config: PlaceValueSimulationConfig,
): PlaceValueStep[] {
  const width = Math.max(
    String(config.left).length,
    String(config.right).length,
    config.operation === 'addition' ? String(config.left + config.right).length : 0,
  );
  if (width > PLACE_KEYS.length) throw new Error('Place-value simulation supports up to five places.');
  const leftDigits = toDigits(config.left, width);
  const rightDigits = toDigits(config.right, width);
  const steps: PlaceValueStep[] = [{ kind: 'start', values: [...leftDigits] }];

  if (config.operation === 'addition') {
    const values: Array<number | null> = Array.from({ length: width }, () => null);
    let carry = 0;
    for (let placeIndex = width - 1; placeIndex >= 0; placeIndex -= 1) {
      const carryIn = carry;
      const total = leftDigits[placeIndex] + rightDigits[placeIndex] + carryIn;
      const digit = total % 10;
      carry = Math.floor(total / 10);
      values[placeIndex] = digit;
      steps.push({
        kind: 'add',
        placeIndex,
        left: leftDigits[placeIndex],
        right: rightDigits[placeIndex],
        carryIn,
        total,
        digit,
        values: [...values],
      });
      if (carry > 0 && placeIndex > 0) {
        steps.push({
          kind: 'exchange',
          fromIndex: placeIndex,
          toIndex: placeIndex - 1,
          carryDigit: carry,
          values: [...values],
        });
      }
    }
    steps.push({ kind: 'complete', values });
    return steps;
  }

  const values = [...leftDigits];
  for (let placeIndex = width - 1; placeIndex >= 0; placeIndex -= 1) {
    if (values[placeIndex] < rightDigits[placeIndex]) {
      let borrowIndex = placeIndex - 1;
      while (borrowIndex >= 0 && values[borrowIndex] === 0) borrowIndex -= 1;
      if (borrowIndex < 0) {
        throw new Error('Subtraction simulation cannot regroup the selected minuend.');
      }
      for (let fromIndex = borrowIndex; fromIndex < placeIndex; fromIndex += 1) {
        values[fromIndex] -= 1;
        values[fromIndex + 1] += 10;
        steps.push({
          kind: 'exchange',
          fromIndex,
          toIndex: fromIndex + 1,
          values: [...values],
        });
      }
    }
    const left = values[placeIndex];
    const right = rightDigits[placeIndex];
    values[placeIndex] = left - right;
    steps.push({
      kind: 'subtract',
      placeIndex,
      left,
      right,
      digit: values[placeIndex],
      values: [...values],
    });
  }

  steps.push({ kind: 'complete', values });
  return steps;
}

interface PlaceValueSimulationProps {
  config: PlaceValueSimulationConfig;
}

export function PlaceValueSimulation({ config }: PlaceValueSimulationProps) {
  const { tUi, tUiDigits, formatCount, language } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [stepIndex, setStepIndex] = useState(0);
  const steps = useMemo(() => buildPlaceValueSimulationSteps(config), [config]);
  const step = steps[stepIndex];
  if (!step) throw new Error('Place-value simulation step is missing.');

  const placeKeys = getPlaceKeys(Math.max(String(config.left).length, String(config.right).length));
  const activePlaceIndex =
    step.kind === 'add' || step.kind === 'subtract'
      ? step.placeIndex
      : step.kind === 'exchange'
        ? step.toIndex
        : -1;
  const carryPlaceIndex = config.operation === 'addition'
    ? step.kind === 'exchange'
      ? step.toIndex
      : step.kind === 'add' && step.carryIn > 0
        ? step.placeIndex
        : -1
    : -1;
  const carryDigit = config.operation === 'addition'
    ? step.kind === 'exchange'
      ? step.carryDigit
      : step.kind === 'add' && step.carryIn > 0
        ? step.carryIn
        : null
    : null;
  const placeName = (index: number) => tUi(`concepts.place.${placeKeys[index]}`);
  const explanation = getStepExplanation(step, config, placeName, tUi, tUiDigits, formatCount);
  const stepLabel = tUiDigits('concepts.sim.step', {
    current: stepIndex + 1,
    total: steps.length,
  });

  function moveTo(nextIndex: number) {
    const boundedIndex = Math.max(0, Math.min(steps.length - 1, nextIndex));
    const nextStep = steps[boundedIndex];
    if (!nextStep) return;
    setStepIndex(boundedIndex);
    speakInstruction(
      getStepExplanation(nextStep, config, placeName, tUi, tUiDigits, formatCount),
      language,
    );
  }

  return (
    <section className="learn-place-simulation" aria-labelledby="learn-place-simulation-title">
      <div className="learn-place-simulation-heading">
        <h2 id="learn-place-simulation-title">{tUi('concepts.sim.title')}</h2>
        <p>{tUi(config.operation === 'addition' ? 'concepts.sim.addHint' : 'concepts.sim.subtractHint')}</p>
      </div>
      <p className="learn-place-simulation-step" aria-live="polite">{stepLabel}</p>
      <div className="learn-place-simulation-board">
        <table className="learn-place-simulation-table">
          <caption className="learn-visually-hidden">
            {tUi(config.operation === 'addition' ? 'concepts.sim.addBoard' : 'concepts.sim.subtractBoard')}
          </caption>
          <thead>
            <tr>
              <th scope="col" />
              {placeKeys.map((key, index) => (
                <th
                  scope="col"
                  className={index === activePlaceIndex ? 'is-active' : undefined}
                  key={index}
                >
                  {placeName(index)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{tUi('concepts.sim.firstNumber')}</th>
              {toDigits(config.left, placeKeys.length).map((digit, index) => (
                <td key={index}>{formatCount(digit)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">{config.operation === 'addition' ? '+' : '−'} {tUi('concepts.sim.secondNumber')}</th>
              {toDigits(config.right, placeKeys.length).map((digit, index) => (
                <td key={index}>{formatCount(digit)}</td>
              ))}
            </tr>
            {config.operation === 'addition' ? (
              <tr className="learn-place-simulation-carry">
                <th scope="row">{tUi('concepts.sim.carryRow')}</th>
                {placeKeys.map((key, index) => (
                  <td className={index === carryPlaceIndex ? 'is-active' : undefined} key={key}>
                    {carryDigit != null && index === carryPlaceIndex ? (
                      <span className="learn-place-carry-digit" key={`${stepIndex}-${index}`}>
                        {formatCount(carryDigit)}
                      </span>
                    ) : null}
                  </td>
                ))}
              </tr>
            ) : null}
            {config.operation === 'subtraction' && step.kind === 'exchange' ? (
              <tr className="learn-place-simulation-regroup">
                <th scope="row">{tUi('concepts.sim.regroupRow')}</th>
                {step.values.map((digit, index) => (
                  <td
                    className={index === step.fromIndex || index === step.toIndex ? 'is-active' : undefined}
                    key={index}
                  >
                    {digit !== null && (index === step.fromIndex || index === step.toIndex)
                      ? formatCount(digit)
                      : null}
                  </td>
                ))}
              </tr>
            ) : null}
            <tr className="learn-place-simulation-result">
              <th scope="row">{tUi('concepts.sim.yourWork')}</th>
              {step.values.map((digit, index) => (
                <td
                  className={index === activePlaceIndex ? 'is-active' : undefined}
                  key={index}
                >
                  {step.kind === 'start' || digit === null
                    ? '—'
                    : formatCount(digit)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div
        className={`learn-place-simulation-model is-${config.operation} ${step.kind === 'exchange' ? 'is-exchanging' : ''}`.trim()}
        aria-hidden="true"
      >
        {step.kind === 'exchange' ? (
          <>
            <BlockGroup
              count={config.operation === 'addition' ? 10 : 1}
              placeKey={placeKeys[step.fromIndex] ?? 'ones'}
            />
            <span className="learn-place-simulation-arrow">
              {config.operation === 'addition' ? '←' : '→'}
            </span>
            <BlockGroup
              count={config.operation === 'addition' ? 1 : 10}
              placeKey={placeKeys[step.toIndex] ?? 'ones'}
            />
          </>
        ) : step.kind === 'add' ? (
          <BlockGroup count={step.total} placeKey={placeKeys[step.placeIndex] ?? 'ones'} />
        ) : step.kind === 'subtract' ? (
          <BlockGroup count={step.digit} placeKey={placeKeys[step.placeIndex] ?? 'ones'} />
        ) : null}
      </div>
      <p className="learn-place-simulation-explanation" aria-live="polite">{explanation}</p>
      <div className="learn-place-simulation-actions">
        {step.kind === 'complete' ? (
          <button type="button" className="learn-btn" onClick={() => moveTo(0)}>
            {tUi('concepts.sim.startAgain')}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="learn-btn learn-btn-secondary"
              disabled={stepIndex === 0}
              onClick={() => moveTo(stepIndex - 1)}
            >
              {tUi('concepts.sim.previous')}
            </button>
            <button type="button" className="learn-btn" onClick={() => moveTo(stepIndex + 1)}>
              {tUi('concepts.sim.next')}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function BlockGroup({ count, placeKey }: { count: number; placeKey: string }) {
  return (
    <span className={`learn-place-blocks is-${placeKey}`.trim()}>
      {Array.from({ length: Math.min(count, 20) }, (_, index) => (
        <i key={index} />
      ))}
    </span>
  );
}

function getStepExplanation(
  step: PlaceValueStep,
  config: PlaceValueSimulationConfig,
  placeName: (index: number) => string,
  tUi: (key: string, params?: Record<string, string | number>) => string,
  tUiDigits: (key: string, params?: Record<string, string | number>) => string,
  formatCount: (value: number | string) => string,
): string {
  if (step.kind === 'start') {
    return tUi('concepts.sim.align');
  }
  if (step.kind === 'add') {
    return tUiDigits(
      step.carryIn > 0 ? 'concepts.sim.addWithCarry' : 'concepts.sim.addColumn',
      {
        place: placeName(step.placeIndex),
        left: step.left,
        right: step.right,
        carry: step.carryIn,
        total: step.total,
        digit: step.digit,
      },
    );
  }
  if (step.kind === 'subtract') {
    return tUiDigits('concepts.sim.subtractColumn', {
      place: placeName(step.placeIndex),
      left: step.left,
      right: step.right,
      digit: step.digit,
    });
  }
  if (step.kind === 'exchange') {
    return tUi(
      config.operation === 'addition' ? 'concepts.sim.addExchange' : 'concepts.sim.subtractExchange',
      {
        fromPlace: placeName(step.fromIndex),
        toPlace: placeName(step.toIndex),
      },
    );
  }
  const symbol = config.operation === 'addition' ? '+' : '−';
  return tUiDigits('concepts.sim.complete', {
    answer: formatCount(config.operation === 'addition' ? config.left + config.right : config.left - config.right),
    left: formatCount(config.left),
    right: formatCount(config.right),
    symbol,
  });
}
