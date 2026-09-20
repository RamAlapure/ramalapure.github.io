import { describe, expect, it } from 'vitest';
import { sampleSvgPath, sampleSvgStrokes } from './sample-path';

describe('sampleSvgPath', () => {
  it('samples a horizontal line from 0 to 1', () => {
    const points = sampleSvgPath('M 10 50 L 90 50', 5, 100);
    expect(points).toHaveLength(5);
    expect(points[0]).toEqual({ x: 0.1, y: 0.5 });
    expect(points[4]).toEqual({ x: 0.9, y: 0.5 });
  });

  it('samples quadratic curves', () => {
    const points = sampleSvgPath('M 10 80 Q 50 20 90 80', 10, 100);
    expect(points).toHaveLength(10);
    expect(points[0].y).toBeGreaterThan(points[5].y);
  });

  it('samples each stroke independently', () => {
    const segments = sampleSvgStrokes(['M 10 20 L 10 80', 'M 50 20 L 50 80'], 8, 100);
    expect(segments).toHaveLength(2);
    expect(segments[0][0]).toEqual({ x: 0.1, y: 0.2 });
    expect(segments[1][0]).toEqual({ x: 0.5, y: 0.2 });
  });
});
