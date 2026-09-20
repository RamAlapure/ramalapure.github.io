import type { TracePath, TracePoint } from './types';

export function linePoints(start: TracePoint, end: TracePoint, count = 24): TracePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return {
      x: start.x + (end.x - start.x) * t,
      y: start.y + (end.y - start.y) * t,
    };
  });
}

export function quadraticCurvePoints(
  start: TracePoint,
  control: TracePoint,
  end: TracePoint,
  count = 28,
): TracePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const inverse = 1 - t;
    return {
      x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
      y: inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y,
    };
  });
}

export function circlePoints(center: TracePoint, radius: number, count = 40): TracePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    };
  });
}

export function pathFromSegments(
  id: TracePath['id'],
  label: string,
  segments: TracePoint[][],
  tolerance = 0.1,
  multiStroke = false,
): TracePath {
  const points = segments.flat();
  return {
    id,
    label,
    points,
    segments,
    start: points[0],
    end: points[points.length - 1],
    tolerance,
    multiStroke,
  };
}

export function pathFromPoints(
  id: TracePath['id'],
  label: string,
  points: TracePoint[],
  tolerance = 0.1,
): TracePath {
  return pathFromSegments(id, label, [points], tolerance);
}
