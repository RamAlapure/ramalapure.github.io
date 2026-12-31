import { describe, expect, it } from 'vitest';
import { buildNumberLineSteps, buildTenFrameSteps } from './ConceptMathSimulation';
import { buildMultiplicationSimulationSteps } from './MultiplicationSimulation';
import { getAllCatalogs } from '../i18n/catalog';

describe('grade-appropriate concept simulation steps', () => {
  it('shows number-line symbols with their spoken meanings in every language', () => {
    const catalogs = getAllCatalogs();

    expect(catalogs.en.ui['concepts.sim.numberLineAddComplete']).toContain('plus sign (+)');
    expect(catalogs.en.ui['concepts.sim.numberLineAddComplete']).toContain('equals sign (=)');
    expect(catalogs.en.ui['concepts.sim.numberLineSubtractComplete']).toContain('minus sign (−)');
    expect(catalogs.en.ui['concepts.sim.objects.addComplete']).toContain('plus sign (+)');
    expect(catalogs.en.ui['concepts.sim.objects.subtractComplete']).toContain('minus sign (−)');
    expect(catalogs.en.ui['concepts.sim.objects.subtractComplete']).toContain('equals (=)');
    expect(catalogs.hi.ui['concepts.sim.numberLineAddComplete']).toContain('(+)');
    expect(catalogs.hi.ui['concepts.sim.numberLineSubtractComplete']).toContain('(−)');
    expect(catalogs.mr.ui['concepts.sim.numberLineAddComplete']).toContain('(+)');
    expect(catalogs.mr.ui['concepts.sim.numberLineSubtractComplete']).toContain('(−)');
    for (const language of ['hi', 'mr'] as const) {
      expect(catalogs[language].ui['concepts.sim.objects.addComplete']).toContain('(+)');
      expect(catalogs[language].ui['concepts.sim.objects.subtractComplete']).toContain('(−)');
      expect(catalogs[language].ui['concepts.sim.objects.subtractComplete']).toContain('(=)');
      expect(catalogs[language].ui['concepts.sim.numberLineAddComplete']).toContain('(=)');
      expect(catalogs[language].ui['concepts.sim.numberLineSubtractComplete']).toContain('(=)');
    }
    for (const language of ['en', 'hi', 'mr'] as const) {
      expect(catalogs[language].ui['concepts.sim.exchangeEquation']).toContain('{fromUnit}');
      expect(catalogs[language].ui['concepts.sim.subtractExchange']).toContain('{sourceBefore}');
      for (const place of ['ones', 'tens', 'hundreds', 'thousands', 'tenThousands']) {
        expect(catalogs[language].ui[`concepts.unit.${place}`]).toBeTruthy();
        expect(catalogs[language].ui[`concepts.unitPlural.${place}`]).toBeTruthy();
      }
    }
  });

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

  it('progresses multiplication from equal groups to arrays and partial products', () => {
    expect(buildMultiplicationSimulationSteps({
      leftFactor: 3,
      rightFactor: 2,
      model: 'equal-groups',
      notation: 'groups',
    })).toEqual(['groups', 'count']);
    expect(buildMultiplicationSimulationSteps({
      leftFactor: 3,
      rightFactor: 2,
      model: 'equal-groups',
      notation: 'repeated-addition',
    })).toEqual(['groups', 'repeated-addition']);
    expect(buildMultiplicationSimulationSteps({
      leftFactor: 3,
      rightFactor: 4,
      model: 'array',
      notation: 'multiplication',
    })).toEqual(['array', 'repeated-addition', 'equation']);
    expect(buildMultiplicationSimulationSteps({
      leftFactor: 23,
      rightFactor: 4,
      model: 'area-model',
      notation: 'multiplication',
    })).toEqual(['split', 'partial-products', 'combine']);

    const catalogs = getAllCatalogs();
    for (const language of ['en', 'hi', 'mr'] as const) {
      expect(catalogs[language].ui['concepts.sim.multiplication.equation']).toContain('{leftFactor}');
      expect(catalogs[language].ui['concepts.sim.multiplication.areaCombine']).toContain('{product}');
    }
  });
});
