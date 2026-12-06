import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import {
  TraitConfig,
  calculateExpectedOffspring,
  combineGametes,
  computeMonohybridCross,
  generateGametes,
} from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';
import { WatermelonSVG } from '../SpecimenSVGs';
import { ZoneShell } from './ZoneShell';

interface Zone2Props {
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

const WATERMELON_TRAIT: TraitConfig = {
  dominantAllele: 'M',
  recessiveAllele: 'm',
  dominantLabel: 'Bulat',
  recessiveLabel: 'Lonjong',
};

export function Zone2MonohybridLab({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone2Props) {
  const zone = ZONES[1];
  const [activeTab, setActiveTab] = useState('z2_punnett');

  // Interactive Punnett Builder for F1 x F1 (Mm x Mm)
  const [f1Input, setF1Input] = useState('');
  const [f1Verified, setF1Verified] = useState(false);

  const [selectedGameteToken, setSelectedGameteToken] = useState<string | null>(null);
  const [topHeaders, setTopHeaders] = useState<(string | null)[]>([null, null]);
  const [leftHeaders, setLeftHeaders] = useState<(string | null)[]>([null, null]);
  const [cells, setCells] = useState<(string | null)[][]>([
    [null, null],
    [null, null],
  ]);
  const [punnettMessage, setPunnettMessage] = useState('');
  const [punnettSolved, setPunnettSolved] = useState(false);

  // Sandbox Parent Switcher
  const [parent1, setParent1] = useState('Mm');
  const [parent2, setParent2] = useState('Mm');
  const [offspringTotal, setOffspringTotal] = useState(60);

  // 60-Offspring Exam Challenge
  const [ratioAnswer, setRatioAnswer] = useState('');
  const [mmCountAnswer, setMmCountAnswer] = useState('');
  const [calcFeedback, setCalcFeedback] = useState('');

  const sandboxCross = computeMonohybridCross(parent1, parent2, 'complete', WATERMELON_TRAIT);

  const handleHeaderDrop = (axis: 'top' | 'left', idx: number, tokenOverride?: string) => {
    const token = tokenOverride || selectedGameteToken;
    if (!token) return;
    soundFX.place();
    if (axis === 'top') {
      const next = [...topHeaders];
      next[idx] = token;
      setTopHeaders(next);
    } else {
      const next = [...leftHeaders];
      next[idx] = token;
      setLeftHeaders(next);
    }
    setSelectedGameteToken(null);
  };

  const handleCellCombine = (r: number, c: number) => {
    const gRow = leftHeaders[r];
    const gCol = topHeaders[c];
    if (!gRow || !gCol) {
      soundFX.error();
      setPunnettMessage('Place gametes into both row and column headers before combining cells.');
      return;
    }
    soundFX.place();
    const combined = combineGametes(gRow, gCol);
    setCells((prev) =>
      prev.map((row, ri) => row.map((val, ci) => (ri === r && ci === c ? combined : val)))
    );
    setPunnettMessage('');
  };

  const verifyPunnett = () => {
    const validTop =
      (topHeaders[0] === 'M' && topHeaders[1] === 'm') ||
      (topHeaders[0] === 'm' && topHeaders[1] === 'M');
    const validLeft =
      (leftHeaders[0] === 'M' && leftHeaders[1] === 'm') ||
      (leftHeaders[0] === 'm' && leftHeaders[1] === 'M');

    if (!validTop || !validLeft) {
      soundFX.error();
      setPunnettMessage('Each Mm parent produces one M gamete and one m gamete.');
      return;
    }

    let allFilledAndCorrect = true;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const expected = combineGametes(leftHeaders[r]!, topHeaders[c]!);
        if (cells[r][c] !== expected) allFilledAndCorrect = false;
      }
    }

    if (allFilledAndCorrect && f1Verified) {
      soundFX.success();
      setPunnettSolved(true);
      setPunnettMessage('Punnett Square verified! F2 ratio = 1 MM : 2 Mm : 1 mm (3 Bulat : 1 Lonjong). +45 XP');
      onRecordTopic('monohybrid', true, 'confident');
      onCompleteActivity('z2_punnett', 45, 25);
    } else if (!f1Verified) {
      soundFX.error();
      setPunnettMessage('First verify the F1 genotype from P1: mm × MM.');
    } else {
      soundFX.error();
      setPunnettMessage('Click every empty cell in the 2×2 Punnett grid to combine the row and column gametes.');
    }
  };

