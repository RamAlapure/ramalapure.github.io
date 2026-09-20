import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content', 'grade1');
const enLocalePath = join(root, 'src', 'learn', 'i18n', 'locales', 'en.json');

const instructions = {};

function track(id, text) {
  instructions[id] = text;
}

function base(id, type, subjectId, skill, outcomeCode, difficulty = 2) {
  return {
    id,
    type,
    subjectId,
    skill,
    outcomeCode,
    ageGroup: 'grade1',
    difficulty,
    instructionKey: id,
  };
}

function buildNumbers() {
  const activities = [];
  const emojis = ['🍎', '⭐', '🐶', '🌸', '🎈', '🦋', '🍌', '🐸', '🚗', '🎁'];

  for (let count = 41; count <= 100; count += 3) {
    const id = `g1-numbers-count-${count}`;
    track(id, 'How many do you see?');
    activities.push({
      ...base(id, 'COUNTING', 'numbers', 'count-objects-100', 'FS.N1.1', count <= 70 ? 2 : 3),
      itemEmoji: emojis[(count - 41) % emojis.length],
      count,
    });
  }

  const lineTargets = [15, 25, 35, 45, 55, 65, 75, 85, 95, 50, 60, 100];
  for (const target of lineTargets) {
    const min = target <= 50 ? 0 : 50;
    const max = target <= 50 ? 50 : 100;
    const id = `g1-numbers-line-${target}`;
    track(id, `Find the number ${target} on the number line.`);
    activities.push({
      ...base(id, 'NUMBER_LINE', 'numbers', 'number-sequence-100', 'FS.N1.4', 3),
      min,
      max,
      target,
    });
  }

  for (let tens = 1; tens <= 9; tens += 1) {
    for (const ones of [0, 3, 7]) {
      if (tens === 9 && ones > 5) continue;
      const id = `g1-numbers-place-${tens}${ones}`;
      track(id, 'What number do the blocks show?');
      activities.push({
        ...base(id, 'PLACE_VALUE', 'numbers', 'place-value-100', 'FS.N1.3', 3),
        tens,
        ones,
        mode: 'total',
      });
    }
  }

  return activities;
}

function buildMath() {
  const activities = [];
  let addIndex = 0;

  for (let left = 6; left <= 12; left += 1) {
    for (let right = 5; right <= 12; right += 1) {
      const sum = left + right;
      if (sum < 11 || sum > 24) continue;
      addIndex += 1;
      const id = `g1-math-add-${addIndex}`;
      track(id, 'How many in all?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'addition-within-100', 'FS.N1.2', sum <= 15 ? 2 : 3),
        mode: 'addition',
        leftCount: left,
        rightCount: right,
        itemEmoji: addIndex % 2 === 0 ? '🍎' : '⭐',
      });
    }
  }

  for (let left = 15; left <= 35; left += 5) {
    for (let right = 4; right <= 15; right += 4) {
      if (left + right > 50) continue;
      addIndex += 1;
      const id = `g1-math-add-big-${addIndex}`;
      track(id, 'Add the two groups.');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'addition-within-100', 'FS.N1.2', 3),
        mode: 'addition',
        leftCount: left,
        rightCount: right,
        itemEmoji: '🌸',
      });
    }
  }

  let subIndex = 0;
  for (let total = 12; total <= 30; total += 2) {
    for (let subtract = 2; subtract <= 8; subtract += 2) {
      if (total - subtract < 4) continue;
      subIndex += 1;
      const id = `g1-math-sub-${subIndex}`;
      track(id, 'How many are left?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'subtraction-within-100', 'FS.N1.2', 3),
        mode: 'subtraction',
        totalCount: total,
        subtractCount: subtract,
        leftCount: total,
        rightCount: subtract,
        itemEmoji: '🐟',
      });
    }
  }

  let missIndex = 0;
  for (let left = 8; left <= 25; left += 3) {
    for (let right = 3; right <= 12; right += 3) {
      if (left + right > 40) continue;
      missIndex += 1;
      const id = `g1-math-missing-${missIndex}`;
      track(id, 'What number is missing?');
      activities.push({
        ...base(id, 'ADDITION', 'math', 'missing-addend-100', 'FS.N1.2', 3),
        mode: 'missing-addend',
        leftCount: left,
        sum: left + right,
        itemEmoji: '🎈',
      });
    }
  }

  return activities;
}

