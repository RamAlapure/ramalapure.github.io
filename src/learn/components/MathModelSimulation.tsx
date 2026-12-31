import { useState } from 'react';
import type { MathModelQuestion } from '../app/types';
import { useLearnI18n } from '../context/LearnI18nContext';
import { MathModelVisual } from './MathModelVisual';

function stepCount(model: MathModelQuestion): number {
  return model.kind === 'area-perimeter' ? 3 : 2;
}

export function MathModelSimulation({ config }: { config: MathModelQuestion }) {
  const { tUi, tUiDigits } = useLearnI18n();
  const [step, setStep] = useState(0);
  const steps = stepCount(config);
  const explanationKey = `mathModels.steps.${config.kind}.${step + 1}`;

  return (
    <section className="learn-math-model-simulation" aria-label={tUi('mathModels.simulationTitle')}>
      <MathModelVisual model={config} step={step} />
      {config.kind === 'division' ? (
        <p>{tUiDigits(explanationKey, {
          total: config.total,
          groups: config.groups,
          each: Math.floor(config.total / config.groups),
          remainder: config.total % config.groups,
        })}</p>
      ) : config.kind === 'fraction' ? (
        <p>{tUiDigits(explanationKey, {
          numerator: config.numerator,
          denominator: config.denominator,
          compareNumerator: config.compare?.numerator ?? 0,
          compareDenominator: config.compare?.denominator ?? 1,
        })}</p>
      ) : config.kind === 'measurement' ? (
        <p>{tUiDigits(explanationKey, {
          amount: config.amount,
          maximum: config.maximum,
          unit: tUi(`mathModels.units.${config.unit}`),
        })}</p>
      ) : config.kind === 'area-perimeter' ? (
        <p>{tUiDigits(explanationKey, {
          rows: config.rows,
          columns: config.columns,
          area: config.rows * config.columns,
          perimeter: 2 * (config.rows + config.columns),
        })}</p>
      ) : (
        <p>{tUi(explanationKey)}</p>
      )}
      <div className="learn-math-model-controls">
        <button type="button" className="learn-btn" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
          {tUi('mathModels.previous')}
        </button>
        <span aria-live="polite">{tUiDigits('mathModels.stepCount', { current: step + 1, total: steps })}</span>
        <button type="button" className="learn-btn" onClick={() => setStep((current) => Math.min(steps - 1, current + 1))} disabled={step === steps - 1}>
          {tUi('mathModels.next')}
        </button>
      </div>
    </section>
  );
}
