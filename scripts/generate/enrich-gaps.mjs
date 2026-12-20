/**
 * Identifies curriculum gaps and merges supplemental activities into existing packs.
 * Safe to re-run — skips activities whose ids already exist.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content');
const enLocalePath = join(root, 'src', 'learn', 'i18n', 'locales', 'en.json');

const instructions = {};
let added = 0;
let skipped = 0;

function track(id, text) {
  instructions[id] = text;
}

function mergePack(level, subjectId, newActivities) {
  const dir = join(contentRoot, level, subjectId);
  mkdirSync(dir, { recursive: true });
  const filePath = join(dir, 'activities.json');
  const existing = existsSync(filePath)
    ? JSON.parse(readFileSync(filePath, 'utf8'))
    : { ageGroup: level, activities: [] };
  const ids = new Set(existing.activities.map((a) => a.id));

  for (const activity of newActivities) {
    if (ids.has(activity.id)) {
      skipped += 1;
      continue;
    }
    existing.activities.push(activity);
    ids.add(activity.id);
    added += 1;
  }

  writeFileSync(filePath, `${JSON.stringify(existing, null, 2)}\n`, 'utf8');
}

// ─── Nursery gaps: number sequence, compare quantity, tracing, vocabulary ───

function nurseryGaps() {
  const activities = [];

  for (let n = 1; n <= 9; n += 1) {
    const next = n + 1;
    const id = `numbers-next-after-${n}`;
    track(id, `What number comes after ${n}?`);
    activities.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-sequence',
      ageGroup: 'nursery',
      difficulty: n <= 5 ? 2 : 3,
      instructionKey: id,
      options: [
        { id: String(next - 1), label: String(next - 1) },
        { id: String(next), label: String(next) },
        { id: String(next + 1), label: String(next + 1) },
      ],
      answer: String(next),
    });
  }

  const compares = [
    { id: 'stars', more: '⭐⭐⭐⭐⭐', few: '⭐⭐', label: 'stars' },
    { id: 'balls', more: '⚽⚽⚽⚽', few: '⚽⚽', label: 'balls' },
    { id: 'flowers', more: '🌸🌸🌸🌸🌸🌸', few: '🌸🌸🌸', label: 'flowers' },
    { id: 'fish', more: '🐟🐟🐟🐟🐟', few: '🐟', label: 'fish' },
    { id: 'cookies', more: '🍪🍪🍪🍪', few: '🍪🍪', label: 'cookies' },
  ];
  for (const c of compares) {
    const id = `numbers-compare-${c.id}`;
    track(id, 'Which group has more?');
    activities.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'numbers',
      skill: 'compare-quantity',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: 'few', label: `Few ${c.label}`, image: c.few },
        { id: 'more', label: `More ${c.label}`, image: c.more },
        { id: 'same', label: `Some ${c.label}`, image: c.few + c.few },
      ],
      answer: 'more',
    });
  }

  for (const digit of ['0', '3', '4', '5']) {
    const id = `writing-number-${digit}`;
    track(id, `Trace the number ${digit}.`);
    activities.push({
      id,
      type: 'TRACING',
      subjectId: 'writing',
      skill: 'tracing-numbers',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      patternId: `number-${digit}`,
      displayLabel: digit,
    });
  }

  const vocab = [
    { id: 'hat', image: '🎩', label: 'Hat' },
    { id: 'shoe', image: '👟', label: 'Shoe' },
    { id: 'cup', image: '☕', label: 'Cup' },
    { id: 'spoon', image: '🥄', label: 'Spoon' },
  ];
  for (const item of vocab) {
    const id = `games-pick-${item.id}`;
    const others = vocab.filter((v) => v.id !== item.id).slice(0, 2);
    track(id, `Which one is the ${item.label.toLowerCase()}?`);
    activities.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'vocabulary-objects',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: item.id, label: item.label, image: item.image },
        ...others.map((o) => ({ id: o.id, label: o.label, image: o.image })),
      ],
      answer: item.id,
    });
  }

  mergePack('nursery', 'numbers', activities.filter((a) => a.subjectId === 'numbers'));
  mergePack('nursery', 'writing', activities.filter((a) => a.subjectId === 'writing'));
  mergePack('nursery', 'games', activities.filter((a) => a.subjectId === 'games'));
}

// ─── JKG gaps: writing (full alphabet), number sequence, word-picture, alphabet ───

function jkgGaps() {
  const activities = [];

  for (const letter of 'cdefghijklmnopqrstuvwxyz') {
    const id = `jkg-writing-letter-${letter}`;
    track(id, `Trace the letter ${letter.toUpperCase()}.`);
    activities.push({
      id,
      type: 'TRACING',
      subjectId: 'writing',
      skill: 'tracing-letters',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      patternId: `letter-${letter}`,
      displayLabel: letter.toUpperCase(),
    });
  }

  for (const digit of '03456789') {
    const id = `jkg-writing-number-${digit}`;
    track(id, `Trace the number ${digit}.`);
    activities.push({
      id,
      type: 'TRACING',
      subjectId: 'writing',
      skill: 'tracing-numbers',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      patternId: `number-${digit}`,
      displayLabel: digit,
    });
  }

  for (let n = 13; n <= 20; n += 1) {
    const id = `jkg-numbers-sequence-${n}`;
    track(id, `What number comes after ${n - 1}?`);
    activities.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-sequence-20',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: String(n), label: String(n) },
        { id: String(n - 1), label: String(n - 1) },
        { id: String(n + 1), label: String(n + 1) },
      ],
      answer: String(n),
    });
  }

  const wordPictures = [
    { word: 'pen', image: '🖊️', label: 'Pen' },
    { word: 'egg', image: '🥚', label: 'Egg' },
    { word: 'ice', image: '🧊', label: 'Ice' },
    { word: 'jam', image: '🍓', label: 'Jam' },
    { word: 'key', image: '🔑', label: 'Key' },
    { word: 'log', image: '🪵', label: 'Log' },
    { word: 'mop', image: '🧹', label: 'Mop' },
    { word: 'net', image: '🥅', label: 'Net' },
  ];
  for (const entry of wordPictures) {
    const id = `jkg-words-picture-${entry.word}`;
    const others = wordPictures.filter((w) => w.word !== entry.word).slice(0, 2);
    track(id, `Which picture matches the word "${entry.word}"?`);
    activities.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'words',
      skill: 'word-picture-match',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: entry.word, label: entry.label, image: entry.image },
        ...others.map((o) => ({ id: o.word, label: o.label, image: o.image })),
      ],
      answer: entry.word,
    });
  }

  for (const letter of 'qrstuvwxyz') {
    const id = `jkg-alphabet-letter-${letter}`;
    const upper = letter.toUpperCase();
    const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((l) => l !== letter);
    const wrong = [pool[0], pool[Math.floor(pool.length / 2)]];
    track(id, `Which letter is ${upper}?`);
    activities.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'alphabet',
      skill: 'letter-recognition',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: letter, label: upper },
        ...wrong.map((l) => ({ id: l, label: l.toUpperCase() })),
      ],
      answer: letter,
    });
  }

  mergePack('jkg', 'writing', activities.filter((a) => a.subjectId === 'writing'));
  mergePack('jkg', 'numbers', activities.filter((a) => a.subjectId === 'numbers'));
  mergePack('jkg', 'words', activities.filter((a) => a.subjectId === 'words'));
  mergePack('jkg', 'alphabet', activities.filter((a) => a.subjectId === 'alphabet'));
}

// ─── SKG gaps: phonics, word-sort, sort-category, patterns, words ───

function skgGaps() {
  const activities = [];

  const blends = [
    { id: 'st', word: 'star', wrong: ['tree', 'moon'] },
    { id: 'tr', word: 'tree', wrong: ['ship', 'ball'] },
    { id: 'dr', word: 'drum', wrong: ['cat', 'sun'] },
    { id: 'pl', word: 'plant', wrong: ['dog', 'fish'] },
    { id: 'cr', word: 'crab', wrong: ['hat', 'bed'] },
    { id: 'sn', word: 'snail', wrong: ['cup', 'kite'] },
  ];
  for (const b of blends) {
    const id = `skg-phonics-blend-${b.id}`;
    track(id, `Which word starts with "${b.id}"?`);
    activities.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'phonics',
      skill: 'beginning-sounds',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: b.word, label: b.word },
        ...b.wrong.map((w, i) => ({ id: `wrong-${i}`, label: w })),
      ],
      answer: b.word,
    });
  }

  const families = [
    {
      id: 'op',
      categories: [{ id: 'op', label: '-op words' }, { id: 'ot', label: '-ot words' }],
      items: [
        { id: 'hop', label: 'hop', categoryId: 'op' },
        { id: 'mop', label: 'mop', categoryId: 'op' },
        { id: 'top', label: 'top', categoryId: 'op' },
        { id: 'hot', label: 'hot', categoryId: 'ot' },
        { id: 'pot', label: 'pot', categoryId: 'ot' },
        { id: 'dot', label: 'dot', categoryId: 'ot' },
      ],
    },
    {
      id: 'en',
      categories: [{ id: 'en', label: '-en words' }, { id: 'et', label: '-et words' }],
      items: [
        { id: 'pen', label: 'pen', categoryId: 'en' },
        { id: 'hen', label: 'hen', categoryId: 'en' },
        { id: 'ten', label: 'ten', categoryId: 'en' },
        { id: 'net', label: 'net', categoryId: 'et' },
        { id: 'pet', label: 'pet', categoryId: 'et' },
        { id: 'wet', label: 'wet', categoryId: 'et' },
      ],
    },
    {
      id: 'un',
      categories: [{ id: 'un', label: '-un words' }, { id: 'ug', label: '-ug words' }],
      items: [
        { id: 'sun', label: 'sun', categoryId: 'un' },
        { id: 'bun', label: 'bun', categoryId: 'un' },
        { id: 'run', label: 'run', categoryId: 'un' },
        { id: 'bug', label: 'bug', categoryId: 'ug' },
        { id: 'hug', label: 'hug', categoryId: 'ug' },
        { id: 'mug', label: 'mug', categoryId: 'ug' },
      ],
    },
    {
      id: 'ack',
      categories: [{ id: 'ack', label: '-ack words' }, { id: 'ick', label: '-ick words' }],
      items: [
        { id: 'back', label: 'back', categoryId: 'ack' },
        { id: 'pack', label: 'pack', categoryId: 'ack' },
        { id: 'sack', label: 'sack', categoryId: 'ack' },
        { id: 'kick', label: 'kick', categoryId: 'ick' },
        { id: 'sick', label: 'sick', categoryId: 'ick' },
        { id: 'pick', label: 'pick', categoryId: 'ick' },
      ],
    },
  ];
  for (const family of families) {
    const id = `skg-words-sort-${family.id}`;
    track(id, 'Sort the words into the right family.');
    activities.push({
      id,
      type: 'WORD_SORT',
      subjectId: 'words',
      skill: 'word-sort',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      categories: family.categories,
      items: family.items,
    });
  }

  const sortSets = [
    {
      id: 'fruits-veg',
      categories: [{ id: 'fruit', label: 'Fruits' }, { id: 'veg', label: 'Vegetables' }],
      items: [
        { id: 'mango', label: 'Mango', image: '🥭', categoryId: 'fruit' },
        { id: 'peach', label: 'Peach', image: '🍑', categoryId: 'fruit' },
        { id: 'onion', label: 'Onion', image: '🧅', categoryId: 'veg' },
        { id: 'pea', label: 'Peas', image: '🫛', categoryId: 'veg' },
      ],
    },
    {
      id: 'sports-music',
      categories: [{ id: 'sport', label: 'Sports' }, { id: 'music', label: 'Music' }],
      items: [
        { id: 'cricket', label: 'Cricket', image: '🏏', categoryId: 'sport' },
        { id: 'swim', label: 'Swimming', image: '🏊', categoryId: 'sport' },
        { id: 'piano', label: 'Piano', image: '🎹', categoryId: 'music' },
        { id: 'drums', label: 'Drums', image: '🥁', categoryId: 'music' },
      ],
    },
    {
      id: 'jobs-places',
      categories: [{ id: 'job', label: 'Jobs' }, { id: 'place', label: 'Places' }],
      items: [
        { id: 'doctor', label: 'Doctor', image: '👨‍⚕️', categoryId: 'job' },
        { id: 'farmer', label: 'Farmer', image: '👨‍🌾', categoryId: 'job' },
        { id: 'hospital', label: 'Hospital', image: '🏥', categoryId: 'place' },
        { id: 'school', label: 'School', image: '🏫', categoryId: 'place' },
      ],
    },
    {
      id: 'weather-clothes',
      categories: [{ id: 'rainy', label: 'Rainy day' }, { id: 'sunny', label: 'Sunny day' }],
      items: [
        { id: 'umbrella', label: 'Umbrella', image: '☔', categoryId: 'rainy' },
        { id: 'raincoat', label: 'Raincoat', image: '🧥', categoryId: 'rainy' },
        { id: 'sunglasses', label: 'Sunglasses', image: '🕶️', categoryId: 'sunny' },
        { id: 'cap', label: 'Cap', image: '🧢', categoryId: 'sunny' },
      ],
    },
  ];
  for (const set of sortSets) {
    const id = `skg-reasoning-sort-${set.id}`;
    track(id, 'Sort each item into the right group.');
    activities.push({
      id,
      type: 'SORT_CATEGORY',
      subjectId: 'reasoning',
      skill: 'sort-category',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      categories: set.categories,
      items: set.items,
    });
  }

  const patterns = [
    { id: 'ab-colors', items: ['🔴', '🔵', '🔴', '?'], options: [{ id: 'blue', label: '🔵' }, { id: 'red', label: '🔴' }, { id: 'green', label: '🟢' }], answer: 'blue' },
    { id: 'abc-shapes', items: ['🔺', '⬜', '🔵', '?'], options: [{ id: 'tri', label: '🔺' }, { id: 'sq', label: '⬜' }, { id: 'star', label: '⭐' }], answer: 'tri' },
    { id: 'aabb', items: ['🐶', '🐶', '🐱', '🐱', '?'], options: [{ id: 'dog', label: '🐶' }, { id: 'cat', label: '🐱' }, { id: 'bird', label: '🐦' }], answer: 'dog' },
    { id: 'grow-number', items: ['2', '4', '6', '?'], options: [{ id: '8', label: '8' }, { id: '7', label: '7' }, { id: '5', label: '5' }], answer: '8' },
    { id: 'size-grow', items: ['🌱', '🌿', '🪴', '?'], options: [{ id: 'tree', label: '🌳' }, { id: 'seed', label: '🌰' }, { id: 'leaf', label: '🍃' }], answer: 'tree' },
    { id: 'skip-count', items: ['5', '10', '15', '?'], options: [{ id: '20', label: '20' }, { id: '16', label: '16' }, { id: '18', label: '18' }], answer: '20' },
  ];
  for (const p of patterns) {
    const id = `skg-patterns-${p.id}`;
    track(id, 'What comes next in the pattern?');
    activities.push({
      id,
      type: 'PATTERN_COMPLETE',
      subjectId: 'patterns',
      skill: 'pattern-complete',
      ageGroup: 'skg',
      difficulty: 3,
      instructionKey: id,
      items: p.items,
      options: p.options,
      answer: p.answer,
    });
  }

  const words = [
    { word: 'PLANT', tiles: ['P', 'L', 'A', 'N', 'T', 'S', 'R'] },
    { word: 'CRAB', tiles: ['C', 'R', 'A', 'B', 'D', 'K'] },
    { word: 'FROST', tiles: ['F', 'R', 'O', 'S', 'T', 'P', 'L'] },
    { word: 'BRIGHT', tiles: ['B', 'R', 'I', 'G', 'H', 'T', 'C'] },
    { word: 'SPRING', tiles: ['S', 'P', 'R', 'I', 'N', 'G', 'T'] },
    { word: 'STREAM', tiles: ['S', 'T', 'R', 'E', 'A', 'M', 'P'] },
  ];
  for (const w of words) {
    const id = `skg-words-build-${w.word.toLowerCase()}`;
    track(id, `Build the word ${w.word}.`);
    activities.push({
      id,
      type: 'WORD_BUILD',
      subjectId: 'words',
      skill: 'word-building',
      ageGroup: 'skg',
      difficulty: 3,
      instructionKey: id,
      word: w.word,
      tiles: w.tiles,
    });
  }

  mergePack('skg', 'phonics', activities.filter((a) => a.subjectId === 'phonics'));
  mergePack('skg', 'words', activities.filter((a) => a.subjectId === 'words'));
  mergePack('skg', 'reasoning', activities.filter((a) => a.subjectId === 'reasoning'));
  mergePack('skg', 'patterns', activities.filter((a) => a.subjectId === 'patterns'));
}

// ─── Grade 1 gaps: time, money, patterns, reading balance ───

function grade1Gaps() {
  const activities = [];

  function clockLabel(hour, minute) {
    const h = hour % 12 || 12;
    if (minute === 0) return `${h} o'clock`;
    if (minute === 30) return `half past ${h}`;
    if (minute === 15) return `quarter past ${h}`;
    if (minute === 45) return `quarter to ${h === 12 ? 1 : h + 1}`;
    return `${h}:${String(minute).padStart(2, '0')}`;
  }

  const times = [
    { hour: 7, minute: 0 },
    { hour: 8, minute: 30 },
    { hour: 9, minute: 0 },
    { hour: 10, minute: 30 },
    { hour: 11, minute: 0 },
    { hour: 12, minute: 30 },
    { hour: 3, minute: 15 },
    { hour: 4, minute: 45 },
    { hour: 8, minute: 0 },
    { hour: 9, minute: 30 },
  ];
  for (const t of times) {
    const id = `g1-time-${t.hour}-${t.minute}`;
    const correct = clockLabel(t.hour, t.minute);
    track(id, 'What time does the clock show?');
    activities.push({
      id,
      type: 'CLOCK_READ',
      subjectId: 'time',
      skill: 'clock-read',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.N1.4',
      hour: t.hour,
      minute: t.minute,
      options: [
        { id: 'correct', label: correct },
        { id: 'wrong-0', label: clockLabel(t.hour, t.minute === 0 ? 30 : 0) },
        { id: 'wrong-1', label: clockLabel((t.hour + 1) % 12 || 12, t.minute) },
      ],
      answer: 'correct',
    });
  }

  for (const amount of [13, 14, 15, 16, 17, 18, 19, 20]) {
    const id = `g1-money-coins-${amount}`;
    track(id, `Make ₹${amount} using coins.`);
    activities.push({
      id,
      type: 'COIN_COUNT',
      subjectId: 'money',
      skill: 'coin-count',
      ageGroup: 'grade1',
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.N1.2',
      targetAmount: amount,
    });
  }

  const patterns = [
    { id: 'even', items: ['10', '20', '30', '?'], options: [{ id: '40', label: '40' }, { id: '35', label: '35' }, { id: '50', label: '50' }], answer: '40' },
    { id: 'add5', items: ['15', '20', '25', '?'], options: [{ id: '30', label: '30' }, { id: '28', label: '28' }, { id: '32', label: '32' }], answer: '30' },
    { id: 'shape', items: ['⬜', '🔺', '⬜', '?'], options: [{ id: 'tri', label: '🔺' }, { id: 'sq', label: '⬜' }, { id: 'circ', label: '⭕' }], answer: 'tri' },
    { id: 'double', items: ['3', '6', '9', '?'], options: [{ id: '12', label: '12' }, { id: '10', label: '10' }, { id: '11', label: '11' }], answer: '12' },
    { id: 'letter', items: ['A', 'C', 'E', '?'], options: [{ id: 'g', label: 'G' }, { id: 'f', label: 'F' }, { id: 'd', label: 'D' }], answer: 'g' },
    { id: 'month', items: ['Jan', 'Feb', 'Mar', '?'], options: [{ id: 'apr', label: 'Apr' }, { id: 'jun', label: 'Jun' }, { id: 'may', label: 'May' }], answer: 'apr' },
  ];
  for (const p of patterns) {
    const id = `g1-patterns-${p.id}`;
    track(id, 'What comes next in the pattern?');
    activities.push({
      id,
      type: 'PATTERN_COMPLETE',
      subjectId: 'math',
      skill: 'number-sequence-100',
      ageGroup: 'grade1',
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.N1.4',
      items: p.items,
      options: p.options,
      answer: p.answer,
    });
  }

  const sentences = [
    { id: 'library-quiet', sentence: 'The library is a quiet place to read.', image: '📚', label: 'Quiet library', wrong: [{ image: '🎪', label: 'Circus' }, { image: '🏟️', label: 'Stadium' }] },
    { id: 'doctor-steth', sentence: 'The doctor uses a stethoscope to listen.', image: '🩺', label: 'Doctor listening', wrong: [{ image: '🔨', label: 'Hammer' }, { image: '🎸', label: 'Guitar' }] },
    { id: 'farmer-tractor', sentence: 'The farmer drives a tractor in the field.', image: '🚜', label: 'Tractor in field', wrong: [{ image: '✈️', label: 'Airplane' }, { image: '🚢', label: 'Ship' }] },
    { id: 'chef-kitchen', sentence: 'The chef cooks soup in a big kitchen.', image: '🍲', label: 'Chef cooking', wrong: [{ image: '🏊', label: 'Swimming' }, { image: '🎿', label: 'Skiing' }] },
    { id: 'pilot-plane', sentence: 'The pilot flies the plane above the clouds.', image: '✈️', label: 'Plane in sky', wrong: [{ image: '🚲', label: 'Bicycle' }, { image: '🛶', label: 'Canoe' }] },
    { id: 'firefighter-truck', sentence: 'The firefighter rides a red fire truck.', image: '🚒', label: 'Fire truck', wrong: [{ image: '🛒', label: 'Shopping cart' }, { image: '🎠', label: 'Carousel' }] },
  ];
  for (const s of sentences) {
    const id = `g1-reading-sentence-${s.id}`;
    track(id, 'Read the sentence. Which picture matches?');
    activities.push({
      id,
      type: 'SENTENCE_READ',
      subjectId: 'reading',
      skill: 'reading-sentences',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.L1.1',
      sentence: s.sentence,
      options: [
        { id: s.id, label: s.label, image: s.image },
        ...s.wrong.map((w, i) => ({ id: `wrong-${i}`, label: w.label, image: w.image })),
      ],
      answer: s.id,
    });
  }

  mergePack('grade1', 'time', activities.filter((a) => a.subjectId === 'time'));
  mergePack('grade1', 'money', activities.filter((a) => a.subjectId === 'money'));
  mergePack('grade1', 'math', activities.filter((a) => a.subjectId === 'math'));
  mergePack('grade1', 'reading', activities.filter((a) => a.subjectId === 'reading'));
}

// ─── Topic gaps: body parts, senses, EVS, number before/between ───

function topicGaps() {
  const nurseryNumbers = [];
  const nurseryGames = [];
  const jkgNumbers = [];
  const jkgGames = [];
  const skgNumbers = [];
  const skgReasoning = [];
  const grade1Reasoning = [];
  const grade1Reading = [];

  for (let n = 2; n <= 10; n += 1) {
    const before = n - 1;
    const id = `numbers-next-before-${n}`;
    track(id, `What number comes before ${n}?`);
    nurseryNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-sequence',
      ageGroup: 'nursery',
      difficulty: n <= 5 ? 2 : 3,
      instructionKey: id,
      options: [
        { id: String(before), label: String(before) },
        { id: String(n), label: String(n) },
        { id: String(before - 1 <= 0 ? n + 1 : before - 1), label: String(before - 1 <= 0 ? n + 1 : before - 1) },
      ],
      answer: String(before),
    });
  }

  for (let low = 1; low <= 8; low += 1) {
    const high = low + 2;
    const mid = low + 1;
    const id = `numbers-between-${low}-${high}`;
    track(id, `What number is between ${low} and ${high}?`);
    nurseryNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-between',
      ageGroup: 'nursery',
      difficulty: low <= 4 ? 2 : 3,
      instructionKey: id,
      options: [
        { id: String(mid), label: String(mid) },
        { id: String(low), label: String(low) },
        { id: String(high), label: String(high) },
      ],
      answer: String(mid),
    });
  }

  const idAfter10 = 'numbers-next-after-10';
  track(idAfter10, 'What number comes after 10?');
  nurseryNumbers.push({
    id: idAfter10,
    type: 'MULTIPLE_CHOICE',
    subjectId: 'numbers',
    skill: 'number-sequence',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idAfter10,
    options: [
      { id: '10', label: '10' },
      { id: '11', label: '11' },
      { id: '12', label: '12' },
    ],
    answer: '11',
  });

  const bodyParts = [
    { id: 'hand', image: '✋', label: 'Hand' },
    { id: 'foot', image: '🦶', label: 'Foot' },
    { id: 'eye', image: '👁️', label: 'Eye' },
    { id: 'mouth', image: '👄', label: 'Mouth' },
    { id: 'ear', image: '👂', label: 'Ear' },
    { id: 'nose', image: '👃', label: 'Nose' },
    { id: 'tongue', image: '👅', label: 'Tongue' },
  ];
  for (const part of bodyParts) {
    const id = `games-body-pick-${part.id}`;
    const others = bodyParts.filter((entry) => entry.id !== part.id).slice(0, 2);
    track(id, `Which one is the ${part.label.toLowerCase()}?`);
    nurseryGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'body-parts',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: part.id, label: part.label, image: part.image },
        ...others.map((entry) => ({ id: entry.id, label: entry.label, image: entry.image })),
      ],
      answer: part.id,
    });
  }

  const idSenses = 'games-senses-five';
  track(idSenses, 'Match each body part to its sense.');
  nurseryGames.push({
    id: idSenses,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'five-senses',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idSenses,
    pairs: [
      { id: 'eyes', left: '👀', right: 'Sight' },
      { id: 'ears', left: '👂', right: 'Hearing' },
      { id: 'nose', left: '👃', right: 'Smell' },
      { id: 'tongue', left: '👅', right: 'Taste' },
      { id: 'skin', left: '✋', right: 'Touch' },
    ],
  });

  const idDayNight = 'games-evs-day-night';
  track(idDayNight, 'Match each picture to day or night.');
  nurseryGames.push({
    id: idDayNight,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'evs-day-night',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idDayNight,
    pairs: [
      { id: 'sun', left: '☀️', right: 'Day' },
      { id: 'moon', left: '🌙', right: 'Night' },
      { id: 'stars', left: '⭐', right: 'Night sky' },
    ],
  });

  const idNature = 'games-evs-nature-match';
  track(idNature, 'Match each picture to where it belongs.');
  nurseryGames.push({
    id: idNature,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'evs-nature',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idNature,
    pairs: [
      { id: 'fish', left: '🐟', right: 'River' },
      { id: 'bird', left: '🐦', right: 'Sky' },
      { id: 'tree', left: '🌳', right: 'Soil' },
      { id: 'bee', left: '🐝', right: 'Flower' },
    ],
  });

  const idClean = 'games-evs-keep-clean';
  track(idClean, 'Which picture shows a clean place?');
  nurseryGames.push({
    id: idClean,
    type: 'IMAGE_CHOICE',
    subjectId: 'games',
    skill: 'evs-cleanliness',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idClean,
    options: [
      { id: 'clean', label: 'Clean park', image: '🌳🧹' },
      { id: 'litter', label: 'Litter on ground', image: '🗑️💨' },
      { id: 'smoke', label: 'Smoky air', image: '🏭💨' },
    ],
    answer: 'clean',
  });

  const idSeasons = 'games-evs-seasons';
  track(idSeasons, 'Match each picture to a season.');
  nurseryGames.push({
    id: idSeasons,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'evs-seasons',
    ageGroup: 'nursery',
    difficulty: 3,
    instructionKey: idSeasons,
    pairs: [
      { id: 'summer', left: '☀️', right: 'Summer' },
      { id: 'rain', left: '🌧️', right: 'Rainy season' },
      { id: 'winter', left: '❄️', right: 'Winter' },
      { id: 'spring', left: '🌸', right: 'Spring' },
    ],
  });

  for (let n = 2; n <= 20; n += 1) {
    const before = n - 1;
    const id = `jkg-numbers-before-${n}`;
    track(id, `What number comes before ${n}?`);
    jkgNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-sequence-20',
      ageGroup: 'jkg',
      difficulty: n <= 10 ? 2 : 3,
      instructionKey: id,
      options: [
        { id: String(before), label: String(before) },
        { id: String(n), label: String(n) },
        { id: String(n + 1), label: String(n + 1) },
      ],
      answer: String(before),
    });
  }

  for (let low = 5; low <= 18; low += 3) {
    const high = low + 2;
    const mid = low + 1;
    const id = `jkg-numbers-between-${low}-${high}`;
    track(id, `What number is between ${low} and ${high}?`);
    jkgNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-between-20',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: String(mid), label: String(mid) },
        { id: String(low), label: String(low) },
        { id: String(high), label: String(high) },
      ],
      answer: String(mid),
    });
  }

  const idJkgBody = 'jkg-games-body-labels';
  track(idJkgBody, 'Match each body part to its name.');
  jkgGames.push({
    id: idJkgBody,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'body-parts',
    ageGroup: 'jkg',
    difficulty: 2,
    instructionKey: idJkgBody,
    pairs: [
      { id: 'head', left: '🙂', right: 'Head' },
      { id: 'arm', left: '💪', right: 'Arm' },
      { id: 'leg', left: '🦵', right: 'Leg' },
      { id: 'teeth', left: '🦷', right: 'Teeth' },
    ],
  });

  const idJkgEvs = 'jkg-games-evs-habitat';
  track(idJkgEvs, 'Match each animal to its home.');
  jkgGames.push({
    id: idJkgEvs,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'evs-habitat',
    ageGroup: 'jkg',
    difficulty: 2,
    instructionKey: idJkgEvs,
    pairs: [
      { id: 'lion', left: '🦁', right: 'Forest' },
      { id: 'camel', left: '🐫', right: 'Desert' },
      { id: 'penguin', left: '🐧', right: 'Ice' },
      { id: 'frog', left: '🐸', right: 'Pond' },
    ],
  });

  for (const n of [25, 30, 35, 40, 45, 50, 55, 60, 65, 70]) {
    const before = n - 1;
    const id = `skg-numbers-before-${n}`;
    track(id, `What number comes before ${n}?`);
    skgNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-sequence-100',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: String(before), label: String(before) },
        { id: String(n), label: String(n) },
        { id: String(n + 1), label: String(n + 1) },
      ],
      answer: String(before),
    });
  }

  for (const low of [12, 22, 32, 42, 52, 62, 72, 82]) {
    const high = low + 2;
    const mid = low + 1;
    const id = `skg-numbers-between-${low}-${high}`;
    track(id, `What number is between ${low} and ${high}?`);
    skgNumbers.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'numbers',
      skill: 'number-between-100',
      ageGroup: 'skg',
      difficulty: 3,
      instructionKey: id,
      options: [
        { id: String(mid), label: String(mid) },
        { id: String(low), label: String(low) },
        { id: String(high), label: String(high) },
      ],
      answer: String(mid),
    });
  }

  const idLiving = 'skg-reasoning-sort-living-nonliving';
  track(idLiving, 'Sort each item as living or non-living.');
  skgReasoning.push({
    id: idLiving,
    type: 'SORT_CATEGORY',
    subjectId: 'reasoning',
    skill: 'evs-living-nonliving',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idLiving,
    categories: [{ id: 'living', label: 'Living' }, { id: 'nonliving', label: 'Non-living' }],
    items: [
      { id: 'dog', label: 'Dog', image: '🐶', categoryId: 'living' },
      { id: 'tree', label: 'Tree', image: '🌳', categoryId: 'living' },
      { id: 'rock', label: 'Rock', image: '🪨', categoryId: 'nonliving' },
      { id: 'car', label: 'Car', image: '🚗', categoryId: 'nonliving' },
    ],
  });

  const idDayCycle = 'skg-reasoning-seq-day-cycle';
  track(idDayCycle, 'Tap the pictures in the order of a day.');
  skgReasoning.push({
    id: idDayCycle,
    type: 'SEQUENCE_ORDER',
    subjectId: 'reasoning',
    skill: 'evs-day-cycle',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idDayCycle,
    items: [
      { id: 'sunrise', label: 'Sunrise', image: '🌅' },
      { id: 'day', label: 'Bright day', image: '☀️' },
      { id: 'sunset', label: 'Sunset', image: '🌇' },
      { id: 'night', label: 'Night', image: '🌙' },
    ],
  });

  const idRecycle = 'g1-reasoning-sort-recycle';
  track(idRecycle, 'Sort each item into the right bin.');
  grade1Reasoning.push({
    id: idRecycle,
    type: 'SORT_CATEGORY',
    subjectId: 'reasoning',
    skill: 'evs-recycle',
    ageGroup: 'grade1',
    difficulty: 2,
    instructionKey: idRecycle,
    outcomeCode: 'FS.R1.2',
    categories: [{ id: 'recycle', label: 'Recycle' }, { id: 'compost', label: 'Compost' }],
    items: [
      { id: 'paper', label: 'Paper', image: '📄', categoryId: 'recycle' },
      { id: 'bottle', label: 'Plastic bottle', image: '🧴', categoryId: 'recycle' },
      { id: 'peel', label: 'Fruit peel', image: '🍌', categoryId: 'compost' },
      { id: 'leaves', label: 'Dry leaves', image: '🍂', categoryId: 'compost' },
    ],
  });

  const idG1Body = 'g1-reasoning-odd-sense-odd';
  track(idG1Body, 'Which one is not a sense?');
  grade1Reasoning.push({
    id: idG1Body,
    type: 'ODD_ONE_OUT',
    subjectId: 'reasoning',
    skill: 'five-senses',
    ageGroup: 'grade1',
    difficulty: 2,
    instructionKey: idG1Body,
    outcomeCode: 'FS.R1.1',
    items: [
      { id: 'sight', label: 'Sight', image: '👁️' },
      { id: 'smell', label: 'Smell', image: '👃' },
      { id: 'run', label: 'Running', image: '🏃' },
      { id: 'taste', label: 'Taste', image: '👅' },
    ],
    answer: 'run',
  });

  const passages = [
    {
      id: 'five-senses',
      passage: [
        'We use our eyes to see colours.',
        'We use our ears to hear sounds.',
        'We use our nose to smell flowers.',
      ],
      question: 'Which sense helps us smell?',
      options: [
        { id: 'nose', label: 'Our nose' },
        { id: 'eyes', label: 'Our eyes' },
        { id: 'hands', label: 'Our hands' },
      ],
      answer: 'nose',
    },
    {
      id: 'save-water',
      passage: [
        'Riya turns off the tap while brushing her teeth.',
        'She uses a bucket to water the plants.',
        'Her family fixes a leaking pipe in the garden.',
      ],
      question: 'What does Riya do to save water?',
      options: [
        { id: 'tap', label: 'Turn off the tap' },
        { id: 'waste', label: 'Leave taps open' },
        { id: 'flood', label: 'Flood the street' },
      ],
      answer: 'tap',
    },
    {
      id: 'clean-air',
      passage: [
        'Trees give us fresh air to breathe.',
        'Students planted saplings around the school gate.',
        'They promised not to burn dry leaves.',
      ],
      question: 'Why did students plant trees?',
      options: [
        { id: 'air', label: 'For fresh air' },
        { id: 'toys', label: 'To make toys' },
        { id: 'noise', label: 'To make noise' },
      ],
      answer: 'air',
    },
  ];
  for (const entry of passages) {
    const id = `g1-reading-comp-evs-${entry.id}`;
    track(id, 'Read the passage and answer the question.');
    grade1Reading.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reading',
      skill: 'evs-reading',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.L1.2',
      passage: entry.passage,
      question: entry.question,
      options: entry.options,
      answer: entry.answer,
    });
  }

  mergePack('nursery', 'numbers', nurseryNumbers);
  mergePack('nursery', 'games', nurseryGames);
  mergePack('jkg', 'numbers', jkgNumbers);
  mergePack('jkg', 'games', jkgGames);
  mergePack('skg', 'numbers', skgNumbers);
  mergePack('skg', 'reasoning', skgReasoning);
  mergePack('grade1', 'reasoning', grade1Reasoning);
  mergePack('grade1', 'reading', grade1Reading);
}

// ─── Research report gaps (deep-research-report.md P0/P1/P2) ───

function researchReportGaps() {
  const nurseryGames = [];
  const jkgGames = [];
  const jkgReading = [];
  const skgReasoning = [];
  const skgWords = [];
  const grade1Reading = [];
  const grade1Reasoning = [];
  const grade1Math = [];

  // Nursery P1: sorting big/small, long/short (CBSE motor + numeracy foundations)
  const nurserySortSets = [
    {
      id: 'big-small',
      instruction: 'Sort each item into the right box.',
      categories: [{ id: 'big', label: 'Big' }, { id: 'small', label: 'Small' }],
      items: [
        { id: 'elephant', label: 'Elephant', image: '🐘', categoryId: 'big' },
        { id: 'mouse', label: 'Mouse', image: '🐭', categoryId: 'small' },
        { id: 'whale', label: 'Whale', image: '🐋', categoryId: 'big' },
        { id: 'ant', label: 'Ant', image: '🐜', categoryId: 'small' },
      ],
    },
    {
      id: 'long-short',
      instruction: 'Sort each item by length.',
      categories: [{ id: 'long', label: 'Long' }, { id: 'short', label: 'Short' }],
      items: [
        { id: 'snake', label: 'Snake', image: '🐍', categoryId: 'long' },
        { id: 'worm', label: 'Worm', image: '🪱', categoryId: 'short' },
        { id: 'train', label: 'Train', image: '🚂', categoryId: 'long' },
        { id: 'pencil', label: 'Pencil', image: '✏️', categoryId: 'short' },
      ],
    },
  ];
  for (const set of nurserySortSets) {
    const id = `games-research-sort-${set.id}`;
    track(id, set.instruction);
    nurseryGames.push({
      id,
      type: 'SORT_CATEGORY',
      subjectId: 'games',
      skill: 'sort-size',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      categories: set.categories,
      items: set.items,
    });
  }

  const idNurseryMemory = 'games-research-memory-farm';
  track(idNurseryMemory, 'Find the matching pairs.');
  nurseryGames.push({
    id: idNurseryMemory,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'memory-pairs',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idNurseryMemory,
    pairs: [
      { id: 'cow', left: '🐄', right: '🐄' },
      { id: 'pig', left: '🐷', right: '🐷' },
      { id: 'hen', left: '🐔', right: '🐔' },
    ],
  });

  const emotions = [
    { id: 'happy', image: '😊', label: 'Happy', wrong: [{ image: '😢', label: 'Sad' }, { image: '😠', label: 'Angry' }] },
    { id: 'sad', image: '😢', label: 'Sad', wrong: [{ image: '😊', label: 'Happy' }, { image: '😴', label: 'Sleepy' }] },
    { id: 'angry', image: '😠', label: 'Angry', wrong: [{ image: '😊', label: 'Happy' }, { image: '😨', label: 'Scared' }] },
  ];
  for (const emotion of emotions) {
    const id = `games-research-emotion-${emotion.id}`;
    track(id, `Which face looks ${emotion.label.toLowerCase()}?`);
    nurseryGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'emotions',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: emotion.id, label: emotion.label, image: emotion.image },
        ...emotion.wrong.map((entry, index) => ({
          id: `wrong-${index}`,
          label: entry.label,
          image: entry.image,
        })),
      ],
      answer: emotion.id,
    });
  }

  // LKG/JKG P0: categorization sort (animals vs fruits, clothes vs food)
  const jkgSortSets = [
    {
      id: 'animals-fruits',
      categories: [{ id: 'animal', label: 'Animals' }, { id: 'fruit', label: 'Fruits' }],
      items: [
        { id: 'dog', label: 'Dog', image: '🐶', categoryId: 'animal' },
        { id: 'cat', label: 'Cat', image: '🐱', categoryId: 'animal' },
        { id: 'apple', label: 'Apple', image: '🍎', categoryId: 'fruit' },
        { id: 'banana', label: 'Banana', image: '🍌', categoryId: 'fruit' },
      ],
    },
    {
      id: 'clothes-food',
      categories: [{ id: 'clothes', label: 'Clothes' }, { id: 'food', label: 'Food' }],
      items: [
        { id: 'shirt', label: 'Shirt', image: '👕', categoryId: 'clothes' },
        { id: 'hat', label: 'Hat', image: '🎩', categoryId: 'clothes' },
        { id: 'bread', label: 'Bread', image: '🍞', categoryId: 'food' },
        { id: 'milk', label: 'Milk', image: '🥛', categoryId: 'food' },
      ],
    },
  ];
  for (const set of jkgSortSets) {
    const id = `jkg-games-research-sort-${set.id}`;
    track(id, 'Sort each picture into the right group.');
    jkgGames.push({
      id,
      type: 'SORT_CATEGORY',
      subjectId: 'games',
      skill: 'sort-category',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      categories: set.categories,
      items: set.items,
    });
  }

  const jkgOddSets = [
    {
      id: 'animals',
      items: [
        { id: 'dog', label: 'Dog', image: '🐶' },
        { id: 'cat', label: 'Cat', image: '🐱' },
        { id: 'cow', label: 'Cow', image: '🐄' },
        { id: 'apple', label: 'Apple', image: '🍎' },
      ],
      answer: 'apple',
    },
    {
      id: 'vehicles',
      items: [
        { id: 'car', label: 'Car', image: '🚗' },
        { id: 'bus', label: 'Bus', image: '🚌' },
        { id: 'train', label: 'Train', image: '🚆' },
        { id: 'banana', label: 'Banana', image: '🍌' },
      ],
      answer: 'banana',
    },
    {
      id: 'shapes',
      items: [
        { id: 'circle', label: 'Circle', image: '⭕' },
        { id: 'square', label: 'Square', image: '⬜' },
        { id: 'triangle', label: 'Triangle', image: '🔺' },
        { id: 'fish', label: 'Fish', image: '🐟' },
      ],
      answer: 'fish',
    },
    {
      id: 'weather',
      items: [
        { id: 'sun', label: 'Sun', image: '☀️' },
        { id: 'rain', label: 'Rain', image: '🌧️' },
        { id: 'cloud', label: 'Cloud', image: '☁️' },
        { id: 'chair', label: 'Chair', image: '🪑' },
      ],
      answer: 'chair',
    },
  ];
  for (const set of jkgOddSets) {
    const id = `jkg-games-research-odd-${set.id}`;
    track(id, 'Which one does not belong?');
    jkgGames.push({
      id,
      type: 'ODD_ONE_OUT',
      subjectId: 'games',
      skill: 'odd-one-out',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      items: set.items,
      answer: set.answer,
    });
  }

  const idJkgOpposites = 'jkg-games-research-opposites';
  track(idJkgOpposites, 'Match each picture to its opposite.');
  jkgGames.push({
    id: idJkgOpposites,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'opposites',
    ageGroup: 'jkg',
    difficulty: 2,
    instructionKey: idJkgOpposites,
    pairs: [
      { id: 'fast-slow', left: '🏃', right: '🐢' },
      { id: 'big-small', left: '🐘', right: '🐭' },
      { id: 'hot-cold', left: '🔥', right: '❄️' },
      { id: 'up-down', left: '⬆️', right: '⬇️' },
    ],
  });

  const jkgStories = [
    {
      id: 'farm',
      passage: [
        'Old MacDonald had a little farm.',
        'A cow said moo and a dog said woof.',
        'The hen laid eggs in the red barn.',
      ],
      options: [
        { id: 'farm', label: 'A farm with animals' },
        { id: 'beach', label: 'A beach with shells' },
        { id: 'space', label: 'A rocket in space' },
      ],
      answer: 'farm',
    },
    {
      id: 'park',
      passage: [
        'Maya went to the park with her kite.',
        'The wind blew and the kite flew high.',
        'She laughed and ran on the green grass.',
      ],
      options: [
        { id: 'park', label: 'Flying a kite in the park' },
        { id: 'kitchen', label: 'Cooking in the kitchen' },
        { id: 'bed', label: 'Sleeping in bed' },
      ],
      answer: 'park',
    },
    {
      id: 'rain',
      passage: [
        'Dark clouds covered the sky.',
        'Ravi opened his umbrella and walked home.',
        'He splashed in a small puddle and smiled.',
      ],
      options: [
        { id: 'rain', label: 'Walking home in the rain' },
        { id: 'desert', label: 'Riding a camel in the desert' },
        { id: 'snow', label: 'Building a snowman' },
      ],
      answer: 'rain',
    },
  ];
  for (const story of jkgStories) {
    const id = `jkg-reading-research-story-${story.id}`;
    track(id, 'Listen to the story. Which picture matches?');
    jkgReading.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'words',
      skill: 'story-comprehension',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  // UKG/SKG P1/P2: community helpers, measurement, word-picture memory, seasons
  const helpers = [
    { id: 'doctor', tool: '🩺', label: 'Doctor', wrong: [{ image: '🔨', label: 'Hammer' }, { image: '🎸', label: 'Guitar' }] },
    { id: 'teacher', tool: '📚', label: 'Teacher', wrong: [{ image: '🍳', label: 'Pan' }, { image: '⚽', label: 'Ball' }] },
    { id: 'firefighter', tool: '🚒', label: 'Firefighter', wrong: [{ image: '🛒', label: 'Cart' }, { image: '🎹', label: 'Piano' }] },
    { id: 'police', tool: '🚓', label: 'Police officer', wrong: [{ image: '🎂', label: 'Cake' }, { image: '🧸', label: 'Teddy bear' }] },
  ];
  for (const helper of helpers) {
    const id = `skg-reasoning-research-helper-${helper.id}`;
    track(id, `Who uses a ${helper.tool === '🩺' ? 'stethoscope' : helper.tool === '📚' ? 'book' : helper.tool === '🚒' ? 'fire truck' : 'police car'}?`);
    skgReasoning.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'reasoning',
      skill: 'community-helpers',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: helper.id, label: helper.label, image: helper.tool },
        ...helper.wrong.map((entry, index) => ({
          id: `wrong-${index}`,
          label: entry.label,
          image: entry.image,
        })),
      ],
      answer: helper.id,
    });
  }

  const idMeasure = 'skg-reasoning-research-measure-length';
  track(idMeasure, 'Tap the items from shortest to longest.');
  skgReasoning.push({
    id: idMeasure,
    type: 'SEQUENCE_ORDER',
    subjectId: 'reasoning',
    skill: 'measurement-length',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idMeasure,
    items: [
      { id: 'eraser', label: 'Eraser', image: '🧽' },
      { id: 'pencil', label: 'Pencil', image: '✏️' },
      { id: 'ruler', label: 'Ruler', image: '📏' },
      { id: 'broom', label: 'Broom', image: '🧹' },
    ],
  });

  const idSeasons = 'skg-reasoning-research-seasons-order';
  track(idSeasons, 'Tap the seasons in order through the year.');
  skgReasoning.push({
    id: idSeasons,
    type: 'SEQUENCE_ORDER',
    subjectId: 'reasoning',
    skill: 'evs-seasons-order',
    ageGroup: 'skg',
    difficulty: 3,
    instructionKey: idSeasons,
    items: [
      { id: 'spring', label: 'Spring', image: '🌸' },
      { id: 'summer', label: 'Summer', image: '☀️' },
      { id: 'rainy', label: 'Rainy season', image: '🌧️' },
      { id: 'winter', label: 'Winter', image: '❄️' },
    ],
  });

  const wordMemory = [
    { word: 'SUN', image: '☀️', label: 'Sun' },
    { word: 'MOON', image: '🌙', label: 'Moon' },
    { word: 'STAR', image: '⭐', label: 'Star' },
    { word: 'RAIN', image: '🌧️', label: 'Rain' },
  ];
  for (const entry of wordMemory) {
    const id = `skg-words-research-memory-${entry.word.toLowerCase()}`;
    track(id, `Match the word "${entry.word}" to its picture.`);
    skgWords.push({
      id,
      type: 'MATCHING',
      subjectId: 'words',
      skill: 'word-picture-memory',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      pairs: [{ id: entry.word.toLowerCase(), left: entry.word, right: entry.image }],
    });
  }

  // Class 1 P1: sight words (research report: Sight-word Bingo → tap-the-word)
  const sightWords = ['I', 'you', 'is', 'a', 'the', 'and', 'my', 'we', 'he', 'she'];
  for (const word of sightWords) {
    const id = `g1-reading-research-sight-${word.toLowerCase()}`;
    const pool = sightWords.filter((entry) => entry !== word);
    track(id, `Tap the word "${word}".`);
    grade1Reading.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'reading',
      skill: 'sight-words',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.L1.1',
      options: [
        { id: word.toLowerCase(), label: word },
        { id: 'wrong-0', label: pool[0] },
        { id: 'wrong-1', label: pool[Math.floor(pool.length / 2)] },
      ],
      answer: word.toLowerCase(),
    });
  }

  // Class 1 P2 / Class 2 P1: science discovery, word problems, grammar, synonyms, food chain
  const scienceNeeds = [
    {
      id: 'plant-needs',
      question: 'What do plants need to grow?',
      options: [
        { id: 'sun-water', label: 'Sun and water', image: '☀️💧' },
        { id: 'toys', label: 'Toys', image: '🧸' },
        { id: 'ice', label: 'Only ice', image: '🧊' },
      ],
      answer: 'sun-water',
    },
    {
      id: 'plant-air',
      question: 'Plants also need fresh air. Which picture shows that?',
      options: [
        { id: 'tree', label: 'A tree in fresh air', image: '🌳' },
        { id: 'box', label: 'A closed box', image: '📦' },
        { id: 'fire', label: 'Smoke and fire', image: '🔥' },
      ],
      answer: 'tree',
    },
  ];
  for (const item of scienceNeeds) {
    const id = `g1-reasoning-research-science-${item.id}`;
    track(id, item.question);
    grade1Reasoning.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'reasoning',
      skill: 'evs-science-basics',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.R1.2',
      options: item.options,
      answer: item.answer,
    });
  }

  const wordProblems = [
    {
      id: 'apples',
      passage: ['Ria has 5 apples.', 'Her friend gives her 3 more apples.', 'How many apples does Ria have now?'],
      options: [{ id: '8', label: '8 apples' }, { id: '6', label: '6 apples' }, { id: '9', label: '9 apples' }],
      answer: '8',
    },
    {
      id: 'balloons',
      passage: ['Sam had 10 balloons.', '2 balloons flew away.', 'How many balloons are left?'],
      options: [{ id: '8', label: '8 balloons' }, { id: '10', label: '10 balloons' }, { id: '12', label: '12 balloons' }],
      answer: '8',
    },
    {
      id: 'candies',
      passage: ['Meera bought 7 candies.', 'She ate 2 candies.', 'How many candies are left?'],
      options: [{ id: '5', label: '5 candies' }, { id: '7', label: '7 candies' }, { id: '9', label: '9 candies' }],
      answer: '5',
    },
    {
      id: 'birds',
      passage: ['There were 4 birds on a tree.', '3 more birds came and sat on the tree.', 'How many birds are on the tree now?'],
      options: [{ id: '7', label: '7 birds' }, { id: '6', label: '6 birds' }, { id: '5', label: '5 birds' }],
      answer: '7',
    },
  ];
  for (const problem of wordProblems) {
    const id = `g1-reading-research-word-problem-${problem.id}`;
    track(id, 'Read the story. What is the answer?');
    grade1Reading.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reading',
      skill: 'word-problems',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.N1.2',
      passage: problem.passage,
      options: problem.options,
      answer: problem.answer,
    });
  }

  const grammarOdd = [
    {
      id: 'action-word',
      items: [
        { id: 'run', label: 'Run', image: '🏃' },
        { id: 'cat', label: 'Cat', image: '🐱' },
        { id: 'book', label: 'Book', image: '📚' },
        { id: 'tree', label: 'Tree', image: '🌳' },
      ],
      answer: 'run',
    },
    {
      id: 'noun-not-verb',
      items: [
        { id: 'jump', label: 'Jump', image: '🦘' },
        { id: 'ball', label: 'Ball', image: '⚽' },
        { id: 'eat', label: 'Eat', image: '🍽️' },
        { id: 'swim', label: 'Swim', image: '🏊' },
      ],
      answer: 'ball',
    },
  ];
  for (const item of grammarOdd) {
    const id = `g1-reading-research-grammar-${item.id}`;
    track(id, 'Which word is not an action word?');
    grade1Reading.push({
      id,
      type: 'ODD_ONE_OUT',
      subjectId: 'reading',
      skill: 'grammar-basics',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.L1.3',
      items: item.items,
      answer: item.answer,
    });
  }

  const idBodyMatch = 'g1-reasoning-research-body-functions';
  track(idBodyMatch, 'Match each body part to what it helps us do.');
  grade1Reasoning.push({
    id: idBodyMatch,
    type: 'MATCHING',
    subjectId: 'reasoning',
    skill: 'body-functions',
    ageGroup: 'grade1',
    difficulty: 2,
    instructionKey: idBodyMatch,
    outcomeCode: 'FS.R1.2',
    pairs: [
      { id: 'eyes', left: '👀', right: 'See' },
      { id: 'ears', left: '👂', right: 'Hear' },
      { id: 'nose', left: '👃', right: 'Smell' },
      { id: 'hands', left: '✋', right: 'Touch and hold' },
    ],
  });

  const synonyms = [
    { id: 'hot-warm', left: 'Hot', right: 'Warm' },
    { id: 'big-large', left: 'Big', right: 'Large' },
    { id: 'happy-glad', left: 'Happy', right: 'Glad' },
  ];
  for (const pair of synonyms) {
    const id = `g1-reading-research-synonym-${pair.id}`;
    track(id, 'Match words that mean almost the same.');
    grade1Reading.push({
      id,
      type: 'MATCHING',
      subjectId: 'reading',
      skill: 'synonyms',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.L1.3',
      pairs: [{ id: pair.id, left: pair.left, right: pair.right }],
    });
  }

  const idFoodChain = 'g1-reasoning-research-food-chain';
  track(idFoodChain, 'Tap the pictures in food chain order.');
  grade1Reasoning.push({
    id: idFoodChain,
    type: 'SEQUENCE_ORDER',
    subjectId: 'reasoning',
    skill: 'evs-food-chain',
    ageGroup: 'grade1',
    difficulty: 3,
    instructionKey: idFoodChain,
    outcomeCode: 'FS.R1.2',
    items: [
      { id: 'grass', label: 'Grass', image: '🌿' },
      { id: 'rabbit', label: 'Rabbit', image: '🐰' },
      { id: 'fox', label: 'Fox', image: '🦊' },
    ],
  });

  // Class 1 P0: ten-frame / make-10 puzzles (research report Number Puzzle)
  for (let left = 1; left <= 9; left += 1) {
    const id = `g1-math-research-ten-frame-${left}`;
    track(id, 'How many more to make 10?');
    grade1Math.push({
      id,
      type: 'ADDITION',
      subjectId: 'math',
      skill: 'ten-frame',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.N1.2',
      mode: 'missing-addend',
      leftCount: left,
      sum: 10,
      itemEmoji: '🔵',
    });
  }

  mergePack('nursery', 'games', nurseryGames);
  mergePack('jkg', 'games', jkgGames);
  mergePack('jkg', 'words', jkgReading);
  mergePack('skg', 'reasoning', skgReasoning);
  mergePack('skg', 'words', skgWords);
  mergePack('grade1', 'reading', grade1Reading);
  mergePack('grade1', 'reasoning', grade1Reasoning);
  mergePack('grade1', 'math', grade1Math);
}

// ─── Curriculum depth gaps (deep-research-report.md P0/P1 sprint) ───

function curriculumDepthGaps() {
  const nurseryShapes = [];
  const nurseryGames = [];
  const nurseryNumbers = [];
  const jkgPhonics = [];
  const jkgMath = [];
  const jkgGames = [];
  const jkgPatterns = [];
  const jkgWords = [];
  const skgPhonics = [];
  const skgWords = [];
  const skgReasoning = [];
  const skgMath = [];
  const skgMoney = [];
  const grade1Reading = [];
  const grade1Reasoning = [];
  const grade1Math = [];
  const grade1Money = [];

  // ── Nursery: spatial + measurement + subitizing + SEL ──
  const idShapeMatch = 'shapes-depth-match-same';
  track(idShapeMatch, 'Match each shape to the same shape.');
  nurseryShapes.push({
    id: idShapeMatch,
    type: 'MATCHING',
    subjectId: 'shapes',
    skill: 'shape-matching',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idShapeMatch,
    pairs: [
      { id: 'circle', left: '⭕', right: '⭕' },
      { id: 'square', left: '⬜', right: '⬜' },
      { id: 'triangle', left: '🔺', right: '🔺' },
    ],
  });

  const idShapeSort = 'shapes-depth-sort-types';
  track(idShapeSort, 'Sort each shape into the right group.');
  nurseryShapes.push({
    id: idShapeSort,
    type: 'SORT_CATEGORY',
    subjectId: 'shapes',
    skill: 'shape-sorting',
    ageGroup: 'nursery',
    difficulty: 2,
    instructionKey: idShapeSort,
    categories: [{ id: 'round', label: 'Round' }, { id: 'pointy', label: 'Pointy' }],
    items: [
      { id: 'circle', label: 'Circle', image: '⭕', categoryId: 'round' },
      { id: 'oval', label: 'Oval', image: '🥚', categoryId: 'round' },
      { id: 'triangle', label: 'Triangle', image: '🔺', categoryId: 'pointy' },
      { id: 'star', label: 'Star', image: '⭐', categoryId: 'pointy' },
    ],
  });

  const positions = [
    { id: 'up-down', question: 'Which ball is UP?', correct: { id: 'up', label: 'Up', image: '🔴⬆️' }, wrong: [{ id: 'down', label: 'Down', image: '🔵⬇️' }, { id: 'side', label: 'Side', image: '🟢➡️' }] },
    { id: 'in-out', question: 'Which cat is IN the box?', correct: { id: 'in', label: 'In the box', image: '📦🐱' }, wrong: [{ id: 'out', label: 'Out of box', image: '🐱📦' }, { id: 'far', label: 'Far away', image: '🐱💨' }] },
  ];
  for (const pos of positions) {
    const id = `games-depth-spatial-${pos.id}`;
    track(id, pos.question);
    nurseryGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'spatial-position',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [pos.correct, ...pos.wrong],
      answer: pos.correct.id,
    });
  }

  const measureSorts = [
    {
      id: 'tall-short',
      categories: [{ id: 'tall', label: 'Tall' }, { id: 'short', label: 'Short' }],
      items: [
        { id: 'giraffe', label: 'Giraffe', image: '🦒', categoryId: 'tall' },
        { id: 'tree', label: 'Tree', image: '🌳', categoryId: 'tall' },
        { id: 'flower', label: 'Flower', image: '🌸', categoryId: 'short' },
        { id: 'mushroom', label: 'Mushroom', image: '🍄', categoryId: 'short' },
      ],
    },
    {
      id: 'heavy-light',
      categories: [{ id: 'heavy', label: 'Heavy' }, { id: 'light', label: 'Light' }],
      items: [
        { id: 'rock', label: 'Rock', image: '🪨', categoryId: 'heavy' },
        { id: 'elephant', label: 'Elephant', image: '🐘', categoryId: 'heavy' },
        { id: 'feather', label: 'Feather', image: '🪶', categoryId: 'light' },
        { id: 'balloon', label: 'Balloon', image: '🎈', categoryId: 'light' },
      ],
    },
    {
      id: 'full-empty',
      categories: [{ id: 'full', label: 'Full' }, { id: 'empty', label: 'Empty' }],
      items: [
        { id: 'full-cup', label: 'Full cup', image: '🥤', categoryId: 'full' },
        { id: 'full-basket', label: 'Full basket', image: '🧺', categoryId: 'full' },
        { id: 'empty-box', label: 'Empty box', image: '📦', categoryId: 'empty' },
        { id: 'empty-bottle', label: 'Empty bottle', image: '🍾', categoryId: 'empty' },
      ],
    },
  ];
  for (const set of measureSorts) {
    const id = `games-depth-measure-${set.id}`;
    track(id, 'Sort each item into the right group.');
    nurseryGames.push({
      id,
      type: 'SORT_CATEGORY',
      subjectId: 'games',
      skill: 'measurement-compare',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      categories: set.categories,
      items: set.items,
    });
  }

  const dotPatterns = [
    { id: '1', dots: '⚫', count: '1' },
    { id: '2', dots: '⚫⚫', count: '2' },
    { id: '3', dots: '⚫\n⚫⚫', count: '3' },
    { id: '4', dots: '⚫⚫\n⚫⚫', count: '4' },
    { id: '5', dots: '⚫⚫\n⚫⚫⚫', count: '5' },
  ];
  for (const pattern of dotPatterns) {
    const id = `numbers-depth-subitize-${pattern.id}`;
    track(id, 'How many dots do you see?');
    nurseryNumbers.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'numbers',
      skill: 'subitizing',
      ageGroup: 'nursery',
      difficulty: pattern.id <= '3' ? 1 : 2,
      instructionKey: id,
      options: [
        { id: pattern.count, label: pattern.count, image: pattern.dots.replace('\n', '') },
        { id: 'wrong-0', label: String(Number(pattern.count) + 1 > 5 ? 1 : Number(pattern.count) + 1), image: '❓' },
        { id: 'wrong-1', label: String(Number(pattern.count) - 1 <= 0 ? 5 : Number(pattern.count) - 1), image: '❔' },
      ],
      answer: pattern.count,
    });
  }

  const selNursery = [
    { id: 'sharing', question: 'Which picture shows sharing?', correct: { id: 'share', label: 'Sharing toys', image: '🧸🤝' }, wrong: [{ id: 'grab', label: 'Grabbing toys', image: '🧸💢' }, { id: 'hide', label: 'Hiding toys', image: '🧸🙈' }] },
    { id: 'help', question: 'Who needs help carrying books?', correct: { id: 'heavy', label: 'Heavy bag', image: '🎒😓' }, wrong: [{ id: 'light', label: 'Light bag', image: '🎒😊' }, { id: 'empty', label: 'No bag', image: '🚶' }] },
  ];
  for (const item of selNursery) {
    const id = `games-depth-sel-${item.id}`;
    track(id, item.question);
    nurseryGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'sel-social',
      ageGroup: 'nursery',
      difficulty: 2,
      instructionKey: id,
      options: [item.correct, ...item.wrong],
      answer: item.correct.id,
    });
  }

  // ── JKG: phonics depth + number bonds + spatial + word gaps ──
  const endingSounds = [
    { word: 'cat', end: 't', wrong: ['s', 'm'] },
    { word: 'dog', end: 'g', wrong: ['t', 'p'] },
    { word: 'sun', end: 'n', wrong: ['t', 'k'] },
    { word: 'pen', end: 'n', wrong: ['t', 's'] },
    { word: 'cup', end: 'p', wrong: ['t', 'n'] },
    { word: 'bed', end: 'd', wrong: ['t', 'g'] },
    { word: 'fish', end: 'h', wrong: ['t', 's'] },
    { word: 'book', end: 'k', wrong: ['t', 'p'] },
  ];
  for (const entry of endingSounds) {
    const id = `jkg-phonics-depth-end-${entry.word}`;
    track(id, `What sound is at the end of "${entry.word}"?`);
    jkgPhonics.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'phonics',
      skill: 'ending-sounds',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: entry.end, label: `/${entry.end}/` },
        ...entry.wrong.map((sound, index) => ({ id: `wrong-${index}`, label: `/${sound}/` })),
      ],
      answer: entry.end,
    });
  }

  const middleSounds = [
    { word: 'cat', middle: 'a', wrong: ['o', 'e'] },
    { word: 'dog', middle: 'o', wrong: ['a', 'i'] },
    { word: 'sun', middle: 'u', wrong: ['a', 'o'] },
    { word: 'pen', middle: 'e', wrong: ['a', 'i'] },
    { word: 'big', middle: 'i', wrong: ['a', 'o'] },
  ];
  for (const entry of middleSounds) {
    const id = `jkg-phonics-depth-middle-${entry.word}`;
    track(id, `What sound is in the middle of "${entry.word}"?`);
    jkgPhonics.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'phonics',
      skill: 'middle-sounds',
      ageGroup: 'jkg',
      difficulty: 3,
      instructionKey: id,
      options: [
        { id: entry.middle, label: `/${entry.middle}/` },
        ...entry.wrong.map((sound, index) => ({ id: `wrong-${index}`, label: `/${sound}/` })),
      ],
      answer: entry.middle,
    });
  }

  for (let left = 1; left <= 4; left += 1) {
    for (const sum of [5, 10]) {
      const id = `jkg-math-depth-bond-${sum}-${left}`;
      track(id, `How many more to make ${sum}?`);
      jkgMath.push({
        id,
        type: 'ADDITION',
        subjectId: 'math',
        skill: 'number-bonds',
        ageGroup: 'jkg',
        difficulty: sum === 5 ? 2 : 3,
        instructionKey: id,
        mode: 'missing-addend',
        leftCount: left,
        sum,
        itemEmoji: sum === 5 ? '🟢' : '🔵',
      });
    }
  }

  const jkgSpatial = [
    { id: 'above', question: 'Which bird is ABOVE the tree?', correct: { id: 'above', label: 'Above', image: '🐦🌳' }, wrong: [{ id: 'below', label: 'Below', image: '🌳🐦' }, { id: 'beside', label: 'Beside', image: '🌳🐦➡️' }] },
    { id: 'below', question: 'Which fish is BELOW the boat?', correct: { id: 'below', label: 'Below', image: '⛵\n🐟' }, wrong: [{ id: 'above', label: 'Above', image: '🐟⛵' }, { id: 'inside', label: 'Inside', image: '⛵🐟' }] },
    { id: 'left', question: 'Which star is on the LEFT?', correct: { id: 'left', label: 'Left star', image: '⭐⬜' }, wrong: [{ id: 'right', label: 'Right star', image: '⬜⭐' }, { id: 'middle', label: 'Middle', image: '⬜⭐⬜' }] },
    { id: 'right', question: 'Which apple is on the RIGHT?', correct: { id: 'right', label: 'Right apple', image: '🍌🍎' }, wrong: [{ id: 'left', label: 'Left apple', image: '🍎🍌' }, { id: 'both', label: 'Both sides', image: '🍎🍎' }] },
  ];
  for (const item of jkgSpatial) {
    const id = `jkg-games-depth-spatial-${item.id}`;
    track(id, item.question);
    jkgGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'spatial-language',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { ...item.correct, image: item.correct.image.replace('\n', '') },
        ...item.wrong.map((entry, index) => ({ id: entry.id ?? `wrong-${index}`, label: entry.label, image: entry.image.replace('\n', '') })),
      ],
      answer: item.correct.id,
    });
  }

  const jkgSpatialPositions = [
    { id: 'inside-box', question: 'Where is the ball?', correct: 'inside', wrong: ['outside', 'beside'], image: '⚽📦' },
    { id: 'outside-box', question: 'Where is the cat?', correct: 'outside', wrong: ['inside', 'under'], image: '🐱📦' },
    { id: 'under-table', question: 'Where are the shoes?', correct: 'under', wrong: ['on', 'beside'], image: '👟🪑' },
    { id: 'between-blocks', question: 'Where is the teddy?', correct: 'between', wrong: ['beside', 'behind'], image: '🧱🧸🧱' },
    { id: 'beside-tree', question: 'Where is the child?', correct: 'beside', wrong: ['behind', 'between'], image: '🧒🌳' },
    { id: 'on-table', question: 'Where is the book?', correct: 'on', wrong: ['under', 'inside'], image: '📚🪑' },
  ];
  for (const item of jkgSpatialPositions) {
    const id = `jkg-games-depth-position-${item.id}`;
    track(id, item.question);
    jkgGames.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'games',
      skill: 'spatial-language',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: item.correct, label: item.correct },
        ...item.wrong.map((label, index) => ({ id: `wrong-${index}`, label })),
      ],
      answer: item.correct,
    });
  }

  const jkgSpatialMatchId = 'jkg-games-depth-position-match';
  track(jkgSpatialMatchId, 'Match each position word to the picture.');
  jkgGames.push({
    id: jkgSpatialMatchId,
    type: 'MATCHING',
    subjectId: 'games',
    skill: 'spatial-language',
    ageGroup: 'jkg',
    difficulty: 3,
    instructionKey: jkgSpatialMatchId,
    pairs: [
      { id: 'inside', left: 'Inside', right: '🐱📦' },
      { id: 'under', left: 'Under', right: '📚🪑' },
      { id: 'between', left: 'Between', right: '🧱🧸🧱' },
      { id: 'beside', left: 'Beside', right: '🧒🌳' },
    ],
  });

  const cvcGaps = [
    { word: 'CAT', missing: 'A', tiles: ['C', 'A', 'T', 'B', 'R'] },
    { word: 'DOG', missing: 'O', tiles: ['D', 'O', 'G', 'P', 'L'] },
    { word: 'HAT', missing: 'A', tiles: ['H', 'A', 'T', 'C', 'P'] },
    { word: 'PEN', missing: 'E', tiles: ['P', 'E', 'N', 'T', 'L'] },
    { word: 'BUS', missing: 'U', tiles: ['B', 'U', 'S', 'D', 'G'] },
  ];
  for (const entry of cvcGaps) {
    const id = `jkg-words-depth-spell-${entry.word.toLowerCase()}`;
    track(id, `Build the word ${entry.word}.`);
    jkgWords.push({
      id,
      type: 'WORD_BUILD',
      subjectId: 'words',
      skill: 'cvc-spelling',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      word: entry.word,
      tiles: entry.tiles,
    });
  }

  const idShapePattern = 'jkg-patterns-depth-shape-ab';
  track(idShapePattern, 'What shape comes next?');
  jkgPatterns.push({
    id: idShapePattern,
    type: 'PATTERN_COMPLETE',
    subjectId: 'patterns',
    skill: 'shape-patterns',
    ageGroup: 'jkg',
    difficulty: 2,
    instructionKey: idShapePattern,
    items: ['⭕', '⬜', '⭕', '?'],
    options: [{ id: 'sq', label: '⬜' }, { id: 'circ', label: '⭕' }, { id: 'tri', label: '🔺' }],
    answer: 'sq',
  });

  const jkgSel = [
    { id: 'turns', question: 'Which picture shows taking turns?', correct: { id: 'turns', label: 'Taking turns', image: '🎠🤝' }, wrong: [{ id: 'push', label: 'Pushing', image: '🎠💢' }, { id: 'alone', label: 'Playing alone', image: '🎠🙈' }] },
    { id: 'please', question: 'Which child is being polite?', correct: { id: 'please', label: 'Saying please', image: '🙏😊' }, wrong: [{ id: 'rude', label: 'Being rude', image: '😠📣' }, { id: 'ignore', label: 'Ignoring', image: '🙄' }] },
  ];
  for (const item of jkgSel) {
    const id = `jkg-games-depth-sel-${item.id}`;
    track(id, item.question);
    jkgGames.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'games',
      skill: 'sel-friendship',
      ageGroup: 'jkg',
      difficulty: 2,
      instructionKey: id,
      options: [item.correct, ...item.wrong],
      answer: item.correct.id,
    });
  }

  // ── SKG: phonics segmentation, sentences, measurement, money shop ──
  const segmentWords = [
    { word: 'cat', count: '3', wrong: ['2', '4'] },
    { word: 'dog', count: '3', wrong: ['2', '4'] },
    { word: 'ship', count: '3', wrong: ['2', '4'] },
    { word: 'frog', count: '4', wrong: ['3', '5'] },
  ];
  for (const entry of segmentWords) {
    const id = `skg-phonics-depth-segment-${entry.word}`;
    track(id, `How many sounds are in "${entry.word}"?`);
    skgPhonics.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'phonics',
      skill: 'cvc-segmentation',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: entry.count, label: entry.count },
        ...entry.wrong.map((value, index) => ({ id: `wrong-${index}`, label: value })),
      ],
      answer: entry.count,
    });
  }

  const vowelPairs = [
    { word: 'cap', type: 'short', wrong: ['long', 'silent'] },
    { word: 'cake', type: 'long', wrong: ['short', 'silent'] },
    { word: 'pin', type: 'short', wrong: ['long', 'silent'] },
    { word: 'pipe', type: 'long', wrong: ['short', 'silent'] },
  ];
  for (const entry of vowelPairs) {
    const id = `skg-phonics-depth-vowel-${entry.word}`;
    track(id, `Is the vowel sound in "${entry.word}" short or long?`);
    skgPhonics.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'phonics',
      skill: 'vowel-sounds',
      ageGroup: 'skg',
      difficulty: 3,
      instructionKey: id,
      options: [
        { id: entry.type, label: entry.type.charAt(0).toUpperCase() + entry.type.slice(1) },
        ...entry.wrong.map((value, index) => ({ id: `wrong-${index}`, label: value.charAt(0).toUpperCase() + value.slice(1) })),
      ],
      answer: entry.type,
    });
  }

  const sentences = [
    { id: 'cat-mat', items: [{ id: 'the', label: 'The', image: '📝' }, { id: 'cat', label: 'cat', image: '🐱' }, { id: 'is', label: 'is', image: '📝' }, { id: 'on', label: 'on', image: '📝' }, { id: 'mat', label: 'the mat', image: '🟫' }] },
    { id: 'sun-hot', items: [{ id: 'the', label: 'The', image: '📝' }, { id: 'sun', label: 'sun', image: '☀️' }, { id: 'is', label: 'is', image: '📝' }, { id: 'hot', label: 'hot', image: '🔥' }] },
    { id: 'i-like', items: [{ id: 'i', label: 'I', image: '📝' }, { id: 'like', label: 'like', image: '💚' }, { id: 'my', label: 'my', image: '📝' }, { id: 'book', label: 'book', image: '📚' }] },
  ];
  for (const sentence of sentences) {
    const id = `skg-words-depth-sentence-${sentence.id}`;
    track(id, 'Put the words in the right order.');
    skgWords.push({
      id,
      type: 'SEQUENCE_ORDER',
      subjectId: 'words',
      skill: 'sentence-order',
      ageGroup: 'skg',
      difficulty: 3,
      instructionKey: id,
      items: sentence.items,
    });
  }

  const idWeight = 'skg-reasoning-depth-measure-weight';
  track(idWeight, 'Sort by weight.');
  skgReasoning.push({
    id: idWeight,
    type: 'SORT_CATEGORY',
    subjectId: 'reasoning',
    skill: 'measurement-weight',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idWeight,
    categories: [{ id: 'heavy', label: 'Heavy' }, { id: 'light', label: 'Light' }],
    items: [
      { id: 'iron', label: 'Iron', image: '🏋️', categoryId: 'heavy' },
      { id: 'truck', label: 'Truck', image: '🚚', categoryId: 'heavy' },
      { id: 'leaf', label: 'Leaf', image: '🍃', categoryId: 'light' },
      { id: 'paper', label: 'Paper', image: '📄', categoryId: 'light' },
    ],
  });

  const idCapacity = 'skg-reasoning-depth-measure-capacity';
  track(idCapacity, 'Which holds more?');
  skgReasoning.push({
    id: idCapacity,
    type: 'SORT_CATEGORY',
    subjectId: 'reasoning',
    skill: 'measurement-capacity',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idCapacity,
    categories: [{ id: 'more', label: 'Holds more' }, { id: 'less', label: 'Holds less' }],
    items: [
      { id: 'bucket', label: 'Bucket', image: '🪣', categoryId: 'more' },
      { id: 'bathtub', label: 'Bathtub', image: '🛁', categoryId: 'more' },
      { id: 'cup', label: 'Cup', image: '☕', categoryId: 'less' },
      { id: 'spoon', label: 'Spoon', image: '🥄', categoryId: 'less' },
    ],
  });

  const skgMeasurementActivities = [
    {
      skill: 'measurement-length',
      id: 'longer-pencil',
      type: 'IMAGE_CHOICE',
      instruction: 'Which object is longer?',
      answer: 'ruler',
      options: [
        { id: 'ruler', label: 'Ruler', image: '📏' },
        { id: 'crayon', label: 'Crayon', image: '🖍️' },
        { id: 'eraser', label: 'Eraser', image: '🧽' },
      ],
    },
    {
      skill: 'measurement-length',
      id: 'length-blocks',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A book is 6 blocks long. A pencil is 4 blocks long. Which is longer?',
      answer: 'book',
      options: [{ id: 'book', label: 'Book' }, { id: 'pencil', label: 'Pencil' }, { id: 'same', label: 'They are the same' }],
    },
    {
      skill: 'measurement-length',
      id: 'length-order',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the objects in order from shortest to longest.',
      items: [
        { id: 'short', label: '2 blocks long', image: '🖍️' },
        { id: 'medium', label: '4 blocks long', image: '✏️' },
        { id: 'long', label: '6 blocks long', image: '📏' },
      ],
    },
    {
      skill: 'measurement-length',
      id: 'measure-book',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A book is as long as 5 same-size blocks. How long is the book?',
      answer: '5',
      options: [{ id: '4', label: '4 blocks' }, { id: '5', label: '5 blocks' }, { id: '6', label: '6 blocks' }],
    },
    {
      skill: 'measurement-weight',
      id: 'heavier-rock',
      type: 'IMAGE_CHOICE',
      instruction: 'Which object is heavier?',
      answer: 'rock',
      options: [
        { id: 'rock', label: 'Rock', image: '🪨' },
        { id: 'feather', label: 'Feather', image: '🪶' },
        { id: 'leaf', label: 'Leaf', image: '🍃' },
      ],
    },
    {
      skill: 'measurement-weight',
      id: 'weight-cubes',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A toy weighs 3 cubes. A book weighs 5 cubes. Which is heavier?',
      answer: 'book',
      options: [{ id: 'toy', label: 'Toy' }, { id: 'book', label: 'Book' }, { id: 'same', label: 'They weigh the same' }],
    },
    {
      skill: 'measurement-weight',
      id: 'weight-order',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the objects in order from lightest to heaviest.',
      items: [
        { id: 'feather', label: '1 cube', image: '🪶' },
        { id: 'apple', label: '3 cubes', image: '🍎' },
        { id: 'book', label: '5 cubes', image: '📚' },
      ],
    },
    {
      skill: 'measurement-weight',
      id: 'lighter-choice',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A ball weighs 2 cubes. A bag weighs 6 cubes. Which is lighter?',
      answer: 'ball',
      options: [{ id: 'ball', label: 'Ball' }, { id: 'bag', label: 'Bag' }, { id: 'same', label: 'They weigh the same' }],
    },
    {
      skill: 'measurement-capacity',
      id: 'holds-most',
      type: 'IMAGE_CHOICE',
      instruction: 'Which container holds the most?',
      answer: 'bucket',
      options: [
        { id: 'bucket', label: 'Bucket', image: '🪣' },
        { id: 'cup', label: 'Cup', image: '🥤' },
        { id: 'spoon', label: 'Spoon', image: '🥄' },
      ],
    },
    {
      skill: 'measurement-capacity',
      id: 'capacity-cups',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A jug holds 8 cups. A bottle holds 5 cups. Which holds more?',
      answer: 'jug',
      options: [{ id: 'jug', label: 'Jug' }, { id: 'bottle', label: 'Bottle' }, { id: 'same', label: 'They hold the same' }],
    },
    {
      skill: 'measurement-capacity',
      id: 'capacity-order',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the containers in order from holding the least to holding the most.',
      items: [
        { id: 'spoon', label: '1 cup', image: '🥄' },
        { id: 'cup', label: '4 cups', image: '🥤' },
        { id: 'jug', label: '8 cups', image: '🫖' },
      ],
    },
    {
      skill: 'measurement-capacity',
      id: 'fill-container',
      type: 'MULTIPLE_CHOICE',
      instruction: 'A jar holds 6 cups of water. How many cups fill the jar?',
      answer: '6',
      options: [{ id: '4', label: '4 cups' }, { id: '6', label: '6 cups' }, { id: '8', label: '8 cups' }],
    },
  ];
  for (const item of skgMeasurementActivities) {
    const id = `skg-reasoning-depth-${item.skill}-${item.id}`;
    track(id, item.instruction);
    skgReasoning.push({
      id,
      type: item.type,
      subjectId: 'reasoning',
      skill: item.skill,
      ageGroup: 'skg',
      difficulty: item.type === 'SEQUENCE_ORDER' ? 3 : 2,
      instructionKey: id,
      ...(item.options ? { options: item.options, answer: item.answer } : { items: item.items }),
    });
  }

  const shopItems = [
    { budget: 5, items: [{ id: 'apple', label: 'Apple ₹3', price: 3, image: '🍎' }, { id: 'banana', label: 'Banana ₹5', price: 5, image: '🍌' }, { id: 'balloon', label: 'Balloon ₹8', price: 8, image: '🎈' }], answer: 'apple' },
    { budget: 5, items: [{ id: 'banana', label: 'Banana ₹5', price: 5, image: '🍌' }, { id: 'toy', label: 'Toy ₹10', price: 10, image: '🧸' }, { id: 'candy', label: 'Candy ₹2', price: 2, image: '🍬' }], answer: 'banana' },
    { budget: 10, items: [{ id: 'book', label: 'Book ₹7', price: 7, image: '📚' }, { id: 'pen', label: 'Pen ₹12', price: 12, image: '🖊️' }, { id: 'eraser', label: 'Eraser ₹4', price: 4, image: '🧽' }], answer: 'book' },
  ];
  for (const shop of shopItems) {
    const id = `skg-money-depth-shop-${shop.budget}`;
    track(id, `You have ₹${shop.budget}. Which item can you buy?`);
    skgMoney.push({
      id,
      type: 'IMAGE_CHOICE',
      subjectId: 'money',
      skill: 'money-shopping',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: shop.items.map((item) => ({ id: item.id, label: item.label, image: item.image })),
      answer: shop.answer,
    });
  }

  for (const n of [2, 4, 6, 8, 10, 12]) {
    const kind = n % 2 === 0 ? 'even' : 'odd';
    const id = `skg-math-depth-parity-${n}`;
    track(id, `Is ${n} odd or even?`);
    skgMath.push({
      id,
      type: 'MULTIPLE_CHOICE',
      subjectId: 'math',
      skill: 'odd-even',
      ageGroup: 'skg',
      difficulty: 2,
      instructionKey: id,
      options: [
        { id: kind, label: kind.charAt(0).toUpperCase() + kind.slice(1) },
        { id: kind === 'even' ? 'odd' : 'even', label: kind === 'even' ? 'Odd' : 'Even' },
        { id: 'both', label: 'Both' },
      ],
      answer: kind,
    });
  }

  const idSkgSel = 'skg-reasoning-depth-sel-patience';
  track(idSkgSel, 'Read the story. What is the kind thing to do?');
  skgReasoning.push({
    id: idSkgSel,
    type: 'READ_COMPREHEND',
    subjectId: 'reasoning',
    skill: 'sel-patience',
    ageGroup: 'skg',
    difficulty: 2,
    instructionKey: idSkgSel,
    passage: [
      'Amit waited in line for the slide.',
      'Another child tried to cut in front.',
      'Amit took a deep breath and asked politely.',
    ],
    options: [
      { id: 'wait', label: 'Wait and ask politely' },
      { id: 'push', label: 'Push to the front' },
      { id: 'leave', label: 'Leave angrily' },
    ],
    answer: 'wait',
  });

  // ── Grade 1: inference, safety, environment, compare, money change ──
  const grade1ShapeActivities = [
    {
      id: 'triangle-corners',
      type: 'IMAGE_CHOICE',
      instruction: 'Which shape has 3 corners?',
      answer: 'triangle',
      options: [
        { id: 'triangle', label: 'Triangle', image: '🔺' },
        { id: 'square', label: 'Square', image: '🟥' },
        { id: 'circle', label: 'Circle', image: '⭕' },
      ],
    },
    {
      id: 'shape-sides',
      type: 'MULTIPLE_CHOICE',
      instruction: 'How many straight sides does a rectangle have?',
      answer: '4',
      options: [{ id: '3', label: '3' }, { id: '4', label: '4' }, { id: '5', label: '5' }],
    },
    {
      id: 'curved-straight',
      type: 'SORT_CATEGORY',
      instruction: 'Sort the shapes by their edges.',
      categories: [{ id: 'curved', label: 'Curved edge' }, { id: 'straight', label: 'Straight sides' }],
      items: [
        { id: 'circle', label: 'Circle', image: '⭕', categoryId: 'curved' },
        { id: 'oval', label: 'Oval', image: '🥚', categoryId: 'curved' },
        { id: 'triangle', label: 'Triangle', image: '🔺', categoryId: 'straight' },
        { id: 'square', label: 'Square', image: '🟥', categoryId: 'straight' },
      ],
    },
    {
      id: 'shape-object-match',
      type: 'MATCHING',
      instruction: 'Match each object to the shape it looks like.',
      pairs: [
        { id: 'wheel', left: 'Wheel', right: 'Circle' },
        { id: 'door', left: 'Door', right: 'Rectangle' },
        { id: 'tile', left: 'Floor tile', right: 'Square' },
      ],
    },
    {
      id: 'quadrilateral',
      type: 'ODD_ONE_OUT',
      instruction: 'Which shape does not have 4 sides?',
      answer: 'triangle',
      items: [
        { id: 'square', label: 'Square', image: '🟥' },
        { id: 'rectangle', label: 'Rectangle', image: '🟧' },
        { id: 'triangle', label: 'Triangle', image: '🔺' },
        { id: 'diamond', label: 'Diamond', image: '🔷' },
      ],
    },
    {
      id: 'shape-sides-order',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the shapes in order from fewest straight sides to most.',
      items: [
        { id: 'circle', label: 'No straight sides', image: '⭕' },
        { id: 'triangle', label: '3 straight sides', image: '🔺' },
        { id: 'square', label: '4 straight sides', image: '🟥' },
      ],
    },
  ];
  for (const item of grade1ShapeActivities) {
    const id = `g1-reasoning-shape-properties-${item.id}`;
    track(id, item.instruction);
    grade1Reasoning.push({
      id,
      type: item.type,
      subjectId: 'reasoning',
      skill: 'shape-properties',
      ageGroup: 'grade1',
      difficulty: item.type === 'SEQUENCE_ORDER' || item.type === 'SORT_CATEGORY' ? 3 : 2,
      instructionKey: id,
      outcomeCode: 'FS.R1.1',
      ...(item.options ? { options: item.options, answer: item.answer } : {}),
      ...(item.items ? { items: item.items, ...(item.answer ? { answer: item.answer } : {}) } : {}),
      ...(item.categories ? { categories: item.categories } : {}),
      ...(item.pairs ? { pairs: item.pairs } : {}),
    });
  }

  const grade1MeasurementActivities = [
    {
      skill: 'measurement-length',
      id: 'compare-centimetres',
      instruction: 'A ribbon is 12 cm long. A string is 9 cm long. Which is longer?',
      answer: 'ribbon',
      options: [{ id: 'ribbon', label: 'Ribbon' }, { id: 'string', label: 'String' }, { id: 'same', label: 'They are the same length' }],
    },
    {
      skill: 'measurement-length',
      id: 'length-difference',
      instruction: 'A pencil is 10 cm long. An eraser is 4 cm long. How much longer is the pencil?',
      answer: '6',
      options: [{ id: '4', label: '4 cm' }, { id: '6', label: '6 cm' }, { id: '14', label: '14 cm' }],
    },
    {
      skill: 'measurement-length',
      id: 'order-lengths',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the objects in order from shortest to longest.',
      items: [
        { id: 'eraser', label: '4 cm', image: '🧽' },
        { id: 'pencil', label: '10 cm', image: '✏️' },
        { id: 'ribbon', label: '12 cm', image: '🎀' },
      ],
    },
    {
      skill: 'measurement-weight',
      id: 'compare-cubes',
      instruction: 'A lunchbox weighs 7 cubes. A book weighs 5 cubes. Which is heavier?',
      answer: 'lunchbox',
      options: [{ id: 'lunchbox', label: 'Lunchbox' }, { id: 'book', label: 'Book' }, { id: 'same', label: 'They weigh the same' }],
    },
    {
      skill: 'measurement-weight',
      id: 'weight-difference',
      instruction: 'A bag weighs 9 cubes. A ball weighs 3 cubes. How many cubes heavier is the bag?',
      answer: '6',
      options: [{ id: '3', label: '3 cubes' }, { id: '6', label: '6 cubes' }, { id: '12', label: '12 cubes' }],
    },
    {
      skill: 'measurement-weight',
      id: 'order-weights',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the objects in order from lightest to heaviest.',
      items: [
        { id: 'apple', label: '2 cubes', image: '🍎' },
        { id: 'book', label: '5 cubes', image: '📚' },
        { id: 'bag', label: '8 cubes', image: '🎒' },
      ],
    },
    {
      skill: 'measurement-capacity',
      id: 'compare-cups',
      instruction: 'A jug holds 9 cups. A bottle holds 6 cups. Which holds less?',
      answer: 'bottle',
      options: [{ id: 'jug', label: 'Jug' }, { id: 'bottle', label: 'Bottle' }, { id: 'same', label: 'They hold the same' }],
    },
    {
      skill: 'measurement-capacity',
      id: 'capacity-difference',
      instruction: 'A bucket holds 10 cups. A pot holds 7 cups. How many more cups does the bucket hold?',
      answer: '3',
      options: [{ id: '3', label: '3 cups' }, { id: '7', label: '7 cups' }, { id: '17', label: '17 cups' }],
    },
    {
      skill: 'measurement-capacity',
      id: 'order-capacities',
      type: 'SEQUENCE_ORDER',
      instruction: 'Put the containers in order from holding the least to holding the most.',
      items: [
        { id: 'cup', label: '3 cups', image: '🥤' },
        { id: 'pot', label: '7 cups', image: '🍲' },
        { id: 'bucket', label: '10 cups', image: '🪣' },
      ],
    },
  ];
  for (const item of grade1MeasurementActivities) {
    const id = `g1-reasoning-${item.skill}-${item.id}`;
    track(id, item.instruction);
    grade1Reasoning.push({
      id,
      type: item.type ?? 'MULTIPLE_CHOICE',
      subjectId: 'reasoning',
      skill: item.skill,
      ageGroup: 'grade1',
      difficulty: item.type === 'SEQUENCE_ORDER' ? 3 : 2,
      instructionKey: id,
      outcomeCode: 'FS.N1.4',
      ...(item.options ? { options: item.options, answer: item.answer } : { items: item.items }),
    });
  }

  const inferenceStories = [
    {
      id: 'umbrella',
      passage: ['Riya looked at the dark clouds.', 'She picked up her umbrella before leaving home.', 'Soon it started to rain.'],
      options: [{ id: 'rain', label: 'Because it might rain' }, { id: 'hot', label: 'Because it was hot' }, { id: 'party', label: 'Because of a party' }],
      answer: 'rain',
    },
    {
      id: 'coat',
      passage: ['It was a cold winter morning.', 'Dev wore his warm coat and gloves.', 'His hands stayed warm on the walk to school.'],
      options: [{ id: 'cold', label: 'Because it was cold' }, { id: 'swim', label: 'Because he went swimming' }, { id: 'sleep', label: 'Because he was sleepy' }],
      answer: 'cold',
    },
    {
      id: 'water-bottle',
      passage: ['After running in the park, Karan was thirsty.', 'He drank water from his bottle.', 'He felt much better.'],
      options: [{ id: 'thirsty', label: 'Because he was thirsty' }, { id: 'tired', label: 'Because he wanted to sleep' }, { id: 'cold', label: 'Because he was cold' }],
      answer: 'thirsty',
    },
    {
      id: 'library',
      passage: ['The library was very quiet.', 'Anya spoke in a soft voice to her friend.', 'They did not want to disturb others reading.'],
      options: [{ id: 'quiet', label: 'Because the library is quiet' }, { id: 'play', label: 'Because they wanted to play loudly' }, { id: 'eat', label: 'Because they were eating' }],
      answer: 'quiet',
    },
  ];
  for (const story of inferenceStories) {
    const id = `g1-reading-depth-inference-${story.id}`;
    track(id, 'Read the story. Why did they do that?');
    grade1Reading.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reading',
      skill: 'reading-inference',
      ageGroup: 'grade1',
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.L1.2',
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  const g1Sentences = [
    { id: 'bird-nest', items: [{ id: 'the', label: 'The', image: '📝' }, { id: 'bird', label: 'bird', image: '🐦' }, { id: 'sits', label: 'sits', image: '📝' }, { id: 'in', label: 'in', image: '📝' }, { id: 'nest', label: 'the nest', image: '🪺' }] },
    { id: 'we-read', items: [{ id: 'we', label: 'We', image: '📝' }, { id: 'read', label: 'read', image: '📖' }, { id: 'a', label: 'a', image: '📝' }, { id: 'book', label: 'book', image: '📚' }] },
  ];
  for (const sentence of g1Sentences) {
    const id = `g1-reading-depth-sentence-${sentence.id}`;
    track(id, 'Put the words in order to make a sentence.');
    grade1Reading.push({
      id,
      type: 'SEQUENCE_ORDER',
      subjectId: 'reading',
      skill: 'sentence-construction',
      ageGroup: 'grade1',
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.L1.3',
      items: sentence.items,
    });
  }

  const safetyStories = [
    {
      id: 'road',
      passage: ['Ravi wanted to cross the road.', 'The traffic light turned green for walkers.', 'He looked left and right, then crossed with his mother.'],
      options: [{ id: 'safe', label: 'Wait for green and look both ways' }, { id: 'run', label: 'Run across anytime' }, { id: 'close-eyes', label: 'Cross with eyes closed' }],
      answer: 'safe',
    },
    {
      id: 'stranger',
      passage: ['A stranger offered Sita candy near the gate.', 'Sita remembered her teacher\'s advice.', 'She walked away and told a trusted adult.'],
      options: [{ id: 'tell-adult', label: 'Tell a trusted adult' }, { id: 'take-candy', label: 'Take the candy' }, { id: 'go-alone', label: 'Go with the stranger' }],
      answer: 'tell-adult',
    },
    {
      id: 'sharp',
      passage: ['Kiran found a sharp knife on the kitchen counter.', 'He did not touch it.', 'He called his mother to put it away safely.'],
      options: [{ id: 'dont-touch', label: 'Do not touch and tell an adult' }, { id: 'play', label: 'Play with it' }, { id: 'hide', label: 'Hide it in your bag' }],
      answer: 'dont-touch',
    },
  ];
  for (const story of safetyStories) {
    const id = `g1-reasoning-depth-safety-${story.id}`;
    track(id, 'What is the safe thing to do?');
    grade1Reasoning.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reasoning',
      skill: 'safety',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.R1.2',
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  const envStories = [
    {
      id: 'water',
      passage: ['Leela turned off the tap while brushing her teeth.', 'She used a mug of water instead of letting it run.', 'Her family saved many buckets each week.'],
      options: [{ id: 'save-water', label: 'To save water' }, { id: 'waste', label: 'To waste water' }, { id: 'noise', label: 'To make noise' }],
      answer: 'save-water',
    },
    {
      id: 'litter',
      passage: ['Students saw wrappers near the school gate.', 'They picked up the litter and put it in the bin.', 'The entrance looked clean again.'],
      options: [{ id: 'clean', label: 'To keep surroundings clean' }, { id: 'dirty', label: 'To make it dirtier' }, { id: 'ignore', label: 'To ignore the mess' }],
      answer: 'clean',
    },
  ];
  for (const story of envStories) {
    const id = `g1-reasoning-depth-env-${story.id}`;
    track(id, 'Why is this a good habit?');
    grade1Reasoning.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reasoning',
      skill: 'environment',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.R1.2',
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  const selG1 = [
    {
      id: 'share-crayons',
      passage: ['Rohan had many crayons.', 'His friend had none for the drawing task.', 'Rohan shared half his crayons and they both finished happily.'],
      options: [{ id: 'share', label: 'Sharing helps everyone' }, { id: 'keep', label: 'Keep everything for yourself' }, { id: 'break', label: 'Break the crayons' }],
      answer: 'share',
    },
    {
      id: 'frustration',
      passage: ['Mira could not tie her shoelace on the first try.', 'She felt frustrated but took a breath.', 'She tried again slowly and succeeded.'],
      options: [{ id: 'try-again', label: 'Calm down and try again' }, { id: 'give-up', label: 'Give up and cry' }, { id: 'blame', label: 'Blame someone else' }],
      answer: 'try-again',
    },
  ];
  for (const story of selG1) {
    const id = `g1-reasoning-depth-sel-${story.id}`;
    track(id, 'What is the wise choice?');
    grade1Reasoning.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'reasoning',
      skill: 'sel-problem-solving',
      ageGroup: 'grade1',
      difficulty: 2,
      instructionKey: id,
      outcomeCode: 'FS.R1.1',
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  const comparisons = [
    { left: 47, right: 74 },
    { left: 63, right: 36 },
    { left: 89, right: 98 },
    { left: 52, right: 52 },
    { left: 15, right: 51 },
    { left: 100, right: 99 },
  ];
  for (const pair of comparisons) {
    const id = `g1-math-depth-compare-${pair.left}-${pair.right}`;
    if (pair.left === pair.right) {
      track(id, 'Compare the two numbers.');
      grade1Math.push({
        id,
        type: 'MULTIPLE_CHOICE',
        subjectId: 'math',
        skill: 'compare-numbers',
        ageGroup: 'grade1',
        difficulty: 2,
        instructionKey: id,
        outcomeCode: 'FS.N1.3',
        options: [
          { id: 'equal', label: 'They are equal' },
          { id: 'left', label: `${pair.left} is greater` },
          { id: 'right', label: `${pair.right} is greater` },
        ],
        answer: 'equal',
      });
    } else {
      const greater = pair.left > pair.right ? String(pair.left) : String(pair.right);
      track(id, 'Which number is greater?');
      grade1Math.push({
        id,
        type: 'MULTIPLE_CHOICE',
        subjectId: 'math',
        skill: 'compare-numbers',
        ageGroup: 'grade1',
        difficulty: 2,
        instructionKey: id,
        outcomeCode: 'FS.N1.3',
        options: [
          { id: String(pair.left), label: String(pair.left) },
          { id: String(pair.right), label: String(pair.right) },
          { id: 'same', label: 'They are equal' },
        ],
        answer: greater,
      });
    }
  }

  const moneyChange = [
    {
      id: 'market-13',
      passage: ['You have ₹20.', 'You buy a notebook for ₹13.', 'How much money is left?'],
      options: [{ id: '7', label: '₹7' }, { id: '13', label: '₹13' }, { id: '20', label: '₹20' }],
      answer: '7',
    },
    {
      id: 'market-15',
      passage: ['You have ₹20.', 'You buy milk for ₹15.', 'How much change do you get?'],
      options: [{ id: '5', label: '₹5' }, { id: '15', label: '₹15' }, { id: '35', label: '₹35' }],
      answer: '5',
    },
  ];
  for (const story of moneyChange) {
    const id = `g1-money-depth-change-${story.id}`;
    track(id, 'Read and find the change.');
    grade1Money.push({
      id,
      type: 'READ_COMPREHEND',
      subjectId: 'money',
      skill: 'money-change',
      ageGroup: 'grade1',
      difficulty: 3,
      instructionKey: id,
      outcomeCode: 'FS.N1.2',
      passage: story.passage,
      options: story.options,
      answer: story.answer,
    });
  }

  mergePack('nursery', 'shapes', nurseryShapes);
  mergePack('nursery', 'games', nurseryGames);
  mergePack('nursery', 'numbers', nurseryNumbers);
  mergePack('jkg', 'phonics', jkgPhonics);
  mergePack('jkg', 'math', jkgMath);
  mergePack('jkg', 'games', jkgGames);
  mergePack('jkg', 'patterns', jkgPatterns);
  mergePack('jkg', 'words', jkgWords);
  mergePack('skg', 'phonics', skgPhonics);
  mergePack('skg', 'words', skgWords);
  mergePack('skg', 'reasoning', skgReasoning);
  mergePack('skg', 'math', skgMath);
  mergePack('skg', 'money', skgMoney);
  mergePack('grade1', 'reading', grade1Reading);
  mergePack('grade1', 'reasoning', grade1Reasoning);
  mergePack('grade1', 'math', grade1Math);
  mergePack('grade1', 'money', grade1Money);
}

// ─── Non-academic foundations: safety, SEL, arts, movement, and thinking ───

function nonAcademicGaps() {
  const grouped = new Map();

  function add(level, skill, key, type, instruction, content, difficulty = 1) {
    const subjectId = level === 'nursery' || level === 'jkg' ? 'games' : 'reasoning';
    const id = `${level}-${key}`;
    const activity = {
      id,
      type,
      subjectId,
      skill,
      ageGroup: level,
      difficulty,
      instructionKey: id,
      ...(level === 'grade1'
        ? { outcomeCode: skill.startsWith('sel-') ? 'FS.R1.1' : 'FS.R1.2' }
        : {}),
      ...content,
    };
    const packKey = `${level}:${subjectId}`;
    const activities = grouped.get(packKey) ?? [];
    activities.push(activity);
    grouped.set(packKey, activities);
    track(id, instruction);
  }

  const story = (passage, options, answer) => ({ passage, options, answer });

  add('nursery', 'safety', 'safety-stay-close', 'IMAGE_CHOICE',
    'In a busy place, stay close to your grown-up. Which picture shows a safe choice?',
    {
      options: [
        { id: 'hold-hands', label: 'Stay with my grown-up', image: '🧒🤝🧑' },
        { id: 'run-away', label: 'Run far away', image: '🧒💨' },
        { id: 'hide', label: 'Hide behind a shelf', image: '🧒📦' },
      ],
      answer: 'hold-hands',
    });
  add('nursery', 'safety', 'safety-hot-cup', 'MULTIPLE_CHOICE',
    'A hot cup is on the table. What should you do?',
    {
      options: [
        { id: 'tell-grown-up', label: 'Tell my grown-up' },
        { id: 'touch-cup', label: 'Touch the cup' },
        { id: 'play-nearby', label: 'Play beside it' },
      ],
      answer: 'tell-grown-up',
    });
  add('jkg', 'safety', 'safety-cross-with-grown-up', 'IMAGE_CHOICE',
    'Before crossing a road, wait and cross with a trusted grown-up.',
    {
      options: [
        { id: 'wait', label: 'Wait with a grown-up', image: '🚦🧒🧑' },
        { id: 'run', label: 'Run between cars', image: '🚗🧒🚙' },
        { id: 'play', label: 'Play by the road', image: '⚽🛣️' },
      ],
      answer: 'wait',
    });
  add('jkg', 'safety', 'safety-lost', 'READ_COMPREHEND',
    'Read the story. What should Mira do?',
    story(
      ['Mira cannot see her family in the busy shop.', 'She stays near the shop helper and asks for help.'],
      [
        { id: 'ask-helper', label: 'Stay in the shop and ask a helper for help' },
        { id: 'leave', label: 'Walk outside alone' },
        { id: 'hide', label: 'Hide from everyone' },
      ],
      'ask-helper',
    ), 2);
  add('skg', 'safety', 'safety-medicine', 'MULTIPLE_CHOICE',
    'You find medicine on a table. What is the safe choice?',
    {
      options: [
        { id: 'tell-adult', label: 'Do not touch it; tell a grown-up' },
        { id: 'try-it', label: 'Taste it to find out what it is' },
        { id: 'share-it', label: 'Give it to a friend' },
      ],
      answer: 'tell-adult',
    });
  add('skg', 'safety', 'safety-road-crossing', 'SEQUENCE_ORDER',
    'Put these safe road-crossing steps in order with a grown-up.',
    {
      items: [
        { id: 'stop', label: 'Stop at the crossing', image: '🛑' },
        { id: 'look', label: 'Look and listen with an adult', image: '👀👂' },
        { id: 'cross', label: 'Cross together when it is safe', image: '🚶🧑' },
      ],
    }, 2);
  add('grade1', 'safety', 'safety-fire-alarm', 'READ_COMPREHEND',
    'Read the story. What should the class do?',
    story(
      ['The fire alarm rings at school.', 'The teacher asks everyone to walk calmly to the meeting place.'],
      [
        { id: 'walk', label: 'Walk with the teacher to the meeting place' },
        { id: 'hide', label: 'Hide in a cupboard' },
        { id: 'run-back', label: 'Run back to get a toy' },
      ],
      'walk',
    ), 2);
  add('grade1', 'safety', 'safety-online-kindness', 'MULTIPLE_CHOICE',
    'A message online makes you feel worried. What is a safe next step?',
    {
      options: [
        { id: 'tell-adult', label: 'Show a trusted grown-up' },
        { id: 'reply', label: 'Reply with private details' },
        { id: 'share', label: 'Send it to everyone' },
      ],
      answer: 'tell-adult',
    }, 2);

  add('nursery', 'sel-social', 'sel-not-invited', 'IMAGE_CHOICE',
    'A friend is waiting to play. Which picture shows a kind choice?',
    {
      options: [
        { id: 'invite', label: 'Invite them to play', image: '🧒🤝🧒' },
        { id: 'ignore', label: 'Turn away', image: '🧒↩️🧒' },
        { id: 'grab', label: 'Grab the toy', image: '🧸🧒💢' },
      ],
      answer: 'invite',
    });
  add('nursery', 'sel-social', 'sel-ask-for-turn', 'MULTIPLE_CHOICE',
    'You would like a toy your friend is using. What can you say?',
    {
      options: [
        { id: 'ask', label: 'May I have a turn when you are done?' },
        { id: 'grab', label: 'Give it to me now!' },
        { id: 'shout', label: 'Shout at my friend' },
      ],
      answer: 'ask',
    });
  add('jkg', 'sel-friendship', 'sel-friendship-new-game', 'READ_COMPREHEND',
    'Read the story. What could Asha do?',
    story(
      ['A new child is watching the game.', 'Asha has room for one more player.'],
      [
        { id: 'invite', label: 'Invite the new child to join' },
        { id: 'exclude', label: 'Tell them they cannot play' },
        { id: 'hide-toy', label: 'Hide the game' },
      ],
      'invite',
    ));
  add('jkg', 'sel-friendship', 'sel-friendship-disagreement', 'READ_COMPREHEND',
    'Read the story. What is a helpful next step?',
    story(
      ['Ravi and Noor both want to choose the story.', 'They disagree about which one to read.'],
      [
        { id: 'take-turns', label: 'Take turns choosing' },
        { id: 'tear-book', label: 'Tear the book' },
        { id: 'shout', label: 'Shout until one gives up' },
      ],
      'take-turns',
    ), 2);
  add('skg', 'sel-patience', 'sel-patience-puzzle', 'READ_COMPREHEND',
    'Read the story. What can Dev try?',
    story(
      ['Dev is working on a puzzle and one piece will not fit.', 'He feels frustrated.'],
      [
        { id: 'pause', label: 'Take a breath, pause, and try another piece' },
        { id: 'throw', label: 'Throw the puzzle' },
        { id: 'blame', label: 'Blame a friend' },
      ],
      'pause',
    ));
  add('skg', 'sel-patience', 'sel-patience-wait', 'READ_COMPREHEND',
    'Read the story. What can Isha do while she waits?',
    story(
      ['Isha is waiting for her turn on the swing.', 'Another child is still using it.'],
      [
        { id: 'wait', label: 'Wait nearby and choose another game for now' },
        { id: 'push', label: 'Push in front' },
        { id: 'leave-angry', label: 'Yell at the other child' },
      ],
      'wait',
    ));
  add('grade1', 'sel-problem-solving', 'sel-problem-solving-mistake', 'READ_COMPREHEND',
    'Read the story. What can the friends do next?',
    story(
      ['Two friends make a mistake while building a model.', 'They both feel disappointed.'],
      [
        { id: 'talk-plan', label: 'Talk kindly and make a new plan together' },
        { id: 'blame', label: 'Blame each other' },
        { id: 'quit', label: 'Break the model' },
      ],
      'talk-plan',
    ), 2);
  add('grade1', 'sel-problem-solving', 'sel-problem-solving-listening', 'READ_COMPREHEND',
    'Read the story. What is a respectful response?',
    story(
      ['Maya shares an idea during group work.', 'Arun has a different idea.'],
      [
        { id: 'listen', label: 'Listen, explain his idea calmly, and compare both' },
        { id: 'interrupt', label: 'Interrupt Maya' },
        { id: 'mock', label: 'Make fun of the idea' },
      ],
      'listen',
    ), 2);

  add('nursery', 'creative-art', 'art-color-pattern', 'IMAGE_CHOICE',
    'Which picture repeats red, blue, red, blue?',
    {
      options: [
        { id: 'ab', label: 'Red, blue, red, blue', image: '🔴🔵🔴🔵' },
        { id: 'aab', label: 'Red, red, blue, blue', image: '🔴🔴🔵🔵' },
        { id: 'aaa', label: 'Red, red, red, blue', image: '🔴🔴🔴🔵' },
      ],
      answer: 'ab',
    });
  add('nursery', 'creative-art', 'art-shape-picture', 'IMAGE_CHOICE',
    'Which picture uses shapes to make a house?',
    {
      options: [
        { id: 'house', label: 'A house made from shapes', image: '🔺🟦' },
        { id: 'ball', label: 'A ball', image: '⚽' },
        { id: 'flower', label: 'A flower', image: '🌼' },
      ],
      answer: 'house',
    });
  add('jkg', 'creative-art', 'art-border-pattern', 'PATTERN_COMPLETE',
    'Complete the shape border.',
    {
      items: ['🔺', '⭕', '🔺', '?'],
      options: [{ id: 'circle', label: '⭕' }, { id: 'triangle', label: '🔺' }, { id: 'square', label: '🟥' }],
      answer: 'circle',
    });
  add('jkg', 'creative-art', 'art-color-sequence', 'PATTERN_COMPLETE',
    'Choose the color that completes the design.',
    {
      items: ['🟡', '🟢', '🟡', '?'],
      options: [{ id: 'green', label: '🟢' }, { id: 'yellow', label: '🟡' }, { id: 'red', label: '🔴' }],
      answer: 'green',
    });
  add('skg', 'creative-art', 'art-mosaic-match', 'MATCHING',
    'Match each simple design to the same design.',
    {
      pairs: [
        { id: 'dots', left: '🔴🔵🔴', right: '🔴🔵🔴' },
        { id: 'shapes', left: '🔺🟦🔺', right: '🔺🟦🔺' },
        { id: 'leaves', left: '🍃🌼🍃', right: '🍃🌼🍃' },
      ],
    });
  add('skg', 'creative-art', 'art-repeat-design', 'PATTERN_COMPLETE',
    'Complete the repeating design.',
    {
      items: ['🔵', '🔵', '🟡', '🔵', '🔵', '?'],
      options: [{ id: 'yellow', label: '🟡' }, { id: 'blue', label: '🔵' }, { id: 'red', label: '🔴' }],
      answer: 'yellow',
    }, 2);
  add('grade1', 'creative-art', 'art-design-sequence', 'PATTERN_COMPLETE',
    'Complete the repeated shape-and-color design.',
    {
      items: ['🔴🔺', '🔵🟦', '🔴🔺', '?'],
      options: [{ id: 'blue-square', label: '🔵🟦' }, { id: 'red-triangle', label: '🔴🔺' }, { id: 'green-circle', label: '🟢⭕' }],
      answer: 'blue-square',
    }, 2);
  add('grade1', 'creative-art', 'art-picture-match', 'MATCHING',
    'Match each picture idea to its shapes.',
    {
      pairs: [
        { id: 'house', left: 'House', right: 'Triangle and square' },
        { id: 'wheel', left: 'Wheel', right: 'Circle' },
        { id: 'kite', left: 'Kite', right: 'Diamond' },
      ],
    }, 2);

  add('nursery', 'music-rhythm', 'music-clap-tap', 'PATTERN_COMPLETE',
    'Look at the beat pattern. What comes next?',
    {
      items: ['👏', '🦶', '👏', '?'],
      options: [{ id: 'step', label: '🦶' }, { id: 'clap', label: '👏' }, { id: 'wave', label: '👋' }],
      answer: 'step',
    });
  add('nursery', 'music-rhythm', 'music-repeat-beat', 'PATTERN_COMPLETE',
    'Which beat comes next?',
    {
      items: ['🥁', '🥁', '👏', '🥁', '🥁', '?'],
      options: [{ id: 'clap', label: '👏' }, { id: 'drum', label: '🥁' }, { id: 'bell', label: '🔔' }],
      answer: 'clap',
    });
  add('jkg', 'music-rhythm', 'music-two-beat', 'PATTERN_COMPLETE',
    'Complete the repeating clap-and-tap rhythm.',
    {
      items: ['👏', '🫳', '👏', '?'],
      options: [{ id: 'tap', label: '🫳' }, { id: 'clap', label: '👏' }, { id: 'bell', label: '🔔' }],
      answer: 'tap',
    });
  add('jkg', 'music-rhythm', 'music-three-beat', 'SEQUENCE_ORDER',
    'Put the sounds in the same order as the rhythm: clap, bell, drum.',
    {
      items: [
        { id: 'clap', label: 'Clap', image: '👏' },
        { id: 'bell', label: 'Bell', image: '🔔' },
        { id: 'drum', label: 'Drum', image: '🥁' },
      ],
    }, 2);
  add('skg', 'music-rhythm', 'music-aab', 'PATTERN_COMPLETE',
    'Complete the beat pattern: two claps, then a drum.',
    {
      items: ['👏', '👏', '🥁', '👏', '👏', '?'],
      options: [{ id: 'drum', label: '🥁' }, { id: 'clap', label: '👏' }, { id: 'bell', label: '🔔' }],
      answer: 'drum',
    }, 2);
  add('skg', 'music-rhythm', 'music-rhythm-order', 'SEQUENCE_ORDER',
    'Put these beats in the same order as the pattern: clap, bell, drum.',
    {
      items: [
        { id: 'clap', label: 'First', image: '👏' },
        { id: 'bell', label: 'Next', image: '🔔' },
        { id: 'drum', label: 'Last', image: '🥁' },
      ],
    }, 2);
  add('grade1', 'music-rhythm', 'music-abc-pattern', 'PATTERN_COMPLETE',
    'Complete the repeating clap, tap, bell rhythm.',
    {
      items: ['👏', '🫳', '🔔', '👏', '🫳', '?'],
      options: [{ id: 'bell', label: '🔔' }, { id: 'clap', label: '👏' }, { id: 'tap', label: '🫳' }],
      answer: 'bell',
    }, 2);
  add('grade1', 'music-rhythm', 'music-beat-count', 'MULTIPLE_CHOICE',
    'A rhythm has two claps and one drum beat. How many beats are there?',
    {
      options: [{ id: '2', label: '2 beats' }, { id: '3', label: '3 beats' }, { id: '4', label: '4 beats' }],
      answer: '3',
    }, 2);

  add('nursery', 'movement-coordination', 'movement-sequence', 'SEQUENCE_ORDER',
    'With a grown-up, try these gentle moves in order. You can do them seated.',
    {
      items: [
        { id: 'wave', label: 'Wave hello', image: '👋' },
        { id: 'clap', label: 'Clap hands', image: '👏' },
        { id: 'rest', label: 'Rest your hands', image: '👐' },
      ],
    });
  add('jkg', 'movement-coordination', 'movement-space-sequence', 'SEQUENCE_ORDER',
    'With a grown-up and clear space, try this gentle move order. Seated moves are OK.',
    {
      items: [
        { id: 'reach', label: 'Reach up gently', image: '🙆' },
        { id: 'clap', label: 'Clap two times', image: '👏' },
        { id: 'rest', label: 'Stand or sit and rest', image: '🧘' },
      ],
    });
  add('skg', 'movement-coordination', 'movement-side-steps', 'SEQUENCE_ORDER',
    'With a grown-up and space around you, try these gentle steps. You may do them seated.',
    {
      items: [
        { id: 'step-left', label: 'Step or reach to the left', image: '⬅️' },
        { id: 'step-right', label: 'Step or reach to the right', image: '➡️' },
        { id: 'rest', label: 'Pause and rest', image: '🧘' },
      ],
    }, 2);
  add('grade1', 'movement-coordination', 'movement-stretch-break', 'SEQUENCE_ORDER',
    'With a grown-up, try a gentle stretch break in order. Choose seated moves if you prefer.',
    {
      items: [
        { id: 'shoulders', label: 'Roll shoulders gently', image: '🙆' },
        { id: 'reach', label: 'Reach up if comfortable', image: '🙌' },
        { id: 'rest', label: 'Relax and rest', image: '🧘' },
      ],
    }, 2);

  add('nursery', 'computational-thinking', 'thinking-toy-steps', 'SEQUENCE_ORDER',
    'Put the steps for tidying a toy in order.',
    {
      items: [
        { id: 'pick-up', label: 'Pick up the toy', image: '🧸' },
        { id: 'walk', label: 'Carry it to the box', image: '🚶' },
        { id: 'put-away', label: 'Put it in the box', image: '📦' },
      ],
    });
  add('nursery', 'computational-thinking', 'thinking-block-pattern', 'PATTERN_COMPLETE',
    'Find what comes next in the block pattern.',
    {
      items: ['🟥', '🟦', '🟥', '?'],
      options: [{ id: 'blue', label: '🟦' }, { id: 'red', label: '🟥' }, { id: 'green', label: '🟩' }],
      answer: 'blue',
    });
  add('jkg', 'computational-thinking', 'thinking-garden-route', 'SEQUENCE_ORDER',
    'Put the steps in order to help the bee reach the flower.',
    {
      items: [
        { id: 'start', label: 'Start at the hive', image: '🐝' },
        { id: 'fly', label: 'Fly along the path', image: '➡️' },
        { id: 'arrive', label: 'Reach the flower', image: '🌼' },
      ],
    });
  add('jkg', 'computational-thinking', 'thinking-debug-pattern', 'PATTERN_COMPLETE',
    'A shape pattern repeats circle, square. Fix the missing step.',
    {
      items: ['⭕', '🟥', '⭕', '?'],
      options: [{ id: 'square', label: '🟥' }, { id: 'circle', label: '⭕' }, { id: 'triangle', label: '🔺' }],
      answer: 'square',
    }, 2);
  add('skg', 'computational-thinking', 'thinking-plant-steps', 'SEQUENCE_ORDER',
    'Put the steps for planting a seed in order.',
    {
      items: [
        { id: 'soil', label: 'Put soil in a pot', image: '🪴' },
        { id: 'seed', label: 'Place a seed in the soil', image: '🌱' },
        { id: 'water', label: 'Water it gently', image: '💧' },
      ],
    }, 2);
  add('skg', 'computational-thinking', 'thinking-debug-routine', 'MULTIPLE_CHOICE',
    'A routine is: put on shoes, tie laces, then put on socks. Which step is out of order?',
    {
      options: [
        { id: 'shoes', label: 'Put on shoes before socks' },
        { id: 'tie', label: 'Tie laces after putting on shoes' },
        { id: 'socks-first', label: 'Put on socks before shoes' },
      ],
      answer: 'shoes',
    }, 3);
  add('grade1', 'computational-thinking', 'thinking-recipe-order', 'SEQUENCE_ORDER',
    'Put the steps for making a fruit snack in order.',
    {
      items: [
        { id: 'wash', label: 'Wash the fruit', image: '🚿🍎' },
        { id: 'ask', label: 'Ask a grown-up to cut it safely', image: '🧑🔪🍎' },
        { id: 'serve', label: 'Put the pieces on a plate', image: '🍽️' },
      ],
    }, 2);
  add('grade1', 'computational-thinking', 'thinking-debug-instructions', 'ODD_ONE_OUT',
    'Three instructions help water a plant. Which one does not fit?',
    {
      items: [
        { id: 'soil', label: 'Put soil in the pot', image: '🪴' },
        { id: 'seed', label: 'Place a seed in the soil', image: '🌱' },
        { id: 'water', label: 'Water the seed gently', image: '💧' },
        { id: 'freeze', label: 'Put the pot in a freezer', image: '🧊' },
      ],
      answer: 'freeze',
    }, 3);

  for (const [packKey, activities] of grouped) {
    const [level, subjectId] = packKey.split(':');
    mergePack(level, subjectId, activities);
  }
}

// ─── Interaction variety: ten-frames, memory, spatial puzzles, and drawing ───

function interactionVarietyGaps() {
  const grouped = new Map();

  function add(level, subjectId, skill, idSuffix, type, instruction, content, outcomeCode) {
    const id = `${level}-${idSuffix}`;
    const activity = {
      id,
      type,
      subjectId,
      skill,
      ageGroup: level,
      difficulty: 2,
      instructionKey: id,
      ...(level === 'grade1' ? { outcomeCode } : {}),
      ...content,
    };
    const key = `${level}:${subjectId}`;
    const activities = grouped.get(key) ?? [];
    activities.push(activity);
    grouped.set(key, activities);
    track(id, instruction);
  }

  const activitySubject = (level) => level === 'nursery' || level === 'jkg' ? 'games' : 'reasoning';
  const memoryPairs = {
    nursery: [
      { id: 'circle', left: '⭕', right: 'Circle' },
      { id: 'triangle', left: '🔺', right: 'Triangle' },
      { id: 'square', left: '🟥', right: 'Square' },
    ],
    jkg: [
      { id: 'one', left: '1', right: '⚫' },
      { id: 'two', left: '2', right: '⚫⚫' },
      { id: 'three', left: '3', right: '⚫⚫⚫' },
      { id: 'four', left: '4', right: '⚫⚫⚫⚫' },
    ],
    skg: [
      { id: 'five', left: '5', right: '⚫⚫⚫⚫⚫' },
      { id: 'six', left: '6', right: '⚫⚫⚫⚫⚫⚫' },
      { id: 'seven', left: '7', right: '⚫⚫⚫⚫⚫⚫⚫' },
      { id: 'eight', left: '8', right: '⚫⚫⚫⚫⚫⚫⚫⚫' },
    ],
    grade1: [
      { id: 'ten', left: '10', right: '1 ten' },
      { id: 'twelve', left: '12', right: '10 + 2' },
      { id: 'fifteen', left: '15', right: '10 + 5' },
      { id: 'twenty', left: '20', right: '2 tens' },
    ],
  };
  const puzzleData = {
    nursery: {
      tiles: ['🔴', '🔵', '🔵', '?'],
      columns: 2,
      missingIndex: 3,
      options: [
        { id: 'red', label: 'Red circle', image: '🔴' },
        { id: 'blue', label: 'Blue circle', image: '🔵' },
        { id: 'yellow', label: 'Yellow circle', image: '🟡' },
      ],
      answer: 'red',
    },
    jkg: {
      tiles: ['⭕', '🟥', '🔺', '🟥', '?', '🟥'],
      columns: 3,
      missingIndex: 4,
      options: [
        { id: 'circle', label: 'Circle', image: '⭕' },
        { id: 'square', label: 'Square', image: '🟥' },
        { id: 'triangle', label: 'Triangle', image: '🔺' },
      ],
      answer: 'circle',
    },
    skg: {
      tiles: ['🔴', '🔵', '🔴', '🔵', '🔴', '🔵', '🔴', '?', '🔴'],
      columns: 3,
      missingIndex: 7,
      options: [
        { id: 'blue', label: 'Blue circle', image: '🔵' },
        { id: 'red', label: 'Red circle', image: '🔴' },
        { id: 'yellow', label: 'Yellow circle', image: '🟡' },
      ],
      answer: 'blue',
    },
    grade1: {
      tiles: ['🔺', '🟦', '⭕', '🟦', '?', '🟦', '⭕', '🟦', '🔺'],
      columns: 3,
      missingIndex: 4,
      options: [
        { id: 'square', label: 'Square', image: '🟥' },
        { id: 'circle', label: 'Circle', image: '⭕' },
        { id: 'triangle', label: 'Triangle', image: '🔺' },
      ],
      answer: 'square',
    },
  };

  for (const level of ['nursery', 'jkg', 'skg', 'grade1']) {
    const gradeOutcome = level === 'grade1' ? 'FS.R1.1' : undefined;
    const outcome = level === 'grade1' ? 'FS.N1.1' : undefined;
    add(
      level,
      'numbers',
      'ten-frame',
      'interaction-ten-frame',
      'TEN_FRAME',
      'How many counters are in the ten-frame?',
      {
        count: level === 'nursery' ? 4 : level === 'jkg' ? 6 : level === 'skg' ? 8 : 10,
        itemEmoji: '🔵',
        choices: level === 'nursery' ? [3, 4, 5] : level === 'jkg' ? [5, 6, 7] : level === 'skg' ? [7, 8, 9] : [8, 9, 10],
      },
      outcome,
    );

    add(
      level,
      activitySubject(level),
      'memory-pairs',
      'interaction-memory-match',
      'MEMORY_MATCH',
      'Turn over two cards at a time and find all the matching pairs.',
      { pairs: memoryPairs[level] },
      gradeOutcome,
    );

    const puzzle = puzzleData[level];
    add(
      level,
      activitySubject(level),
      'spatial-puzzles',
      'interaction-spatial-puzzle',
      'SPATIAL_PUZZLE',
      'Look at the grid. Which piece belongs in the empty space?',
      {
        tiles: puzzle.tiles,
        columns: puzzle.columns,
        missingIndex: puzzle.missingIndex,
        options: puzzle.options,
        answer: puzzle.answer,
      },
      gradeOutcome,
    );

    add(
      level,
      activitySubject(level),
      'creative-art',
      'interaction-open-drawing',
      'DRAWING',
      level === 'nursery'
        ? 'Draw anything you like using these colors.'
        : level === 'jkg'
          ? 'Draw a picture using at least two shapes.'
          : level === 'skg'
            ? 'Draw a picture with a repeating pattern.'
            : 'Create a picture using shapes, colors, and your own ideas.',
      { palette: ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#7b2cbf', '#222222'] },
      gradeOutcome,
    );
  }

  for (const [key, activities] of grouped) {
    const [level, subjectId] = key.split(':');
    mergePack(level, subjectId, activities);
  }
}

// ─── Literacy progression: sounds, stories, word building, and writing ───

function literacyProgressionGaps() {
  const grouped = new Map();

  function add(level, subjectId, skill, suffix, type, instruction, content, outcomeCode) {
    const id = `${level}-${suffix}`;
    const activity = {
      id,
      type,
      subjectId,
      skill,
      ageGroup: level,
      difficulty: level === 'grade1' ? 3 : 2,
      instructionKey: id,
      ...(level === 'grade1' ? { outcomeCode } : {}),
      ...content,
    };
    const key = `${level}:${subjectId}`;
    const activities = grouped.get(key) ?? [];
    activities.push(activity);
    grouped.set(key, activities);
    track(id, instruction);
  }

  const levelData = {
    nursery: {
      subjectId: 'alphabet',
      rhyme: {
        target: 'cat',
        options: [
          { id: 'hat', label: 'hat', image: '🎩' },
          { id: 'sun', label: 'sun', image: '☀️' },
          { id: 'dog', label: 'dog', image: '🐶' },
        ],
        answer: 'hat',
      },
      syllable: { word: 'banana', count: 3 },
      story: [
        { id: 'seed', label: 'A seed', image: '🌰' },
        { id: 'sprout', label: 'A sprout grows', image: '🌱' },
        { id: 'flower', label: 'A flower blooms', image: '🌼' },
      ],
      writing: 'Write one letter you know.',
    },
    jkg: {
      subjectId: 'words',
      rhyme: {
        target: 'sun',
        options: [
          { id: 'bun', label: 'bun', image: '🥯' },
          { id: 'hat', label: 'hat', image: '🎩' },
          { id: 'fish', label: 'fish', image: '🐟' },
        ],
        answer: 'bun',
      },
      syllable: { word: 'tiger', count: 2 },
      wordBuild: [
        { word: 'PIG', tiles: ['P', 'I', 'G', 'A', 'T'] },
        { word: 'HEN', tiles: ['H', 'E', 'N', 'T', 'S'] },
      ],
      story: [
        { id: 'wake', label: 'Wake up', image: '🌅' },
        { id: 'dress', label: 'Get dressed', image: '👕' },
        { id: 'school', label: 'Go to school', image: '🎒' },
      ],
      sentence: ['I', 'see', 'a', 'cat.'],
      writing: 'Write a word that starts with M.',
    },
    skg: {
      subjectId: 'words',
      rhyme: {
        target: 'light',
        options: [
          { id: 'kite', label: 'kite', image: '🪁' },
          { id: 'leaf', label: 'leaf', image: '🍃' },
          { id: 'moon', label: 'moon', image: '🌙' },
        ],
        answer: 'kite',
      },
      syllable: { word: 'elephant', count: 3 },
      wordBuild: [
        { word: 'FROG', tiles: ['F', 'R', 'O', 'G', 'L', 'A'] },
        { word: 'STOP', tiles: ['S', 'T', 'O', 'P', 'A', 'E'] },
      ],
      story: [
        { id: 'soil', label: 'Fill a pot with soil', image: '🪴' },
        { id: 'seed', label: 'Plant a seed', image: '🌰' },
        { id: 'water', label: 'Water the soil', image: '💧' },
        { id: 'sprout', label: 'Watch a sprout grow', image: '🌱' },
      ],
      sentence: ['The', 'little', 'dog', 'can', 'run.'],
      writing: 'Write one sentence about something you like.',
    },
    grade1: {
      subjectId: 'reading',
      rhyme: {
        target: 'train',
        options: [
          { id: 'plane', label: 'plane', image: '✈️' },
          { id: 'tree', label: 'tree', image: '🌳' },
          { id: 'brown', label: 'brown', image: '🟤' },
        ],
        answer: 'plane',
      },
      syllable: { word: 'tomorrow', count: 3 },
      wordBuild: [
        { word: 'PLANT', tiles: ['P', 'L', 'A', 'N', 'T', 'E', 'R'] },
        { word: 'BRIGHT', tiles: ['B', 'R', 'I', 'G', 'H', 'T', 'S'] },
      ],
      story: [
        { id: 'choose', label: 'Choose a book', image: '📚' },
        { id: 'read', label: 'Read the story', image: '📖' },
        { id: 'tell', label: 'Tell a friend about it', image: '🗣️' },
      ],
      sentence: ['My', 'green', 'kite', 'flies', 'high.'],
      writing: 'Write a short story in two or three sentences.',
    },
  };

  for (const [level, data] of Object.entries(levelData)) {
    const gradeReadingOutcome = 'FS.L1.2';
    const gradeWritingOutcome = 'FS.W1.1';
    const levelSubject = data.subjectId;
    const rhyme = data.rhyme;

    add(
      level,
      levelSubject,
      'rhyming-words',
      'literacy-rhyme',
      'IMAGE_CHOICE',
      `Which word rhymes with "${rhyme.target}"?`,
      {
        options: rhyme.options,
        answer: rhyme.answer,
      },
      gradeReadingOutcome,
    );

    const syllableOptions = [1, 2, 3].map((count) => ({ id: String(count), label: String(count) }));
    add(
      level,
      levelSubject,
      'syllable-awareness',
      'literacy-syllables',
      'MULTIPLE_CHOICE',
      `Say "${data.syllable.word}" and clap its beats. How many syllables do you hear?`,
      {
        options: syllableOptions,
        answer: String(data.syllable.count),
      },
      gradeReadingOutcome,
    );

    add(
      level,
      levelSubject,
      'story-sequencing',
      'literacy-story-order',
      'SEQUENCE_ORDER',
      'Listen to the direction, then put the story pictures in order from first to last.',
      {
        items: data.story,
        showLabelsInSlots: true,
      },
      gradeReadingOutcome,
    );

    if (data.wordBuild) {
      for (const [index, wordData] of data.wordBuild.entries()) {
        add(
          level,
          levelSubject,
          'word-building',
          `literacy-build-word-${index + 1}`,
          'WORD_BUILD',
          `Use the letter tiles to build the word "${wordData.word}".`,
          wordData,
          gradeReadingOutcome,
        );
      }

      const sentenceItems = data.sentence.map((label, index) => ({
        id: `word-${index}`,
        label,
        image: '🔤',
      }));
      add(
        level,
        levelSubject,
        'sentence-order',
        'literacy-build-sentence',
        'SEQUENCE_ORDER',
        'Use every word tile to make a sensible sentence.',
        {
          items: sentenceItems,
          showLabelsInSlots: true,
        },
        gradeReadingOutcome,
      );
    }

    add(
      level,
      'writing',
      'open-writing',
      'literacy-open-writing',
      'OPEN_WRITING',
      data.writing,
      { maxLength: 500 },
      gradeWritingOutcome,
    );
  }

  for (const [key, activities] of grouped) {
    const [level, subjectId] = key.split(':');
    mergePack(level, subjectId, activities);
  }
}

// ─── Run ───

nurseryGaps();
jkgGaps();
skgGaps();
grade1Gaps();
topicGaps();
researchReportGaps();
curriculumDepthGaps();
nonAcademicGaps();
interactionVarietyGaps();
literacyProgressionGaps();

const enLocale = JSON.parse(readFileSync(enLocalePath, 'utf8'));
enLocale.activities = { ...enLocale.activities, ...instructions };
writeFileSync(enLocalePath, `${JSON.stringify(enLocale, null, 2)}\n`, 'utf8');

console.log(`Enrichment complete: ${added} activities added, ${skipped} skipped (already exist).`);
console.log(`Added ${Object.keys(instructions).length} instruction keys.`);
