import type { TracePath, TracePoint } from './types';

function distance(a: TracePoint, b: TracePoint): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function distanceToSegment(point: TracePoint, start: TracePoint, end: TracePoint): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return distance(point, start);

  const t = Math.max(
    0,
    Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
  );
  return distance(point, { x: start.x + t * dx, y: start.y + t * dy });
}

function minDistanceToSegments(point: TracePoint, segments: TracePoint[][]): number {
  let min = Infinity;
  for (const segment of segments) {
    for (let index = 0; index < segment.length - 1; index++) {
      min = Math.min(min, distanceToSegment(point, segment[index], segment[index + 1]));
    }
  }
  return min;
}

function effectiveTolerance(path: TracePath): number {
  return path.multiStroke ? path.tolerance * 1.25 : path.tolerance;
}

function endedNearPath(end: TracePoint, path: TracePath): boolean {
  const tolerance = effectiveTolerance(path);
  if (distance(end, path.end) <= tolerance) return true;
  if (!path.multiStroke) return false;

  const tailStart = Math.floor(path.points.length * 0.5);
  return path.points.slice(tailStart).some((point) => distance(end, point) <= tolerance);
}

function stayedOnPath(sampled: TracePoint[], path: TracePath): boolean {
  const tolerance = effectiveTolerance(path);
  const onPathCount = sampled.filter(
    (point) => minDistanceToSegments(point, path.segments) <= tolerance,
  ).length;
  const requiredRatio = path.multiStroke ? 0.78 : 0.9;
  return onPathCount / sampled.length >= requiredRatio;
}

export function coverageRatio(drawn: TracePoint[], path: TracePath): number {
  const tolerance = effectiveTolerance(path);
  const sampledDrawn = drawn.filter(
    (_, index) => index % SAMPLE_STEP === 0 || index === drawn.length - 1,
  );
  const sampledGuide = path.points.filter((_, index) => index % 2 === 0);
  if (sampledGuide.length === 0) return 0;

  const covered = sampledGuide.filter((guidePoint) =>
    sampledDrawn.some((drawnPoint) => distance(drawnPoint, guidePoint) <= tolerance * 1.4),
  ).length;

  return covered / sampledGuide.length;
}

export function segmentCoverage(drawn: TracePoint[], segment: TracePoint[], path: TracePath): number {
  const tolerance = effectiveTolerance(path) * 1.4;
  const sampledDrawn = drawn.filter(
    (_, index) => index % SAMPLE_STEP === 0 || index === drawn.length - 1,
  );
  if (segment.length === 0) return 0;
  const sampledGuide = segment.filter((_, index) => index % 2 === 0);
  const covered = sampledGuide.filter((guidePoint) =>
    sampledDrawn.some((drawnPoint) => distance(drawnPoint, guidePoint) <= tolerance),
  ).length;
  return covered / sampledGuide.length;
}

export const STROKE_DONE = 0.62;

function guideCoverage(drawn: TracePoint[], path: TracePath): boolean {
  // A missing stem or vowel mark can change which letter the child wrote.
  if (path.id.startsWith('devanagari-')) {
    return path.segments.every((segment) => segmentCoverage(drawn, segment, path) >= STROKE_DONE);
  }
  const requiredRatio = path.multiStroke ? 0.52 : 0.68;
  return coverageRatio(drawn, path) >= requiredRatio;
}

function startedNearGuide(start: TracePoint, path: TracePath): boolean {
  const tolerance = effectiveTolerance(path);
  if (distance(start, path.start) <= tolerance) return true;
  if (!path.multiStroke) return false;
  return path.segments.some((segment) => distance(start, segment[0]) <= tolerance);
}

export interface TraceEvaluation {
  passed: boolean;
  startedNearGuide: boolean;
  endedNearGuide: boolean;
  stayedOnPath: boolean;
}

export interface GlyphOutlineEvaluation extends TraceEvaluation {
  coverage: number;
}

const MIN_DRAWN_POINTS = 12;
const SAMPLE_STEP = 3;

export function evaluateGlyphOutline(
  drawn: TracePoint[],
  outline: TracePoint[],
  tolerance = 0.045,
): GlyphOutlineEvaluation {
  if (drawn.length < MIN_DRAWN_POINTS || outline.length === 0) {
    return {
      passed: false,
      startedNearGuide: false,
      endedNearGuide: false,
      stayedOnPath: false,
      coverage: 0,
    };
  }

  const sampledDrawn = drawn.filter(
    (_, index) => index % SAMPLE_STEP === 0 || index === drawn.length - 1,
  );
  const closeToOutline = (point: TracePoint) =>
    outline.some((outlinePoint) => distance(point, outlinePoint) <= tolerance);
  const closeToDrawing = (point: TracePoint) =>
    sampledDrawn.some((drawnPoint) => distance(point, drawnPoint) <= tolerance);
  const onOutlineRatio =
    sampledDrawn.filter(closeToOutline).length / sampledDrawn.length;
  const coverage = outline.filter(closeToDrawing).length / outline.length;
  const startedNearGuide = closeToOutline(sampledDrawn[0]);
  const endedNearGuide = closeToOutline(sampledDrawn[sampledDrawn.length - 1]);
  const stayedOnPath = onOutlineRatio >= 0.78 && coverage >= 0.55;

  return {
    passed: startedNearGuide && onOutlineRatio >= 0.78 && coverage >= 0.55,
    startedNearGuide,
    endedNearGuide,
    stayedOnPath,
    coverage,
  };
}

export function evaluateTrace(drawn: TracePoint[], path: TracePath): TraceEvaluation {
  if (drawn.length < MIN_DRAWN_POINTS) {
    return {
      passed: false,
      startedNearGuide: false,
      endedNearGuide: false,
      stayedOnPath: false,
    };
  }

  const sampled = drawn.filter((_, index) => index % SAMPLE_STEP === 0 || index === drawn.length - 1);
  const startedNear = startedNearGuide(sampled[0], path);
  const endedNearGuide = endedNearPath(sampled[sampled.length - 1], path);
  const onPath = stayedOnPath(sampled, path);
  const coverage = guideCoverage(drawn, path);

  const passed = path.multiStroke
    ? startedNear && onPath && coverage
    : startedNear && endedNearGuide && onPath;

  return {
    passed,
    startedNearGuide: startedNear,
    endedNearGuide,
    stayedOnPath: onPath && coverage,
  };
}
