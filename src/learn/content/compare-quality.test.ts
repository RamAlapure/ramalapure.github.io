import { describe, expect, it } from 'vitest';
import nurseryGames from './nursery/games/activities.json';
import nurseryNumbers from './nursery/numbers/activities.json';
import grade1Math from './grade1/math/activities.json';

describe('comparison activity quality', () => {
  it('does not repeat a visible choice label or image', () => {
    const activities = [...nurseryGames.activities, ...nurseryNumbers.activities, ...grade1Math.activities];
    for (const activity of activities) {
      if (!('options' in activity)) continue;
      const labels = activity.options.map(({ label }) => label);
      expect(new Set(labels).size, `${activity.id} labels`).toBe(labels.length);

      if (activity.type === 'IMAGE_CHOICE') {
        const images = activity.options.map(({ image }) => image);
        expect(new Set(images).size, `${activity.id} images`).toBe(images.length);
      }
    }
  });

  it('uses a distinct quantity for every nursery image-choice option', () => {
    const activities = [...nurseryGames.activities, ...nurseryNumbers.activities];
    for (const activity of activities) {
      if (activity.type !== 'IMAGE_CHOICE' || activity.skill !== 'compare-quantity') continue;
      const quantities = activity.options.map(({ image }) => Array.from(image).length);
      expect(new Set(quantities).size, activity.id).toBe(quantities.length);
    }
  });

  it('keeps the equal-number comparison choices distinct', () => {
    const activity = grade1Math.activities.find(({ id }) => id === 'g1-math-depth-compare-52-52');
    if (!activity || activity.type !== 'MULTIPLE_CHOICE') {
      throw new Error('Expected the equal-number comparison activity to exist.');
    }
    const labels = activity.options.map(({ label }) => label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
