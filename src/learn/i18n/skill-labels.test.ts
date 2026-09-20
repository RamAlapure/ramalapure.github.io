import { describe, expect, it } from 'vitest';
import { getSkillRegistry } from '../curriculum/skill-registry';
import { formatSkillIdAsLabel } from './skill-labels';
import { translateSkill } from './translate';

describe('skill labels', () => {
  it('formats unknown ids as title case', () => {
    expect(formatSkillIdAsLabel('hindi-word-match')).toBe('Hindi Word Match');
    expect(formatSkillIdAsLabel('evs-seasons-order')).toBe('EVS Seasons Order');
    expect(formatSkillIdAsLabel('sel-patience')).toBe('SEL Patience');
  });

  it('labels every registry skill in English', () => {
    for (const skill of getSkillRegistry()) {
      const label = translateSkill('en', skill.id);
      expect(label).not.toBe(skill.id);
      expect(label).not.toMatch(/^[a-z0-9-]+$/);
    }
  });
});
