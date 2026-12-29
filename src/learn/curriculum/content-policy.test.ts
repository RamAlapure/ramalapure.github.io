import { describe, expect, it } from 'vitest';
import { contentLanguageForSubject } from './content-policy';
import { canonicalSubjectId } from './subjects';

describe('content policy', () => {
  it('keeps literacy and EVS in English and localizes the number strand to the selected language', () => {
    expect(contentLanguageForSubject('literacy')).toBe('en');
    expect(contentLanguageForSubject('numeracy')).toBe('en');
    expect(contentLanguageForSubject('numeracy', undefined, 'hi')).toBe('hi');
    expect(contentLanguageForSubject('numeracy', undefined, 'mr')).toBe('mr');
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
