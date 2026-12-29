import type {LearnLanguage} from '../i18n/types';
import {canonicalSubjectId, type SubjectId} from './subjects';

/** Hindi and Marathi subjects stay in their language; number content follows the selected app language. */
export function contentLanguageForSubject(
  subjectId: SubjectId | string,
  skill?: string,
  preference: LearnLanguage = 'en',
): LearnLanguage {
  const canonical = canonicalSubjectId(subjectId, skill);
  switch (canonical) {
    case 'hindi':
      return 'hi';
    case 'marathi':
      return 'mr';
    case 'literacy':
    case 'evs':
      return 'en';
    case 'numeracy':
      return preference;
    default: {
      throw new Error(`Unhandled subject language: ${canonical}`);
    }
  }
}

/** @deprecated Content language is now per subject and selected app language. */
export const ENGLISH_ONLY_LEVELS = [] as const;

/** @deprecated Use contentLanguageForSubject. */
export function isEnglishOnlyLevel(_level: string): boolean {
  return false;
}

/** @deprecated Use contentLanguageForSubject. */
export function resolveContentLanguage(_level: string, preferred: LearnLanguage = 'en'): LearnLanguage {
  return preferred;
}
