import { useEffect, useState } from 'react';
import {
  Activity,
  CircleCheck,
  CircleOff,
  Dna,
  FlaskConical,
  LogIn,
  Microscope,
  Search,
  Sprout,
  Users,
} from 'lucide-react';
import {
  ResearcherPublicRecord,
  SharedActivityRecord,
  subscribeToActivities,
  subscribeToResearchers,
} from '../services/cloudSync';
import { soundFX } from '../utils/audio';

interface FriendsDashboardProps {
  currentUid: string | null;
  authReady: boolean;
  onPromptLogin: () => void;
}

function AvatarIcon({ id }: { id: string }) {
  if (id === 'microscope') return <Microscope className="h-4 w-4 text-cyan-400" />;
  if (id === 'sprout') return <Sprout className="h-4 w-4 text-lime-400" />;
  if (id === 'flask') return <FlaskConical className="h-4 w-4 text-violet-400" />;
  return <Dna className="h-4 w-4 text-cyan-400" />;
}

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

// Treat a researcher as effectively online only if isOnline is true AND heartbeat occurred within 2.5 minutes
function isEffectivelyOnline(r: ResearcherPublicRecord, nowMs: number): boolean {
  return r.isOnline && nowMs - r.lastSeenMs <= 150_000;
}

export function FriendsDashboard({
  currentUid,
  authReady,
  onPromptLogin,
}: FriendsDashboardProps) {
  const [researchers, setResearchers] = useState<ResearcherPublicRecord[]>([]);
  const [activities, setActivities] = useState<SharedActivityRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const ticker = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(ticker);
  }, []);

  useEffect(() => {
    if (!authReady || !currentUid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const unsubUsers = subscribeToResearchers(
      (rows) => {
        setResearchers(rows);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );

    const unsubActs = subscribeToActivities(
      (rows) => {
        setActivities(rows);
      },
      (err) => {
        setErrorMsg(err.message);
      }
    );

    return () => {
      unsubUsers();
      unsubActs();
    };
  }, [authReady, currentUid]);

  if (!currentUid) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-8 text-center space-y-4">
          <Users className="mx-auto h-8 w-8 text-cyan-400" />
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Sign In to View Friends &amp; Live Activity
          </h1>
          <p className="text-sm text-slate-400">
            You are currently studying locally. Sign in with Google to sync your progress and see which classmates are online.
          </p>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onPromptLogin();
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  const onlineCount = researchers.filter((r) => isEffectivelyOnline(r, nowMs)).length;
  const offlineCount = researchers.length - onlineCount;

  const filteredResearchers = researchers.filter((r) => {
    const online = isEffectivelyOnline(r, nowMs);
    if (filter === 'online' && !online) return false;
    if (filter === 'offline' && online) return false;
    if (searchText.trim()) {
      return r.researcherName.toLowerCase().includes(searchText.trim().toLowerCase());
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-cyan-400">Live Classroom Telemetry</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            Friends Online Status &amp; Activity Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono text-xs tabular-nums text-slate-300">
          <span>
            Total Users: <strong className="text-slate-100">{researchers.length}</strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">/</span>
          <span>
            Online: <strong className="text-lime-400">{onlineCount}</strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">/</span>
          <span>
            Offline: <strong className="text-slate-400">{offlineCount}</strong>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
          Could not load live roster: {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Friends Online/Offline Directory */}
        <section className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                Registered Researchers
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090E1A] p-1">
              {[
                { id: 'all' as const, label: `All (${researchers.length})` },
                { id: 'online' as const, label: `Online (${onlineCount})` },
                { id: 'offline' as const, label: `Offline (${offlineCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setFilter(t.id);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === t.id
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search researcher by name..."
              className="w-full rounded-lg border border-slate-800 bg-[#090E1A] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {loading ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Loading live researcher directory...
            </p>
          ) : filteredResearchers.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No researchers match this filter yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredResearchers.map((r) => {
                const online = isEffectivelyOnline(r, nowMs);
                const isSelf = r.uid === currentUid;
                return (
                  <div
                    key={r.uid}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                      online
                        ? 'border-lime-500/30 bg-[#0B1523]'
                        : 'border-slate-800 bg-[#090E1A]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#0F172A]">
                        <AvatarIcon id={r.avatarId} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-100">
                            {r.researcherName}
                          </span>
                          {isSelf && (
                            <span className="text-[11px] font-mono text-cyan-400">(You)</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          {r.rankTitle} · {r.currentActivity}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 text-right">
                      <div className="font-mono text-xs tabular-nums">
                        <div className="text-slate-200">
                          Lv.{r.level} · {r.xp} XP
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Knowledge {r.knowledgeScore}%
                        </div>
                      </div>

                      <div className="min-w-[84px] text-right">
                        {online ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400">
                            <CircleCheck className="h-3.5 w-3.5" />
                            Online
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                            <CircleOff className="h-3.5 w-3.5" />
                            Offline
                          </span>
                        )}
                        <div className="font-mono text-[11px] text-slate-500">
                          {online ? 'Active now' : formatRelativeTime(r.lastSeenMs)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Live Friends Activity Feed */}
        <section className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-violet-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Recent Friends Activity Feed
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time log of labs completed, bosses defeated, and exam milestones.
          </p>

          {activities.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No shared milestones recorded yet. Complete a lab or exam to post your first update!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {activities.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">{ev.researcherName}</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {formatRelativeTime(ev.createdAtMs)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{ev.actionLabel}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{ev.zoneLabel}</span>
                    {ev.xpEarned > 0 && (
                      <span className="font-mono text-cyan-300 tabular-nums">
                        +{ev.xpEarned} XP
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
