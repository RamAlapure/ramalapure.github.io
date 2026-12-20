import { describe, expect, it } from 'vitest';
import type { ActivityAuthoring } from '../content/types';
import { getTracePath, listTracePatternIds } from '../tracing/registry';
import { localizeAuthoring } from './localize';

describe('tracing localization', () => {
  it('keeps every authored glyph valid and in its original script', () => {
    for (const language of ['hi', 'mr'] as const) {
      for (const patternId of listTracePatternIds()) {
        const label = getTracePath(patternId).label;
        const definition: ActivityAuthoring = {
          id: `test-${patternId}`,
          type: 'TRACING',
          subjectId: 'writing',
          skill: 'tracing-letters',
          ageGroup: 'grade1',
          difficulty: 2,
          instructionKey: 'writing-letter-a',
          patternId,
          displayLabel: label,
        };

        const localized = localizeAuthoring(definition, language);
        expect(localized.type).toBe('TRACING');
        if (localized.type !== 'TRACING') throw new Error('Expected a tracing activity.');
        expect(localized.patternId).toBe(patternId);
        expect(localized.displayLabel).toBe(label);
        expect(getTracePath(localized.patternId).label).toBe(label);
      }
    }
  });
});
