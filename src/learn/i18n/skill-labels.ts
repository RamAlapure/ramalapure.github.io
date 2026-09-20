const SKILL_LABEL_ACRONYMS = new Set(['evs', 'sel', 'cvc']);

/** Turn a skill id into a readable English label when no catalog entry exists. */
export function formatSkillIdAsLabel(skillId: string): string {
  return skillId
    .split('-')
    .map((part) => {
      if (SKILL_LABEL_ACRONYMS.has(part)) return part.toUpperCase();
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}
