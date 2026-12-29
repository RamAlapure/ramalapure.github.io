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
  freshness: number;
  priority: number;
}

function normalizedInstruction(activity: Activity): string {
  return activity.instruction.trim().replace(/\s+/g, ' ').toLowerCase();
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
  if (level === 'grade2') return 2;
  if (level === 'grade3') return 3;
  return level === 'grade1' ? 1 : 0;
}

function weakSkillsAtLevel(
  store: LearnStore,
  level: LevelId,
  language: LearnLanguage,
): Set<string> {
  const weak = new Set<string>();
  const activities = getActivities(level, language);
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
    const weakAtPrev = weakSkillsAtLevel(store, prev, language);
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
      if ((level === 'grade1' || level === 'grade2' || level === 'grade3') && mastery.percent >= 85) {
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
        freshness: fresh,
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
): Activity[] {
  const uniqueById = new Map<string, ScoredActivity>();
  for (const item of scored) {
    if (!uniqueById.has(item.activity.id)) uniqueById.set(item.activity.id, item);
  }
  const ranked = shuffle([...uniqueById.values()]).sort(
    (left, right) => left.priority - right.priority,
  );
  const lesson = ranked.find(
    ({ activity, freshness }) => activity.type === 'CONCEPT_LESSON' && freshness === 0,
  );
  if (lesson) {
    ranked.splice(ranked.indexOf(lesson), 1);
    ranked.unshift(lesson);
  }
  const availableTypes = new Set(ranked.map(({ activity }) => activity.type));
  const targetTypeCount = Math.min(4, size, availableTypes.size);
  const focusCount = focusSkills.length > 0 ? Math.min(Math.ceil(size * 0.5), size) : 0;
  const selected: ScoredActivity[] = [];
  const remaining = [...ranked];
  const typeCounts = new Map<Activity['type'], number>();
  const selectedInstructions = new Set<string>();

  while (selected.length < size && remaining.length > 0) {
    const lastType = selected.at(-1)?.activity.type;
    const belowTypeLimit = remaining.filter(
      ({ activity }) => (typeCounts.get(activity.type) ?? 0) < 2,
    );
    const notAdjacent = (candidates: ScoredActivity[]) =>
      lastType ? candidates.filter(({ activity }) => activity.type !== lastType) : candidates;

    let candidates = notAdjacent(belowTypeLimit);
    if (candidates.length === 0) {
      candidates = notAdjacent(remaining);
    }
    if (candidates.length === 0) {
      candidates = belowTypeLimit.length > 0 ? belowTypeLimit : remaining;
    }

    const selectedFocusCount = selected.filter(({ skill }) => focusSkills.includes(skill)).length;
    if (selectedFocusCount < focusCount) {
      const focused = candidates.filter(({ skill }) => focusSkills.includes(skill));
      if (focused.length > 0) candidates = focused;
    }

    if (typeCounts.size < targetTypeCount) {
      const newTypes = candidates.filter(({ activity }) => !typeCounts.has(activity.type));
      if (newTypes.length > 0) candidates = newTypes;
    }

    const newInstructions = candidates.filter(({ activity }) => {
      const instruction = normalizedInstruction(activity);
      return instruction.length === 0 || !selectedInstructions.has(instruction);
    });
    if (newInstructions.length > 0) candidates = newInstructions;

    const [next] = candidates;
    selected.push(next);
    remaining.splice(remaining.findIndex(({ activity }) => activity.id === next.activity.id), 1);
    typeCounts.set(next.activity.type, (typeCounts.get(next.activity.type) ?? 0) + 1);
    const instruction = normalizedInstruction(next.activity);
    if (instruction) selectedInstructions.add(instruction);
  }

  return selected.map(({ activity }) => activity);
}

export function buildAdaptiveSubjectSession(
  subjectId: SubjectId,
  store: LearnStore,
  size = SESSION_SIZE,
  language: LearnLanguage = 'en',
): AdaptiveSessionPlan {
  const level = profileLevel(store);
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
  const activities = pickActivities(scored, sessionSize, focusSkills);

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
