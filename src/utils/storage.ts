import { ConfidenceLevel, MistakeRecord, PlayerState, TopicKey, TopicPerformance, ZoneId } from '../types/game';
import { calculateLevelFromXp } from '../data/achievements';

const STORAGE_KEY = 'biology_overdrive_state_v1';

function createInitialTopicStats(): Record<TopicKey, TopicPerformance> {
  const keys: TopicKey[] = [
    'terminology',
    'monohybrid',
    'intermediate',
    'dihybrid_backcross',
    'dihybrid_advanced',
    'biotech_intro',
    'tissue_agriculture',
    'biotech_products',
    'repro_iui_ivf',
  ];
  const stats = {} as Record<TopicKey, TopicPerformance>;
  for (const k of keys) {
    stats[k] = {
      attempts: 0,
      correct: 0,
      confidentCorrect: 0,
      luckyGuesses: 0,
      overconfidentErrors: 0,
      mastery: 0,
      lastPracticed: 0,
    };
  }
  return stats;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultPlayerState(): PlayerState {
  return {
    researcherName: 'Researcher',
    avatarId: 'dna',
    xp: 0,
    level: 1,
    coins: 50,
    streak: 1,
    lastActiveDay: getTodayIso(),
    introCompleted: false,
    profileCompleted: false,
    unlockedZones: [1, 2],
    completedActivities: [],
    bossesDefeated: [],
    achievements: [],
    unlockedThemes: ['obsidian'],
    activeTheme: 'obsidian',
    unlockedDecorations: [],
    topicStats: createInitialTopicStats(),
    mistakeQueue: [],
    examHistory: [],
    soundEnabled: true,
    musicEnabled: false,
  };
}

export function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPlayerState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const defaults = createDefaultPlayerState();
    const merged: PlayerState = {
      ...defaults,
      ...parsed,
      topicStats: {
        ...defaults.topicStats,
        ...(parsed.topicStats || {}),
      },
      unlockedZones: parsed.unlockedZones?.length ? parsed.unlockedZones : defaults.unlockedZones,
      completedActivities: parsed.completedActivities || [],
      bossesDefeated: parsed.bossesDefeated || [],
      achievements: parsed.achievements || [],
      unlockedThemes: parsed.unlockedThemes?.length ? parsed.unlockedThemes : ['obsidian'],
      unlockedDecorations: parsed.unlockedDecorations || [],
      mistakeQueue: parsed.mistakeQueue || [],
      examHistory: parsed.examHistory || [],
    };

    // Update daily streak
    const today = getTodayIso();
    if (merged.lastActiveDay !== today) {
      const prev = new Date(merged.lastActiveDay);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        merged.streak = (merged.streak || 1) + 1;
      } else if (diffDays > 1) {
        merged.streak = 1;
      }
      merged.lastActiveDay = today;
    }

    return merged;
  } catch {
    return createDefaultPlayerState();
  }
}

export function savePlayerState(state: PlayerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearPlayerState(): PlayerState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createDefaultPlayerState();
}

export function applyTopicOutcome(
  prev: PlayerState,
  topic: TopicKey,
  isCorrect: boolean,
  confidence: ConfidenceLevel = 'confident',
  mistakeInfo?: Omit<MistakeRecord, 'id' | 'timestamp' | 'resolved' | 'topic'>
): PlayerState {
  const existing = prev.topicStats[topic] || {
    attempts: 0,
    correct: 0,
    confidentCorrect: 0,
    luckyGuesses: 0,
    overconfidentErrors: 0,
    mastery: 0,
    lastPracticed: 0,
  };

  const attempts = existing.attempts + 1;
  const correct = existing.correct + (isCorrect ? 1 : 0);
  const confidentCorrect =
    existing.confidentCorrect + (isCorrect && confidence === 'confident' ? 1 : 0);
  const luckyGuesses =
    existing.luckyGuesses + (isCorrect && confidence === 'guessing' ? 1 : 0);
  const overconfidentErrors =
    existing.overconfidentErrors + (!isCorrect && confidence === 'confident' ? 1 : 0);

  // Adaptive mastery formula: rewards confident accuracy, discounts lucky guesses, nudges down on errors
  let delta = 0;
  if (isCorrect) {
    delta = confidence === 'confident' ? 16 : confidence === 'unsure' ? 10 : 4;
  } else {
    delta = confidence === 'confident' ? -10 : -5;
  }
  const mastery = Math.max(0, Math.min(100, existing.mastery + delta));

  let nextMistakeQueue = [...prev.mistakeQueue];
  if (!isCorrect && mistakeInfo) {
    nextMistakeQueue = [
      {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        topic,
        ...mistakeInfo,
        timestamp: Date.now(),
        resolved: false,
      },
      ...nextMistakeQueue.slice(0, 39),
    ];
  }

  return {
    ...prev,
    topicStats: {
      ...prev.topicStats,
      [topic]: {
        attempts,
        correct,
        confidentCorrect,
        luckyGuesses,
        overconfidentErrors,
        mastery,
        lastPracticed: Date.now(),
      },
    },
    mistakeQueue: nextMistakeQueue,
  };
}

export function computeOverallKnowledgeScore(state: PlayerState): number {
  const values = Object.values(state.topicStats).map((t) => t.mastery);
  if (values.length === 0) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

export function computeExperimentMastery(state: PlayerState): number {
  const totalActivities = 26; // Total distinct activities across 8 zones
  return Math.min(100, Math.round((state.completedActivities.length / totalActivities) * 100));
}

export function awardXpAndUnlockZones(
  state: PlayerState,
  xpDelta: number,
  coinDelta: number
): { next: PlayerState; leveledUp: boolean } {
  const nextXp = state.xp + xpDelta;
  const nextLevel = calculateLevelFromXp(nextXp);
  const leveledUp = nextLevel > state.level;

  // Gradual non-frustrating zone unlocks based on XP or completed activities
  const unlocked = new Set<ZoneId>(state.unlockedZones);
  unlocked.add(1);
  unlocked.add(2);
  if (nextXp >= 60 || state.completedActivities.some((a) => a.startsWith('z2_'))) unlocked.add(3);
  if (nextXp >= 110 || state.completedActivities.some((a) => a.startsWith('z3_'))) unlocked.add(4);
  if (nextXp >= 160 || state.completedActivities.some((a) => a.startsWith('z4_'))) unlocked.add(5);
  if (nextXp >= 210 || state.completedActivities.some((a) => a.startsWith('z5_'))) unlocked.add(6);
  if (nextXp >= 270 || state.completedActivities.some((a) => a.startsWith('z6_'))) unlocked.add(7);
  if (nextXp >= 330 || state.completedActivities.some((a) => a.startsWith('z7_'))) unlocked.add(8);

  return {
    leveledUp,
    next: {
      ...state,
      xp: nextXp,
      level: nextLevel,
      coins: state.coins + coinDelta,
      unlockedZones: Array.from(unlocked).sort((a, b) => a - b),
    },
  };
}
