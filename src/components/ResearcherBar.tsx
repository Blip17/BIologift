import { useState } from 'react';
import {
  Atom,
  Dna,
  Flame,
  FlaskConical,
  LogIn,
  LogOut,
  Microscope,
  Music,
  RotateCcw,
  Sprout,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getTitleForLevel, getXpForLevel } from '../data/achievements';
import { DepartmentId, PlayerState } from '../types/game';
import {
  computeIpaKnowledgeScore,
  computeOverallKnowledgeScore,
  normalizeIpaProgress,
} from '../utils/storage';
import { soundFX } from '../utils/audio';

interface ResearcherBarProps {
  player: PlayerState;
  department: DepartmentId;
  onSwitchDepartment: (dept: DepartmentId) => void;
  isSignedIn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onEditProfile: () => void;
  onSignOut: () => void;
  onSignIn: () => void;
  onResetProgress: () => void;
}

function Emblem({ id }: { id: string }) {
  if (id === 'microscope') return <Microscope className="h-4 w-4 text-cyan-400" />;
  if (id === 'sprout') return <Sprout className="h-4 w-4 text-lime-400" />;
  if (id === 'flask') return <FlaskConical className="h-4 w-4 text-violet-400" />;
  return <Dna className="h-4 w-4 text-cyan-400" />;
}

export function ResearcherBar({
  player,
  department,
  onSwitchDepartment,
  isSignedIn,
  onToggleSound,
  onToggleMusic,
  onEditProfile,
  onSignOut,
  onSignIn,
  onResetProgress,
}: ResearcherBarProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const ipa = normalizeIpaProgress(player.ipa);
  const activeLevel = department === 'ipa' ? ipa.ipaLevel : player.level;
  const activeXp = department === 'ipa' ? ipa.ipaXp : player.xp;
  const activeCoins = department === 'ipa' ? ipa.ipaCoins : player.coins;
  const title = getTitleForLevel(activeLevel);
  const knowledgeScore =
    department === 'ipa' ? computeIpaKnowledgeScore(ipa) : computeOverallKnowledgeScore(player);
  const currentFloor = getXpForLevel(activeLevel);
  const nextFloor = getXpForLevel(activeLevel + 1);
  const levelSpan = Math.max(1, nextFloor - currentFloor);
  const levelPct = Math.min(100, Math.round(((activeXp - currentFloor) / levelSpan) * 100));

  return (
    <div className="border-b border-slate-800/80 bg-[#0A101E]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Researcher Identity & Rank */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onEditProfile();
            }}
            title="Edit researcher profile"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0F172A] hover:border-cyan-500/60 transition-colors cursor-pointer"
          >
            <Emblem id={player.avatarId} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-slate-100">{player.researcherName}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-cyan-400">{title}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-[11px] text-slate-400">
                {isSignedIn ? 'Cloud Synced' : 'Local Mode'}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {department === 'ipa' ? 'IPA ' : ''}Lv.{activeLevel} ({activeXp} XP)
              </span>
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${levelPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Department Switcher */}
        <div
          role="group"
          aria-label="Research department"
          className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070B14] p-1"
        >
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onSwitchDepartment('biology');
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              department === 'biology'
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Dna className="h-3.5 w-3.5" />
            Biology
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onSwitchDepartment('ipa');
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              department === 'ipa'
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Atom className="h-3.5 w-3.5" />
            IPA Kelas IX
          </button>
        </div>

        {/* Key Metrics & Audio / Auth / Reset Controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-3 font-mono tabular-nums text-slate-300">
            <span>
              Knowledge: <strong className="text-lime-400">{knowledgeScore}%</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">/</span>
            <span>
              Coins: <strong className="text-amber-300">{activeCoins}</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <strong>{player.streak}d</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 border-l border-slate-800 pl-3">
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                player.soundEnabled
                  ? 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-cyan-500/50'
                  : 'border-slate-800 bg-transparent text-slate-500 hover:text-slate-300'
              }`}
              aria-label={player.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {player.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{player.soundEnabled ? 'SFX On' : 'SFX Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                player.musicEnabled
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-800 bg-transparent text-slate-500 hover:text-slate-300'
              }`}
              aria-label={player.musicEnabled ? 'Mute ambient music' : 'Play ambient music'}
            >
              <Music className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{player.musicEnabled ? 'Ambient On' : 'Ambient Off'}</span>
            </button>

            {isSignedIn ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onSignOut();
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onSignIn();
                }}
                className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setConfirmReset(true);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors cursor-pointer"
              title="Reset all progress"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0D1322] p-6">
            <h2 className="font-display text-lg font-bold text-slate-100">
              Reset Facility Progress?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              This will clear your XP, unlocked zones, achievements, topic mastery, and exam history. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setConfirmReset(false);
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.error();
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
