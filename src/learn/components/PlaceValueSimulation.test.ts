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

    const exchanges = steps.filter((step) => step.kind === 'exchange');
    expect(exchanges.map((step) => [
      step.fromIndex,
      step.toIndex,
    ])).toEqual([[3, 2], [1, 0]]);
    expect(exchanges.map((step) => step.carryDigit)).toEqual([1, 1]);
    expect(steps.at(-1)).toMatchObject({ kind: 'complete', values: [4, 2, 8, 4] });
  });

  it('keeps the final carry in a new leftmost place', () => {
    const steps = buildPlaceValueSimulationSteps({
      operation: 'addition',
      left: 9999,
      right: 1,
      model: 'place-value',
    });

    expect(steps.at(-1)).toMatchObject({ kind: 'complete', values: [1, 0, 0, 0, 0] });
  });

  it('keeps the traded number visible separately from the subtraction answer', () => {
    const steps = buildPlaceValueSimulationSteps({
      operation: 'subtraction',
      left: 632,
      right: 218,
      model: 'place-value',
    });
    const exchange = steps.find((step) => step.kind === 'exchange');
    const subtractOnes = steps.find((step) => step.kind === 'subtract' && step.placeIndex === 2);

    expect(exchange).toMatchObject({
      kind: 'exchange',
      values: [6, 2, 12],
      resultValues: [null, null, null],
    });
    expect(subtractOnes).toMatchObject({
      kind: 'subtract',
      values: [6, 2, 12],
      resultValues: [null, null, 4],
      regroupedValues: [6, 2, 12],
    });
    expect(steps.at(-1)).toMatchObject({
      kind: 'complete',
      values: [4, 1, 4],
      regroupedValues: [6, 2, 12],
    });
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
    expect(steps.at(-1)).toMatchObject({
      kind: 'complete',
      values: [3, 8, 4, 4],
      regroupedValues: [5, 12, 9, 12],
    });
  });
});
