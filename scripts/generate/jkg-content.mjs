import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content', 'jkg');
const enLocalePath = join(root, 'src', 'learn', 'i18n', 'locales', 'en.json');

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const LETTER_NAMES = {
  a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'eff', g: 'jee', h: 'aych',
  i: 'eye', j: 'jay', k: 'kay', l: 'ell', m: 'em', n: 'en', o: 'oh', p: 'pee',
  q: 'cue', r: 'ar', s: 'ess', t: 'tee', u: 'you', v: 'vee', w: 'double you',
  x: 'ex', y: 'why', z: 'zee',
};

const BEGINNING_PICTURES = [
  { letter: 'a', image: '🍎', label: 'Apple', id: 'apple' },
  { letter: 'b', image: '⚽', label: 'Ball', id: 'ball' },
  { letter: 'c', image: '🐱', label: 'Cat', id: 'cat' },
  { letter: 'd', image: '🐕', label: 'Dog', id: 'dog' },
  { letter: 'e', image: '🥚', label: 'Egg', id: 'egg' },
  { letter: 'f', image: '🐟', label: 'Fish', id: 'fish' },
  { letter: 'g', image: '🐐', label: 'Goat', id: 'goat' },
  { letter: 'h', image: '🎩', label: 'Hat', id: 'hat' },
  { letter: 'i', image: '🧊', label: 'Ice', id: 'ice' },
  { letter: 'j', image: '🧃', label: 'Juice', id: 'juice' },
  { letter: 'k', image: '🔑', label: 'Key', id: 'key' },
  { letter: 'l', image: '🦁', label: 'Lion', id: 'lion' },
  { letter: 'm', image: '🌙', label: 'Moon', id: 'moon' },
];

const WORDS = [
  { word: 'CAT', tiles: ['C', 'A', 'T', 'B', 'R'] },
  { word: 'DOG', tiles: ['D', 'O', 'G', 'P', 'L'] },
  { word: 'SUN', tiles: ['S', 'U', 'N', 'M', 'T'] },
  { word: 'HAT', tiles: ['H', 'A', 'T', 'C', 'P'] },
  { word: 'BUS', tiles: ['B', 'U', 'S', 'D', 'G'] },
  { word: 'BED', tiles: ['B', 'E', 'D', 'R', 'P'] },
  { word: 'PEN', tiles: ['P', 'E', 'N', 'T', 'L'] },
  { word: 'CUP', tiles: ['C', 'U', 'P', 'A', 'S'] },
  { word: 'MAP', tiles: ['M', 'A', 'P', 'C', 'T'] },
  { word: 'RED', tiles: ['R', 'E', 'D', 'B', 'G'] },
  { word: 'BOX', tiles: ['B', 'O', 'X', 'Y', 'P'] },
  { word: 'JAM', tiles: ['J', 'A', 'M', 'B', 'K'] },
  { word: 'FUN', tiles: ['F', 'U', 'N', 'T', 'B'] },
  { word: 'BIG', tiles: ['B', 'I', 'G', 'D', 'P'] },
  { word: 'RUN', tiles: ['R', 'U', 'N', 'M', 'T'] },
];

const WORD_PICTURES = [
  { word: 'cat', image: '🐱', label: 'Cat' },
  { word: 'dog', image: '🐶', label: 'Dog' },
  { word: 'sun', image: '☀️', label: 'Sun' },
  { word: 'hat', image: '🎩', label: 'Hat' },
  { word: 'bus', image: '🚌', label: 'Bus' },
];

const instructions = {};

function track(id, text) {
  instructions[id] = text;
}

function base(id, type, subjectId, skill, difficulty = 1) {
  return {
    id,
    type,
    subjectId,
    skill,
    ageGroup: 'jkg',
    difficulty,
    instructionKey: id,
  };
}

function letterOptions(correct) {
  const upper = correct.toUpperCase();
  const pool = LETTERS.filter((l) => l !== correct).sort();
  const wrong = [pool[0], pool[Math.floor(pool.length / 2)]].map((l) => l.toUpperCase());
  return [
    { id: upper.toLowerCase(), label: upper },
    ...wrong.map((l) => ({ id: l.toLowerCase(), label: l })),
  ];
}

function buildPhonics() {
  const activities = [];

  for (const letter of LETTERS) {
    const id = `jkg-phonics-letter-${letter}`;
    const upper = letter.toUpperCase();
    const options = letterOptions(letter);
    track(id, `Which letter makes the "${LETTER_NAMES[letter]}" sound?`);
    activities.push({
      ...base(id, 'LETTER_SOUND', 'phonics', 'letter-sounds', 1),
      promptText: `The letter ${upper}`,
      options,
      answer: letter,
    });
  }

  for (const entry of BEGINNING_PICTURES) {
    const id = `jkg-phonics-begin-${entry.id}`;
    const distractors = BEGINNING_PICTURES.filter((item) => item.letter !== entry.letter).slice(0, 2);
    track(id, `Which picture starts with the letter ${entry.letter.toUpperCase()}?`);
    activities.push({
      ...base(id, 'BEGINNING_SOUND', 'phonics', 'beginning-sounds', 2),
      options: [
        { id: entry.id, label: entry.label, image: entry.image },
        ...distractors.map((d) => ({ id: d.id, label: d.label, image: d.image })),
      ],
      answer: entry.id,
    });
  }

  return activities;
}

