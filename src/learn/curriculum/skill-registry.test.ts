import { describe, expect, it } from 'vitest';
import {
  getSkillPrerequisites,
  getSkillRegistry,
  getSkillRegistryEntry,
  getSkillsForRegistryLevel,
  validateActivitySkill,
  validateSkillRegistry,
} from './skill-registry';
import { getSkillsForLevel } from './skills';

describe('skill registry', () => {
  it('registers every content skill id', () => {
    expect(getSkillRegistry().length).toBeGreaterThanOrEqual(120);
  });

  it('has no orphan prerequisites or cycles', () => {
    expect(validateSkillRegistry()).toEqual([]);
  });

  it('exposes phonics progression prerequisites', () => {
    expect(getSkillPrerequisites('jkg', 'beginning-sounds')).toContain('letter-sounds');
    expect(getSkillPrerequisites('jkg', 'middle-sounds')).toContain('ending-sounds');
    expect(getSkillPrerequisites('skg', 'vowel-sounds')).toContain('cvc-segmentation');
  });

  it('extends measurement into Grade 1 and adds shape properties after spatial foundations', () => {
    for (const skill of ['measurement-length', 'measurement-weight', 'measurement-capacity']) {
      expect(getSkillRegistryEntry(skill)?.levels).toEqual(expect.arrayContaining(['skg', 'grade1']));
    }

    expect(getSkillRegistryEntry('shape-properties')?.levels).toEqual(['grade1']);
    expect(getSkillPrerequisites('grade1', 'shape-properties')).toEqual([
      'shape-patterns',
      'spatial-language',
    ]);
  });

  it('registers age-spanning creative, movement, music, and computational skills', () => {
    const levels = ['nursery', 'jkg', 'skg', 'grade1'];
    for (const skill of [
      'creative-art',
      'music-rhythm',
      'movement-coordination',
      'computational-thinking',
      'safety',
    ]) {
      expect(getSkillRegistryEntry(skill)?.levels).toEqual(levels);
    }

    expect(getSkillRegistryEntry('creative-art')?.domain).toBe('Creative Arts');
    expect(getSkillRegistryEntry('music-rhythm')?.domain).toBe('Music & Rhythm');
    expect(getSkillRegistryEntry('movement-coordination')?.domain).toBe('Physical Development');
    expect(getSkillRegistryEntry('computational-thinking')?.domain).toBe('Computational Thinking');
    expect(getSkillPrerequisites('nursery', 'safety')).toEqual([]);
  });

  it('uses level-specific prerequisites for clock and money skills', () => {
    expect(getSkillPrerequisites('skg', 'clock-read')).toEqual(['number-sequence-20']);
    expect(getSkillPrerequisites('grade1', 'clock-read')).toEqual(['number-sequence-100']);
    expect(getSkillPrerequisites('skg', 'coin-count')).toEqual(['addition-within-10']);
    expect(getSkillPrerequisites('grade1', 'coin-count')).toEqual(['addition-within-100']);
  });

  it('introduces JKG subtraction after addition within ten', () => {
    expect(getSkillRegistryEntry('subtraction-within-10')?.levels).toEqual(['jkg']);
    expect(getSkillPrerequisites('jkg', 'subtraction-within-10')).toEqual(['addition-within-10']);
  });

  it('connects make-ten review and primary place-value, addition, and subtraction progressions', () => {
    expect(getSkillRegistryEntry('make-ten')?.levels).toEqual(['skg', 'grade1']);
    expect(getSkillPrerequisites('skg', 'make-ten')).toEqual(['addition-within-10']);
    expect(getSkillPrerequisites('grade1', 'make-ten')).toEqual(['addition-within-20']);
    expect(getSkillPrerequisites('grade2', 'addition-within-1000')).toEqual([
      'place-value-to-1000',
      'addition-within-100',
    ]);
    expect(getSkillPrerequisites('grade3', 'subtraction-within-10000')).toEqual([
      'addition-within-10000',
    ]);
  });

  it('connects multiplication from early group counting through Grade 3 partial products', () => {
    expect(getSkillRegistryEntry('group-counting')?.levels).toEqual(['nursery']);
    expect(getSkillPrerequisites('jkg', 'equal-groups')).toEqual(['group-counting']);
    expect(getSkillPrerequisites('skg', 'repeated-addition')).toEqual(['equal-groups']);
    expect(getSkillPrerequisites('grade1', 'multiplication-equal-groups')).toEqual(['repeated-addition']);
    expect(getSkillPrerequisites('grade2', 'multiplication-arrays')).toEqual(['multiplication-equal-groups']);
    expect(getSkillPrerequisites('grade3', 'multiplication-partial-products')).toEqual(['multiplication-arrays']);
    expect(validateActivitySkill('nursery', 'group-counting', 'numbers')).toBeNull();
    expect(validateActivitySkill('grade3', 'multiplication-partial-products', 'math')).toBeNull();
  });

  it('maps registry entries into level skill defs with domains', () => {
    const nurserySkills = getSkillsForLevel('nursery');
    const counting = nurserySkills.find((skill) => skill.id === 'count-objects');
    expect(counting?.domain).toBe('Number Sense');
    expect(counting?.prerequisites).toEqual([]);
  });

  it('validates activity skill level and subject alignment', () => {
    expect(validateActivitySkill('nursery', 'count-objects', 'numbers')).toBeNull();
    expect(validateActivitySkill('jkg', 'count-objects', 'numbers')).toMatch(/not registered for level/);
    expect(validateActivitySkill('nursery', 'unknown-skill', 'numbers')).toMatch(/Unknown skill/);
  });

  it('allows multi-subject skills when registered', () => {
    const entry = getSkillRegistryEntry('five-senses');
    expect(entry?.allowedSubjectIds).toEqual(expect.arrayContaining(['games', 'reasoning']));
    expect(validateActivitySkill('nursery', 'five-senses', 'games')).toBeNull();
    expect(validateActivitySkill('grade1', 'five-senses', 'reasoning')).toBeNull();
  });

  it('returns skills introduced across multiple levels', () => {
    const tracing = getSkillRegistryEntry('tracing-letters');
    expect(tracing?.levels).toEqual(expect.arrayContaining(['nursery', 'jkg', 'skg']));
    expect(getSkillsForRegistryLevel('skg').some((skill) => skill.id === 'tracing-letters')).toBe(true);
  });
});
