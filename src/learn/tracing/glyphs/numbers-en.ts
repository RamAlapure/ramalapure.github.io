import type { TracePathAuthoring } from '../authoring';

/** Simplified digit strokes (0–9). */
export const numberGlyphsEn: TracePathAuthoring[] = [
  {
    id: 'number-0',
    label: '0',
    tolerance: 0.12,
    strokes: [
      'M 50 22 C 70 22 78 36 78 50 C 78 64 70 78 50 78 C 30 78 22 64 22 50 C 22 36 30 22 50 22 Z',
    ],
  },
  {
    id: 'number-1',
    label: '1',
    tolerance: 0.11,
    multiStroke: true,
    strokes: ['M 42 28 L 50 20', 'M 50 20 L 50 82'],
    pointCount: 14,
  },
  {
    id: 'number-2',
    label: '2',
    tolerance: 0.14,
    multiStroke: true,
    strokes: ['M 22 32 L 72 32', 'M 72 32 Q 78 62 28 82', 'M 28 82 L 76 82'],
    pointCount: 14,
  },
  {
    id: 'number-3',
    label: '3',
    tolerance: 0.14,
    multiStroke: true,
    strokes: ['M 28 28 L 68 28', 'M 68 28 Q 72 50 68 50', 'M 68 50 Q 72 72 28 72'],
    pointCount: 16,
  },
  {
    id: 'number-4',
    label: '4',
    tolerance: 0.14,
    multiStroke: true,
    strokes: ['M 58 22 L 28 58', 'M 28 58 L 72 58', 'M 58 22 L 58 82'],
    pointCount: 14,
  },
  {
    id: 'number-5',
    label: '5',
    tolerance: 0.14,
    multiStroke: true,
    strokes: ['M 68 28 L 32 28 L 32 50 Q 68 48 68 68 Q 68 82 32 82'],
    pointCount: 20,
  },
  {
    id: 'number-6',
    label: '6',
    tolerance: 0.14,
    strokes: ['M 68 32 Q 28 32 28 55 Q 28 78 52 78 Q 72 78 72 58 Q 72 42 52 42 Q 38 42 38 55'],
    pointCount: 24,
  },
  {
    id: 'number-7',
    label: '7',
    tolerance: 0.13,
    multiStroke: true,
    strokes: ['M 28 28 L 72 28', 'M 72 28 L 42 82'],
    pointCount: 16,
  },
  {
    id: 'number-8',
    label: '8',
    tolerance: 0.13,
    multiStroke: true,
    strokes: [
      'M 50 22 C 68 22 74 34 74 44 C 74 52 68 56 50 56 C 32 56 26 52 26 44 C 26 34 32 22 50 22',
      'M 50 56 C 68 56 74 64 74 72 C 74 82 68 86 50 86 C 32 86 26 82 26 72 C 26 64 32 56 50 56',
    ],
    pointCount: 20,
  },
  {
    id: 'number-9',
    label: '9',
    tolerance: 0.14,
    strokes: ['M 72 48 Q 72 22 50 22 Q 28 22 28 45 Q 28 68 50 68 Q 62 68 62 55 L 62 82'],
    pointCount: 24,
  },
];
