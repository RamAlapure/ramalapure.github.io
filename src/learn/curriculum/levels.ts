export const LEVELS = ['nursery', 'jkg', 'skg', 'grade1'] as const;
export type LevelId = (typeof LEVELS)[number];

export const LEVEL_ORDER: Record<LevelId, number> = {
  nursery: 0,
  jkg: 1,
  skg: 2,
  grade1: 3,
};

/** @deprecated Use LevelId — kept for persisted profile field compatibility. */
export type AgeGroup = LevelId;

export function normalizeLevel(value: string | undefined): LevelId {
  if (value === 'class1' || value === 'grade1') return 'grade1';
  if (value === 'jkg' || value === 'skg' || value === 'nursery') return value;
  return 'nursery';
}

export function previousLevel(level: LevelId): LevelId | null {
  const order = LEVEL_ORDER[level];
  if (order <= 0) return null;
  return LEVELS[order - 1];
}

export function nextLevel(level: LevelId): LevelId | null {
  const order = LEVEL_ORDER[level];
  if (order >= LEVELS.length - 1) return null;
  return LEVELS[order + 1];
}

export function levelLabelKey(level: LevelId): string {
  switch (level) {
    case 'nursery':
      return 'parent.ageNursery';
    case 'jkg':
      return 'parent.ageJkg';
    case 'skg':
      return 'parent.ageSkg';
    case 'grade1':
      return 'parent.ageGrade1';
    default: {
      const unexpected: never = level;
      throw new Error(`Unhandled level: ${unexpected}`);
    }
  }
}
