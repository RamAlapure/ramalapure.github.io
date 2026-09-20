import { describe, expect, it } from 'vitest';
import { getTracePath, isTracePatternId, listTracePatternIds } from './registry';

describe('trace registry', () => {
  it('includes full latin alphabet and digits', () => {
    const ids = listTracePatternIds();
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
      expect(ids).toContain(`letter-${letter}`);
    }
    for (const digit of '0123456789') {
      expect(ids).toContain(`number-${digit}`);
    }
  });

  it('validates known pattern ids', () => {
    expect(isTracePatternId('letter-z')).toBe(true);
    expect(isTracePatternId('number-9')).toBe(true);
    expect(isTracePatternId('not-a-pattern')).toBe(false);
  });

  it('compiles SVG-authored paths with segments', () => {
    const path = getTracePath('letter-o');
    expect(path.segments.length).toBeGreaterThan(0);
    expect(path.points.length).toBeGreaterThan(10);
    expect(path.start.x).toBeGreaterThan(0);
  });

  it('compiles Devanagari क as headline + stem + hook', () => {
    const path = getTracePath('devanagari-ka');
    expect(path.label).toBe('क');
    expect(path.segments.length).toBe(3);
    const headline = path.segments[0];
    const yVariance = Math.max(...headline.map((point) => point.y)) - Math.min(...headline.map((point) => point.y));
    expect(yVariance).toBeLessThan(0.05);
    expect(isTracePatternId('devanagari-c')).toBe(true);
  });
});
