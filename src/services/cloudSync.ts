import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getTitleForLevel } from '../data/achievements';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { LabThemeId, PlayerState, TopicKey, ZoneId } from '../types/game';
import { IpaModuleId, IpaTopicKey } from '../types/ipa';
import { computeOverallKnowledgeScore, normalizeIpaProgress } from '../utils/storage';

export interface ResearcherPublicRecord {
  uid: string;
  researcherName: string;
  avatarId: string;
  rankTitle: string;
  xp: number;
  level: number;
  knowledgeScore: number;
  completedCount: number;
  currentActivity: string;
  isOnline: boolean;
  isPublicProfile: boolean;
  lastSeenMs: number;
}

export interface SharedActivityRecord {
  id: string;
  uid: string;
  researcherName: string;
  avatarId: string;
  actionLabel: string;
  zoneLabel: string;
  xpEarned: number;
  createdAtMs: number;
}

const VALID_AVATARS = ['dna', 'microscope', 'sprout', 'flask'];
const VALID_THEMES: LabThemeId[] = ['obsidian', 'aurora', 'emerald'];

function sanitizeName(name: string): string {
  const cleaned = (name || 'Researcher').trim().slice(0, 40);
  return cleaned.length >= 2 ? cleaned : 'Researcher';
}

function sanitizeAvatar(avatarId: string): string {
  return VALID_AVATARS.includes(avatarId) ? avatarId : 'dna';
}

function sanitizeTheme(theme: LabThemeId): LabThemeId {
  return VALID_THEMES.includes(theme) ? theme : 'obsidian';
}

