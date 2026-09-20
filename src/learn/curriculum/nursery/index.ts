import type { Activity, SubjectId } from '../../app/types';
import {
  getActivities,
  getActivitiesForSubject as getActivitiesForSubjectAtLevel,
  getActivityCount as getActivityCountAtLevel,
  getTotalActivityCount as getTotalActivityCountAtLevel,
} from '../activities';
import type { LearnLanguage } from '../../i18n/types';

/** @deprecated Use getActivities('nursery', language) from ../activities */
export function getNurseryActivities(language: LearnLanguage = 'en'): Activity[] {
  return getActivities('nursery', language);
}

/** @deprecated Use getActivitiesForSubject(level, subjectId, language) from ../activities */
export function getActivitiesForSubject(
  subjectId: SubjectId,
  language: LearnLanguage = 'en',
): Activity[] {
  return getActivitiesForSubjectAtLevel('nursery', subjectId, language);
}

/** @deprecated Use getActivityCount(level, subjectId) from ../activities */
export function getActivityCount(subjectId: SubjectId): number {
  return getActivityCountAtLevel('nursery', subjectId);
}

/** @deprecated Use getTotalActivityCount(level) from ../activities */
export function getTotalActivityCount(): number {
  return getTotalActivityCountAtLevel('nursery');
}
