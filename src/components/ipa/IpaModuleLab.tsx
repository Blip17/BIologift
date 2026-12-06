import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  FlaskConical,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import {
  IPA_FORMULAS,
  IPA_MODULES,
  generateDynamicProblemsForModule,
} from '../../data/ipaCurriculum';
import { ConfidenceLevel } from '../../types/game';
import { IpaModuleId, IpaTopicKey } from '../../types/ipa';
import { doesNumericMatch, validateStepByStepCalculation } from '../../utils/ipaEngine';
import { soundFX } from '../../utils/audio';
import { IpaSimulations } from './IpaSimulations';

interface IpaModuleLabProps {
  moduleId: IpaModuleId;
  completedActivities: string[];
  onCompleteActivity: (
    activityId: string,
    xp: number,
    coins: number,
    achievementId?: string
  ) => void;
  onRecordTopic: (topic: IpaTopicKey, correct: boolean, confidence: ConfidenceLevel) => void;
  onBackToHQ: () => void;
  onSelectModule: (id: IpaModuleId) => void;
}

type ModuleTab = 'concepts' | 'lab' | 'practice' | 'boss';

const MODULE_ACHIEVEMENT_MAP: Partial<Record<IpaModuleId, string>> = {
  1: 'ipa_resistance_eng',
  3: 'ipa_energy_master',
  6: 'ipa_power_spec',
  7: 'ipa_atomic_exp',
  8: 'ipa_ion_inv',
  9: 'ipa_nuclear_exp',
  10: 'ipa_awareness_champ',
};

