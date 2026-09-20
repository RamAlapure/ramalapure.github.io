import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content', 'skg');
const enLocalePath = join(root, 'src', 'learn', 'i18n', 'locales', 'en.json');

const instructions = {};

function track(id, text) {
  instructions[id] = text;
}

function base(id, type, subjectId, skill, difficulty = 2) {
  return {
    id,
    type,
    subjectId,
    skill,
    ageGroup: 'skg',
    difficulty,
    instructionKey: id,
  };
}

function clockLabel(hour, minute) {
  const h = hour % 12 || 12;
  if (minute === 0) return `${h} o'clock`;
  if (minute === 30) return `half past ${h}`;
  if (minute === 15) return `quarter past ${h}`;
  if (minute === 45) return `quarter to ${h === 12 ? 1 : h + 1}`;
  return `${h}:${String(minute).padStart(2, '0')}`;
}

function clockOptions(hour, minute) {
  const correct = clockLabel(hour, minute);
  const wrong = [
    clockLabel(hour, minute === 0 ? 30 : 0),
    clockLabel((hour + 1) % 12 || 12, minute),
  ];
  return [
    { id: 'correct', label: correct },
    ...wrong.map((label, index) => ({ id: `wrong-${index}`, label })),
  ];
}

function buildPhonics() {
  const blends = [
    { id: 'bl', words: ['blue', 'black'] },
    { id: 'cl', words: ['clap', 'clock'] },
    { id: 'fl', words: ['flag', 'flower'] },
    { id: 'gr', words: ['green', 'grape'] },
    { id: 'sh', words: ['ship', 'shoe'] },
    { id: 'ch', words: ['chair', 'cheese'] },
  ];
  const activities = [];

  for (const blend of blends) {
    const id = `skg-phonics-blend-${blend.id}`;
    track(id, `Which word starts with "${blend.id}"?`);
    activities.push({
      ...base(id, 'MULTIPLE_CHOICE', 'phonics', 'beginning-sounds', 2),
      options: [
        { id: blend.words[0], label: blend.words[0] },
        { id: 'tree', label: 'tree' },
        { id: 'moon', label: 'moon' },
      ],
      answer: blend.words[0],
    });
  }

  return activities;
}

function buildWords() {
  const activities = [];
  const wordFamilies = [
    {
      id: 'at',
      categories: [{ id: 'at', label: '-at words' }, { id: 'an', label: '-an words' }],
      items: [
        { id: 'cat', label: 'cat', categoryId: 'at' },
        { id: 'hat', label: 'hat', categoryId: 'at' },
        { id: 'bat', label: 'bat', categoryId: 'at' },
        { id: 'can', label: 'can', categoryId: 'an' },
        { id: 'fan', label: 'fan', categoryId: 'an' },
        { id: 'pan', label: 'pan', categoryId: 'an' },
      ],
    },
    {
      id: 'ig',
      categories: [{ id: 'ig', label: '-ig words' }, { id: 'og', label: '-og words' }],
      items: [
        { id: 'big', label: 'big', categoryId: 'ig' },
        { id: 'dig', label: 'dig', categoryId: 'ig' },
        { id: 'pig', label: 'pig', categoryId: 'ig' },
        { id: 'dog', label: 'dog', categoryId: 'og' },
        { id: 'log', label: 'log', categoryId: 'og' },
        { id: 'fog', label: 'fog', categoryId: 'og' },
      ],
    },
  ];

  for (const family of wordFamilies) {
    const id = `skg-words-sort-${family.id}`;
    track(id, 'Sort the words into the right family.');
    activities.push({
      ...base(id, 'WORD_SORT', 'words', 'word-sort', 2),
      categories: family.categories,
      items: family.items,
    });
  }

  const buildWords = [
    { word: 'FROG', tiles: ['F', 'R', 'O', 'G', 'P', 'L'] },
    { word: 'STAR', tiles: ['S', 'T', 'A', 'R', 'B', 'C'] },
    { word: 'SHIP', tiles: ['S', 'H', 'I', 'P', 'K', 'M'] },
    { word: 'TREE', tiles: ['T', 'R', 'E', 'E', 'A', 'O'] },
    { word: 'BLUE', tiles: ['B', 'L', 'U', 'E', 'R', 'G'] },
    { word: 'FISH', tiles: ['F', 'I', 'S', 'H', 'P', 'T'] },
    { word: 'CAKE', tiles: ['C', 'A', 'K', 'E', 'B', 'R'] },
    { word: 'RAIN', tiles: ['R', 'A', 'I', 'N', 'S', 'T'] },
    { word: 'BOOK', tiles: ['B', 'O', 'O', 'K', 'P', 'L'] },
    { word: 'HAND', tiles: ['H', 'A', 'N', 'D', 'R', 'B'] },
  ];

  for (const entry of buildWords) {
    const id = `skg-words-build-${entry.word.toLowerCase()}`;
    track(id, `Build the word ${entry.word}.`);
    activities.push({
      ...base(id, 'WORD_BUILD', 'words', 'word-building', 2),
      word: entry.word,
      tiles: entry.tiles,
    });
  }

  return activities;
}

