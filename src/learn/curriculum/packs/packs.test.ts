import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCurriculumPack, getPacksForLevel } from './index';

describe('curriculum packs', () => {
  it('registers the CBSE grade 1 pack', () => {
    const pack = getCurriculumPack('grade1-cbse');
    expect(pack?.framework).toBe('CBSE');
    expect(pack?.level).toBe('grade1');
    expect(pack?.outcomeCodes.length).toBeGreaterThan(0);
  });

  it('lists grade 1 packs by level', () => {
    expect(getPacksForLevel('grade1').map((pack) => pack.id)).toContain('grade1-cbse');
    expect(getPacksForLevel('nursery')).toHaveLength(0);
  });

  it('manifest activity packs exist on disk', () => {
    const pack = getCurriculumPack('grade1-cbse');
    expect(pack?.activityPacks.length).toBeGreaterThan(0);
    for (const relativePath of pack?.activityPacks ?? []) {
      expect(existsSync(join(process.cwd(), 'src', 'learn', 'content', 'grade1', relativePath))).toBe(true);
    }
  });

  it('maps the Grade 2 and Grade 3 pilots separately from their shared number skills', () => {
    for (const level of ['grade2', 'grade3'] as const) {
      const pack = getCurriculumPack(`${level}-cbse`);
      expect(pack?.level).toBe(level);
      expect(pack?.version).toBe(1);
      expect(pack?.activityPacks).toEqual(['math/activities.json']);
      expect(
        pack?.activityPacks.every((path) =>
          existsSync(join(process.cwd(), 'src', 'learn', 'content', level, path)),
        ),
      ).toBe(true);
    }
  });
});