  const verify60Challenge = () => {
    const cleanRatio = ratioAnswer.replace(/\s+/g, '');
    const ratioOk =
      cleanRatio === '1MM:2Mm:1mm' || cleanRatio === '1:2:1';
    const numOk = Number(mmCountAnswer) === 15;

    if (ratioOk && numOk) {
      soundFX.success();
      setCalcFeedback('Tepat! Rasio genotipe F2 = 1 MM : 2 Mm : 1 mm, dan jumlah mm = 1/4 × 60 = 15 buah. (+50 XP)');
      onRecordTopic('monohybrid', true, 'confident');
      onCompleteActivity('z2_calc', 50, 30, 'ach_watermelon');
    } else {
      soundFX.error();
      setCalcFeedback(
        `Periksa kembali: ${!ratioOk ? 'Rasio genotipe F2 adalah 1 MM : 2 Mm : 1 mm. ' : ''}${
          !numOk ? 'Jumlah mm dari 60 keturunan adalah 1/4 × 60 = 15.' : ''
        }`
      );
      onRecordTopic('monohybrid', false, 'unsure', {
        prompt: 'Semangka Mm × Mm (60 keturunan): rasio genotipe & jumlah mm',
        userAnswer: `${ratioAnswer || '-'} | mm = ${mmCountAnswer || '-'}`,
        correctAnswer: '1 MM : 2 Mm : 1 mm | mm = 15',
        explanation: 'Mm × Mm menghasilkan 1 MM : 2 Mm : 1 mm. Peluang mm = 1/4, sehingga 1/4 × 60 = 15.',
        misconceptionHint: 'Jangan tertukar antara rasio fenotipe (3:1) dengan rasio genotipe (1:2:1).',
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
      {/* TAB 1: Interactive Punnett Builder */}
      {activeTab === 'z2_punnett' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-cyan-400">Exam Case Study · Watermelon Cross</p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-100">
                P1: Semangka Lonjong (mm) × Semangka Bulat (MM)
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Step 1: Determine F1 from <span className="font-mono text-cyan-300">mm × MM</span> (Gametes <span className="font-mono">m × M</span>).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <div className="flex items-center gap-2">
                <WatermelonSVG shape="elongated" size={44} />
                <span className="font-mono text-xs text-slate-300">mm</span>
              </div>
              <span className="font-mono text-slate-500">×</span>
              <div className="flex items-center gap-2">
                <WatermelonSVG shape="round" size={44} />
                <span className="font-mono text-xs text-slate-300">MM</span>
              </div>
              <span className="font-mono text-slate-500">→ F1 =</span>
              <input
                type="text"
                value={f1Input}
                onChange={(e) => setF1Input(e.target.value)}
                placeholder="e.g. Mm"
                aria-label="F1 genotype"
                className="w-24 rounded-md border border-slate-700 bg-[#0D1322] px-3 py-1.5 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (f1Input.trim() === 'Mm') {
                    soundFX.success();
                    setF1Verified(true);
                  } else {
                    soundFX.error();
                    setPunnettMessage('Combine gamete M and m -> F1 is 100% Mm (Bulat).');
                  }
                }}
                className="rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Check F1
              </button>
              {f1Verified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400">
                  <CheckCircle2 className="h-4 w-4" /> 100% Mm (Bulat)
                </span>
              )}
            </div>

            {/* Step 2: Interactive Drag & Click Punnett Square */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-300">
                  Step 2: Drag (or click) gametes <span className="font-mono text-cyan-300">M</span> &amp; <span className="font-mono text-cyan-300">m</span> into the headers for <span className="font-mono">Mm × Mm</span>, then click each offspring cell.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setTopHeaders([null, null]);
                    setLeftHeaders([null, null]);
                    setCells([[null, null], [null, null]]);
                    setPunnettSolved(false);
                    setPunnettMessage('');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Clear Grid
                </button>
              </div>

              {/* Gamete Tray */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">Gamete Tray:</span>
                {['M', 'm'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', g)}
                    onClick={() => {
                      soundFX.click();
                      setSelectedGameteToken(g);
                    }}
                    className={`rounded-lg border px-4 py-2 font-mono text-sm font-bold transition-colors cursor-grab active:cursor-grabbing ${
                      selectedGameteToken === g
                        ? 'border-cyan-400 bg-cyan-500/25 text-white'
                        : 'border-slate-700 bg-[#090E1A] text-cyan-300 hover:border-cyan-500/60'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              {/* 2x2 Interactive Punnett Matrix */}
              <div className="grid max-w-sm grid-cols-3 gap-2">
                <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-[#070B14] font-mono text-xs text-slate-500">
                  Mm × Mm
                </div>
                {[0, 1].map((colIdx) => (
                  <button
                    key={`top_${colIdx}`}
                    type="button"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleHeaderDrop('top', colIdx, e.dataTransfer.getData('text/plain'));
                    }}
                    onClick={() => handleHeaderDrop('top', colIdx)}
                    className="flex h-14 items-center justify-center rounded-lg border border-dashed border-cyan-500/40 bg-[#090E1A] font-mono text-base font-bold text-cyan-300 hover:border-cyan-400 cursor-pointer"
                  >
                    {topHeaders[colIdx] || '+ Col'}
                  </button>
                ))}

                {[0, 1].map((rowIdx) => (
                  <div key={`row_${rowIdx}`} className="contents">
                    <button
                      type="button"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleHeaderDrop('left', rowIdx, e.dataTransfer.getData('text/plain'));
                      }}
                      onClick={() => handleHeaderDrop('left', rowIdx)}
                      className="flex h-20 items-center justify-center rounded-lg border border-dashed border-violet-500/40 bg-[#090E1A] font-mono text-base font-bold text-violet-300 hover:border-violet-400 cursor-pointer"
                    >
                      {leftHeaders[rowIdx] || '+ Row'}
                    </button>

                    {[0, 1].map((colIdx) => {
                      const val = cells[rowIdx][colIdx];
                      const isLonjong = val === 'mm';
                      return (
                        <button
                          key={`cell_${rowIdx}_${colIdx}`}
                          type="button"
                          onClick={() => handleCellCombine(rowIdx, colIdx)}
                          className={`flex h-20 flex-col items-center justify-center rounded-lg border transition-all cursor-pointer ${
                            val
                              ? 'animate-pop-in border-slate-700 bg-[#111A2E]'
                              : 'border-slate-800 bg-[#090E1A] hover:border-slate-600'
                          }`}
                        >
                          {val ? (
                            <>
                              <span className="font-mono text-base font-bold text-slate-100">
                                {val}
                              </span>
                              <span className="mt-0.5 text-[11px] text-slate-400">
                                {isLonjong ? 'Lonjong' : 'Bulat'}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-500">Combine</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={verifyPunnett}
                  className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Verify Punnett Square
                </button>
                {punnettMessage && (
                  <p className={`text-xs font-medium ${punnettSolved ? 'text-lime-400' : 'text-amber-300'}`}>
                    {punnettMessage}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Live Reference Breakdown */}
          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
            <h3 className="font-display text-base font-bold text-slate-100">
              Visual Offspring Distribution (F2)
            </h3>
            <p className="text-xs text-slate-400">
              Complete the Punnett square to unlock the live F2 ratio breakdown.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                <div className="flex items-center gap-3">
                  <WatermelonSVG shape="round" size={40} />
                  <div>
                    <p className="text-xs font-semibold text-slate-100">Bulat (MM, Mm)</p>
                    <p className="font-mono text-[11px] text-slate-400">1 MM + 2 Mm</p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-lime-400 tabular-nums">3/4 (75%)</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                <div className="flex items-center gap-3">
                  <WatermelonSVG shape="elongated" size={40} />
                  <div>
                    <p className="text-xs font-semibold text-slate-100">Lonjong (mm)</p>
                    <p className="font-mono text-[11px] text-slate-400">1 mm</p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-cyan-400 tabular-nums">1/4 (25%)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Dynamic Parent Genotype Simulator */}
      {activeTab === 'z2_sandbox' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                Dynamic Parent Genotype Simulator
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Change either parental genotype and watch gametes, Punnett grid, and 60-offspring counts recalculate immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.success();
                onCompleteActivity('z2_sandbox', 30, 15);
              }}
              className="rounded-lg border border-lime-500/40 bg-lime-500/10 px-4 py-2 text-xs font-semibold text-lime-300 hover:bg-lime-500/20 cursor-pointer"
            >
              Log Experiment Observation
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <label className="text-xs font-semibold text-slate-300">Parent 1 Genotype</label>
                <div className="mt-2 flex gap-2">
                  {['MM', 'Mm', 'mm'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setParent1(g);
                      }}
                      className={`flex-1 rounded-md border py-2 font-mono text-sm font-bold cursor-pointer ${
                        parent1 === g
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <label className="text-xs font-semibold text-slate-300">Parent 2 Genotype</label>
                <div className="mt-2 flex gap-2">
                  {['MM', 'Mm', 'mm'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setParent2(g);
                      }}
                      className={`flex-1 rounded-md border py-2 font-mono text-sm font-bold cursor-pointer ${
                        parent2 === g
                          ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Total Offspring (N)</span>
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">{offspringTotal}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={120}
                  step={4}
                  value={offspringTotal}
                  onChange={(e) => setOffspringTotal(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-400"
                />
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
              <div className="flex flex-wrap justify-between gap-2 font-mono text-xs text-slate-300">
                <span>Gametes P1: {generateGametes(parent1).join(', ')}</span>
                <span>Gametes P2: {generateGametes(parent2).join(', ')}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-center font-mono text-sm">
                  <thead>
                    <tr>
                      <th className="border border-slate-800 bg-[#0D1322] p-2 text-xs text-slate-500">
                        {parent1} × {parent2}
                      </th>
                      {sandboxCross.gametes2.map((g, idx) => (
                        <th key={idx} className="border border-slate-800 bg-[#0D1322] p-2 text-violet-300">
                          {g}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sandboxCross.grid.map((row, ri) => (
                      <tr key={ri}>
                        <th className="border border-slate-800 bg-[#0D1322] p-2 text-cyan-300">
                          {sandboxCross.gametes1[ri]}
                        </th>
                        {row.map((cell, ci) => (
                          <td key={ci} className="border border-slate-800 p-2.5">
                            <div className="font-bold text-slate-100">{cell.genotype}</div>
                            <div className="text-[11px] text-slate-400">{cell.phenotype}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
                  <p className="text-xs font-semibold text-cyan-400">Genotype Counts ({offspringTotal} total)</p>
                  {sandboxCross.genotypeRatios.map((r) => (
                    <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                      <span>{r.label} ({r.fraction})</span>
                      <strong className="text-slate-100">
                        {calculateExpectedOffspring(offspringTotal, r.count, sandboxCross.totalCells)}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
                  <p className="text-xs font-semibold text-lime-400">Phenotype Ratio</p>
                  {sandboxCross.phenotypeRatios.map((r) => (
                    <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                      <span>{r.label} ({r.fraction})</span>
                      <strong className="text-slate-100">
                        {calculateExpectedOffspring(offspringTotal, r.count, sandboxCross.totalCells)}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 60-Offspring Exam Challenge */}
      {activeTab === 'z2_calc' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <p className="text-xs font-medium text-amber-400">Exam Verification Problem</p>
          <h2 className="font-display text-lg font-bold text-slate-100">
            Semangka lonjong (mm) disilangkan dengan semangka bulat (MM). F1 disilangkan sesamanya dan menghasilkan 60 keturunan.
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                1. Tuliskan rasio genotipe F2 (contoh: 1 MM : 2 Mm : 1 mm)
              </label>
              <input
                type="text"
                value={ratioAnswer}
                onChange={(e) => setRatioAnswer(e.target.value)}
                placeholder="1 MM : 2 Mm : 1 mm"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                2. Berapakah jumlah keturunan F2 yang bergenotipe mm dari 60 keturunan?
              </label>
              <input
                type="number"
                value={mmCountAnswer}
                onChange={(e) => setMmCountAnswer(e.target.value)}
                placeholder="Masukkan angka"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={verify60Challenge}
              className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Submit Solution
            </button>

            {calcFeedback && (
              <p className="rounded-lg border border-slate-700 bg-[#090E1A] p-3 text-xs text-slate-200">
                {calcFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </ZoneShell>
  );
}
