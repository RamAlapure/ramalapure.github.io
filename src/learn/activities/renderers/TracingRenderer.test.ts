import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Activity } from '../../app/types';
import { LearnAudioProvider } from '../../context/LearnAudioContext';
import { LearnI18nProvider } from '../../context/LearnI18nContext';
import { TracingRenderer } from './TracingRenderer';

describe('TracingRenderer', () => {
  it('shows ordered Devanagari stroke guidance in the subject language', () => {
    const settings = {
      soundEnabled: false,
      slowSpeech: false,
      highContrast: false,
      language: 'en' as const,
    };
    const activity: Activity & { type: 'TRACING' } = {
      id: 'trace-marathi-aa',
      type: 'TRACING',
      subjectId: 'marathi',
      skill: 'marathi-tracing',
      ageGroup: 'SKG',
      difficulty: 1,
      instruction: 'आ काढा.',
      content: { patternId: 'devanagari-aa' },
    };
    const markup = renderToStaticMarkup(
      createElement(
        LearnI18nProvider,
        { settings, onSettingsChange: vi.fn() },
        createElement(
          LearnAudioProvider,
          { settings, onSettingsChange: vi.fn() },
          createElement(TracingRenderer, { activity, onComplete: vi.fn() }),
        ),
      ),
    );

    expect(markup).toContain('रेषा १ / ४');
    expect(markup).not.toContain('Start at the green');
    expect(markup.match(/learn-trace-meter-dot/g)).toHaveLength(4);
  });
});
