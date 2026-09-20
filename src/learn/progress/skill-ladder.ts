import type { SubjectId } from '../app/types';
import { getSkillPrerequisites, getSkillRegistryEntry, type SkillStrand } from '../curriculum/skill-registry';
import { getSkillsForLevel, type SkillDef } from '../curriculum/skills';
import type { LevelId } from '../curriculum/levels';
import type { LearnStore } from '../storage/types';
import { computeSkillMasteryMetrics, type SkillMasteryMetrics } from './mastery-score';
import type { MasteryLevel } from './mastery';

export const STRAND_ORDER: SkillStrand[] = ['number', 'literacy', 'writing', 'reasoning', 'general'];

export const PREREQUISITE_MIN_ATTEMPTS = 3;
export const PREREQUISITE_MIN_PERCENT = 50;

export type SkillProgressState =
  | 'locked'
  | 'not-started'
  | 'needs-practice'
  | 'learning'
  | 'good'
  | 'mastered';

export interface SkillLadderItem {
  id: string;
  subjectId: SubjectId;
  domain: string;
  strand: SkillStrand;
  state: SkillProgressState;
  masteryPercent: number;
  attempts: number;
  blockedBy: string[];
}

export interface SkillStrandGroup {
  strand: SkillStrand;
  skills: SkillLadderItem[];
  readyCount: number;
  totalCount: number;
}

export function strandLabelKey(strand: SkillStrand): string {
  return `parent.strand.${strand}`;
}

export function skillProgressEmoji(state: SkillProgressState): string {
  switch (state) {
    case 'locked':
      return '🔒';
    case 'not-started':
      return '⚪';
    case 'needs-practice':
      return '🔴';
    case 'learning':
      return '🟡';
    case 'good':
      return '🟢';
    case 'mastered':
      return '🏆';
    default: {
      const unexpected: never = state;
      throw new Error(`Unhandled skill progress state: ${unexpected}`);
    }
  }
}

function resolveSkillSubject(store: LearnStore, skillId: string, fallbackSubjectId: SubjectId): SubjectId {
  const record = Object.values(store.skills ?? {}).find((entry) => entry.skill === skillId);
  if (record) return record.subjectId;

  const result = store.activityResults?.find((entry) => entry.skill === skillId);
  if (result) return result.subjectId;

  const registryEntry = getSkillRegistryEntry(skillId);
  if (registryEntry) return registryEntry.subjectId as SubjectId;

  return fallbackSubjectId;
}

export function getSkillMetrics(store: LearnStore, skillId: string, fallbackSubjectId: SubjectId): SkillMasteryMetrics {
  const subjectId = resolveSkillSubject(store, skillId, fallbackSubjectId);
  return computeSkillMasteryMetrics(store, subjectId, skillId);
}

export function isPrerequisiteMet(store: LearnStore, prerequisiteId: string, fallbackSubjectId: SubjectId): boolean {
  const metrics = getSkillMetrics(store, prerequisiteId, fallbackSubjectId);
  return metrics.attempts >= PREREQUISITE_MIN_ATTEMPTS && metrics.percent >= PREREQUISITE_MIN_PERCENT;
}

function masteryLevelToProgressState(level: MasteryLevel): SkillProgressState {
  switch (level) {
    case 'needs-practice':
      return 'needs-practice';
    case 'learning':
      return 'learning';
    case 'good':
      return 'good';
    case 'mastered':
      return 'mastered';
    default: {
      const unexpected: never = level;
      throw new Error(`Unhandled mastery level: ${unexpected}`);
    }
  }
}

export function getUnmetPrerequisites(
  store: LearnStore,
  level: LevelId,
  skillId: string,
  fallbackSubjectId: SubjectId,
): string[] {
  return getSkillPrerequisites(level, skillId).filter(
    (prerequisiteId) => !isPrerequisiteMet(store, prerequisiteId, fallbackSubjectId),
  );
}

