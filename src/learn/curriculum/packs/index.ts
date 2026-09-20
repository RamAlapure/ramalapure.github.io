import type { LevelId } from '../levels';
import type { CurriculumPackManifest } from './types';
import grade1Cbse from './grade1-cbse.json';

export type { CurriculumFramework, CurriculumPackManifest } from './types';

const PACKS: CurriculumPackManifest[] = [grade1Cbse as CurriculumPackManifest];

export function getCurriculumPacks(): CurriculumPackManifest[] {
  return PACKS;
}

export function getCurriculumPack(id: string): CurriculumPackManifest | undefined {
  return PACKS.find((pack) => pack.id === id);
}

export function getPacksForLevel(level: LevelId): CurriculumPackManifest[] {
  return PACKS.filter((pack) => pack.level === level);
}
