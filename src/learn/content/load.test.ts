import { describe, expect, it } from 'vitest';
import { ensureAuthoredActivitiesLoaded } from './load';

describe('localized authored content', () => {
  it('keeps make-ten lesson packs cached independently by language', async () => {
    const [english, hindi, marathi] = await Promise.all([
      ensureAuthoredActivitiesLoaded('grade1', 'en'),
      ensureAuthoredActivitiesLoaded('grade1', 'hi'),
      ensureAuthoredActivitiesLoaded('grade1', 'mr'),
    ]);

    const englishLesson = english.find((activity) => activity.id === 'grade1-make-ten-lesson');
    const hindiLesson = hindi.find((activity) => activity.id === 'grade1-make-ten-lesson');
    const marathiLesson = marathi.find((activity) => activity.id === 'grade1-make-ten-lesson');

    expect(englishLesson?.type).toBe('CONCEPT_LESSON');
    expect(hindiLesson?.type).toBe('CONCEPT_LESSON');
    expect(marathiLesson?.type).toBe('CONCEPT_LESSON');
    if (
      englishLesson?.type !== 'CONCEPT_LESSON' ||
      hindiLesson?.type !== 'CONCEPT_LESSON' ||
      marathiLesson?.type !== 'CONCEPT_LESSON'
    ) {
      throw new Error('Expected make-ten lessons for all supported languages.');
    }

    expect(englishLesson.content.title).toBe('Make ten, keep the total');
    expect(hindiLesson.content.title).toBe('दस बनाओ, कुल वही रखो');
    expect(marathiLesson.content.title).toBe('दहा करा, एकूण तेवढेच ठेवा');
    expect(hindiLesson.content.worksheetId).toBe('grade1-make-ten');
  });

  it('localizes Grade 2 and Grade 3 place-value lessons through their own packs', async () => {
    const [grade2, grade3] = await Promise.all([
      ensureAuthoredActivitiesLoaded('grade2', 'mr'),
      ensureAuthoredActivitiesLoaded('grade3', 'hi'),
    ]);

    expect(grade2.find((activity) => activity.id === 'grade2-place-value-lesson')?.instruction)
      .toBe('1,000 पर्यंतचे स्थानिक मूल्य समजून घ्या.');
    expect(grade3.find((activity) => activity.id === 'grade3-place-value-lesson')?.instruction)
      .toBe('10,000 तक की स्थानीय मान प्रणाली समझो।');
  });
});
