import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Award, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS } from './data/achievements';
import { ZONES } from './data/curriculum';
import { auth, googleProvider } from './firebase';
import {
  loadPrivateUserState,
  logSharedActivity,
  syncPrivateUserState,
  updatePresenceHeartbeat,
  upsertResearcherPresence,
} from './services/cloudSync';
import {
  AppView,
  ConfidenceLevel,
  ExamResultSummary,
  LabThemeId,
  PlayerState,
  TopicKey,
  ZoneId,
} from './types/game';
import { soundFX } from './utils/audio';
import {
  applyTopicOutcome,
  awardXpAndUnlockZones,
  clearPlayerState,
  loadPlayerState,
  savePlayerState,
} from './utils/storage';
import { ParticleBackground } from './components/ParticleBackground';
import { TopNav } from './components/TopNav';
import { LoginPage } from './components/LoginPage';
import { CinematicIntro } from './components/CinematicIntro';
import { ProfileSetup } from './components/ProfileSetup';
import { ResearcherBar } from './components/ResearcherBar';
import { Headquarters } from './components/Headquarters';
import { Zone1GeneticsDB } from './components/zones/Zone1GeneticsDB';
import { Zone2MonohybridLab } from './components/zones/Zone2MonohybridLab';
import { Zone3IntermediateLab } from './components/zones/Zone3IntermediateLab';
import { Zone4DihybridLab } from './components/zones/Zone4DihybridLab';
import { Zone5AdvancedDihybridLab } from './components/zones/Zone5AdvancedDihybridLab';
import { Zone6BiotechFacility } from './components/zones/Zone6BiotechFacility';
import { Zone7AgriLab } from './components/zones/Zone7AgriLab';
import { Zone8ReproCenter } from './components/zones/Zone8ReproCenter';
import { GameModesHub } from './components/modes/GameModesHub';
import { AdaptiveTrainer } from './components/AdaptiveTrainer';
import { FriendsDashboard } from './components/FriendsDashboard';
import { AchievementsView } from './components/AchievementsView';
import { FinalExam } from './components/FinalExam';

