import type { ComponentType } from 'react';
import type { LevelId } from '../curriculum/levels';
import type { SubjectId } from '../curriculum/subjects';
import {
  GradeOneHindiWorksheet,
  GradeOneMarathiWorksheet,
  GradeOnePlantWorksheet,
  GradeOneSentencesWorksheet,
} from './pages/grade1';
import {
  JuniorKgAnimalsWorksheet,
  JuniorKgHindiWorksheet,
  JuniorKgMarathiWorksheet,
  JuniorKgNumbersWorksheet,
} from './pages/jkg';
import {
  NurseryCountWorksheet,
  NurseryHindiWorksheet,
  NurseryLettersWorksheet,
  NurseryMarathiWorksheet,
} from './pages/nursery';
import {
  SeniorKgEndingSoundsWorksheet,
  SeniorKgHindiWorksheet,
  SeniorKgLivingWorksheet,
  SeniorKgMarathiWorksheet,
} from './pages/skg';
import {
  SeniorKgSubtractionWorksheet,
  GradeOneMakeTenWorksheet,
  GradeThreeNumberWorksheet,
  GradeTwoNumberWorksheet,
  SeniorKgMakeTenWorksheet,
} from './pages/math-strands';
import {
  GradeOneMathWorksheet,
  JuniorKgSoundsWorksheet,
  NurseryYellowWorksheet,
  SeniorKgNumbersWorksheet,
  type WorksheetDocumentProps,
} from './WorksheetDocument';

export const WORKSHEET_IDS = [
  'nursery-letters',
  'nursery-count',
  'nursery-yellow',
  'nursery-hindi',
  'nursery-marathi',
  'jkg-sounds',
  'jkg-numbers',
  'jkg-animals',
  'jkg-hindi',
  'jkg-marathi',
  'skg-ending-sounds',
  'skg-number-words',
  'skg-living',
  'skg-hindi',
  'skg-marathi',
  'grade1-sentences',
  'grade1-maths',
  'grade1-plant',
  'grade1-hindi',
  'grade1-marathi',
  'skg-make-ten',
  'grade1-make-ten',
  'grade2-number-strand',
  'grade3-number-strand',
  'skg-subtraction',
] as const;
export type WorksheetId = (typeof WORKSHEET_IDS)[number];

export interface WorksheetDefinition {
  id: WorksheetId;
  level: LevelId;
  subjectId: SubjectId;
  titleKey: string;
  descriptionKey: string;
  printTitle: string;
  Renderer: ComponentType<WorksheetDocumentProps>;
}