function buildReading() {
  const activities = [];
  const sentences = [
    { id: 'cat-mat', sentence: 'The cat sits on the mat.', image: '🐱', label: 'Cat on mat', wrong: [{ image: '🐶', label: 'Dog' }, { image: '🐦', label: 'Bird' }] },
    { id: 'boy-ball', sentence: 'The boy kicks the ball.', image: '⚽', label: 'Boy and ball', wrong: [{ image: '🏀', label: 'Basketball' }, { image: '🎾', label: 'Tennis' }] },
    { id: 'girl-read', sentence: 'The girl reads a book.', image: '📖', label: 'Girl reading', wrong: [{ image: '✏️', label: 'Writing' }, { image: '🎨', label: 'Painting' }] },
    { id: 'sun-hot', sentence: 'The sun is hot today.', image: '☀️', label: 'Hot sun', wrong: [{ image: '🌧️', label: 'Rain' }, { image: '❄️', label: 'Snow' }] },
    { id: 'bird-nest', sentence: 'The bird is in the nest.', image: '🪺', label: 'Bird in nest', wrong: [{ image: '🌳', label: 'Tree' }, { image: '🏠', label: 'House' }] },
    { id: 'fish-pond', sentence: 'The fish swims in the pond.', image: '🐟', label: 'Fish swimming', wrong: [{ image: '🦆', label: 'Duck' }, { image: '🐸', label: 'Frog' }] },
    { id: 'mom-cook', sentence: 'Mom cooks tasty food.', image: '🍲', label: 'Cooking food', wrong: [{ image: '🛒', label: 'Shopping' }, { image: '🧹', label: 'Cleaning' }] },
    { id: 'rain-wet', sentence: 'Rain makes the road wet.', image: '🌧️', label: 'Rainy road', wrong: [{ image: '🌈', label: 'Rainbow' }, { image: '⛱️', label: 'Beach' }] },
    { id: 'bus-school', sentence: 'The bus goes to school.', image: '🚌', label: 'School bus', wrong: [{ image: '🚗', label: 'Car' }, { image: '🚲', label: 'Cycle' }] },
    { id: 'bee-flower', sentence: 'The bee visits the flower.', image: '🐝', label: 'Bee and flower', wrong: [{ image: '🦋', label: 'Butterfly' }, { image: '🐞', label: 'Ladybug' }] },
    { id: 'cow-grass', sentence: 'The cow eats green grass.', image: '🐄', label: 'Cow eating', wrong: [{ image: '🐑', label: 'Sheep' }, { image: '🐐', label: 'Goat' }] },
    { id: 'star-night', sentence: 'Stars shine at night.', image: '⭐', label: 'Stars at night', wrong: [{ image: '🌙', label: 'Moon only' }, { image: '☁️', label: 'Clouds' }] },
    { id: 'apple-red', sentence: 'The apple is red and round.', image: '🍎', label: 'Red apple', wrong: [{ image: '🍌', label: 'Banana' }, { image: '🍇', label: 'Grapes' }] },
    { id: 'kite-sky', sentence: 'The kite flies in the sky.', image: '🪁', label: 'Kite flying', wrong: [{ image: '🛩️', label: 'Plane' }, { image: '🎈', label: 'Balloon' }] },
  ];

  for (const entry of sentences) {
    const id = `skg-reading-sentence-${entry.id}`;
    track(id, 'Read the sentence. Which picture matches?');
    activities.push({
      ...base(id, 'SENTENCE_READ', 'reading', 'sentence-read', 2),
      sentence: entry.sentence,
      options: [
        { id: entry.id, label: entry.label, image: entry.image },
        ...entry.wrong.map((w, index) => ({ id: `wrong-${index}`, label: w.label, image: w.image })),
      ],
      answer: entry.id,
    });
  }

  const passages = [
    {
      id: 'lost-ball',
      passage: ['Ravi lost his red ball in the park.', 'A kind girl found it and gave it back.'],
      question: 'Who found the ball?',
      options: [{ id: 'girl', label: 'A kind girl' }, { id: 'boy', label: 'A boy' }, { id: 'dog', label: 'A dog' }],
      answer: 'girl',
    },
    {
      id: 'rainy-day',
      passage: ['It was a rainy day.', 'Maya wore her yellow raincoat and boots.'],
      question: 'What did Maya wear?',
      options: [{ id: 'raincoat', label: 'Raincoat and boots' }, { id: 'hat', label: 'A hat' }, { id: 'scarf', label: 'A scarf' }],
      answer: 'raincoat',
    },
    {
      id: 'garden-seeds',
      passage: ['Grandpa planted seeds in the garden.', 'Soon small green shoots appeared.'],
      question: 'What appeared in the garden?',
      options: [{ id: 'shoots', label: 'Green shoots' }, { id: 'flowers', label: 'Big flowers' }, { id: 'rocks', label: 'Rocks' }],
      answer: 'shoots',
    },
    {
      id: 'library-book',
      passage: ['Anu went to the library.', 'She picked a storybook about a brave lion.'],
      question: 'What book did Anu pick?',
      options: [{ id: 'lion', label: 'A story about a lion' }, { id: 'fish', label: 'A book about fish' }, { id: 'car', label: 'A book about cars' }],
      answer: 'lion',
    },
    {
      id: 'picnic-lunch',
      passage: ['The family had a picnic under a big tree.', 'They ate sandwiches and juicy mangoes.'],
      question: 'What fruit did they eat?',
      options: [{ id: 'mango', label: 'Mangoes' }, { id: 'apple', label: 'Apples' }, { id: 'banana', label: 'Bananas' }],
      answer: 'mango',
    },
    {
      id: 'puppy-name',
      passage: ['Leo got a small brown puppy.', 'He named the puppy Bruno.'],
      question: 'What is the puppy\'s name?',
      options: [{ id: 'bruno', label: 'Bruno' }, { id: 'leo', label: 'Leo' }, { id: 'max', label: 'Max' }],
      answer: 'bruno',
    },
    {
      id: 'baking-cookies',
      passage: ['Mom and Sara baked cookies.', 'The kitchen smelled sweet and warm.'],
      question: 'What did they bake?',
      options: [{ id: 'cookies', label: 'Cookies' }, { id: 'bread', label: 'Bread' }, { id: 'rice', label: 'Rice' }],
      answer: 'cookies',
    },
    {
      id: 'night-sky',
      passage: ['At night, Arjun looked at the sky.', 'He counted five bright stars.'],
      question: 'How many stars did Arjun count?',
      options: [{ id: 'five', label: 'Five stars' }, { id: 'two', label: 'Two stars' }, { id: 'ten', label: 'Ten stars' }],
      answer: 'five',
    },
    {
      id: 'frog-pond',
      passage: ['A green frog sat on a lily pad.', 'It jumped into the cool pond with a splash.'],
      question: 'Where did the frog jump?',
      options: [{ id: 'pond', label: 'Into the pond' }, { id: 'tree', label: 'Into a tree' }, { id: 'house', label: 'Into a house' }],
      answer: 'pond',
    },
    {
      id: 'birthday-cake',
      passage: ['It was Riya\'s birthday.', 'Her friends sang and she blew out the candles.'],
      question: 'What did Riya blow out?',
      options: [{ id: 'candles', label: 'The candles' }, { id: 'balloons', label: 'Balloons' }, { id: 'leaves', label: 'Leaves' }],
      answer: 'candles',
    },
    {
      id: 'helping-mom',
      passage: ['Kabir helped his mom set the table.', 'He placed four plates and four spoons.'],
      question: 'How many plates did Kabir place?',
      options: [{ id: 'four', label: 'Four plates' }, { id: 'two', label: 'Two plates' }, { id: 'six', label: 'Six plates' }],
      answer: 'four',
    },
    {
      id: 'snow-man',
      passage: ['Snow fell on the hill.', 'Children built a snowman with a carrot nose.'],
      question: 'What nose did the snowman have?',
      options: [{ id: 'carrot', label: 'A carrot nose' }, { id: 'stone', label: 'A stone nose' }, { id: 'leaf', label: 'A leaf nose' }],
      answer: 'carrot',
    },
    {
      id: 'train-trip',
      passage: ['They rode a train to the city.', 'From the window they saw fields and rivers.'],
      question: 'How did they travel?',
      options: [{ id: 'train', label: 'By train' }, { id: 'bus', label: 'By bus' }, { id: 'boat', label: 'By boat' }],
      answer: 'train',
    },
    {
      id: 'ants-line',
      passage: ['Tiny ants marched in a line.', 'They carried crumbs back to their home.'],
      question: 'What did the ants carry?',
      options: [{ id: 'crumbs', label: 'Crumbs' }, { id: 'leaves', label: 'Leaves' }, { id: 'stones', label: 'Stones' }],
      answer: 'crumbs',
    },
  ];

  for (const entry of passages) {
    const id = `skg-reading-comp-${entry.id}`;
    track(id, entry.question);
    activities.push({
      ...base(id, 'READ_COMPREHEND', 'reading', 'read-comprehend', 3),
      passage: entry.passage,
      options: entry.options,
      answer: entry.answer,
    });
  }

  return activities;
}

