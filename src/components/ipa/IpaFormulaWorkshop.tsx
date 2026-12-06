import { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, HelpCircle, Puzzle, RotateCcw, ShieldAlert } from 'lucide-react';
import { IPA_FORMULAS } from '../../data/ipaCurriculum';
import { soundFX } from '../../utils/audio';

interface IpaFormulaWorkshopProps {
  completedActivities: string[];
  onAwardFormulaXp: (activityId: string, xp: number, coins: number, achievementId?: string) => void;
}

const QUESTION_ADVISOR_CASES = [
  {
    id: 'qa1',
    question:
      'Kawat tembaga panjang 20 m, luas penampang 0,5 mm², dan hambat jenis 1,7 × 10⁻⁸ Ωm. Hitung hambatannya.',
    formulaId: 'f_resistance',
    why: 'Soal memberikan panjang (L), luas penampang (A dalam mm²), dan hambat jenis (ρ), serta menanyakan hambatan (R). Jangan lupa ubah 0,5 mm² → 0,5 × 10⁻⁶ m².',
  },
  {
    id: 'qa2',
    question: 'Alat listrik 220 V mengalirkan arus 2 A selama 5 menit. Berapa energi listriknya?',
    formulaId: 'f_energy_vit',
    why: 'Diketahui tegangan (V), arus (I), dan waktu (t). Karena hambatan tidak diketahui, gunakan W = V × I × t dengan waktu dalam detik (300 s).',
  },
  {
    id: 'qa3',
    question: 'Resistor 20 Ω dialiri arus 3 A selama 2 menit. Berapa energi kalor pada resistor?',
    formulaId: 'f_energy_resistor',
    why: 'Diketahui hambatan (R), arus (I), dan waktu (t) tanpa tegangan. Maka rumus paling langsung adalah W = I² × R × t.',
  },
  {
    id: 'qa4',
    question: 'Alat listrik melakukan usaha 36.000 J dalam 2 menit. Berapa dayanya?',
    formulaId: 'f_power_wt',
    why: 'Soal memberi total usaha/energi (W) dan selang waktu (t). Daya adalah laju usaha per detik: P = W / t.',
  },
  {
    id: 'qa5',
    question: 'Resistor 484 Ω dipasang pada sumber tegangan 220 V. Berapa dayanya?',
    formulaId: 'f_power_v2r',
    why: 'Hanya diketahui tegangan (V) dan hambatan (R). Gunakan P = V² / R sehingga tidak perlu mencari arus terlebih dahulu.',
  },
  {
    id: 'qa6',
    question: 'Setrika 440 W / 220 V dipakai 30 menit/hari selama 30 hari. Berapa kWh pemakaiannya?',
    formulaId: 'f_energy_kwh',
    why: 'Untuk energi listrik bulanan dalam kWh, ubah daya ke kW (÷1000) dan waktu ke jam (÷60), lalu gunakan E(kWh) = P(kW) × t(jam) × 30 hari.',
  },
  {
    id: 'qa7',
    question: 'Tentukan jumlah elektron pada Al³⁺ (Z = 13) dan O²⁻ (Z = 8).',
    formulaId: 'f_ion_electrons',
    why: 'Nomor atom Z = jumlah proton tetap. Untuk ion dengan muatan bertanda (+ atau −), jumlah elektron dihitung via e = Z − muatan ion.',
  },
];

