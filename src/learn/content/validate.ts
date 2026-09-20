import type { ActivityType } from '../app/types';
import type { LevelId } from '../curriculum/levels';
import { LEVELS, normalizeLevel } from '../curriculum/levels';
import {
  canonicalSubjectId,
  isAuthoringSubjectId,
  isSubjectValidForLevel,
} from '../curriculum/subjects';
import { localizeAuthoring } from '../i18n/localize';
import { getCatalog } from '../i18n/catalog';
import { getPacksForLevel } from '../curriculum/packs';
import { validateActivitySkill, validateSkillRegistry } from '../curriculum/skill-registry';
import { isTracePatternId } from '../tracing/paths';
import { compileActivity } from './compile';
import type { ActivityAuthoring, ContentValidationIssue, SubjectActivityPack } from './types';

function grade1OutcomeCodes(): Set<string> {
  const codes = new Set<string>();
  for (const pack of getPacksForLevel('grade1')) {
    for (const code of pack.outcomeCodes) {
      codes.add(code);
    }
  }
  return codes;
}

const ACTIVITY_TYPES: ActivityType[] = [
  'MULTIPLE_CHOICE',
  'IMAGE_CHOICE',
  'COUNTING',
  'MATCHING',
  'COLOR_SELECTION',
  'SHAPE_SELECTION',
  'TRACING',
  'LETTER_SOUND',
  'BEGINNING_SOUND',
  'WORD_BUILD',
  'NUMBER_LINE',
  'ADDITION',
  'PATTERN_COMPLETE',
  'WORD_SORT',
  'SENTENCE_READ',
  'READ_COMPREHEND',
  'PLACE_VALUE',
  'CLOCK_READ',
  'COIN_COUNT',
  'ODD_ONE_OUT',
  'SORT_CATEGORY',
  'SEQUENCE_ORDER',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pushIfMissing(
  issues: ContentValidationIssue[],
  path: string,
  value: unknown,
  label: string,
): void {
  if (value === undefined || value === null || value === '') {
    issues.push({ path, message: `${label} is required.` });
  }
}

function validateAuthoring(
  definition: unknown,
  path: string,
  level: LevelId,
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  if (!isRecord(definition)) {
    return [{ path, message: 'Activity must be an object.' }];
  }

  pushIfMissing(issues, `${path}.id`, definition.id, 'id');
  pushIfMissing(issues, `${path}.type`, definition.type, 'type');
  pushIfMissing(issues, `${path}.subjectId`, definition.subjectId, 'subjectId');
  pushIfMissing(issues, `${path}.skill`, definition.skill, 'skill');
  pushIfMissing(issues, `${path}.instructionKey`, definition.instructionKey, 'instructionKey');

  if (typeof definition.instructionKey === 'string' && !getCatalog('en').activities[definition.instructionKey]) {
    issues.push({
      path: `${path}.instructionKey`,
      message: `Missing English translation for activity key: ${definition.instructionKey}`,
    });
  }

  if (definition.type && !ACTIVITY_TYPES.includes(definition.type as ActivityType)) {
    issues.push({ path: `${path}.type`, message: `Unknown activity type: ${definition.type}` });
  }

  if (definition.subjectId && !isAuthoringSubjectId(String(definition.subjectId))) {
    issues.push({ path: `${path}.subjectId`, message: `Unknown subject: ${definition.subjectId}` });
  }

  if (definition.subjectId) {
    const canonical = canonicalSubjectId(String(definition.subjectId), String(definition.skill ?? ''));
    if (!isSubjectValidForLevel(canonical, level)) {
      issues.push({
        path: `${path}.subjectId`,
        message: `Subject "${definition.subjectId}" is not valid for level "${level}".`,
      });
    }
  }

  if (typeof definition.skill === 'string' && typeof definition.subjectId === 'string') {
    const skillIssue = validateActivitySkill(level, definition.skill, definition.subjectId);
    if (skillIssue) {
      issues.push({ path: `${path}.skill`, message: skillIssue });
    }
  }

  if (definition.ageGroup && normalizeLevel(String(definition.ageGroup)) !== level) {
    issues.push({
      path: `${path}.ageGroup`,
      message: `ageGroup "${definition.ageGroup}" does not match pack level "${level}".`,
    });
  }

  const difficulty = definition.difficulty;
  if (difficulty !== undefined && (typeof difficulty !== 'number' || difficulty < 1 || difficulty > 4)) {
    issues.push({ path: `${path}.difficulty`, message: 'difficulty must be between 1 and 4.' });
  }

  if (
    definition.type === 'TRACING' &&
    typeof definition.patternId === 'string' &&
    !isTracePatternId(definition.patternId)
  ) {
    issues.push({
      path: `${path}.patternId`,
      message: `Unknown trace pattern: ${definition.patternId}`,
    });
  }

  if (level === 'grade1') {
    if (!definition.outcomeCode) {
      issues.push({ path: `${path}.outcomeCode`, message: 'outcomeCode is required for grade1 activities.' });
    } else if (!grade1OutcomeCodes().has(String(definition.outcomeCode))) {
      issues.push({
        path: `${path}.outcomeCode`,
        message: `Unknown outcome code for grade1: ${definition.outcomeCode}`,
      });
    }
  }

  if (issues.length > 0) return issues;

  try {
    const localized = localizeAuthoring(definition as ActivityAuthoring, 'en');
    compileActivity(localized, level);
  } catch (error) {
    issues.push({
      path,
      message: error instanceof Error ? error.message : 'Failed to compile activity.',
    });
  }

  return issues;
}

export function validateSubjectPack(
  pack: unknown,
  filePath: string,
  level: LevelId,
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  if (!isRecord(pack)) {
    return [{ path: filePath, message: 'Pack must be an object.' }];
  }

  if (!Array.isArray(pack.activities)) {
    return [{ path: filePath, message: 'Pack must include an activities array.' }];
  }

  if (pack.ageGroup && normalizeLevel(String(pack.ageGroup)) !== level) {
    issues.push({
      path: filePath,
      message: `Pack ageGroup "${pack.ageGroup}" does not match directory level "${level}".`,
    });
  }

  const ids = new Set<string>();
  pack.activities.forEach((activity, index) => {
    const activityPath = `${filePath}.activities[${index}]`;
    issues.push(...validateAuthoring(activity, activityPath, level));

    if (isRecord(activity) && typeof activity.id === 'string') {
      if (ids.has(activity.id)) {
        issues.push({ path: activityPath, message: `Duplicate activity id: ${activity.id}` });
      }
      ids.add(activity.id);
    }
  });

  return issues;
}

export function validateAllPacks(
  packs: Array<{ path: string; pack: SubjectActivityPack; level?: LevelId }>,
): ContentValidationIssue[] {
  const globalIds = new Set<string>();
  const issues: ContentValidationIssue[] = [];

  for (const { path, pack, level: explicitLevel } of packs) {
    const level = explicitLevel ?? inferLevelFromPath(path);
    issues.push(...validateSubjectPack(pack, path, level));
    for (const activity of pack.activities) {
      if (globalIds.has(activity.id)) {
        issues.push({ path, message: `Duplicate activity id across packs: ${activity.id}` });
      }
      globalIds.add(activity.id);
    }
  }

  for (const issue of validateSkillRegistry()) {
    issues.push({ path: issue.path, message: issue.message });
  }

  return issues;
}

function inferLevelFromPath(path: string): LevelId {
  for (const level of LEVELS) {
    if (path.includes(`/${level}/`) || path.includes(`\\${level}\\`)) {
      return level;
    }
  }
  return 'nursery';
}
