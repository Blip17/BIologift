import { useState } from 'react';
import { AlertTriangle, Bug, CheckCircle2, Sprout, Tractor } from 'lucide-react';
import { PANCA_USAHA_TANI, TISSUE_CULTURE_STAGES, ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import { soundFX } from '../../utils/audio';
import { ZoneShell } from './ZoneShell';

interface Zone7Props {
  completedActivities: string[];
  onCompleteActivity: (activityId: string, xp: number, coins: number, achievementId?: string) => void;
  onRecordTopic: (
    topic: TopicKey,
    correct: boolean,
    confidence: ConfidenceLevel,
    mistake?: { prompt: string; userAnswer: string; correctAnswer: string; explanation: string; misconceptionHint: string }
  ) => void;
  onBackToHQ: () => void;
}

export function Zone7AgriLab({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone7Props) {
  const zone = ZONES[6];
  const [activeTab, setActiveTab] = useState('z7_tissue');

  // Tissue Culture Simulator
  const [tcStage, setTcStage] = useState(1);
  const [sterilized, setSterilized] = useState(false);
  const [contaminated, setContaminated] = useState(false);
  const [tcDiagnosis, setTcDiagnosis] = useState('');
  const [tcFeedback, setTcFeedback] = useState('');

  // Bt Bio-Insecticide
  const [btStep, setBtStep] = useState(1);
  const [btAnswer, setBtAnswer] = useState('');
  const [btFeedback, setBtFeedback] = useState('');

  // Virtual Farm Management (Panca Usaha Tani + Land Prep)
  const [seedChoice, setSeedChoice] = useState<'standard' | 'superior'>('standard');
  const [soilCleared, setSoilCleared] = useState(false);
  const [soilTilled, setSoilTilled] = useState(false);
  const [drainageAdded, setDrainageAdded] = useState(false);
  const [fertilizer, setFertilizer] = useState<'none' | 'excess' | 'balanced'>('none');
  const [pestControl, setPestControl] = useState<'none' | 'bt'>('none');
  const [irrigation, setIrrigation] = useState<'poor' | 'optimal'>('poor');
  const [farmMsg, setFarmMsg] = useState('');

  // Five Principles Challenge
  const [pancaCat, setPancaCat] = useState<Record<number, string>>({});
  const [pancaMsg, setPancaMsg] = useState('');

  const handlePlantExplant = () => {
    if (!sterilized) {
      soundFX.error();
      setContaminated(true);
      setTcFeedback('CONTAMINATION ALERT! Mold & bacteria overgrew the agar jar.');
      return;
    }
    soundFX.success();
    setContaminated(false);
    setTcStage(3);
    setTcFeedback('Explant planted in sterile agar medium! Proceed to Multiplication & Acclimatization.');
  };

  const handleDiagnoseContamination = () => {
    if (tcDiagnosis === 'skipped_sterilization') {
      soundFX.success();
      setContaminated(false);
      setSterilized(true);
      setTcFeedback('Correct diagnosis! Skipping sterilization introduces microbes that ruin the culture. Sterility restored!');
      onRecordTopic('tissue_agriculture', true, 'confident');
    } else {
      soundFX.error();
      setTcFeedback('Incorrect diagnosis. Look at Step 2: the explant and tools were never sterilized.');
    }
  };

  const completeTissueCulture = () => {
    soundFX.success();
    setTcStage(4);
    setTcFeedback('Kultur Jaringan complete! Uniform, disease-free plantlets acclimatized via totipotency. (+45 XP)');
    onRecordTopic('tissue_agriculture', true, 'confident');
    onCompleteActivity('z7_tissue', 45, 25);
  };

  const verifyBt = () => {
    if (btAnswer === 'digestive_protein') {
      soundFX.success();
      setBtFeedback('Verified! Bacillus thuringiensis produces insecticidal proteins that disrupt the digestive system of susceptible larvae. (+35 XP)');
      onRecordTopic('tissue_agriculture', true, 'confident');
      onCompleteActivity('z7_bt', 35, 15);
    } else {
      soundFX.error();
      setBtFeedback('Check how Bt works: larvae ingest the bacterial protein, which damages their digestive system.');
    }
  };

  // Compute live virtual farm productivity
  const farmScore =
    (seedChoice === 'superior' ? 20 : 8) +
    (soilCleared ? 10 : 0) +
    (soilTilled ? 15 : 0) +
    (drainageAdded ? 10 : 0) +
    (fertilizer === 'balanced' ? 15 : fertilizer === 'excess' ? 5 : 0) +
    (pestControl === 'bt' ? 15 : 0) +
    (irrigation === 'optimal' ? 15 : 0);

  const evaluateFarm = () => {
    if (farmScore >= 95) {
      soundFX.success();
      setFarmMsg(`Harvest Productivity: ${farmScore}%! Optimal land preparation and all 5 Panca Usaha Tani principles achieved! (+45 XP)`);
      onRecordTopic('tissue_agriculture', true, 'confident');
      onCompleteActivity('z7_farm', 45, 25);
    } else {
      soundFX.error();
      setFarmMsg(`Productivity ${farmScore}%. Make sure land is cleared, tilled with drainage, and all 5 Panca Usaha Tani inputs are optimized (target ≥95%).`);
    }
  };

  const verifyPancaCategories = () => {
    const ok = PANCA_USAHA_TANI.every((p) => pancaCat[p.number] === p.category);
    if (ok) {
      soundFX.success();
      setPancaMsg('All 5 Panca Usaha Tani principles organized accurately! (+40 XP)');
      onRecordTopic('tissue_agriculture', true, 'confident');
      onCompleteActivity('z7_panca', 40, 20, 'ach_agritech');
    } else {
      soundFX.error();
      setPancaMsg('Review the 5 principles: Superior Seeds (Genetic Quality), Soil Tillage (Soil Mechanics), Fertilization (Nutrient Supply), Pest Control (Crop Protection), Irrigation (Water Control).');
    }
  };

  return (
    <ZoneShell
      zone={zone}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      completedActivities={completedActivities}
      onBackToHQ={onBackToHQ}
      bannerImage="/src/assets/images/wing_biotech_factory_1796545907095.jpg"
    >
      {/* TAB 1: Tissue Culture Simulator */}
      {activeTab === 'z7_tissue' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
            <div className="flex items-center gap-2 text-lime-400">
              <Sprout className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                Kultur Jaringan (Tissue Culture) Simulator
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              <strong>Totipotency</strong> allows small plant tissue pieces (explants) to grow into complete plants in sterile nutrient medium. Execute each stage carefully!
            </p>

            {/* 4 Stage Stepper */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TISSUE_CULTURE_STAGES.map((st) => (
                <div
                  key={st.step}
                  className={`rounded-lg border p-3 text-xs ${
                    tcStage >= st.step
                      ? 'border-lime-500/40 bg-lime-500/10 text-lime-200'
                      : 'border-slate-800 bg-[#090E1A] text-slate-400'
                  }`}
                >
                  <p className="font-mono text-[11px] font-bold">Stage {st.step}</p>
                  <p className="mt-1 font-semibold leading-snug">{st.title}</p>
                </div>
              ))}
            </div>

            {/* Interactive Controls */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setTcStage(2);
                  setContaminated(false);
                }}
                className="rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer"
              >
                1. Select Explant (Shoot Tip)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.place();
                  setSterilized(true);
                  setContaminated(false);
                  setTcFeedback('Laminar hood, media, and explant sterilized.');
                }}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer ${
                  sterilized
                    ? 'border-lime-400 bg-lime-500/15 text-lime-200'
                    : 'border-slate-700 bg-[#090E1A] text-slate-200 hover:border-lime-400'
                }`}
              >
                2. Sterilize Equipment &amp; Explant
              </button>
              <button
                type="button"
                onClick={handlePlantExplant}
                className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                3. Plant in Agar Medium
              </button>
              {tcStage >= 3 && !contaminated && (
                <button
                  type="button"
                  onClick={completeTissueCulture}
                  className="rounded-lg bg-lime-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-lime-400 cursor-pointer"
                >
                  4. Multiply &amp; Acclimatize
                </button>
              )}
            </div>

            {contaminated && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                  <AlertTriangle className="h-4 w-4" />
                  Contamination Event! Identify the mistake:
                </div>
                <div className="space-y-1.5">
                  {[
                    { id: 'skipped_sterilization', label: 'Explant was planted without completing sterilization.' },
                    { id: 'too_much_light', label: 'The plantlet received too much oxygen.' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTcDiagnosis(opt.id)}
                      className={`w-full rounded border px-3 py-2 text-left text-xs cursor-pointer ${
                        tcDiagnosis === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-rose-500/30 text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleDiagnoseContamination}
                  className="rounded-md bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Fix Contamination
                </button>
              </div>
            )}

            {tcFeedback && <p className="text-xs text-cyan-300">{tcFeedback}</p>}

            {/* Visual Culture Jar SVG */}
            <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#090E1A] p-5">
              <svg width="200" height="140" viewBox="0 0 200 140" aria-label="Tissue culture agar jar">
                <rect x="60" y="25" width="80" height="100" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <rect x="66" y="16" width="68" height="10" rx="4" fill="#334155" />
                {/* Nutrient Agar */}
                <rect
                  x="63"
                  y="90"
                  width="74"
                  height="32"
                  rx="6"
                  fill={contaminated ? '#991b1b' : '#065f46'}
                  fillOpacity="0.65"
                />
                {/* Plantlet growth by stage */}
                {tcStage >= 3 && !contaminated && (
                  <g>
                    <path d="M100 92 L100 58" stroke="#84cc16" strokeWidth="3" strokeLinecap="round" />
                    <ellipse cx="90" cy="64" rx="10" ry="5" transform="rotate(-25 90 64)" fill="#84cc16" />
                    <ellipse cx="110" cy="64" rx="10" ry="5" transform="rotate(25 110 64)" fill="#84cc16" />
                    {tcStage === 4 && (
                      <>
                        <path d="M100 92 Q90 105 84 112" stroke="#d9f99d" strokeWidth="1.8" fill="none" />
                        <path d="M100 92 Q110 105 116 112" stroke="#d9f99d" strokeWidth="1.8" fill="none" />
                      </>
                    )}
                  </g>
                )}
                {contaminated && (
                  <g fill="#fca5a5" fillOpacity="0.7">
                    <circle cx="85" cy="92" r="7" />
                    <circle cx="112" cy="94" r="9" />
                    <circle cx="100" cy="85" r="6" />
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Advantages & Challenges Reference */}
          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <h3 className="font-display text-sm font-bold text-lime-400">
                Advantages of Kultur Jaringan
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
                <li>Produces many plants in a relatively short time.</li>
                <li>Produces genetically uniform plants.</li>
                <li>Can be conducted throughout the year (independent of season).</li>
                <li>Can produce disease-free planting material when properly managed.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <h3 className="font-display text-sm font-bold text-amber-400">
                Challenges &amp; Requirements
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
                <li>Requires strict sterile conditions.</li>
                <li>Requires specialized equipment and trained personnel.</li>
                <li>Can be expensive to set up.</li>
                <li>Contamination can ruin entire cultures.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Bacillus thuringiensis (Bt) Lab */}
      {activeTab === 'z7_bt' && (
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-2 text-cyan-400">
              <Bug className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                Bacillus thuringiensis (Bt) Bio-Insecticide Process
              </h2>
            </div>

            <div className="flex gap-2">
              {[
                { s: 1, title: '1. Bt Crystal Protein' },
                { s: 2, title: '2. Larva Ingestion' },
                { s: 3, title: '3. Digestive Disruption' },
              ].map((item) => (
                <button
                  key={item.s}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setBtStep(item.s);
                  }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                    btStep === item.s
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-[#090E1A] text-slate-400'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-5 text-xs leading-relaxed text-slate-300">
              {btStep === 1 &&
                'Bacillus thuringiensis (Bt) is a soil bacterium used as a biological pest-control agent. It naturally produces specialized insecticidal proteins.'}
              {btStep === 2 &&
                'Susceptible insect larvae (caterpillar pests) feed on treated leaves or Bt crops and ingest these insecticidal proteins.'}
              {btStep === 3 &&
                'Inside the insect digestive tract, the proteins become active and disrupt the larva’s digestive system, stopping feeding and controlling target agricultural pests.'}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
            <p className="text-xs font-semibold text-slate-200">
              Verification Check: How does Bt protect crops?
            </p>
            <div className="space-y-2">
              {[
                {
                  id: 'digestive_protein',
                  label: 'Bt produces insecticidal proteins ingested by larvae that disrupt the insect digestive system.',
                },
                {
                  id: 'soil_acid',
                  label: 'Bt dissolves plant roots to prevent insects from climbing.',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBtAnswer(opt.id)}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                    btAnswer === opt.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-[#0D1322] text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={verifyBt}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Verify Bt Mechanism
            </button>
            {btFeedback && <p className="text-xs text-cyan-300">{btFeedback}</p>}
          </div>
        </div>
      )}

      {/* TAB 3: Virtual Farm Management (Land Prep + Panca Usaha Tani) */}
      {activeTab === 'z7_farm' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
            <div className="flex items-center gap-2 text-lime-400">
              <Tractor className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                Agricultural Land Preparation &amp; Virtual Farm Simulator
              </h2>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4 space-y-2">
              <p className="text-xs font-semibold text-cyan-400">Step A · How to Prepare Agricultural Land</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSoilCleared((v) => !v);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs cursor-pointer ${
                    soilCleared ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {soilCleared ? '✓ Land Cleared' : 'Clear Weeds & Debris'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSoilTilled((v) => !v);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs cursor-pointer ${
                    soilTilled ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {soilTilled ? '✓ Soil Tilled & Loosened' : 'Till / Loosen Soil'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setDrainageAdded((v) => !v);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs cursor-pointer ${
                    drainageAdded ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {drainageAdded ? '✓ Beds & Drainage Ready' : 'Build Beds & Drainage'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs font-semibold text-slate-200">1. Seed Variety (Bibit)</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSeedChoice('standard')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      seedChoice === 'standard' ? 'border-amber-400 text-amber-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Random Seed
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeedChoice('superior')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      seedChoice === 'superior' ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Bibit Unggul
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs font-semibold text-slate-200">2. Fertilization (Pemupukan)</p>
                <div className="mt-2 flex gap-2">
                  {(['none', 'excess', 'balanced'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFertilizer(f)}
                      className={`flex-1 rounded border py-1.5 text-xs capitalize cursor-pointer ${
                        fertilizer === f ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200' : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs font-semibold text-slate-200">3. Pest Management (Hama)</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPestControl('none')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      pestControl === 'none' ? 'border-amber-400 text-amber-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Untreated
                  </button>
                  <button
                    type="button"
                    onClick={() => setPestControl('bt')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      pestControl === 'bt' ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Bt Bio-Control
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs font-semibold text-slate-200">4. Irrigation (Pengairan)</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIrrigation('poor')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      irrigation === 'poor' ? 'border-amber-400 text-amber-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Irregular
                  </button>
                  <button
                    type="button"
                    onClick={() => setIrrigation('optimal')}
                    className={`flex-1 rounded border py-1.5 text-xs cursor-pointer ${
                      irrigation === 'optimal' ? 'border-lime-400 bg-lime-500/15 text-lime-200' : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    Controlled Canal
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={evaluateFarm}
              className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Simulate Harvest Yield
            </button>
            {farmMsg && <p className="text-xs text-cyan-300">{farmMsg}</p>}
          </div>

          {/* Live Productivity Gauge */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
            <div>
              <p className="text-xs text-slate-400">Live Virtual Farm Yield Forecast</p>
              <p className="mt-2 font-mono text-4xl font-bold text-lime-400 tabular-nums">
                {farmScore}%
              </p>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-lime-400 transition-all duration-300"
                  style={{ width: `${farmScore}%` }}
                />
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs font-semibold text-slate-200">Panca Usaha Tani Checklist</p>
              {PANCA_USAHA_TANI.map((p) => (
                <div key={p.number} className="text-xs text-slate-300">
                  <span className="font-mono text-cyan-400">{p.number}.</span> {p.title}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Five Principles Challenge */}
      {activeTab === 'z7_panca' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <h2 className="font-display text-lg font-bold text-slate-100">
            Organize the Five Panca Usaha Tani Principles
          </h2>
          <div className="space-y-3">
            {PANCA_USAHA_TANI.map((p) => (
              <div
                key={p.number}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#090E1A] p-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    {p.number}. {p.title}
                  </p>
                  <p className="text-xs text-slate-400">{p.description}</p>
                </div>
                <select
                  value={pancaCat[p.number] || ''}
                  onChange={(e) => {
                    soundFX.click();
                    setPancaCat((prev) => ({ ...prev, [p.number]: e.target.value }));
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0D1322] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Select category...</option>
                  {PANCA_USAHA_TANI.map((opt) => (
                    <option key={opt.category} value={opt.category}>
                      {opt.category}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={verifyPancaCategories}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Five Principles
          </button>
          {pancaMsg && (
            <p className="inline-flex items-center gap-2 text-xs text-lime-300">
              <CheckCircle2 className="h-4 w-4" />
              {pancaMsg}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
