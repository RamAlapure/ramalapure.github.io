import { describe, expect, it } from 'vitest';
import { placeValue, sequenceOrder } from './builders';

describe('sequenceOrder', () => {
  it('keeps canonical answer order separate from shuffled choices', () => {
    const items = [
      { id: 'first', label: 'First', image: '1' },
      { id: 'second', label: 'Second', image: '2' },
      { id: 'third', label: 'Third', image: '3' },
    ];

    const activity = sequenceOrder('test-sequence', 'games', 'sequence', 'Put these in order.', items);

    expect(activity.type).toBe('SEQUENCE_ORDER');
    if (activity.type !== 'SEQUENCE_ORDER') return;
    expect(activity.content.items).toEqual(items);
    expect(activity.content.choices?.map(({ id }) => id).sort()).toEqual(['first', 'second', 'third']);
  });
});

describe('placeValue', () => {
  it('uses the requested spread when generating answer choices', () => {
    const activity = placeValue(
      'test-place-value',
      'numbers',
      'place-value',
      'Find the total.',
      5,
      0,
      'total',
      1,
    );

    expect(activity.type).toBe('PLACE_VALUE');
    if (activity.type !== 'PLACE_VALUE') return;
    expect(activity.content.choices).toHaveLength(3);
    expect(activity.content.choices).toContain(50);
    expect(activity.content.choices.every((choice) => Math.abs(choice - 50) <= 10)).toBe(true);
  });
});
