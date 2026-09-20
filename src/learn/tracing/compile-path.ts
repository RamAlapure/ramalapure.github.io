import type { TracePathAuthoring } from './authoring';
import { pathFromSegments } from './geometry';
import { sampleSvgStrokes } from './sample-path';
import type { TracePath } from './types';

export function compileTracePath(authoring: TracePathAuthoring): TracePath {
  const tolerance = authoring.tolerance ?? 0.12;
  const multiStroke = authoring.multiStroke ?? (authoring.strokes?.length ?? authoring.segments?.length ?? 1) > 1;

  let segments: TracePath['segments'];
  if (authoring.segments) {
    segments = authoring.segments;
  } else if (authoring.strokes) {
    segments = sampleSvgStrokes(
      authoring.strokes,
      authoring.pointCount ?? 28,
      authoring.viewBox ?? 100,
    );
  } else {
    throw new Error(`Trace path "${authoring.id}" needs strokes or segments.`);
  }

  return pathFromSegments(
    authoring.id as TracePath['id'],
    authoring.label,
    segments,
    tolerance,
    multiStroke,
  );
}
