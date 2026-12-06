import { useState, type FormEvent } from 'react';
import { Dna, FlaskConical, Microscope, Sprout } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/achievements';
import { soundFX } from '../utils/audio';

interface ProfileSetupProps {
  initialName: string;
  initialAvatar: string;
  onSaveProfile: (name: string, avatarId: string) => void;
}

function AvatarIcon({ id, className }: { id: string; className?: string }) {
  if (id === 'microscope') return <Microscope className={className} />;
  if (id === 'sprout') return <Sprout className={className} />;
  if (id === 'flask') return <FlaskConical className={className} />;
  return <Dna className={className} />;
}

export function ProfileSetup({
  initialName,
  initialAvatar,
  onSaveProfile,
}: ProfileSetupProps) {
  const [name, setName] = useState(initialName === 'Researcher' ? '' : initialName);
  const [avatarId, setAvatarId] = useState(initialAvatar || 'dna');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      soundFX.error();
      setError('Please enter a researcher name (at least 2 characters).');
      return;
    }
    soundFX.success();
    onSaveProfile(cleaned, avatarId);
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-7 sm:p-9">
        <p className="text-xs font-medium text-cyan-400">Researcher Registration</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
          Configure Your Laboratory Badge
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Your XP, unlocked zones, topic mastery scores, and exam attempts are saved automatically in your browser.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label htmlFor="researcher-name" className="block text-sm font-medium text-slate-200">
              Researcher Name
            </label>
            <input
              id="researcher-name"
              type="text"
              maxLength={32}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Nadia Pratama"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#070B14] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200">
              Select Specialization Emblem
            </span>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = avatarId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setAvatarId(opt.id);
                    }}
                    className={`flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors cursor-pointer ${
                      selected
                        ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                        : 'border-slate-800 bg-[#090F1D] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <AvatarIcon id={opt.id} className="h-6 w-6" />
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className="font-mono text-[11px] text-slate-500">{opt.code}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="submit"
              className="rounded-lg bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              Open Headquarters
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
