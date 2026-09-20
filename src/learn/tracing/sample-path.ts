import type { TracePoint } from './types';

interface Point {
  x: number;
  y: number;
}

type PathSegment =
  | { kind: 'line'; from: Point; to: Point }
  | { kind: 'quad'; from: Point; control: Point; to: Point }
  | { kind: 'cubic'; from: Point; c1: Point; c2: Point; to: Point };

function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function quadPoint(from: Point, control: Point, to: Point, t: number): Point {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * from.x + 2 * inverse * t * control.x + t * t * to.x,
    y: inverse * inverse * from.y + 2 * inverse * t * control.y + t * t * to.y,
  };
}

function cubicPoint(from: Point, c1: Point, c2: Point, to: Point, t: number): Point {
  const inverse = 1 - t;
  const a = inverse * inverse * inverse;
  const b = 3 * inverse * inverse * t;
  const c = 3 * inverse * t * t;
  const d = t * t * t;
  return {
    x: a * from.x + b * c1.x + c * c2.x + d * to.x,
    y: a * from.y + b * c1.y + c * c2.y + d * to.y,
  };
}

function sampleSegment(segment: PathSegment, count: number): Point[] {
  if (count < 2) return [];

  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    switch (segment.kind) {
      case 'line':
        return {
          x: segment.from.x + (segment.to.x - segment.from.x) * t,
          y: segment.from.y + (segment.to.y - segment.from.y) * t,
        };
      case 'quad':
        return quadPoint(segment.from, segment.control, segment.to, t);
      case 'cubic':
        return cubicPoint(segment.from, segment.c1, segment.c2, segment.to, t);
      default: {
        const unexpected: never = segment;
        return unexpected;
      }
    }
  });
}

function segmentLength(segment: PathSegment): number {
  const samples = sampleSegment(segment, 12);
  let length = 0;
  for (let index = 1; index < samples.length; index++) {
    length += distance(samples[index - 1], samples[index]);
  }
  return length;
}

function tokenizePath(d: string): string[] {
  const tokens: string[] = [];
  const pattern = /([a-zA-Z])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(d)) !== null) {
    tokens.push(match[1] ?? match[2]);
  }
  return tokens;
}

function parseSvgPath(d: string): PathSegment[] {
  const tokens = tokenizePath(d);
  const segments: PathSegment[] = [];
  let index = 0;
  let current: Point = { x: 0, y: 0 };
  let subpathStart: Point = { x: 0, y: 0 };
  let command = '';

  function readNumber(): number {
    const value = tokens[index];
    index += 1;
    return Number(value);
  }

  function nextPoint(relative: boolean): Point {
    const x = readNumber();
    const y = readNumber();
    if (relative) {
      current = { x: current.x + x, y: current.y + y };
    } else {
      current = { x, y };
    }
    return current;
  }

  while (index < tokens.length) {
    const token = tokens[index];
    if (/[a-zA-Z]/.test(token)) {
      command = token;
      index += 1;
    } else if (!command) {
      throw new Error(`Invalid SVG path: missing command near token "${token}"`);
    }

    const relative = command === command.toLowerCase();
    const upper = command.toUpperCase();

    switch (upper) {
      case 'M': {
        const point = nextPoint(relative);
        subpathStart = point;
        command = relative ? 'l' : 'L';
        break;
      }
      case 'L': {
        const from = current;
        const to = nextPoint(relative);
        segments.push({ kind: 'line', from, to });
        break;
      }
      case 'H': {
        const from = current;
        const x = readNumber();
        const to = { x: relative ? current.x + x : x, y: current.y };
        current = to;
        segments.push({ kind: 'line', from, to });
        break;
      }
      case 'V': {
        const from = current;
        const y = readNumber();
        const to = { x: current.x, y: relative ? current.y + y : y };
        current = to;
        segments.push({ kind: 'line', from, to });
        break;
      }
      case 'Q': {
        const from = current;
        const control = nextPoint(relative);
        const to = nextPoint(relative);
        segments.push({ kind: 'quad', from, control, to });
        break;
      }
      case 'C': {
        const from = current;
        const c1 = nextPoint(relative);
        const c2 = nextPoint(relative);
        const to = nextPoint(relative);
        segments.push({ kind: 'cubic', from, c1, c2, to });
        break;
      }
      case 'Z': {
        if (current.x !== subpathStart.x || current.y !== subpathStart.y) {
          segments.push({ kind: 'line', from: current, to: subpathStart });
        }
        current = subpathStart;
        break;
      }
      default:
        throw new Error(`Unsupported SVG path command: ${command}`);
    }
  }

  return segments;
}

/** Sample an SVG path `d` string into normalized 0–1 coordinates. */
export function sampleSvgPath(d: string, pointCount = 28, viewBox = 100): TracePoint[] {
  const pathSegments = parseSvgPath(d);
  if (pathSegments.length === 0) return [];

  const lengths = pathSegments.map(segmentLength);
  const totalLength = lengths.reduce((sum, value) => sum + value, 0);
  if (totalLength === 0) return [];

  function pointOnSegment(segment: PathSegment, localT: number): Point {
    switch (segment.kind) {
      case 'line':
        return {
          x: segment.from.x + (segment.to.x - segment.from.x) * localT,
          y: segment.from.y + (segment.to.y - segment.from.y) * localT,
        };
      case 'quad':
        return quadPoint(segment.from, segment.control, segment.to, localT);
      case 'cubic':
        return cubicPoint(segment.from, segment.c1, segment.c2, segment.to, localT);
      default: {
        const unexpected: never = segment;
        return unexpected;
      }
    }
  }

  const points: TracePoint[] = [];
  for (let index = 0; index < pointCount; index++) {
    const target = (index / (pointCount - 1)) * totalLength;
    let walked = 0;
    for (let segmentIndex = 0; segmentIndex < pathSegments.length; segmentIndex++) {
      const segment = pathSegments[segmentIndex];
      const length = lengths[segmentIndex];
      if (walked + length >= target || segmentIndex === pathSegments.length - 1) {
        const localT = length === 0 ? 0 : Math.min(1, (target - walked) / length);
        const point = pointOnSegment(segment, localT);
        points.push({ x: point.x / viewBox, y: point.y / viewBox });
        break;
      }
      walked += length;
    }
  }

  return points;
}

/** Sample each SVG stroke independently (pen lifts between strokes). */
export function sampleSvgStrokes(
  strokes: string[],
  pointCount = 28,
  viewBox = 100,
): TracePoint[][] {
  return strokes.map((stroke) => sampleSvgPath(stroke, pointCount, viewBox));
}
