import { useCallback, useEffect, useState } from 'react';
import { Award, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS } from './data/achievements';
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
import { AchievementsView } from './components/AchievementsView';
import { FinalExam } from './components/FinalExam';

interface ToastBanner {
  id: number;
  title: string;
  subtitle: string;
}

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayerState());
  const [view, setView] = useState<AppView>(() => {
    const initial = loadPlayerState();
    if (!initial.introCompleted) return 'intro';
    if (!initial.profileCompleted) return 'profile';
    return 'hq';
  });
  const [activeZone, setActiveZone] = useState<ZoneId>(1);
  const [toast, setToast] = useState<ToastBanner | null>(null);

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
            showToast(`Achievement Unlocked: ${def.title}`, `+${def.xpReward} XP · +${def.coinReward} Coins`);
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
            showToast(`Badge Unlocked: ${def.title}`, `+${def.xpReward} XP · +${def.coinReward} Coins`);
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
    },
    [showToast]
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
    },
    [showToast]
  );

  const handleExamCompleted = useCallback(
    (summary: ExamResultSummary) => {
      setPlayer((prev) => {
        const nextAchievements = [...prev.achievements];
        let bonusXp = summary.totalScore * 8;
        let bonusCoins = summary.totalScore * 3;
        if (summary.percentage >= 85 && !nextAchievements.includes('ach_exam_master')) {
          nextAchievements.push('ach_exam_master');
          bonusXp += 200;
          bonusCoins += 120;
        }
        const { next } = awardXpAndUnlockZones(
          {
            ...prev,
            examHistory: [summary, ...prev.examHistory.slice(0, 9)],
            achievements: nextAchievements,
          },
          bonusXp,
          bonusCoins
        );
        showToast(`Final Exam Graded: ${summary.percentage}%`, `+${bonusXp} XP awarded`);
        return next;
      });
    },
    [showToast]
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

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNav
          currentView={view}
          onNavigate={setView}
          canAccessFacility={canAccessFacility}
        />

        {canAccessFacility && view !== 'intro' && view !== 'profile' && (
          <ResearcherBar
            player={player}
            onToggleSound={() =>
              setPlayer((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
            }
            onToggleMusic={() =>
              setPlayer((p) => ({ ...p, musicEnabled: !p.musicEnabled }))
            }
            onEditProfile={() => setView('profile')}
            onResetProgress={() => {
              const fresh = clearPlayerState();
              setPlayer(fresh);
              setView('intro');
              showToast('Progress Reset', 'Facility reset to fresh researcher state.');
            }}
          />
        )}

        <main className="flex-1 pb-12">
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
                setPlayer((p) => ({
                  ...p,
                  researcherName,
                  avatarId,
                  introCompleted: true,
                  profileCompleted: true,
                }));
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
