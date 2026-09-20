import { computeSkillMasteryMetrics, masteryLevel, skillKey } from '../progress/mastery';
import type { LearnStore } from '../storage/types';
import type { LevelId } from './levels';
import { LEVELS, levelLabelKey, nextLevel, normalizeLevel } from './levels';
import { getSkillsForLevel } from './skills';

export interface PromotionSuggestion {
  currentLevel: LevelId;
  nextLevel: LevelId;
  readyPercent: number;
  labelKey: string;
}

function distinctPracticeDays(store: LearnStore): number {
  const days = new Set<string>();
  for (const result of store.activityResults ?? []) {
    days.add(result.completedAt.slice(0, 10));
  }
  return days.size;
}

export function evaluatePromotion(store: LearnStore): PromotionSuggestion | null {
  const currentLevel = normalizeLevel(store.profile?.ageGroup);
  const targetLevel = nextLevel(currentLevel);
  if (!targetLevel) return null;

  const skills = getSkillsForLevel(currentLevel);
  if (skills.length === 0) return null;

  let readyCount = 0;
  for (const skill of skills) {
    const record = store.skills[skillKey(skill.subjectId, skill.id)];
    const attempts = record?.attempts ?? 0;
    const metrics = computeSkillMasteryMetrics(store, skill.subjectId, skill.id);
    const level = masteryLevel(metrics.percent);
    if (attempts >= 3 && (level === 'good' || level === 'mastered')) {
      readyCount += 1;
    }
  }

  const readyPercent = Math.round((readyCount / skills.length) * 100);
  const hasEnoughDays = distinctPracticeDays(store) >= 5;
  if (readyPercent < 80 || !hasEnoughDays) return null;

  return {
    currentLevel,
    nextLevel: targetLevel,
    readyPercent,
    labelKey: levelLabelKey(targetLevel),
  };
}

export function allLevels(): LevelId[] {
  return [...LEVELS];
}
