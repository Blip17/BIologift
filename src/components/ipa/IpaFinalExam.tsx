import { useState } from 'react';
import { Award, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { IPA_MODULES } from '../../data/ipaCurriculum';
import { IpaExamResultSummary, IpaModuleId, IpaTopicKey } from '../../types/ipa';
import { doesNumericMatch } from '../../utils/ipaEngine';
import { soundFX } from '../../utils/audio';

interface IpaFinalExamProps {
  onExamCompleted: (summary: IpaExamResultSummary) => void;
  onNavigateModule: (moduleId: IpaModuleId) => void;
}

interface ExamVariant {
  id: string;
  label: string;
  q1: { L: number; A_mm2: number; rhoStr: string; expected: number };
  q2: { V: number; I: number; min: number; expected: number };
  q3: { R: number; I: number; min: number; expected: number };
  q4: { W: number; min: number; expected: number };
  q5: { R: number; V: number; expected: number };
  q6: { P: number; V: number; min: number; days: number; expI: number; expJ: number; expDayKwh: number; expMonthKwh: number };
  q8: {
    ion1Name: string;
    ion1Z: number;
    exp1P: number;
    exp1E: number;
    ion2Name: string;
    ion2Z: number;
    exp2P: number;
    exp2E: number;
  };
}

const EXAM_VARIANTS: ExamVariant[] = [
  {
    id: 'orig',
    label: 'Paket Asli Presentasi (10 Soal Utama)',
    q1: { L: 20, A_mm2: 0.5, rhoStr: '1,7 × 10⁻⁸', expected: 0.68 },
    q2: { V: 220, I: 2, min: 5, expected: 132000 },
    q3: { R: 20, I: 3, min: 2, expected: 21600 },
    q4: { W: 36000, min: 2, expected: 300 },
    q5: { R: 484, V: 220, expected: 100 },
    q6: { P: 440, V: 220, min: 30, days: 30, expI: 2, expJ: 792000, expDayKwh: 0.22, expMonthKwh: 6.6 },
    q8: {
      ion1Name: 'Al³⁺',
      ion1Z: 13,
      exp1P: 13,
      exp1E: 10,
      ion2Name: 'O²⁻',
      ion2Z: 8,
      exp2P: 8,
      exp2E: 10,
    },
  },
  {
    id: 'var1',
    label: 'Variasi Angka Ujian (Retake B)',
    q1: { L: 10, A_mm2: 0.4, rhoStr: '2,8 × 10⁻⁸', expected: 0.7 },
    q2: { V: 110, I: 3, min: 4, expected: 79200 },
    q3: { R: 15, I: 4, min: 3, expected: 43200 },
    q4: { W: 54000, min: 3, expected: 300 },
    q5: { R: 121, V: 220, expected: 400 },
    q6: { P: 660, V: 220, min: 20, days: 30, expI: 3, expJ: 792000, expDayKwh: 0.22, expMonthKwh: 6.6 },
    q8: {
      ion1Name: 'Mg²⁺',
      ion1Z: 12,
      exp1P: 12,
      exp1E: 10,
      ion2Name: 'Cl⁻',
      ion2Z: 17,
      exp2P: 17,
      exp2E: 18,
    },
  },
];

interface SectionFeedback {
  sec: number;
  title: string;
  moduleId: IpaModuleId;
  topic: IpaTopicKey;
  earned: number;
  max: number;
  explanation: string;
}

function includesAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

export function IpaFinalExam({ onExamCompleted, onNavigateModule }: IpaFinalExamProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const v = EXAM_VARIANTS[variantIdx];

  // Section 1-5 numerical answers
  const [a1, setA1] = useState('');
  const [a2, setA2] = useState('');
  const [a3, setA3] = useState('');
  const [a4, setA4] = useState('');
  const [a5, setA5] = useState('');

  // Section 6 multi-step iron
  const [a6I, setA6I] = useState('');
  const [a6J, setA6J] = useState('');
  const [a6Day, setA6Day] = useState('');
  const [a6Month, setA6Month] = useState('');

  // Section 7 classification
  const [a7, setA7] = useState<Record<string, string>>({
    He: '',
    'O₂': '',
    'H₂O': '',
    'Na⁺': '',
    'Cl⁻': '',
  });

  // Section 8 proton & electron
  const [a8p1, setA8p1] = useState('');
  const [a8e1, setA8e1] = useState('');
  const [a8p2, setA8p2] = useState('');
  const [a8e2, setA8e2] = useState('');

  // Section 9 isotop/isobar/isoton
  const [a9Iso, setA9Iso] = useState('');
  const [a9Bar, setA9Bar] = useState('');
  const [a9Ton, setA9Ton] = useState('');

  // Section 10 short written answers a-e
  const [a10a, setA10a] = useState('');
  const [a10b, setA10b] = useState('');
  const [a10c, setA10c] = useState('');
  const [a10d, setA10d] = useState('');
  const [a10e, setA10e] = useState('');

  const [graded, setGraded] = useState<{
    summary: IpaExamResultSummary;
    details: SectionFeedback[];
  } | null>(null);

  const resetAllInputs = () => {
    setA1('');
    setA2('');
    setA3('');
    setA4('');
    setA5('');
    setA6I('');
    setA6J('');
    setA6Day('');
    setA6Month('');
    setA7({ He: '', 'O₂': '', 'H₂O': '', 'Na⁺': '', 'Cl⁻': '' });
    setA8p1('');
    setA8e1('');
    setA8p2('');
    setA8e2('');
    setA9Iso('');
    setA9Bar('');
    setA9Ton('');
    setA10a('');
    setA10b('');
    setA10c('');
    setA10d('');
    setA10e('');
    setGraded(null);
  };

  const handleSubmit = () => {
    const details: SectionFeedback[] = [];

    // Q1
    const q1Ok = doesNumericMatch(a1, v.q1.expected);
    details.push({
      sec: 1,
      title: 'Hambatan Kawat',
      moduleId: 1,
      topic: 'resistance',
      earned: q1Ok ? 10 : 0,
      max: 10,
      explanation: `Konversi A = ${v.q1.A_mm2} × 10⁻⁶ m². R = (${v.q1.rhoStr} × ${v.q1.L}) / (${v.q1.A_mm2} × 10⁻⁶) = ${v.q1.expected} Ω.`,
    });

    // Q2
    const q2Ok = doesNumericMatch(a2, v.q2.expected);
    details.push({
      sec: 2,
      title: 'Energi Listrik (V·I·t)',
      moduleId: 2,
      topic: 'energy_vit',
      earned: q2Ok ? 10 : 0,
      max: 10,
      explanation: `t = ${v.q2.min} × 60 = ${v.q2.min * 60} s. W = ${v.q2.V} × ${v.q2.I} × ${v.q2.min * 60} = ${v.q2.expected.toLocaleString('id-ID')} J.`,
    });

    // Q3
    const q3Ok = doesNumericMatch(a3, v.q3.expected);
    details.push({
      sec: 3,
      title: 'Energi pada Resistor (I²Rt)',
      moduleId: 3,
      topic: 'energy_resistor',
      earned: q3Ok ? 10 : 0,
      max: 10,
      explanation: `t = ${v.q3.min * 60} s. W = ${v.q3.I}² × ${v.q3.R} × ${v.q3.min * 60} = ${v.q3.expected.toLocaleString('id-ID')} J.`,
    });

    // Q4
    const q4Ok = doesNumericMatch(a4, v.q4.expected);
    details.push({
      sec: 4,
      title: 'Daya dari Usaha & Waktu',
      moduleId: 4,
      topic: 'power_wt',
      earned: q4Ok ? 10 : 0,
      max: 10,
      explanation: `t = ${v.q4.min * 60} s. P = ${v.q4.W.toLocaleString('id-ID')} / ${v.q4.min * 60} = ${v.q4.expected} W.`,
    });

    // Q5
    const q5Ok = doesNumericMatch(a5, v.q5.expected);
    details.push({
      sec: 5,
      title: 'Daya dari Tegangan & Hambatan',
      moduleId: 5,
      topic: 'power_v2r',
      earned: q5Ok ? 10 : 0,
      max: 10,
      explanation: `P = V² / R = ${v.q5.V}² / ${v.q5.R} = ${v.q5.expected} W.`,
    });

    // Q6
    let q6Score = 0;
    if (doesNumericMatch(a6I, v.q6.expI)) q6Score += 3;
    if (doesNumericMatch(a6J, v.q6.expJ)) q6Score += 3;
    if (doesNumericMatch(a6Day, v.q6.expDayKwh)) q6Score += 2;
    if (doesNumericMatch(a6Month, v.q6.expMonthKwh)) q6Score += 2;
    details.push({
      sec: 6,
      title: 'Penerapan Listrik pada Setrika',
      moduleId: 6,
      topic: 'appliance_iron',
      earned: q6Score,
      max: 10,
      explanation: `a) I = ${v.q6.P}/${v.q6.V} = ${v.q6.expI} A; b) W = ${v.q6.P} × ${v.q6.min * 60} = ${v.q6.expJ.toLocaleString('id-ID')} J; c) Harian = ${v.q6.expDayKwh} kWh, ${v.q6.days} hari = ${v.q6.expMonthKwh} kWh.`,
    });

    // Q7
    const exp7: Record<string, string> = {
      He: 'Atom',
      'O₂': 'Molekul',
      'H₂O': 'Molekul',
      'Na⁺': 'Ion',
      'Cl⁻': 'Ion',
    };
    const q7Right = Object.keys(exp7).filter((k) => a7[k] === exp7[k]).length;
    details.push({
      sec: 7,
      title: 'Atom, Molekul, dan Ion',
      moduleId: 7,
      topic: 'atom_mol_ion',
      earned: q7Right * 2,
      max: 10,
      explanation: 'He = Atom; O₂ & H₂O = Molekul; Na⁺ & Cl⁻ = Ion.',
    });

    // Q8
    let q8Score = 0;
    if (Number(a8p1) === v.q8.exp1P) q8Score += 2.5;
    if (Number(a8e1) === v.q8.exp1E) q8Score += 2.5;
    if (Number(a8p2) === v.q8.exp2P) q8Score += 2.5;
    if (Number(a8e2) === v.q8.exp2E) q8Score += 2.5;
    details.push({
      sec: 8,
      title: 'Proton & Elektron pada Ion',
      moduleId: 8,
      topic: 'ion_protons_electrons',
      earned: Math.round(q8Score),
      max: 10,
      explanation: `${v.q8.ion1Name} (Z=${v.q8.ion1Z}) → ${v.q8.exp1P} proton, ${v.q8.exp1E} elektron; ${v.q8.ion2Name} (Z=${v.q8.ion2Z}) → ${v.q8.exp2P} proton, ${v.q8.exp2E} elektron.`,
    });

    // Q9
    let q9Score = 0;
    if (a9Iso === 'P-Q') q9Score += 4;
    if (a9Bar === 'Q-R') q9Score += 3;
    if (a9Ton === 'Q-S') q9Score += 3;
    details.push({
      sec: 9,
      title: 'Isotop, Isobar, dan Isoton',
      moduleId: 9,
      topic: 'isotop_isobar_isoton',
      earned: q9Score,
      max: 10,
      explanation: 'N(P)=6, N(Q)=8, N(R)=7, N(S)=8 → Isotop: P dan Q (Z=6); Isobar: Q dan R (A=14); Isoton: Q dan S (N=8).',
    });

    // Q10
    let q10Score = 0;
    if (includesAny(a10a, ['ketergantungan', 'adiksi', 'kecanduan', 'candu'])) q10Score += 2;
    if (includesAny(a10b, ['saraf', 'mental', 'perilaku', 'psikologis'])) q10Score += 2;
    if (includesAny(a10c, ['kesehatan', 'fisik', 'mental', 'sosial', 'keluarga', 'sekolah', 'belajar', 'kecanduan', 'ketergantungan', 'rusak'])) q10Score += 2;
    if (includesAny(a10d, ['bahaya', 'penyalahgunaan', 'medis', 'resep', 'kecanduan', 'hukum', 'aman', 'kerusakan'])) q10Score += 2;
    if (includesAny(a10e, ['edukasi', 'lingkungan', 'tolak', 'menolak', 'keluarga', 'olahraga', 'guru', 'dokter', 'orang tua', 'positif'])) q10Score += 2;
    details.push({
      sec: 10,
      title: 'Zat Adiktif & Psikotropika',
      moduleId: 10,
      topic: 'addictive_psychotropic',
      earned: q10Score,
      max: 10,
      explanation:
        'a) Zat adiktif memicu ketergantungan; b) Psikotropika memengaruhi sistem saraf pusat & aktivitas mental/perilaku; c) Dampak: gangguan kesehatan fisik/mental, ketergantungan, masalah sosial/keluarga; d) Pengawasan medis & hukum mencegah penyalahgunaan berbahaya; e) Pencegahan: edukasi, lingkungan sehat, serta dukungan orang tua/guru/tenaga medis.',
    });

    const totalScore = details.reduce((acc, d) => acc + d.earned, 0);
    const maxScore = details.reduce((acc, d) => acc + d.max, 0);
    const percentage = Math.round((totalScore / maxScore) * 100);
    const sectionScores: IpaExamResultSummary['sectionScores'] = {};
    details.forEach((d) => {
      sectionScores[d.sec] = { earned: d.earned, max: d.max, topic: d.topic };
    });

    const summary: IpaExamResultSummary = {
      id: `ipa_exam_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      totalScore,
      maxScore,
      percentage,
      mastered: percentage >= 80,
      variantLabel: v.label,
      sectionScores,
    };

    if (percentage >= 80) soundFX.levelUp();
    else soundFX.success();

    setGraded({ summary, details });
    onExamCompleted(summary);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Simulasi Ujian Akhir IPA Kelas IX · 10 Bagian Lengkap
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            {v.label}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.click();
            setVariantIdx((prev) => (prev + 1) % EXAM_VARIANTS.length);
            resetAllInputs();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1322] px-3.5 py-2 text-xs font-medium text-cyan-300 hover:border-cyan-400 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Ganti Paket / Retake Variasi Angka
        </button>
      </div>

      {graded && (
        <div className="rounded-xl border border-cyan-500/40 bg-[#0D1322] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-amber-400" />
              <div>
                <p className="text-xs text-slate-400">Hasil Penilaian Otomatis ({v.label})</p>
                <p className="font-display text-2xl font-bold text-slate-50">
                  Skor {graded.summary.totalScore}/{graded.summary.maxScore} ({graded.summary.percentage}%)
                </p>
              </div>
            </div>
            <span
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                graded.summary.mastered
                  ? 'border-lime-500/40 bg-lime-500/15 text-lime-300'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              }`}
            >
              {graded.summary.mastered ? 'Status: Mastery Terpenuhi' : 'Status: Perlu Revisi Modul'}
            </span>
          </div>

          <div className="space-y-3">
            {graded.details.map((d) => {
              const perfect = d.earned === d.max;
              return (
                <div
                  key={d.sec}
                  className={`rounded-lg border p-4 text-xs ${
                    perfect
                      ? 'border-lime-500/30 bg-lime-500/5'
                      : 'border-rose-500/30 bg-rose-500/5'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                      {perfect ? (
                        <CheckCircle2 className="h-4 w-4 text-lime-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" />
                      )}
                      Bagian {d.sec}: {d.title}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono tabular-nums text-slate-300">
                        {d.earned}/{d.max}
                      </span>
                      {!perfect && (
                        <button
                          type="button"
                          onClick={() => onNavigateModule(d.moduleId)}
                          className="text-cyan-300 underline hover:text-cyan-200 cursor-pointer"
                        >
                          Revisi {IPA_MODULES[d.moduleId - 1].code}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-slate-300">{d.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 10 Exam Sections */}
      <div className="space-y-5">
        {/* 1 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-2">
          <h2 className="font-display text-sm font-bold text-cyan-300">1. Hambatan Kawat Tembaga</h2>
          <p className="text-xs text-slate-300">
            Sebuah kawat memiliki panjang {v.q1.L} m, luas penampang {v.q1.A_mm2} mm², dan hambat jenis {v.q1.rhoStr} Ωm. Hitung hambatannya (Ω)!
          </p>
          <input
            type="text"
            value={a1}
            onChange={(e) => setA1(e.target.value)}
            placeholder="Contoh: 0,68 Ω"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
          />
        </section>

        {/* 2 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-2">
          <h2 className="font-display text-sm font-bold text-cyan-300">2. Energi Listrik (V × I × t)</h2>
          <p className="text-xs text-slate-300">
            Alat listrik bekerja pada tegangan {v.q2.V} V dan kuat arus {v.q2.I} A selama {v.q2.min} menit. Hitung energi listrik yang dikonsumsi (Joule)!
          </p>
          <input
            type="text"
            value={a2}
            onChange={(e) => setA2(e.target.value)}
            placeholder="Contoh: 132000 J"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
          />
        </section>

        {/* 3 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-2">
          <h2 className="font-display text-sm font-bold text-cyan-300">3. Energi Listrik pada Resistor</h2>
          <p className="text-xs text-slate-300">
            Sebuah resistor {v.q3.R} Ω dialiri arus {v.q3.I} A selama {v.q3.min} menit. Hitung energi listrik yang digunakan (Joule)!
          </p>
          <input
            type="text"
            value={a3}
            onChange={(e) => setA3(e.target.value)}
            placeholder="Contoh: 21600 J"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
          />
        </section>

        {/* 4 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-2">
          <h2 className="font-display text-sm font-bold text-cyan-300">4. Daya dari Usaha &amp; Waktu</h2>
          <p className="text-xs text-slate-300">
            Suatu alat listrik melakukan usaha {v.q4.W.toLocaleString('id-ID')} J dalam waktu {v.q4.min} menit. Hitung dayanya (Watt)!
          </p>
          <input
            type="text"
            value={a4}
            onChange={(e) => setA4(e.target.value)}
            placeholder="Contoh: 300 W"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
          />
        </section>

        {/* 5 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-2">
          <h2 className="font-display text-sm font-bold text-cyan-300">5. Daya dari Tegangan &amp; Hambatan</h2>
          <p className="text-xs text-slate-300">
            Resistor {v.q5.R} Ω dipasang pada sumber tegangan {v.q5.V} V. Hitung daya listriknya (Watt)!
          </p>
          <input
            type="text"
            value={a5}
            onChange={(e) => setA5(e.target.value)}
            placeholder="Contoh: 100 W"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
          />
        </section>

        {/* 6 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-cyan-300">6. Penerapan Listrik pada Setrika</h2>
          <p className="text-xs text-slate-300">
            Sebuah setrika listrik memiliki daya {v.q6.P} W, tegangan {v.q6.V} V, dan digunakan {v.q6.min} menit per hari. Hitung:
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={a6I}
              onChange={(e) => setA6I(e.target.value)}
              placeholder="a. Kuat arus (A)"
              className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
            />
            <input
              type="text"
              value={a6J}
              onChange={(e) => setA6J(e.target.value)}
              placeholder="b. Energi/hari (J)"
              className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
            />
            <input
              type="text"
              value={a6Day}
              onChange={(e) => setA6Day(e.target.value)}
              placeholder="c1. Harian (kWh)"
              className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
            />
            <input
              type="text"
              value={a6Month}
              onChange={(e) => setA6Month(e.target.value)}
              placeholder={`c2. ${v.q6.days} hari (kWh)`}
              className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
            />
          </div>
        </section>

        {/* 7 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-cyan-300">7. Klasifikasi Atom, Molekul, dan Ion</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.keys(a7).map((sym) => (
              <div key={sym} className="space-y-1">
                <label className="block font-mono text-xs font-bold text-slate-200">{sym}</label>
                <select
                  value={a7[sym]}
                  onChange={(e) => setA7({ ...a7, [sym]: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-2.5 py-2 text-xs text-slate-100"
                >
                  <option value="">-- Pilih --</option>
                  <option value="Atom">Atom</option>
                  <option value="Molekul">Molekul</option>
                  <option value="Ion">Ion</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* 8 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-cyan-300">8. Proton dan Elektron pada Ion</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs text-slate-200">
                {v.q8.ion1Name} (Nomor atom Z = {v.q8.ion1Z})
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={a8p1}
                  onChange={(e) => setA8p1(e.target.value)}
                  placeholder="Proton"
                  className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
                <input
                  type="number"
                  value={a8e1}
                  onChange={(e) => setA8e1(e.target.value)}
                  placeholder="Elektron"
                  className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-slate-200">
                {v.q8.ion2Name} (Nomor atom Z = {v.q8.ion2Z})
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={a8p2}
                  onChange={(e) => setA8p2(e.target.value)}
                  placeholder="Proton"
                  className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
                <input
                  type="number"
                  value={a8e2}
                  onChange={(e) => setA8e2(e.target.value)}
                  placeholder="Elektron"
                  className="rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 9 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-cyan-300">9. Isotop, Isobar, dan Isoton</h2>
          <p className="font-mono text-xs text-slate-300">
            P (Z=6, A=12) · Q (Z=6, A=14) · R (Z=7, A=14) · S (Z=8, A=16)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: 'Isotop', val: a9Iso, setVal: setA9Iso },
              { label: 'Isobar', val: a9Bar, setVal: setA9Bar },
              { label: 'Isoton', val: a9Ton, setVal: setA9Ton },
            ].map((row) => (
              <div key={row.label}>
                <label className="block text-xs text-slate-300 mb-1">{row.label}:</label>
                <select
                  value={row.val}
                  onChange={(e) => row.setVal(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">-- Pilih Pasangan --</option>
                  <option value="P-Q">P dan Q</option>
                  <option value="Q-R">Q dan R</option>
                  <option value="Q-S">Q dan S</option>
                  <option value="P-R">P dan R</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* 10 */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-cyan-300">
            10. Zat Adiktif &amp; Psikotropika (Uraian Singkat a–e)
          </h2>
          <p className="rounded-lg border border-slate-800 bg-[#090E1A] p-3 text-xs leading-relaxed text-slate-300">
            Bacaan: Zat adiktif dapat menimbulkan ketergantungan bagi penggunanya, sedangkan psikotropika bekerja memengaruhi sistem saraf pusat serta mengubah aktivitas mental dan perilaku. Penyalahgunaan tanpa pengawasan medis dan hukum dapat merusak kesehatan fisik, mental, kehidupan sosial, serta prestasi belajar, sehingga edukasi dan lingkungan sehat sangat penting sebagai pencegahan.
          </p>
          <div className="space-y-2.5">
            <input
              type="text"
              value={a10a}
              onChange={(e) => setA10a(e.target.value)}
              placeholder="a. Apa itu zat adiktif?"
              className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
            />
            <input
              type="text"
              value={a10b}
              onChange={(e) => setA10b(e.target.value)}
              placeholder="b. Apa itu psikotropika?"
              className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
            />
            <input
              type="text"
              value={a10c}
              onChange={(e) => setA10c(e.target.value)}
              placeholder="c. Sebutkan dua dampak penyalahgunaannya!"
              className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
            />
            <input
              type="text"
              value={a10d}
              onChange={(e) => setA10d(e.target.value)}
              placeholder="d. Mengapa penggunaannya harus diawasi?"
              className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
            />
            <input
              type="text"
              value={a10e}
              onChange={(e) => setA10e(e.target.value)}
              placeholder="e. Sebutkan satu upaya pencegahan!"
              className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
            />
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-lg bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          Kumpulkan &amp; Nilai Ujian IPA (10 Bagian)
        </button>
      </div>
    </div>
  );
}
