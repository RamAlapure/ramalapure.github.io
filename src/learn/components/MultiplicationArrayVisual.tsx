import { useLearnI18n } from '../context/LearnI18nContext';

interface MultiplicationArrayVisualProps {
  groups: number;
  itemsPerGroup: number;
  itemEmoji?: string;
  model?: 'groups' | 'array' | 'area-model';
}

export function MultiplicationArrayVisual({
  groups,
  itemsPerGroup,
  itemEmoji = '🔵',
  model = 'groups',
}: MultiplicationArrayVisualProps) {
  const { tUiDigits, formatCount } = useLearnI18n();
  const isAreaModel = model === 'area-model';
  const isArray = model === 'array';
  const tensPart = Math.floor(groups / 10) * 10;
  const onesPart = groups % 10;
  const label = tUiDigits(
    isAreaModel ? 'multiplication.visual.areaAria' : 'multiplication.visual.aria',
    { groups, itemsPerGroup },
  );

  return (
    <div className={`learn-multiplication-visual ${model === 'array' ? 'is-array' : model === 'area-model' ? 'is-area' : 'is-groups'}`.trim()} role="img" aria-label={label}>
      {isAreaModel ? (
        <div className="learn-multiplication-question-area" aria-hidden="true">
          <strong>{formatCount(groups)} × {formatCount(itemsPerGroup)}</strong>
          <span>{formatCount(tensPart)} × {formatCount(itemsPerGroup)}</span>
          {onesPart > 0 ? (
            <span>{formatCount(onesPart)} × {formatCount(itemsPerGroup)}</span>
          ) : null}
        </div>
      ) : isArray ? (
        <div
          className="learn-multiplication-array"
          style={{ gridTemplateColumns: `repeat(${itemsPerGroup}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: groups * itemsPerGroup }, (_, index) => (
            <span key={index}>{itemEmoji}</span>
          ))}
        </div>
      ) : (
        <div className="learn-multiplication-groups" aria-hidden="true">
          {Array.from({ length: groups }, (_, groupIndex) => (
            <div className="learn-multiplication-group" key={groupIndex}>
              {Array.from({ length: itemsPerGroup }, (_, itemIndex) => (
                <span key={itemIndex}>{itemEmoji}</span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
