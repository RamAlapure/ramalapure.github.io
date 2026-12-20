import { useCallback, useEffect, useRef, useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { translateTracePattern, translateUi } from '../../i18n/translate';
import { contentLanguageForSubject } from '../../curriculum/content-policy';
import {
  coverageRatio,
  evaluateGlyphOutline,
  evaluateTrace,
  segmentCoverage,
} from '../../tracing/evaluate';
import { getTracePath } from '../../tracing/paths';
import type { TracePath, TracePoint } from '../../tracing/types';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface TracingRendererProps {
  activity: Activity & { type: 'TRACING' };
  onComplete: OnActivityComplete;
  onUnlockSkip?: () => void;
}

const MIN_CANVAS_SIZE = 280;
const STROKE_DONE = 0.62;

function toNormalized(clientX: number, clientY: number, canvas: HTMLCanvasElement): TracePoint {
  const rect = canvas.getBoundingClientRect();
  const width = rect.width > 0 ? rect.width : canvas.width;
  const height = rect.height > 0 ? rect.height : canvas.height;
  return {
    x: Math.min(1, Math.max(0, (clientX - rect.left) / width)),
    y: Math.min(1, Math.max(0, (clientY - rect.top) / height)),
  };
}

function strokeWidths(size: number) {
  return {
    ghost: Math.max(16, size * 0.055),
    guide: Math.max(11, size * 0.032),
    ink: Math.max(10, size * 0.028),
    child: Math.max(8, size * 0.022),
  };
}

function configureGlyphText(
  context: CanvasRenderingContext2D,
  label: string,
  size: number,
) {
  let fontSize = size * 0.72;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `400 ${fontSize}px "Nirmala UI", "Noto Sans Devanagari", Mangal, sans-serif`;
  const metrics = context.measureText(label);
  const textWidth = metrics.width || fontSize;
  const textHeight =
    metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || fontSize;
  const scale = Math.min(1, (size * 0.72) / textWidth, (size * 0.72) / textHeight);
  fontSize *= scale;
  context.font = `400 ${fontSize}px "Nirmala UI", "Noto Sans Devanagari", Mangal, sans-serif`;
}

function createGlyphOutline(label: string, size: number): TracePoint[] {
  const surface = document.createElement('canvas');
  surface.width = size;
  surface.height = size;
  const context = surface.getContext('2d');
  if (!context) return [];

  configureGlyphText(context, label, size);
  context.strokeStyle = '#000000';
  context.lineWidth = strokeWidths(size).guide;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeText(label, size / 2, size / 2);

  const pixels = context.getImageData(0, 0, size, size).data;
  const outline: TracePoint[] = [];
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      if (pixels[(y * size + x) * 4 + 3] > 0 && ((x + y) % 4 === 0)) {
        outline.push({ x: x / size, y: y / size });
      }
    }
  }
  return outline;
}

function paintGlyphGuide(
  context: CanvasRenderingContext2D,
  label: string,
  size: number,
  outline: TracePoint[],
  correct: boolean,
) {
  const widths = strokeWidths(size);
  configureGlyphText(context, label, size);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = correct ? '#7bc67e' : '#cbd5e1';
  context.lineWidth = widths.guide;
  context.setLineDash(correct ? [] : [8, 10]);
  context.strokeText(label, size / 2, size / 2);
  context.setLineDash([]);

  const start = outline[0];
  if (!start) return;
  const x = start.x * size;
  const y = start.y * size;
  context.fillStyle = '#3d9b6a';
  context.beginPath();
  context.arc(x, y, size * 0.028, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = `bold ${Math.round(size * 0.045)}px Segoe UI, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('1', x, y + 1);
}

function drawPolyline(
  context: CanvasRenderingContext2D,
  points: TracePoint[],
  size: number,
) {
  if (points.length === 0) return;
  context.beginPath();
  points.forEach((point, index) => {
    const x = point.x * size;
    const y = point.y * size;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
}

function paintGuide(
  context: CanvasRenderingContext2D,
  path: TracePath,
  size: number,
  drawn: TracePoint[],
  currentStroke: number,
  demoT: number,
  showDemo: boolean,
) {
  const widths = strokeWidths(size);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  context.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  context.lineWidth = widths.ghost;
  context.setLineDash([]);
  for (const segment of path.segments) {
    drawPolyline(context, segment, size);
  }

  path.segments.forEach((segment, index) => {
    const done = segmentCoverage(drawn, segment, path) >= STROKE_DONE;
    const isCurrent = index === currentStroke;
    if (done) {
      context.strokeStyle = '#7bc67e';
      context.lineWidth = widths.ink;
      context.setLineDash([]);
    } else if (isCurrent) {
      context.strokeStyle = '#8bb4f7';
      context.lineWidth = widths.guide;
      context.setLineDash([14, 10]);
    } else {
      context.strokeStyle = '#cbd5e1';
      context.lineWidth = widths.guide;
      context.setLineDash([8, 10]);
    }
    drawPolyline(context, segment, size);
  });
  context.setLineDash([]);

  path.segments.forEach((segment, index) => {
    const start = segment[0];
    const done = segmentCoverage(drawn, segment, path) >= STROKE_DONE;
    const isCurrent = index === currentStroke;
    const x = start.x * size;
    const y = start.y * size;
    const radius = size * (isCurrent ? 0.028 : 0.022);
    context.fillStyle = done ? '#3d9b6a' : isCurrent ? '#3d9b6a' : '#94a3b8';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#ffffff';
    context.font = `bold ${Math.round(size * 0.045)}px Segoe UI, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(done ? '✓' : String(index + 1), x, y + 1);
  });

  const last = path.segments[path.segments.length - 1];
  const end = last[last.length - 1];
  context.fillStyle = '#e07a5f';
  context.beginPath();
  context.arc(end.x * size, end.y * size, size * 0.018, 0, Math.PI * 2);
  context.fill();

  if (showDemo) {
    const segment = path.segments[currentStroke] ?? path.segments[0];
    const demoIndex = Math.min(segment.length - 1, Math.floor(demoT * (segment.length - 1)));
    const demo = segment[demoIndex];
    context.fillStyle = '#f5c542';
    context.beginPath();
    context.arc(demo.x * size, demo.y * size, size * 0.026, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#ffffff';
    context.lineWidth = 2;
    context.stroke();
  }
}

