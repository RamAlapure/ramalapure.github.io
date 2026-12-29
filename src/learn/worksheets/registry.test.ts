import { describe, expect, it } from 'vitest';
import { LEVELS } from '../curriculum/levels';
import { getSubjectsForLevel } from '../curriculum/subjects';
import { SOUND_ITEMS } from './WorksheetDocument';
import { WORKSHEETS, getWorksheet, getWorksheetsForLevel } from './registry';

describe('worksheet registry', () => {
  it('has one worksheet for every subject in every class', () => {
    const ids = WORKSHEETS.map((worksheet) => worksheet.id);
    expect(ids).toHaveLength(new Set(ids).size);
    for (const level of LEVELS) {
      const worksheetSubjects = new Set(getWorksheetsForLevel(level).map((worksheet) => worksheet.subjectId));
      const supportedSubjects = getSubjectsForLevel(level).map((subject) => subject.id);
      expect([...worksheetSubjects].sort()).toEqual([...supportedSubjects].sort());
    }
  });

  it('resolves known worksheet ids and rejects unknown ids', () => {
    expect(getWorksheet('nursery-yellow')?.level).toBe('nursery');
    expect(getWorksheet('not-a-worksheet')).toBeUndefined();
  });

  it('gives each beginning-sound word its own starting letter and a different choice', () => {
    for (const item of SOUND_ITEMS) {
      expect(item.letters).toContain(item.word[0]?.toUpperCase());
      expect(new Set(item.letters).size).toBe(item.letters.length);
    }
  });
});