function buildWriting() {
  const activities = [];
  const letters = 'abcdefghijklmnopqrst'.split('');

  for (const letter of letters) {
    const id = `skg-writing-letter-${letter}`;
    track(id, `Trace the letter ${letter.toUpperCase()}.`);
    activities.push({
      ...base(id, 'TRACING', 'writing', 'tracing-letters', 2),
      patternId: `letter-${letter}`,
      displayLabel: letter.toUpperCase(),
    });
  }

  for (let digit = 0; digit <= 9; digit += 1) {
    const id = `skg-writing-number-${digit}`;
    track(id, `Trace the number ${digit}.`);
    activities.push({
      ...base(id, 'TRACING', 'writing', 'tracing-numbers', 2),
      patternId: `number-${digit}`,
      displayLabel: String(digit),
    });
  }

  return activities;
}

function buildNumbers() {
  const activities = [];
  const emojis = ['🍎', '⭐', '🐶', '🌸', '🎈', '🦋', '🍌', '🐸', '🚗', '🎁'];

  for (let count = 21; count <= 40; count += 1) {
    const id = `skg-numbers-count-${count}`;
    track(id, 'How many do you see?');
    activities.push({
      ...base(id, 'COUNTING', 'numbers', 'count-objects-100', count <= 30 ? 2 : 3),
      itemEmoji: emojis[(count - 21) % emojis.length],
      count,
    });
  }

  const lineTargets = [25, 35, 45, 55, 65, 75, 85, 95, 50, 100];
  for (const target of lineTargets) {
    const min = target <= 50 ? 0 : 50;
    const max = target <= 50 ? 50 : 100;
    const id = `skg-numbers-line-${target}`;
    track(id, `Find the number ${target} on the number line.`);
    activities.push({
      ...base(id, 'NUMBER_LINE', 'numbers', 'number-line-100', 3),
      min,
      max,
      target,
    });
  }

  const placeValues = [
    { tens: 2, ones: 3, mode: 'total' },
    { tens: 3, ones: 4, mode: 'total' },
    { tens: 4, ones: 5, mode: 'total' },
    { tens: 1, ones: 7, mode: 'total' },
    { tens: 5, ones: 0, mode: 'total' },
    { tens: 2, ones: 3, mode: 'count-tens' },
    { tens: 3, ones: 4, mode: 'count-tens' },
    { tens: 4, ones: 5, mode: 'count-tens' },
    { tens: 2, ones: 3, mode: 'count-ones' },
    { tens: 3, ones: 4, mode: 'count-ones' },
    { tens: 4, ones: 5, mode: 'count-ones' },
    { tens: 6, ones: 2, mode: 'total' },
  ];

  for (const entry of placeValues) {
    const id = `skg-numbers-place-${entry.tens}${entry.ones}-${entry.mode}`;
    const text =
      entry.mode === 'total'
        ? 'What number do the blocks show?'
        : entry.mode === 'count-tens'
          ? 'How many tens?'
          : 'How many ones?';
    track(id, text);
    activities.push({
      ...base(id, 'PLACE_VALUE', 'numbers', 'place-value', 3),
      tens: entry.tens,
      ones: entry.ones,
      mode: entry.mode,
    });
  }

  return activities;
}

