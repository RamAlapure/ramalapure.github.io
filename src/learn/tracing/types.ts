export type TracePatternId =
  | 'line-horizontal'
  | 'line-vertical'
  | 'curve'
  | 'circle'
  | 'zigzag'
  | 'shape-triangle'
  | `letter-${string}`
  | `number-${string}`
  | `devanagari-${string}`;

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
