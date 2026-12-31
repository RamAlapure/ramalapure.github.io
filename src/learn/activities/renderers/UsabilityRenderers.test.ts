import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LearnAudioProvider } from '../../context/LearnAudioContext';
import { LearnI18nProvider } from '../../context/LearnI18nContext';
import type { Activity } from '../../app/types';
import { AdditionRenderer } from './AdditionRenderer';
import { ImageChoiceRenderer } from './ImageChoiceRenderer';
import { MultipleChoiceRenderer } from './MultipleChoiceRenderer';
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

  it('shows the guided place-value chart only on the first selected question', () => {
    const activity: Extract<Activity, { type: 'MULTIPLE_CHOICE' }> = {
      id: 'grade3-place-value-practice',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'place-value-to-10000',
      ageGroup: 'grade3',
      difficulty: 2,
      instruction: 'What is the value of 6 in 3,671?',
      content: {
        choices: [
          { id: '6000', label: '6,000', correct: false },
          { id: '600', label: '600', correct: true },
          { id: '60', label: '60', correct: false },
        ],
        placeValueQuestion: { number: 3671, digit: 6, place: 'hundreds' },
      },
    };
    const render = (showPlaceValueScaffold: boolean, language: 'en' | 'hi' | 'mr' = 'en') =>
      renderWithLanguage(
        createElement(MultipleChoiceRenderer, {
          activity,
          onComplete: () => {},
          showPlaceValueScaffold,
        }),
        language,
      );

    const guided = render(true);
    expect(guided).toContain('learn-place-value-guide');
    expect(guided).toContain('Hundreds');
    expect(guided).toContain('learn-place-value-place-choice');
    expect(guided).toContain('Which place is the highlighted digit in?');
    expect(guided).not.toContain('class="learn-choice');
    expect(render(true, 'hi')).toContain('सैकड़े');
    expect(render(true, 'mr')).toContain('शतके');

    const independent = render(false);
    expect(independent).not.toContain('learn-place-value-guide');
    expect(independent).toContain('class="learn-choice');
  });

  it('renders math models accessibly without printing the answer labels in practice', () => {
    const activity: Extract<Activity, { type: 'MULTIPLE_CHOICE' }> = {
      id: 'grade3-fraction-model-practice',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'fractions-comparison',
      ageGroup: 'grade3',
      difficulty: 2,
      instruction: 'Compare the shaded fractions.',
      content: {
        choices: [
          { id: '3/4', label: '3/4', correct: true },
          { id: '2/4', label: '2/4', correct: false },
        ],
        mathModelQuestion: {
          kind: 'fraction',
          numerator: 3,
          denominator: 4,
          compare: { numerator: 2, denominator: 4 },
        },
      },
    };
    const markup = renderWithLanguage(
      createElement(MultipleChoiceRenderer, { activity, onComplete: () => {} }),
      'hi',
    );

    expect(markup).toContain('role="group"');
    expect(markup).toContain('रंगे हुए भागों वाली भिन्न पट्टियाँ');
    expect(markup).not.toContain('3 में से 4 भाग');
    expect(markup.match(/learn-math-fraction-bar/g)).toHaveLength(2);
  });

  it('shows equal groups and an accessible translated label for multiplication questions', () => {
    const activity: Extract<Activity, { type: 'MULTIPLE_CHOICE' }> = {
      id: 'multiplication-groups-test',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'multiplication-equal-groups',
      ageGroup: 'grade1',
      difficulty: 1,
      instruction: 'Count the equal groups.',
      content: {
        choices: [
          { id: '5', label: '5', correct: false },
          { id: '6', label: '6', correct: true },
          { id: '7', label: '7', correct: false },
        ],
        multiplicationQuestion: { groups: 3, itemsPerGroup: 2 },
      },
    };
    const render = (language: 'en' | 'hi' | 'mr') =>
      renderWithLanguage(
        createElement(MultipleChoiceRenderer, { activity, onComplete: () => {} }),
        language,
      );

    expect(render('en')).toContain('learn-multiplication-group');
    expect(render('en')).toContain('aria-label="3 groups with 2 objects in each group."');
    expect(render('hi')).toContain('aria-label="३ समूह, हर समूह में २ वस्तुएँ।"');
    expect(render('mr')).toContain('aria-label="३ गट; प्रत्येक गटात २ वस्तू."');
  });

  it('keeps the area-model scaffold from revealing a multiplication practice answer', () => {
    const activity: Extract<Activity, { type: 'MULTIPLE_CHOICE' }> = {
      id: 'multiplication-area-test',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'multiplication-partial-products',
      ageGroup: 'grade3',
      difficulty: 2,
      instruction: 'Find the product.',
      content: {
        choices: [
          { id: '88', label: '88', correct: false },
          { id: '92', label: '92', correct: true },
          { id: '96', label: '96', correct: false },
        ],
        multiplicationQuestion: { groups: 23, itemsPerGroup: 4 },
      },
    };
    const markup = renderWithLanguage(
      createElement(MultipleChoiceRenderer, { activity, onComplete: () => {} }),
    );
    const scaffold = markup.match(/class="learn-multiplication-question-area"[^>]*>([\s\S]*?)<\/div>/)?.[1];

    expect(scaffold).toContain('20 × 4');
    expect(scaffold).toContain('3 × 4');
    expect(scaffold).not.toContain('92');
  });

  it('exposes an equation description in the selected language', () => {
    const activity: Extract<Activity, { type: 'ADDITION' }> = {
      id: 'addition-subtraction-test',
      type: 'ADDITION',
      subjectId: 'math',
      skill: 'subtraction-within-10',
      ageGroup: 'jkg',
      difficulty: 1,
      instruction: 'How many are left?',
      content: {
        mode: 'subtraction',
        itemEmoji: '🍎',
        choices: [2, 4, 5],
        totalCount: 8,
        subtractCount: 3,
      },
    };
    const markup = renderWithLanguage(
      createElement(AdditionRenderer, { activity, onComplete: () => {} }),
      'hi',
    );

    expect(markup).toContain('role="img"');
    expect(markup).toContain('aria-label="८ में से ३ घटाने पर कितना बचेगा?"');
  });

  it('groups larger visual counts into tens and leftover ones', () => {
    const activity: Extract<Activity, { type: 'ADDITION' }> = {
      id: 'addition-tens-test',
      type: 'ADDITION',
      subjectId: 'math',
      skill: 'addition-within-100',
      ageGroup: 'grade1',
      difficulty: 4,
      instruction: 'Add 35 and 27.',
      content: {
        mode: 'addition',
        itemEmoji: '🍎',
        choices: [62, 61, 63],
        leftCount: 35,
        rightCount: 27,
      },
    };
    const markup = renderWithLanguage(
      createElement(AdditionRenderer, { activity, onComplete: () => {} }),
    );

    expect(markup.match(/learn-addition-ten-bundle/g)).toHaveLength(5);
    expect(markup).toContain('10 × 🍎');
    expect(markup).toContain('aria-label="35 plus 27 equals unknown."');
  });
});
