import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import {
  TraitConfig,
  calculateExpectedOffspring,
  combineGametes,
  computeDihybridCross,
  generateGametes,
} from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';
import { CatSVG } from '../SpecimenSVGs';
import { ZoneShell } from './ZoneShell';

interface Zone4Props {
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

const CAT_FUR: TraitConfig = {
  dominantAllele: 'H',
  recessiveAllele: 'h',
  dominantLabel: 'Hitam',
  recessiveLabel: 'Putih',
};

const CAT_SIZE: TraitConfig = {
  dominantAllele: 'B',
  recessiveAllele: 'b',
  dominantLabel: 'Besar',
  recessiveLabel: 'Kecil',
};

const ERROR_CASES = [
  {
    id: 'err1',
    title: 'Case 1: Gamete Error on HHbb',
    scenario: 'A student writes the gametes of HHbb as "HH" and "bb", then constructs a 2×2 square.',
    options: [
      'Correct: gametes must contain two identical letters.',
      'Error: each gamete must carry ONE allele per gene, so HHbb produces only one gamete type: Hb.',
      'Error: HHbb produces four gametes: HB, Hb, hB, hb.',
    ],
    correctIdx: 1,
    explanation: 'A gamete carries one H-locus allele (H) and one B-locus allele (b), yielding only Hb.',
  },
  {
    id: 'err2',
    title: 'Case 2: Backcross Ratio Misconception',
    scenario: 'The exam crosses F1 (HhBb) with P1 (HHbb). A student immediately answers "ratio = 9 : 3 : 3 : 1".',
    options: [
      'Error: 9:3:3:1 only occurs in HhBb × HhBb; F1 × P1 (HhBb × HHbb) is a backcross yielding 1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb.',
      'Correct: all dihybrid crosses produce 9:3:3:1.',
      'Error: backcrosses always produce 100% identical offspring.',
    ],
    correctIdx: 0,
    explanation: 'Because HHbb only yields Hb, the 4 gametes of HhBb combine with Hb to produce 4 equally likely genotypes (1/4 each).',
  },
];

export function Zone4DihybridLab({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone4Props) {
  const zone = ZONES[3];
  const [activeTab, setActiveTab] = useState('z4_cat');

  // Interactive Backcross Lab
  const [selectedParentPair, setSelectedParentPair] = useState<'p1' | 'backcross'>('backcross');
  const [totalKittens, setTotalKittens] = useState(16);

  // Gamete Generator Activity
  const [selectedGametesHhBb, setSelectedGametesHhBb] = useState<string[]>([]);
  const [selectedGameteHHbb, setSelectedGameteHHbb] = useState<string>('');
  const [gameteFeedback, setGameteFeedback] = useState('');

  // Probability Calculator
  const [calcN, setCalcN] = useState(20);
  const [ansHHBb, setAnsHHBb] = useState('');
  const [ansHHbb, setAnsHHbb] = useState('');
  const [ansHhBb, setAnsHhBb] = useState('');
  const [ansHhbb, setAnsHhbb] = useState('');
  const [calcMsg, setCalcMsg] = useState('');

  // Mistake Detection
  const [mistakePicks, setMistakePicks] = useState<Record<string, number>>({});
  const [mistakeFeedback, setMistakeFeedback] = useState('');

  const p1Cross = computeDihybridCross('HHbb', 'hhBB', CAT_FUR, CAT_SIZE);
  const backcross = computeDihybridCross('HhBb', 'HHbb', CAT_FUR, CAT_SIZE);
  const activeCross = selectedParentPair === 'p1' ? p1Cross : backcross;

  const toggleGameteOption = (g: string) => {
    soundFX.click();
    setSelectedGametesHhBb((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const verifyGameteBuilder = () => {
    const expected = generateGametes('HhBb');
    const hhbbOk = selectedGameteHHbb === 'Hb';
    const hhbbSetOk =
      selectedGametesHhBb.length === expected.length &&
      expected.every((g) => selectedGametesHhBb.includes(g));

    if (hhbbOk && hhbbSetOk) {
      soundFX.success();
      setGameteFeedback('Verified! HhBb forms 4 gametes (HB, Hb, hB, hb) and HHbb forms 1 gamete (Hb). (+40 XP)');
      onRecordTopic('dihybrid_backcross', true, 'confident');
      onCompleteActivity('z4_gametes', 40, 20);
    } else {
      soundFX.error();
      setGameteFeedback('Check again: HhBb combines (H/h) × (B/b) into 4 gametes; HHbb only has H and b -> Hb.');
      onRecordTopic('dihybrid_backcross', false, 'unsure', {
        prompt: 'Pembentukan gamet HhBb dan HHbb',
        userAnswer: `HhBb: [${selectedGametesHhBb.join(', ')}] | HHbb: ${selectedGameteHHbb}`,
        correctAnswer: 'HhBb: HB, Hb, hB, hb | HHbb: Hb',
        explanation: 'Setiap gamet membawa satu alel H/h dan satu alel B/b.',
        misconceptionHint: 'Hindari memilih HH atau bb karena gamet tidak membawa dua alel dari gen yang sama.',
      });
    }
  };

  const verifyCalculator = () => {
    const expected = calcN / 4;
    const ok =
      Number(ansHHBb) === expected &&
      Number(ansHHbb) === expected &&
      Number(ansHhBb) === expected &&
      Number(ansHhbb) === expected;

    if (ok) {
      soundFX.success();
      setCalcMsg(`Exact! With N = ${calcN}, each of the 4 backcross genotypes appears N/4 = ${expected} times. (+50 XP)`);
      onRecordTopic('dihybrid_backcross', true, 'confident');
      onCompleteActivity('z4_calc', 50, 25, 'ach_backcross');
    } else {
      soundFX.error();
      setCalcMsg(`In HhBb × HHbb, each of the 4 genotypes has probability 1/4. For N = ${calcN}, compute ${calcN} ÷ 4.`);
      onRecordTopic('dihybrid_backcross', false, 'unsure', {
        prompt: `Hitung jumlah tiap genotipe backcross HhBb × HHbb untuk N=${calcN}`,
        userAnswer: `${ansHHBb}, ${ansHHbb}, ${ansHhBb}, ${ansHhbb}`,
        correctAnswer: `${expected} masing-masing`,
        explanation: `Setiap genotipe berpeluang 1/4, sehingga N/4 = ${calcN}/4 = ${expected}.`,
        misconceptionHint: 'Keempat genotipe (HHBb, HHbb, HhBb, Hhbb) punya peluang sama besar: 1/4.',
      });
    }
  };

  const verifyMistakes = () => {
    const allOk = ERROR_CASES.every((c) => mistakePicks[c.id] === c.correctIdx);
    if (allOk) {
      soundFX.success();
      setMistakeFeedback('All genetic errors diagnosed accurately! (+40 XP)');
      onRecordTopic('dihybrid_backcross', true, 'confident');
      onCompleteActivity('z4_mistake', 40, 20);
    } else {
      soundFX.error();
      setMistakeFeedback('One or more diagnoses are incorrect. Review why HHbb forms Hb and why HhBb × HHbb is a backcross.');
    }
  };

  return (
    <ZoneShell
      zone={zone}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      completedActivities={completedActivities}
      onBackToHQ={onBackToHQ}
      bannerImage="/src/assets/images/wing_genetics_lab_1796545906084.jpg"
    >
      {/* TAB 1: Cat Backcross Genetics Lab */}
      {activeTab === 'z4_cat' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs font-medium text-amber-400">Important Exam Distinction · Backcross (F1 × P1)</p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-100">
                Cat Genetics: Black Small (HHbb) × White Large (hhBB) → F1 (HhBb) × P1 (HHbb)
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setSelectedParentPair('p1');
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedParentPair === 'p1'
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 text-slate-400'
                }`}
              >
                Stage 1: P1 (HHbb × hhBB)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setSelectedParentPair('backcross');
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedParentPair === 'backcross'
                    ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                    : 'border-slate-800 text-slate-400'
                }`}
              >
                Stage 2: Backcross (HhBb × HHbb)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
              <div className="flex items-center justify-around">
                <div className="text-center">
                  <CatSVG
                    fur={selectedParentPair === 'p1' ? 'black' : 'black'}
                    bodySize={selectedParentPair === 'p1' ? 'small' : 'large'}
                  />
                  <p className="font-mono text-sm font-bold text-cyan-300">
                    {selectedParentPair === 'p1' ? 'HHbb' : 'HhBb (F1)'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {selectedParentPair === 'p1' ? 'Hitam, Tubuh Kecil' : 'Hitam, Tubuh Besar'}
                  </p>
                </div>
                <span className="font-mono text-lg text-slate-500">×</span>
                <div className="text-center">
                  <CatSVG
                    fur={selectedParentPair === 'p1' ? 'white' : 'black'}
                    bodySize={selectedParentPair === 'p1' ? 'large' : 'small'}
                  />
                  <p className="font-mono text-sm font-bold text-violet-300">
                    {selectedParentPair === 'p1' ? 'hhBB' : 'HHbb (P1)'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {selectedParentPair === 'p1' ? 'Putih, Tubuh Besar' : 'Hitam, Tubuh Kecil'}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Total Offspring (N)</span>
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">{totalKittens}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={40}
                  step={4}
                  value={totalKittens}
                  onChange={(e) => setTotalKittens(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.success();
                  onCompleteActivity('z4_cat', 35, 20);
                }}
                className="w-full rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Verify Backcross Observation
              </button>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
              <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-slate-300">
                <span>Gametes 1: {activeCross.gametes1.join(', ')}</span>
                <span>Gametes 2: {activeCross.gametes2.join(', ')}</span>
              </div>

              <table className="w-full border-collapse text-center font-mono text-xs">
                <thead>
                  <tr>
                    <th className="border border-slate-800 bg-[#0D1322] p-2 text-slate-500">Punnett</th>
                    {activeCross.gametes2.map((g, i) => (
                      <th key={i} className="border border-slate-800 bg-[#0D1322] p-2 text-violet-300">
                        {g}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeCross.grid.map((row, ri) => (
                    <tr key={ri}>
                      <th className="border border-slate-800 bg-[#0D1322] p-2 text-cyan-300">
                        {activeCross.gametes1[ri]}
                      </th>
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-slate-800 p-2.5">
                          <div className="text-sm font-bold text-slate-100">{cell.genotype}</div>
                          <div className="text-[11px] text-slate-400">{cell.phenotype}</div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
                <p className="text-xs font-semibold text-cyan-400">
                  Genotype Distribution (N = {totalKittens})
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activeCross.genotypeRatios.map((r) => (
                    <div key={r.label} className="rounded border border-slate-800 bg-[#090E1A] p-2 text-center font-mono text-xs">
                      <div className="font-bold text-slate-100">{r.label}</div>
                      <div className="text-[11px] text-slate-400">{r.fraction}</div>
                      <div className="text-lime-400 tabular-nums">
                        {calculateExpectedOffspring(totalKittens, r.count, activeCross.totalCells)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Gamete Generator */}
      {activeTab === 'z4_gametes' && (
        <div className="mx-auto max-w-2xl space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <h2 className="font-display text-lg font-bold text-slate-100">
            Interactive Gamete Generator (HhBb × HHbb)
          </h2>

          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#090E1A] p-4">
            <p className="text-xs font-semibold text-slate-200">
              1. Select the 4 valid gametes produced by F1 cat <span className="font-mono text-cyan-300">HhBb</span>:
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {['HB', 'Hb', 'hB', 'hb', 'Hh', 'Bb'].map((g) => {
                const picked = selectedGametesHhBb.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGameteOption(g)}
                    className={`rounded-md border py-2 font-mono text-sm font-bold cursor-pointer ${
                      picked
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-800 bg-[#0D1322] text-slate-400'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#090E1A] p-4">
            <p className="text-xs font-semibold text-slate-200">
              2. Select the single unique gamete produced by P1 cat <span className="font-mono text-violet-300">HHbb</span>:
            </p>
            <div className="grid grid-cols-4 gap-2">
              {['Hb', 'HH', 'bb', 'hB'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSelectedGameteHHbb(g);
                  }}
                  className={`rounded-md border py-2 font-mono text-sm font-bold cursor-pointer ${
                    selectedGameteHHbb === g
                      ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                      : 'border-slate-800 bg-[#0D1322] text-slate-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={verifyGameteBuilder}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Gametes
          </button>

          {gameteFeedback && <p className="text-xs text-cyan-300">{gameteFeedback}</p>}
        </div>
      )}

      {/* TAB 3: Genetic Probability Calculator */}
      {activeTab === 'z4_calc' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <h2 className="font-display text-lg font-bold text-slate-100">
            Backcross Offspring Calculator (N/4 Formula)
          </h2>
          <p className="text-xs text-slate-300">
            Choose any total offspring count <span className="font-mono">N</span> and compute how many kittens are expected for each genotype of <span className="font-mono">HhBb × HHbb</span>.
          </p>

          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-slate-300">Total Offspring (N):</label>
            {[8, 12, 20, 32].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setCalcN(n);
                }}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                  calcN === n ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-800 text-slate-400'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: combineGametes('HB', 'Hb'), val: ansHHBb, set: setAnsHHBb },
              { label: combineGametes('Hb', 'Hb'), val: ansHHbb, set: setAnsHHbb },
              { label: combineGametes('hB', 'Hb'), val: ansHhBb, set: setAnsHhBb },
              { label: combineGametes('hb', 'Hb'), val: ansHhbb, set: setAnsHhbb },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                <label className="block font-mono text-xs font-bold text-cyan-300">{item.label}</label>
                <input
                  type="number"
                  value={item.val}
                  onChange={(e) => item.set(e.target.value)}
                  className="mt-1.5 w-full rounded border border-slate-700 bg-[#0D1322] px-2.5 py-1.5 font-mono text-sm text-slate-100"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={verifyCalculator}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Check Expected Counts
          </button>
          {calcMsg && <p className="text-xs text-cyan-300">{calcMsg}</p>}
        </div>
      )}

      {/* TAB 4: Mistake Detection Challenge */}
      {activeTab === 'z4_mistake' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Mistake Detection Challenge
            </h2>
          </div>

          <div className="space-y-4">
            {ERROR_CASES.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-800 bg-[#090E1A] p-5 space-y-3">
                <p className="text-sm font-bold text-slate-100">{c.title}</p>
                <p className="text-xs text-slate-300">{c.scenario}</p>
                <div className="space-y-2">
                  {c.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setMistakePicks((p) => ({ ...p, [c.id]: idx }));
                      }}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                        mistakePicks[c.id] === idx
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-[#0D1322] text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={verifyMistakes}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Submit Diagnosis
          </button>

          {mistakeFeedback && (
            <p className="inline-flex items-center gap-2 text-xs text-lime-300">
              <CheckCircle2 className="h-4 w-4" />
              {mistakeFeedback}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
