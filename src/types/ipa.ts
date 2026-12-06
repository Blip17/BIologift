import { TopicPerformance } from './game';

export type IpaModuleId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type IpaTopicKey =
  | 'resistance'
  | 'energy_vit'
  | 'energy_resistor'
  | 'power_wt'
  | 'power_v2r'
  | 'appliance_iron'
  | 'atom_mol_ion'
  | 'ion_protons_electrons'
  | 'isotop_isobar_isoton'
  | 'addictive_psychotropic';

export type IpaGameModeId =
  | 'virtual_lab'
  | 'formula_builder'
  | 'calculation_challenge'
  | 'escape_room'
  | 'mistake_detector'
  | 'atomic_classification'
  | 'boss_battle';

export interface IpaExamResultSummary {
  id: string;
  date: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  mastered: boolean;
  variantLabel: string;
  sectionScores: Record<number, { earned: number; max: number; topic: IpaTopicKey }>;
}

export interface IpaProgressState {
  ipaXp: number;
  ipaLevel: number;
  ipaCoins: number;
  unlockedModules: IpaModuleId[];
  completedActivities: string[];
  bossesDefeated: string[];
  achievements: string[];
  moduleStats: Record<IpaTopicKey, TopicPerformance>;
  examHistory: IpaExamResultSummary[];
}

export interface IpaFormulaVariable {
  symbol: string;
  name: string;
  unit: string;
  note?: string;
}

export interface IpaFormulaDef {
  id: string;
  title: string;
  equation: string;
  tokens: string[];
  distractorTokens: string[];
  moduleId: IpaModuleId;
  topic: IpaTopicKey;
  whenToUse: string;
  commonMistake: string;
  variables: IpaFormulaVariable[];
  workedExample: {
    question: string;
    steps: string[];
    answer: string;
  };
}

export interface IpaModuleMeta {
  id: IpaModuleId;
  code: string;
  title: string;
  subtitle: string;
  wing: 'electricity' | 'matter';
  topic: IpaTopicKey;
  description: string;
  requiredXpHint: number;
  keyPoints: string[];
  unitConversions: string[];
  commonMistakes: string[];
  formulaId?: string;
  workedExample: {
    title: string;
    given: string[];
    steps: string[];
    result: string;
  };
  activities: { id: string; label: string }[];
}

export interface IpaAchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'electricity' | 'matter' | 'mastery';
  xpReward: number;
  coinReward: number;
}
