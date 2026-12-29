import type { Activity } from '../app/types';
import type { LevelId } from '../curriculum/levels';
import { previousLevel } from '../curriculum/levels';
import { contentLanguageForSubject } from '../curriculum/content-policy';
import { canonicalSubjectId, type SubjectId } from '../curriculum/subjects';
import { localizeAuthoringList } from '../i18n/localize';
import type { LearnLanguage } from '../i18n/types';
import { compileActivities } from './compile';
import type { ActivityAuthoring, SubjectActivityPack } from './types';
import { validateAllPacks } from './validate';

interface LoadedPack {
  path: string;
  level: LevelId;
  pack: SubjectActivityPack;
}

const packModules = import.meta.glob<SubjectActivityPack>('./*/**/activities.json', {
  import: 'default',
});

function extractLevel(path: string): LevelId {
  const match = path.match(/\.\/([^/]+)\//);
  const level = match?.[1];
  if (
    level === 'nursery' || level === 'jkg' || level === 'skg' ||
    level === 'grade1' || level === 'grade2' || level === 'grade3'
  ) {
    return level;
  }
  return 'nursery';
}

function packPathsForLevel(level: LevelId): string[] {
  return Object.keys(packModules).filter((path) => extractLevel(path) === level);
}

const definitionsCache = new Map<LevelId, ActivityAuthoring[]>();
const definitionsLoads = new Map<LevelId, Promise<ActivityAuthoring[]>>();
const activityCache = new Map<LevelId, Map<LearnLanguage, Activity[]>>();

function assertValidPacksInDev(packs: LoadedPack[]): void {
  if (!import.meta.env.DEV) return;
  const issues = validateAllPacks(
    packs.map(({ path, pack }) => ({ path, pack, level: extractLevel(path) })),
  );
  if (issues.length > 0) {
    const detail = issues.map((issue) => `${issue.path}: ${issue.message}`).join('\n');
    throw new Error(`Learn content validation failed:\n${detail}`);
  }
}

function localizeBySubject(
  definitions: ActivityAuthoring[],
  preference: LearnLanguage,
): ActivityAuthoring[] {
  const groups = new Map<LearnLanguage, ActivityAuthoring[]>();
  for (const definition of definitions) {
    const language = contentLanguageForSubject(definition.subjectId, definition.skill, preference);
    const group = groups.get(language) ?? [];
    group.push(definition);
    groups.set(language, group);
  }

  const localized: ActivityAuthoring[] = [];
  for (const [language, group] of groups) {
    localized.push(...localizeAuthoringList(group, language));
  }
  return localized;
}

async function loadDefinitionsForLevel(level: LevelId): Promise<ActivityAuthoring[]> {
  const cached = definitionsCache.get(level);
  if (cached) return cached;

  let pending = definitionsLoads.get(level);
  if (!pending) {
    pending = (async () => {
      const paths = packPathsForLevel(level);
      const loadedPacks: LoadedPack[] = await Promise.all(
        paths.map(async (path) => {
          const loader = packModules[path];
          if (!loader) {
            throw new Error(`Missing pack loader for ${path}`);
          }
          const pack = await loader();
          return { path, level, pack };
        }),
      );

      assertValidPacksInDev(loadedPacks);

      const definitions = loadedPacks.flatMap(({ pack }) => pack.activities);
      definitionsCache.set(level, definitions);
      definitionsLoads.delete(level);
      return definitions;
    })();
    definitionsLoads.set(level, pending);
  }

  return pending;
}

export function isAuthoredActivitiesLoaded(
  level: LevelId,
  language: LearnLanguage = 'en',
): boolean {
  return activityCache.get(level)?.has(language) ?? false;
}

export async function ensureAuthoredActivitiesLoaded(
  level: LevelId = 'nursery',
  language: LearnLanguage = 'en',
): Promise<Activity[]> {
  const cached = activityCache.get(level)?.get(language);
  if (cached) return cached;

  const definitions = await loadDefinitionsForLevel(level);
  const localized = localizeBySubject(definitions, language);
  const activities = compileActivities(localized, level);
  const levelCache = activityCache.get(level) ?? new Map<LearnLanguage, Activity[]>();
  levelCache.set(language, activities);
  activityCache.set(level, levelCache);
  return activities;
}

export async function preloadLevelContent(
  level: LevelId,
  language: LearnLanguage = 'en',
): Promise<void> {
  await ensureAuthoredActivitiesLoaded(level, language);
  const prev = previousLevel(level);
  if (prev) {
    await ensureAuthoredActivitiesLoaded(prev, language);
  }
}

/** Returns compiled activities for a level after preload; empty until loaded. */
export function loadAuthoredActivities(
  level: LevelId = 'nursery',
  language: LearnLanguage = 'en',
): Activity[] {
  return activityCache.get(level)?.get(language) ?? [];
}

export function getAuthoredActivityCount(level: LevelId, subjectId: SubjectId): number {
  const definitions = definitionsCache.get(level);
  if (!definitions) return 0;
  return definitions.filter(
    (activity) => canonicalSubjectId(activity.subjectId, activity.skill) === subjectId,
  ).length;
}

export function getAllLoadedLevels(): LevelId[] {
  const levels = new Set<LevelId>();
  for (const path of Object.keys(packModules)) {
    levels.add(extractLevel(path));
  }
  return [...levels];
}
