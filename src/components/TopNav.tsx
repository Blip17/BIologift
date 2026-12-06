import { AppView, DepartmentId } from '../types/game';
import { soundFX } from '../utils/audio';

interface TopNavProps {
  department: DepartmentId;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  canAccessFacility: boolean;
}

export function TopNav({ department, currentView, onNavigate, canAccessFacility }: TopNavProps) {
  const navItems: { view: AppView; label: string }[] =
    department === 'ipa'
      ? [
          { view: 'ipa_hq', label: 'IPA Hub' },
          { view: 'ipa_formulas', label: 'Formula Lab' },
          { view: 'ipa_modes', label: 'IPA Modes' },
          { view: 'friends', label: 'Friends' },
          { view: 'ipa_mastery', label: 'IPA Mastery' },
        ]
      : [
          { view: 'hq', label: 'Headquarters' },
          { view: 'modes', label: 'Game Modes' },
          { view: 'friends', label: 'Friends' },
          { view: 'adaptive', label: 'Adaptive Lab' },
          { view: 'achievements', label: 'Collection' },
        ];

  const handleNav = (view: AppView) => {
    soundFX.click();
    onNavigate(view);
  };

  const homeView: AppView = department === 'ipa' ? 'ipa_hq' : 'hq';
  const examView: AppView = department === 'ipa' ? 'ipa_exam' : 'exam';
  const isExamActive = currentView === examView;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#070B14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav(canAccessFacility ? homeView : 'intro')}
          className="font-display text-lg font-bold tracking-tight text-slate-100 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Biology Overdrive
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        {canAccessFacility && (
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive =
                currentView === item.view ||
                (currentView === 'zone' && item.view === 'hq') ||
                (currentView === 'ipa_module' && item.view === 'ipa_hq');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-cyan-400 border-cyan-400'
                      : 'text-slate-400 border-transparent hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {canAccessFacility ? (
            <button
              type="button"
              onClick={() => handleNav(isExamActive ? homeView : examView)}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExamActive
                ? department === 'ipa'
                  ? 'Return to IPA'
                  : 'Return to HQ'
                : department === 'ipa'
                ? 'IPA Exam Sim'
                : 'Start Exam Sim'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row when inside facility */}
      {canAccessFacility && (
        <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-800/70 px-4 py-2">
          {navItems.map((item) => {
            const isActive =
              currentView === item.view ||
              (currentView === 'zone' && item.view === 'hq') ||
              (currentView === 'ipa_module' && item.view === 'ipa_hq');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`text-xs font-medium whitespace-nowrap shrink-0 px-2 py-1 rounded ${
                  isActive ? 'text-cyan-300 bg-cyan-500/10' : 'text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
