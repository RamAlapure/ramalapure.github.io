import type { Activity, SubjectId } from '../app/types';
import { getActivities, getActivitiesForSubject } from '../curriculum/activities';
import { normalizeLevel, previousLevel, type LevelId } from '../curriculum/levels';
import { getSkillPrerequisites } from '../curriculum/skill-graph';
import { computeSkillMasteryMetrics, getSkillResults, masteryLevel } from '../progress/mastery';
import { shuffle } from '../curriculum/builders';
import { SESSION_SIZE } from '../curriculum/session';
import { buildSessionReason } from '../i18n/session-reasons';
import { translateUi } from '../i18n/translate';
import type { LearnLanguage } from '../i18n/types';
import { formatSkillLabel } from '../progress/mastery';
import type { LearnStore } from '../storage/types';
import {
  buildActivityAttemptStats,
  freshnessScore,
  sortByFreshness,
} from './freshness';
import { applyDifficultyOverride, getDifficultyMode } from '../storage/preferences';
import { activityDifficultyBand, difficultyDistance, targetDifficultyForMastery } from './difficulty';

export interface AdaptiveSessionPlan {
  activities: Activity[];
  focusSkills: string[];
  targetDifficulty: number;
  reason: string;
}

interface ScoredActivity {
  activity: Activity;
  skill: string;
  targetDifficulty: number;
  priority: number;
}

function profileLevel(store: LearnStore): LevelId {
  return normalizeLevel(store.profile?.ageGroup);
}

function getSkillMastery(store: LearnStore, subjectId: SubjectId, skill: string): {
  percent: number;
  attempts: number;
  targetDifficulty: number;
} {
  const metrics = computeSkillMasteryMetrics(store, subjectId, skill);
  return {
    percent: metrics.percent,
    attempts: metrics.attempts,
    targetDifficulty: metrics.targetDifficulty,
  };
}

function levelDifficultyBoost(level: LevelId): number {
  return level === 'grade1' ? 1 : 0;
}

function weakSkillsAtLevel(store: LearnStore, level: LevelId): Set<string> {
  const weak = new Set<string>();
  const activities = getActivities(level, 'en');
  for (const activity of activities) {
    const mastery = getSkillMastery(store, activity.subjectId, activity.skill);
    if (mastery.attempts > 0 && masteryLevel(mastery.percent) === 'needs-practice') {
      weak.add(activity.skill);
    }
  }
  return weak;
}

function findSkillMasteryById(
  store: LearnStore,
  skillId: string,
): { percent: number; attempts: number } {
  const record = Object.values(store.skills ?? {}).find((entry) => entry.skill === skillId);
  if (!record) return { percent: 0, attempts: 0 };
  const metrics = computeSkillMasteryMetrics(store, record.subjectId, skillId);
  return {
    percent: metrics.percent,
    attempts: metrics.attempts,
  };
}

function prerequisitesMet(store: LearnStore, level: LevelId, skillId: string): boolean {
  const prereqs = getSkillPrerequisites(level, skillId);
  if (prereqs.length === 0) return true;
  return prereqs.every((prereq) => {
    const mastery = findSkillMasteryById(store, prereq);
    return mastery.attempts >= 3 && mastery.percent >= 50;
  });
}

function filterByPrerequisites(
  pool: Activity[],
  store: LearnStore,
  level: LevelId,
): Activity[] {
  const eligible = pool.filter((activity) => prerequisitesMet(store, level, activity.skill));
  return eligible.length > 0 ? eligible : pool;
}

function buildActivityPool(
  level: LevelId,
  subjectId: SubjectId,
  language: LearnLanguage,
  store: LearnStore,
): Activity[] {
  const current = getActivitiesForSubject(level, subjectId, language);
  const prev = previousLevel(level);
  let pool = current;

  if (prev) {
    const weakAtPrev = weakSkillsAtLevel(store, prev);
    if (weakAtPrev.size > 0) {
      const remediation = getActivitiesForSubject(prev, subjectId, language).filter((activity) =>
        weakAtPrev.has(activity.skill),
      );
      if (remediation.length > 0) {
        const seen = new Set(current.map((activity) => activity.id));
        pool = [...current, ...remediation.filter((activity) => !seen.has(activity.id))];
      }
    }
  }

  return filterByPrerequisites(pool, store, level);
}

function scoreActivities(
  pool: Activity[],
  subjectId: SubjectId,
  store: LearnStore,
  focusSkills: string[],
  attemptStats: ReturnType<typeof buildActivityAttemptStats>,
  level: LevelId,
): ScoredActivity[] {
  const targets = new Map<string, number>();
  const ageBoost = levelDifficultyBoost(level);

  for (const activity of pool) {
    if (!targets.has(activity.skill)) {
      const mastery = getSkillMastery(store, subjectId, activity.skill);
      const skillResults = getSkillResults(store, subjectId, activity.skill);
      let target = targetDifficultyForMastery(
        mastery.percent,
        mastery.attempts,
        skillResults,
      );
      if (level === 'grade1' && mastery.percent >= 85) {
        target = Math.min(4, target + 1);
      }
      target = applyDifficultyOverride(target, getDifficultyMode(store));
      targets.set(activity.skill, target);
    }
  }

  return pool
    .map((activity) => {
      const targetDifficulty = targets.get(activity.skill) ?? 2 + ageBoost;
      const distance = difficultyDistance(activity, targetDifficulty);
      const bandDistance = Math.abs(activityDifficultyBand(activity) - targetDifficulty);
      const isFocus = focusSkills.includes(activity.skill);
      const fresh = freshnessScore(activity.id, attemptStats);
      return {
        activity,
        skill: activity.skill,
        targetDifficulty,
        priority:
          fresh * 2 +
          bandDistance * 1.5 +
          (isFocus ? distance - 1.5 : distance),
      };
    })
    .sort((left, right) => left.priority - right.priority);
}