function sanitizeActivityText(text: string, maxLen: number): string {
  const cleaned = (text || 'Exploring HQ').trim().slice(0, maxLen);
  return cleaned.length >= 1 ? cleaned : 'Exploring HQ';
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'seconds' in ts) {
    return Number((ts as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export async function loadPrivateUserState(uid: string): Promise<Partial<PlayerState> | null> {
  const path = `users/${uid}/private/state`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'state'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const rawIpa =
      data.ipaState && typeof data.ipaState === 'object'
        ? (data.ipaState as Record<string, unknown>)
        : null;

    const hydratedIpa = rawIpa
      ? normalizeIpaProgress({
          ipaXp: typeof rawIpa.ipaXp === 'number' ? rawIpa.ipaXp : 0,
          ipaLevel: typeof rawIpa.ipaLevel === 'number' ? rawIpa.ipaLevel : 1,
          ipaCoins: typeof rawIpa.ipaCoins === 'number' ? rawIpa.ipaCoins : 50,
          unlockedModules: Array.isArray(rawIpa.unlockedModules)
            ? (rawIpa.unlockedModules as IpaModuleId[])
            : [1, 2],
          completedActivities: Array.isArray(rawIpa.completedActivities)
            ? (rawIpa.completedActivities as string[])
            : [],
          bossesDefeated: Array.isArray(rawIpa.bossesDefeated)
            ? (rawIpa.bossesDefeated as string[])
            : [],
          achievements: Array.isArray(rawIpa.achievements)
            ? (rawIpa.achievements as string[])
            : [],
        })
      : undefined;

    if (hydratedIpa && rawIpa?.moduleMasteries && typeof rawIpa.moduleMasteries === 'object') {
      const masteries = rawIpa.moduleMasteries as Record<string, unknown>;
      (Object.keys(hydratedIpa.moduleStats) as IpaTopicKey[]).forEach((k) => {
        if (typeof masteries[k] === 'number') {
          hydratedIpa.moduleStats[k] = {
            ...hydratedIpa.moduleStats[k],
            mastery: Math.max(0, Math.min(100, Math.round(masteries[k] as number))),
          };
        }
      });
    }

    const out: Partial<PlayerState> = {
      researcherName: typeof data.researcherName === 'string' ? data.researcherName : undefined,
      avatarId: typeof data.avatarId === 'string' ? data.avatarId : undefined,
      xp: typeof data.xp === 'number' ? data.xp : undefined,
      level: typeof data.level === 'number' ? data.level : undefined,
      coins: typeof data.coins === 'number' ? data.coins : undefined,
      streak: typeof data.streak === 'number' ? data.streak : undefined,
      lastActiveDay: typeof data.lastActiveDay === 'string' ? data.lastActiveDay : undefined,
      activeTheme: typeof data.activeTheme === 'string' ? (data.activeTheme as LabThemeId) : undefined,
      unlockedZones: Array.isArray(data.unlockedZones)
        ? (data.unlockedZones as ZoneId[])
        : undefined,
      completedActivities: Array.isArray(data.completedActivities)
        ? (data.completedActivities as string[])
        : undefined,
      bossesDefeated: Array.isArray(data.bossesDefeated)
        ? (data.bossesDefeated as string[])
        : undefined,
      achievements: Array.isArray(data.achievements)
        ? (data.achievements as string[])
        : undefined,
      unlockedThemes: Array.isArray(data.unlockedThemes)
        ? (data.unlockedThemes as LabThemeId[])
        : undefined,
      unlockedDecorations: Array.isArray(data.unlockedDecorations)
        ? (data.unlockedDecorations as string[])
        : undefined,
      soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : undefined,
      musicEnabled: typeof data.musicEnabled === 'boolean' ? data.musicEnabled : undefined,
      ipa: hydratedIpa,
      introCompleted: true,
      profileCompleted: true,
    };
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncPrivateUserState(uid: string, player: PlayerState): Promise<void> {
  const path = `users/${uid}/private/state`;
  const topicMasteries: Record<string, number> = {};
  (Object.keys(player.topicStats) as TopicKey[]).forEach((k) => {
    topicMasteries[k] = Math.max(0, Math.min(100, Math.round(player.topicStats[k]?.mastery ?? 0)));
  });

  const ipa = normalizeIpaProgress(player.ipa);
  const moduleMasteries: Record<string, number> = {};
  (Object.keys(ipa.moduleStats) as IpaTopicKey[]).forEach((k) => {
    moduleMasteries[k] = Math.max(0, Math.min(100, Math.round(ipa.moduleStats[k]?.mastery ?? 0)));
  });

  const payload = {
    uid,
    researcherName: sanitizeName(player.researcherName),
    avatarId: sanitizeAvatar(player.avatarId),
    xp: Math.max(0, Math.min(1000000, Math.round(player.xp))),
    level: Math.max(1, Math.min(200, Math.round(player.level))),
    coins: Math.max(0, Math.min(1000000, Math.round(player.coins))),
    streak: Math.max(1, Math.min(5000, Math.round(player.streak))),
    lastActiveDay: (player.lastActiveDay || new Date().toISOString().slice(0, 10)).slice(0, 16),
    activeTheme: sanitizeTheme(player.activeTheme),
    unlockedZones: player.unlockedZones.slice(0, 8),
    completedActivities: player.completedActivities.slice(0, 50),
    bossesDefeated: player.bossesDefeated.slice(0, 12),
    achievements: player.achievements.slice(0, 30),
    unlockedThemes: player.unlockedThemes.slice(0, 5),
    unlockedDecorations: player.unlockedDecorations.slice(0, 15),
    topicMasteries,
    soundEnabled: Boolean(player.soundEnabled),
    musicEnabled: Boolean(player.musicEnabled),
    ipaState: {
      ipaXp: Math.max(0, Math.min(1000000, Math.round(ipa.ipaXp))),
      ipaLevel: Math.max(1, Math.min(200, Math.round(ipa.ipaLevel))),
      ipaCoins: Math.max(0, Math.min(1000000, Math.round(ipa.ipaCoins))),
      unlockedModules: ipa.unlockedModules.slice(0, 10),
      completedActivities: ipa.completedActivities.slice(0, 60),
      bossesDefeated: ipa.bossesDefeated.slice(0, 15),
      achievements: ipa.achievements.slice(0, 20),
      moduleMasteries,
    },
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'private', 'state'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertResearcherPresence(
  uid: string,
  player: PlayerState,
  currentActivity: string,
  isOnline: boolean
): Promise<void> {
  const path = `researchers/${uid}`;
  const docRef = doc(db, 'researchers', uid);
  const rankTitle = getTitleForLevel(player.level).slice(0, 40);
  const knowledgeScore = Math.max(0, Math.min(100, computeOverallKnowledgeScore(player)));

  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, {
        uid,
        researcherName: sanitizeName(player.researcherName),
        avatarId: sanitizeAvatar(player.avatarId),
        rankTitle,
        xp: Math.max(0, Math.min(1000000, Math.round(player.xp))),
        level: Math.max(1, Math.min(200, Math.round(player.level))),
        knowledgeScore,
        completedCount: Math.min(100, player.completedActivities.length),
        currentActivity: sanitizeActivityText(currentActivity, 80),
        isOnline,
        isPublicProfile: true,
        lastSeen: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        researcherName: sanitizeName(player.researcherName),
        avatarId: sanitizeAvatar(player.avatarId),
        rankTitle,
        xp: Math.max(0, Math.min(1000000, Math.round(player.xp))),
        level: Math.max(1, Math.min(200, Math.round(player.level))),
        knowledgeScore,
        completedCount: Math.min(100, player.completedActivities.length),
        currentActivity: sanitizeActivityText(currentActivity, 80),
        isOnline,
        isPublicProfile: true,
        lastSeen: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updatePresenceHeartbeat(
  uid: string,
  isOnline: boolean,
  currentActivity: string
): Promise<void> {
  const path = `researchers/${uid}`;
  try {
    await updateDoc(doc(db, 'researchers', uid), {
      isOnline,
      currentActivity: sanitizeActivityText(currentActivity, 80),
      lastSeen: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Only surface permission errors; if doc doesn't exist yet, ignore silently
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function logSharedActivity(
  uid: string,
  player: PlayerState,
  actionLabel: string,
  zoneLabel: string,
  xpEarned: number
): Promise<void> {
  const path = 'activities';
  try {
    await addDoc(collection(db, 'activities'), {
      uid,
      researcherName: sanitizeName(player.researcherName),
      avatarId: sanitizeAvatar(player.avatarId),
      actionLabel: sanitizeActivityText(actionLabel, 100),
      zoneLabel: sanitizeActivityText(zoneLabel, 60),
      xpEarned: Math.max(0, Math.min(5000, Math.round(xpEarned))),
      isShared: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToResearchers(
  onData: (rows: ResearcherPublicRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'researchers';
  const q = query(
    collection(db, 'researchers'),
    where('isPublicProfile', '==', true),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: ResearcherPublicRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          researcherName: String(data.researcherName || 'Researcher'),
          avatarId: String(data.avatarId || 'dna'),
          rankTitle: String(data.rankTitle || 'Research Intern'),
          xp: Number(data.xp || 0),
          level: Number(data.level || 1),
          knowledgeScore: Number(data.knowledgeScore || 0),
          completedCount: Number(data.completedCount || 0),
          currentActivity: String(data.currentActivity || 'In Headquarters'),
          isOnline: Boolean(data.isOnline),
          isPublicProfile: Boolean(data.isPublicProfile),
          lastSeenMs: timestampToMs(data.lastSeen),
        };
      });
      rows.sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        return b.lastSeenMs - a.lastSeenMs;
      });
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

export function subscribeToActivities(
  onData: (rows: SharedActivityRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'activities';
  const q = query(
    collection(db, 'activities'),
    where('isShared', '==', true),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: SharedActivityRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          uid: String(data.uid || ''),
          researcherName: String(data.researcherName || 'Researcher'),
          avatarId: String(data.avatarId || 'dna'),
          actionLabel: String(data.actionLabel || 'Completed activity'),
          zoneLabel: String(data.zoneLabel || 'Facility'),
          xpEarned: Number(data.xpEarned || 0),
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}
