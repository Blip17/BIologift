import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import {
  TraitConfig,
  calculateExpectedOffspring,
  combineGametes,
  computeDihybridCross,
  getDihybridPhenotype,
} from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';
import { GuineaPigSVG } from '../SpecimenSVGs';
import { ZoneShell } from './ZoneShell';

interface Zone5Props {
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

const GP_FUR: TraitConfig = {
  dominantAllele: 'A',
  recessiveAllele: 'a',
  dominantLabel: 'Cokelat',
  recessiveLabel: 'Putih',
};

const GP_HAIR: TraitConfig = {
  dominantAllele: 'B',
  recessiveAllele: 'b',
  dominantLabel: 'Rambut Pendek',
  recessiveLabel: 'Rambut Panjang',
};

const GAMETES_4 = ['AB', 'Ab', 'aB', 'ab'];

export function Zone5AdvancedDihybridLab({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone5Props) {
  const zone = ZONES[4];
  const [activeTab, setActiveTab] = useState('z5_matrix');

  // Interactive 4x4 Builder
  const [filledCells, setFilledCells] = useState<Record<string, string>>({});
  const [activeBrush, setActiveBrush] = useState<string | null>(null);
  const [matrixMsg, setMatrixMsg] = useState('');

  // Statistical Probability Challenge (N=8 -> 0.5)
  const [statInput, setStatInput] = useState('');
  const [pedagogyChoice, setPedagogyChoice] = useState('');
  const [probMsg, setProbMsg] = useState('');

  // Phenotype Decoder & Rarest Finder
  const [decodePicks, setDecodePicks] = useState<Record<string, string>>({});
  const [rarestGenotype, setRarestGenotype] = useState('');
  const [decodeMsg, setDecodeMsg] = useState('');

  const fullCross = computeDihybridCross('AaBb', 'AaBb', GP_FUR, GP_HAIR);

  const handleCellClick = (r: number, c: number) => {
    const key = `${r}_${c}`;
    const expected = combineGametes(GAMETES_4[r], GAMETES_4[c]);
    soundFX.place();
    setFilledCells((prev) => ({ ...prev, [key]: activeBrush || expected }));
  };

  const autofillRemaining = () => {
    soundFX.success();
    const next: Record<string, string> = {};
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        next[`${r}_${c}`] = combineGametes(GAMETES_4[r], GAMETES_4[c]);
      }
    }
    setFilledCells(next);
    setMatrixMsg('All 16 cells populated! Notice how 9 : 3 : 3 : 1 emerges across the 4×4 matrix.');
    onRecordTopic('dihybrid_advanced', true, 'confident');
    onCompleteActivity('z5_matrix', 45, 25);
  };

