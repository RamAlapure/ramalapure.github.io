import { profileNeedsName, readStore } from '../storage/store';
import { LEARN_LANGUAGES, type LearnLanguage } from '../i18n/types';

export interface LearnerPrintDetails {
  name?: string;
  language: LearnLanguage;
}

function isLearnLanguage(value: string | undefined): value is LearnLanguage {
  return LEARN_LANGUAGES.some((language) => language === value);
}

export function readLearnerPrintDetails(): LearnerPrintDetails {
  if (typeof window === 'undefined') return { language: 'en' };
  const store = readStore();
  const rawName = store.profile?.name.trim();
  const name = rawName && !profileNeedsName(rawName) ? rawName : undefined;
  const language = isLearnLanguage(store.settings.language) ? store.settings.language : 'en';
  return { name, language };
}