function buildWords() {
  const activities = [];

  for (const entry of WORDS) {
    const id = `jkg-words-build-${entry.word.toLowerCase()}`;
    track(id, `Build the word ${entry.word}.`);
    activities.push({
      ...base(id, 'WORD_BUILD', 'words', 'word-building', 2),
      word: entry.word,
      tiles: entry.tiles,
    });
  }

  for (const entry of WORD_PICTURES) {
    const id = `jkg-words-picture-${entry.word}`;
    const others = WORD_PICTURES.filter((w) => w.word !== entry.word).slice(0, 2);
    track(id, `Which picture matches the word "${entry.word}"?`);
    activities.push({
      ...base(id, 'IMAGE_CHOICE', 'words', 'word-picture-match', 2),
      options: [
        { id: entry.word, label: entry.label, image: entry.image },
        ...others.map((o) => ({ id: o.word, label: o.label, image: o.image })),
      ],
      answer: entry.word,
    });
  }

  return activities;
}

function buildNumbers() {
  const activities = [];
  const emojis = ['🍎', '⭐', '🐶', '🌸', '🎈', '🦋', '🍌', '🐸', '🚗', '🎁'];

  for (let count = 11; count <= 20; count += 1) {
    const id = `jkg-numbers-count-${count}`;
    track(id, `How many do you see?`);
    activities.push({
      ...base(id, 'COUNTING', 'numbers', 'count-objects-20', count <= 15 ? 2 : 3),
      itemEmoji: emojis[(count - 11) % emojis.length],
      count,
    });
  }

  for (let n = 12; n <= 20; n += 2) {
    const id = `jkg-numbers-sequence-${n}`;
    const correct = String(n);
    const wrong = [String(n - 1), String(n + 1)];
    track(id, `What number comes after ${n - 1}?`);
    activities.push({
      ...base(id, 'MULTIPLE_CHOICE', 'numbers', 'number-sequence-20', 2),
      options: [
        { id: correct, label: correct },
        ...wrong.map((w) => ({ id: w, label: w })),
      ],
      answer: correct,
    });
  }

  for (let target = 1; target <= 20; target += 1) {
    const id = `jkg-numbers-line-${target}`;
    const min = target <= 10 ? 0 : 10;
    const max = target <= 10 ? 10 : 20;
    track(id, `Find the number ${target} on the number line.`);
    activities.push({
      ...base(id, 'NUMBER_LINE', 'numbers', 'number-line-20', target <= 10 ? 2 : 3),
      min,
      max,
      target,
    });
  }

  return activities;
}

function buildMath() {
  const activities = [];
  let index = 0;

  for (let left = 1; left <= 5; left += 1) {
    for (let right = 1; right <= 5; right += 1) {
      if (left + right > 10) continue;
      index += 1;
      const id = `jkg-math-add-${index}`;
      track(id, `How many in all?`);
      activities.push({
        ...base(id, 'ADDITION', 'math', 'addition-within-10', left + right <= 5 ? 1 : 2),
        leftCount: left,
        rightCount: right,
        itemEmoji: index % 2 === 0 ? '🍎' : '⭐',
      });
    }
  }

  return activities;
}

function buildPatterns() {
  const activities = [];
  const patterns = [
    { id: 'ab-red-blue', items: ['🔴', '🔵', '🔴', '?'], options: [{ id: 'blue', label: '🔵' }, { id: 'red', label: '🔴' }, { id: 'green', label: '🟢' }], answer: 'blue', text: 'What comes next in the pattern?' },
    { id: 'ab-circle-square', items: ['⬤', '⬜', '⬤', '?'], options: [{ id: 'square', label: '⬜' }, { id: 'circle', label: '⬤' }, { id: 'triangle', label: '🔺' }], answer: 'square', text: 'What shape comes next?' },
    { id: 'aab-star', items: ['⭐', '⭐', '🌙', '⭐', '?'], options: [{ id: 'moon', label: '🌙' }, { id: 'star', label: '⭐' }, { id: 'sun', label: '☀️' }], answer: 'moon', text: 'Complete the pattern.' },
    { id: 'abc-colors', items: ['🔴', '🟠', '🟡', '?'], options: [{ id: 'green', label: '🟢' }, { id: 'yellow', label: '🟡' }, { id: 'orange', label: '🟠' }], answer: 'green', text: 'What color comes next?' },
    { id: 'grow-plant', items: ['🌱', '🌿', '?'], options: [{ id: 'tree', label: '🌳' }, { id: 'seed', label: '🌱' }, { id: 'leaf', label: '🍃' }], answer: 'tree', text: 'What grows next?' },
    { id: 'ab-heart', items: ['💛', '💙', '💛', '?'], options: [{ id: 'blue', label: '💙' }, { id: 'yellow', label: '💛' }, { id: 'pink', label: '💗' }], answer: 'blue', text: 'What comes next?' },
  ];

  let variant = 0;
  while (activities.length < 12) {
    const pattern = patterns[variant % patterns.length];
    variant += 1;
    const id = `jkg-patterns-${pattern.id}-${variant}`;
    track(id, pattern.text);
    activities.push({
      ...base(id, 'PATTERN_COMPLETE', 'patterns', 'pattern-complete', 2),
      items: pattern.items,
      options: pattern.options,
      answer: pattern.answer,
    });
  }

  return activities;
}

