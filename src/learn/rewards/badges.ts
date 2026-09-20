import type { LevelId } from '../curriculum/levels';
import { normalizeLevel } from '../curriculum/levels';
import { canonicalSubjectId, getSubjectDef, SUBJECTS, type SubjectId } from '../curriculum/subjects';

export interface Badge {
  id: SubjectId;
  level: LevelId;
  name: string;
  emoji: string;
}

export function badgeKey(level: LevelId, subjectId: SubjectId): string {
  return `${level}:${subjectId}`;
}

export function parseBadgeKey(key: string): { level: LevelId; subjectId: SubjectId } | null {
  const separator = key.indexOf(':');
  if (separator === -1) {
    return { level: 'nursery', subjectId: canonicalSubjectId(key) };
  }
  return {
    level: normalizeLevel(key.slice(0, separator)),
    subjectId: canonicalSubjectId(key.slice(separator + 1)),
  };
}

export function normalizeBadgeKeys(badges: unknown): string[] {
  if (!Array.isArray(badges)) return [];
  const keys = badges
    .filter((badge): badge is string => typeof badge === 'string' && badge.length > 0)
    .map((badge) => {
      const parsed = parseBadgeKey(badge);
      if (!parsed) return badge;
      return badgeKey(parsed.level, parsed.subjectId);
    });
  return [...new Set(keys)];
}

export function getBadge(level: LevelId, subjectId: SubjectId): Badge | null {
  const subject = getSubjectDef(subjectId);
  if (!subject || !subject.levels.includes(level)) return null;
  return {
    id: subjectId,
    level,
    name: subjectId,
    emoji: subject.badgeEmoji,
  };
}

export function getBadgesForLevel(level: LevelId): Badge[] {
  return SUBJECTS
    .filter((subject) => subject.levels.includes(level))
    .map((subject) => ({
      id: subject.id,
      level,
      name: subject.id,
      emoji: subject.badgeEmoji,
    }));
}

export function hasBadge(earnedBadges: string[], level: LevelId, subjectId: SubjectId): boolean {
  return earnedBadges.includes(badgeKey(level, subjectId));
}

/** @deprecated Use getBadgesForLevel(level) */
export const badgesBySubject = Object.fromEntries(
  SUBJECTS.map((subject) => [subject.id, { id: subject.id, name: subject.id, emoji: subject.badgeEmoji }]),
) as Record<SubjectId, { id: SubjectId; name: string; emoji: string }>;
