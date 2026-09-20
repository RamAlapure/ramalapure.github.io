import { describe, expect, it } from 'vitest';
import { contentLanguageForSubject } from './content-policy';
import { canonicalSubjectId } from './subjects';

describe('content policy', () => {
  it('keeps literacy, numeracy, and EVS in English', () => {
    expect(contentLanguageForSubject('literacy')).toBe('en');
    expect(contentLanguageForSubject('numeracy')).toBe('en');
    expect(contentLanguageForSubject('evs')).toBe('en');
  });

  it('uses Hindi and Marathi only for those subjects', () => {
    expect(contentLanguageForSubject('hindi')).toBe('hi');
    expect(contentLanguageForSubject('marathi')).toBe('mr');
  });
});

describe('canonical subjects', () => {
  it('maps legacy packs onto CBSE subjects', () => {
    expect(canonicalSubjectId('alphabet')).toBe('literacy');
    expect(canonicalSubjectId('reading')).toBe('literacy');
    expect(canonicalSubjectId('numbers')).toBe('numeracy');
    expect(canonicalSubjectId('math')).toBe('numeracy');
    expect(canonicalSubjectId('animals')).toBe('evs');
    expect(canonicalSubjectId('reasoning')).toBe('evs');
  });

  it('sends number tracing to numeracy', () => {
    expect(canonicalSubjectId('writing', 'tracing-numbers')).toBe('numeracy');
    expect(canonicalSubjectId('writing', 'tracing-letters')).toBe('literacy');
  });
});