function buildMath() {
  const activities = [];
  let addIndex = 0;

  for (let left = 5; left <= 9; left += 1) {
    for (let right = 1; right <= 9; right += 1) {
      if (left + right > 20) continue;
      addIndex += 1;
      const id = `skg-math-add-${addIndex}`;
      track(id, 'How many in all?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'addition-within-20', 2),
        mode: 'addition',
        leftCount: left,
        rightCount: right,
        itemEmoji: addIndex % 2 === 0 ? '🍎' : '⭐',
      });
    }
  }

  let subIndex = 0;
  for (let total = 10; total <= 18; total += 2) {
    for (let subtract = 1; subtract <= 5; subtract += 1) {
      if (total - subtract < 5) continue;
      subIndex += 1;
      const id = `skg-math-sub-${subIndex}`;
      track(id, 'How many are left?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'subtraction-within-20', 3),
        mode: 'subtraction',
        totalCount: total,
        subtractCount: subtract,
        leftCount: total,
        rightCount: subtract,
        itemEmoji: subIndex % 2 === 0 ? '🐟' : '🌸',
      });
    }
  }

  let missIndex = 0;
  for (let left = 2; left <= 8; left += 1) {
    for (let right = 1; right <= 5; right += 1) {
      if (left + right > 15) continue;
      missIndex += 1;
      const id = `skg-math-missing-${missIndex}`;
      track(id, 'What number is missing?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'missing-addend', 3),
        mode: 'missing-addend',
        leftCount: left,
        sum: left + right,
        itemEmoji: '🎈',
      });
    }
  }

  return activities;
}

