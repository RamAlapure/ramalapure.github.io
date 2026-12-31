import { useState } from 'react';
import type { MultiplicationSimulation as MultiplicationSimulationConfig } from '../app/types';
import { useLearnAudio } from '../context/LearnAudioContext';
import { useLearnI18n } from '../context/LearnI18nContext';
import { MultiplicationArrayVisual } from './MultiplicationArrayVisual';

type MultiplicationStep =
  | 'groups'
  | 'array'
  | 'count'
  | 'repeated-addition'
  | 'equation'
  | 'split'
  | 'partial-products'
  | 'combine';

export function buildMultiplicationSimulationSteps(
  config: MultiplicationSimulationConfig,
): MultiplicationStep[] {
  if (config.model === 'area-model') return ['split', 'partial-products', 'combine'];
  const visualStep = config.model === 'array' ? 'array' : 'groups';
  if (config.notation === 'groups') return [visualStep, 'count'];
  if (config.notation === 'repeated-addition') return [visualStep, 'repeated-addition'];
  return [visualStep, 'repeated-addition', 'equation'];
}

export function MultiplicationSimulation({
  config,
}: {
  config: MultiplicationSimulationConfig;
}) {
  const { tUi, tUiDigits, formatCount, language } = useLearnI18n();
  const { speakInstruction } = useLearnAudio();
  const [stepIndex, setStepIndex] = useState(0);
  const steps = buildMultiplicationSimulationSteps(config);
  const step = steps[stepIndex];
  if (!step) throw new Error('Multiplication simulation step is missing.');

  const product = config.leftFactor * config.rightFactor;
  const tensPart = Math.floor(config.leftFactor / 10) * 10;
  const onesPart = config.leftFactor % 10;
  const repeatedAddition = Array.from({ length: config.leftFactor }, () => config.rightFactor)
    .map((value) => formatCount(value))
    .join(' + ');
  const explanation = getExplanation(
    step,
    config,
    product,
    tensPart,
    onesPart,
    repeatedAddition,
    tUiDigits,
  );
  const titleKey = 'concepts.sim.multiplication.title';
  const hintKey = config.model === 'area-model'
    ? 'concepts.sim.multiplication.areaHint'
    : config.model === 'array'
      ? 'concepts.sim.multiplication.arrayHint'
      : 'concepts.sim.multiplication.groupsHint';

  function moveTo(index: number) {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    const nextStep = steps[bounded];
    if (!nextStep) return;
    setStepIndex(bounded);
    speakInstruction(
      getExplanation(
        nextStep,
        config,
        product,
        tensPart,
        onesPart,
        repeatedAddition,
        tUiDigits,
      ),
      language,
    );
  }

  return (
    <section className="learn-place-simulation learn-multiplication-simulation" aria-labelledby="learn-multiplication-title">
      <div className="learn-place-simulation-heading">
        <h2 id="learn-multiplication-title">{tUi(titleKey)}</h2>
        <p>{tUi(hintKey)}</p>
      </div>
      <p className="learn-place-simulation-step" aria-live="polite">
        {tUiDigits('concepts.sim.step', { current: stepIndex + 1, total: steps.length })}
      </p>
      {config.model === 'area-model' ? (
        <div className="learn-multiplication-area" role="img" aria-label={explanation}>
          <p>{tUiDigits('concepts.sim.multiplication.areaSplit', {
            leftFactor: config.leftFactor,
            tensPart,
            onesPart,
          })}</p>
          {step !== 'split' ? (
            <div className="learn-multiplication-partials">
              <span>{tUiDigits('concepts.sim.multiplication.areaTens', {
                tensPart,
                rightFactor: config.rightFactor,
                product: tensPart * config.rightFactor,
              })}</span>
              <span>{tUiDigits('concepts.sim.multiplication.areaOnes', {
                onesPart,
                rightFactor: config.rightFactor,
                product: onesPart * config.rightFactor,
              })}</span>
            </div>
          ) : null}
          {step === 'combine' ? (
            <strong>{tUiDigits('concepts.sim.multiplication.areaCombine', {
              tensProduct: tensPart * config.rightFactor,
              onesProduct: onesPart * config.rightFactor,
              product,
            })}</strong>
          ) : null}
        </div>
      ) : (
        <MultiplicationArrayVisual
          groups={config.leftFactor}
          itemsPerGroup={config.rightFactor}
          itemEmoji={config.itemEmoji}
          model={config.model === 'array' ? 'array' : 'groups'}
        />
      )}
      {step === 'repeated-addition' ? (
        <p className="learn-multiplication-expression">{tUiDigits('concepts.sim.multiplication.repeatedAddition', {
          expression: repeatedAddition,
          product,
        })}</p>
      ) : null}
      {step === 'equation' ? (
        <p className="learn-multiplication-expression">{tUiDigits('concepts.sim.multiplication.equation', {
          leftFactor: config.leftFactor,
          rightFactor: config.rightFactor,
          product,
        })}</p>
      ) : null}
      <p className="learn-place-simulation-explanation" aria-live="polite">{explanation}</p>
      <div className="learn-place-simulation-actions">
        {stepIndex === steps.length - 1 ? (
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

function getExplanation(
  step: MultiplicationStep,
  config: MultiplicationSimulationConfig,
  product: number,
  tensPart: number,
  onesPart: number,
  repeatedAddition: string,
  tUiDigits: (key: string, params: Record<string, string | number>) => string,
): string {
  if (step === 'groups' || step === 'array') {
    return tUiDigits(
      step === 'groups'
        ? 'concepts.sim.multiplication.groups'
        : 'concepts.sim.multiplication.array',
      { groups: config.leftFactor, each: config.rightFactor, product },
    );
  }
  if (step === 'count') {
    return tUiDigits('concepts.sim.multiplication.count', { product });
  }
  if (step === 'repeated-addition') {
    return tUiDigits('concepts.sim.multiplication.repeatedAddition', {
      expression: repeatedAddition,
      product,
    });
  }
  if (step === 'equation') {
    return tUiDigits('concepts.sim.multiplication.equation', {
      leftFactor: config.leftFactor,
      rightFactor: config.rightFactor,
      product,
    });
  }
  if (step === 'split') {
    return tUiDigits('concepts.sim.multiplication.areaSplit', {
      leftFactor: config.leftFactor,
      tensPart,
      onesPart,
    });
  }
  if (step === 'partial-products') {
    return tUiDigits('concepts.sim.multiplication.areaParts', {
      tensPart,
      rightFactor: config.rightFactor,
      tensProduct: tensPart * config.rightFactor,
      onesPart,
      onesProduct: onesPart * config.rightFactor,
    });
  }
  return tUiDigits('concepts.sim.multiplication.areaCombine', {
    tensProduct: tensPart * config.rightFactor,
    onesProduct: onesPart * config.rightFactor,
    product,
  });
}