export function IpaFormulaWorkshop({
  completedActivities,
  onAwardFormulaXp,
}: IpaFormulaWorkshopProps) {
  const [selectedId, setSelectedId] = useState(IPA_FORMULAS[0].id);
  const [advisorCaseId, setAdvisorCaseId] = useState(QUESTION_ADVISOR_CASES[0].id);
  const [builtTokens, setBuiltTokens] = useState<string[]>([]);
  const [builderStatus, setBuilderStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [masteredFormulaIds, setMasteredFormulaIds] = useState<string[]>(() =>
    IPA_FORMULAS.filter((f) => completedActivities.includes(`formula_${f.id}`)).map((f) => f.id)
  );

  const activeFormula = IPA_FORMULAS.find((f) => f.id === selectedId) || IPA_FORMULAS[0];
  const advisorCase =
    QUESTION_ADVISOR_CASES.find((c) => c.id === advisorCaseId) || QUESTION_ADVISOR_CASES[0];
  const advisorFormula = IPA_FORMULAS.find((f) => f.id === advisorCase.formulaId)!;

  // Deterministic tile pool for active formula builder
  const tokenPool = [...activeFormula.tokens, ...activeFormula.distractorTokens].sort();

  const handleSelectFormula = (id: string) => {
    soundFX.click();
    setSelectedId(id);
    setBuiltTokens([]);
    setBuilderStatus(null);
  };

  const handleCheckBuild = () => {
    const exactMatch =
      builtTokens.length === activeFormula.tokens.length &&
      builtTokens.every((t, idx) => t === activeFormula.tokens[idx]);

    if (exactMatch) {
      soundFX.success();
      const nextMastered = masteredFormulaIds.includes(activeFormula.id)
        ? masteredFormulaIds
        : [...masteredFormulaIds, activeFormula.id];
      setMasteredFormulaIds(nextMastered);
      const achId = nextMastered.length >= 10 ? 'ipa_formula_arch' : undefined;
      onAwardFormulaXp(`formula_${activeFormula.id}`, 25, 15, achId);
      setBuilderStatus({
        ok: true,
        msg: `Rumus ${activeFormula.equation} berhasil dirakit dengan tepat! (+25 XP)`,
      });
    } else {
      soundFX.error();
      setBuilderStatus({
        ok: false,
        msg: `Susunan belum tepat (${builtTokens.join(' ') || 'kosong'}). Periksa letak besaran, operator × / /, dan kuadrat jika ada.`,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Formula Learning System · Memahami Konsep, Bukan Sekadar Menghafal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            Workshop 10 Rumus Wajib IPA Kelas IX
          </h1>
        </div>
        <div className="font-mono text-xs text-slate-300 tabular-nums">
          Rumus Dirakit:{' '}
          <strong className="text-lime-400">
            {masteredFormulaIds.length}/{IPA_FORMULAS.length}
          </strong>
        </div>
      </div>

      {/* Main Split: 10 Formula Selector + Deep Inspector & Formula Builder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-2 lg:col-span-4">
          {IPA_FORMULAS.map((f, idx) => {
            const mastered = masteredFormulaIds.includes(f.id);
            const active = f.id === activeFormula.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleSelectFormula(f.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="font-mono text-xs text-cyan-400">
                    {idx + 1}. {f.equation}
                  </div>
                  <div className="truncate text-xs font-medium text-slate-200">{f.title}</div>
                </div>
                {mastered && <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />}
              </button>
            );
          })}
        </aside>

        <section className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs text-cyan-400">Modul {activeFormula.moduleId}</p>
              <h2 className="font-display text-xl font-bold text-slate-50">
                {activeFormula.title}
              </h2>
            </div>
            <div className="rounded-lg border border-cyan-500/30 bg-[#070B14] px-4 py-2 font-mono text-lg font-bold text-cyan-300">
              {activeFormula.equation}
            </div>
          </div>

          {/* Variables */}
          <div>
            <h3 className="text-xs font-semibold text-slate-300 mb-2">
              Definisi Variabel &amp; Satuan SI
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeFormula.variables.map((v) => (
                <div
                  key={v.symbol}
                  className="rounded-lg border border-slate-800 bg-[#090E1A] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-cyan-300">{v.symbol}</span>
                    <span className="font-mono text-[11px] text-lime-300">{v.unit}</span>
                  </div>
                  <p className="mt-1 text-slate-200">{v.name}</p>
                  {v.note && <p className="mt-0.5 text-[11px] text-amber-300">{v.note}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* When to use & Common Mistake */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4 text-xs">
              <p className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
                <BookOpen className="h-3.5 w-3.5" />
                Kapan Rumus Ini Digunakan?
              </p>
              <p className="mt-2 leading-relaxed text-slate-300">{activeFormula.whenToUse}</p>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-4 text-xs">
              <p className="inline-flex items-center gap-1.5 font-semibold text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Kesalahan Umum
              </p>
              <p className="mt-2 leading-relaxed text-rose-100/90">{activeFormula.commonMistake}</p>
            </div>
          </div>

          {/* Worked Example */}
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4 space-y-2 text-xs">
            <p className="font-semibold text-amber-300">Contoh Soal: {activeFormula.workedExample.question}</p>
            {activeFormula.workedExample.steps.map((s) => (
              <div key={s} className="font-mono text-slate-300">
                • {s}
              </div>
            ))}
            <div className="font-mono font-bold text-lime-300">
              Jawaban: {activeFormula.workedExample.answer}
            </div>
          </div>

          {/* Interactive Formula Builder */}
          <div className="rounded-xl border border-slate-700 bg-[#080D19] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                <Puzzle className="h-4 w-4" />
                Rakit Rumus Secara Interaktif
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setBuiltTokens([]);
                  setBuilderStatus(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Ulangi
              </button>
            </div>

            <div className="min-h-[44px] flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-slate-700 bg-[#0D1322] px-3 py-2 font-mono text-sm text-cyan-300">
              {builtTokens.length === 0 ? (
                <span className="text-xs text-slate-500">
                  Klik token di bawah berurutan untuk menyusun persamaan...
                </span>
              ) : (
                builtTokens.map((tok, i) => (
                  <button
                    key={`${tok}-${i}`}
                    type="button"
                    onClick={() => setBuiltTokens(builtTokens.filter((_, idx) => idx !== i))}
                    className="rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-200 hover:bg-rose-500/20 cursor-pointer"
                    title="Klik untuk menghapus token"
                  >
                    {tok}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {tokenPool.map((tok, i) => (
                <button
                  key={`${tok}-pool-${i}`}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setBuiltTokens([...builtTokens, tok]);
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0D1322] px-3 py-1.5 font-mono text-xs font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer"
                >
                  {tok}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCheckBuild}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Periksa Susunan Rumus (+25 XP)
            </button>

            {builderStatus && (
              <p className={`text-xs ${builderStatus.ok ? 'text-lime-300' : 'text-amber-300'}`}>
                {builderStatus.msg}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Formula Selector Advisor */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-lg font-bold text-slate-100">
            Penasihat Pemilihan Rumus (Pilih Soal → Lihat Alasannya)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-6">
            {QUESTION_ADVISOR_CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setAdvisorCaseId(c.id);
                }}
                className={`block w-full rounded-lg border p-3.5 text-left text-xs transition-colors cursor-pointer ${
                  advisorCaseId === c.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-slate-100'
                    : 'border-slate-800 bg-[#090E1A] text-slate-300 hover:border-slate-600'
                }`}
              >
                {c.question}
              </button>
            ))}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-cyan-500/30 bg-[#08101E] p-5 lg:col-span-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
                <HelpCircle className="h-4 w-4" />
                Rekomendasi Rumus Tepat
              </div>
              <div className="font-mono text-2xl font-bold text-white">
                {advisorFormula.equation}
              </div>
              <p className="text-xs font-semibold text-lime-300">{advisorFormula.title}</p>
              <p className="text-sm leading-relaxed text-slate-200">{advisorCase.why}</p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectFormula(advisorFormula.id)}
              className="mt-5 w-fit rounded-lg border border-cyan-400/50 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/15 cursor-pointer"
            >
              Pelajari Rumus Ini di Workshop ↑
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