function buildReading() {
  const activities = [];
  const sentences = [
    { id: 'park-kite', sentence: 'Rohan flew a red kite in the windy park.', image: '🪁', label: 'Flying a kite', wrong: [{ image: '🏊', label: 'Swimming' }, { image: '🛒', label: 'Shopping' }] },
    { id: 'library-book', sentence: 'Sita borrowed a storybook from the school library.', image: '📚', label: 'Library books', wrong: [{ image: '🍳', label: 'Cooking' }, { image: '⚽', label: 'Playing football' }] },
    { id: 'farm-hens', sentence: 'The farmer feeds the hens every morning.', image: '🐔', label: 'Farm hens', wrong: [{ image: '🐠', label: 'Fish tank' }, { image: '🚂', label: 'Train ride' }] },
    { id: 'rain-umbrella', sentence: 'We opened our umbrellas when the rain began.', image: '☔', label: 'Rain umbrellas', wrong: [{ image: '🏖️', label: 'Beach day' }, { image: '🔥', label: 'Campfire' }] },
    { id: 'doctor-help', sentence: 'The doctor helped the boy feel better.', image: '👨‍⚕️', label: 'Doctor visit', wrong: [{ image: '🎪', label: 'Circus' }, { image: '🎸', label: 'Concert' }] },
    { id: 'bake-bread', sentence: 'Grandma baked fresh bread in the oven.', image: '🍞', label: 'Fresh bread', wrong: [{ image: '🧊', label: 'Ice cubes' }, { image: '🥗', label: 'Salad only' }] },
    { id: 'plant-seed', sentence: 'They planted a seed and watered it daily.', image: '🌱', label: 'Planting seeds', wrong: [{ image: '🏔️', label: 'Mountain climb' }, { image: '🎿', label: 'Skiing' }] },
    { id: 'post-letter', sentence: 'Amit posted a letter to his grandmother.', image: '✉️', label: 'Posting a letter', wrong: [{ image: '📺', label: 'Watching TV' }, { image: '🛏️', label: 'Sleeping' }] },
    { id: 'team-win', sentence: 'Our team won the match with a last goal.', image: '🏆', label: 'Winning match', wrong: [{ image: '😴', label: 'Napping' }, { image: '🧹', label: 'Cleaning room' }] },
    { id: 'moon-night', sentence: 'The bright moon lit up the quiet village.', image: '🌙', label: 'Moon at night', wrong: [{ image: '🌞', label: 'Noon sun' }, { image: '🌈', label: 'Rainbow only' }] },
    { id: 'river-bridge', sentence: 'We crossed the old bridge over the river.', image: '🌉', label: 'River bridge', wrong: [{ image: '🏜️', label: 'Desert' }, { image: '🎢', label: 'Roller coaster' }] },
    { id: 'puppy-play', sentence: 'The playful puppy chased the yellow ball.', image: '🐶', label: 'Puppy playing', wrong: [{ image: '🦉', label: 'Owl' }, { image: '🐢', label: 'Turtle' }] },
    { id: 'art-class', sentence: 'Children painted colorful flowers in art class.', image: '🎨', label: 'Art class', wrong: [{ image: '🏃', label: 'Running race' }, { image: '🧮', label: 'Abacus only' }] },
    { id: 'bus-stop', sentence: 'Students waited at the bus stop after school.', image: '🚏', label: 'Bus stop', wrong: [{ image: '🚁', label: 'Helicopter' }, { image: '⛵', label: 'Sailing' }] },
    { id: 'honey-bee', sentence: 'Busy bees collect nectar from flowers.', image: '🐝', label: 'Bees and flowers', wrong: [{ image: '🦈', label: 'Shark' }, { image: '🐧', label: 'Penguin' }] },
    { id: 'snow-hill', sentence: 'Children rolled big snowballs down the hill.', image: '⛄', label: 'Snow fun', wrong: [{ image: '🌵', label: 'Cactus' }, { image: '🥥', label: 'Coconut tree' }] },
    { id: 'music-class', sentence: 'The class clapped along to a happy song.', image: '🎵', label: 'Music class', wrong: [{ image: '🔧', label: 'Fixing tools' }, { image: '📐', label: 'Measuring only' }] },
    { id: 'market-fruit', sentence: 'Mother bought ripe mangoes from the market.', image: '🥭', label: 'Market mangoes', wrong: [{ image: '🧊', label: 'Ice factory' }, { image: '🪨', label: 'Rocks' }] },
    { id: 'nest-birds', sentence: 'Two baby birds waited in the cozy nest.', image: '🪺', label: 'Birds in nest', wrong: [{ image: '🏠', label: 'Brick house' }, { image: '🚗', label: 'Garage' }] },
    { id: 'clean-park', sentence: 'Volunteers cleaned the park on Sunday.', image: '🧹', label: 'Cleaning park', wrong: [{ image: '🎮', label: 'Video games' }, { image: '🍕', label: 'Pizza party only' }] },
  ];

  for (const entry of sentences) {
    const id = `g1-reading-sentence-${entry.id}`;
    track(id, 'Read the sentence. Which picture matches?');
    activities.push({
      ...base(id, 'SENTENCE_READ', 'reading', 'reading-sentences', 'FS.L1.1', 2),
      sentence: entry.sentence,
      options: [
        { id: entry.id, label: entry.label, image: entry.image },
        ...entry.wrong.map((w, index) => ({ id: `wrong-${index}`, label: w.label, image: w.image })),
      ],
      answer: entry.id,
    });
  }

  const passages = [
    { id: 'science-fair', passage: ['The school held a science fair on Friday.', 'Ravi showed a volcano model that bubbled safely.', 'Judges gave him a blue ribbon for creativity.'], question: 'What did Ravi show?', options: [{ id: 'volcano', label: 'A volcano model' }, { id: 'robot', label: 'A robot' }, { id: 'kite', label: 'A kite' }], answer: 'volcano' },
    { id: 'field-trip', passage: ['Class Four visited the city museum.', 'They saw dinosaur bones and old pottery.', 'The guide explained how people lived long ago.'], question: 'Where did the class go?', options: [{ id: 'museum', label: 'The museum' }, { id: 'zoo', label: 'The zoo' }, { id: 'beach', label: 'The beach' }], answer: 'museum' },
    { id: 'garden-harvest', passage: ['The school garden was full of vegetables.', 'Students picked tomatoes, carrots, and beans.', 'They made a healthy salad for lunch.'], question: 'What did they make for lunch?', options: [{ id: 'salad', label: 'A healthy salad' }, { id: 'cake', label: 'A birthday cake' }, { id: 'soup', label: 'Only soup' }], answer: 'salad' },
    { id: 'lost-pencil', passage: ['Meera could not find her new pencil.', 'She looked in her bag and under the desk.', 'Her friend returned it after art class.'], question: 'Who returned the pencil?', options: [{ id: 'friend', label: 'Her friend' }, { id: 'teacher', label: 'The principal' }, { id: 'stranger', label: 'A stranger' }], answer: 'friend' },
    { id: 'storm-night', passage: ['A loud storm woke the family at night.', 'They moved to the safe room with flashlights.', 'By morning the rain had stopped.'], question: 'When did the rain stop?', options: [{ id: 'morning', label: 'By morning' }, { id: 'noon', label: 'At noon' }, { id: 'never', label: 'It never stopped' }], answer: 'morning' },
    { id: 'charity-drive', passage: ['The school collected clothes for families in need.', 'Each class packed boxes with warm sweaters.', 'A truck took the donations to the shelter.'], question: 'What was collected?', options: [{ id: 'clothes', label: 'Clothes' }, { id: 'toys', label: 'Only toys' }, { id: 'books', label: 'Only books' }], answer: 'clothes' },
    { id: 'swim-lesson', passage: ['Kabir took his first swimming lesson.', 'He practiced floating with a coach nearby.', 'By the end he could swim a short lap.'], question: 'What did Kabir learn?', options: [{ id: 'swim', label: 'To swim a short lap' }, { id: 'dive', label: 'To dive deep' }, { id: 'sail', label: 'To sail a boat' }], answer: 'swim' },
    { id: 'map-project', passage: ['Students drew maps of their neighborhoods.', 'They marked homes, parks, and the school.', 'The teacher hung the maps on the wall.'], question: 'What did students draw?', options: [{ id: 'maps', label: 'Maps of neighborhoods' }, { id: 'faces', label: 'Self portraits' }, { id: 'charts', label: 'Weather charts' }], answer: 'maps' },
    { id: 'bird-watch', passage: ['The nature club watched birds near the lake.', 'They counted eight egrets and two kingfishers.', 'They wrote the names in their notebooks.'], question: 'Where did they watch birds?', options: [{ id: 'lake', label: 'Near the lake' }, { id: 'mall', label: 'At the mall' }, { id: 'stadium', label: 'In a stadium' }], answer: 'lake' },
    { id: 'bicycle-repair', passage: ['Arjun\'s bicycle chain came loose.', 'His uncle tightened it with a small tool.', 'Arjun rode safely to school the next day.'], question: 'Who fixed the bicycle?', options: [{ id: 'uncle', label: 'His uncle' }, { id: 'neighbor', label: 'A neighbor dog' }, { id: 'mailman', label: 'The mail carrier' }], answer: 'uncle' },
    { id: 'play-rehearsal', passage: ['The drama club rehearsed a short play.', 'They practiced lines about a brave explorer.', 'Parents clapped loudly on opening night.'], question: 'What did the club rehearse?', options: [{ id: 'play', label: 'A short play' }, { id: 'dance', label: 'A dance only' }, { id: 'song', label: 'A song only' }], answer: 'play' },
    { id: 'recycle-day', passage: ['On recycle day students sorted paper and plastic.', 'They learned how recycling saves trees.', 'The bins were full by afternoon.'], question: 'What did students sort?', options: [{ id: 'recycle', label: 'Paper and plastic' }, { id: 'food', label: 'Only food waste' }, { id: 'metal', label: 'Only metal' }], answer: 'recycle' },
    { id: 'math-puzzle', passage: ['The teacher gave a puzzle with number clues.', 'Anita solved it by adding tens and ones.', 'She shared her method with the class.'], question: 'How did Anita solve the puzzle?', options: [{ id: 'tens', label: 'By adding tens and ones' }, { id: 'guess', label: 'By guessing' }, { id: 'skip', label: 'She skipped it' }], answer: 'tens' },
    { id: 'pet-hamster', passage: ['The class pet is a brown hamster named Coco.', 'Students take turns filling the water bottle.', 'Coco runs on the wheel after lunch.'], question: 'What is the class pet?', options: [{ id: 'hamster', label: 'A hamster named Coco' }, { id: 'rabbit', label: 'A rabbit' }, { id: 'parrot', label: 'A parrot' }], answer: 'hamster' },
    { id: 'festival-lamps', passage: ['Families lit lamps for the festival evening.', 'Children wore new clothes and shared sweets.', 'The street glowed with colorful lights.'], question: 'What did families light?', options: [{ id: 'lamps', label: 'Lamps' }, { id: 'candles', label: 'Only candles on cake' }, { id: 'torches', label: 'Camp torches' }], answer: 'lamps' },
    { id: 'hike-hill', passage: ['The scouts hiked up a small forest hill.', 'They spotted a deer and many butterflies.', 'They rested near a cool stream.'], question: 'What animal did they spot?', options: [{ id: 'deer', label: 'A deer' }, { id: 'lion', label: 'A lion' }, { id: 'whale', label: 'A whale' }], answer: 'deer' },
    { id: 'pen-pal', passage: ['Isha wrote to her pen pal in another city.', 'She described her school and favorite sport.', 'A reply arrived two weeks later.'], question: 'Who wrote to a pen pal?', options: [{ id: 'isha', label: 'Isha' }, { id: 'teacher', label: 'The coach' }, { id: 'principal', label: 'The guard' }], answer: 'isha' },
    { id: 'weather-chart', passage: ['Each morning the class recorded the weather.', 'They used sunny, cloudy, or rainy symbols.', 'At month end they made a bar chart.'], question: 'What did they record each morning?', options: [{ id: 'weather', label: 'The weather' }, { id: 'lunch', label: 'Lunch menu' }, { id: 'shoes', label: 'Shoe sizes' }], answer: 'weather' },
    { id: 'book-fair', passage: ['The annual book fair opened in the hall.', 'Leo chose a book about space travel.', 'He read the first chapter that night.'], question: 'What kind of book did Leo choose?', options: [{ id: 'space', label: 'About space travel' }, { id: 'cooking', label: 'About cooking' }, { id: 'fashion', label: 'About fashion' }], answer: 'space' },
    { id: 'tree-planting', passage: ['Volunteers planted neem trees along the road.', 'Each tree had a small name tag.', 'They promised to water them every week.'], question: 'What trees were planted?', options: [{ id: 'neem', label: 'Neem trees' }, { id: 'palm', label: 'Palm trees only' }, { id: 'pine', label: 'Pine trees only' }], answer: 'neem' },
  ];

  for (const entry of passages) {
    const id = `g1-reading-comp-${entry.id}`;
    track(id, entry.question);
    activities.push({
      ...base(id, 'READ_COMPREHEND', 'reading', 'reading-comprehension', 'FS.L1.2', 3),
      passage: entry.passage,
      options: entry.options,
      answer: entry.answer,
    });
  }

  const words = [
    { word: 'PLANET', tiles: ['P', 'L', 'A', 'N', 'E', 'T', 'R', 'S'] },
    { word: 'RIVER', tiles: ['R', 'I', 'V', 'E', 'R', 'L', 'M'] },
    { word: 'STORM', tiles: ['S', 'T', 'O', 'R', 'M', 'P', 'L'] },
    { word: 'BRAVE', tiles: ['B', 'R', 'A', 'V', 'E', 'C', 'K'] },
    { word: 'LIGHT', tiles: ['L', 'I', 'G', 'H', 'T', 'N', 'B'] },
    { word: 'WORLD', tiles: ['W', 'O', 'R', 'L', 'D', 'P', 'A'] },
    { word: 'SMART', tiles: ['S', 'M', 'A', 'R', 'T', 'B', 'C'] },
    { word: 'GRAPE', tiles: ['G', 'R', 'A', 'P', 'E', 'L', 'T'] },
    { word: 'CHAIR', tiles: ['C', 'H', 'A', 'I', 'R', 'B', 'T'] },
    { word: 'CLOUD', tiles: ['C', 'L', 'O', 'U', 'D', 'R', 'P'] },
  ];

  for (const entry of words) {
    const id = `g1-reading-word-${entry.word.toLowerCase()}`;
    track(id, `Build the word ${entry.word}.`);
    activities.push({
      ...base(id, 'WORD_BUILD', 'reading', 'reading-comprehension', 'FS.L1.3', 3),
      word: entry.word,
      tiles: entry.tiles,
    });
  }

  return activities;
}