function pickActivities(
  scored: ScoredActivity[],
  size: number,
  focusSkills: string[],
  attemptStats: ReturnType<typeof buildActivityAttemptStats>,
): Activity[] {
  const freshPool = sortByFreshness(
    scored.map((item) => item.activity),
    attemptStats,
  );
  const selected: Activity[] = [];
  const usedIds = new Set<string>();
  const focusCount = focusSkills.length > 0 ? Math.min(Math.ceil(size * 0.5), size) : 0;

  for (const activity of freshPool) {
    if (selected.length >= size || focusCount === 0) break;
    if (!focusSkills.includes(activity.skill)) continue;
    if (usedIds.has(activity.id)) continue;
    selected.push(activity);
    usedIds.add(activity.id);
    if (selected.filter((item) => focusSkills.includes(item.skill)).length >= focusCount) {
      break;
    }
  }

  for (const activity of freshPool) {
    if (selected.length >= size) break;
    if (usedIds.has(activity.id)) continue;
    selected.push(activity);
    usedIds.add(activity.id);
  }

  if (selected.length < size) {
    for (const activity of shuffle(scored.map((item) => item.activity))) {
      if (selected.length >= size) break;
      if (!usedIds.has(activity.id)) {
        selected.push(activity);
        usedIds.add(activity.id);
      }
    }
  }

  return selected;
}

function pickMicroTracing(
  subjectId: SubjectId,
  level: LevelId,
  store: LearnStore,
  attemptStats: ReturnType<typeof buildActivityAttemptStats>,
): Activity | null {
  const tracingPool = getActivitiesForSubject(level, subjectId, 'en').filter(
    (activity) => activity.type === 'TRACING',
  );
  if (tracingPool.length === 0) return null;

  const sorted = sortByFreshness(tracingPool, attemptStats);
  if (subjectId === 'literacy') {
    return sorted.find((activity) => activity.skill.includes('letter') || activity.id.includes('letter')) ?? null;
  }
  if (subjectId === 'numeracy') {
    return sorted.find((activity) => activity.skill.includes('number') || activity.id.includes('number')) ?? null;
  }
  return null;
}

function injectMicroTracing(
  subjectId: SubjectId,
  activities: Activity[],
  level: LevelId,
  store: LearnStore,
  attemptStats: ReturnType<typeof buildActivityAttemptStats>,
  size: number,
): Activity[] {
  if (subjectId !== 'literacy' && subjectId !== 'numeracy') {
    return activities;
  }

  const tracing = pickMicroTracing(subjectId, level, store, attemptStats);
  if (!tracing) return activities;

  const withoutTracing = activities.filter((activity) => activity.id !== tracing.id);
  const trimmed = withoutTracing.slice(0, Math.max(0, size - 1));
  const insertAt = Math.min(1, trimmed.length);
  const next = [...trimmed];
  next.splice(insertAt, 0, tracing);
  return next.slice(0, size);
}

export function buildAdaptiveSubjectSession(
  subjectId: SubjectId,
  store: LearnStore,
  size = SESSION_SIZE,
): AdaptiveSessionPlan {
  const level = profileLevel(store);
  const language: LearnLanguage = 'en';
  const pool = buildActivityPool(level, subjectId, language, store);
  if (pool.length === 0) {
    return {
      activities: [],
      focusSkills: [],
      targetDifficulty: 2,
      reason: translateUi(language, 'session.none'),
    };
  }

  const attemptStats = buildActivityAttemptStats(store);
  const hasFresh = pool.some((activity) => freshnessScore(activity.id, attemptStats) === 0);

  const skills = [...new Set(pool.map((activity) => activity.skill))];
  const weakSkills = skills.filter((skill) => {
    const mastery = getSkillMastery(store, subjectId, skill);
    return mastery.attempts > 0 && mastery.percent < 70;
  });

  const focusSkills = weakSkills.length > 0
    ? weakSkills
    : skills.filter((skill) => getSkillMastery(store, subjectId, skill).percent < 90);

  const scored = scoreActivities(pool, subjectId, store, focusSkills, attemptStats, level);
  const sessionSize = Math.min(size, pool.length);
  let activities = shuffle(
    pickActivities(scored, sessionSize, focusSkills, attemptStats),
  );
  activities = injectMicroTracing(subjectId, activities, level, store, attemptStats, sessionSize);

  const difficultyMode = getDifficultyMode(store);
  const targetDifficulty = Math.round(
    skills.reduce((sum, skill) => {
      const mastery = getSkillMastery(store, subjectId, skill);
      const skillResults = getSkillResults(store, subjectId, skill);
      const target = applyDifficultyOverride(
        targetDifficultyForMastery(mastery.percent, mastery.attempts, skillResults),
        difficultyMode,
      );
      return sum + target;
    }, 0) / skills.length,
  );

  return {
    activities,
    focusSkills: focusSkills.map(formatSkillLabel),
    targetDifficulty,
    reason: buildSessionReason(language, focusSkills, targetDifficulty, hasFresh),
  };
}
