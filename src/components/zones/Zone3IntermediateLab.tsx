import { useState } from 'react';
import { ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import {
  TraitConfig,
  calculateExpectedOffspring,
  computeMonohybridCross,
} from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';
import { RabbitSVG } from '../SpecimenSVGs';
import { ZoneShell } from './ZoneShell';

interface Zone3Props {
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

const RABBIT_TRAIT: TraitConfig = {
  dominantAllele: 'R',
  recessiveAllele: 'r',
  dominantLabel: 'Hitam',
  recessiveLabel: 'Putih',
  intermediateLabel: 'Intermediet (Abu-abu)',
};

export function Zone3IntermediateLab({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone3Props) {
  const zone = ZONES[2];
  const [activeTab, setActiveTab] = useState('z3_rabbit');

  const [p1, setP1] = useState<'RR' | 'Rr' | 'rr'>('RR');
  const [p2, setP2] = useState<'RR' | 'Rr' | 'rr'>('rr');
  const [offspringTotal, setOffspringTotal] = useState(16);
  const [bredRabbits, setBredRabbits] = useState(false);

  // Dominance Comparison discovery question
  const [compareAnswer, setCompareAnswer] = useState('');
  const [compareFeedback, setCompareFeedback] = useState('');

  // Prediction Challenge (16 F2 offspring -> 4 white rr)
  const [predRR, setPredRR] = useState('');
  const [predRr, setPredRr] = useState('');
  const [predrr, setPredrr] = useState('');
  const [predFeedback, setPredFeedback] = useState('');

  const interCross = computeMonohybridCross(p1, p2, 'incomplete', RABBIT_TRAIT);
  const fullCompare = computeMonohybridCross('Rr', 'Rr', 'complete', RABBIT_TRAIT);
  const interCompare = computeMonohybridCross('Rr', 'Rr', 'incomplete', RABBIT_TRAIT);

  const coatFor = (g: 'RR' | 'Rr' | 'rr'): 'black' | 'intermediate' | 'white' =>
    g === 'RR' ? 'black' : g === 'Rr' ? 'intermediate' : 'white';

  const handleVerifyCompare = () => {
    if (compareAnswer === 'incomplete_blends') {
      soundFX.success();
      setCompareFeedback('Correct! On incomplete dominance, R does not fully mask r, so Rr displays an intermediate phenotype (1:2:1). (+35 XP)');
      onRecordTopic('intermediate', true, 'confident');
      onCompleteActivity('z3_compare', 35, 20);
    } else {
      soundFX.error();
      setCompareFeedback('Look at the Rr cells in both tables: in incomplete dominance, Rr has its own intermediate phenotype instead of matching RR.');
      onRecordTopic('intermediate', false, 'unsure', {
        prompt: 'Perbedaan fenotipe heterozigot (Rr) pada dominansi penuh vs intermediet',
        userAnswer: compareAnswer || 'Belum memilih',
        correctAnswer: 'Pada intermediet, heterozigot (Rr) memunculkan sifat perpaduan sehingga rasio fenotipe menjadi 1:2:1.',
        explanation: 'Dominansi penuh menghasilkan 3:1 karena Rr = RR. Intermediet menghasilkan 1:2:1 karena Rr memiliki fenotipe sendiri.',
        misconceptionHint: 'Perhatikan rasio fenotipe F2: penuh = 3:1, intermediet = 1:2:1.',
      });
    }
  };

  const handleVerifyPrediction = () => {
    const ok = Number(predRR) === 4 && Number(predRr) === 8 && Number(predrr) === 4;
    if (ok) {
      soundFX.success();
      setPredFeedback('Exact match! Out of 16 F2 rabbits: RR = 4 (black), Rr = 8 (intermediate), rr = 4 (white). (+50 XP)');
      onRecordTopic('intermediate', true, 'confident');
      onCompleteActivity('z3_predict', 50, 30, 'ach_rabbit');
    } else {
      soundFX.error();
      setPredFeedback('Check the 1 : 2 : 1 ratio out of 16 offspring: RR = 1/4 × 16, Rr = 2/4 × 16, rr = 1/4 × 16.');
      onRecordTopic('intermediate', false, 'unsure', {
        prompt: '16 keturunan F2 kelinci intermediet (Rr × Rr): jumlah RR, Rr, rr',
        userAnswer: `RR=${predRR}, Rr=${predRr}, rr=${predrr}`,
        correctAnswer: 'RR=4, Rr=8, rr=4',
        explanation: '1/4 × 16 = 4 (RR hitam); 2/4 × 16 = 8 (Rr intermediet); 1/4 × 16 = 4 (rr putih).',
        misconceptionHint: 'Gunakan peluang 1/4, 2/4, 1/4 dikalikan total 16 keturunan.',
      });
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
      {/* TAB 1: Rabbit Breeding Laboratory */}
      {activeTab === 'z3_rabbit' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                Rabbit Breeding Laboratory (RR · Rr · rr)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Inspect all three phenotypes, choose parent rabbits, and run an intermediate inheritance cross.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setP1('RR');
                  setP2('rr');
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400 cursor-pointer"
              >
                Load P1 (RR × rr)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setP1('Rr');
                  setP2('Rr');
                  setOffspringTotal(16);
                }}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
              >
                Load F1 × F1 (Rr × Rr)
              </button>
            </div>
          </div>

          {/* 3 Phenotype Specimen Models */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { gen: 'RR', title: 'Hitam (Black)', coat: 'black' as const, desc: 'Homozigot Dominan' },
              { gen: 'Rr', title: 'Intermediet (Abu-abu)', coat: 'intermediate' as const, desc: 'Heterozigot · Dominansi tidak sempurna' },
              { gen: 'rr', title: 'Putih (White)', coat: 'white' as const, desc: 'Homozigot Resesif' },
            ].map((item) => (
              <div key={item.gen} className="flex items-center gap-4 rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <RabbitSVG coat={item.coat} size={68} />
                <div>
                  <span className="font-mono text-lg font-bold text-cyan-300">{item.gen}</span>
                  <p className="text-sm font-semibold text-slate-100">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Parent Selector + Live Outcome */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-slate-300">Parent 1</p>
                <div className="mt-2 flex items-center gap-3">
                  <RabbitSVG coat={coatFor(p1)} size={54} />
                  <div className="flex flex-1 gap-2">
                    {(['RR', 'Rr', 'rr'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundFX.click();
                          setP1(g);
                        }}
                        className={`flex-1 rounded-md border py-2 font-mono text-xs font-bold cursor-pointer ${
                          p1 === g ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-800 text-slate-400'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-300">Parent 2</p>
                <div className="mt-2 flex items-center gap-3">
                  <RabbitSVG coat={coatFor(p2)} size={54} />
                  <div className="flex flex-1 gap-2">
                    {(['RR', 'Rr', 'rr'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundFX.click();
                          setP2(g);
                        }}
                        className={`flex-1 rounded-md border py-2 font-mono text-xs font-bold cursor-pointer ${
                          p2 === g ? 'border-violet-400 bg-violet-500/20 text-violet-200' : 'border-slate-800 text-slate-400'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Simulated Offspring Count</span>
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">{offspringTotal}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={32}
                  step={4}
                  value={offspringTotal}
                  onChange={(e) => setOffspringTotal(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.success();
                  setBredRabbits(true);
                  onCompleteActivity('z3_rabbit', 35, 15);
                }}
                className="w-full rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Breed &amp; Record Cross
              </button>
              {bredRabbits && (
                <p className="text-xs text-lime-400">
                  Breeding simulation logged! Inspect the ratio matrix on the right.
                </p>
              )}
            </div>

            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
              <h3 className="font-display text-sm font-bold text-slate-100">
                Intermediate Cross Result ({p1} × {p2})
              </h3>
              <table className="w-full border-collapse text-center font-mono text-xs">
                <thead>
                  <tr>
                    <th className="border border-slate-800 bg-[#0D1322] p-2 text-slate-500">G</th>
                    {interCross.gametes2.map((g, i) => (
                      <th key={i} className="border border-slate-800 bg-[#0D1322] p-2 text-violet-300">
                        {g}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {interCross.grid.map((row, ri) => (
                    <tr key={ri}>
                      <th className="border border-slate-800 bg-[#0D1322] p-2 text-cyan-300">
                        {interCross.gametes1[ri]}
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
                  <p className="text-xs font-semibold text-cyan-400">Genotype Ratio</p>
                  {interCross.genotypeRatios.map((r) => (
                    <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                      <span>{r.label} ({r.fraction})</span>
                      <strong>{calculateExpectedOffspring(offspringTotal, r.count, interCross.totalCells)}</strong>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
                  <p className="text-xs font-semibold text-lime-400">Phenotype Ratio</p>
                  {interCross.phenotypeRatios.map((r) => (
                    <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                      <span>{r.label} ({r.fraction})</span>
                      <strong>{calculateExpectedOffspring(offspringTotal, r.count, interCross.totalCells)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Side-by-Side Dominance Comparison Lab */}
      {activeTab === 'z3_compare' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-100">
              Compare Dominance Side by Side (Rr × Rr)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Observe why the exact same genotype cross (Rr × Rr) produces two different phenotype ratios depending on dominance type.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-5">
              <p className="text-xs font-semibold text-cyan-400">Experiment A · Complete Dominance</p>
              <p className="mt-1 text-sm font-bold text-slate-100">Phenotype Ratio: 3 Hitam : 1 Putih</p>
              <div className="mt-3 space-y-2">
                {fullCompare.phenotypeRatios.map((r) => (
                  <div key={r.label} className="flex justify-between font-mono text-xs text-slate-300">
                    <span>{r.label}</span>
                    <span>{r.percentage}% ({r.fraction})</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                RR and Rr look identical (both Hitam) because R completely masks r.
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-5">
              <p className="text-xs font-semibold text-violet-400">Experiment B · Incomplete Dominance (Intermediet)</p>
              <p className="mt-1 text-sm font-bold text-slate-100">Phenotype Ratio: 1 Hitam : 2 Intermediet : 1 Putih</p>
              <div className="mt-3 space-y-2">
                {interCompare.phenotypeRatios.map((r) => (
                  <div key={r.label} className="flex justify-between font-mono text-xs text-slate-300">
                    <span>{r.label}</span>
                    <span>{r.percentage}% ({r.fraction})</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Heterozygote Rr expresses an intermediate phenotype distinct from both RR and rr.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-200">
              Discovery Question: Why does the heterozygous phenotype differ between Experiment A and B?
            </p>
            <div className="space-y-2">
              {[
                {
                  id: 'incomplete_blends',
                  label: 'In incomplete dominance, neither allele completely masks the other, so Rr expresses an intermediate trait.',
                },
                {
                  id: 'gametes_change',
                  label: 'In incomplete dominance, parents produce four different gametes instead of two.',
                },
                {
                  id: 'recessive_dies',
                  label: 'In incomplete dominance, rr individuals disappear from F2.',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setCompareAnswer(opt.id);
                  }}
                  className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    compareAnswer === opt.id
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
              onClick={handleVerifyCompare}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Verify Discovery
            </button>
            {compareFeedback && <p className="text-xs text-cyan-300">{compareFeedback}</p>}
          </div>
        </div>
      )}

      {/* TAB 3: Offspring Prediction Challenge */}
      {activeTab === 'z3_predict' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <p className="text-xs font-medium text-amber-400">Exam Prediction Challenge</p>
          <h2 className="font-display text-lg font-bold text-slate-100">
            Kelinci hitam (RR) disilangkan dengan kelinci putih (rr) secara intermediet. Jika F1 disilangkan sesamanya dan menghasilkan 16 ekor anak F2, tentukan jumlah masing-masing genotipe (termasuk jumlah kelinci putih rr):
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">Jumlah RR (Hitam)</label>
              <input
                type="number"
                value={predRR}
                onChange={(e) => setPredRR(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Jumlah Rr (Intermediet)</label>
              <input
                type="number"
                value={predRr}
                onChange={(e) => setPredRr(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Jumlah rr (Putih)</label>
              <input
                type="number"
                value={predrr}
                onChange={(e) => setPredrr(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-sm text-slate-100"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleVerifyPrediction}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Offspring Prediction
          </button>

          {predFeedback && (
            <p className="rounded-lg border border-slate-700 bg-[#090E1A] p-3 text-xs text-slate-200">
              {predFeedback}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
