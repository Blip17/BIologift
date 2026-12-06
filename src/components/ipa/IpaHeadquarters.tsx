import { useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gamepad2,
  Lock,
  Unlock,
  Users,
  Zap,
} from 'lucide-react';
import { IPA_MODULES } from '../../data/ipaCurriculum';
import { AppView, PlayerState } from '../../types/game';
import { IpaModuleId } from '../../types/ipa';
import { computeIpaKnowledgeScore, computeIpaLabMastery, normalizeIpaProgress } from '../../utils/storage';
import { soundFX } from '../../utils/audio';

interface IpaHeadquartersProps {
  player: PlayerState;
  onEnterModule: (moduleId: IpaModuleId) => void;
  onNavigate: (view: AppView) => void;
}

export function IpaHeadquarters({
  player,
  onEnterModule,
  onNavigate,
}: IpaHeadquartersProps) {
  const [selectedWing, setSelectedWing] = useState<'all' | 'electricity' | 'matter'>('all');
  const ipa = normalizeIpaProgress(player.ipa);
  const [focusedModule, setFocusedModule] = useState<IpaModuleId>(
    ipa.unlockedModules[ipa.unlockedModules.length - 1] || 1
  );

  const visibleModules =
    selectedWing === 'all' ? IPA_MODULES : IPA_MODULES.filter((m) => m.wing === selectedWing);

  const activeModMeta = IPA_MODULES.find((m) => m.id === focusedModule) || IPA_MODULES[0];
  const isFocusedUnlocked = ipa.unlockedModules.includes(activeModMeta.id);

  const ipaKnowledge = computeIpaKnowledgeScore(ipa);
  const ipaLabMastery = computeIpaLabMastery(ipa);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Department Hero Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] p-6 sm:p-8 lg:col-span-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400">
              <Zap className="h-4 w-4" />
              <span>Departemen IPA Kelas IX · Kelistrikan, Struktur Atom &amp; Zat</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-lime-300">
                Penguasaan Lab {ipaLabMastery}%
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold leading-tight text-slate-50 text-balance sm:text-4xl">
              Pusat Riset IPA Kelas IX — Listrik, Atom &amp; Kesehatan Zat
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Pilih salah satu dari 10 modul interaktif untuk mempelajari rumus, konversi satuan, simulasi laboratorium, dan latihan soal ujian lengkap. Progres IPA tersimpan terpisah dari departemen Biologi.
            </p>
          </div>

          {/* Interactive 10-Module Quick Sector Grid */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {IPA_MODULES.map((mod) => {
              const unlocked = ipa.unlockedModules.includes(mod.id);
              const selected = focusedModule === mod.id;
              const completedCount = mod.activities.filter((a) =>
                ipa.completedActivities.includes(a.id)
              ).length;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setFocusedModule(mod.id);
                  }}
                  className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : unlocked
                      ? 'border-slate-800 bg-[#070B14]/90 text-slate-200 hover:border-cyan-500/50'
                      : 'border-slate-800/70 bg-[#070B14]/50 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-400">M{mod.id}</span>
                    {completedCount === mod.activities.length ? (
                      <CheckCircle2 className="h-3 w-3 text-lime-400" />
                    ) : unlocked ? (
                      <Unlock className="h-3 w-3 text-cyan-400" />
                    ) : (
                      <Lock className="h-3 w-3 text-slate-500" />
                    )}
                  </div>
                  <div className="mt-1 truncate text-xs font-medium">{mod.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Module Dispatch Panel */}
        <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-cyan-400">{activeModMeta.code}</span>
              <span>
                {isFocusedUnlocked
                  ? 'Terbuka · Siap Riset'
                  : `Terbuka di ${activeModMeta.requiredXpHint} XP IPA`}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-50">
              {activeModMeta.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-400">{activeModMeta.subtitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeModMeta.description}
            </p>

            <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs font-medium text-slate-400">Aktivitas Laboratorium</p>
              {activeModMeta.activities.map((act) => {
                const done = ipa.completedActivities.includes(act.id);
                return (
                  <div key={act.id} className="flex items-center justify-between text-xs">
                    <span className={done ? 'text-lime-300' : 'text-slate-300'}>{act.label}</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {done ? 'Selesai' : 'Menunggu'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onEnterModule(activeModMeta.id);
              }}
              className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isFocusedUnlocked
                  ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                  : 'border border-slate-700 bg-slate-800/60 text-slate-200 hover:border-cyan-500/40'
              }`}
            >
              {isFocusedUnlocked ? `Masuk ${activeModMeta.code}` : `Pratinjau ${activeModMeta.code}`}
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
            onNavigate('ipa_formulas');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-cyan-500/50 transition-colors cursor-pointer"
        >
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">Formula Workshop</p>
            <p className="mt-1 text-xs text-slate-400">
              10 rumus wajib IPA, pemilih rumus cerdas, konversi satuan &amp; kesalahan umum.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('ipa_modes');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-violet-500/50 transition-colors cursor-pointer"
        >
          <Gamepad2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">Mode Game IPA</p>
            <p className="mt-1 text-xs text-slate-400">
              Escape Room, Mistake Detector, Formula Builder, Klasifikasi Atom &amp; Boss Battle.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('friends');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-lime-500/50 transition-colors cursor-pointer"
        >
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">
              Teman &amp; Aktivitas Live
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Pantau teman sekelas yang sedang online dan pencapaian modul terbaru.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            onNavigate('ipa_exam');
          }}
          className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0D1322] p-5 text-left hover:border-amber-500/50 transition-colors cursor-pointer"
        >
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-display text-sm font-semibold text-slate-100">
              Ujian Akhir IPA (10 Soal)
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Simulasi lengkap 10 soal presentasi + variasi angka · Skor IPA {ipaKnowledge}%.
            </p>
          </div>
        </button>
      </section>

      {/* Progression Map Across All 10 Modules */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-50">
              Peta Progresi 10 Modul IPA Kelas IX
            </h2>
            <p className="text-xs text-slate-400">
              Pelajari kembali modul sebelumnya kapan saja atau pratinjau modul berikutnya.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0D1322] p-1">
            {[
              { key: 'all', label: 'Semua (10 Modul)' },
              { key: 'electricity', label: 'Kelistrikan (1–6)' },
              { key: 'matter', label: 'Atom, Ion & Zat (7–10)' },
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleModules.map((mod) => {
            const unlocked = ipa.unlockedModules.includes(mod.id);
            const completedCount = mod.activities.filter((a) =>
              ipa.completedActivities.includes(a.id)
            ).length;
            const modPct = Math.round((completedCount / mod.activities.length) * 100);

            return (
              <div
                key={mod.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  unlocked
                    ? 'border-slate-800 bg-[#0D1322] hover:border-cyan-500/50'
                    : 'border-slate-800/60 bg-[#090E1A] opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-mono text-cyan-400">
                      {mod.wing === 'electricity' ? (
                        <Zap className="h-3.5 w-3.5" />
                      ) : (
                        <Atom className="h-3.5 w-3.5" />
                      )}
                      {mod.code}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      {modPct === 100 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-lime-400" />
                      ) : unlocked ? (
                        <FlaskConical className="h-3.5 w-3.5 text-cyan-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      {modPct}%
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-100">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{mod.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        modPct === 100 ? 'bg-lime-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${modPct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      onEnterModule(mod.id);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      unlocked
                        ? 'bg-slate-800 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950'
                        : 'border border-slate-800 bg-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {unlocked ? 'Buka Modul & Lab' : 'Pratinjau Modul'}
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