function buildTime() {
  const activities = [];
  const times = [
    { hour: 1, minute: 0 },
    { hour: 2, minute: 0 },
    { hour: 3, minute: 0 },
    { hour: 4, minute: 0 },
    { hour: 5, minute: 0 },
    { hour: 6, minute: 0 },
    { hour: 1, minute: 30 },
    { hour: 2, minute: 30 },
    { hour: 3, minute: 30 },
    { hour: 4, minute: 30 },
    { hour: 12, minute: 0 },
    { hour: 6, minute: 30 },
  ];

  for (const entry of times) {
    const id = `skg-time-${entry.hour}-${entry.minute}`;
    track(id, 'What time does the clock show?');
    const options = clockOptions(entry.hour, entry.minute);
    activities.push({
      ...base(id, 'CLOCK_READ', 'time', 'clock-read', 2),
      hour: entry.hour,
      minute: entry.minute,
      options,
      answer: 'correct',
    });
  }

  return activities;
}

function buildMoney() {
  const activities = [];
  const amounts = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  for (const amount of amounts) {
    const id = `skg-money-coins-${amount}`;
    track(id, `Make ₹${amount} using coins.`);
    activities.push({
      ...base(id, 'COIN_COUNT', 'money', 'coin-count', 2),
      targetAmount: amount,
    });
  }

  return activities;
}

