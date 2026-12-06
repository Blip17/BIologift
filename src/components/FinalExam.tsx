import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from 'lucide-react';
import { TOPIC_LABELS } from '../data/achievements';
import { ExamResultSummary, TopicKey } from '../types/game';
import {
  calculateExpectedOffspring,
  computeDihybridCross,
  computeMonohybridCross,
} from '../utils/geneticsEngine';
import { soundFX } from '../utils/audio';

interface FinalExamProps {
  onExamCompleted: (summary: ExamResultSummary) => void;
  onNavigateZone: (zoneNum: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => void;
}

interface ExamSeed {
  watermelonN: number;
  rabbitN: number;
  catN: number;
  guineaN: number;
  variationIndex: number;
}

function createSeed(): ExamSeed {
  const wChoices = [60, 80, 100];
  const rChoices = [16, 24, 32];
  const cChoices = [12, 16, 20];
  const gChoices = [8, 16];
  return {
    watermelonN: wChoices[Math.floor(Math.random() * wChoices.length)],
    rabbitN: rChoices[Math.floor(Math.random() * rChoices.length)],
    catN: cChoices[Math.floor(Math.random() * cChoices.length)],
    guineaN: gChoices[Math.floor(Math.random() * gChoices.length)],
    variationIndex: Math.floor(Math.random() * 2),
  };
}

export function FinalExam({ onExamCompleted, onNavigateZone }: FinalExamProps) {
  const [seed, setSeed] = useState<ExamSeed>(() => ({
    watermelonN: 60,
    rabbitN: 16,
    catN: 16,
    guineaN: 8,
    variationIndex: 0,
  }));

  // Answers across all 10 major exam sections (never revealed before submit!)
  const [s1Term1, setS1Term1] = useState('');
  const [s1Term2, setS1Term2] = useState('');
  const [s2F1, setS2F1] = useState('');
  const [s2Ratio, setS2Ratio] = useState('');
  const [s2Count, setS2Count] = useState('');
  const [s3Ratio, setS3Ratio] = useState('');
  const [s3WhiteCount, setS3WhiteCount] = useState('');
  const [s4Gametes, setS4Gametes] = useState('');
  const [s4Ratio, setS4Ratio] = useState('');
  const [s4Count, setS4Count] = useState('');
  const [s5Ratio, setS5Ratio] = useState('');
  const [s5Expected, setS5Expected] = useState('');
  const [s5Explain, setS5Explain] = useState('');
  const [s6Def, setS6Def] = useState('');
  const [s6FoodEx, setS6FoodEx] = useState('');
  const [s7Stages, setS7Stages] = useState('');
  const [s7Bt, setS7Bt] = useState('');
  const [s7Panca, setS7Panca] = useState('');
  const [s8Tempe, setS8Tempe] = useState('');
  const [s8Nata, setS8Nata] = useState('');
  const [s8Insulin, setS8Insulin] = useState('');
  const [s9IuiSite, setS9IuiSite] = useState('');
  const [s10IvfOrder, setS10IvfOrder] = useState('');
  const [s10Diff, setS10Diff] = useState('');

  const [submittedReport, setSubmittedReport] = useState<{
    totalEarned: number;
    totalMax: number;
    pct: number;
    mastered: boolean;
    details: {
      section: number;
      title: string;
      topic: TopicKey;
      earned: number;
      max: number;
      isCorrect: boolean;
      explanation: string;
      zoneId: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
    }[];
  } | null>(null);

  // Dynamically computed reference crosses for exact grading
  const expectedAnswers = useMemo(() => {
    const monoCross = computeMonohybridCross('Mm', 'Mm', 'complete', {
      dominantAllele: 'M',
      recessiveAllele: 'm',
      dominantLabel: 'Bulat',
      recessiveLabel: 'Lonjong',
    });
    const rabbitCross = computeMonohybridCross('Rr', 'Rr', 'incomplete', {
      dominantAllele: 'R',
      recessiveAllele: 'r',
      dominantLabel: 'Hitam',
      recessiveLabel: 'Putih',
      intermediateLabel: 'Intermediet',
    });
    const catCross = computeDihybridCross(
      'HhBb',
      'HHbb',
      { dominantAllele: 'H', recessiveAllele: 'h', dominantLabel: 'Hitam', recessiveLabel: 'Putih' },
      { dominantAllele: 'B', recessiveAllele: 'b', dominantLabel: 'Besar', recessiveLabel: 'Kecil' }
    );
    const gpCross = computeDihybridCross(
      'AaBb',
      'AaBb',
      { dominantAllele: 'A', recessiveAllele: 'a', dominantLabel: 'Cokelat', recessiveLabel: 'Putih' },
      { dominantAllele: 'B', recessiveAllele: 'b', dominantLabel: 'Pendek', recessiveLabel: 'Panjang' }
    );

    return {
      s2MmCount: calculateExpectedOffspring(
        seed.watermelonN,
        monoCross.genotypeCounts['mm'] || 1,
        monoCross.totalCells
      ),
      s3rrCount: calculateExpectedOffspring(
        seed.rabbitN,
        rabbitCross.genotypeCounts['rr'] || 1,
        rabbitCross.totalCells
      ),
      s4EachCount: calculateExpectedOffspring(
        seed.catN,
        catCross.genotypeCounts['HHbb'] || 1,
        catCross.totalCells
      ),
      s5AabbExpected: calculateExpectedOffspring(
        seed.guineaN,
        gpCross.genotypeCounts['aabb'] || 1,
        gpCross.totalCells
      ),
    };
  }, [seed]);

  const handleSubmitExam = () => {
    const details = [
      {
        section: 1,
        title: '1. Definisi Istilah Genetika',
        topic: 'terminology' as TopicKey,
        max: 2,
        earned: (s1Term1 === 'Induk yang disilangkan' ? 1 : 0) + (s1Term2 === 'Sepasang alel yang sama (AA atau aa)' ? 1 : 0),
        explanation: 'Parental (P) = induk yang disilangkan; Homozigot = sepasang alel sama (AA dominan, aa resesif).',
        zoneId: 1 as const,
      },
      {
        section: 2,
        title: '2. Persilangan Monohibrid Semangka',
        topic: 'monohybrid' as TopicKey,
        max: 3,
        earned:
          (s2F1.trim() === 'Mm' ? 1 : 0) +
          (['1MM:2Mm:1mm', '1:2:1'].includes(s2Ratio.replace(/\s+/g, '')) ? 1 : 0) +
          (Number(s2Count) === expectedAnswers.s2MmCount ? 1 : 0),
        explanation: `mm × MM -> F1 100% Mm. Mm × Mm -> rasio genotipe 1 MM : 2 Mm : 1 mm. Jumlah mm = 1/4 × ${seed.watermelonN} = ${expectedAnswers.s2MmCount}.`,
        zoneId: 2 as const,
      },
      {
        section: 3,
        title: '3. Persilangan Intermediet Kelinci',
        topic: 'intermediate' as TopicKey,
        max: 2,
        earned:
          (s3Ratio === '1 hitam : 2 intermediet : 1 putih' ? 1 : 0) +
          (Number(s3WhiteCount) === expectedAnswers.s3rrCount ? 1 : 0),
        explanation: `Pada intermediet Rr × Rr, rasio fenotipe 1 hitam : 2 intermediet : 1 putih. Kelinci putih (rr) = 1/4 × ${seed.rabbitN} = ${expectedAnswers.s3rrCount}.`,
        zoneId: 3 as const,
      },
      {
        section: 4,
        title: '4. Backcross Dihibrid Kucing (HhBb × HHbb)',
        topic: 'dihybrid_backcross' as TopicKey,
        max: 3,
        earned:
          (s4Gametes === 'HB, Hb, hB, hb × Hb' ? 1 : 0) +
          (s4Ratio === '1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb' ? 1 : 0) +
          (Number(s4Count) === expectedAnswers.s4EachCount ? 1 : 0),
        explanation: `HhBb membentuk 4 gamet (HB, Hb, hB, hb) dan HHbb membentuk Hb. Rasio 1:1:1:1, masing-masing ${seed.catN}/4 = ${expectedAnswers.s4EachCount}.`,
        zoneId: 4 as const,
      },
      {
        section: 5,
        title: '5. Persilangan Dihibrid Marmot (AaBb × AaBb)',
        topic: 'dihybrid_advanced' as TopicKey,
        max: 3,
        earned:
          (s5Ratio === '9 : 3 : 3 : 1' ? 1 : 0) +
          (Number(s5Expected.trim().replace(',', '.')) === expectedAnswers.s5AabbExpected ? 1 : 0) +
          (s5Explain === 'stat_value' ? 1 : 0),
        explanation: `Rasio fenotipe 9:3:3:1. Peluang putih rambut panjang (aabb) = 1/16. Untuk ${seed.guineaN} keturunan, nilai harapannya = ${expectedAnswers.s5AabbExpected}. Nilai 0,5 adalah rata-rata harapan statistik, bukan setengah ekor marmot secara harfiah.`,
        zoneId: 5 as const,
      },
      {
        section: 6,
        title: '6. Pengertian & Contoh Bioteknologi',
        topic: 'biotech_intro' as TopicKey,
        max: 2,
        earned:
          (s6Def === 'bio_def' ? 1 : 0) +
          (s6FoodEx === 'Tempe, yogurt, keju, roti, kecap' ? 1 : 0),
        explanation: 'Bioteknologi memanfaatkan makhluk hidup/sel/proses biologis untuk menghasilkan produk berguna; contoh pangan: tempe, yogurt, keju, roti, kecap.',
        zoneId: 6 as const,
      },
      {
        section: 7,
        title: '7. Kultur Jaringan, Bt & Panca Usaha Tani',
        topic: 'tissue_agriculture' as TopicKey,
        max: 3,
        earned:
          (s7Stages === 'Eksplan -> Sterilisasi -> Media steril -> Multiplikasi & aklimatisasi' ? 1 : 0) +
          (s7Bt === 'bt_digest' ? 1 : 0) +
          (s7Panca === '5_prinsip' ? 1 : 0),
        explanation: 'Kultur jaringan memanfaatkan totipotensi dalam kondisi steril; Bacillus thuringiensis menghasilkan protein insektisida yang mengganggu pencernaan larva; Panca Usaha Tani terdiri dari 5 prinsip budidaya.',
        zoneId: 7 as const,
      },
      {
        section: 8,
        title: '8. Tabel Produk Bioteknologi Konvensional & Modern',
        topic: 'biotech_products' as TopicKey,
        max: 3,
        earned:
          (s8Tempe === 'Rhizopus oligosporus' ? 1 : 0) +
          (s8Nata === 'Komagataeibacter xylinus (Acetobacter xylinum)' ? 1 : 0) +
          (s8Insulin === 'Escherichia coli atau ragi rekayasa genetika' ? 1 : 0),
        explanation: 'Tempe = Rhizopus oligosporus; Nata de coco = Komagataeibacter xylinus (Acetobacter xylinum); Insulin = E. coli atau ragi rekayasa.',
        zoneId: 6 as const,
      },
      {
        section: 9,
        title: '9. Inseminasi Buatan (IUI)',
        topic: 'repro_iui_ivf' as TopicKey,
        max: 1,
        earned: s9IuiSite === 'inside_uterus' ? 1 : 0,
        explanation: 'Pada IUI, sperma yang telah disiapkan ditempatkan langsung ke dalam rahim menjelang ovulasi dan pembuahan terjadi di dalam tubuh.',
        zoneId: 8 as const,
      },
      {
        section: 10,
        title: '10. Bayi Tabung (IVF) & Perbedaannya dengan IUI',
        topic: 'repro_iui_ivf' as TopicKey,
        max: 2,
        earned:
          (s10IvfOrder === 'Stimulasi ovarium -> Pengambilan ovum -> Fertilisasi lab -> Perkembangan embrio -> Transfer embrio' ? 1 : 0) +
          (s10Diff === 'ivf_outside' ? 1 : 0),
        explanation: 'IVF membutuhkan tahap fertilisasi di laboratorium (di luar tubuh) lalu transfer embrio, sedangkan IUI tanpa tahap fertilisasi di lab (terjadi di dalam tubuh).',
        zoneId: 8 as const,
      },
    ].map((d) => ({ ...d, isCorrect: d.earned === d.max }));

    const totalEarned = details.reduce((acc, d) => acc + d.earned, 0);
    const totalMax = details.reduce((acc, d) => acc + d.max, 0);
    const pct = Math.round((totalEarned / totalMax) * 100);
    const mastered = pct >= 80;

    if (mastered) {
      soundFX.levelUp();
    } else {
      soundFX.success();
    }

    setSubmittedReport({ totalEarned, totalMax, pct, mastered, details });

    const sectionScores: ExamResultSummary['sectionScores'] = {};
    details.forEach((d) => {
      sectionScores[d.section] = { earned: d.earned, max: d.max, topic: d.topic };
    });

    onExamCompleted({
      id: `exam_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      totalScore: totalEarned,
      maxScore: totalMax,
      percentage: pct,
      mastered,
      sectionScores,
    });
  };

  const retakeWithVariations = () => {
    soundFX.click();
    setSeed(createSeed());
    setSubmittedReport(null);
    setS1Term1('');
    setS1Term2('');
    setS2F1('');
    setS2Ratio('');
    setS2Count('');
    setS3Ratio('');
    setS3WhiteCount('');
    setS4Gametes('');
    setS4Ratio('');
    setS4Count('');
    setS5Ratio('');
    setS5Expected('');
    setS5Explain('');
    setS6Def('');
    setS6FoodEx('');
    setS7Stages('');
    setS7Bt('');
    setS7Panca('');
    setS8Tempe('');
    setS8Nata('');
    setS8Insulin('');
    setS9IuiSite('');
    setS10IvfOrder('');
    setS10Diff('');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Ujian Akhir Semester Biologi Kelas 9 Semester 1 (2026/2027)
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            10-Section Comprehensive Final Exam Simulation
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Answers remain hidden until final submission. Complete all 10 sections below.
          </p>
        </div>

        <button
          type="button"
          onClick={retakeWithVariations}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> New Exam Variation
        </button>
      </div>

      {submittedReport ? (
        <div className="space-y-6">
          {/* Exam Summary Banner */}
          <div className="rounded-xl border border-slate-700 bg-[#0D1322] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-cyan-400">Examination Diagnostic Report</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
                  Score: {submittedReport.totalEarned} / {submittedReport.totalMax} ({submittedReport.pct}%)
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  {submittedReport.mastered
                    ? 'Mastery Achieved! You are ready for UAS Biologi Kelas 9.'
                    : 'Keep revising the flagged topics below to reach ≥80% mastery.'}
                </p>
              </div>
              <button
                type="button"
                onClick={retakeWithVariations}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Retake Exam (New Numbers)
              </button>
            </div>
          </div>

          {/* Section Breakdown */}
          <div className="space-y-3">
            {submittedReport.details.map((d) => (
              <div
                key={d.section}
                className={`rounded-xl border p-5 ${
                  d.isCorrect
                    ? 'border-lime-500/35 bg-[#0C1724]'
                    : 'border-rose-500/40 bg-[#19101B]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {d.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-lime-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400" />
                    )}
                    <h3 className="font-display text-sm font-bold text-slate-100">{d.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono text-slate-300 tabular-nums">
                      {d.earned}/{d.max} pts · {TOPIC_LABELS[d.topic]}
                    </span>
                    {!d.isCorrect && (
                      <button
                        type="button"
                        onClick={() => onNavigateZone(d.zoneId)}
                        className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                      >
                        Revise Zone {d.zoneId}
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{d.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* SECTION 1 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-cyan-300">
              Section 1 · Definitions of Genetic Terminology
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">1a. Pengertian Parental (P):</label>
                <select
                  value={s1Term1}
                  onChange={(e) => setS1Term1(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose definition...</option>
                  <option value="Induk yang disilangkan">Induk yang disilangkan</option>
                  <option value="Keturunan hasil persilangan">Keturunan hasil persilangan</option>
                  <option value="Sel kelamin pembawa satu alel">Sel kelamin pembawa satu alel</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">1b. Pengertian Homozigot:</label>
                <select
                  value={s1Term2}
                  onChange={(e) => setS1Term2(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose definition...</option>
                  <option value="Sepasang alel yang sama (AA atau aa)">Sepasang alel yang sama (AA atau aa)</option>
                  <option value="Sepasang alel berbeda (Aa)">Sepasang alel berbeda (Aa)</option>
                  <option value="Sifat yang tampak dari luar">Sifat yang tampak dari luar</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 2 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-cyan-300">
              Section 2 · Watermelon Monohybrid Cross ({seed.watermelonN} F2 Offspring)
            </h2>
            <p className="text-xs text-slate-300">
              Semangka lonjong (mm) disilangkan dengan semangka bulat (MM). F1 disilangkan sesamanya dan menghasilkan {seed.watermelonN} keturunan.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">2a. Genotipe F1:</label>
                <input
                  type="text"
                  value={s2F1}
                  onChange={(e) => setS2F1(e.target.value)}
                  placeholder="e.g. Mm"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">2b. Rasio genotipe F2:</label>
                <input
                  type="text"
                  value={s2Ratio}
                  onChange={(e) => setS2Ratio(e.target.value)}
                  placeholder="1 MM : 2 Mm : 1 mm"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">2c. Jumlah keturunan mm:</label>
                <input
                  type="number"
                  value={s2Count}
                  onChange={(e) => setS2Count(e.target.value)}
                  placeholder="Angka"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>
          </section>

          {/* SECTION 3 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-cyan-300">
              Section 3 · Rabbit Intermediate Cross ({seed.rabbitN} F2 Offspring)
            </h2>
            <p className="text-xs text-slate-300">
              Kelinci hitam (RR) disilangkan dengan kelinci putih (rr) secara intermediet. F1 (Rr) disilangkan sesamanya menghasilkan {seed.rabbitN} anak.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">3a. Rasio fenotipe F2:</label>
                <select
                  value={s3Ratio}
                  onChange={(e) => setS3Ratio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose phenotype ratio...</option>
                  <option value="1 hitam : 2 intermediet : 1 putih">1 hitam : 2 intermediet : 1 putih</option>
                  <option value="3 hitam : 1 putih">3 hitam : 1 putih</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">3b. Jumlah kelinci putih (rr):</label>
                <input
                  type="number"
                  value={s3WhiteCount}
                  onChange={(e) => setS3WhiteCount(e.target.value)}
                  placeholder="Angka"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>
          </section>

          {/* SECTION 4 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-cyan-300">
              Section 4 · Cat Dihybrid Backcross ({seed.catN} Offspring)
            </h2>
            <p className="text-xs text-slate-300">
              Kucing hitam tubuh kecil (HHbb) × putih tubuh besar (hhBB) → F1 (HhBb). Lalu F1 (HhBb) disilangkan dengan induk HHbb menghasilkan {seed.catN} keturunan.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">4a. Gamet HhBb × HHbb:</label>
                <select
                  value={s4Gametes}
                  onChange={(e) => setS4Gametes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose gametes...</option>
                  <option value="HB, Hb, hB, hb × Hb">HB, Hb, hB, hb × Hb</option>
                  <option value="HH, bb × Hh, Bb">HH, bb × Hh, Bb</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">4b. Rasio genotipe F2:</label>
                <select
                  value={s4Ratio}
                  onChange={(e) => setS4Ratio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose ratio...</option>
                  <option value="1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb">1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb</option>
                  <option value="9 : 3 : 3 : 1">9 : 3 : 3 : 1</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">4c. Jumlah tiap genotipe (N/4):</label>
                <input
                  type="number"
                  value={s4Count}
                  onChange={(e) => setS4Count(e.target.value)}
                  placeholder="Angka"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>
          </section>

          {/* SECTION 5 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-cyan-300">
              Section 5 · Guinea Pig Dihybrid Cross ({seed.guineaN} F2 Offspring)
            </h2>
            <p className="text-xs text-slate-300">
              Marmot cokelat rambut panjang (AAbb) × putih rambut pendek (aaBB) → F1 (AaBb). F1 × F1 menghasilkan {seed.guineaN} keturunan F2.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">5a. Rasio fenotipe F2:</label>
                <select
                  value={s5Ratio}
                  onChange={(e) => setS5Ratio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose ratio...</option>
                  <option value="9 : 3 : 3 : 1">9 : 3 : 3 : 1</option>
                  <option value="1 : 2 : 1">1 : 2 : 1</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">5b. Nilai harapan putih rambut panjang (aabb):</label>
                <input
                  type="text"
                  value={s5Expected}
                  onChange={(e) => setS5Expected(e.target.value)}
                  placeholder="e.g. 0.5"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">5c. Interpretasi nilai desimal (jika 0.5):</label>
                <select
                  value={s5Explain}
                  onChange={(e) => setS5Explain(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose explanation...</option>
                  <option value="stat_value">Nilai harapan statistik (rata-rata), individu nyata harus bilangan bulat</option>
                  <option value="half_body">Terlahir marmot berukuran setengah tubuh</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 6 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-lime-300">
              Section 6 · Biotechnology Definitions &amp; Examples
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">6a. Definisi Bioteknologi:</label>
                <select
                  value={s6Def}
                  onChange={(e) => setS6Def(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose definition...</option>
                  <option value="bio_def">Pemanfaatan makhluk hidup, sel, atau proses biologis untuk menghasilkan produk/jasa berguna</option>
                  <option value="mech_def">Penggunaan traktor dan mesin pabrik tanpa organisme hidup</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">6b. Contoh Bioteknologi Pangan:</label>
                <select
                  value={s6FoodEx}
                  onChange={(e) => setS6FoodEx(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose examples...</option>
                  <option value="Tempe, yogurt, keju, roti, kecap">Tempe, yogurt, keju, roti, kecap</option>
                  <option value="Kultur jaringan dan tanaman Bt">Kultur jaringan dan tanaman Bt</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 7 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-lime-300">
              Section 7 · Tissue Culture, Bacillus thuringiensis &amp; Agriculture
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">7a. Urutan Kultur Jaringan:</label>
                <select
                  value={s7Stages}
                  onChange={(e) => setS7Stages(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose stages...</option>
                  <option value="Eksplan -> Sterilisasi -> Media steril -> Multiplikasi & aklimatisasi">
                    Eksplan -&gt; Sterilisasi -&gt; Media steril -&gt; Multiplikasi &amp; aklimatisasi
                  </option>
                  <option value="Media tanah -> Sterilisasi -> Eksplan">
                    Media tanah -&gt; Sterilisasi -&gt; Eksplan
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">7b. Cara kerja Bacillus thuringiensis (Bt):</label>
                <select
                  value={s7Bt}
                  onChange={(e) => setS7Bt(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose mechanism...</option>
                  <option value="bt_digest">Menghasilkan protein insektisida yang merusak sistem pencernaan larva rentan</option>
                  <option value="bt_soil">Mengubah air irigasi menjadi asam kuat</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">7c. Lima prinsip Panca Usaha Tani:</label>
                <select
                  value={s7Panca}
                  onChange={(e) => setS7Panca(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose set...</option>
                  <option value="5_prinsip">Bibit unggul, pengolahan tanah, pemupukan tepat, pengendalian hama, irigasi</option>
                  <option value="wrong_panca">Kloning hewan, kultur jaringan, bayi tabung, vaksin, antibiotik</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 8 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-lime-300">
              Section 8 · Biotechnology Product Tables (Conventional &amp; Modern)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-300">8a. Mikroorganisme Tempe:</label>
                <select
                  value={s8Tempe}
                  onChange={(e) => setS8Tempe(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose organism...</option>
                  <option value="Rhizopus oligosporus">Rhizopus oligosporus</option>
                  <option value="Aspergillus oryzae">Aspergillus oryzae</option>
                  <option value="Saccharomyces cerevisiae">Saccharomyces cerevisiae</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">8b. Mikroorganisme Nata de coco:</label>
                <select
                  value={s8Nata}
                  onChange={(e) => setS8Nata(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose organism...</option>
                  <option value="Komagataeibacter xylinus (Acetobacter xylinum)">Komagataeibacter xylinus (Acetobacter xylinum)</option>
                  <option value="Lactobacillus bulgaricus">Lactobacillus bulgaricus</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">8c. Organisme penghasil Insulin:</label>
                <select
                  value={s8Insulin}
                  onChange={(e) => setS8Insulin(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose organism...</option>
                  <option value="Escherichia coli atau ragi rekayasa genetika">Escherichia coli atau ragi rekayasa genetika</option>
                  <option value="Neurospora intermedia">Neurospora intermedia</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 9 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-violet-300">
              Section 9 · Inseminasi Buatan (IUI)
            </h2>
            <div>
              <label className="block text-xs text-slate-300">
                9. Pada Inseminasi Buatan (IUI), sperma yang disiapkan ditempatkan ke dalam rahim menjelang ovulasi. Di manakah pembuahan terjadi?
              </label>
              <select
                value={s9IuiSite}
                onChange={(e) => setS9IuiSite(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
              >
                <option value="">Choose answer...</option>
                <option value="inside_uterus">Di dalam tubuh (tanpa tahap fertilisasi laboratorium)</option>
                <option value="outside_lab">Di luar tubuh di dalam cawan petri laboratorium</option>
              </select>
            </div>
          </section>

          {/* SECTION 10 */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-violet-300">
              Section 10 · Bayi Tabung (IVF)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">10a. Urutan tahapan IVF:</label>
                <select
                  value={s10IvfOrder}
                  onChange={(e) => setS10IvfOrder(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose sequence...</option>
                  <option value="Stimulasi ovarium -> Pengambilan ovum -> Fertilisasi lab -> Perkembangan embrio -> Transfer embrio">
                    Stimulasi ovarium -&gt; Pengambilan ovum -&gt; Fertilisasi lab -&gt; Perkembangan embrio -&gt; Transfer embrio
                  </option>
                  <option value="Transfer sperma ke rahim -> Pengambilan ovum -> Stimulasi">
                    Transfer sperma ke rahim -&gt; Pengambilan ovum -&gt; Stimulasi
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">10b. Perbedaan utama IVF dibanding IUI:</label>
                <select
                  value={s10Diff}
                  onChange={(e) => setS10Diff(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="">Choose difference...</option>
                  <option value="ivf_outside">Sel telur &amp; sperma dipertemukan di laboratorium (di luar tubuh) lalu embrio ditransfer ke rahim</option>
                  <option value="same">Tidak ada perbedaan lokasi pembuahan</option>
                </select>
              </div>
            </div>
          </section>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSubmitExam}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              Submit Complete 10-Section Exam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
