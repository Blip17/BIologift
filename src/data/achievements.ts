import { AchievementDef, DecorationItem, ResearcherTitle, TopicKey } from '../types/game';

export const RESEARCHER_TITLES: { minLevel: number; title: ResearcherTitle }[] = [
  { minLevel: 1, title: 'Research Intern' },
  { minLevel: 2, title: 'Junior Biologist' },
  { minLevel: 4, title: 'Genetics Specialist' },
  { minLevel: 6, title: 'Senior Researcher' },
  { minLevel: 8, title: 'Biotechnology Engineer' },
  { minLevel: 10, title: 'Master Biologist' },
];

export function getTitleForLevel(level: number): ResearcherTitle {
  let current: ResearcherTitle = 'Research Intern';
  for (const rank of RESEARCHER_TITLES) {
    if (level >= rank.minLevel) current = rank.title;
  }
  return current;
}

export function getXpForLevel(level: number): number {
  return (level - 1) * 120;
}

export function calculateLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 120) + 1);
}

export const TOPIC_LABELS: Record<TopicKey, string> = {
  terminology: 'Basic Genetics Terminology',
  monohybrid: 'Monohybrid Dominance',
  intermediate: 'Intermediate Inheritance',
  dihybrid_backcross: 'Dihybrid Backcross (Cat)',
  dihybrid_advanced: 'Advanced Dihybrid (9:3:3:1)',
  biotech_intro: 'Biotechnology Fundamentals',
  tissue_agriculture: 'Tissue Culture & Agriculture',
  biotech_products: 'Biotech Microorganisms & Products',
  repro_iui_ivf: 'Reproductive Biotech (IUI & IVF)',
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_terminologist',
    title: 'Lexicon Architect',
    description: 'Master all 11 foundational genetic concepts in Zone 1.',
    category: 'genetics',
    xpReward: 40,
    coinReward: 25,
  },
  {
    id: 'ach_watermelon',
    title: 'Punnett Strategist',
    description: 'Complete the 60-offspring watermelon monohybrid cross with accuracy.',
    category: 'genetics',
    xpReward: 50,
    coinReward: 30,
  },
  {
    id: 'ach_rabbit',
    title: 'Spectrum Breeder',
    description: 'Solve the intermediate rabbit cross and distinguish 1:2:1 vs 3:1.',
    category: 'genetics',
    xpReward: 50,
    coinReward: 30,
  },
  {
    id: 'ach_backcross',
    title: 'Backcross Detective',
    description: 'Solve the F1 × P1 cat backcross (HhBb × HHbb) and catch lab errors.',
    category: 'genetics',
    xpReward: 60,
    coinReward: 35,
  },
  {
    id: 'ach_dihybrid16',
    title: 'Matrix Master 4×4',
    description: 'Build the 16-cell guinea pig Punnett square and solve expected 0.5 probability.',
    category: 'genetics',
    xpReward: 70,
    coinReward: 40,
  },
  {
    id: 'ach_bioreactor',
    title: 'Microbial Alchemist',
    description: 'Operate the Biotechnology Factory and master Conventional & Modern microbes.',
    category: 'biotech',
    xpReward: 60,
    coinReward: 35,
  },
  {
    id: 'ach_agritech',
    title: 'Sterile Botanist',
    description: 'Complete Tissue Culture without contamination and optimize Panca Usaha Tani.',
    category: 'biotech',
    xpReward: 60,
    coinReward: 35,
  },
  {
    id: 'ach_repro',
    title: 'Clinical Embryologist',
    description: 'Correctly sequence IUI & IVF and contrast internal vs laboratory fertilization.',
    category: 'biotech',
    xpReward: 60,
    coinReward: 35,
  },
  {
    id: 'ach_boss_slayer',
    title: 'Facility Restorer',
    description: 'Defeat at least 3 Topic Bosses in Boss Battle mode.',
    category: 'challenge',
    xpReward: 100,
    coinReward: 60,
  },
  {
    id: 'ach_escape_artist',
    title: 'Containment Escapee',
    description: 'Solve all 4 chambers of the Science Escape Room.',
    category: 'challenge',
    xpReward: 80,
    coinReward: 50,
  },
  {
    id: 'ach_exam_master',
    title: 'UAS Grade 9 Ace',
    description: 'Score 85% or higher on the 10-Section Final Exam Simulation.',
    category: 'mastery',
    xpReward: 200,
    coinReward: 120,
  },
];

export const LAB_UPGRADES: DecorationItem[] = [
  {
    id: 'theme_obsidian',
    name: 'Obsidian Cyan Console',
    description: 'Default deep navy research facility aesthetic with electric cyan accents.',
    cost: 0,
    minLevel: 1,
    category: 'theme',
    themeId: 'obsidian',
  },
  {
    id: 'theme_aurora',
    name: 'Aurora Genome Violet',
    description: 'Calibrated violet-cyan genomic laboratory lighting scheme.',
    cost: 60,
    minLevel: 2,
    category: 'theme',
    themeId: 'aurora',
  },
  {
    id: 'theme_emerald',
    name: 'Emerald Bio-Dome',
    description: 'Hydroponic emerald and sky-blue botanical containment palette.',
    cost: 90,
    minLevel: 3,
    category: 'theme',
    themeId: 'emerald',
  },
  {
    id: 'dec_helix_holo',
    name: 'Holographic DNA Core',
    description: 'Install a rotating double-helix projection in the HQ central atrium.',
    cost: 40,
    minLevel: 1,
    category: 'decoration',
  },
  {
    id: 'dec_bioreactor_array',
    name: 'Twin Glass Bioreactors',
    description: 'Upgrade HQ wing with live microbial fermentation vessels.',
    cost: 75,
    minLevel: 2,
    category: 'decoration',
  },
  {
    id: 'dec_cryo_vault',
    name: 'Cryogenic Seed Vault',
    description: 'Preserve superior crop explants and Bt strains in HQ archive.',
    cost: 110,
    minLevel: 4,
    category: 'decoration',
  },
];

export const AVATAR_OPTIONS = [
  { id: 'dna', label: 'Genomicist', code: 'DNA-01' },
  { id: 'microscope', label: 'Cytologist', code: 'OPT-02' },
  { id: 'sprout', label: 'Agri-Engineer', code: 'BIO-03' },
  { id: 'flask', label: 'Fermenter', code: 'LAB-04' },
];
