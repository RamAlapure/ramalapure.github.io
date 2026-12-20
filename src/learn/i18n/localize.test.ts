import { describe, expect, it } from 'vitest';
import type { ActivityAuthoring } from '../content/types';
import { localizeAuthoring } from './localize';

describe('comparison choice localization', () => {
  it('localizes equal and directional choices and number labels', () => {
    const definition: ActivityAuthoring = {
      id: 'g1-math-depth-compare-52-52',
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'compare-numbers',
      instructionKey: 'g1-math-depth-compare-52-52',
      instruction: 'Compare the two numbers.',
      options: [
        { id: 'equal', label: 'They are equal' },
        { id: 'left', label: 'Left number is greater' },
        { id: 'right', label: 'Right number is greater' },
      ],
      answer: 'equal',
    };

    const localized = localizeAuthoring(definition, 'hi');
    expect(localized.type).toBe('MULTIPLE_CHOICE');
    if (localized.type !== 'MULTIPLE_CHOICE') throw new Error('Expected multiple-choice content.');
    expect(localized.options.map(({ label }) => label)).toEqual([
      'दोनों संख्याएँ बराबर हैं',
      'बाईं संख्या बड़ी है',
      'दाईं संख्या बड़ी है',
    ]);
  });
});
