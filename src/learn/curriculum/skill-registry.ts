import type {LevelId} from './levels';
import registryData from './skill-registry.data.json';

export type SkillStrand = 'number' | 'literacy' | 'writing' | 'reasoning' | 'general';

export interface SkillRegistryEntry {
  id: string;
  levels: LevelId[];
  introducedAt: LevelId;
  subjectId: string;
  allowedSubjectIds: string[];
  strand: SkillStrand;
  domain: string;
  prerequisites: string[];
}

export interface SkillRegistryIssue {
  path: string;
  message: string;
}

const entries = registryData as Omit<SkillRegistryEntry, 'prerequisites'>[];

/** Level-specific overrides; otherwise GLOBAL_SKILL_PREREQUISITES applies. */
const LEVEL_SKILL_PREREQUISITES: Partial<Record<LevelId, Record<string, string[]>>> = {
  nursery: {
    safety: [],
  },
  jkg: {
    safety: [],
    'subtraction-within-10': ['addition-within-10'],
  },
  skg: {
    safety: [],
    'clock-read': ['number-sequence-20'],
    'coin-count': ['addition-within-10'],
    'make-ten': ['addition-within-10'],
  },
  grade1: {
    'clock-read': ['number-sequence-100'],
    'coin-count': ['addition-within-100'],
    'make-ten': ['addition-within-20'],
  },
  grade2: {
    'place-value-to-1000': ['place-value-100'],
    'addition-within-1000': ['place-value-to-1000', 'addition-within-100'],
    'subtraction-within-1000': ['addition-within-1000'],
  },
  grade3: {
    'place-value-to-10000': ['place-value-to-1000'],
    'addition-within-10000': ['place-value-to-10000', 'addition-within-1000'],
    'subtraction-within-10000': ['addition-within-10000'],
  },
};