function buildWriting() {
  const activities = [];
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

  for (const letter of letters) {
    const id = `g1-writing-letter-${letter}`;
    track(id, `Trace the letter ${letter.toUpperCase()}.`);
    activities.push({
      ...base(id, 'TRACING', 'writing', 'writing-fluency', 'FS.W1.1', 2),
      patternId: `letter-${letter}`,
      displayLabel: letter.toUpperCase(),
    });
  }

  for (let digit = 0; digit <= 9; digit += 1) {
    const id = `g1-writing-number-${digit}`;
    track(id, `Trace the number ${digit}.`);
    activities.push({
      ...base(id, 'TRACING', 'writing', 'writing-fluency', 'FS.W1.1', 2),
      patternId: `number-${digit}`,
      displayLabel: String(digit),
    });
  }

  return activities;
}

function buildReasoning() {
  const activities = [];
  const oddSets = [
    { id: 'shapes-odd', items: [{ id: 'sq', label: 'Square', image: '🟥' }, { id: 'tri', label: 'Triangle', image: '🔺' }, { id: 'rect', label: 'Rectangle', image: '🟧' }, { id: 'apple', label: 'Apple', image: '🍎' }], answer: 'apple' },
    { id: 'transport-odd', items: [{ id: 'bus', label: 'Bus', image: '🚌' }, { id: 'train', label: 'Train', image: '🚆' }, { id: 'plane', label: 'Plane', image: '✈️' }, { id: 'tree', label: 'Tree', image: '🌳' }], answer: 'tree' },
    { id: 'weather-odd', items: [{ id: 'sun', label: 'Sun', image: '☀️' }, { id: 'rain', label: 'Rain', image: '🌧️' }, { id: 'wind', label: 'Wind', image: '💨' }, { id: 'chair', label: 'Chair', image: '🪑' }], answer: 'chair' },
    { id: 'food-odd', items: [{ id: 'rice', label: 'Rice', image: '🍚' }, { id: 'bread', label: 'Bread', image: '🍞' }, { id: 'milk', label: 'Milk', image: '🥛' }, { id: 'ball', label: 'Ball', image: '⚽' }], answer: 'ball' },
    { id: 'body-odd', items: [{ id: 'hand', label: 'Hand', image: '✋' }, { id: 'foot', label: 'Foot', image: '🦶' }, { id: 'eye', label: 'Eye', image: '👁️' }, { id: 'car', label: 'Car', image: '🚗' }], answer: 'car' },
    { id: 'school-odd', items: [{ id: 'book', label: 'Book', image: '📖' }, { id: 'pen', label: 'Pen', image: '🖊️' }, { id: 'desk', label: 'Desk', image: '🪑' }, { id: 'fish', label: 'Fish', image: '🐟' }], answer: 'fish' },
    { id: 'season-odd', items: [{ id: 'spring', label: 'Spring', image: '🌸' }, { id: 'summer', label: 'Summer', image: '☀️' }, { id: 'winter', label: 'Winter', image: '❄️' }, { id: 'spoon', label: 'Spoon', image: '🥄' }], answer: 'spoon' },
    { id: 'music-odd', items: [{ id: 'drum', label: 'Drum', image: '🥁' }, { id: 'flute', label: 'Flute', image: '🎵' }, { id: 'guitar', label: 'Guitar', image: '🎸' }, { id: 'lamp', label: 'Lamp', image: '💡' }], answer: 'lamp' },
  ];

  for (const set of oddSets) {
    const id = `g1-reasoning-odd-${set.id}`;
    track(id, 'Which one does not belong?');
    activities.push({
      ...base(id, 'ODD_ONE_OUT', 'reasoning', 'reasoning-grade1', 'FS.R1.1', 2),
      items: set.items,
      answer: set.answer,
    });
  }

  const sortSets = [
    {
      id: 'living-nonliving',
      categories: [{ id: 'living', label: 'Living' }, { id: 'nonliving', label: 'Non-living' }],
      items: [
        { id: 'cat', label: 'Cat', image: '🐱', categoryId: 'living' },
        { id: 'plant', label: 'Plant', image: '🌿', categoryId: 'living' },
        { id: 'rock', label: 'Rock', image: '🪨', categoryId: 'nonliving' },
        { id: 'table', label: 'Table', image: '🪑', categoryId: 'nonliving' },
      ],
    },
    {
      id: 'land-water',
      categories: [{ id: 'land', label: 'Land animals' }, { id: 'water', label: 'Water animals' }],
      items: [
        { id: 'lion', label: 'Lion', image: '🦁', categoryId: 'land' },
        { id: 'elephant', label: 'Elephant', image: '🐘', categoryId: 'land' },
        { id: 'fish', label: 'Fish', image: '🐟', categoryId: 'water' },
        { id: 'whale', label: 'Whale', image: '🐋', categoryId: 'water' },
      ],
    },
    {
      id: 'day-night',
      categories: [{ id: 'day', label: 'Day sky' }, { id: 'night', label: 'Night sky' }],
      items: [
        { id: 'sun', label: 'Sun', image: '☀️', categoryId: 'day' },
        { id: 'cloud', label: 'Cloud', image: '☁️', categoryId: 'day' },
        { id: 'moon', label: 'Moon', image: '🌙', categoryId: 'night' },
        { id: 'star', label: 'Star', image: '⭐', categoryId: 'night' },
      ],
    },
    {
      id: 'healthy-junk',
      categories: [{ id: 'healthy', label: 'Healthy food' }, { id: 'junk', label: 'Sometimes food' }],
      items: [
        { id: 'apple', label: 'Apple', image: '🍎', categoryId: 'healthy' },
        { id: 'carrot', label: 'Carrot', image: '🥕', categoryId: 'healthy' },
        { id: 'chips', label: 'Chips', image: '🍟', categoryId: 'junk' },
        { id: 'candy', label: 'Candy', image: '🍬', categoryId: 'junk' },
      ],
    },
    {
      id: 'hot-cold',
      categories: [{ id: 'hot', label: 'Hot places' }, { id: 'cold', label: 'Cold places' }],
      items: [
        { id: 'desert', label: 'Desert', image: '🏜️', categoryId: 'hot' },
        { id: 'beach', label: 'Sunny beach', image: '🏖️', categoryId: 'hot' },
        { id: 'snow', label: 'Snowy hill', image: '🏔️', categoryId: 'cold' },
        { id: 'ice', label: 'Iceberg', image: '🧊', categoryId: 'cold' },
      ],
    },
    {
      id: 'indoor-outdoor',
      categories: [{ id: 'indoor', label: 'Indoor' }, { id: 'outdoor', label: 'Outdoor' }],
      items: [
        { id: 'bed', label: 'Bedroom', image: '🛏️', categoryId: 'indoor' },
        { id: 'kitchen', label: 'Kitchen', image: '🍳', categoryId: 'indoor' },
        { id: 'park', label: 'Park', image: '🌳', categoryId: 'outdoor' },
        { id: 'playground', label: 'Playground', image: '🛝', categoryId: 'outdoor' },
      ],
    },
    {
      id: 'tools-materials',
      categories: [{ id: 'tool', label: 'Tools' }, { id: 'material', label: 'Materials' }],
      items: [
        { id: 'hammer', label: 'Hammer', image: '🔨', categoryId: 'tool' },
        { id: 'scissors', label: 'Scissors', image: '✂️', categoryId: 'tool' },
        { id: 'wood', label: 'Wood', image: '🪵', categoryId: 'material' },
        { id: 'cloth', label: 'Cloth', image: '🧵', categoryId: 'material' },
      ],
    },
    {
      id: 'city-village',
      categories: [{ id: 'city', label: 'City' }, { id: 'village', label: 'Village' }],
      items: [
        { id: 'building', label: 'Tall building', image: '🏢', categoryId: 'city' },
        { id: 'traffic', label: 'Traffic', image: '🚦', categoryId: 'city' },
        { id: 'farm', label: 'Farm', image: '🌾', categoryId: 'village' },
        { id: 'well', label: 'Well', image: '🪣', categoryId: 'village' },
      ],
    },
  ];

  for (const set of sortSets) {
    const id = `g1-reasoning-sort-${set.id}`;
    track(id, 'Sort each item into the right group.');
    activities.push({
      ...base(id, 'SORT_CATEGORY', 'reasoning', 'reasoning-grade1', 'FS.R1.2', 2),
      categories: set.categories,
      items: set.items,
    });
  }

  const sequences = [
    { id: 'day-routine', items: [{ id: 'wake', label: 'Wake up', image: '⏰' }, { id: 'brush', label: 'Brush teeth', image: '🪥' }, { id: 'breakfast', label: 'Breakfast', image: '🥣' }, { id: 'school', label: 'Go to school', image: '🏫' }] },
    { id: 'plant-grow', items: [{ id: 'seed', label: 'Seed', image: '🌰' }, { id: 'sprout', label: 'Sprout', image: '🌱' }, { id: 'plant', label: 'Plant', image: '🌿' }, { id: 'fruit', label: 'Fruit', image: '🍎' }] },
    { id: 'letter-post', items: [{ id: 'write', label: 'Write letter', image: '✍️' }, { id: 'envelope', label: 'Put in envelope', image: '✉️' }, { id: 'post', label: 'Post it', image: '📮' }, { id: 'deliver', label: 'Delivered', image: '📬' }] },
    { id: 'bake-cookies', items: [{ id: 'mix', label: 'Mix dough', image: '🥣' }, { id: 'shape', label: 'Shape cookies', image: '🍪' }, { id: 'bake', label: 'Bake', image: '🔥' }, { id: 'cool', label: 'Cool and eat', image: '😋' }] },
    { id: 'rain-cycle', items: [{ id: 'evaporate', label: 'Water rises', image: '💧' }, { id: 'cloud', label: 'Clouds form', image: '☁️' }, { id: 'rain', label: 'Rain falls', image: '🌧️' }, { id: 'river', label: 'Flows to river', image: '🏞️' }] },
    { id: 'build-tower', items: [{ id: 'base', label: 'Wide base', image: '🧱' }, { id: 'middle', label: 'Middle blocks', image: '🟧' }, { id: 'top', label: 'Narrow top', image: '🔺' }, { id: 'flag', label: 'Add flag', image: '🚩' }] },
    { id: 'butterfly-life', items: [{ id: 'egg', label: 'Egg', image: '🥚' }, { id: 'caterpillar', label: 'Caterpillar', image: '🐛' }, { id: 'chrysalis', label: 'Chrysalis', image: '🛖' }, { id: 'butterfly', label: 'Butterfly', image: '🦋' }] },
    { id: 'team-project', items: [{ id: 'plan', label: 'Plan', image: '📋' }, { id: 'share', label: 'Share tasks', image: '🤝' }, { id: 'build', label: 'Build', image: '🔧' }, { id: 'present', label: 'Present', image: '🎤' }] },
    { id: 'seasons', items: [{ id: 'spring', label: 'Spring', image: '🌸' }, { id: 'summer', label: 'Summer', image: '☀️' }, { id: 'autumn', label: 'Autumn', image: '🍂' }, { id: 'winter', label: 'Winter', image: '❄️' }] },
  ];

  for (const seq of sequences) {
    const id = `g1-reasoning-seq-${seq.id}`;
    track(id, 'Tap the pictures in the correct order.');
    activities.push({
      ...base(id, 'SEQUENCE_ORDER', 'reasoning', 'reasoning-grade1', 'FS.R1.2', 3),
      items: seq.items,
    });
  }

  return activities;
}

function writePack(subjectId, activities) {
  const dir = join(contentRoot, subjectId);
  mkdirSync(dir, { recursive: true });
  const pack = { ageGroup: 'grade1', activities };
  writeFileSync(join(dir, 'activities.json'), `${JSON.stringify(pack, null, 2)}\n`, 'utf8');
  return activities.length;
}

const packs = [
  ['numbers', buildNumbers()],
  ['math', buildMath()],
  ['reading', buildReading()],
  ['writing', buildWriting()],
  ['reasoning', buildReasoning()],
];

let total = 0;
for (const [subjectId, activities] of packs) {
  total += writePack(subjectId, activities);
}

const enLocale = JSON.parse(readFileSync(enLocalePath, 'utf8'));
enLocale.activities = { ...enLocale.activities, ...instructions };
writeFileSync(enLocalePath, `${JSON.stringify(enLocale, null, 2)}\n`, 'utf8');

console.log(`Generated ${total} Grade 1 CBSE activities across ${packs.length} subject packs.`);
console.log(`Added ${Object.keys(instructions).length} English instruction keys.`);