function buildGames() {
  const activities = [];
  const sets = [
    {
      id: 'fruit-match',
      skill: 'vocabulary-food',
      pairs: [
        { id: 'apple', left: '🍎', right: 'Apple' },
        { id: 'banana', left: '🍌', right: 'Banana' },
        { id: 'grape', left: '🍇', right: 'Grape' },
      ],
      text: 'Match the fruit to its name.',
    },
    {
      id: 'toy-match',
      skill: 'vocabulary-toys',
      pairs: [
        { id: 'ball', left: '⚽', right: 'Ball' },
        { id: 'doll', left: '🧸', right: 'Doll' },
        { id: 'kite', left: '🪁', right: 'Kite' },
      ],
      text: 'Match the toy to its name.',
    },
  ];

  for (const set of sets) {
    const id = `jkg-games-${set.id}`;
    track(id, set.text);
    activities.push({
      ...base(id, 'MATCHING', 'games', set.skill, 2),
      pairs: set.pairs,
    });
  }

  const vocabChoices = [
    { id: 'car', image: '🚗', label: 'Car', skill: 'vocabulary-vehicles' },
    { id: 'bus', image: '🚌', label: 'Bus', skill: 'vocabulary-vehicles' },
    { id: 'boat', image: '⛵', label: 'Boat', skill: 'vocabulary-vehicles' },
  ];

  for (const entry of vocabChoices) {
    const id = `jkg-games-pick-${entry.id}`;
    const others = vocabChoices.filter((v) => v.id !== entry.id);
    track(id, `Which one is the ${entry.label.toLowerCase()}?`);
    activities.push({
      ...base(id, 'IMAGE_CHOICE', 'games', entry.skill, 2),
      options: [
        { id: entry.id, label: entry.label, image: entry.image },
        ...others.map((o) => ({ id: o.id, label: o.label, image: o.image })),
      ],
      answer: entry.id,
    });
  }

  return activities;
}

function buildAlphabet() {
  const activities = [];
  const review = ['k', 'l', 'm', 'n', 'o', 'p'];

  for (const letter of review) {
    const id = `jkg-alphabet-letter-${letter}`;
    const upper = letter.toUpperCase();
    const options = letterOptions(letter);
    track(id, `Which letter is ${upper}?`);
    activities.push({
      ...base(id, 'MULTIPLE_CHOICE', 'alphabet', 'letter-recognition', 2),
      options,
      answer: letter,
    });
  }

  return activities;
}

function buildWriting() {
  const activities = [];
  const patterns = [
    { id: 'letter-a', patternId: 'letter-a', label: 'A', skill: 'tracing-letters' },
    { id: 'letter-b', patternId: 'letter-b', label: 'B', skill: 'tracing-letters' },
    { id: 'number-1', patternId: 'number-1', label: '1', skill: 'tracing-numbers' },
    { id: 'number-2', patternId: 'number-2', label: '2', skill: 'tracing-numbers' },
    { id: 'line-horizontal', patternId: 'line-horizontal', label: 'line', skill: 'tracing-patterns' },
    { id: 'curve', patternId: 'curve', label: 'curve', skill: 'tracing-patterns' },
  ];

  for (const entry of patterns) {
    const id = `jkg-writing-${entry.id}`;
    track(id, `Trace the ${entry.label}.`);
    activities.push({
      ...base(id, 'TRACING', 'writing', entry.skill, 2),
      patternId: entry.patternId,
      displayLabel: entry.label,
    });
  }

  return activities;
}

function writePack(subjectId, activities) {
  const dir = join(contentRoot, subjectId);
  mkdirSync(dir, { recursive: true });
  const pack = { ageGroup: 'jkg', activities };
  writeFileSync(join(dir, 'activities.json'), `${JSON.stringify(pack, null, 2)}\n`, 'utf8');
  return activities.length;
}

const packs = [
  ['phonics', buildPhonics()],
  ['words', buildWords()],
  ['numbers', buildNumbers()],
  ['math', buildMath()],
  ['patterns', buildPatterns()],
  ['games', buildGames()],
  ['alphabet', buildAlphabet()],
  ['writing', buildWriting()],
];

let total = 0;
for (const [subjectId, activities] of packs) {
  total += writePack(subjectId, activities);
}

const enLocale = JSON.parse(readFileSync(enLocalePath, 'utf8'));
enLocale.activities = { ...enLocale.activities, ...instructions };
writeFileSync(enLocalePath, `${JSON.stringify(enLocale, null, 2)}\n`, 'utf8');

console.log(`Generated ${total} JKG activities across ${packs.length} subject packs.`);
console.log(`Added ${Object.keys(instructions).length} English instruction keys.`);