/** Default prerequisite edges (skill id → prerequisite skill ids). */
const GLOBAL_SKILL_PREREQUISITES: Record<string, string[]> = {
  // Nursery — numeracy
  'subitizing': ['count-objects'],
  'compare-quantity': ['count-objects'],
  'number-sequence': ['compare-quantity'],
  'number-between': ['number-sequence'],
  // Nursery — literacy
  'picture-to-letter': ['letter-recognition'],
  // Nursery — writing
  'tracing-shapes': ['tracing-patterns'],
  'tracing-letters': ['tracing-patterns'],
  'tracing-numbers': ['tracing-patterns'],
  // Nursery — shapes & space
  'shape-matching': ['shape-recognition'],
  'shape-sorting': ['shape-matching'],
  'spatial-position': ['shape-recognition'],
  // Nursery — world / EVS
  'animal-sounds': ['animal-recognition'],
  'color-challenge': ['color-recognition'],
  'sort-size': ['compare-quantity'],
  'measurement-compare': ['sort-size'],
  'sel-social': ['emotions'],
  // JKG — phonics ladder
  'letter-sounds': ['letter-recognition'],
  'beginning-sounds': ['letter-sounds'],
  'ending-sounds': ['beginning-sounds'],
  'middle-sounds': ['ending-sounds'],
  'word-building': ['middle-sounds'],
  'cvc-spelling': ['word-building'],
  'word-picture-match': ['word-building'],
  'story-comprehension': ['word-picture-match'],
  // JKG — numeracy
  'count-objects-20': ['count-objects'],
  'equal-groups': ['group-counting'],
  'repeated-addition': ['equal-groups'],
  'multiplication-equal-groups': ['repeated-addition'],
  'multiplication-arrays': ['multiplication-equal-groups'],
  'multiplication-partial-products': ['multiplication-arrays'],
  'number-sequence-20': ['count-objects-20'],
  'number-between-20': ['number-sequence-20'],
  'number-line-20': ['number-sequence-20'],
  'number-bonds': ['number-line-20'],
  'addition-within-10': ['number-bonds'],
  // JKG — patterns & reasoning
  'pattern-complete': ['matching-pairs'],
  'shape-patterns': ['pattern-complete'],
  'shape-properties': ['shape-patterns', 'spatial-language'],
  'odd-one-out': ['pattern-complete'],
  'sort-category': ['odd-one-out'],
  'opposites': ['matching-pairs'],
  'spatial-language': ['spatial-position'],
  'sel-friendship': ['sel-social'],
  // SKG — literacy
  'word-sort': ['word-building'],
  'sentence-read': ['word-picture-match'],
  'read-comprehend': ['sentence-read'],
  'sentence-order': ['word-building'],
  'word-picture-memory': ['word-picture-match'],
  'cvc-segmentation': ['word-building'],
  'vowel-sounds': ['cvc-segmentation'],
  // SKG — numeracy
  'count-objects-100': ['count-objects-20'],
  'number-sequence-100': ['count-objects-100'],
  'number-between-100': ['number-sequence-100'],
  'number-line-100': ['number-line-20'],
  'place-value': ['number-line-100', 'count-objects-100'],
  'addition-within-20': ['addition-within-10'],
  'subtraction-within-20': ['addition-within-20'],
  'missing-addend': ['addition-within-20'],
  'odd-even': ['number-sequence-100'],
  // SKG — reasoning / EVS / measurement
  'sequence-order': ['sort-category'],
  'community-helpers': ['evs-habitat'],
  'measurement-length': ['measurement-compare'],
  'measurement-weight': ['measurement-compare'],
  'measurement-capacity': ['measurement-weight'],
  'evs-day-cycle': ['evs-day-night'],
  'evs-seasons-order': ['evs-seasons'],
  'evs-living-nonliving': ['evs-nature'],
  'sel-patience': ['sel-friendship'],
  'money-shopping': ['coin-count'],
  // Grade 1 — numeracy
  'place-value-100': ['number-sequence-100'],
  'addition-within-100': ['place-value-100', 'addition-within-20'],
  'subtraction-within-100': ['addition-within-100'],
  'missing-addend-100': ['addition-within-100'],
  'ten-frame': ['number-bonds'],
  'compare-numbers': ['place-value-100'],
  'word-problems': ['addition-within-100'],
  'money-change': ['coin-count'],
  'equal-sharing': ['equal-groups'],
  'fractions-halves': ['count-objects-20'],
  'division-equal-sharing': ['equal-sharing', 'multiplication-equal-groups'],
  'fractions-unit': ['fractions-halves'],
  'data-picture-graphs': ['count-objects-20'],
  'division-facts': ['division-equal-sharing', 'multiplication-arrays'],
  'measurement-standard-units': ['measurement-length'],
  'area-square-units': ['shape-properties'],
  'data-bar-graphs': ['data-picture-graphs'],
  'division-remainders': ['division-facts'],
  'fractions-comparison': ['fractions-unit'],
  'measurement-conversions': ['measurement-standard-units'],
  'area-perimeter': ['area-square-units'],
  'data-graph-interpretation': ['data-bar-graphs'],
  // Grade 1 — literacy
  'reading-sentences': ['sentence-read'],
  'reading-comprehension': ['reading-sentences', 'read-comprehend'],
  'sight-words': ['reading-sentences'],
  'reading-inference': ['reading-comprehension'],
  'grammar-basics': ['reading-sentences'],
  'synonyms': ['reading-comprehension'],
  'sentence-construction': ['reading-sentences'],
  'evs-reading': ['reading-comprehension'],
  'writing-fluency': ['tracing-letters'],
  // Grade 1 — reasoning / EVS / SEL
  'reasoning-grade1': ['sequence-order'],
  'safety': ['reasoning-grade1'],
  'environment': ['evs-recycle'],
  'evs-science-basics': ['evs-living-nonliving'],
  'evs-food-chain': ['evs-science-basics'],
  'body-functions': ['five-senses'],
  'sel-problem-solving': ['sel-patience'],
  // Hindi progression
  'hindi-vocabulary': ['hindi-letter-recognition'],
  'hindi-tracing': ['hindi-letter-recognition'],
  'hindi-word-match': ['hindi-vocabulary'],
  'hindi-reading': ['hindi-word-match'],
  'hindi-reading-inference': ['hindi-reading'],
  // Marathi progression
  'marathi-vocabulary': ['marathi-letter-recognition'],
  'marathi-tracing': ['marathi-letter-recognition'],
  'marathi-word-match': ['marathi-vocabulary'],
  'marathi-reading': ['marathi-word-match'],
  'marathi-reading-inference': ['marathi-reading'],
};

