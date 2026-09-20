import { compileTracePath } from './compile-path';
import { letterGlyphsDevanagari } from './glyphs/letters-devanagari';
import { letterGlyphsEn } from './glyphs/letters-en';
import { numberGlyphsEn } from './glyphs/numbers-en';
import { shapeGlyphs } from './glyphs/shapes';
import type { TracePath, TracePatternId } from './types';

const svgGlyphs = [
  ...shapeGlyphs,
  ...letterGlyphsEn,
  ...numberGlyphsEn,
  ...letterGlyphsDevanagari,
];

const compiledSvgPaths = svgGlyphs.map((glyph) => compileTracePath(glyph));

export const tracePaths: Record<string, TracePath> = Object.fromEntries(
  compiledSvgPaths.map((path) => [path.id, path] as const),
);

export function isTracePatternId(patternId: string): patternId is TracePatternId {
  return patternId in tracePaths;
}

export function getTracePath(patternId: TracePatternId): TracePath {
  const path = tracePaths[patternId];
  if (!path) {
    throw new Error(`Unknown trace pattern: ${patternId}`);
  }
  return path;
}

export function listTracePatternIds(): TracePatternId[] {
  return Object.keys(tracePaths) as TracePatternId[];
}
