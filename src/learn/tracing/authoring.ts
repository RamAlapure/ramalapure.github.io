import type { TracePatternId, TracePoint } from './types';

/** Authoring definition for a trace pattern — SVG strokes or pre-sampled segments. */
export interface TracePathAuthoring {
  id: TracePatternId;
  label: string;
  tolerance?: number;
  multiStroke?: boolean;
  /** SVG path `d` per pen lift, in viewBox coordinates (default 100). */
  strokes?: string[];
  /** Pre-sampled normalized (0–1) segments — used when strokes are omitted. */
  segments?: TracePoint[][];
  viewBox?: number;
  pointCount?: number;
}