interface ToastBanner {
  id: number;
  title: string;
  subtitle: string;
}

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayerState());
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [view, setView] = useState<AppView>(() => {
    const initial = loadPlayerState();
    if (!initial.introCompleted) return 'login';
    if (!initial.profileCompleted) return 'profile';
    return 'hq';
  });
  const [activeZone, setActiveZone] = useState<ZoneId>(1);
  const [toast, setToast] = useState<ToastBanner | null>(null);

  const cloudLoadedUidRef = useRef<string | null>(null);

  const currentActivityLabel = useMemo(() => {
    if (view === 'zone') {
      const z = ZONES.find((item) => item.id === activeZone);
      return z ? `In ${z.code}: ${z.title}` : `In Zone ${activeZone}`;
    }
    if (view === 'modes') return 'Playing Special Game Modes';
    if (view === 'adaptive') return 'Training in Adaptive Lab';
    if (view === 'exam') return 'Taking 10-Section Final Exam';
    if (view === 'friends') return 'Viewing Friends Dashboard';
    if (view === 'achievements') return 'Inspecting Collection & Upgrades';
    return 'In Research Headquarters';
  }, [view, activeZone]);

  useEffect(() => {
    savePlayerState(player);
    soundFX.configure(player.soundEnabled, player.musicEnabled);
  }, [player]);

  const showToast = useCallback((title: string, subtitle: string) => {
    const id = Date.now();
    setToast({ id, title, subtitle });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3600);
  }, []);

  // Auth listener & initial cloud load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (user && user.emailVerified && cloudLoadedUidRef.current !== user.uid) {
        cloudLoadedUidRef.current = user.uid;
        try {
          const cloudState = await loadPrivateUserState(user.uid);
          setPlayer((local) => {
            const googleName = (user.displayName || '').trim().slice(0, 32);
            let merged = { ...local };
            if (cloudState) {
              // Keep whichever state has higher XP or merge cloud settings
              const cloudXp = cloudState.xp ?? 0;
              if (cloudXp >= local.xp) {
                merged = {
                  ...local,
                  ...cloudState,
                  researcherName: cloudState.researcherName || local.researcherName,
                  introCompleted: true,
                  profileCompleted: true,
                };
              }
            } else if (merged.researcherName === 'Researcher' && googleName.length >= 2) {
              merged.researcherName = googleName;
            }
            if (!merged.profileCompleted && googleName.length >= 2) {
              merged.researcherName = googleName;
              merged.introCompleted = true;
              merged.profileCompleted = true;
            }
            return merged;
          });

          setView((curr) => (curr === 'login' ? 'hq' : curr));
        } catch (err) {
          console.error('Failed to load cloud state:', err);
        }
      } else if (!user) {
        cloudLoadedUidRef.current = null;
      }
    });
    return unsubscribe;
  }, []);

  // Debounced cloud sync of private state & public presence
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified || !player.profileCompleted) {
      return;
    }
    const uid = firebaseUser.uid;
    const timer = window.setTimeout(() => {
      syncPrivateUserState(uid, player).catch((err) => console.error(err));
      upsertResearcherPresence(uid, player, currentActivityLabel, true).catch((err) =>
        console.error(err)
      );
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, firebaseUser, player, currentActivityLabel]);

  // Live online presence heartbeat (45s) + offline update on pagehide
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified || !player.profileCompleted) {
      return;
    }
    const uid = firebaseUser.uid;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        updatePresenceHeartbeat(uid, true, currentActivityLabel).catch(() => {});
      }
    }, 45_000);

    const handleVisibility = () => {
      const online = document.visibilityState === 'visible';
      updatePresenceHeartbeat(uid, online, currentActivityLabel).catch(() => {});
    };

    const handlePageHide = () => {
      updatePresenceHeartbeat(uid, false, 'Offline').catch(() => {});
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [authReady, firebaseUser, player.profileCompleted, currentActivityLabel]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        const googleName = (cred.user.displayName || 'Researcher').trim().slice(0, 32);
        const nextPlayer: PlayerState = {
          ...player,
          researcherName:
            player.researcherName === 'Researcher' && googleName.length >= 2
              ? googleName
              : player.researcherName,
          introCompleted: true,
          profileCompleted: true,
        };
        setPlayer(nextPlayer);
        await upsertResearcherPresence(
          cred.user.uid,
          nextPlayer,
          'Signed into Headquarters',
          true
        );
        await logSharedActivity(
          cred.user.uid,
          nextPlayer,
          'Signed in and joined the research facility',
          'Headquarters',
          0
        );
        soundFX.success();
        setView('hq');
      }
    } catch (err) {
      soundFX.error();
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
      );
    }
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      try {
        await updatePresenceHeartbeat(firebaseUser.uid, false, 'Signed out');
      } catch {
        // ignore if already unavailable
      }
    }
    await signOut(auth);
    cloudLoadedUidRef.current = null;
    showToast('Signed Out', 'Your presence is now marked Offline.');
    setView('login');
  };

  const postSharedMilestone = useCallback(
    (actionLabel: string, zoneLabel: string, xpEarned: number) => {
      if (!firebaseUser || !firebaseUser.emailVerified) return;
      logSharedActivity(firebaseUser.uid, player, actionLabel, zoneLabel, xpEarned).catch((err) =>
        console.error(err)
      );
    },
    [firebaseUser, player]
  );

  const grantRewards = useCallback(
    (xp: number, coins: number, achievementId?: string) => {
      setPlayer((prev) => {
        let totalXp = xp;
        let totalCoins = coins;
        const nextAchievements = [...prev.achievements];

        if (achievementId && !nextAchievements.includes(achievementId)) {
          nextAchievements.push(achievementId);
          const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
          if (def) {
            totalXp += def.xpReward;
            totalCoins += def.coinReward;
            showToast(
              `Achievement Unlocked: ${def.title}`,
              `+${def.xpReward} XP · +${def.coinReward} Coins`
            );
          }
        }

        const { next, leveledUp } = awardXpAndUnlockZones(
          { ...prev, achievements: nextAchievements },
          totalXp,
          totalCoins
        );

        if (leveledUp) {
          soundFX.levelUp();
          showToast(`Level ${next.level} Reached!`, 'New laboratory authorization & zones updated.');
        }

        return next;
      });
    },
    [showToast]
  );

  const handleCompleteActivity = useCallback(
    (activityId: string, xp: number, coins: number, achievementId?: string) => {
      const zoneMeta = ZONES.find((z) => z.activities.some((a) => a.id === activityId));
      const actMeta = zoneMeta?.activities.find((a) => a.id === activityId);

      setPlayer((prev) => {
        const alreadyDone = prev.completedActivities.includes(activityId);
        const nextActivities = alreadyDone
          ? prev.completedActivities
          : [...prev.completedActivities, activityId];

        const rewardXp = alreadyDone ? Math.round(xp * 0.2) : xp;
        const rewardCoins = alreadyDone ? Math.round(coins * 0.2) : coins;
        const nextAchievements = [...prev.achievements];
        let bonusXp = 0;
        let bonusCoins = 0;

        if (achievementId && !nextAchievements.includes(achievementId)) {
          nextAchievements.push(achievementId);
          const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
          if (def) {
            bonusXp = def.xpReward;
            bonusCoins = def.coinReward;
            showToast(
              `Badge Unlocked: ${def.title}`,
              `+${def.xpReward} XP · +${def.coinReward} Coins`
            );
          }
        } else if (!alreadyDone) {
          showToast('Laboratory Mission Complete', `+${rewardXp} XP · +${rewardCoins} Coins`);
        }

        const { next, leveledUp } = awardXpAndUnlockZones(
          {
            ...prev,
            completedActivities: nextActivities,
            achievements: nextAchievements,
          },
          rewardXp + bonusXp,
          rewardCoins + bonusCoins
        );
        if (leveledUp) {
          soundFX.levelUp();
          showToast(`Promoted to Level ${next.level}!`, 'Research clearance expanded.');
        }
        return next;
      });

      if (actMeta && zoneMeta) {
        postSharedMilestone(`Completed ${actMeta.label}`, `${zoneMeta.code}: ${zoneMeta.title}`, xp);
      }
    },
    [showToast, postSharedMilestone]
  );

  const handleRecordTopic = useCallback(
    (
      topic: TopicKey,
      correct: boolean,
      confidence: ConfidenceLevel,
      mistake?: {
        prompt: string;
        userAnswer: string;
        correctAnswer: string;
        explanation: string;
        misconceptionHint: string;
      }
    ) => {
      setPlayer((prev) => applyTopicOutcome(prev, topic, correct, confidence, mistake));
    },
    []
  );

  const handleResolveMistake = useCallback((mistakeId: string) => {
    setPlayer((prev) => ({
      ...prev,
      mistakeQueue: prev.mistakeQueue.map((m) =>
        m.id === mistakeId ? { ...m, resolved: true } : m
      ),
    }));
  }, []);

  const handleDefeatBoss = useCallback(
    (bossId: string, xp: number, coins: number) => {
      setPlayer((prev) => {
        const nextBosses = prev.bossesDefeated.includes(bossId)
          ? prev.bossesDefeated
          : [...prev.bossesDefeated, bossId];
        const nextAchievements = [...prev.achievements];
        let bonusXp = 0;
        let bonusCoins = 0;

        if (nextBosses.length >= 3 && !nextAchievements.includes('ach_boss_slayer')) {
          nextAchievements.push('ach_boss_slayer');
          const def = ACHIEVEMENTS.find((a) => a.id === 'ach_boss_slayer');
          if (def) {
            bonusXp = def.xpReward;
            bonusCoins = def.coinReward;
          }
        }

        const { next } = awardXpAndUnlockZones(
          {
            ...prev,
            bossesDefeated: nextBosses,
            achievements: nextAchievements,
          },
          xp + bonusXp,
          coins + bonusCoins
        );
        showToast('Boss Defeated!', `+${xp + bonusXp} XP · +${coins + bonusCoins} Coins`);
        return next;
      });

      postSharedMilestone(`Defeated Boss (${bossId.replace('boss_', '')})`, 'Boss Arena', xp);
    },
    [showToast, postSharedMilestone]
  );

  const handleExamCompleted = useCallback(
    (summary: ExamResultSummary) => {
      const bonusXp = summary.totalScore * 8 + (summary.percentage >= 85 ? 200 : 0);
      setPlayer((prev) => {
        const nextAchievements = [...prev.achievements];
        let achXp = 0;
        let achCoins = 0;
        if (summary.percentage >= 85 && !nextAchievements.includes('ach_exam_master')) {
          nextAchievements.push('ach_exam_master');
          achXp = 200;
          achCoins = 120;
        }
        const totalXp = summary.totalScore * 8 + achXp;
        const totalCoins = summary.totalScore * 3 + achCoins;
        const { next } = awardXpAndUnlockZones(
          {
            ...prev,
            examHistory: [summary, ...prev.examHistory.slice(0, 9)],
            achievements: nextAchievements,
          },
          totalXp,
          totalCoins
        );
        showToast(`Final Exam Graded: ${summary.percentage}%`, `+${totalXp} XP awarded`);
        return next;
      });

      postSharedMilestone(
        `Scored ${summary.percentage}% on 10-Section Final Exam`,
        'UAS Biology Grade 9 Exam',
        bonusXp
      );
    },
    [showToast, postSharedMilestone]
  );

  const handlePurchaseUpgrade = useCallback(
    (upgradeId: string, cost: number, themeId?: LabThemeId) => {
      setPlayer((prev) => {
        if (prev.coins < cost) return prev;
        if (themeId) {
          if (prev.unlockedThemes.includes(themeId)) return prev;
          showToast('Theme Unlocked', 'New laboratory visual palette activated.');
          return {
            ...prev,
            coins: prev.coins - cost,
            unlockedThemes: [...prev.unlockedThemes, themeId],
            activeTheme: themeId,
          };
        }
        if (prev.unlockedDecorations.includes(upgradeId)) return prev;
        showToast('HQ Upgrade Installed', 'Decoration added to Research Headquarters.');
        return {
          ...prev,
          coins: prev.coins - cost,
          unlockedDecorations: [...prev.unlockedDecorations, upgradeId],
        };
      });
    },
    [showToast]
  );

  const enterZone = (z: ZoneId) => {
    setActiveZone(z);
    setView('zone');
  };

  const canAccessFacility = player.profileCompleted;
  const themeClass = `theme-${player.activeTheme}`;

  return (
    <div className={`relative min-h-screen bg-[#070B14] lab-grid-bg text-slate-100 ${themeClass}`}>
      <ParticleBackground />
      <Analytics />

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNav
          currentView={view}
          onNavigate={setView}
          canAccessFacility={canAccessFacility}
        />

        {canAccessFacility &&
          view !== 'intro' &&
          view !== 'profile' &&
          view !== 'login' && (
            <ResearcherBar
              player={player}
              isSignedIn={Boolean(firebaseUser)}
              onToggleSound={() =>
                setPlayer((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
              }
              onToggleMusic={() =>
                setPlayer((p) => ({ ...p, musicEnabled: !p.musicEnabled }))
              }
              onEditProfile={() => setView('profile')}
              onSignOut={handleSignOut}
              onSignIn={() => setView('login')}
              onResetProgress={() => {
                const fresh = clearPlayerState();
                setPlayer(fresh);
                setView(firebaseUser ? 'profile' : 'login');
                showToast('Progress Reset', 'Facility reset to fresh researcher state.');
              }}
            />
          )}

        <main className="flex-1 pb-12">
          {view === 'login' && (
            <LoginPage
              onGoogleLogin={handleGoogleLogin}
              onContinueOffline={() => {
                setView(player.profileCompleted ? 'hq' : 'intro');
              }}
              authLoading={!authReady}
              authError={authError}
            />
          )}

          {view === 'intro' && (
            <CinematicIntro
              hasExistingProgress={player.profileCompleted}
              onBegin={() => {
                setPlayer((p) => ({ ...p, introCompleted: true }));
                setView('profile');
              }}
              onSkipToHQ={() => {
                setPlayer((p) => ({ ...p, introCompleted: true }));
                setView('hq');
              }}
            />
          )}

          {view === 'profile' && (
            <ProfileSetup
              initialName={player.researcherName}
              initialAvatar={player.avatarId}
              onSaveProfile={(researcherName, avatarId) => {
                const updated: PlayerState = {
                  ...player,
                  researcherName,
                  avatarId,
                  introCompleted: true,
                  profileCompleted: true,
                };
                setPlayer(updated);
                if (firebaseUser && firebaseUser.emailVerified) {
                  upsertResearcherPresence(firebaseUser.uid, updated, 'In Headquarters', true).catch(
                    () => {}
                  );
                }
                setView('hq');
              }}
            />
          )}

          {view === 'hq' && (
            <Headquarters
              player={player}
              onEnterZone={enterZone}
              onNavigate={setView}
            />
          )}

          {view === 'friends' && (
            <FriendsDashboard
              currentUid={firebaseUser?.uid ?? null}
              authReady={authReady}
              onPromptLogin={() => setView('login')}
            />
          )}

          {view === 'zone' && activeZone === 1 && (
            <Zone1GeneticsDB
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 2 && (
            <Zone2MonohybridLab
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 3 && (
            <Zone3IntermediateLab
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 4 && (
            <Zone4DihybridLab
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 5 && (
            <Zone5AdvancedDihybridLab
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 6 && (
            <Zone6BiotechFacility
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 7 && (
            <Zone7AgriLab
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'zone' && activeZone === 8 && (
            <Zone8ReproCenter
              completedActivities={player.completedActivities}
              onCompleteActivity={handleCompleteActivity}
              onRecordTopic={handleRecordTopic}
              onBackToHQ={() => setView('hq')}
            />
          )}

          {view === 'modes' && (
            <GameModesHub
              player={player}
              onAwardXp={grantRewards}
              onDefeatBoss={handleDefeatBoss}
              onRecordTopic={handleRecordTopic}
            />
          )}

          {view === 'adaptive' && (
            <AdaptiveTrainer
              player={player}
              onRecordTopic={handleRecordTopic}
              onResolveMistake={handleResolveMistake}
              onAwardXp={(xp, coins) => grantRewards(xp, coins)}
            />
          )}

          {view === 'achievements' && (
            <AchievementsView
              player={player}
              onPurchaseUpgrade={handlePurchaseUpgrade}
              onSelectTheme={(themeId) =>
                setPlayer((p) => ({ ...p, activeTheme: themeId }))
              }
            />
          )}

          {view === 'exam' && (
            <FinalExam
              onExamCompleted={handleExamCompleted}
              onNavigateZone={enterZone}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-800/70 bg-[#070B14]/90 px-4 py-4 text-center text-xs text-slate-500">
          Biology Overdrive · Persiapan UAS Biologi Kelas 9 Semester 1 (2026/2027)
        </footer>
      </div>

      {/* Reward Notification Toast */}
      {toast && (
        <div
          role="status"
          className="animate-pop-in fixed bottom-5 right-5 z-50 flex items-start gap-3 rounded-xl border border-cyan-500/40 bg-[#0D1322]/95 px-4 py-3 shadow-lg backdrop-blur-md"
        >
          {toast.title.includes('Achievement') || toast.title.includes('Badge') ? (
            <Award className="mt-0.5 h-5 w-5 text-lime-400" />
          ) : (
            <Sparkles className="mt-0.5 h-5 w-5 text-cyan-400" />
          )}
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">{toast.title}</p>
            <p className="text-xs text-slate-300">{toast.subtitle}</p>
          </div>
        </div>
      )}
    </div>
  );
}
