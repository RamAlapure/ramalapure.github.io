import type { LearnLanguage } from '../i18n/types';
import { canonicalSubjectId, type SubjectId } from './subjects';

/** Hindi and Marathi content is subject-scoped. Other subjects stay in English. */
export function contentLanguageForSubject(subjectId: SubjectId | string, skill?: string): LearnLanguage {
  const canonical = canonicalSubjectId(subjectId, skill);
  switch (canonical) {
    case 'hindi':
      return 'hi';
    case 'marathi':
      return 'mr';
    case 'literacy':
    case 'numeracy':
    case 'evs':
      return 'en';
    default: {
      const unexpected: never = canonical;
      throw new Error(`Unhandled subject language: ${unexpected}`);
    }
  }
}

/** @deprecated Content language is now per subject, not per class. */
export const ENGLISH_ONLY_LEVELS = [] as const;

/** @deprecated Use contentLanguageForSubject. */
export function isEnglishOnlyLevel(_level: string): boolean {
  return false;
}

/** @deprecated Use contentLanguageForSubject. UI language is always English. */
export function resolveContentLanguage(_level: string, _preferred: LearnLanguage = 'en'): LearnLanguage {
  return 'en';
}
