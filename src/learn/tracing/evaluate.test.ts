import { describe, expect, it } from 'vitest';
import { evaluateGlyphOutline, evaluateTrace } from './evaluate';
import { getTracePath } from './paths';
import { linePoints, pathFromSegments } from './geometry';

describe('evaluateTrace', () => {
  it('rejects traces with too few points', () => {
    const path = getTracePath('line-horizontal');
    const result = evaluateTrace([{ x: 0.1, y: 0.5 }], path);
    expect(result.passed).toBe(false);
  });

  it('accepts a trace along a horizontal guide', () => {
    const path = getTracePath('line-horizontal');
    const drawn = linePoints(path.start, path.end, 24);
    const result = evaluateTrace(drawn, path);
    expect(result.passed).toBe(true);
    expect(result.startedNearGuide).toBe(true);
    expect(result.endedNearGuide).toBe(true);
  });

  it('accepts multi-stroke traces with coverage', () => {
    const path = getTracePath('letter-a');
    const drawn = path.segments.flatMap((segment) => linePoints(segment[0], segment[segment.length - 1], 16));
    const result = evaluateTrace(drawn, path);
    expect(result.passed).toBe(true);
  });

  it('accepts a multi-stroke letter that starts on a later stroke', () => {
    const path = getTracePath('letter-a');
    const reordered = [...path.segments.slice(1), path.segments[0]];
    const drawn = reordered.flatMap((segment) => linePoints(segment[0], segment[segment.length - 1], 16));
    const result = evaluateTrace(drawn, path);
    expect(result.passed).toBe(true);
    expect(result.startedNearGuide).toBe(true);
  });

  it('rejects traces that start far from the guide', () => {
    const path = pathFromSegments('line-horizontal', 'line', [
      linePoints({ x: 0.12, y: 0.5 }, { x: 0.88, y: 0.5 }),
    ]);
    const drawn = linePoints({ x: 0.8, y: 0.2 }, { x: 0.85, y: 0.25 }, 20);
    const result = evaluateTrace(drawn, path);
    expect(result.passed).toBe(false);
    expect(result.startedNearGuide).toBe(false);
  });
});

describe('evaluateGlyphOutline', () => {
  const outline = Array.from({ length: 25 }, (_, index) => ({
    x: 0.1 + (index / 24) * 0.8,
    y: 0.5,
  }));

  it('accepts a trace that follows and covers a glyph outline', () => {
    const result = evaluateGlyphOutline(outline, outline);
    expect(result.passed).toBe(true);
    expect(result.coverage).toBe(1);
  });

  it('rejects a trace that misses the glyph outline', () => {
    const drawn = Array.from({ length: 25 }, (_, index) => ({
      x: 0.1 + (index / 24) * 0.8,
      y: 0.2,
    }));
    expect(evaluateGlyphOutline(drawn, outline).passed).toBe(false);
  });
});