export function getSkillProgressState(
  store: LearnStore,
  level: LevelId,
  skill: SkillDef,
): SkillLadderItem {
  const blockedBy = getUnmetPrerequisites(store, level, skill.id, skill.subjectId);
  const metrics = getSkillMetrics(store, skill.id, skill.subjectId);

  if (blockedBy.length > 0) {
    return {
      id: skill.id,
      subjectId: skill.subjectId,
      domain: skill.domain,
      strand: skill.strand,
      state: 'locked',
      masteryPercent: metrics.percent,
      attempts: metrics.attempts,
      blockedBy,
    };
  }

  if (metrics.attempts === 0) {
    return {
      id: skill.id,
      subjectId: skill.subjectId,
      domain: skill.domain,
      strand: skill.strand,
      state: 'not-started',
      masteryPercent: 0,
      attempts: 0,
      blockedBy: [],
    };
  }

  return {
    id: skill.id,
    subjectId: skill.subjectId,
    domain: skill.domain,
    strand: skill.strand,
    state: masteryLevelToProgressState(metrics.level),
    masteryPercent: metrics.percent,
    attempts: metrics.attempts,
    blockedBy: [],
  };
}

function sortSkillsByPrerequisites(skills: SkillDef[]): SkillDef[] {
  const ids = new Set(skills.map((skill) => skill.id));
  const indegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const skill of skills) {
    indegree.set(skill.id, 0);
    dependents.set(skill.id, []);
  }

  for (const skill of skills) {
    const localPrerequisites = skill.prerequisites.filter((prerequisiteId) => ids.has(prerequisiteId));
    indegree.set(skill.id, localPrerequisites.length);
    for (const prerequisiteId of localPrerequisites) {
      dependents.get(prerequisiteId)?.push(skill.id);
    }
  }

  const queue = skills
    .filter((skill) => (indegree.get(skill.id) ?? 0) === 0)
    .map((skill) => skill.id)
    .sort((left, right) => left.localeCompare(right));

  const ordered: SkillDef[] = [];
  while (queue.length > 0) {
    const nextId = queue.shift();
    if (!nextId) break;
    const skill = skills.find((entry) => entry.id === nextId);
    if (skill) ordered.push(skill);

    for (const dependentId of dependents.get(nextId) ?? []) {
      const nextDegree = (indegree.get(dependentId) ?? 0) - 1;
      indegree.set(dependentId, nextDegree);
      if (nextDegree === 0) {
        queue.push(dependentId);
        queue.sort((left, right) => left.localeCompare(right));
      }
    }
  }

  if (ordered.length < skills.length) {
    const seen = new Set(ordered.map((skill) => skill.id));
    return [
      ...ordered,
      ...skills.filter((skill) => !seen.has(skill.id)).sort((left, right) => left.id.localeCompare(right.id)),
    ];
  }

  return ordered;
}

function isReadySkill(state: SkillProgressState): boolean {
  return state === 'good' || state === 'mastered';
}

export function buildSkillStrandGroups(store: LearnStore, level: LevelId): SkillStrandGroup[] {
  const skills = getSkillsForLevel(level);
  const itemsByStrand = new Map<SkillStrand, SkillLadderItem[]>();

  for (const strand of STRAND_ORDER) {
    itemsByStrand.set(strand, []);
  }

  for (const strand of STRAND_ORDER) {
    const strandSkills = sortSkillsByPrerequisites(skills.filter((skill) => skill.strand === strand));
    const items = strandSkills.map((skill) => getSkillProgressState(store, level, skill));
    itemsByStrand.set(strand, items);
  }

  return STRAND_ORDER.map((strand) => {
    const strandSkills = itemsByStrand.get(strand) ?? [];
    return {
      strand,
      skills: strandSkills,
      readyCount: strandSkills.filter((skill) => isReadySkill(skill.state)).length,
      totalCount: strandSkills.length,
    };
  }).filter((group) => group.totalCount > 0);
}
