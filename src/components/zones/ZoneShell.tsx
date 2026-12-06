import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ReactNode } from 'react';
import { ZoneMeta } from '../../types/game';
import { soundFX } from '../../utils/audio';

interface ZoneShellProps {
  zone: ZoneMeta;
  activeTab: string;
  onSelectTab: (id: string) => void;
  completedActivities: string[];
  onBackToHQ: () => void;
  bannerImage?: string;
  children: ReactNode;
}

export function ZoneShell({
  zone,
  activeTab,
  onSelectTab,
  completedActivities,
  onBackToHQ,
  bannerImage,
  children,
}: ZoneShellProps) {
  const completedInZone = zone.activities.filter((a) => completedActivities.includes(a.id)).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Zone Header */}
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0D1322]">
        {bannerImage && (
          <>
            <img
              src={bannerImage}
              alt={zone.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/95 via-[#070B14]/85 to-[#070B14]/75" />
          </>
        )}

        <div className="relative flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                onBackToHQ();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Headquarters
            </button>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
              {zone.code}: {zone.title}
            </h1>
            <p className="mt-1 text-sm text-slate-300">{zone.subtitle}</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A]/90 px-4 py-3 text-right">
            <p className="text-xs text-slate-400">Zone Progress</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-lime-400 tabular-nums">
              {completedInZone} / {zone.activities.length} Labs
            </p>
          </div>
        </div>

        {/* Activity Navigation Tabs */}
        <div className="relative flex items-center gap-2 overflow-x-auto border-t border-slate-800/80 bg-[#090F1D]/90 px-4 py-2.5 sm:px-6">
          {zone.activities.map((act) => {
            const isSelected = activeTab === act.id;
            const isDone = completedActivities.includes(act.id);
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  soundFX.click();
                  onSelectTab(act.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {isDone && (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${isSelected ? 'text-slate-950' : 'text-lime-400'}`}
                  />
                )}
                {act.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Laboratory Workspace */}
      <div>{children}</div>
    </div>
  );
}
