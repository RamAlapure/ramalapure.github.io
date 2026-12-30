import { describe, expect, it } from 'vitest';
import { buildPlaceValueSimulationSteps } from './PlaceValueSimulation';

describe('place-value simulation steps', () => {
  it('shows each addition carry and produces the correct result', () => {
    const steps = buildPlaceValueSimulationSteps({
      operation: 'addition',
      left: 2748,
      right: 1536,
      model: 'place-value',
    });

    expect(steps.filter((step) => step.kind === 'exchange').map((step) => [
      step.fromIndex,
      step.toIndex,
    ])).toEqual([[3, 2], [1, 0]]);
    expect(steps.at(-1)).toMatchObject({ kind: 'complete', values: [4, 2, 8, 4] });
  });

  it('regroups across a zero before subtracting each place', () => {
    const steps = buildPlaceValueSimulationSteps({
      operation: 'subtraction',
      left: 6302,
      right: 2458,
      model: 'place-value',
    });
    const exchanges = steps.filter((step) => step.kind === 'exchange');

    expect(exchanges.map((step) => [step.fromIndex, step.toIndex])).toEqual([
      [1, 2],
      [2, 3],
      [0, 1],
    ]);
    expect(exchanges[0]).toMatchObject({ values: [6, 2, 10, 2] });
    expect(exchanges[1]).toMatchObject({ values: [6, 2, 9, 12] });
    expect(steps.at(-1)).toMatchObject({ kind: 'complete', values: [3, 8, 4, 4] });
  });
});
