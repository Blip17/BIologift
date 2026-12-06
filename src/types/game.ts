import { IpaProgressState } from './ipa';

export type DepartmentId = 'biology' | 'ipa';

export type ZoneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type AppView =
  | 'login'
  | 'intro'
  | 'profile'
  | 'hq'
  | 'zone'
  | 'modes'
  | 'adaptive'
  | 'friends'
  | 'achievements'
  | 'exam'
  | 'ipa_hq'
  | 'ipa_module'
  | 'ipa_formulas'
  | 'ipa_modes'
  | 'ipa_mastery'
  | 'ipa_exam';

export type GameModeId =
  | 'escape_room'
  | 'breeding_sim'
  | 'lab_disaster'
  | 'boss_battle'
  | 'speed_research';

export type TopicKey =
  | 'terminology'
  | 'monohybrid'
  | 'intermediate'
  | 'dihybrid_backcross'
  | 'dihybrid_advanced'
  | 'biotech_intro'
  | 'tissue_agriculture'
  | 'biotech_products'
  | 'repro_iui_ivf';

export type ConfidenceLevel = 'guessing' | 'unsure' | 'confident';

export type LabThemeId = 'obsidian' | 'aurora' | 'emerald';

export type ResearcherTitle =
  | 'Research Intern'
  | 'Junior Biologist'
  | 'Genetics Specialist'
  | 'Senior Researcher'
  | 'Biotechnology Engineer'
  | 'Master Biologist';

export interface TopicPerformance {
  attempts: number;
  correct: number;
  confidentCorrect: number;
  luckyGuesses: number;
  overconfidentErrors: number;
  mastery: number; // 0-100
  lastPracticed: number;
}

export interface MistakeRecord {
  id: string;
  topic: TopicKey;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  misconceptionHint: string;
  timestamp: number;
  resolved: boolean;
}

export interface PlayerState {
  researcherName: string;
  avatarId: string;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  lastActiveDay: string;
  introCompleted: boolean;
  profileCompleted: boolean;
  unlockedZones: ZoneId[];
  completedActivities: string[];
  bossesDefeated: string[];
  achievements: string[];
  unlockedThemes: LabThemeId[];
  activeTheme: LabThemeId;
  unlockedDecorations: string[];
  topicStats: Record<TopicKey, TopicPerformance>;
  mistakeQueue: MistakeRecord[];
  examHistory: ExamResultSummary[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  ipa?: IpaProgressState;
}

export interface ExamResultSummary {
  id: string;
  date: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  mastered: boolean;
  sectionScores: Record<number, { earned: number; max: number; topic: TopicKey }>;
}

export interface ZoneMeta {
  id: ZoneId;
  code: string;
  title: string;
  subtitle: string;
  wing: 'genetics' | 'biotech' | 'repro';
  topics: TopicKey[];
  description: string;
  activities: { id: string; label: string }[];
  requiredXpHint: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'genetics' | 'biotech' | 'mastery' | 'challenge';
  xpReward: number;
  coinReward: number;
}

export interface DecorationItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  minLevel: number;
  category: 'decoration' | 'theme';
  themeId?: LabThemeId;
}
