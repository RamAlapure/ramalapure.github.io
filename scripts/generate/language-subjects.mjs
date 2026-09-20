/**
 * CBSE Hindi and Marathi subject packs. Safe to re-run.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content');
const localePaths = {
  en: join(root, 'src', 'learn', 'i18n', 'locales', 'en.json'),
  hi: join(root, 'src', 'learn', 'i18n', 'locales', 'hi.json'),
  mr: join(root, 'src', 'learn', 'i18n', 'locales', 'mr.json'),
};

const instructions = { en: {}, hi: {}, mr: {} };

function track(id, en, hi, mr) {
  instructions.en[id] = en;
  instructions.hi[id] = hi;
  instructions.mr[id] = mr;
}

function writePack(level, subjectId, activities) {
  const dir = join(contentRoot, level, subjectId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'activities.json'),
    `${JSON.stringify({ ageGroup: level, activities }, null, 2)}\n`,
    'utf8',
  );
}

function mergeLocale(path, section) {
  const locale = JSON.parse(readFileSync(path, 'utf8'));
  locale.activities = { ...locale.activities, ...section };
  writeFileSync(path, `${JSON.stringify(locale, null, 2)}\n`, 'utf8');
}

const HINDI_LETTERS = [
  { id: 'a', letter: 'अ', pattern: 'devanagari-a', word: 'अनार', image: '🍎' },
  { id: 'aa', letter: 'आ', pattern: 'devanagari-aa', word: 'आम', image: '🥭' },
  { id: 'i', letter: 'इ', pattern: 'devanagari-ishort', word: 'इमली', image: '🫘' },
  { id: 'ee', letter: 'ई', pattern: 'devanagari-ee', word: 'ईख', image: '🎋' },
  { id: 'ka', letter: 'क', pattern: 'devanagari-ka', word: 'कमल', image: '🪷' },
  { id: 'ga', letter: 'ग', pattern: 'devanagari-ga', word: 'गमला', image: '🪴' },
  { id: 'ja', letter: 'ज', pattern: 'devanagari-ja', word: 'जहाज', image: '🚢' },
  { id: 'da', letter: 'द', pattern: 'devanagari-da', word: 'दवा', image: '💊' },
  { id: 'ba', letter: 'ब', pattern: 'devanagari-ba', word: 'बकरी', image: '🐐' },
  { id: 'ha', letter: 'ह', pattern: 'devanagari-ha', word: 'हाथी', image: '🐘' },
];

const MARATHI_LETTERS = [
  { id: 'a', letter: 'अ', pattern: 'devanagari-a', word: 'अननस', image: '🍍' },
  { id: 'aa', letter: 'आ', pattern: 'devanagari-aa', word: 'आंबा', image: '🥭' },
  { id: 'i', letter: 'इ', pattern: 'devanagari-ishort', word: 'इमारत', image: '🏢' },
  { id: 'ee', letter: 'ई', pattern: 'devanagari-ee', word: 'ईड', image: '🍬' },
  { id: 'ka', letter: 'क', pattern: 'devanagari-ka', word: 'कमळ', image: '🪷' },
  { id: 'ga', letter: 'ग', pattern: 'devanagari-ga', word: 'गाय', image: '🐄' },
  { id: 'ja', letter: 'ज', pattern: 'devanagari-ja', word: 'जहाज', image: '🚢' },
  { id: 'ba', letter: 'ब', pattern: 'devanagari-ba', word: 'बकऱ्या', image: '🐐' },
  { id: 'la', letter: 'ल', pattern: 'devanagari-la', word: 'लिंबू', image: '🍋' },
  { id: 'ha', letter: 'ह', pattern: 'devanagari-ha', word: 'हत्ती', image: '🐘' },
];

const HINDI_VOCAB = [
  { id: 'apple', image: '🍎', en: 'Apple', hi: 'सेब', mr: 'सफरचंद' },
  { id: 'ball', image: '⚽', en: 'Ball', hi: 'गेंद', mr: 'चेंडू' },
  { id: 'cat', image: '🐱', en: 'Cat', hi: 'बिल्ली', mr: 'मांजर' },
  { id: 'water', image: '💧', en: 'Water', hi: 'पानी', mr: 'पाणी' },
  { id: 'sun', image: '☀️', en: 'Sun', hi: 'सूरज', mr: 'सूर्य' },
  { id: 'tree', image: '🌳', en: 'Tree', hi: 'पेड़', mr: 'झाड' },
];

function others(list, id, count = 2) {
  return list.filter((item) => item.id !== id).slice(0, count);
}

function letterActivities(lang, letters, level, outcomeCode) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  const activities = [];
  const slice = level === 'nursery' ? letters.slice(0, 6) : letters;

  for (const letter of slice) {
    const pickId = `${level}-${prefix}-letter-${letter.id}`;
    const distractors = others(slice, letter.id);
    track(
      pickId,
      `Which letter is ${letter.letter}?`,
      `कौन सा अक्षर ${letter.letter} है?`,
      `${letter.letter} हा कोणता अक्षर आहे?`,
    );
    activities.push({
      id: pickId,
      type: 'MULTIPLE_CHOICE',
      subjectId,
      skill: `${prefix}-letter-recognition`,
      ageGroup: level,
      difficulty: 1,
      instructionKey: pickId,
      ...(outcomeCode ? { outcomeCode } : {}),
      options: [
        { id: letter.id, label: letter.letter },
        ...distractors.map((item) => ({ id: item.id, label: item.letter })),
      ],
      answer: letter.id,
    });

    const pictureId = `${level}-${prefix}-picture-${letter.id}`;
    track(
      pictureId,
      `Which picture starts with ${letter.letter}?`,
      `कौन सा चित्र ${letter.letter} से शुरू होता है?`,
      `कोणते चित्र ${letter.letter} ने सुरू होते?`,
    );
    activities.push({
      id: pictureId,
      type: 'IMAGE_CHOICE',
      subjectId,
      skill: `${prefix}-vocabulary`,
      ageGroup: level,
      difficulty: 2,
      instructionKey: pictureId,
      ...(outcomeCode ? { outcomeCode } : {}),
      options: [
        { id: letter.id, label: letter.word, image: letter.image },
        ...distractors.map((item) => ({ id: item.id, label: item.word, image: item.image })),
      ],
      answer: letter.id,
    });
  }

  const matchId = `${level}-${prefix}-match-letters`;
  track(matchId, 'Match each letter to its picture.', 'प्रत्येक अक्षर को उसके चित्र से मिलाएँ।', 'प्रत्येक अक्षर त्याच्या चित्राशी जुळवा.');
  activities.push({
    id: matchId,
    type: 'MATCHING',
    subjectId,
    skill: `${prefix}-vocabulary`,
    ageGroup: level,
    difficulty: 2,
    instructionKey: matchId,
    ...(outcomeCode ? { outcomeCode } : {}),
    pairs: slice.slice(0, 4).map((letter) => ({
      id: letter.id,
      left: letter.letter,
      right: letter.word,
    })),
  });

  for (const letter of slice.slice(0, level === 'nursery' ? 4 : 6)) {
    const traceId = `${level}-${prefix}-trace-${letter.id}`;
    track(
      traceId,
      `Trace the letter ${letter.letter}.`,
      `अक्षर ${letter.letter} बनाएँ।`,
      `अक्षर ${letter.letter} काढा.`,
    );
    activities.push({
      id: traceId,
      type: 'TRACING',
      subjectId,
      skill: `${prefix}-tracing`,
      ageGroup: level,
      difficulty: 2,
      instructionKey: traceId,
      ...(outcomeCode ? { outcomeCode: 'FS.W1.1' } : {}),
      patternId: letter.pattern,
      displayLabel: letter.letter,
    });
  }

  return activities;
}

function vocabActivities(lang, level, outcomeCode) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  const activities = [];
  for (const item of HINDI_VOCAB) {
    const id = `${level}-${prefix}-vocab-${item.id}`;
    const label = lang === 'hindi' ? item.hi : item.mr;
    const wrong = others(HINDI_VOCAB, item.id);
    track(
      id,
      `Which one is ${label}?`,
      `कौन सा ${item.hi} है?`,
      `${item.mr} कोणते आहे?`,
    );
    activities.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId,
      skill: `${prefix}-vocabulary`,
      ageGroup: level,
      difficulty: 1,
      instructionKey: id,
      ...(outcomeCode ? { outcomeCode } : {}),
      options: [
        { id: item.id, label, image: item.image },
        ...wrong.map((entry) => ({
          id: entry.id,
          label: lang === 'hindi' ? entry.hi : entry.mr,
          image: entry.image,
        })),
      ],
      answer: item.id,
    });
  }
  return activities;
}

function readingActivities(lang, level) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  const outcomeCode = 'FS.L1.2';
  if (lang === 'hindi') {
    const sentenceId = `${level}-${prefix}-sentence-sun`;
    track(sentenceId, 'Read the sentence. Which picture matches?', 'वाक्य पढ़ें। कौन सा चित्र मेल खाता है?', 'वाक्य वाचा. कोणते चित्र जुळते?');
    const comprehendId = `${level}-${prefix}-comp-tree`;
    track(comprehendId, 'Read the passage and answer.', 'पाठ पढ़ें और उत्तर दें।', 'पाठ वाचा आणि उत्तर द्या.');
    return [
      {
        id: sentenceId,
        type: 'SENTENCE_READ',
        subjectId,
        skill: `${prefix}-reading`,
        ageGroup: level,
        difficulty: 2,
        instructionKey: sentenceId,
        outcomeCode: 'FS.L1.1',
        sentence: 'सूरज सुबह चमकता है।',
        options: [
          { id: 'sun', label: 'सूरज', image: '☀️' },
          { id: 'moon', label: 'चाँद', image: '🌙' },
          { id: 'rain', label: 'बारिश', image: '🌧️' },
        ],
        answer: 'sun',
      },
      {
        id: comprehendId,
        type: 'READ_COMPREHEND',
        subjectId,
        skill: `${prefix}-reading`,
        ageGroup: level,
        difficulty: 3,
        instructionKey: comprehendId,
        outcomeCode,
        passage: ['राम ने एक पेड़ लगाया।', 'वह हर दिन उस पेड़ को पानी देता है।', 'पेड़ बड़ा होकर छाया देता है।'],
        question: 'राम पेड़ को क्या देता है?',
        options: [
          { id: 'water', label: 'पानी' },
          { id: 'stone', label: 'पत्थर' },
          { id: 'fire', label: 'आग' },
        ],
        answer: 'water',
      },
    ];
  }

  const sentenceId = `${level}-${prefix}-sentence-sun`;
  track(sentenceId, 'Read the sentence. Which picture matches?', 'वाक्य पढ़ें। कौन सा चित्र मेल खाता है?', 'वाक्य वाचा. कोणते चित्र जुळते?');
  const comprehendId = `${level}-${prefix}-comp-tree`;
  track(comprehendId, 'Read the passage and answer.', 'पाठ पढ़ें और उत्तर दें।', 'पाठ वाचा आणि उत्तर द्या.');
  return [
    {
      id: sentenceId,
      type: 'SENTENCE_READ',
      subjectId,
      skill: `${prefix}-reading`,
      ageGroup: level,
      difficulty: 2,
      instructionKey: sentenceId,
      outcomeCode: 'FS.L1.1',
      sentence: 'सकाळी सूर्य चमकतो.',
      options: [
        { id: 'sun', label: 'सूर्य', image: '☀️' },
        { id: 'moon', label: 'चंद्र', image: '🌙' },
        { id: 'rain', label: 'पाऊस', image: '🌧️' },
      ],
      answer: 'sun',
    },
    {
      id: comprehendId,
      type: 'READ_COMPREHEND',
      subjectId,
      skill: `${prefix}-reading`,
      ageGroup: level,
      difficulty: 3,
      instructionKey: comprehendId,
      outcomeCode,
      passage: ['मीरा ने एक झाड लावले.', 'ती दररोज झाडाला पाणी देते.', 'झाड मोठे होऊन सावली देते.'],
      question: 'मीरा झाडाला काय देते?',
      options: [
        { id: 'water', label: 'पाणी' },
        { id: 'stone', label: 'दगड' },
        { id: 'fire', label: 'आग' },
      ],
      answer: 'water',
    },
  ];
}

function wordMatchActivities(lang, level) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  const letters = lang === 'hindi' ? HINDI_LETTERS : MARATHI_LETTERS;
  const activities = [];
  for (const letter of letters.slice(0, level === 'jkg' ? 6 : 8)) {
    const id = `${level}-${prefix}-word-${letter.id}`;
    const distractors = others(letters, letter.id, 2);
    track(
      id,
      `Which picture matches the word "${letter.word}"?`,
      `"${letter.word}" शब्द किस चित्र से मेल खाता है?`,
      `"${letter.word}" शब्द कोणत्या चित्राशी जुळते?`,
    );
    activities.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId,
      skill: `${prefix}-word-match`,
      ageGroup: level,
      difficulty: 2,
      instructionKey: id,
      ...(level === 'grade1' ? { outcomeCode: 'FS.L1.1' } : {}),
      options: [
        { id: letter.id, label: letter.word, image: letter.image },
        ...distractors.map((item) => ({ id: item.id, label: item.word, image: item.image })),
      ],
      answer: letter.id,
    });
  }
  return activities;
}

function jkgReadingActivities(lang) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  if (lang === 'hindi') {
    const id = `jkg-${prefix}-sentence-cat`;
    track(id, 'Read the sentence. Which picture matches?', 'वाक्य पढ़ें। कौन सा चित्र मेल खाता है?', 'वाक्य वाचा. कोणते चित्र जुळते?');
    return [{
      id,
      type: 'SENTENCE_READ',
      subjectId,
      skill: `${prefix}-reading`,
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      sentence: 'बिल्ली दूध पीती है।',
      options: [
        { id: 'cat', label: 'बिल्ली', image: '🐱' },
        { id: 'dog', label: 'कुत्ता', image: '🐶' },
        { id: 'cow', label: 'गाय', image: '🐄' },
      ],
      answer: 'cat',
    }];
  }
  const id = `jkg-${prefix}-sentence-cat`;
  track(id, 'Read the sentence. Which picture matches?', 'वाक्य पढ़ें। कौन सा चित्र मेल खाता है?', 'वाक्य वाचा. कोणते चित्र जुळते?');
  return [{
    id,
    type: 'SENTENCE_READ',
    subjectId,
    skill: `${prefix}-reading`,
    ageGroup: 'jkg',
    difficulty: 2,
    instructionKey: id,
    sentence: 'मांजर दूध पिते.',
    options: [
      { id: 'cat', label: 'मांजर', image: '🐱' },
      { id: 'dog', label: 'कुत्रा', image: '🐶' },
      { id: 'cow', label: 'गाय', image: '🐄' },
    ],
    answer: 'cat',
  }];
}

function inferenceReadingActivities(lang, level) {
  const subjectId = lang;
  const prefix = lang === 'hindi' ? 'hindi' : 'marathi';
  if (lang === 'hindi') {
    const id = `${level}-${prefix}-inference-rain`;
    track(id, 'Read the story. Why did they do that?', 'कहानी पढ़ें। उसने ऐसा क्यों किया?', 'कथा वाचा. त्याने असे का केले?');
    return [{
      id,
      type: 'READ_COMPREHEND',
      subjectId,
      skill: `${prefix}-reading-inference`,
      ageGroup: level,
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.L1.2',
      passage: ['रीया ने बादल देखे।', 'वह घर से निकलने से पहले छाता ले गई।', 'जल्द ही बारिश शुरू हो गई।'],
      options: [
        { id: 'rain', label: 'क्योंकि बारिश हो सकती थी' },
        { id: 'hot', label: 'क्योंकि गर्मी थी' },
        { id: 'party', label: 'क्योंकि पार्टी थी' },
      ],
      answer: 'rain',
    }];
  }
  const id = `${level}-${prefix}-inference-rain`;
  track(id, 'Read the story. Why did they do that?', 'कहानी पढ़ें। उसने ऐसा क्यों किया?', 'कथा वाचा. त्याने असे का केले?');
  return [{
    id,
    type: 'READ_COMPREHEND',
    subjectId,
    skill: `${prefix}-reading-inference`,
    ageGroup: level,
    difficulty: 3,
    instructionKey: id,
    outcomeCode: 'FS.L1.2',
    passage: ['रिया ने ढग दिसले.', 'ती घरातून निघण्यापूर्वी छत्री घेतली.', 'लवकरच पाऊस सुरू झाला.'],
    options: [
      { id: 'rain', label: 'कारण पाऊस पडू शकत होता' },
      { id: 'hot', label: 'कारण उन्ह होते' },
      { id: 'party', label: 'कारण पार्टी होती' },
    ],
    answer: 'rain',
  }];
}

const LEVELS = ['nursery', 'jkg', 'skg', 'grade1'];

for (const level of LEVELS) {
  const outcome = level === 'grade1' ? 'FS.L1.1' : undefined;
  const hindi = [
    ...letterActivities('hindi', HINDI_LETTERS, level, outcome),
    ...vocabActivities('hindi', level, outcome),
  ];
  const marathi = [
    ...letterActivities('marathi', MARATHI_LETTERS, level, outcome),
    ...vocabActivities('marathi', level, outcome),
  ];
  if (level === 'jkg') {
    hindi.push(...jkgReadingActivities('hindi'));
    marathi.push(...jkgReadingActivities('marathi'));
    hindi.push(...wordMatchActivities('hindi', level));
    marathi.push(...wordMatchActivities('marathi', level));
  }
  if (level === 'skg') {
    hindi.push(...readingActivities('hindi', level));
    marathi.push(...readingActivities('marathi', level));
    hindi.push(...wordMatchActivities('hindi', level));
    marathi.push(...wordMatchActivities('marathi', level));
  }
  if (level === 'grade1') {
    hindi.push(...readingActivities('hindi', level));
    marathi.push(...readingActivities('marathi', level));
    hindi.push(...wordMatchActivities('hindi', level));
    marathi.push(...wordMatchActivities('marathi', level));
    hindi.push(...inferenceReadingActivities('hindi', level));
    marathi.push(...inferenceReadingActivities('marathi', level));
  }
  writePack(level, 'hindi', hindi);
  writePack(level, 'marathi', marathi);
}

mergeLocale(localePaths.en, instructions.en);
mergeLocale(localePaths.hi, instructions.hi);
mergeLocale(localePaths.mr, instructions.mr);

console.log('Generated Hindi and Marathi subject packs for nursery, JKG, SKG, and Grade 1.');
