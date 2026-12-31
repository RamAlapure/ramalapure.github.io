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
import { getWorksheet } from '../worksheets/registry';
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
  'TEN_FRAME',
  'MEMORY_MATCH',
  'SPATIAL_PUZZLE',
  'DRAWING',
  'OPEN_WRITING',
  'CONCEPT_LESSON',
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

function validMathModelQuestion(value: unknown): boolean {
  if (!isRecord(value) || typeof value.kind !== 'string') return false;
  const isIntegerInRange = (candidate: unknown, min: number, max: number) =>
    Number.isInteger(candidate) && Number(candidate) >= min && Number(candidate) <= max;
  switch (value.kind) {
    case 'division':
      return isIntegerInRange(value.total, 2, 100) &&
        isIntegerInRange(value.groups, 2, 12) &&
        Number(value.groups) <= Number(value.total) &&
        (value.ask === undefined || value.ask === 'quotient' || value.ask === 'remainder');
    case 'fraction': {
      const validFraction = (fraction: unknown) =>
        isRecord(fraction) &&
        isIntegerInRange(fraction.denominator, 2, 12) &&
        isIntegerInRange(fraction.numerator, 1, Number(fraction.denominator));
      return validFraction(value) &&
        (value.compare === undefined || validFraction(value.compare));
    }
    case 'measurement':
      return isIntegerInRange(value.amount, 0, 1000) &&
        isIntegerInRange(value.maximum, 1, 1000) &&
        Number(value.amount) <= Number(value.maximum) &&
        ['cm', 'm', 'g', 'kg', 'ml', 'l'].includes(String(value.unit));
    case 'area-perimeter':
      return isIntegerInRange(value.rows, 1, 10) &&
        isIntegerInRange(value.columns, 1, 10) &&
        (value.focus === 'area' || value.focus === 'perimeter');
    case 'data-graph':
      return (value.display === undefined || value.display === 'picture' || value.display === 'bar') &&
        Array.isArray(value.categories) &&
        value.categories.length >= 2 &&
        value.categories.length <= 6 &&
        value.categories.every((category) =>
          isRecord(category) &&
          typeof category.labelKey === 'string' &&
          isIntegerInRange(category.value, 0, 20) &&
          (value.display !== 'picture' ||
            (typeof category.symbol === 'string' && category.symbol.length > 0 && category.symbol.length <= 8)),
        );
    default:
      return false;
  }
}

