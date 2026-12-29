import type { LevelId } from '../levels';
import type { SubjectId } from '../subjects';

export type CurriculumFramework = 'CBSE';

export interface CurriculumPackManifest {
  id: string;
  version: number;
  level: LevelId;
  framework: CurriculumFramework;
  /** Named curriculum reference, e.g. NCF Foundational Stage 2022. */
  frameworkReference: string;
  label: string;
  subjects: SubjectId[];
  /** Relative paths under src/learn/content/<level>/ */
  activityPacks: string[];
  /** CBSE / NCF-FS outcome codes referenced by activities in this pack. */
  outcomeCodes: string[];
}
