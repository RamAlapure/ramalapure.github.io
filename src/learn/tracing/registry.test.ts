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
    expect(isTracePatternId('devanagari-ka')).toBe(true);
    expect(isTracePatternId('devanagari-k')).toBe(false);
    expect(isTracePatternId('devanagari-c')).toBe(false);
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
  });

  it('keeps short and long Devanagari i as distinct correctly labelled glyphs', () => {
    const shortI = getTracePath('devanagari-ishort');
    const longI = getTracePath('devanagari-ee');

    expect(shortI.label).toBe('इ');
    expect(longI.label).toBe('ई');
    expect(shortI.segments).toHaveLength(2);
    expect(longI.segments).toHaveLength(3);
    expect(shortI.points).not.toEqual(longI.points);
  });

  it('provides ordered multi-stroke paths for every Devanagari glyph', () => {
    const devanagariIds = listTracePatternIds().filter((id) => id.startsWith('devanagari-'));

    expect(devanagariIds).toHaveLength(15);
    for (const id of devanagariIds) {
      const path = getTracePath(id);
      expect(path.multiStroke).toBe(true);
      expect(path.segments.length).toBeGreaterThan(1);
    }
  });

  it('uses the conventional left stem for D and an S curve distinct from C', () => {
    const letterD = getTracePath('letter-d');
    const letterS = getTracePath('letter-s');
    const letterC = getTracePath('letter-c');
    const dStem = letterD.segments[0];

    expect(dStem[0].x).toBeLessThan(0.5);
    expect(dStem[dStem.length - 1].x).toBeLessThan(0.5);
    expect(letterS.points).not.toEqual(letterC.points);
    expect(letterS.start.x).toBeGreaterThan(letterS.end.x);
  });

  it('keeps all trace geometry finite and within the normalized canvas', () => {
    for (const id of listTracePatternIds()) {
      const path = getTracePath(id);
      expect(path.label.length).toBeGreaterThan(0);
      expect(path.segments.length).toBeGreaterThan(0);
      for (const segment of path.segments) {
        expect(segment.length).toBeGreaterThan(1);
        for (const point of segment) {
          expect(Number.isFinite(point.x)).toBe(true);
          expect(Number.isFinite(point.y)).toBe(true);
          expect(point.x).toBeGreaterThanOrEqual(0);
          expect(point.x).toBeLessThanOrEqual(1);
          expect(point.y).toBeGreaterThanOrEqual(0);
          expect(point.y).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});
