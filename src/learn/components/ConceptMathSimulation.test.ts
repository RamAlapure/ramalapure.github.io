import { describe, expect, it } from 'vitest';
import { buildNumberLineSteps, buildTenFrameSteps } from './ConceptMathSimulation';

describe('grade-appropriate concept simulation steps', () => {
  it('splits a two-digit number-line jump into tens and ones', () => {
    expect(buildNumberLineSteps({
      operation: 'addition',
      left: 28,
      right: 15,
      model: 'number-line',
    })).toEqual([
      { kind: 'start', current: 28 },
      { kind: 'jump', from: 28, to: 38, amount: 10 },
      { kind: 'jump', from: 38, to: 43, amount: 5 },
      { kind: 'complete', current: 43 },
    ]);
  });

  it('shows a ten-frame exchange when subtraction crosses a ten', () => {
    expect(buildTenFrameSteps({
      operation: 'subtraction',
      left: 13,
      right: 5,
      model: 'ten-frame',
    })).toEqual(['start', 'exchange', 'subtract', 'complete']);
  });
});
