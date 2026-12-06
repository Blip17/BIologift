import { Award, Check, Lock, Palette, Sparkles, TrendingUp } from 'lucide-react';
import {
  ACHIEVEMENTS,
  LAB_UPGRADES,
  RESEARCHER_TITLES,
  TOPIC_LABELS,
  getTitleForLevel,
} from '../data/achievements';
import { LabThemeId, PlayerState, TopicKey } from '../types/game';
import { computeExperimentMastery, computeOverallKnowledgeScore } from '../utils/storage';
import { soundFX } from '../utils/audio';

interface AchievementsViewProps {
  player: PlayerState;
  onPurchaseUpgrade: (upgradeId: string, cost: number, themeId?: LabThemeId) => void;
  onSelectTheme: (themeId: LabThemeId) => void;
}

export function AchievementsView({
  player,
  onPurchaseUpgrade,
  onSelectTheme,
}: AchievementsViewProps) {
  const knowledgeScore = computeOverallKnowledgeScore(player);
  const experimentMastery = computeExperimentMastery(player);
  const currentTitle = getTitleForLevel(player.level);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-cyan-400">Researcher Dossier &amp; Facility Store</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            Achievements, Mastery Telemetry &amp; Lab Upgrades
          </h1>
        </div>
        <div className="flex items-center gap-6 font-mono text-sm tabular-nums text-slate-300">
          <span>
            Rank: <strong className="text-cyan-300">{currentTitle}</strong>
          </span>
          <span>
            Coins: <strong className="text-amber-300">{player.coins}</strong>
          </span>
        </div>
      </div>

      {/* Overview Stats + Career Rank Ladder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2>Topic Mastery Breakdown</h2>
          </div>
          <div className="mt-5 space-y-3">
            {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((topic) => {
              const stat = player.topicStats[topic];
              const m = stat?.mastery ?? 0;
              return (
                <div key={topic}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200">{TOPIC_LABELS[topic]}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {m}% · {stat.correct}/{stat.attempts} accurate
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        m >= 80 ? 'bg-lime-400' : m >= 45 ? 'bg-cyan-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${m}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Researcher Rank Ladder
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Knowledge Score: {knowledgeScore}% · Lab Mastery: {experimentMastery}%
          </p>
          <div className="mt-4 space-y-2.5">
            {RESEARCHER_TITLES.map((rank) => {
              const reached = player.level >= rank.minLevel;
              return (
                <div
                  key={rank.title}
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs ${
                    reached
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-slate-100'
                      : 'border-slate-800 bg-[#090E1A] text-slate-500'
                  }`}
                >
                  <span className="font-medium">{rank.title}</span>
                  <span className="font-mono tabular-nums">
                    {reached ? 'Unlocked' : `Level ${rank.minLevel}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievement Collection */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-lime-400" />
          <h2 className="font-display text-xl font-bold text-slate-100">
            Achievement Collection ({player.achievements.length}/{ACHIEVEMENTS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = player.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-5 transition-colors ${
                  unlocked
                    ? 'border-lime-500/40 bg-[#0E1826]'
                    : 'border-slate-800 bg-[#0B101D] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 capitalize">{ach.category}</span>
                  <span className="font-mono tabular-nums text-amber-300">
                    +{ach.xpReward} XP · +{ach.coinReward} Coins
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-100">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{ach.description}</p>
                <p className="mt-3 text-xs font-medium">
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-lime-400">
                      <Check className="h-3.5 w-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Lock className="h-3.5 w-3.5" /> Locked
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cosmetic Upgrades & Lab Themes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-violet-400" />
          <h2 className="font-display text-xl font-bold text-slate-100">
            Laboratory Decorations &amp; Visual Themes
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAB_UPGRADES.map((item) => {
            const isTheme = item.category === 'theme' && item.themeId;
            const isOwned = isTheme
              ? player.unlockedThemes.includes(item.themeId!)
              : player.unlockedDecorations.includes(item.id);
            const isActiveTheme = isTheme && player.activeTheme === item.themeId;
            const canAfford = player.coins >= item.cost && player.level >= item.minLevel;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                      {isTheme ? 'Visual Theme' : 'HQ Decoration'}
                    </span>
                    <span className="font-mono tabular-nums">
                      Min Lv.{item.minLevel} · {item.cost} Coins
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-100">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  {isActiveTheme ? (
                    <span className="block w-full rounded-lg border border-lime-500/40 bg-lime-500/10 py-2 text-center text-xs font-semibold text-lime-300">
                      Active Theme
                    </span>
                  ) : isOwned && isTheme ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        onSelectTheme(item.themeId!);
                      }}
                      className="w-full rounded-lg bg-slate-800 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors cursor-pointer"
                    >
                      Activate Theme
                    </button>
                  ) : isOwned ? (
                    <span className="block w-full rounded-lg border border-lime-500/40 bg-lime-500/10 py-2 text-center text-xs font-semibold text-lime-300">
                      Installed in HQ
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        soundFX.levelUp();
                        onPurchaseUpgrade(item.id, item.cost, item.themeId);
                      }}
                      className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                        canAfford
                          ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 cursor-pointer'
                          : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {player.level < item.minLevel
                        ? `Requires Level ${item.minLevel}`
                        : player.coins < item.cost
                        ? `Need ${item.cost} Coins`
                        : `Unlock (${item.cost} Coins)`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
