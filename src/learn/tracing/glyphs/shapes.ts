import type { TracePathAuthoring } from '../authoring';

/** Pre-writing shapes and basic forms — SVG-authored, viewBox 0–100. */
export const shapeGlyphs: TracePathAuthoring[] = [
  {
    id: 'line-horizontal',
    label: 'Straight line',
    tolerance: 0.1,
    strokes: ['M 12 50 L 88 50'],
  },
  {
    id: 'line-vertical',
    label: 'Straight line',
    tolerance: 0.1,
    strokes: ['M 50 12 L 50 88'],
  },
  {
    id: 'curve',
    label: 'Curve',
    tolerance: 0.1,
    strokes: ['M 12 78 Q 50 18 88 78'],
  },
  {
    id: 'circle',
    label: 'Circle',
    tolerance: 0.11,
    strokes: [
      'M 50 18 C 74 18 82 34 82 50 C 82 66 74 82 50 82 C 26 82 18 66 18 50 C 18 34 26 18 50 18 Z',
    ],
  },
  {
    id: 'zigzag',
    label: 'Zig-zag',
    tolerance: 0.12,
    multiStroke: true,
    strokes: [
      'M 10 30 L 30 70',
      'M 30 70 L 50 30',
      'M 50 30 L 70 70',
      'M 70 70 L 90 30',
    ],
    pointCount: 12,
  },
  {
    id: 'shape-triangle',
    label: 'Triangle',
    tolerance: 0.12,
    multiStroke: true,
    strokes: [
      'M 50 18 L 20 82',
      'M 20 82 L 80 82',
      'M 80 82 L 50 18',
    ],
    pointCount: 16,
  },
];
