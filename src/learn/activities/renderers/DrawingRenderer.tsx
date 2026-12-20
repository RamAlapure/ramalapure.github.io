import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { Activity } from '../../app/types';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { unassessedCompletion, type OnActivityComplete } from '../../progress/activity-completion';

interface DrawingRendererProps {
  activity: Activity & { type: 'DRAWING' };
  onComplete: OnActivityComplete;
}

interface DrawingStroke {
  color: string;
  points: Array<{ x: number; y: number }>;
}

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 500;

function pointFromEvent(event: PointerEvent<SVGSVGElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * VIEW_WIDTH,
    y: ((event.clientY - bounds.top) / bounds.height) * VIEW_HEIGHT,
  };
}

function pathForPoints(points: DrawingStroke['points']): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

export function DrawingRenderer({ activity, onComplete }: DrawingRendererProps) {
  const { tUi } = useLearnI18n();
  const [color, setColor] = useState(activity.content.palette[0]);
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [keyboardPoint, setKeyboardPoint] = useState({ x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2 });
  const drawingRef = useRef(false);

  function startStroke(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    setStrokes((current) => [...current, { color, points: [pointFromEvent(event)] }]);
  }

  function continueStroke(event: PointerEvent<SVGSVGElement>) {
    if (!drawingRef.current) return;
    const point = pointFromEvent(event);
    setStrokes((current) => {
      if (current.length === 0) return current;
      const next = [...current];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, points: [...last.points, point] };
      return next;
    });
  }

  function endStroke() {
    drawingRef.current = false;
  }

  function drawKeyboardPoint(event: KeyboardEvent<SVGSVGElement>) {
    const movements: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: -40, y: 0 },
      ArrowRight: { x: 40, y: 0 },
      ArrowUp: { x: 0, y: -40 },
      ArrowDown: { x: 0, y: 40 },
    };
    const movement = movements[event.key];
    if (movement) {
      event.preventDefault();
      setKeyboardPoint((point) => ({
        x: Math.max(0, Math.min(VIEW_WIDTH, point.x + movement.x)),
        y: Math.max(0, Math.min(VIEW_HEIGHT, point.y + movement.y)),
      }));
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      setStrokes((current) => [...current, { color, points: [keyboardPoint] }]);
    }
  }

  return (
    <div className="learn-drawing">
      <div className="learn-drawing-palette" role="group" aria-label={tUi('drawing.palette')}>
        {activity.content.palette.map((paletteColor, index) => (
          <button
            key={paletteColor}
            type="button"
            className={`learn-drawing-color ${color === paletteColor ? 'is-selected' : ''}`.trim()}
            style={{ backgroundColor: paletteColor }}
            aria-label={tUi('drawing.chooseColor', { number: index + 1 })}
            aria-pressed={color === paletteColor}
            onClick={() => setColor(paletteColor)}
          />
        ))}
      </div>
      <svg
        className="learn-drawing-canvas"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="application"
        aria-label={tUi('drawing.canvas')}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Space"
        tabIndex={0}
        onKeyDown={drawKeyboardPoint}
        onPointerDown={startStroke}
        onPointerMove={continueStroke}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
      >
        <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="white" />
        {strokes.map((stroke, index) => (
          stroke.points.length === 1 ? (
            <circle
              key={index}
              cx={stroke.points[0].x}
              cy={stroke.points[0].y}
              r="9"
              fill={stroke.color}
            />
          ) : (
            <path
              key={index}
              d={pathForPoints(stroke.points)}
              fill="none"
              stroke={stroke.color}
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        ))}
        <circle className="learn-drawing-cursor" cx={keyboardPoint.x} cy={keyboardPoint.y} r="12" />
      </svg>
      <p className="learn-drawing-note">{tUi('drawing.keyboard')}</p>
      <p className="learn-drawing-note">{tUi('drawing.notScored')}</p>
      <div className="learn-actions">
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => setStrokes((current) => current.slice(0, -1))}
          disabled={strokes.length === 0}
        >
          {tUi('drawing.undo')}
        </button>
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => setStrokes([])}
          disabled={strokes.length === 0}
        >
          {tUi('drawing.clear')}
        </button>
        <button
          type="button"
          className="learn-btn"
          onClick={() => onComplete(unassessedCompletion())}
          disabled={strokes.length === 0}
        >
          {tUi('drawing.done')}
        </button>
      </div>
    </div>
  );
}
