import type { Activity } from '../app/types';
import type { LevelId } from '../curriculum/levels';
import { canonicalSubjectId } from '../curriculum/subjects';
import { compileHandlers } from './compile-registry';
import type { ActivityAuthoring } from './types';

export function compileActivity(definition: ActivityAuthoring, level: LevelId = 'nursery'): Activity {
  const difficulty = definition.difficulty ?? 1;
  const instruction = definition.instruction;
  if (!instruction) {
    throw new Error(`Activity "${definition.id}" is missing a resolved instruction.`);
  }

  const handler = compileHandlers[definition.type];
  if (!handler) {
    throw new Error(`Unsupported activity type: ${definition.type}`);
  }

  const remapped = {
    ...definition,
    subjectId: canonicalSubjectId(definition.subjectId, definition.skill),
    difficulty,
    instruction,
  };
  const activity = handler(remapped, level);
  if (definition.outcomeCode) {
    return { ...activity, outcomeCode: definition.outcomeCode };
  }
  return activity;
}

export function compileActivities(
  definitions: ActivityAuthoring[],
  level: LevelId = 'nursery',
): Activity[] {
  return definitions.map((definition) => compileActivity(definition, level));
}
