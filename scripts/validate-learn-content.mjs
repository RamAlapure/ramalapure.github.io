import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const contentRoot = join(root, 'src', 'learn', 'content');

const { validateAllPacks } = await import(
  pathToFileURL(join(root, 'src/learn/content/validate.ts')).href
);
const { localizeAuthoringList } = await import(
  pathToFileURL(join(root, 'src/learn/i18n/localize.ts')).href
);
const { compileActivities } = await import(
  pathToFileURL(join(root, 'src/learn/content/compile.ts')).href
);
const { LEVELS } = await import(
  pathToFileURL(join(root, 'src/learn/curriculum/levels.ts')).href
);

function findActivityFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...findActivityFiles(fullPath));
    } else if (entry === 'activities.json') {
      files.push(fullPath);
    }
  }
  return files;
}

function inferLevel(path) {
  for (const level of LEVELS) {
    if (path.includes(`/${level}/`) || path.includes(`\\${level}\\`)) {
      return level;
    }
  }
  return 'nursery';
}

const packs = findActivityFiles(contentRoot).map((path) => ({
  path,
  level: inferLevel(path),
  pack: JSON.parse(readFileSync(path, 'utf8')),
}));

const issues = validateAllPacks(packs);
if (issues.length > 0) {
  console.error('Learn content validation failed:');
  for (const issue of issues) {
    console.error(`- ${issue.path}: ${issue.message}`);
  }
  process.exit(1);
}

const activities = packs.flatMap(({ level, pack }) =>
  compileActivities(localizeAuthoringList(pack.activities, 'en'), level),
);
console.log(`Validated ${activities.length} activities across ${packs.length} subject packs.`);
