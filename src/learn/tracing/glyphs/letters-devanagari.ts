import type { TracePathAuthoring } from '../authoring';

/**
 * Kindergarten Devanagari stroke guides (viewBox 0–100).
 * Headline + stem + distinctive bowl/hook — not Latin lookalikes.
 */
export const letterGlyphsDevanagari: TracePathAuthoring[] = [
  {
    id: 'devanagari-a',
    label: 'अ',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 84',
      'M 64 20 V 84',
      'M 64 40 Q 20 26 18 54 Q 18 82 56 84',
    ],
  },
  {
    id: 'devanagari-aa',
    label: 'आ',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 12 20 H 74',
      'M 56 20 V 84',
      'M 56 40 Q 16 26 14 54 Q 14 82 48 84',
      'M 86 20 V 84',
    ],
  },
  {
    id: 'devanagari-ishort',
    label: 'इ',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 22 20 H 78',
      'M 38 20 V 54 Q 38 72 54 78 Q 70 84 78 70 Q 82 60 68 52',
    ],
  },
  {
    id: 'devanagari-ee',
    label: 'ई',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 22 20 H 78',
      'M 38 20 V 54 Q 38 72 54 78 Q 70 84 78 70 Q 82 60 68 52',
      'M 58 20 Q 62 7 76 8 Q 86 8 84 20',
    ],
  },
  {
    id: 'devanagari-ka',
    label: 'क',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 38 20 V 84',
      'M 38 40 Q 80 26 78 54 Q 76 78 42 82',
    ],
  },
  {
    id: 'devanagari-ga',
    label: 'ग',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 34 20 V 84',
      'M 34 20 H 78 Q 82 38 50 46',
    ],
  },
  {
    id: 'devanagari-ja',
    label: 'ज',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 36 20 V 84',
      'M 36 50 H 74 Q 86 52 80 74 Q 74 86 52 84',
    ],
  },
  {
    id: 'devanagari-da',
    label: 'द',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 26 30 Q 50 10 78 32',
      'M 50 30 V 84',
      'M 50 84 Q 22 70 26 44',
    ],
  },
  {
    id: 'devanagari-ba',
    label: 'ब',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 34 20 V 84',
      'M 34 30 Q 82 38 34 56 Q 84 68 34 84',
    ],
  },
  {
    id: 'devanagari-pha',
    label: 'फ',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 38 20 V 84',
      'M 38 22 Q 80 32 38 52',
      'M 56 10 H 72',
    ],
  },
  {
    id: 'devanagari-ha',
    label: 'ह',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 32 20 V 84',
      'M 32 48 Q 64 24 80 50 V 84',
    ],
  },
  {
    id: 'devanagari-la',
    label: 'ल',
    tolerance: 0.16,
    multiStroke: true,
    strokes: [
      'M 14 20 H 86',
      'M 36 20 V 84',
      'M 36 46 Q 82 36 80 64 Q 78 86 36 84',
    ],
  },
  {
    id: 'devanagari-e',
    label: 'ए',
    tolerance: 0.15,
    multiStroke: true,
    strokes: [
      'M 30 22 V 84',
      'M 30 22 H 76',
      'M 76 22 V 84',
    ],
  },
  {
    id: 'devanagari-1',
    label: '१',
    tolerance: 0.15,
    multiStroke: true,
    strokes: [
      'M 62 16 Q 80 42 38 84',
      'M 38 84 H 70',
    ],
  },
  {
    id: 'devanagari-2',
    label: '२',
    tolerance: 0.15,
    multiStroke: true,
    strokes: [
      'M 22 34 Q 50 12 78 34',
      'M 78 34 L 30 84 H 80',
    ],
  },
];
