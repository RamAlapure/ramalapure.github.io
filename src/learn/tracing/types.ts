type LatinLetter = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j'
  | 'k' | 'l' | 'm' | 'n' | 'o' | 'p' | 'q' | 'r' | 's' | 't' | 'u' | 'v' | 'w' | 'x' | 'y' | 'z';
type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
type DevanagariGlyph =
  | 'a'
  | 'aa'
  | 'ishort'
  | 'ee'
  | 'ka'
  | 'ga'
  | 'ja'
  | 'da'
  | 'ba'
  | 'pha'
  | 'ha'
  | 'la'
  | 'e'
  | '1'
  | '2';

export type TracePatternId =
  | 'line-horizontal'
  | 'line-vertical'
  | 'curve'
  | 'circle'
  | 'zigzag'
  | 'shape-triangle'
  | `letter-${LatinLetter}`
  | `number-${Digit}`
  | `devanagari-${DevanagariGlyph}`;

export interface TracePoint {
  x: number;
  y: number;
}

export interface TracePath {
  id: TracePatternId;
  label: string;
  points: TracePoint[];
  /** Separate strokes; guide and scoring skip jumps between segments. */
  segments: TracePoint[][];
  start: TracePoint;
  end: TracePoint;
  tolerance: number;
  /** Letters and shapes traced in multiple strokes — relax end-dot check. */
  multiStroke?: boolean;
}
