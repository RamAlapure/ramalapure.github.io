import type { TracePathAuthoring } from '../authoring';

// Keep the coverage radius below half the distance between the stems in आ.
const guide = { tolerance: 0.055, multiStroke: true, pointCount: 64 };

/** Shared Hindi and Marathi centre lines. Each path starts after a pen lift. */
export const letterGlyphsDevanagari: TracePathAuthoring[] = [
  {
    id: 'devanagari-a',
    label: 'अ',
    ...guide,
    strokes: [
      'M 24 24 C 54 11 62 45 32 45 C 69 43 57 80 38 73 Q 20 70 13 47',
      'M 48 49 Q 60 56 72 45',
      'M 84 20 H 72 V 85',
    ],
  },
  {
    id: 'devanagari-aa',
    label: 'आ',
    ...guide,
    strokes: [
      'M 20 24 C 45 12 53 45 27 45 C 59 43 50 80 31 73 Q 17 69 10 47',
      'M 41 49 Q 51 56 61 45',
      'M 92 20 H 61 V 85',
      'M 82 20 V 85',
    ],
  },
  {
    id: 'devanagari-ishort',
    label: 'इ',
    ...guide,
    strokes: [
      'M 24 18 H 76',
      'M 60 18 V 34 H 40 C 26 34 29 51 40 51 H 57 C 76 51 68 74 47 74 C 28 74 33 60 42 69 Q 53 83 68 90',
    ],
  },
  {
    id: 'devanagari-ee',
    label: 'ई',
    ...guide,
    strokes: [
      'M 24 30 H 76',
      'M 60 30 V 43 H 40 C 26 43 29 58 40 58 H 57 C 76 58 68 78 47 78 C 28 78 33 66 42 73 Q 53 85 68 92',
      'M 60 30 C 44 11 59 2 73 13',
    ],
  },
  {
    id: 'devanagari-ka',
    label: 'क',
    ...guide,
    strokes: [
      'M 10 20 H 90',
      'M 50 20 V 85',
      'M 50 49 C 38 30 17 33 17 53 C 17 73 43 73 50 53 C 68 17 99 49 69 70',
    ],
  },
  {
    id: 'devanagari-ga',
    label: 'ग',
    ...guide,
    strokes: [
      'M 16 20 H 84',
      'M 40 20 V 62 Q 19 45 40 50',
      'M 70 20 V 85',
    ],
  },
  {
    id: 'devanagari-ja',
    label: 'ज',
    ...guide,
    strokes: [
      'M 20 20 H 87',
      'M 74 20 V 85',
      'M 74 43 H 42 C 77 67 30 97 18 40',
    ],
  },
  {
    id: 'devanagari-da',
    label: 'द',
    ...guide,
    strokes: [
      'M 20 20 H 80',
      'M 63 20 V 39 H 48 C 15 39 20 78 51 74 C 83 70 65 40 60 62 Q 58 75 76 87',
    ],
  },
  {
    id: 'devanagari-ba',
    label: 'ब',
    ...guide,
    strokes: [
      'M 16 20 H 84',
      'M 71 20 V 85',
      'M 71 47 C 46 24 21 38 26 58 C 30 76 56 77 71 63',
      'M 35 39 L 59 70',
    ],
  },
  {
    id: 'devanagari-pha',
    label: 'फ',
    ...guide,
    strokes: [
      'M 10 20 H 90',
      'M 49 20 V 85',
      'M 18 20 V 48 C 18 69 41 64 49 51 C 68 20 99 48 69 70',
    ],
  },
  {
    id: 'devanagari-ha',
    label: 'ह',
    ...guide,
    strokes: [
      'M 20 20 H 80',
      'M 62 20 V 38 H 43 Q 24 38 40 54',
      'M 59 70 C 84 55 51 41 36 56 Q 22 73 62 88',
    ],
  },
  {
    id: 'devanagari-la',
    label: 'ल',
    ...guide,
    strokes: [
      'M 12 20 H 88',
      'M 77 20 V 85',
      'M 77 40 Q 55 32 51 53 C 41 19 3 52 50 76',
    ],
  },
  {
    id: 'devanagari-e',
    label: 'ए',
    ...guide,
    strokes: [
      'M 21 20 H 79',
      'M 31 20 V 55 C 31 69 74 69 62 88',
      'M 65 20 V 50 Q 65 60 53 55',
    ],
  },
  {
    id: 'devanagari-1',
    label: '१',
    ...guide,
    strokes: [
      'M 43 40 C 17 19 52 5 59 26 Q 64 41 38 62',
      'M 38 62 Q 54 74 60 86',
    ],
  },
  {
    id: 'devanagari-2',
    label: '२',
    ...guide,
    strokes: [
      'M 30 21 C 66 5 75 50 42 52 C 27 54 28 36 38 46',
      'M 38 46 Q 48 70 60 86',
    ],
  },
];
