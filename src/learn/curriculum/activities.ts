import type { Activity } from '../app/types';
import {
  ensureAuthoredActivitiesLoaded,
  isAuthoredActivitiesLoaded,
  loadAuthoredActivities,
  preloadLevelContent,
} from '../content/load';
import type { LearnLanguage } from '../i18n/types';
import { resolveContentLanguage } from './content-policy';
import type { LevelId } from './levels';
import { normalizeLevel } from './levels';
import type { SubjectId } from './subjects';

export function isActivitiesLoaded(level: LevelId, language: LearnLanguage = 'en'): boolean {
  return isAuthoredActivitiesLoaded(level, resolveContentLanguage(level, language));
}

export async function ensureActivitiesLoaded(
  level: LevelId,
  language: LearnLanguage = 'en',
): Promise<Activity[]> {
  return ensureAuthoredActivitiesLoaded(level, resolveContentLanguage(level, language));
}

export async function preloadLevelActivities(
  level: LevelId,
  language: LearnLanguage = 'en',
): Promise<void> {
  await preloadLevelContent(level, resolveContentLanguage(level, language));
}

export function getActivities(level: LevelId, language: LearnLanguage = 'en'): Activity[] {
  return loadAuthoredActivities(level, resolveContentLanguage(level, language));
}

export function getActivitiesForSubject(
  level: LevelId,
  subjectId: SubjectId,
  language: LearnLanguage = 'en',
): Activity[] {
  return getActivities(level, language).filter((activity) => activity.subjectId === subjectId);
}

export function getActivityCount(level: LevelId, subjectId: SubjectId): number {
  return getActivitiesForSubject(level, subjectId, 'en').length;
}

export function getTotalActivityCount(level: LevelId): number {
  return getActivities(level, 'en').length;
}

export function getActivitiesForProfile(
  ageGroup: string | undefined,
  language: LearnLanguage = 'en',
): Activity[] {
  return getActivities(normalizeLevel(ageGroup), language);
}

export function getActivitiesForSubjectForProfile(
  ageGroup: string | undefined,
  subjectId: SubjectId,
  language: LearnLanguage = 'en',
): Activity[] {
  return getActivitiesForSubject(normalizeLevel(ageGroup), subjectId, language);
}

/** @deprecated Use getActivities(level, language) */
export function getNurseryActivities(language: LearnLanguage = 'en'): Activity[] {
  return getActivities('nursery', language);
}
