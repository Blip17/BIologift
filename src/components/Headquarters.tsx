import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gamepad2,
  Lock,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { ZONES } from '../data/curriculum';
import { TOPIC_LABELS } from '../data/achievements';
import { AppView, PlayerState, ZoneId } from '../types/game';
import { computeExperimentMastery, computeOverallKnowledgeScore } from '../utils/storage';
import { soundFX } from '../utils/audio';

interface HeadquartersProps {
  player: PlayerState;
  onEnterZone: (zoneId: ZoneId) => void;
  onNavigate: (view: AppView) => void;
  onUnlockAllPreview?: () => void;
}

export function Headquarters({
  player,
  onEnterZone,
  onNavigate,
}: HeadquartersProps) {
  const [selectedWing, setSelectedWing] = useState<'all' | 'genetics' | 'biotech' | 'repro'>('all');
  const [focusedZone, setFocusedZone] = useState<ZoneId>(
    player.unlockedZones[player.unlockedZones.length - 1] || 1
  );

  const visibleZones =
    selectedWing === 'all' ? ZONES : ZONES.filter((z) => z.wing === selectedWing);

  const activeZoneMeta = ZONES.find((z) => z.id === focusedZone) || ZONES[0];
  const isFocusedUnlocked = player.unlockedZones.includes(activeZoneMeta.id);

  const overallKnowledge = computeOverallKnowledgeScore(player);
  const experimentMastery = computeExperimentMastery(player);

  // Recommend weakest or next priority topic
  const weakestTopic = Object.entries(player.topicStats).sort(
    (a, b) => a[1].mastery - b[1].mastery
  )[0];

  const handleZoneSelect = (id: ZoneId) => {
    soundFX.click();
    setFocusedZone(id);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Interactive Facility Command Blueprint */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] lg:col-span-8">
          <img
            src="/src/assets/images/hero_biolab_hq_1796545905143.jpg"
            alt="Biology Overdrive interactive headquarters map"
            referrerPolicy="no-referrer"
            className="h-72 w-full object-cover sm:h-96"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-transparent" />

          {/* Interactive Clickable Sector Hotspots on the Facility Map */}
          <div className="absolute inset-0 hidden sm:block">
            {[
              { id: 1 as ZoneId, top: '22%', left: '16%', label: 'Z1 · Genetics DB' },
              { id: 2 as ZoneId, top: '42%', left: '12%', label: 'Z2 · Monohybrid' },
              { id: 3 as ZoneId, top: '60%', left: '22%', label: 'Z3 · Intermediate' },
              { id: 4 as ZoneId, top: '26%', left: '42%', label: 'Z4 · Dihybrid Cat' },
              { id: 5 as ZoneId, top: '52%', left: '50%', label: 'Z5 · 4×4 Matrix' },
              { id: 6 as ZoneId, top: '22%', left: '72%', label: 'Z6 · Biotech Factory' },
              { id: 7 as ZoneId, top: '48%', left: '76%', label: 'Z7 · Agri & Tissue' },
              { id: 8 as ZoneId, top: '72%', left: '72%', label: 'Z8 · IUI & IVF' },
            ].map((node) => {
              const unlocked = player.unlockedZones.includes(node.id);
              const selected = focusedZone === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleZoneSelect(node.id)}
                  style={{ top: node.top, left: node.left }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur-md transition-transform hover:scale-105 cursor-pointer ${
                    selected
                      ? 'border-cyan-400 bg-cyan-500/25 text-white'
                      : unlocked
                      ? 'border-slate-600/80 bg-[#0B1120]/85 text-slate-200 hover:border-cyan-400/70'
                      : 'border-slate-800 bg-[#070B14]/85 text-slate-500'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {unlocked ? (
                      <Unlock className="h-3 w-3 text-cyan-400" />
                    ) : (
                      <Lock className="h-3 w-3 text-slate-500" />
                    )}
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative p-6 sm:absolute sm:bottom-0 sm:left-0 sm:right-0">
            <p className="text-xs font-medium text-cyan-400">
              Central Research Headquarters · Facility Restoration {experimentMastery}%
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
              Select a Laboratory Sector to Investigate
            </h1>
            {player.unlockedDecorations.length > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-lime-300">
                <Sparkles className="h-3.5 w-3.5" />
                Active HQ Upgrades: {player.unlockedDecorations.length} installed
              </p>
            )}
          </div>
        </div>

        {/* Focused Sector Dispatch Panel */}
        <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-cyan-400">{activeZoneMeta.code}</span>
              <span>
                {isFocusedUnlocked ? 'Unlocked · Operational' : `Unlocks at ${activeZoneMeta.requiredXpHint} XP`}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-50">
              {activeZoneMeta.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-400">
              {activeZoneMeta.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeZoneMeta.description}
            </p>

            <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs font-medium text-slate-400">Laboratory Activities</p>
              {activeZoneMeta.activities.map((act) => {
                const done = player.completedActivities.includes(act.id);
                return (
                  <div key={act.id} className="flex items-center justify-between text-xs">
                    <span className={done ? 'text-lime-300' : 'text-slate-300'}>
                      {act.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {done ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onEnterZone(activeZoneMeta.id);
              }}
              className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isFocusedUnlocked
                  ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                  : 'border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-cyan-500/40'
              }`}
            >
              {isFocusedUnlocked ? `Enter ${activeZoneMeta.code}` : `Preview / Enter ${activeZoneMeta.code}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </section>

      {/* Quick Operations Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('modes');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-cyan-500/50 transition-colors cursor-pointer"
        >
          <Gamepad2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">5 Game Modes</p>
            <p className="mt-1 text-xs text-slate-400">
              Escape Room, Breeding Simulator, Lab Disaster, Bosses &amp; Speed Research.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('adaptive');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-violet-500/50 transition-colors cursor-pointer"
        >
          <Brain className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">Adaptive Trainer</p>
            <p className="mt-1 text-xs text-slate-400">
              {weakestTopic
                ? `Focus: ${TOPIC_LABELS[weakestTopic[0] as keyof typeof TOPIC_LABELS]} (${weakestTopic[1].mastery}%)`
                : 'Spaced repetition & misconception repair.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('achievements');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-lime-500/50 transition-colors cursor-pointer"
        >
          <Award className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">
              Collection &amp; Lab Shop
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {player.achievements.length} badges · {player.coins} Research Coins available.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('exam');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-amber-500/50 transition-colors cursor-pointer"
        >
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">
              10-Section Final Exam
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Full UAS Kelas 9 simulation · Overall Knowledge {overallKnowledge}%.
            </p>
          </div>
        </button>
      </section>

      {/* Visible Progression Map Across All 8 Zones */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-50">
              Research Progression Map
            </h2>
            <p className="text-xs text-slate-400">
              Revisit any unlocked laboratory anytime or advance to restore the entire complex.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0D1322] p-1">
            {[
              { key: 'all', label: 'All 8 Zones' },
              { key: 'genetics', label: 'Genetics (1–5)' },
              { key: 'biotech', label: 'Biotech (6–7)' },
              { key: 'repro', label: 'Reproductive (8)' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setSelectedWing(tab.key as typeof selectedWing);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedWing === tab.key
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {visibleZones.map((zone) => {
            const unlocked = player.unlockedZones.includes(zone.id);
            const completedCount = zone.activities.filter((a) =>
              player.completedActivities.includes(a.id)
            ).length;
            const zonePct = Math.round((completedCount / zone.activities.length) * 100);

            return (
              <div
                key={zone.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  unlocked
                    ? 'border-slate-800 bg-[#0D1322] hover:border-cyan-500/50'
                    : 'border-slate-800/60 bg-[#090E1A] opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono text-cyan-400">{zone.code}</span>
                    <span className="inline-flex items-center gap-1">
                      {zonePct === 100 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-lime-400" />
                      ) : unlocked ? (
                        <FlaskConical className="h-3.5 w-3.5 text-cyan-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      <span className="font-mono tabular-nums">{zonePct}%</span>
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-100">
                    {zone.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{zone.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {zone.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        zonePct === 100 ? 'bg-lime-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${zonePct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      onEnterZone(zone.id);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      unlocked
                        ? 'bg-slate-800 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950'
                        : 'border border-slate-800 bg-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {unlocked ? 'Open Laboratory' : 'Enter Zone Early'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
