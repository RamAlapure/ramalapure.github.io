export const LEVELS = ['nursery', 'jkg', 'skg', 'grade1', 'grade2', 'grade3'] as const;
export type LevelId = (typeof LEVELS)[number];

export const LEVEL_ORDER: Record<LevelId, number> = {
  nursery: 0,
  jkg: 1,
  skg: 2,
  grade1: 3,
  grade2: 4,
  grade3: 5,
};

/** @deprecated Use LevelId — kept for persisted profile field compatibility. */
export type AgeGroup = LevelId;

export function normalizeLevel(value: string | undefined): LevelId {
  if (value === 'class1' || value === 'grade1') return 'grade1';
  if (value === 'class2' || value === 'grade2') return 'grade2';
  if (value === 'class3' || value === 'grade3') return 'grade3';
  if (value === 'grade2' || value === 'grade3' || value === 'jkg' || value === 'skg' || value === 'nursery') {
    return value;
  }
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
    case 'grade2':
      return 'parent.ageGrade2';
    case 'grade3':
      return 'parent.ageGrade3';
    default: {
      throw new Error(`Unhandled level: ${level}`);
    }
  }
}
