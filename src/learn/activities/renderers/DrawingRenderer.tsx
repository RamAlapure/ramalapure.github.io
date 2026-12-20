import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { Activity } from '../../app/types';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { unassessedCompletion, type OnActivityComplete } from '../../progress/activity-completion';

interface DrawingRendererProps {
  activity: Activity & { type: 'DRAWING' };
  onComplete: OnActivityComplete;
}

type DrawingTool = 'pen' | 'circle' | 'square' | 'triangle';

interface DrawingStroke {
  color: string;
  points: Array<{ x: number; y: number }>;
}

interface DrawingShape {
  color: string;
  shape: Exclude<DrawingTool, 'pen'>;
  x: number;
  y: number;
}

type DrawingMark =
  | { kind: 'stroke'; stroke: DrawingStroke }
  | { kind: 'shape'; shape: DrawingShape };

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 500;
const SHAPE_SIZE = 52;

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
  const [tool, setTool] = useState<DrawingTool>('pen');
  const [marks, setMarks] = useState<DrawingMark[]>([]);
  const [keyboardPoint, setKeyboardPoint] = useState({ x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2 });
  const drawingRef = useRef(false);

  function startStroke(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    const point = pointFromEvent(event);
    if (tool !== 'pen') {
      setMarks((current) => [
        ...current,
        { kind: 'shape', shape: { color, shape: tool, x: point.x, y: point.y } },
      ]);
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    setMarks((current) => [
      ...current,
      { kind: 'stroke', stroke: { color, points: [point] } },
    ]);
  }

  function continueStroke(event: PointerEvent<SVGSVGElement>) {
    if (!drawingRef.current) return;
    const point = pointFromEvent(event);
    setMarks((current) => {
      const last = current.at(-1);
      if (!last || last.kind !== 'stroke') return current;
      return [
        ...current.slice(0, -1),
        { kind: 'stroke', stroke: { ...last.stroke, points: [...last.stroke.points, point] } },
      ];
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
      if (tool === 'pen') {
        setMarks((current) => [
          ...current,
          { kind: 'stroke', stroke: { color, points: [keyboardPoint] } },
        ]);
      } else {
        setMarks((current) => [
          ...current,
          { kind: 'shape', shape: { color, shape: tool, ...keyboardPoint } },
        ]);
      }
    }
  }

  return (
    <div className="learn-drawing">
      <div className="learn-drawing-tools" role="group" aria-label={tUi('drawing.tools')}>
        {(['pen', 'circle', 'square', 'triangle'] as const).map((drawingTool) => (
          <button
            key={drawingTool}
            type="button"
            className={`learn-drawing-tool ${tool === drawingTool ? 'is-selected' : ''}`.trim()}
            aria-pressed={tool === drawingTool}
            onClick={() => setTool(drawingTool)}
          >
            {tUi(`drawing.tool.${drawingTool}`)}
          </button>
        ))}
      </div>
      <p className="learn-drawing-note">{tUi('drawing.toolsHint')}</p>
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
        {marks.map((mark, index) => {
          if (mark.kind === 'stroke') {
            const { stroke } = mark;
            return stroke.points.length === 1 ? (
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
            );
          }

          const { shape } = mark;
          if (shape.shape === 'circle') {
            return (
              <circle
                key={index}
                cx={shape.x}
                cy={shape.y}
                r={SHAPE_SIZE}
                fill="none"
                stroke={shape.color}
                strokeWidth="16"
              />
            );
          }
          if (shape.shape === 'square') {
            return (
              <rect
                key={index}
                x={shape.x - SHAPE_SIZE}
                y={shape.y - SHAPE_SIZE}
                width={SHAPE_SIZE * 2}
                height={SHAPE_SIZE * 2}
                fill="none"
                stroke={shape.color}
                strokeWidth="16"
              />
            );
          }
          return (
            <polygon
              key={index}
              points={`${shape.x},${shape.y - SHAPE_SIZE} ${shape.x + SHAPE_SIZE},${shape.y + SHAPE_SIZE} ${shape.x - SHAPE_SIZE},${shape.y + SHAPE_SIZE}`}
              fill="none"
              stroke={shape.color}
              strokeWidth="16"
              strokeLinejoin="round"
            />
          );
        })}
        <circle className="learn-drawing-cursor" cx={keyboardPoint.x} cy={keyboardPoint.y} r="12" />
      </svg>
      <p className="learn-drawing-note">{tUi('drawing.keyboard')}</p>
      <p className="learn-drawing-note">{tUi('drawing.notScored')}</p>
      <div className="learn-actions">
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => setMarks((current) => current.slice(0, -1))}
          disabled={marks.length === 0}
        >
          {tUi('drawing.undo')}
        </button>
        <button
          type="button"
          className="learn-btn learn-btn-secondary"
          onClick={() => setMarks([])}
          disabled={marks.length === 0}
        >
          {tUi('drawing.clear')}
        </button>
        <button
          type="button"
          className="learn-btn"
          onClick={() => onComplete(unassessedCompletion())}
          disabled={marks.length === 0}
        >
          {tUi('drawing.done')}
        </button>
      </div>
    </div>
  );
}