  const verifyMatrix = () => {
    let correct = 0;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (filledCells[`${r}_${c}`] === combineGametes(GAMETES_4[r], GAMETES_4[c])) {
          correct++;
        }
      }
    }
    if (correct === 16) {
      soundFX.success();
      setMatrixMsg('All 16 Punnett cells verified! Phenotype ratio = 9 : 3 : 3 : 1. (+50 XP)');
      onRecordTopic('dihybrid_advanced', true, 'confident');
      onCompleteActivity('z5_matrix', 50, 25);
    } else {
      soundFX.error();
      setMatrixMsg(`Currently ${correct}/16 cells match. Click cells to combine row + column gametes (or use Auto-Fill to inspect).`);
    }
  };

  const verifyStatChallenge = () => {
    const normalized = statInput.trim().replace(',', '.');
    const numOk = Number(normalized) === 0.5;
    const pedOk = pedagogyChoice === 'expected_stat';

    if (numOk && pedOk) {
      soundFX.success();
      setProbMsg(
        'Outstanding! 8 × 1/16 = 0.5 is an expected statistical value, while an actual litter of 8 guinea pigs can only contain whole-number individuals. (+60 XP)'
      );
      onRecordTopic('dihybrid_advanced', true, 'confident');
      onCompleteActivity('z5_prob', 60, 35, 'ach_dihybrid16');
    } else {
      soundFX.error();
      setProbMsg(
        `${!numOk ? 'Compute 8 × (1/16) = 0.5 (do not round to 1). ' : ''}${
          !pedOk ? 'Select the explanation distinguishing expected statistical average from whole animals.' : ''
        }`
      );
      onRecordTopic('dihybrid_advanced', false, 'unsure', {
        prompt: '8 keturunan F2 marmot AaBb × AaBb: nilai harapan putih rambut panjang (aabb)',
        userAnswer: `${statInput} (${pedagogyChoice || 'no reason'})`,
        correctAnswer: '0.5 (nilai harapan statistik, bukan setengah ekor nyata)',
        explanation: '8 × 1/16 = 0.5 adalah rata-rata statistik; kelompok nyata harus bilangan bulat.',
        misconceptionHint: 'Jangan diam-diam mengubah 0,5 menjadi 1.',
      });
    }
  };

  const verifyDecoder = () => {
    const ok =
      decodePicks['AaBb'] === 'Cokelat, Rambut Pendek' &&
      decodePicks['AAbb'] === 'Cokelat, Rambut Panjang' &&
      decodePicks['aaBb'] === 'Putih, Rambut Pendek' &&
      decodePicks['aabb'] === 'Putih, Rambut Panjang' &&
      rarestGenotype === 'aabb';

    if (ok) {
      soundFX.success();
      setDecodeMsg('All 4 phenotype categories decoded and rarest genotype (aabb, 1/16) identified! (+45 XP)');
      onRecordTopic('dihybrid_advanced', true, 'confident');
      onCompleteActivity('z5_decode', 45, 25);
    } else {
      soundFX.error();
      setDecodeMsg('Check your phenotype decoding: A = Cokelat, a = Putih; B = Rambut Pendek, b = Rambut Panjang.');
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
      {/* TAB 1: 4x4 Punnett Square Builder */}
      {activeTab === 'z5_matrix' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-cyan-400">Guinea Pig Cross · P1: AAbb × aaBB → F1: 100% AaBb</p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-100">
                4×4 Punnett Square Builder (AaBb × AaBb)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Click any cell to combine its row and column gametes (AB, Ab, aB, ab), or choose a quick genotype brush below.
              </p>
            </div>
            <button
              type="button"
              onClick={autofillRemaining}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" /> Auto-Fill Matrix
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Optional Brush:</span>
            <button
              type="button"
              onClick={() => setActiveBrush(null)}
              className={`rounded border px-2.5 py-1 cursor-pointer ${
                activeBrush === null ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-800 text-slate-400'
              }`}
            >
              Auto-Combine on Click
            </button>
            {['AABB', 'AaBb', 'AAbb', 'aaBB', 'aabb'].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setActiveBrush(b)}
                className={`rounded border px-2.5 py-1 font-mono cursor-pointer ${
                  activeBrush === b ? 'border-violet-400 bg-violet-500/20 text-violet-200' : 'border-slate-800 text-slate-400'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-center font-mono text-xs">
              <thead>
                <tr>
                  <th className="border border-slate-800 bg-[#090E1A] p-2 text-slate-500">AaBb × AaBb</th>
                  {GAMETES_4.map((g) => (
                    <th key={g} className="border border-slate-800 bg-[#090E1A] p-2.5 text-sm text-violet-300">
                      {g}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GAMETES_4.map((rg, r) => (
                  <tr key={rg}>
                    <th className="border border-slate-800 bg-[#090E1A] p-2.5 text-sm text-cyan-300">
                      {rg}
                    </th>
                    {GAMETES_4.map((cg, c) => {
                      const key = `${r}_${c}`;
                      const val = filledCells[key];
                      const expected = combineGametes(rg, cg);
                      const isCorrect = val === expected;
                      const pheno = val ? getDihybridPhenotype(val, GP_FUR, GP_HAIR) : '';
                      return (
                        <td key={cg} className="border border-slate-800 p-1.5">
                          <button
                            type="button"
                            onClick={() => handleCellClick(r, c)}
                            className={`flex h-16 w-full flex-col items-center justify-center rounded border transition-colors cursor-pointer ${
                              val
                                ? isCorrect
                                  ? 'border-lime-500/30 bg-[#101C2B] text-slate-100'
                                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                                : 'border-slate-800 bg-[#090E1A] text-slate-500 hover:border-cyan-400/50'
                            }`}
                          >
                            {val ? (
                              <>
                                <span className="text-sm font-bold">{val}</span>
                                <span className="text-[10px] font-sans text-slate-400">{pheno}</span>
                              </>
                            ) : (
                              <span>{rg} + {cg}</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={verifyMatrix}
              className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Verify 4×4 Matrix
            </button>
            {matrixMsg && <p className="text-xs text-cyan-300">{matrixMsg}</p>}
          </div>
        </div>
      )}

      {/* TAB 2: Trait Combination Lab (9:3:3:1) */}
      {activeTab === 'z5_traits' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                9 : 3 : 3 : 1 Trait Combination Laboratory
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Brown (A) is dominant over white (a); Short hair (B) is dominant over long hair (b).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.success();
                onCompleteActivity('z5_traits', 30, 15);
              }}
              className="rounded-lg border border-lime-500/40 bg-lime-500/10 px-4 py-2 text-xs font-semibold text-lime-300 cursor-pointer"
            >
              Confirm 9:3:3:1 Model
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { count: 9, label: 'Cokelat, Rambut Pendek', gen: 'A_B_', fur: 'brown' as const, hair: 'short' as const },
              { count: 3, label: 'Cokelat, Rambut Panjang', gen: 'A_bb', fur: 'brown' as const, hair: 'long' as const },
              { count: 3, label: 'Putih, Rambut Pendek', gen: 'aaB_', fur: 'white' as const, hair: 'short' as const },
              { count: 1, label: 'Putih, Rambut Panjang', gen: 'aabb', fur: 'white' as const, hair: 'long' as const },
            ].map((item) => (
              <div key={item.gen} className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 text-center">
                <div className="flex justify-center">
                  <GuineaPigSVG fur={item.fur} hairLength={item.hair} size={82} />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                  {item.count} / 16
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-100">{item.label}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-400">{item.gen}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Statistical Probability Challenge (N=8 -> 0.5) */}
      {activeTab === 'z5_prob' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <p className="text-xs font-medium text-amber-400">Exam Probability &amp; Statistical Reasoning</p>
          <h2 className="font-display text-lg font-bold text-slate-100">
            Marmot cokelat rambut panjang (AAbb) disilangkan dengan marmot putih rambut pendek (aaBB). F1 (AaBb) disilangkan sesamanya dan menghasilkan 8 keturunan F2.
          </h2>
          <p className="text-xs text-slate-300">
            1. Berapakah nilai harapan jumlah marmot berbulu putih dan berambut panjang (aabb)? (Peluang = {fullCross.genotypeCounts['aabb']}/{fullCross.totalCells})
          </p>

          <input
            type="text"
            value={statInput}
            onChange={(e) => setStatInput(e.target.value)}
            placeholder="e.g. 0.5"
            className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2 font-mono text-sm text-slate-100"
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-200">
              2. Bagaimana cara menafsirkan angka {calculateExpectedOffspring(8, 1, 16)} dalam konteks biologi nyata?
            </p>
            {[
              {
                id: 'expected_stat',
                label: '0.5 adalah nilai harapan statistik (rata-rata peluang), sedangkan pada kelompok nyata 8 ekor marmot jumlah individunya harus berupa bilangan bulat (0, 1, dst.), bukan setengah ekor.',
              },
              {
                id: 'half_animal',
                label: 'Artinya pasti lahir seekor marmot berukuran setengah tubuh.',
              },
              {
                id: 'must_be_one',
                label: 'Nilainya harus selalu diubah diam-diam menjadi 1 karena 0.5 tidak boleh ditulis.',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setPedagogyChoice(opt.id);
                }}
                className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs cursor-pointer ${
                  pedagogyChoice === opt.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-[#090E1A] text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={verifyStatChallenge}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Statistical Solution
          </button>

          {probMsg && <p className="text-xs text-cyan-300">{probMsg}</p>}
        </div>
      )}

      {/* TAB 4: Phenotype Decoder & Rarest Finder */}
      {activeTab === 'z5_decode' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <h2 className="font-display text-lg font-bold text-slate-100">
            Phenotype Decoder &amp; Rarest Offspring Challenge
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {['AaBb', 'AAbb', 'aaBb', 'aabb'].map((gen) => (
              <div key={gen} className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="font-mono text-lg font-bold text-cyan-300">{gen}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {[
                    'Cokelat, Rambut Pendek',
                    'Cokelat, Rambut Panjang',
                    'Putih, Rambut Pendek',
                    'Putih, Rambut Panjang',
                  ].map((ph) => (
                    <button
                      key={ph}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setDecodePicks((p) => ({ ...p, [gen]: ph }));
                      }}
                      className={`rounded border px-2.5 py-2 text-left text-[11px] cursor-pointer ${
                        decodePicks[gen] === ph
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 text-slate-300'
                      }`}
                    >
                      {ph}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
            <p className="text-xs font-semibold text-slate-200">
              Which phenotype/genotype group is the rarest (1/16) in F2?
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {['AaBb', 'A_B_', 'aabb', 'AAbb'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setRarestGenotype(g);
                  }}
                  className={`rounded-md border px-4 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                    rarestGenotype === g
                      ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                      : 'border-slate-800 text-slate-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={verifyDecoder}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Decoder
          </button>

          {decodeMsg && (
            <p className="inline-flex items-center gap-2 text-xs text-lime-300">
              <CheckCircle2 className="h-4 w-4" />
              {decodeMsg}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