function buildReasoning() {
  const activities = [];

  const oddSets = [
    { id: 'fruits', items: [{ id: 'apple', label: 'Apple', image: '🍎' }, { id: 'banana', label: 'Banana', image: '🍌' }, { id: 'car', label: 'Car', image: '🚗' }, { id: 'grape', label: 'Grape', image: '🍇' }], answer: 'car' },
    { id: 'animals', items: [{ id: 'dog', label: 'Dog', image: '🐶' }, { id: 'cat', label: 'Cat', image: '🐱' }, { id: 'cow', label: 'Cow', image: '🐄' }, { id: 'chair', label: 'Chair', image: '🪑' }], answer: 'chair' },
    { id: 'shapes', items: [{ id: 'circle', label: 'Circle', image: '⭕' }, { id: 'square', label: 'Square', image: '🟥' }, { id: 'triangle', label: 'Triangle', image: '🔺' }, { id: 'fish', label: 'Fish', image: '🐟' }], answer: 'fish' },
    { id: 'weather', items: [{ id: 'sun', label: 'Sun', image: '☀️' }, { id: 'rain', label: 'Rain', image: '🌧️' }, { id: 'cloud', label: 'Cloud', image: '☁️' }, { id: 'apple', label: 'Apple', image: '🍎' }], answer: 'apple' },
    { id: 'transport', items: [{ id: 'bus', label: 'Bus', image: '🚌' }, { id: 'train', label: 'Train', image: '🚆' }, { id: 'plane', label: 'Plane', image: '✈️' }, { id: 'tree', label: 'Tree', image: '🌳' }], answer: 'tree' },
    { id: 'clothes', items: [{ id: 'hat', label: 'Hat', image: '🎩' }, { id: 'shoe', label: 'Shoe', image: '👟' }, { id: 'shirt', label: 'Shirt', image: '👕' }, { id: 'banana', label: 'Banana', image: '🍌' }], answer: 'banana' },
    { id: 'tools', items: [{ id: 'hammer', label: 'Hammer', image: '🔨' }, { id: 'wrench', label: 'Wrench', image: '🔧' }, { id: 'screw', label: 'Screw', image: '🔩' }, { id: 'flower', label: 'Flower', image: '🌸' }], answer: 'flower' },
  ];

  for (const set of oddSets) {
    const id = `skg-reasoning-odd-${set.id}`;
    track(id, 'Which one does not belong?');
    activities.push({
      ...base(id, 'ODD_ONE_OUT', 'reasoning', 'odd-one-out', 2),
      items: set.items,
      answer: set.answer,
    });
  }

  const sortSets = [
    {
      id: 'living',
      categories: [{ id: 'living', label: 'Living things' }, { id: 'nonliving', label: 'Non-living things' }],
      items: [
        { id: 'dog', label: 'Dog', image: '🐶', categoryId: 'living' },
        { id: 'tree', label: 'Tree', image: '🌳', categoryId: 'living' },
        { id: 'rock', label: 'Rock', image: '🪨', categoryId: 'nonliving' },
        { id: 'car', label: 'Car', image: '🚗', categoryId: 'nonliving' },
      ],
    },
    {
      id: 'food-groups',
      categories: [{ id: 'fruit', label: 'Fruits' }, { id: 'veg', label: 'Vegetables' }],
      items: [
        { id: 'apple', label: 'Apple', image: '🍎', categoryId: 'fruit' },
        { id: 'banana', label: 'Banana', image: '🍌', categoryId: 'fruit' },
        { id: 'carrot', label: 'Carrot', image: '🥕', categoryId: 'veg' },
        { id: 'potato', label: 'Potato', image: '🥔', categoryId: 'veg' },
      ],
    },
  ];

  for (const set of sortSets) {
    const id = `skg-reasoning-sort-${set.id}`;
    track(id, 'Sort each item into the right group.');
    activities.push({
      ...base(id, 'SORT_CATEGORY', 'reasoning', 'sort-category', 2),
      categories: set.categories,
      items: set.items,
    });
  }

  const sequences = [
    { id: 'seed-plant', items: [{ id: 'seed', label: 'Seed', image: '🌰' }, { id: 'sprout', label: 'Sprout', image: '🌱' }, { id: 'plant', label: 'Plant', image: '🌿' }, { id: 'flower', label: 'Flower', image: '🌸' }] },
    { id: 'egg-butterfly', items: [{ id: 'egg', label: 'Egg', image: '🥚' }, { id: 'caterpillar', label: 'Caterpillar', image: '🐛' }, { id: 'cocoon', label: 'Cocoon', image: '🛖' }, { id: 'butterfly', label: 'Butterfly', image: '🦋' }] },
    { id: 'morning-day', items: [{ id: 'wake', label: 'Wake up', image: '⏰' }, { id: 'breakfast', label: 'Breakfast', image: '🍳' }, { id: 'school', label: 'School', image: '🏫' }, { id: 'play', label: 'Play', image: '⚽' }] },
    { id: 'paint-picture', items: [{ id: 'paper', label: 'Paper', image: '📄' }, { id: 'draw', label: 'Draw', image: '✏️' }, { id: 'color', label: 'Color', image: '🎨' }, { id: 'frame', label: 'Frame', image: '🖼️' }] },
    { id: 'bake-cake', items: [{ id: 'mix', label: 'Mix', image: '🥣' }, { id: 'bake', label: 'Bake', image: '🔥' }, { id: 'cool', label: 'Cool', image: '❄️' }, { id: 'eat', label: 'Eat', image: '🍰' }] },
    { id: 'build-house', items: [{ id: 'plan', label: 'Plan', image: '📐' }, { id: 'bricks', label: 'Bricks', image: '🧱' }, { id: 'roof', label: 'Roof', image: '🏠' }, { id: 'door', label: 'Door', image: '🚪' }] },
  ];

  for (const seq of sequences) {
    const id = `skg-reasoning-seq-${seq.id}`;
    track(id, 'Tap the pictures in the correct order.');
    activities.push({
      ...base(id, 'SEQUENCE_ORDER', 'reasoning', 'sequence-order', 3),
      items: seq.items,
    });
  }

  return activities;
}

function writePack(subjectId, activities) {
  const dir = join(contentRoot, subjectId);
  mkdirSync(dir, { recursive: true });
  const pack = { ageGroup: 'skg', activities };
  writeFileSync(join(dir, 'activities.json'), `${JSON.stringify(pack, null, 2)}\n`, 'utf8');
  return activities.length;
}

const packs = [
  ['phonics', buildPhonics()],
  ['words', buildWords()],
  ['reading', buildReading()],
  ['writing', buildWriting()],
  ['numbers', buildNumbers()],
  ['math', buildMath()],
  ['time', buildTime()],
  ['money', buildMoney()],
  ['reasoning', buildReasoning()],
];

let total = 0;
for (const [subjectId, activities] of packs) {
  total += writePack(subjectId, activities);
}

const enLocale = JSON.parse(readFileSync(enLocalePath, 'utf8'));
enLocale.activities = { ...enLocale.activities, ...instructions };
writeFileSync(enLocalePath, `${JSON.stringify(enLocale, null, 2)}\n`, 'utf8');

console.log(`Generated ${total} SKG activities across ${packs.length} subject packs.`);
console.log(`Added ${Object.keys(instructions).length} English instruction keys.`);
