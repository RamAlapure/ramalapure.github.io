import { describe, expect, it } from 'vitest';
import type { ImageChoiceLayout } from '../app/types';
import type { ActivityAuthoring } from './types';
import jkgGames from './jkg/games/activities.json';
import { compileActivity } from './compile';
import { serializeActivity } from './serialize';
import { localizeAuthoring } from '../i18n/localize';

function optionLayout(activityId: string, optionId: string): ImageChoiceLayout {
  const activity = jkgGames.activities.find(({ id }) => id === activityId);
  if (!activity || activity.type !== 'IMAGE_CHOICE') {
    throw new Error(`Missing image-choice activity "${activityId}".`);
  }
  const option = activity.options.find(({ id }) => id === optionId);
  if (!option?.layout) throw new Error(`Missing spatial layout for "${activityId}/${optionId}".`);
  expect(option.layout.items.every(
    (item) => item.x >= 0 && item.x <= 100 && item.y >= 0 && item.y <= 100,
  )).toBe(true);
  return option.layout;
}

function itemPosition(layout: ImageChoiceLayout, symbol: string) {
  const item = layout.items.find((candidate) => candidate.symbol === symbol);
  if (!item) throw new Error(`Missing "${symbol}" in spatial layout.`);
  return item;
}

describe('spatial image choices', () => {
  it('shows above, below, beside, and inside as different spatial arrangements', () => {
    const birdAbove = optionLayout('jkg-games-depth-spatial-above', 'above');
    expect(itemPosition(birdAbove, '🐦').y).toBeLessThan(itemPosition(birdAbove, '🌳').y);

    const birdBelow = optionLayout('jkg-games-depth-spatial-above', 'below');
    expect(itemPosition(birdBelow, '🐦').y).toBeGreaterThan(itemPosition(birdBelow, '🌳').y);

    const birdBeside = optionLayout('jkg-games-depth-spatial-above', 'beside');
    expect(itemPosition(birdBeside, '🐦').x).not.toBe(itemPosition(birdBeside, '🌳').x);

    const fishBelow = optionLayout('jkg-games-depth-spatial-below', 'below');
    expect(itemPosition(fishBelow, '🐟').y).toBeGreaterThan(itemPosition(fishBelow, '⛵').y);

    const fishAbove = optionLayout('jkg-games-depth-spatial-below', 'above');
    expect(itemPosition(fishAbove, '🐟').y).toBeLessThan(itemPosition(fishAbove, '⛵').y);

    const fishInside = optionLayout('jkg-games-depth-spatial-below', 'inside');
    expect(itemPosition(fishInside, '🐟').scale ?? 1).toBeLessThan(1);
    expect(fishInside.items[0].x).toBe(itemPosition(fishInside, '🐟').x);
  });

  it('preserves spatial layouts through localization, compilation, and export', () => {
    const layout: ImageChoiceLayout = {
      items: [
        { symbol: '⛵', x: 50, y: 25 },
        { symbol: '🐟', x: 50, y: 75 },
      ],
    };
    const definition: ActivityAuthoring = {
      id: 'test-spatial-layout',
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'spatial-language',
      instructionKey: 'jkg-games-depth-spatial-below',
      options: [
        { id: 'below', label: 'Below', image: '⛵⬇️🐟', layout },
      ],
      answer: 'below',
    };

    const localized = localizeAuthoring(definition, 'hi');
    if (localized.type !== 'IMAGE_CHOICE') throw new Error('Expected image-choice content.');
    expect(localized.options[0].layout).toEqual(layout);
    expect(localized.options[0].label).toBe('नीचे');
    expect(localized.instruction).toBe('नाव के नीचे कौन-सी मछली है?');

    const compiled = compileActivity(localized, 'jkg');
    if (compiled.type !== 'IMAGE_CHOICE') throw new Error('Expected image-choice content.');
    expect(compiled.content.choices[0].layout).toEqual(layout);

    const exported = serializeActivity(compiled);
    if (exported.type !== 'IMAGE_CHOICE') throw new Error('Expected image-choice content.');
    expect(exported.options[0].layout).toEqual(layout);
  });
});
