import { useState } from 'react';
import { ArrowRight, Dna, Microscope, ShieldCheck } from 'lucide-react';
import { soundFX } from '../utils/audio';

interface CinematicIntroProps {
  onBegin: () => void;
  onSkipToHQ: () => void;
  hasExistingProgress: boolean;
}

const BRIEFING_STEPS = [
  {
    kicker: 'Incident Briefing · Sector 01 to 08',
    title: 'Restore the Genetics & Biotechnology Research Complex',
    body: 'A power surge offline-locked eight core laboratories across Genetics, Agricultural Tissue Culture, Fermentation, and Reproductive Embryology. Your mission is to recalibrate every system through hands-on experimentation.',
  },
  {
    kicker: 'Curriculum Readiness · UAS Biologi Kelas 9 Semester 1',
    title: 'Discover Rules by Experimenting, Not Memorizing Textbooks',
    body: 'Build live Punnett squares, breed rabbits and cats, spot backcross traps, culture sterile plant explants, and run bioreactor batches before facing Topic Bosses and the 10-Section Final Exam.',
  },
];

export function CinematicIntro({
  onBegin,
  onSkipToHQ,
  hasExistingProgress,
}: CinematicIntroProps) {
  const [slide, setSlide] = useState(0);
  const active = BRIEFING_STEPS[slide];

  return (
    <section className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left Narrative Column */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322]/90 p-7 sm:p-9 lg:col-span-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-400">
              {active.kicker}
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-slate-50 text-balance sm:text-4xl">
              {active.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              {active.body}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-6 sm:grid-cols-3">
              <div>
                <div className="flex items-center gap-2 text-cyan-400">
                  <Dna className="h-4 w-4" />
                  <span className="text-xs font-semibold text-slate-200">5 Genetics Labs</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  11 terms, monohybrid, intermediate, backcross &amp; 4×4 matrix.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-lime-400">
                  <Microscope className="h-4 w-4" />
                  <span className="text-xs font-semibold text-slate-200">3 Biotech Wings</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Microbial factory, tissue culture, Bt, IUI &amp; IVF simulators.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-violet-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-xs font-semibold text-slate-200">5 Game Modes</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Escape room, breeding sim, disaster triage, bosses &amp; exam.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
            <div className="flex items-center gap-2">
              {BRIEFING_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSlide(idx);
                  }}
                  aria-label={`Briefing step ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slide === idx ? 'w-7 bg-cyan-400' : 'w-2 bg-slate-700 hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              {hasExistingProgress && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    onSkipToHQ();
                  }}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Resume Session
                </button>
              )}
              {slide < BRIEFING_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSlide(slide + 1);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Continue Briefing
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.success();
                    onBegin();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Create Researcher Profile
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Facility Render */}
        <div className="relative min-h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] lg:col-span-6">
          <img
            src="/src/assets/images/hero_biolab_hq_1796545905143.jpg"
            alt="Biology Overdrive isometric research facility complex"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-cyan-300">
                Facility Blueprint · Grade 9 Semester 1
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-white">
                8 Restorable Research Zones
              </p>
            </div>
            <p className="font-mono text-xs text-slate-300 tabular-nums">
              Local Save · No Account Required
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