function validateMathModelGraphLabels(
  issues: ContentValidationIssue[],
  path: string,
  value: unknown,
): void {
  if (!isRecord(value) || value.kind !== 'data-graph' || !Array.isArray(value.categories)) return;
  value.categories.forEach((category, index) => {
    if (!isRecord(category) || typeof category.labelKey !== 'string') return;
    for (const language of ['en', 'hi', 'mr'] as const) {
      if (!getCatalog(language).ui[category.labelKey]) {
        issues.push({
          path: `${path}.categories[${index}].labelKey`,
          message: `Missing ${language} UI translation for graph category: ${category.labelKey}`,
        });
      }
    }
  });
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

  if (typeof definition.instructionKey === 'string' && typeof definition.subjectId === 'string') {
    const subjectId = canonicalSubjectId(definition.subjectId, String(definition.skill ?? ''));
    if (subjectId === 'numeracy') {
      for (const language of ['hi', 'mr'] as const) {
        if (!getCatalog(language).activities[definition.instructionKey]) {
          issues.push({
            path: `${path}.instructionKey`,
            message: `Missing ${language} translation for numeracy activity key: ${definition.instructionKey}`,
          });
        }
      }
    }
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

  if (definition.type === 'ADDITION') {
    const mode = definition.mode ?? 'addition';
    const isCount = (value: unknown) => Number.isInteger(value) && Number(value) >= 0;
    if (mode !== 'addition' && mode !== 'subtraction' && mode !== 'missing-addend') {
      issues.push({ path: `${path}.mode`, message: `Unknown addition mode: ${mode}` });
    } else if (!isCount(definition.leftCount)) {
      issues.push({ path: `${path}.leftCount`, message: 'leftCount must be a non-negative integer.' });
    } else if (mode === 'addition' && !isCount(definition.rightCount)) {
      issues.push({ path: `${path}.rightCount`, message: 'rightCount must be a non-negative integer for addition.' });
    } else if (mode === 'subtraction') {
      if (!isCount(definition.totalCount)) {
        issues.push({ path: `${path}.totalCount`, message: 'totalCount must be a non-negative integer for subtraction.' });
      }
      if (!isCount(definition.subtractCount)) {
        issues.push({
          path: `${path}.subtractCount`,
          message: 'subtractCount must be a non-negative integer for subtraction.',
        });
      } else if (isCount(definition.totalCount) && Number(definition.subtractCount) > Number(definition.totalCount)) {
        issues.push({ path: `${path}.subtractCount`, message: 'subtractCount cannot exceed totalCount.' });
      }
    } else if (mode === 'missing-addend') {
      if (!isCount(definition.sum)) {
        issues.push({ path: `${path}.sum`, message: 'sum must be a non-negative integer for a missing addend.' });
      } else if (Number(definition.leftCount) > Number(definition.sum)) {
        issues.push({ path: `${path}.leftCount`, message: 'leftCount cannot exceed sum for a missing addend.' });
      }
    }

    const skillRange = typeof definition.skill === 'string'
      ? /^(?:addition|subtraction)-within-(\d+)$/.exec(definition.skill) ??
        /^missing-addend-(\d+)$/.exec(definition.skill)
      : null;
    if (skillRange) {
      const maximum = Number(skillRange[1]);
      const result = mode === 'addition' && definition.skill.startsWith('addition-')
        ? Number(definition.leftCount) + Number(definition.rightCount)
        : mode === 'subtraction' && definition.skill.startsWith('subtraction-')
          ? Number(definition.totalCount)
          : mode === 'missing-addend' && definition.skill.startsWith('missing-addend-')
            ? Number(definition.sum)
            : null;
      if (result !== null && Number.isFinite(result) && result > maximum) {
        issues.push({
          path: `${path}.skill`,
          message: `Activity result ${result} exceeds the declared range of ${maximum} for "${definition.skill}".`,
        });
      }
    }
  }

  if (definition.type === 'TEN_FRAME') {
    if (!Number.isInteger(definition.count) || Number(definition.count) < 0 || Number(definition.count) > 10) {
      issues.push({ path: `${path}.count`, message: 'TEN_FRAME count must be an integer from 0 to 10.' });
    }
    if (!Array.isArray(definition.choices) || !definition.choices.every(
      (choice) => Number.isInteger(choice) && Number(choice) >= 0 && Number(choice) <= 10,
    )) {
      issues.push({ path: `${path}.choices`, message: 'TEN_FRAME choices must be integers from 0 to 10.' });
    } else if (!definition.choices.includes(definition.count)) {
      issues.push({ path: `${path}.choices`, message: 'TEN_FRAME choices must include the count.' });
    }
    pushIfMissing(issues, `${path}.itemEmoji`, definition.itemEmoji, 'itemEmoji');
  }

  if (definition.type === 'MEMORY_MATCH') {
    if (!Array.isArray(definition.pairs) || definition.pairs.length < 2) {
      issues.push({ path: `${path}.pairs`, message: 'MEMORY_MATCH requires at least two pairs.' });
    } else {
      definition.pairs.forEach((pair, index) => {
        if (!isRecord(pair) || !pair.id || !pair.left || !pair.right) {
          issues.push({
            path: `${path}.pairs[${index}]`,
            message: 'Each memory pair requires an id, left face, and right face.',
          });
        }
      });
    }
  }

  if (definition.type === 'SPATIAL_PUZZLE') {
    if (!Array.isArray(definition.tiles) || definition.tiles.length < 4) {
      issues.push({ path: `${path}.tiles`, message: 'SPATIAL_PUZZLE requires at least four tiles.' });
    }
    if (
      !Number.isInteger(definition.columns) ||
      Number(definition.columns) < 2 ||
      !Array.isArray(definition.tiles) ||
      definition.tiles.length % Number(definition.columns) !== 0
    ) {
      issues.push({ path: `${path}.columns`, message: 'SPATIAL_PUZZLE columns must divide the tile count.' });
    }
    if (
      !Number.isInteger(definition.missingIndex) ||
      Number(definition.missingIndex) < 0 ||
      !Array.isArray(definition.tiles) ||
      Number(definition.missingIndex) >= definition.tiles.length ||
      definition.tiles[Number(definition.missingIndex)] !== '?'
    ) {
      issues.push({
        path: `${path}.missingIndex`,
        message: 'SPATIAL_PUZZLE missingIndex must point to the ? tile.',
      });
    }
    if (
      !Array.isArray(definition.options) ||
      !definition.options.some((option) => isRecord(option) && option.id === definition.answer)
    ) {
      issues.push({ path: `${path}.options`, message: 'SPATIAL_PUZZLE answer must be one of its options.' });
    }
  }

  if (definition.type === 'MULTIPLE_CHOICE') {
    const scaffolds = [
      definition.placeValueQuestion,
      definition.multiplicationQuestion,
      definition.mathModelQuestion,
    ].filter((scaffold) => scaffold !== undefined);
    if (scaffolds.length > 1) {
      issues.push({
        path,
        message: 'A multiple-choice activity may use only one question scaffold.',
      });
    }
    if (
      definition.mathModelQuestion !== undefined &&
      !validMathModelQuestion(definition.mathModelQuestion)
    ) {
      issues.push({
        path: `${path}.mathModelQuestion`,
        message: 'Math model question has an unsupported kind or values outside the supported learning range.',
      });
    }
    validateMathModelGraphLabels(issues, `${path}.mathModelQuestion`, definition.mathModelQuestion);
  }

  if (
    definition.type === 'DRAWING' &&
    (!Array.isArray(definition.palette) || definition.palette.length === 0 ||
      !definition.palette.every((color) => typeof color === 'string' && color.trim().length > 0))
  ) {
    issues.push({ path: `${path}.palette`, message: 'DRAWING requires a non-empty color palette.' });
  }

  if (
    definition.type === 'OPEN_WRITING' &&
    definition.maxLength !== undefined &&
    (!Number.isInteger(definition.maxLength) || Number(definition.maxLength) < 1 ||
      Number(definition.maxLength) > 2000)
  ) {
    issues.push({ path: `${path}.maxLength`, message: 'OPEN_WRITING maxLength must be an integer from 1 to 2000.' });
  }

  if (definition.type === 'CONCEPT_LESSON') {
    for (const field of ['titleKey', 'explanationKey', 'workedExampleKey']) {
      const key = definition[field];
      pushIfMissing(issues, `${path}.${field}`, key, field);
      if (typeof key === 'string' && !getCatalog('en').activities[key]) {
        issues.push({
          path: `${path}.${field}`,
          message: `Missing English translation for lesson key: ${key}`,
        });
      }
    }
    if (definition.worksheetId !== undefined && typeof definition.worksheetId !== 'string') {
      issues.push({ path: `${path}.worksheetId`, message: 'worksheetId must be a string.' });
    } else if (typeof definition.worksheetId === 'string') {
      const worksheet = getWorksheet(definition.worksheetId);
      if (!worksheet) {
        issues.push({
          path: `${path}.worksheetId`,
          message: `Unknown worksheet id: ${definition.worksheetId}`,
        });
      } else if (worksheet.level !== level) {
        issues.push({
          path: `${path}.worksheetId`,
          message: `Worksheet "${definition.worksheetId}" belongs to "${worksheet.level}", not "${level}".`,
        });
      }
    }
    const simulation: unknown = definition.simulation;
    if (simulation !== undefined) {
      if (!isRecord(simulation)) {
        issues.push({
          path: `${path}.simulation`,
          message: 'CONCEPT_LESSON simulation must be an operation with two integer operands.',
        });
      } else {
        const { operation, left, right, model, itemEmoji } = simulation;
        if (
          (operation !== 'addition' && operation !== 'subtraction') ||
          !['objects', 'number-line', 'ten-frame', 'place-value'].includes(String(model)) ||
          !Number.isInteger(left) ||
          !Number.isInteger(right) ||
          Number(left) < 0 ||
          Number(right) < 0 ||
          Number(left) > 9999 ||
          Number(right) > 9999 ||
          (itemEmoji !== undefined && (typeof itemEmoji !== 'string' || itemEmoji.length > 8))
        ) {
          issues.push({
            path: `${path}.simulation`,
            message: 'Simulation requires an approved model and addition or subtraction with non-negative integer operands.',
          });
        } else if (
          (operation === 'addition' && Number(left) + Number(right) > 9999) ||
          (operation === 'subtraction' && Number(left) < Number(right)) ||
          (model === 'objects' && (Number(left) > 5 || Number(right) > 5 || (operation === 'addition' ? Number(left) + Number(right) : Number(left) - Number(right)) > 5)) ||
          (model === 'ten-frame' && (Number(left) > 20 || Number(right) > 20 || (operation === 'addition' ? Number(left) + Number(right) : Number(left) - Number(right)) > 20)) ||
          (model === 'number-line' && (Number(left) > 100 || Number(right) > 100 || (operation === 'addition' ? Number(left) + Number(right) : Number(left) - Number(right)) > 100))
        ) {
          issues.push({
            path: `${path}.simulation`,
            message: 'Simulation operands and result must fit the selected model.',
          });
        }
      }
    }
    const multiplicationSimulation: unknown = definition.multiplicationSimulation;
    if (multiplicationSimulation !== undefined) {
      if (!isRecord(multiplicationSimulation)) {
        issues.push({
          path: `${path}.multiplicationSimulation`,
          message: 'Multiplication simulation must describe two factors and an approved model.',
        });
      } else {
        const { leftFactor, rightFactor, model, notation, itemEmoji } = multiplicationSimulation;
        const validFactors =
          Number.isInteger(leftFactor) &&
          Number.isInteger(rightFactor) &&
          Number(leftFactor) > 0 &&
          Number(rightFactor) > 0;
        const validModel =
          (model === 'equal-groups' &&
            Number(leftFactor) <= 5 &&
            Number(rightFactor) <= 5 &&
            ['groups', 'repeated-addition', 'multiplication'].includes(String(notation))) ||
          (model === 'array' &&
            Number(leftFactor) <= 10 &&
            Number(rightFactor) <= 10 &&
            notation === 'multiplication') ||
          (model === 'area-model' &&
            Number(leftFactor) >= 10 &&
            Number(leftFactor) <= 99 &&
            Number(rightFactor) <= 9 &&
            notation === 'multiplication');
        if (
          !validFactors ||
          !validModel ||
          (itemEmoji !== undefined && (typeof itemEmoji !== 'string' || itemEmoji.length > 8))
        ) {
          issues.push({
            path: `${path}.multiplicationSimulation`,
            message: 'Multiplication simulation factors or model are outside the supported learning range.',
          });
        }
      }
      if (
        definition.mathModelSimulation !== undefined &&
        !validMathModelQuestion(definition.mathModelSimulation)
      ) {
        issues.push({
          path: `${path}.mathModelSimulation`,
          message: 'Math model simulation has an unsupported kind or values outside the supported learning range.',
        });
      }
      validateMathModelGraphLabels(
        issues,
        `${path}.mathModelSimulation`,
        definition.mathModelSimulation,
      );
    }
  }

  if (
    definition.type === 'SEQUENCE_ORDER' &&
    definition.showLabelsInSlots !== undefined &&
    typeof definition.showLabelsInSlots !== 'boolean'
  ) {
    issues.push({
      path: `${path}.showLabelsInSlots`,
      message: 'SEQUENCE_ORDER showLabelsInSlots must be a boolean.',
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
    const localized = localizeAuthoring(definition as unknown as ActivityAuthoring, 'en');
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

  if (
    pack.schemaVersion !== undefined &&
    (!Number.isInteger(pack.schemaVersion) || Number(pack.schemaVersion) < 1)
  ) {
    issues.push({ path: `${filePath}.schemaVersion`, message: 'schemaVersion must be a positive integer.' });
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
