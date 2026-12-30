import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LearnAudioProvider } from '../../context/LearnAudioContext';
import { LearnI18nProvider } from '../../context/LearnI18nContext';
import type { Activity } from '../../app/types';
import { ImageChoiceRenderer } from './ImageChoiceRenderer';
import { PlaceValueRenderer } from './PlaceValueRenderer';

const settings = {
  soundEnabled: true,
  slowSpeech: false,
  highContrast: false,
  language: 'en' as const,
};

function renderWithLanguage(element: React.ReactNode, language: 'en' | 'hi' | 'mr' = 'en') {
  const languageSettings = { ...settings, language };
  return renderToStaticMarkup(
    createElement(
      LearnI18nProvider,
      { settings: languageSettings, onSettingsChange: () => {} },
      createElement(
        LearnAudioProvider,
        { settings: languageSettings, onSettingsChange: () => {} },
        element,
      ),
    ),
  );
}

describe('activity renderer accessibility', () => {
  beforeEach(() => vi.stubGlobal('React', React));
  afterEach(() => vi.unstubAllGlobals());

  it('hides image captions unless an activity explicitly enables them', () => {
    const activity: Extract<Activity, { type: 'IMAGE_CHOICE' }> = {
      id: 'image-choice-test',
      type: 'IMAGE_CHOICE',
      subjectId: 'literacy',
      skill: 'picture-recognition',
      ageGroup: 'nursery',
      difficulty: 1,
      instruction: 'Find the cat.',
      content: {
        choices: [{ id: 'cat', label: 'Cat', image: '🐈', correct: true }],
      },
    };
    const renderActivity = (showChoiceLabels?: boolean) => {
      const content = showChoiceLabels === undefined
        ? activity.content
        : { ...activity.content, showChoiceLabels };
      return renderWithLanguage(
        createElement(ImageChoiceRenderer, {
          activity: { ...activity, content },
          onComplete: () => {},
        }),
      );
    };

    expect(renderActivity()).not.toContain('learn-image-choice-label');
    expect(renderActivity(true)).toContain('learn-image-choice-label');
  });

  it('localizes place-value labels and exposes the blocks to assistive technology', () => {
    const activity: Extract<Activity, { type: 'PLACE_VALUE' }> = {
      id: 'place-value-test',
      type: 'PLACE_VALUE',
      subjectId: 'numeracy',
      skill: 'place-value',
      ageGroup: 'nursery',
      difficulty: 1,
      instruction: 'How many tens?',
      content: { tens: 2, ones: 3, mode: 'count-tens', choices: [1, 2, 3] },
    };
    const markup = renderWithLanguage(
      createElement(PlaceValueRenderer, { activity, onComplete: () => {} }),
      'hi',
    );

    expect(markup).toContain('दहाइयाँ');
    expect(markup).toContain('इकाइयाँ');
    expect(markup).toContain('role="img"');
    expect(markup).toContain('aria-label="स्थानिक मान: २ दहाइयाँ और ३ इकाइयाँ।"');
  });
});
