import type { MathModelQuestion } from '../app/types';
import { useLearnI18n } from '../context/LearnI18nContext';

interface MathModelVisualProps {
  model: MathModelQuestion;
  step?: number;
  showAnswerLabels?: boolean;
}

function FractionBar({
  numerator,
  denominator,
  reveal,
}: {
  numerator: number;
  denominator: number;
  reveal: boolean;
}) {
  return (
    <span
      className="learn-math-fraction-bar"
      style={{ gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {Array.from({ length: denominator }, (_, index) => (
        <i className={reveal && index < numerator ? 'is-filled' : undefined} key={index} />
      ))}
    </span>
  );
}

export function MathModelVisual({ model, step = 1, showAnswerLabels = true }: MathModelVisualProps) {
  const { tUi, tUiDigits } = useLearnI18n();

  if (model.kind === 'division') {
    const each = Math.floor(model.total / model.groups);
    const remainder = model.total % model.groups;
    return (
      <div
        className="learn-math-model learn-math-division"
        role="img"
        aria-label={tUiDigits('mathModels.visual.division', {
          total: model.total,
          groups: model.groups,
          each,
          remainder,
        })}
      >
        {Array.from({ length: model.groups }, (_, group) => (
          <span className="learn-math-division-group" key={group}>
            {Array.from({ length: each }, (_, item) => <i key={item} />)}
          </span>
        ))}
        {remainder > 0 ? (
          <span className="learn-math-division-leftovers">
            {Array.from({ length: remainder }, (_, item) => <i key={item} />)}
          </span>
        ) : null}
      </div>
    );
  }

  if (model.kind === 'fraction') {
    const fractions = [model, ...(model.compare ? [model.compare] : [])];
    return (
      <div className="learn-math-model learn-math-fractions" role="group" aria-label={tUi('mathModels.visual.fractions')}>
        {fractions.map((fraction, index) => (
          <div
            className="learn-math-fraction-row"
            key={`${fraction.numerator}/${fraction.denominator}-${index}`}
            role="img"
            aria-label={tUiDigits('mathModels.visual.fractionLabel', {
              numerator: fraction.numerator,
              denominator: fraction.denominator,
            })}
          >
            <FractionBar
              numerator={fraction.numerator}
              denominator={fraction.denominator}
              reveal={step > 0}
            />
            {showAnswerLabels ? <span>{tUiDigits('mathModels.visual.fractionLabel', {
              numerator: fraction.numerator,
              denominator: fraction.denominator,
            })}</span> : null}
          </div>
        ))}
      </div>
    );
  }

  if (model.kind === 'measurement') {
    const unit = tUi(`mathModels.units.${model.unit}`);
    return (
      <div
        className="learn-math-model learn-math-measurement"
        role="img"
        aria-label={tUiDigits('mathModels.visual.measurement', { amount: model.amount, unit })}
      >
        {showAnswerLabels ? (
          <strong>{tUiDigits('mathModels.visual.measurementValue', { amount: model.amount, unit })}</strong>
        ) : null}
        <span className="learn-math-measurement-scale" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index}>
              <i />
              <small>{tUiDigits('mathModels.visual.measurementMaximum', {
                maximum: (model.maximum * index) / 5,
                unit: '',
              })}</small>
            </span>
          ))}
          <b style={{ left: `${(model.amount / model.maximum) * 100}%` }} />
        </span>
      </div>
    );
  }

  if (model.kind === 'area-perimeter') {
    const area = model.rows * model.columns;
    return (
      <div className="learn-math-model learn-math-area-perimeter">
        <div
          className="learn-math-area-grid"
          role="img"
          aria-label={tUiDigits('mathModels.visual.areaGrid', {
            rows: model.rows,
            columns: model.columns,
          })}
          style={{
            gridTemplateColumns: `repeat(${model.columns}, minmax(0, 1fr))`,
            aspectRatio: `${model.columns} / ${model.rows}`,
          }}
        >
          {Array.from({ length: area }, (_, index) => <i key={index} />)}
        </div>
        <strong>{tUi(`mathModels.areaPerimeter.focus.${model.focus}`)}</strong>
      </div>
    );
  }

  const maximum = Math.max(...model.categories.map(({ value }) => value), 1);
  const graphSummary = model.categories
    .map(({ labelKey, value }) =>
      `${tUi(labelKey)}: ${tUiDigits('mathModels.visual.dataValue', { value })}`,
    )
    .join(', ');
  return (
    <div
      className="learn-math-model learn-math-data-graph"
      role="img"
      aria-label={tUiDigits('mathModels.visual.dataGraphDescription', { values: graphSummary })}
    >
      {model.categories.map(({ labelKey, value, symbol }) => (
        model.display === 'picture' ? (
          <div className="learn-math-data-row learn-math-picture-row" key={labelKey}>
            <span>{tUi(labelKey)}</span>
            <span className="learn-math-picture-symbols" aria-hidden="true">
              {Array.from({ length: value }, (_, index) => (
                <i key={index}>{symbol ?? '●'}</i>
              ))}
            </span>
            <strong>{tUiDigits('mathModels.visual.dataValue', { value })}</strong>
          </div>
        ) : (
          <div className="learn-math-data-row" key={labelKey}>
            <span>{tUi(labelKey)}</span>
            <span className="learn-math-data-track" aria-hidden="true">
              <i style={{ width: `${(value / maximum) * 100}%` }} />
            </span>
            <strong>{tUiDigits('mathModels.visual.dataValue', { value })}</strong>
          </div>
        )
      ))}
    </div>
  );
}
