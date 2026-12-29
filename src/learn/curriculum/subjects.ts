import type { LevelId } from './levels';
import { LEVELS } from './levels';

export interface SubjectDef {
  id: string;
  emoji: string;
  levels: readonly LevelId[];
  badgeEmoji: string;
}

const FOUNDATIONAL_LEVELS = LEVELS.slice(0, 4);

export const SUBJECTS = [
  { id: 'literacy', emoji: '📖', levels: FOUNDATIONAL_LEVELS, badgeEmoji: '📖' },
  { id: 'numeracy', emoji: '🔢', levels: LEVELS, badgeEmoji: '🔢' },
  { id: 'evs', emoji: '🌱', levels: FOUNDATIONAL_LEVELS, badgeEmoji: '🌱' },
  { id: 'hindi', emoji: 'अ', levels: FOUNDATIONAL_LEVELS, badgeEmoji: 'अ' },
  { id: 'marathi', emoji: 'ळ', levels: FOUNDATIONAL_LEVELS, badgeEmoji: 'ळ' },
] as const satisfies readonly SubjectDef[];

export type SubjectId = (typeof SUBJECTS)[number]['id'];

export interface Subject {
  id: SubjectId;
  emoji: string;
}

export const SUBJECT_IDS: SubjectId[] = SUBJECTS.map((subject) => subject.id);

export const subjects: Subject[] = SUBJECTS.map(({ id, emoji }) => ({ id, emoji }));

const LITERACY_LEGACY = new Set([
  'alphabet',
  'phonics',
  'words',
  'reading',
  'writing',
  'literacy',
]);

const NUMERACY_LEGACY = new Set([
  'numbers',
  'math',
  'time',
  'money',
  'patterns',
  'numeracy',
]);

const EVS_LEGACY = new Set([
  'colors',
  'shapes',
  'animals',
  'games',
  'reasoning',
  'evs',
]);

export const LEGACY_SUBJECT_IDS = [
  'alphabet',
  'numbers',
  'colors',
  'shapes',
  'animals',
  'games',
  'writing',
  'phonics',
  'words',
  'math',
  'patterns',
  'reading',
  'time',
  'money',
  'reasoning',
] as const;

export function canonicalSubjectId(subjectId: string, skill?: string): SubjectId {
  if (subjectId === 'hindi' || subjectId === 'marathi') return subjectId;
  if (subjectId === 'literacy' || subjectId === 'numeracy' || subjectId === 'evs') {
    if (subjectId === 'literacy' && skill?.includes('tracing-numbers')) return 'numeracy';
    return subjectId;
  }

  if (subjectId === 'writing' && skill?.includes('number')) return 'numeracy';
  if (LITERACY_LEGACY.has(subjectId)) return 'literacy';
  if (NUMERACY_LEGACY.has(subjectId)) return 'numeracy';
  if (EVS_LEGACY.has(subjectId)) return 'evs';
  return 'literacy';
}

export function isAuthoringSubjectId(subjectId: string): boolean {
  return SUBJECT_IDS.includes(subjectId as SubjectId) || LEGACY_SUBJECT_IDS.includes(subjectId as (typeof LEGACY_SUBJECT_IDS)[number]);
}

export function getSubjectsForLevel(level: LevelId): Subject[] {
  return SUBJECTS.filter((subject) => subject.levels.includes(level)).map(({ id, emoji }) => ({
    id,
    emoji,
  }));
}

export function isSubjectValidForLevel(subjectId: SubjectId, level: LevelId): boolean {
  const subject = SUBJECTS.find((entry) => entry.id === subjectId);
  return subject ? subject.levels.includes(level) : false;
}

export function getSubjectDef(subjectId: SubjectId): SubjectDef | undefined {
  return SUBJECTS.find((subject) => subject.id === subjectId);
}
