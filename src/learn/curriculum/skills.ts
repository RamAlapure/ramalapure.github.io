import type { LevelId } from './levels';
import type { SubjectId } from './subjects';
import {
  getSkillPrerequisites,
  getSkillRegistryEntry,
  getSkillsForRegistryLevel,
  type SkillStrand,
} from './skill-registry';

export type { SkillStrand };

export interface SkillDef {
  id: string;
  subjectId: SubjectId;
  level: LevelId;
  prerequisites: string[];
  strand: SkillStrand;
  domain: string;
}

export function getSkillsForLevel(level: LevelId): SkillDef[] {
  return getSkillsForRegistryLevel(level).map((entry) => ({
    id: entry.id,
    subjectId: entry.subjectId as SubjectId,
    level,
    prerequisites: getSkillPrerequisites(level, entry.id),
    strand: entry.strand,
    domain: entry.domain,
  }));
}

export function getSkillDef(level: LevelId, skillId: string): SkillDef | undefined {
  const entry = getSkillRegistryEntry(skillId);
  if (!entry || !entry.levels.includes(level)) return undefined;
  return {
    id: entry.id,
    subjectId: entry.subjectId as SubjectId,
    level,
    prerequisites: getSkillPrerequisites(level, entry.id),
    strand: entry.strand,
    domain: entry.domain,
  };
}
