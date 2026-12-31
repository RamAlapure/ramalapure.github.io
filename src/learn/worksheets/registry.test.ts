import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { levelLabelKey, LEVELS } from '../curriculum/levels';
import { getSubjectsForLevel } from '../curriculum/subjects';
import { getAllCatalogs } from '../i18n/catalog';
import { LEARN_LANGUAGES } from '../i18n/types';
import { translateUi } from '../i18n/translate';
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

  it('renders every registered worksheet with complete English, Hindi, and Marathi copy', () => {
    const catalogs = getAllCatalogs();
    for (const worksheet of WORKSHEETS) {
      for (const language of LEARN_LANGUAGES) {
        expect(catalogs[language].ui[worksheet.titleKey]).toBeTruthy();
        expect(catalogs[language].ui[worksheet.descriptionKey]).toBeTruthy();
        const markup = renderToStaticMarkup(createElement(worksheet.Renderer, {
          documentTitle: translateUi(language, worksheet.titleKey),
          language,
          classLabel: translateUi(language, levelLabelKey(worksheet.level)),
        }));
        expect(markup).toContain(`lang="${language}"`);
        expect(markup).not.toContain('worksheets.print.');
        expect(markup).not.toContain('undefined');
      }
    }
  });

  it('uses mixed colour choices and correct Marathi vowel and consonant targets', () => {
    const props = {
      documentTitle: 'worksheet',
      classLabel: 'class',
      language: 'mr' as const,
    };
    const nurseryMarathi = renderToStaticMarkup(createElement(
      getWorksheet('nursery-marathi')!.Renderer,
      props,
    ));
    const skgMarathi = renderToStaticMarkup(createElement(
      getWorksheet('skg-marathi')!.Renderer,
      props,
    ));
    const yellow = renderToStaticMarkup(createElement(
      getWorksheet('nursery-yellow')!.Renderer,
      { ...props, documentTitle: 'Colour yellow' },
    ));

    expect(nurseryMarathi).toContain('उ');
    expect(nurseryMarathi).not.toContain('>ळ<');
    expect(skgMarathi).toContain('चेंडू');
    expect(skgMarathi).not.toContain('ङ');
    expect(yellow.match(/<figure>/g)).toHaveLength(8);
    expect(yellow).toContain('स्ट्रॉबेरी');
    expect(yellow).toContain('केळे');
  });

  it('gives Grade 2 and Grade 3 every computation room to show work', () => {
    for (const id of ['grade2-number-strand', 'grade3-number-strand']) {
      const worksheet = getWorksheet(id);
      if (!worksheet) throw new Error(`Missing worksheet ${id}.`);
      const markup = renderToStaticMarkup(createElement(worksheet.Renderer, {
        documentTitle: 'Number strand',
        language: 'en',
        classLabel: 'Grade',
      }));
      expect(markup.match(/<li/g)).toHaveLength(8);
      expect(markup.match(/class="worksheet-work-lines"/g)).toHaveLength(4);
    }
  });

  it('adds review practice for the broader JKG, SKG, and Grade 1 number range', () => {
    const expectations = [
      ['jkg-number-to-20', 8, 0],
      ['skg-number-strand', 8, 3],
      ['grade1-number-strand', 8, 4],
    ] as const;

    for (const [id, problemCount, workspaces] of expectations) {
      const worksheet = getWorksheet(id);
      if (!worksheet) throw new Error(`Missing worksheet ${id}.`);
      const markup = renderToStaticMarkup(createElement(worksheet.Renderer, {
        documentTitle: 'Number review',
        language: 'en',
        classLabel: 'Grade',
      }));
      expect(markup.match(/<li/g)).toHaveLength(problemCount);
      expect(markup.match(/class="worksheet-work-lines"/g) ?? []).toHaveLength(workspaces);
    }
  });

  it('prints multiplication practice with a model suited to each level', () => {
    const expectations = [
      ['nursery-group-counting', 4, 'worksheet-multiplication-groups'],
      ['jkg-equal-groups', 4, 'worksheet-multiplication-groups'],
      ['skg-repeated-addition', 6, 'worksheet-multiplication-groups'],
      ['grade1-multiplication-groups', 6, 'worksheet-multiplication-groups'],
      ['grade2-multiplication-arrays', 6, 'worksheet-multiplication-groups'],
      ['grade3-multiplication-area', 6, 'worksheet-multiplication-model'],
    ] as const;

    for (const [id, problemCount, modelClass] of expectations) {
      const worksheet = getWorksheet(id);
      if (!worksheet) throw new Error(`Missing worksheet ${id}.`);
      const markup = renderToStaticMarkup(createElement(worksheet.Renderer, {
        documentTitle: 'Multiplication',
        language: 'en',
        classLabel: 'Grade',
      }));
      expect(markup.match(/<li/g)).toHaveLength(problemCount);
      expect(markup).toContain(`class="${modelClass}"`);
      expect(markup).not.toContain('worksheet.print.');
    }

    const grade3 = getWorksheet('grade3-multiplication-area')!;
    const grade3Markup = renderToStaticMarkup(createElement(grade3.Renderer, {
      documentTitle: 'Multiplication area model',
      language: 'en',
      classLabel: 'Grade 3',
    }));
    expect(grade3Markup).toContain('(20 × 4) + (3 × 4) = ___');
    expect(grade3Markup.match(/class="worksheet-work-lines"/g)).toHaveLength(3);
  });

  it('keeps Grade 1 sentence-copying practice compact with no extra answer line on the choice row', () => {
    const worksheet = getWorksheet('grade1-sentences');
    if (!worksheet) throw new Error('Missing Grade 1 sentence worksheet.');
    const markup = renderToStaticMarkup(createElement(worksheet.Renderer, {
      documentTitle: 'Copy the sentences',
      language: 'en',
      classLabel: 'Grade 1',
    }));

    expect(markup.match(/class="worksheet-write-line"/g)).toHaveLength(9);
    expect(markup).toContain('Which one can fly?');
    expect(markup).toContain('Which one can swim?');
    expect(markup).not.toContain('I can run fast.');
  });
});
