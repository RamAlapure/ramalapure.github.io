import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LearnAudioProvider } from '../../context/LearnAudioContext';
import { LearnI18nProvider } from '../../context/LearnI18nContext';
import type { Activity } from '../../app/types';
import { NumberLineRenderer } from './NumberLineRenderer';

describe('NumberLineRenderer', () => {
  beforeEach(() => vi.stubGlobal('React', React));
  afterEach(() => vi.unstubAllGlobals());

  it('uses the number line as the only answer control', () => {
    const activity: Extract<Activity, { type: 'NUMBER_LINE' }> = {
      id: 'nursery-number-line-test',
      type: 'NUMBER_LINE',
      subjectId: 'numeracy',
      skill: 'number-sequence',
      ageGroup: 'nursery',
      difficulty: 1,
      instruction: 'Find 1 on the number line.',
      content: { min: 0, max: 10, target: 1, choices: [0, 1, 2] },
    };
    const settings = {
      soundEnabled: true,
      slowSpeech: false,
      highContrast: false,
      language: 'en' as const,
    };
    const tree = createElement(
      LearnI18nProvider,
      { settings, onSettingsChange: () => {} },
      createElement(
        LearnAudioProvider,
        { settings, onSettingsChange: () => {} },
        createElement(NumberLineRenderer, { activity, onComplete: () => {} }),
      ),
    );
    const markup = renderToStaticMarkup(tree);

    expect(markup.match(/learn-number-line-tick/g)).toHaveLength(11);
    expect(markup).toContain('learn-number-line-scroll');
    expect(markup).not.toContain('learn-number-choices');
  });
});