export function IpaModuleLab({
  moduleId,
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
  onSelectModule,
}: IpaModuleLabProps) {
  const [tab, setTab] = useState<ModuleTab>('concepts');
  const mod = IPA_MODULES.find((m) => m.id === moduleId) || IPA_MODULES[0];
  const formula = mod.formulaId
    ? IPA_FORMULAS.find((f) => f.id === mod.formulaId)
    : undefined;

  // Step-by-step practice state (for Modules 1-6)
  const calcProblems = generateDynamicProblemsForModule(moduleId);
  const [problemIdx, setProblemIdx] = useState(0);
  const activeProblem = calcProblems[problemIdx % calcProblems.length];
  const [pickedFormulaId, setPickedFormulaId] = useState('');
  const [convInput, setConvInput] = useState('');
  const [finalInput, setFinalInput] = useState('');
  const [unitInput, setUnitInput] = useState(activeProblem.expectedUnit);
  const [stepFeedback, setStepFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Conceptual practice state (for Modules 7-10)
  const [ionAlP, setIonAlP] = useState('');
  const [ionAlE, setIonAlE] = useState('');
  const [ionOP, setIonOP] = useState('');
  const [ionOE, setIonOE] = useState('');
  const [conceptFeedback, setConceptFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Module Boss state
  const [bossInput, setBossInput] = useState('');
  const [bossChoice, setBossChoice] = useState('');
  const [bossFeedback, setBossFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const freshProblems = generateDynamicProblemsForModule(moduleId);
    setProblemIdx(0);
    setPickedFormulaId('');
    setConvInput('');
    setFinalInput('');
    setUnitInput(freshProblems[0].expectedUnit);
    setStepFeedback(null);
    setIonAlP('');
    setIonAlE('');
    setIonOP('');
    setIonOE('');
    setConceptFeedback(null);
    setBossInput('');
    setBossChoice('');
    setBossFeedback(null);
  }, [moduleId]);

  const resetInputsForProblem = (nextIdx: number) => {
    const nextProb = calcProblems[nextIdx % calcProblems.length];
    setProblemIdx(nextIdx);
    setPickedFormulaId('');
    setConvInput('');
    setFinalInput('');
    setUnitInput(nextProb.expectedUnit);
    setStepFeedback(null);
  };

  const handleCheckNumericStep = () => {
    const res = validateStepByStepCalculation({
      selectedFormulaId: pickedFormulaId,
      expectedFormulaId: activeProblem.formulaId,
      conversionInput: activeProblem.expectedConversion !== undefined ? convInput : undefined,
      expectedConversion: activeProblem.expectedConversion,
      conversionHint: activeProblem.conversionHint,
      finalInput,
      expectedFinal: activeProblem.expectedFinal,
      expectedUnit: activeProblem.expectedUnit,
      selectedUnit: unitInput,
      formulaHint: activeProblem.formulaHint,
      arithmeticHint: activeProblem.arithmeticHint,
    });

    if (res.isValid) {
      soundFX.success();
      setStepFeedback({ ok: true, text: `${res.feedback} (+50 XP)` });
      onRecordTopic(mod.topic, true, 'confident');
      onCompleteActivity(`m${moduleId}_calc`, 50, 30);
    } else {
      soundFX.error();
      setStepFeedback({ ok: false, text: res.feedback });
      onRecordTopic(mod.topic, false, 'unsure');
    }
  };

  const handleCheckMod8Practice = () => {
    const ok =
      Number(ionAlP) === 13 &&
      Number(ionAlE) === 10 &&
      Number(ionOP) === 8 &&
      Number(ionOE) === 10;
    if (ok) {
      soundFX.success();
      setConceptFeedback({
        ok: true,
        text: 'Tepat sekali! Al³⁺ memiliki 13 proton & 10 elektron; O²⁻ memiliki 8 proton & 10 elektron. (+50 XP)',
      });
      onRecordTopic(mod.topic, true, 'confident');
      onCompleteActivity('m8_calc', 50, 30);
    } else {
      soundFX.error();
      setConceptFeedback({
        ok: false,
        text: 'Belum tepat. Ingat rumus e = Z − muatan ion bertanda: untuk Al³⁺ → 13 − (+3), untuk O²⁻ → 8 − (−2).',
      });
      onRecordTopic(mod.topic, false, 'unsure');
    }
  };

  const handleBossSubmit = () => {
    let ok = false;
    let hint = '';

    if (moduleId === 1) {
      ok = doesNumericMatch(bossInput, 0.68);
      hint = 'Periksa konversi 0,5 mm² = 0,5 × 10⁻⁶ m² lalu hitung R = (1,7×10⁻⁸ × 20) / (0,5×10⁻⁶).';
    } else if (moduleId === 2) {
      ok = doesNumericMatch(bossInput, 132000);
      hint = 'Ubah 5 menit ke 300 s lalu hitung W = 220 × 2 × 300.';
    } else if (moduleId === 3) {
      ok = doesNumericMatch(bossInput, 21600);
      hint = 'Ubah 2 menit ke 120 s lalu hitung W = 3² × 20 × 120.';
    } else if (moduleId === 4) {
      ok = doesNumericMatch(bossInput, 300);
      hint = 'Ubah 2 menit ke 120 s lalu hitung P = 36.000 / 120.';
    } else if (moduleId === 5) {
      ok = doesNumericMatch(bossInput, 100);
      hint = 'Hitung P = 220² / 484 = 48.400 / 484.';
    } else if (moduleId === 6) {
      ok = doesNumericMatch(bossInput, 6.6);
      hint = '440 W = 0,44 kW; 30 menit = 0,5 jam; harian = 0,22 kWh; 30 hari = 0,22 × 30.';
    } else if (moduleId === 7) {
      ok = bossChoice === 'correct_7';
      hint = 'He = Atom, O₂ & H₂O = Molekul, Na⁺ & Cl⁻ = Ion.';
    } else if (moduleId === 8) {
      ok = bossChoice === 'correct_8';
      hint = 'Al³⁺ (13p, 10e) dan O²⁻ (8p, 10e).';
    } else if (moduleId === 9) {
      ok = bossChoice === 'correct_9';
      hint = 'Isotop (Z sama) = P & Q; Isobar (A sama) = Q & R; Isoton (N=8 sama) = Q & S.';
    } else {
      ok = bossChoice === 'correct_10';
      hint = 'Pastikan memilih jawaban yang mencakup definisi, dampak fisik/mental, alasan pengawasan, dan pencegahan.';
    }

    if (ok) {
      soundFX.levelUp();
      setBossFeedback({
        ok: true,
        text: `Tantangan Boss ${mod.code} ditaklukkan! (+100 XP & +50 Coins)`,
      });
      onRecordTopic(mod.topic, true, 'confident');
      onCompleteActivity(
        `m${moduleId}_boss`,
        100,
        50,
        MODULE_ACHIEVEMENT_MAP[moduleId]
      );
    } else {
      soundFX.error();
      setBossFeedback({ ok: false, text: `Belum lolos: ${hint}` });
      onRecordTopic(mod.topic, false, 'confident');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header & Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onBackToHQ();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Pusat IPA
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            {mod.code}: {mod.title}
          </h1>
          <p className="text-xs text-slate-400">{mod.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="ipa-mod-select" className="text-xs text-slate-400">
            Pindah Modul:
          </label>
          <select
            id="ipa-mod-select"
            value={moduleId}
            onChange={(e) => {
              soundFX.click();
              setTab('concepts');
              setBossFeedback(null);
              setBossInput('');
              setBossChoice('');
              onSelectModule(Number(e.target.value) as IpaModuleId);
            }}
            className="rounded-lg border border-slate-700 bg-[#0D1322] px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            {IPA_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                M{m.id} · {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#0D1322] p-1.5">
        {[
          { id: 'concepts' as const, label: '1. Konsep & Contoh Soal', icon: BookOpen },
          { id: 'lab' as const, label: '2. Laboratorium Interaktif', icon: FlaskConical },
          { id: 'practice' as const, label: '3. Latihan Bertahap', icon: Calculator },
          { id: 'boss' as const, label: '4. Uji Soal Ujian (Boss)', icon: Swords },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundFX.click();
                setTab(t.id);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CONCEPTS & WORKED EXAMPLE */}
      {tab === 'concepts' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                Intisari Konsep Ilmiah
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                {mod.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {formula && (
              <div className="rounded-xl border border-cyan-500/30 bg-[#08101E] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-cyan-300">{formula.title}</span>
                  <span className="font-mono text-xl font-bold text-white">{formula.equation}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {formula.variables.map((v) => (
                    <div
                      key={v.symbol}
                      className="rounded-lg border border-slate-800 bg-[#0D1322] px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-bold text-cyan-300">{v.symbol}</span> ={' '}
                      <span className="text-slate-200">{v.name}</span>{' '}
                      <span className="text-slate-400">({v.unit})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-4">
                <h3 className="text-xs font-semibold text-lime-300">Konversi &amp; Kunci Satuan</h3>
                <ul className="mt-2 space-y-1 font-mono text-xs text-slate-300">
                  {mod.unitConversions.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Kesalahan Umum yang Harus Dihindari
                </h3>
                <ul className="mt-2 space-y-1 text-xs text-rose-100/90">
                  {mod.commonMistakes.map((m) => (
                    <li key={m}>• {m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-xs font-medium text-amber-300">Pembahasan Soal Ujian Asli</p>
              <h2 className="font-display text-xl font-bold text-slate-50">
                {mod.workedExample.title}
              </h2>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs font-semibold text-slate-400 mb-1.5">Diketahui:</p>
                <ul className="space-y-1 font-mono text-xs text-slate-200">
                  {mod.workedExample.given.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400">Langkah Penyelesaian:</p>
                {mod.workedExample.steps.map((st, idx) => (
                  <div
                    key={st}
                    className="rounded-lg border border-slate-800 bg-[#090E1A] px-3.5 py-2.5 text-xs text-slate-200"
                  >
                    <span className="font-mono text-cyan-400 mr-2">{idx + 1}.</span>
                    {st}
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-lime-500/40 bg-lime-500/10 p-3.5">
                <p className="text-[11px] text-lime-200">Hasil Akhir Tepat</p>
                <p className="font-mono text-lg font-bold text-lime-300">
                  {mod.workedExample.result}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setTab('lab');
              }}
              className="mt-6 w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Lanjut ke Laboratorium Interaktif →
            </button>
          </aside>
        </div>
      )}

      {/* TAB 2: INTERACTIVE SIMULATION LAB */}
      {tab === 'lab' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <IpaSimulations
            moduleId={moduleId}
            onCompleteLab={(actId, xp, coins) => {
              onRecordTopic(mod.topic, true, 'confident');
              onCompleteActivity(actId, xp, coins);
            }}
          />
        </div>
      )}

      {/* TAB 3: STEP-BY-STEP PRACTICE */}
      {tab === 'practice' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
          {moduleId <= 6 ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-100">
                    Latihan Perhitungan Bertahap (Validasi Cerdas)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Mendukung angka desimal Indonesia/internasional (0,68 / 0.68 / 6.8 × 10⁻¹) dan pemeriksaan langkah demi langkah.
                  </p>
                </div>
                <div className="flex gap-2">
                  {calcProblems.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        resetInputsForProblem(idx);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        problemIdx === idx
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-700 text-slate-300'
                      }`}
                    >
                      Soal {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 text-sm text-slate-100">
                {activeProblem.prompt}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Langkah 1 · Pilih Rumus yang Tepat
                  </label>
                  <select
                    value={pickedFormulaId}
                    onChange={(e) => setPickedFormulaId(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="">-- Pilih Rumus --</option>
                    {IPA_FORMULAS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.equation} ({f.title})
                      </option>
                    ))}
                  </select>
                </div>

                {activeProblem.expectedConversion !== undefined && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Langkah 2 · {activeProblem.conversionLabel}
                    </label>
                    <input
                      type="text"
                      value={convInput}
                      onChange={(e) => setConvInput(e.target.value)}
                      placeholder="Contoh: 300 atau 0.5*10^-6"
                      className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Langkah {activeProblem.expectedConversion !== undefined ? '3' : '2'} · Hasil Akhir &amp; Satuan
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={finalInput}
                      onChange={(e) => setFinalInput(e.target.value)}
                      placeholder="Masukkan angka..."
                      className="flex-1 rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                    <select
                      value={unitInput}
                      onChange={(e) => setUnitInput(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-[#090E1A] px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="ohm">Ω</option>
                      <option value="j">J</option>
                      <option value="w">W</option>
                      <option value="a">A</option>
                      <option value="kwh">kWh</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckNumericStep}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Periksa Langkah &amp; Jawaban
              </button>

              {stepFeedback && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs ${
                    stepFeedback.ok
                      ? 'border-lime-500/40 bg-lime-500/10 text-lime-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {stepFeedback.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <span>{stepFeedback.text}</span>
                </div>
              )}
            </>
          ) : moduleId === 8 ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-100">
                Latihan Hitung Proton &amp; Elektron Ion (Soal 8)
              </h2>
              <p className="text-xs text-slate-300">
                Tentukan jumlah proton dan elektron untuk Al³⁺ (nomor atom 13) dan O²⁻ (nomor atom 8).
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 space-y-3">
                  <div className="font-display font-bold text-cyan-300">Ion Al³⁺ (Z = 13)</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={ionAlP}
                      onChange={(e) => setIonAlP(e.target.value)}
                      placeholder="Jumlah Proton"
                      className="rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-100"
                    />
                    <input
                      type="number"
                      value={ionAlE}
                      onChange={(e) => setIonAlE(e.target.value)}
                      placeholder="Jumlah Elektron"
                      className="rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-100"
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 space-y-3">
                  <div className="font-display font-bold text-lime-300">Ion O²⁻ (Z = 8)</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={ionOP}
                      onChange={(e) => setIonOP(e.target.value)}
                      placeholder="Jumlah Proton"
                      className="rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-100"
                    />
                    <input
                      type="number"
                      value={ionOE}
                      onChange={(e) => setIonOE(e.target.value)}
                      placeholder="Jumlah Elektron"
                      className="rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-100"
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCheckMod8Practice}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Verifikasi Proton &amp; Elektron (+50 XP)
              </button>
              {conceptFeedback && (
                <p className={`text-xs ${conceptFeedback.ok ? 'text-lime-300' : 'text-amber-300'}`}>
                  {conceptFeedback.text}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-100">
                Latihan Interaktif {mod.title}
              </h2>
              <p className="text-xs text-slate-300">
                Selesaikan aktivitas interaktif pada tab <strong>Laboratorium Interaktif</strong> untuk melatih klasifikasi &amp; deteksi langsung, lalu lanjut ke tab <strong>Uji Soal Ujian (Boss)</strong>!
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setTab('lab');
                }}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Buka Laboratorium Modul {moduleId}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MODULE EXAM BOSS CHALLENGE */}
      {tab === 'boss' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs font-medium text-amber-300">
                Tantangan Akhir {mod.code} · +100 XP &amp; +50 Coins
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-50">
                Uji Penguasaan Soal Ujian {moduleId}
              </h2>
            </div>
            {completedActivities.includes(`m${moduleId}_boss`) && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-400">
                <CheckCircle2 className="h-4 w-4" />
                Sudah Ditaklukkan
              </span>
            )}
          </div>

          {moduleId <= 6 ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-200">
                {moduleId === 1 &&
                  'Kawat tembaga panjang 20 m, luas penampang 0,5 mm², dan hambat jenis 1,7 × 10⁻⁸ Ωm. Berapakah hambatannya (Ω)?'}
                {moduleId === 2 &&
                  'Alat listrik bekerja pada tegangan 220 V dan arus 2 A selama 5 menit. Berapakah energi listrik yang dikonsumsi (Joule)?'}
                {moduleId === 3 &&
                  'Resistor 20 Ω dialiri arus 3 A selama 2 menit. Berapakah energi listrik yang digunakan (Joule)?'}
                {moduleId === 4 &&
                  'Sebuah alat listrik melakukan usaha 36.000 J dalam waktu 2 menit. Berapakah daya listriknya (Watt)?'}
                {moduleId === 5 &&
                  'Resistor 484 Ω dipasang pada tegangan 220 V. Berapakah daya listrik yang dihasilkan (Watt)?'}
                {moduleId === 6 &&
                  'Setrika listrik 440 W (220 V) dipakai 30 menit setiap hari selama 30 hari. Berapakah total energi listriknya dalam kWh?'}
              </p>
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={bossInput}
                  onChange={(e) => setBossInput(e.target.value)}
                  placeholder="Ketik angka jawaban akhir..."
                  className="w-64 rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2.5 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleBossSubmit}
                  className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Kirim Jawaban Boss
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {moduleId === 7 && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-200">
                    Pilih klasifikasi yang tepat untuk He, O₂, H₂O, Na⁺, dan Cl⁻:
                  </p>
                  {[
                    { id: 'correct_7', label: 'He = Atom; O₂ & H₂O = Molekul; Na⁺ & Cl⁻ = Ion' },
                    { id: 'w1', label: 'He & O₂ = Atom; H₂O = Ion; Na⁺ & Cl⁻ = Molekul' },
                    { id: 'w2', label: 'Semua simbol di atas merupakan molekul' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBossChoice(opt.id)}
                      className={`block w-full rounded-lg border px-4 py-3 text-left text-xs cursor-pointer ${
                        bossChoice === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-800 bg-[#090E1A] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {moduleId === 8 && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-200">
                    Manakah pasangan jumlah proton dan elektron yang benar untuk Al³⁺ (Z=13) dan O²⁻ (Z=8)?
                  </p>
                  {[
                    { id: 'correct_8', label: 'Al³⁺ = 13 proton & 10 elektron; O²⁻ = 8 proton & 10 elektron' },
                    { id: 'w1', label: 'Al³⁺ = 13 proton & 16 elektron; O²⁻ = 8 proton & 6 elektron' },
                    { id: 'w2', label: 'Al³⁺ = 10 proton & 13 elektron; O²⁻ = 10 proton & 8 elektron' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBossChoice(opt.id)}
                      className={`block w-full rounded-lg border px-4 py-3 text-left text-xs cursor-pointer ${
                        bossChoice === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-800 bg-[#090E1A] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {moduleId === 9 && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-200">
                    Diketahui P(Z=6,A=12), Q(Z=6,A=14), R(Z=7,A=14), S(Z=8,A=16). Manakah pasangan yang tepat?
                  </p>
                  {[
                    { id: 'correct_9', label: 'Isotop = P & Q; Isobar = Q & R; Isoton = Q & S' },
                    { id: 'w1', label: 'Isotop = Q & R; Isobar = P & Q; Isoton = R & S' },
                    { id: 'w2', label: 'Isotop = Q & S; Isobar = P & R; Isoton = P & Q' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBossChoice(opt.id)}
                      className={`block w-full rounded-lg border px-4 py-3 text-left text-xs cursor-pointer ${
                        bossChoice === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-800 bg-[#090E1A] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {moduleId === 10 && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-200">
                    Manakah ringkasan lengkap dan aman mengenai zat adiktif &amp; psikotropika?
                  </p>
                  {[
                    {
                      id: 'correct_10',
                      label:
                        'Zat adiktif menyebabkan ketergantungan; psikotropika memengaruhi sistem saraf pusat; penyalahgunaan merusak fisik/mental/sosial sehingga wajib diawasi dan dicegah lewat edukasi serta lingkungan sehat.',
                    },
                    {
                      id: 'w1',
                      label:
                        'Keduanya bebas dipakai tanpa resep dokter karena tidak memengaruhi sistem saraf pusat.',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBossChoice(opt.id)}
                      className={`block w-full rounded-lg border px-4 py-3 text-left text-xs cursor-pointer ${
                        bossChoice === opt.id
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-800 bg-[#090E1A] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleBossSubmit}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Kirim Jawaban Boss
              </button>
            </div>
          )}

          {bossFeedback && (
            <div
              className={`rounded-xl border p-4 text-xs ${
                bossFeedback.ok
                  ? 'border-lime-500/40 bg-lime-500/10 text-lime-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {bossFeedback.text}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