function paintStroke(context: CanvasRenderingContext2D, points: TracePoint[], size: number) {
  if (points.length < 2) return;
  const widths = strokeWidths(size);
  context.strokeStyle = '#5b8def';
  context.lineWidth = widths.child;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.setLineDash([]);
  drawPolyline(context, points, size);
}

export function TracingRenderer({ activity, onComplete, onUnlockSkip }: TracingRendererProps) {
  const { language } = useLearnI18n();
  const contentLanguage = contentLanguageForSubject(activity.subjectId, activity.skill);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const drawnRef = useRef<TracePoint[]>([]);
  const glyphOutlineRef = useRef<TracePoint[]>([]);
  const canvasSizeRef = useRef(MIN_CANVAS_SIZE);
  const demoTRef = useRef(0);
  const currentStrokeRef = useRef(0);
  const [hasStroke, setHasStroke] = useState(false);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentStroke, setCurrentStroke] = useState(0);

  const path = getTracePath(activity.content.patternId);
  const translatedLabel = translateTracePattern(contentLanguage, activity.content.patternId);
  const traceLabel = activity.content.patternId.startsWith('letter-')
    || activity.content.patternId.startsWith('number-')
    || activity.content.patternId.startsWith('devanagari-')
    ? translatedLabel ?? path.label
    : activity.content.displayLabel ?? translatedLabel ?? path.label;
  const isFontGlyph = activity.content.patternId.startsWith('devanagari-');

  const refreshStrokeState = useCallback(() => {
    const drawn = drawnRef.current;
    if (isFontGlyph) {
      setProgress(evaluateGlyphOutline(drawn, glyphOutlineRef.current).coverage);
      currentStrokeRef.current = 0;
      setCurrentStroke(0);
      return;
    }
    setProgress(coverageRatio(drawn, path));
    const next = path.segments.findIndex((segment) => segmentCoverage(drawn, segment, path) < STROKE_DONE);
    const strokeIndex = next === -1 ? path.segments.length - 1 : next;
    currentStrokeRef.current = strokeIndex;
    setCurrentStroke(strokeIndex);
  }, [isFontGlyph, path]);

  const redraw = useCallback((nextDemoT = demoTRef.current) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const size = canvasSizeRef.current;
    context.clearRect(0, 0, size, size);
    const showDemo = !drawingRef.current && !correct && drawnRef.current.length < 8;
    if (isFontGlyph) {
      paintGlyphGuide(context, traceLabel, size, glyphOutlineRef.current, correct);
    } else {
      paintGuide(
        context,
        path,
        size,
        drawnRef.current,
        currentStrokeRef.current,
        nextDemoT,
        showDemo,
      );
    }
    paintStroke(context, drawnRef.current, size);
  }, [correct, isFontGlyph, path, traceLabel]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const size = Math.max(MIN_CANVAS_SIZE, Math.min(wrap.clientWidth, 420));
    glyphOutlineRef.current = isFontGlyph ? createGlyphOutline(traceLabel, size) : [];
    if (size === canvasSizeRef.current && canvas.width === size && canvas.height === size) {
      redraw();
      return;
    }

    canvasSizeRef.current = size;
    canvas.width = size;
    canvas.height = size;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    redraw();
  }, [isFontGlyph, redraw, traceLabel]);

  useEffect(() => {
    drawnRef.current = [];
    demoTRef.current = 0;
    currentStrokeRef.current = 0;
    setHasStroke(false);
    setChecked(false);
    setCorrect(false);
    setFailCount(0);
    setProgress(0);
    setCurrentStroke(0);
  }, [activity.id, activity.content.patternId]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    syncCanvasSize();

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });
    observer.observe(wrap);

    return () => observer.disconnect();
  }, [syncCanvasSize, activity.content.patternId]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();

    function tick(now: number) {
      const elapsed = now - last;
      last = now;
      if (!drawingRef.current && !correct && drawnRef.current.length < 8) {
        demoTRef.current = (demoTRef.current + elapsed / 1400) % 1;
        redraw(demoTRef.current);
      }
      frame = window.requestAnimationFrame(tick);
    }

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [correct, redraw]);

  function addPoint(point: TracePoint) {
    drawnRef.current.push(point);
    setHasStroke(true);

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!context || !canvas) return;

    const size = canvasSizeRef.current;
    const points = drawnRef.current;
    if (points.length === 1) {
      context.fillStyle = '#5b8def';
      context.beginPath();
      context.arc(point.x * size, point.y * size, Math.max(4, size * 0.012), 0, Math.PI * 2);
      context.fill();
      return;
    }

    const previous = points[points.length - 2];
    context.strokeStyle = '#5b8def';
    context.lineWidth = strokeWidths(size).child;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(previous.x * size, previous.y * size);
    context.lineTo(point.x * size, point.y * size);
    context.stroke();
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (checked && correct) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    if (checked) {
      drawnRef.current = [];
      setChecked(false);
      setCorrect(false);
      refreshStrokeState();
      redraw();
    }
    addPoint(toNormalized(event.clientX, event.clientY, event.currentTarget));
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || (checked && correct)) return;
    event.preventDefault();
    addPoint(toNormalized(event.clientX, event.clientY, event.currentTarget));
  }

  function finishStroke() {
    drawingRef.current = false;
    refreshStrokeState();
    const result = isFontGlyph
      ? evaluateGlyphOutline(drawnRef.current, glyphOutlineRef.current)
      : evaluateTrace(drawnRef.current, path);
    if (result.passed) {
      setChecked(true);
      setCorrect(true);
      completeWithFeedback(true, onComplete, 900);
      redraw();
      return;
    }
    redraw();
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishStroke();
  }

  function clearDrawing() {
    drawnRef.current = [];
    setHasStroke(false);
    setChecked(false);
    setCorrect(false);
    setProgress(0);
    currentStrokeRef.current = 0;
    setCurrentStroke(0);
    redraw();
  }

  function checkTracing() {
    const result = isFontGlyph
      ? evaluateGlyphOutline(drawnRef.current, glyphOutlineRef.current)
      : evaluateTrace(drawnRef.current, path);
    setChecked(true);
    setCorrect(result.passed);
    refreshStrokeState();
    if (result.passed) {
      completeWithFeedback(true, onComplete, 900);
    } else {
      setFailCount((count) => {
        const next = count + 1;
        if (next >= 2) onUnlockSkip?.();
        return next;
      });
    }
  }

  const percent = Math.round(progress * 100);
  const strokeHint = isFontGlyph
    ? translateUi(language, 'tracing.hint.multi', { letter: traceLabel })
    : path.segments.length > 1
      ? translateUi(language, 'tracing.hint.stroke', {
          current: currentStroke + 1,
          total: path.segments.length,
          letter: traceLabel,
        })
      : translateUi(language, 'tracing.hint.single');

  return (
    <>
      <div className="learn-trace-wrap">
        <p className="learn-trace-target" aria-label={translateUi(language, 'tracing.target', { letter: traceLabel })}>
          {traceLabel}
        </p>
        <p className="learn-trace-hint">{strokeHint}</p>
        <div className="learn-trace-meter" aria-hidden="true">
          {!isFontGlyph
            ? path.segments.map((segment, index) => {
                const done = segmentCoverage(drawnRef.current, segment, path) >= STROKE_DONE;
                return (
                  <span
                    key={path.id + index}
                    className={`learn-trace-meter-dot ${done ? 'is-done' : ''} ${index === currentStroke ? 'is-current' : ''}`.trim()}
                  />
                );
              })
            : null}
          <span className="learn-trace-meter-label">{percent}%</span>
        </div>
        <div ref={wrapRef} className="learn-trace-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="learn-trace-canvas"
            aria-label={activity.instruction}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>
        <div className="learn-trace-actions">
          <button type="button" className="learn-btn learn-btn-secondary" onClick={clearDrawing}>
            {translateUi(language, 'tracing.clear')}
          </button>
          <button
            type="button"
            className="learn-btn"
            onClick={checkTracing}
            disabled={!hasStroke || (checked && correct)}
          >
            {translateUi(language, 'tracing.check')}
          </button>
        </div>
        {failCount > 0 && !correct ? (
          <p className="learn-trace-coach">{translateUi(language, 'tracing.coach')}</p>
        ) : null}
      </div>
      <ActivityFeedback answered={checked} correct={correct} />
    </>
  );
}