const registryById = new Map<string, SkillRegistryEntry>();

function resolvePrerequisites(level: LevelId, skillId: string): string[] {
  const levelSpecific = LEVEL_SKILL_PREREQUISITES[level]?.[skillId];
  if (levelSpecific) return levelSpecific;
  return GLOBAL_SKILL_PREREQUISITES[skillId] ?? [];
}

function buildRegistry(): Map<string, SkillRegistryEntry> {
  if (registryById.size > 0) return registryById;

  for (const entry of entries) {
    const levels = entry.levels as LevelId[];
    const introducedAt = entry.introducedAt as LevelId;
    registryById.set(entry.id, {
      ...entry,
      levels,
      introducedAt,
      strand: entry.strand as SkillStrand,
      prerequisites: resolvePrerequisites(introducedAt, entry.id),
    });
  }

  return registryById;
}

export function getSkillRegistry(): SkillRegistryEntry[] {
  return [...buildRegistry().values()].sort((left, right) => left.id.localeCompare(right.id));
}

export function getSkillRegistryEntry(skillId: string): SkillRegistryEntry | undefined {
  return buildRegistry().get(skillId);
}

export function getSkillsForRegistryLevel(level: LevelId): SkillRegistryEntry[] {
  return getSkillRegistry().filter((entry) => entry.levels.includes(level));
}

export function getSkillPrerequisites(level: LevelId, skillId: string): string[] {
  return resolvePrerequisites(level, skillId);
}

export function isKnownSkill(skillId: string): boolean {
  return buildRegistry().has(skillId);
}

export function validateActivitySkill(
  level: LevelId,
  skillId: string,
  subjectId: string,
): string | null {
  const entry = getSkillRegistryEntry(skillId);
  if (!entry) {
    return `Unknown skill "${skillId}". Add it to the content packs and run npm run sync-skill-registry.`;
  }
  if (!entry.levels.includes(level)) {
    return `Skill "${skillId}" is not registered for level "${level}" (allowed: ${entry.levels.join(', ')}).`;
  }
  if (!entry.allowedSubjectIds.includes(subjectId)) {
    return `Skill "${skillId}" uses subject "${subjectId}" but registry allows: ${entry.allowedSubjectIds.join(', ')}.`;
  }
  return null;
}

function detectPrerequisiteCycles(registry: SkillRegistryEntry[]): string[] {
  const cycles: string[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function dfs(skillId: string, trail: string[]): void {
    if (visited.has(skillId)) return;
    if (visiting.has(skillId)) {
      const start = trail.indexOf(skillId);
      if (start >= 0) {
        cycles.push([...trail.slice(start), skillId].join(' → '));
      }
      return;
    }
    visiting.add(skillId);
    trail.push(skillId);
    const entry = registry.find((item) => item.id === skillId);
    const prereqs = entry ? getSkillPrerequisites(entry.introducedAt, skillId) : [];
    for (const prereq of prereqs) {
      dfs(prereq, trail);
    }
    trail.pop();
    visiting.delete(skillId);
    visited.add(skillId);
  }

  for (const entry of registry) {
    dfs(entry.id, []);
  }

  return [...new Set(cycles)];
}

export function validateSkillRegistry(): SkillRegistryIssue[] {
  const issues: SkillRegistryIssue[] = [];
  const registry = getSkillRegistry();
  const ids = new Set(registry.map((entry) => entry.id));

  for (const entry of registry) {
    for (const level of entry.levels) {
      for (const prereq of getSkillPrerequisites(level, entry.id)) {
        if (!ids.has(prereq)) {
          issues.push({
            path: `skill-registry:${entry.id}`,
            message: `Prerequisite "${prereq}" is not a registered skill.`,
          });
        }
      }
    }
  }

  for (const cycle of detectPrerequisiteCycles(registry)) {
    issues.push({
      path: 'skill-registry',
      message: `Prerequisite cycle detected: ${cycle}`,
    });
  }

  return issues;
}
