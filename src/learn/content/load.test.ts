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

  it('links each current concept lesson to its matching printable practice', async () => {
    const [nursery, jkg, skg, grade1, grade2, grade3] = await Promise.all([
      ensureAuthoredActivitiesLoaded('nursery', 'en'),
      ensureAuthoredActivitiesLoaded('jkg', 'en'),
      ensureAuthoredActivitiesLoaded('skg', 'en'),
      ensureAuthoredActivitiesLoaded('grade1', 'en'),
      ensureAuthoredActivitiesLoaded('grade2', 'en'),
      ensureAuthoredActivitiesLoaded('grade3', 'en'),
    ]);
    const activities = [...nursery, ...jkg, ...skg, ...grade1, ...grade2, ...grade3];
    const expected = new Map([
      ['nursery-join-groups-lesson', 'nursery-count'],
      ['nursery-take-away-lesson', 'nursery-count'],
      ['jkg-add-on-lesson', 'jkg-numbers'],
      ['jkg-take-away-lesson', 'jkg-numbers'],
      ['skg-take-away-through-ten-lesson', 'skg-subtraction'],
      ['skg-make-ten-review-lesson', 'skg-make-ten'],
      ['grade1-addition-within-100-lesson', 'grade1-maths'],
      ['grade1-subtraction-within-100-lesson', 'grade1-maths'],
      ['grade1-make-ten-lesson', 'grade1-make-ten'],
      ['grade2-place-value-lesson', 'grade2-number-strand'],
      ['grade2-addition-lesson', 'grade2-number-strand'],
      ['grade2-subtraction-lesson', 'grade2-number-strand'],
      ['grade3-place-value-lesson', 'grade3-number-strand'],
      ['grade3-addition-lesson', 'grade3-number-strand'],
      ['grade3-subtraction-lesson', 'grade3-number-strand'],
    ]);

    for (const [activityId, worksheetId] of expected) {
      const lesson = activities.find((activity) => activity.id === activityId);
      expect(lesson?.type).toBe('CONCEPT_LESSON');
      if (lesson?.type !== 'CONCEPT_LESSON') {
        throw new Error(`Expected concept lesson ${activityId}.`);
      }
      expect(lesson.content.worksheetId).toBe(worksheetId);
    }
  });

  it('teaches all regrouping steps before giving a different Grade 3 addition problem', async () => {
    const [english, hindi, marathi] = await Promise.all(
      (['en', 'hi', 'mr'] as const).map((language) =>
        ensureAuthoredActivitiesLoaded('grade3', language),
      ),
    );
    const lesson = english.find((activity) => activity.id === 'grade3-addition-lesson');
    const practice = english.find((activity) => activity.id === 'grade3-addition-practice-1');

    expect(lesson?.type).toBe('CONCEPT_LESSON');
    expect(practice?.type).toBe('MULTIPLE_CHOICE');
    if (lesson?.type !== 'CONCEPT_LESSON' || practice?.type !== 'MULTIPLE_CHOICE') {
      throw new Error('Expected the Grade 3 addition lesson and practice activity.');
    }

    expect(lesson.content.workedExample).toContain('Hundreds: 7 + 5 = 12');
    expect(lesson.content.workedExample).toContain('Thousands: 2 + 1 + 1 = 4');
    expect(practice.instruction).toContain('3,682 + 2,457');
    expect(practice.content.choices.find((choice) => choice.correct)?.label).toBe('6,139');
    expect(lesson.content.workedExample).not.toContain('3,682 + 2,457');
    expect(hindi.find((activity) => activity.id === 'grade3-addition-lesson')?.type).toBe('CONCEPT_LESSON');
    expect(marathi.find((activity) => activity.id === 'grade3-addition-lesson')?.type).toBe('CONCEPT_LESSON');
  });

  it('explains concepts in concrete steps before introducing multi-place regrouping', async () => {
    const [jkg, skg, grade2, grade3English, grade3Hindi, grade3Marathi] = await Promise.all([
      ensureAuthoredActivitiesLoaded('jkg', 'en'),
      ensureAuthoredActivitiesLoaded('skg', 'en'),
      ensureAuthoredActivitiesLoaded('grade2', 'en'),
      ensureAuthoredActivitiesLoaded('grade3', 'en'),
      ensureAuthoredActivitiesLoaded('grade3', 'hi'),
      ensureAuthoredActivitiesLoaded('grade3', 'mr'),
    ]);
    const jkgAddition = jkg.find((activity) => activity.id === 'jkg-add-on-lesson');
    const skgSubtraction = skg.find((activity) => activity.id === 'skg-take-away-through-ten-lesson');
    const grade2Addition = grade2.find((activity) => activity.id === 'grade2-addition-lesson');
    const grade3Subtraction = grade3English.find((activity) => activity.id === 'grade3-subtraction-lesson');
    const grade3SubtractionHindi = grade3Hindi.find((activity) => activity.id === 'grade3-subtraction-lesson');
    const grade3SubtractionMarathi = grade3Marathi.find((activity) => activity.id === 'grade3-subtraction-lesson');

    if (
      jkgAddition?.type !== 'CONCEPT_LESSON' ||
      skgSubtraction?.type !== 'CONCEPT_LESSON' ||
      grade2Addition?.type !== 'CONCEPT_LESSON' ||
      grade3Subtraction?.type !== 'CONCEPT_LESSON' ||
      grade3SubtractionHindi?.type !== 'CONCEPT_LESSON' ||
      grade3SubtractionMarathi?.type !== 'CONCEPT_LESSON'
    ) {
      throw new Error('Expected the age-banded concept lessons to be available in all requested languages.');
    }

    expect(jkgAddition.content.explanation).toContain('count one step forward');
    expect(skgSubtraction.content.workedExample).toContain('now there are 13 ones');
    expect(grade2Addition.content.workedExample).toContain('Write 5 ones');
    expect(grade3Subtraction.content.workedExample).toContain('Trade 1 hundred for 10 tens');
    expect(grade3Subtraction.content.workedExample).toContain('12 - 8 = 4 ones');
    expect(grade3Subtraction.content.workedExample).toContain('12 - 4 = 8 hundreds');
    expect(grade3SubtractionHindi.content.workedExample).toContain('10 दहाइयाँ');
    expect(grade3SubtractionMarathi.content.workedExample).toContain('10 दशके');
  });

  it('loads operation simulations with the matching Grade 2 and Grade 3 lesson content', async () => {
    const [grade2, grade3] = await Promise.all([
      ensureAuthoredActivitiesLoaded('grade2', 'en'),
      ensureAuthoredActivitiesLoaded('grade3', 'en'),
    ]);
    const grade2Addition = grade2.find((activity) => activity.id === 'grade2-addition-lesson');
    const grade2Subtraction = grade2.find((activity) => activity.id === 'grade2-subtraction-lesson');
    const grade3Addition = grade3.find((activity) => activity.id === 'grade3-addition-lesson');
    const grade3Subtraction = grade3.find((activity) => activity.id === 'grade3-subtraction-lesson');

    expect(grade2Addition?.type === 'CONCEPT_LESSON' && grade2Addition.content.simulation).toEqual({
      operation: 'addition',
      left: 368,
      right: 247,
      model: 'place-value',
    });
    expect(grade2Subtraction?.type === 'CONCEPT_LESSON' && grade2Subtraction.content.simulation).toEqual({
      operation: 'subtraction',
      left: 632,
      right: 218,
      model: 'place-value',
    });
    expect(grade3Addition?.type === 'CONCEPT_LESSON' && grade3Addition.content.simulation).toEqual({
      operation: 'addition',
      left: 2748,
      right: 1536,
      model: 'place-value',
    });
    expect(grade3Subtraction?.type === 'CONCEPT_LESSON' && grade3Subtraction.content.simulation).toEqual({
      operation: 'subtraction',
      left: 6302,
      right: 2458,
      model: 'place-value',
    });
  });

  it('provides age-appropriate concept simulations at every supported level', async () => {
    const expectedModels = {
      nursery: ['objects'],
      jkg: ['number-line'],
      skg: ['ten-frame'],
      grade1: ['number-line', 'ten-frame'],
      grade2: ['place-value'],
      grade3: ['place-value'],
    } as const;

    for (const [level, models] of Object.entries(expectedModels)) {
      const activities = await ensureAuthoredActivitiesLoaded(level as keyof typeof expectedModels, 'en');
      const lessons = activities.filter((activity) => activity.type === 'CONCEPT_LESSON');
      const lessonModels = lessons.flatMap((lesson) => lesson.content.simulation?.model ?? []);
      expect(lessonModels).toEqual(expect.arrayContaining([...models]));
      expect(lessons.length).toBeGreaterThan(0);
    }
  });

  it('adds localized, answer-valid scored JKG subtraction practice within ten', async () => {
    const [english, hindi, marathi] = await Promise.all([
      ensureAuthoredActivitiesLoaded('jkg', 'en'),
      ensureAuthoredActivitiesLoaded('jkg', 'hi'),
      ensureAuthoredActivitiesLoaded('jkg', 'mr'),
    ]);
    const subtraction = english.filter(
      (activity) => activity.type === 'ADDITION' &&
        activity.skill === 'subtraction-within-10' &&
        activity.content.mode === 'subtraction',
    );

    expect(subtraction).toHaveLength(12);
    for (const activity of subtraction) {
      if (activity.type !== 'ADDITION') continue;
      const { totalCount = 0, subtractCount = 0, choices } = activity.content;
      expect(totalCount).toBeLessThanOrEqual(10);
      expect(subtractCount).toBeLessThanOrEqual(totalCount);
      expect(choices).toContain(totalCount - subtractCount);
    }

    expect(hindi.find((activity) => activity.id === 'jkg-math-subtract-1')?.instruction).toBe('कितने बचे?');
    expect(marathi.find((activity) => activity.id === 'jkg-math-subtract-1')?.instruction).toBe('किती उरले?');
  });

  it('extends Grade 1 addition and subtraction practice through one hundred', async () => {
    const [english, hindi, marathi] = await Promise.all([
      ensureAuthoredActivitiesLoaded('grade1', 'en'),
      ensureAuthoredActivitiesLoaded('grade1', 'hi'),
      ensureAuthoredActivitiesLoaded('grade1', 'mr'),
    ]);
    const additions = english.filter(
      (activity) => activity.type === 'ADDITION' && activity.id.startsWith('g1-math-add-range-'),
    );
    const subtractions = english.filter(
      (activity) => activity.type === 'ADDITION' && activity.id.startsWith('g1-math-sub-range-'),
    );

    expect(additions).toHaveLength(10);
    expect(subtractions).toHaveLength(10);
    for (const activity of [...additions, ...subtractions]) {
      if (activity.type !== 'ADDITION') continue;
      const { content } = activity;
      const answer = content.mode === 'subtraction'
        ? (content.totalCount ?? 0) - (content.subtractCount ?? 0)
        : content.mode === 'missing-addend'
          ? (content.sum ?? 0) - (content.leftCount ?? 0)
          : (content.leftCount ?? 0) + (content.rightCount ?? 0);
      expect(answer).toBeLessThanOrEqual(100);
      expect(content.choices).toContain(answer);
    }

    expect(hindi.find((activity) => activity.id === 'g1-math-add-range-72')?.instruction)
      .toBe('३६ और २७ जोड़ो।');
    expect(marathi.find((activity) => activity.id === 'g1-math-sub-range-41')?.instruction)
      .toBe('५४ मधून २७ वजा करा.');
  });

  it('deepens the Grade 2-3 math pilots with localized practice for every current skill', async () => {
    const [grade2English, grade2Hindi, grade2Marathi, grade3English, grade3Hindi, grade3Marathi] =
      await Promise.all([
        ensureAuthoredActivitiesLoaded('grade2', 'en'),
        ensureAuthoredActivitiesLoaded('grade2', 'hi'),
        ensureAuthoredActivitiesLoaded('grade2', 'mr'),
        ensureAuthoredActivitiesLoaded('grade3', 'en'),
        ensureAuthoredActivitiesLoaded('grade3', 'hi'),
        ensureAuthoredActivitiesLoaded('grade3', 'mr'),
      ]);
    const pilotLevels = [
      {
        english: grade2English,
        skills: ['place-value-to-1000', 'addition-within-1000', 'subtraction-within-1000'],
      },
      {
        english: grade3English,
        skills: ['place-value-to-10000', 'addition-within-10000', 'subtraction-within-10000'],
      },
    ];

    for (const { english, skills } of pilotLevels) {
      for (const skill of skills) {
        expect(english.filter(
          (activity) => activity.skill === skill && activity.type === 'MULTIPLE_CHOICE',
        )).toHaveLength(6);
      }
    }

    expect(grade2Hindi.find((activity) => activity.id === 'grade2-addition-practice-6')?.instruction)
      .toBe('एक पुस्तकालय में ४२५ किताबें हैं। ३१७ और आईं। अब कुल कितनी किताबें हैं?');
    expect(grade2Marathi.find((activity) => activity.id === 'grade2-addition-practice-6')?.instruction)
      .toBe('एका वाचनालयात ४२५ पुस्तके आहेत. आणखी ३१७ पुस्तके आली. आता एकूण किती पुस्तके झाली?');
    expect(grade3Hindi.find((activity) => activity.id === 'grade3-subtraction-practice-6')?.instruction)
      .toBe('एक दुकान में ८,०४० कॉपियाँ थीं। ३,७७५ बिक गईं। कितनी बचीं?');
    expect(grade3Marathi.find((activity) => activity.id === 'grade3-subtraction-practice-6')?.instruction)
      .toBe('एका दुकानात ८,०४० वह्या होत्या. त्यांपैकी ३,७७५ विकल्या. किती उरल्या?');

    const hindiPlaceValue = grade2Hindi.find((activity) => activity.id === 'grade2-place-value-practice-1');
    expect(
      hindiPlaceValue?.type === 'MULTIPLE_CHOICE' &&
        hindiPlaceValue.content.choices.some((choice) => choice.label === '२३६'),
    ).toBe(true);
  });
});
