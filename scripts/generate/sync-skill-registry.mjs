/**
 * Regenerates skill-registry.data.json from activity packs.
 * Prerequisites stay hand-authored in skill-registry.ts — run after adding new skills.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentRoot = join(root, 'src', 'learn', 'content');
const outPath = join(root, 'src', 'learn', 'curriculum', 'skill-registry.data.json');

const LEVEL_ORDER = { nursery: 0, jkg: 1, skg: 2, grade1: 3, grade2: 4, grade3: 5 };

function inferStrand(skill, subjectId) {
  if (skill.startsWith('hindi-') || skill.startsWith('marathi-')) return 'literacy';
  if (skill.includes('tracing')) return 'writing';
  if (
    skill.includes('count') ||
    skill.includes('number') ||
    skill.includes('addition') ||
    skill.includes('subtraction') ||
    skill.includes('place-value') ||
    skill.includes('ten-frame') ||
    skill.includes('odd-even') ||
    skill.includes('compare-number') ||
    skill.includes('missing-addend') ||
    skill.includes('number-bond') ||
    skill.includes('subitiz') ||
    skill.includes('coin') ||
    skill.includes('money') ||
    skill.includes('clock')
  ) {
    return 'number';
  }
  if (
    skill.includes('letter') ||
    skill.includes('phonics') ||
    skill.includes('rhyme') ||
    skill.includes('syllable') ||
    skill.includes('word') ||
    skill.includes('reading') ||
    skill.includes('story-sequencing') ||
    skill.includes('sight') ||
    skill.includes('grammar') ||
    skill.includes('sentence') ||
    skill.includes('synonym') ||
    skill.includes('vowel') ||
    skill.includes('cvc') ||
    skill.includes('story-comp') ||
    skill.includes('picture-to-letter')
  ) {
    return 'literacy';
  }
  if (
    skill.includes('shape') ||
    skill.includes('spatial') ||
    skill.includes('pattern') ||
    skill.includes('sort') ||
    skill.includes('sequence') ||
    skill.includes('odd-one') ||
    skill.includes('reasoning') ||
    skill.includes('computational') ||
    skill.includes('evs') ||
    skill.includes('safety') ||
    skill.includes('environment') ||
    skill.includes('measurement') ||
    skill.includes('community') ||
    skill.includes('sel-') ||
    skill.includes('emotions') ||
    skill.includes('body') ||
    skill.includes('five-senses') ||
    skill.includes('animal') ||
    skill.includes('color') ||
    skill.includes('vocabulary') ||
    skill.includes('matching') ||
    skill.includes('memory') ||
    skill.includes('opposite')
  ) {
    return skill.includes('tracing') ? 'writing' : 'reasoning';
  }
  if (subjectId === 'writing') return 'writing';
  if (['math', 'numbers', 'patterns', 'time', 'money'].includes(subjectId)) return 'number';
  if (['alphabet', 'phonics', 'words', 'reading'].includes(subjectId)) return 'literacy';
  return 'general';
}

function inferDomain(skill, strand) {
  if (skill.includes('creative-art')) return 'Creative Arts';
  if (skill.includes('music-rhythm')) return 'Music & Rhythm';
  if (skill.includes('movement')) return 'Physical Development';
  if (skill.includes('computational')) return 'Computational Thinking';
  if (skill.startsWith('hindi-')) return 'Hindi';
  if (skill.startsWith('marathi-')) return 'Marathi';
  if (strand === 'writing') return 'Writing';
  if (strand === 'number') {
    if (skill.includes('clock') || skill.includes('time')) return 'Time';
    if (skill.includes('money') || skill.includes('coin')) return 'Money';
    if (skill.includes('measurement')) return 'Measurement';
    return 'Number Sense';
  }
  if (strand === 'literacy') {
    if (skill.includes('rhyme') || skill.includes('syllable')) return 'Phonological Awareness';
    if (skill.includes('phonics') || skill.includes('sound') || skill.includes('vowel') || skill.includes('cvc')) {
      return 'Phonics';
    }
    if (
      skill.includes('reading') ||
      skill.includes('comprehension') ||
      skill.includes('inference') ||
      skill.includes('sentence') ||
      skill.includes('story-sequencing')
    ) {
      return 'Reading';
    }
    return 'Literacy';
  }
  if (skill.includes('sel-') || skill.includes('emotions')) return 'Social-Emotional';
  if (skill.includes('shape') || skill.includes('spatial')) return 'Shapes & Space';
  if (skill.includes('pattern')) return 'Patterns';
  if (skill.includes('measurement')) return 'Measurement';
  if (skill.includes('safety') || skill.includes('environment') || skill.includes('evs')) return 'EVS';
  if (skill.includes('animal') || skill.includes('color') || skill.includes('vocabulary')) return 'World Around Us';
  return 'General';
}

function walk(dir, visit) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath, visit);
    else if (entry.name === 'activities.json') visit(fullPath);
  }
}

const skills = new Map();

walk(contentRoot, (filePath) => {
  const parts = filePath.split(/[/\\]/);
  const level = parts[parts.indexOf('content') + 1];
  const pack = JSON.parse(readFileSync(filePath, 'utf8'));
  for (const activity of pack.activities) {
    if (!skills.has(activity.skill)) {
      skills.set(activity.skill, { levels: new Set(), subjects: {} });
    }
    const entry = skills.get(activity.skill);
    entry.levels.add(level);
    entry.subjects[activity.subjectId] = (entry.subjects[activity.subjectId] ?? 0) + 1;
  }
});

const registry = [...skills.entries()]
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([id, meta]) => {
    const levels = [...meta.levels].sort((a, b) => LEVEL_ORDER[a] - LEVEL_ORDER[b]);
    const subjectEntries = Object.entries(meta.subjects).sort((a, b) => b[1] - a[1]);
    const subjectId = subjectEntries[0][0];
    const allowedSubjectIds = subjectEntries.map(([subject]) => subject);
    const strand = inferStrand(id, subjectId);
    return {
      id,
      levels,
      introducedAt: levels[0],
      subjectId,
      allowedSubjectIds,
      strand,
      domain: inferDomain(id, strand),
    };
  });

writeFileSync(outPath, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
console.log(`Wrote ${registry.length} skills to ${outPath}`);