export const WORKSHEETS: readonly WorksheetDefinition[] = [
  {
    id: 'nursery-letters',
    level: 'nursery',
    subjectId: 'literacy',
    titleKey: 'worksheets.nurseryLetters.title',
    descriptionKey: 'worksheets.nurseryLetters.description',
    printTitle: 'Trace A to E',
    Renderer: NurseryLettersWorksheet,
  },
  {
    id: 'nursery-count',
    level: 'nursery',
    subjectId: 'numeracy',
    titleKey: 'worksheets.nurseryCount.title',
    descriptionKey: 'worksheets.nurseryCount.description',
    printTitle: 'Count 1 to 5',
    Renderer: NurseryCountWorksheet,
  },
  {
    id: 'nursery-yellow',
    level: 'nursery',
    subjectId: 'evs',
    titleKey: 'worksheets.nurseryYellow.title',
    descriptionKey: 'worksheets.nurseryYellow.description',
    printTitle: 'Colour Yellow',
    Renderer: NurseryYellowWorksheet,
  },
  {
    id: 'nursery-hindi',
    level: 'nursery',
    subjectId: 'hindi',
    titleKey: 'worksheets.nurseryHindi.title',
    descriptionKey: 'worksheets.nurseryHindi.description',
    printTitle: 'अ आ इ ई उ',
    Renderer: NurseryHindiWorksheet,
  },
  {
    id: 'nursery-marathi',
    level: 'nursery',
    subjectId: 'marathi',
    titleKey: 'worksheets.nurseryMarathi.title',
    descriptionKey: 'worksheets.nurseryMarathi.description',
    printTitle: 'अ आ इ ई उ',
    Renderer: NurseryMarathiWorksheet,
  },
  {
    id: 'jkg-sounds',
    level: 'jkg',
    subjectId: 'literacy',
    titleKey: 'worksheets.jkgSounds.title',
    descriptionKey: 'worksheets.jkgSounds.description',
    printTitle: 'Beginning Sounds',
    Renderer: JuniorKgSoundsWorksheet,
  },
  {
    id: 'jkg-numbers',
    level: 'jkg',
    subjectId: 'numeracy',
    titleKey: 'worksheets.jkgNumbers.title',
    descriptionKey: 'worksheets.jkgNumbers.description',
    printTitle: 'Numbers 1 to 10',
    Renderer: JuniorKgNumbersWorksheet,
  },
  {
    id: 'jkg-animals',
    level: 'jkg',
    subjectId: 'evs',
    titleKey: 'worksheets.jkgAnimals.title',
    descriptionKey: 'worksheets.jkgAnimals.description',
    printTitle: 'Animal Words',
    Renderer: JuniorKgAnimalsWorksheet,
  },
  {
    id: 'jkg-hindi',
    level: 'jkg',
    subjectId: 'hindi',
    titleKey: 'worksheets.jkgHindi.title',
    descriptionKey: 'worksheets.jkgHindi.description',
    printTitle: 'शुरुआती अक्षर',
    Renderer: JuniorKgHindiWorksheet,
  },
  {
    id: 'jkg-marathi',
    level: 'jkg',
    subjectId: 'marathi',
    titleKey: 'worksheets.jkgMarathi.title',
    descriptionKey: 'worksheets.jkgMarathi.description',
    printTitle: 'सुरुवातीचे अक्षर',
    Renderer: JuniorKgMarathiWorksheet,
  },
  {
    id: 'skg-ending-sounds',
    level: 'skg',
    subjectId: 'literacy',
    titleKey: 'worksheets.skgEndingSounds.title',
    descriptionKey: 'worksheets.skgEndingSounds.description',
    printTitle: 'Ending Sounds',
    Renderer: SeniorKgEndingSoundsWorksheet,
  },
  {
    id: 'skg-number-words',
    level: 'skg',
    subjectId: 'numeracy',
    titleKey: 'worksheets.skgNumberWords.title',
    descriptionKey: 'worksheets.skgNumberWords.description',
    printTitle: 'Number Words 1 to 10',
    Renderer: SeniorKgNumbersWorksheet,
  },
  {
    id: 'skg-living',
    level: 'skg',
    subjectId: 'evs',
    titleKey: 'worksheets.skgLiving.title',
    descriptionKey: 'worksheets.skgLiving.description',
    printTitle: 'Living or Non-living',
    Renderer: SeniorKgLivingWorksheet,
  },
  {
    id: 'skg-hindi',
    level: 'skg',
    subjectId: 'hindi',
    titleKey: 'worksheets.skgHindi.title',
    descriptionKey: 'worksheets.skgHindi.description',
    printTitle: 'क ख ग घ च',
    Renderer: SeniorKgHindiWorksheet,
  },
  {
    id: 'skg-marathi',
    level: 'skg',
    subjectId: 'marathi',
    titleKey: 'worksheets.skgMarathi.title',
    descriptionKey: 'worksheets.skgMarathi.description',
    printTitle: 'क ख ग घ च',
    Renderer: SeniorKgMarathiWorksheet,
  },
  {
    id: 'grade1-sentences',
    level: 'grade1',
    subjectId: 'literacy',
    titleKey: 'worksheets.grade1Sentences.title',
    descriptionKey: 'worksheets.grade1Sentences.description',
    printTitle: 'Copy the Sentences',
    Renderer: GradeOneSentencesWorksheet,
  },
  {
    id: 'grade1-maths',
    level: 'grade1',
    subjectId: 'numeracy',
    titleKey: 'worksheets.grade1Maths.title',
    descriptionKey: 'worksheets.grade1Maths.description',
    printTitle: 'Math Facts to 20',
    Renderer: GradeOneMathWorksheet,
  },
  {
    id: 'grade1-plant',
    level: 'grade1',
    subjectId: 'evs',
    titleKey: 'worksheets.grade1Plant.title',
    descriptionKey: 'worksheets.grade1Plant.description',
    printTitle: 'Parts of a Plant',
    Renderer: GradeOnePlantWorksheet,
  },
  {
    id: 'grade1-hindi',
    level: 'grade1',
    subjectId: 'hindi',
    titleKey: 'worksheets.grade1Hindi.title',
    descriptionKey: 'worksheets.grade1Hindi.description',
    printTitle: 'वाक्य लिखो',
    Renderer: GradeOneHindiWorksheet,
  },
  {
    id: 'grade1-marathi',
    level: 'grade1',
    subjectId: 'marathi',
    titleKey: 'worksheets.grade1Marathi.title',
    descriptionKey: 'worksheets.grade1Marathi.description',
    printTitle: 'वाक्य लिहा',
    Renderer: GradeOneMarathiWorksheet,
  },
  {
    id: 'skg-make-ten',
    level: 'skg',
    subjectId: 'numeracy',
    titleKey: 'worksheets.skgMakeTen.title',
    descriptionKey: 'worksheets.skgMakeTen.description',
    printTitle: 'Make ten',
    Renderer: SeniorKgMakeTenWorksheet,
  },
  {
    id: 'grade1-make-ten',
    level: 'grade1',
    subjectId: 'numeracy',
    titleKey: 'worksheets.grade1MakeTen.title',
    descriptionKey: 'worksheets.grade1MakeTen.description',
    printTitle: 'Make ten, keep the total',
    Renderer: GradeOneMakeTenWorksheet,
  },
  {
    id: 'grade2-number-strand',
    level: 'grade2',
    subjectId: 'numeracy',
    titleKey: 'worksheets.grade2NumberStrand.title',
    descriptionKey: 'worksheets.grade2NumberStrand.description',
    printTitle: 'Numbers to 1,000',
    Renderer: GradeTwoNumberWorksheet,
  },
  {
    id: 'grade3-number-strand',
    level: 'grade3',
    subjectId: 'numeracy',
    titleKey: 'worksheets.grade3NumberStrand.title',
    descriptionKey: 'worksheets.grade3NumberStrand.description',
    printTitle: 'Numbers to 10,000',
    Renderer: GradeThreeNumberWorksheet,
  },
  {
    id: 'skg-subtraction',
    level: 'skg',
    subjectId: 'numeracy',
    titleKey: 'worksheets.skgSubtraction.title',
    descriptionKey: 'worksheets.skgSubtraction.description',
    printTitle: 'Take away to 20',
    Renderer: SeniorKgSubtractionWorksheet,
  },
];

export function getWorksheetsForLevel(level: LevelId): WorksheetDefinition[] {
  return WORKSHEETS.filter((worksheet) => worksheet.level === level);
}

export function getWorksheet(id: string | undefined): WorksheetDefinition | undefined {
  return WORKSHEETS.find((worksheet) => worksheet.id === id);
}
