import { Award, Check, Lock, TrendingUp } from 'lucide-react';
import { RESEARCHER_TITLES, getTitleForLevel } from '../../data/achievements';
import { IPA_ACHIEVEMENTS, IPA_TOPIC_LABELS } from '../../data/ipaCurriculum';
import { PlayerState } from '../../types/game';
import { IpaTopicKey } from '../../types/ipa';
import { computeIpaKnowledgeScore, computeIpaLabMastery, normalizeIpaProgress } from '../../utils/storage';

interface IpaMasteryViewProps {
  player: PlayerState;
}

export function IpaMasteryView({ player }: IpaMasteryViewProps) {
  const ipa = normalizeIpaProgress(player.ipa);
  const knowledgeScore = computeIpaKnowledgeScore(ipa);
  const labMastery = computeIpaLabMastery(ipa);
  const rankTitle = getTitleForLevel(ipa.ipaLevel);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Progres Independen Departemen IPA Kelas IX
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            Penguasaan Topik, Peringkat &amp; Koleksi Lencana IPA
          </h1>
        </div>
        <div className="flex items-center gap-6 font-mono text-sm tabular-nums text-slate-300">
          <span>
            Peringkat IPA: <strong className="text-cyan-300">{rankTitle}</strong>
          </span>
          <span>
            XP IPA: <strong className="text-lime-300">{ipa.ipaXp}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2>Penguasaan 10 Topik IPA Kelas IX</h2>
          </div>
          <div className="mt-5 space-y-3">
            {(Object.keys(IPA_TOPIC_LABELS) as IpaTopicKey[]).map((topic) => {
              const stat = ipa.moduleStats[topic];
              const m = stat?.mastery ?? 0;
              return (
                <div key={topic}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200">{IPA_TOPIC_LABELS[topic]}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {m}% · {stat.correct}/{stat.attempts} benar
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
            Tangga Pangkat Riset IPA
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Skor Pengetahuan IPA: {knowledgeScore}% · Penyelesaian Lab: {labMastery}%
          </p>
          <div className="mt-4 space-y-2.5">
            {RESEARCHER_TITLES.map((rank) => {
              const reached = ipa.ipaLevel >= rank.minLevel;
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
                    {reached ? 'Terbuka' : `Level IPA ${rank.minLevel}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievements */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-lime-400" />
          <h2 className="font-display text-xl font-bold text-slate-100">
            Lencana IPA Kelas IX ({ipa.achievements.length}/{IPA_ACHIEVEMENTS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {IPA_ACHIEVEMENTS.map((ach) => {
            const unlocked = ipa.achievements.includes(ach.id);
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
                      <Check className="h-3.5 w-3.5" /> Terbuka
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Lock className="h-3.5 w-3.5" /> Terkunci
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
