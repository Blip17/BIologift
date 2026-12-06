import { useEffect, useState } from 'react';
import { CheckCircle2, Dna, RotateCcw, ScanSearch, Timer, XCircle } from 'lucide-react';
import { ZONE1_CONCEPTS, ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import { classifyMonohybridGenotype } from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';
import { ZoneShell } from './ZoneShell';

interface Zone1Props {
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

const GENOTYPE_CARDS = [
  { code: 'AA', expected: 'Homozigot Dominan', trait: 'Tampak sifat dominan (Fenotipe Dominan)' },
  { code: 'Aa', expected: 'Heterozigot', trait: 'Membawa 2 alel berbeda (Dominan penuh menampakkan sifat A)' },
  { code: 'aa', expected: 'Homozigot Resesif', trait: 'Tampak sifat resesif (Fenotipe Resesif)' },
  { code: 'BB', expected: 'Homozigot Dominan', trait: 'Kedua alel dominan sama' },
  { code: 'Bb', expected: 'Heterozigot', trait: 'Sepasang alel berbeda (B dan b)' },
  { code: 'bb', expected: 'Homozigot Resesif', trait: 'Kedua alel resesif sama' },
];

const RAPID_ITEMS = [
  { prompt: 'AA', answer: 'Homozigot Dominan' },
  { prompt: 'aa', answer: 'Homozigot Resesif' },
  { prompt: 'Aa', answer: 'Heterozigot' },
  { prompt: 'Induk yang disilangkan', answer: 'Parental (P)' },
  { prompt: 'Keturunan hasil persilangan', answer: 'Filial (F)' },
  { prompt: 'Sifat yang tampak atau diamati', answer: 'Fenotipe' },
  { prompt: 'Susunan gen/alel suatu individu', answer: 'Genotipe' },
  { prompt: 'Persilangan 2 sifat beda sekaligus', answer: 'Persilangan dihibrid' },
];

export function Zone1GeneticsDB({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone1Props) {
  const zone = ZONES[0];
  const [activeTab, setActiveTab] = useState('z1_sort');

  // Activity A: Genetics Sorting Game (All 11 concepts)
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [sortError, setSortError] = useState<string>('');
  const [shuffledDefs] = useState(() =>
    [...ZONE1_CONCEPTS].sort((a, b) => a.definition.localeCompare(b.definition))
  );

  // Activity B: Genotype Lab
  const [labAnswers, setLabAnswers] = useState<Record<string, string>>({});
  const [conceptChoice, setConceptChoice] = useState<Record<string, string>>({
    genotype_q: '',
    phenotype_q: '',
  });
  const [labFeedback, setLabFeedback] = useState<string>('');

  // Activity C: DNA Research Scanner
  const [scannerAllele1, setScannerAllele1] = useState<'A' | 'a'>('A');
  const [scannerAllele2, setScannerAllele2] = useState<'A' | 'a'>('a');
  const [scannerMode, setScannerMode] = useState<'complete' | 'intermediate'>('complete');
  const [inspectedCombos, setInspectedCombos] = useState<string[]>(['Aa']);

  // Activity D: Rapid Recognition Challenge
  const [rapidStarted, setRapidStarted] = useState(false);
  const [rapidIdx, setRapidIdx] = useState(0);
  const [rapidScore, setRapidScore] = useState(0);
  const [rapidTimeLeft, setRapidTimeLeft] = useState(8);
  const [rapidDone, setRapidDone] = useState(false);

  useEffect(() => {
    if (!rapidStarted || rapidDone) return;
    if (rapidTimeLeft <= 0) {
      soundFX.error();
      onRecordTopic('terminology', false, 'unsure', {
        prompt: `Rapid Recognition: ${RAPID_ITEMS[rapidIdx].prompt}`,
        userAnswer: 'Waktu habis',
        correctAnswer: RAPID_ITEMS[rapidIdx].answer,
        explanation: `Jawaban tepat adalah ${RAPID_ITEMS[rapidIdx].answer}.`,
        misconceptionHint: 'Perhatikan kata kunci: induk = P, keturunan = F, AA = homozigot dominan, aa = homozigot resesif.',
      });
      if (rapidIdx + 1 >= RAPID_ITEMS.length) {
        setRapidDone(true);
      } else {
        setRapidIdx((i) => i + 1);
        setRapidTimeLeft(8);
      }
      return;
    }
    const timer = window.setTimeout(() => setRapidTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [rapidStarted, rapidDone, rapidTimeLeft, rapidIdx, onRecordTopic]);

  const handleMatchDef = (defConceptId: string) => {
    if (!selectedTermId || matchedIds.includes(defConceptId)) return;
    if (selectedTermId === defConceptId) {
      soundFX.success();
      const next = [...matchedIds, defConceptId];
      setMatchedIds(next);
      setSelectedTermId(null);
      setSortError('');
      onRecordTopic('terminology', true, 'confident');
      if (next.length === ZONE1_CONCEPTS.length) {
        onCompleteActivity('z1_sort', 40, 20, 'ach_terminologist');
      }
    } else {
      soundFX.error();
      const term = ZONE1_CONCEPTS.find((c) => c.id === selectedTermId)!;
      const picked = ZONE1_CONCEPTS.find((c) => c.id === defConceptId)!;
      setSortError(`"${term.term}" tidak cocok dengan "${picked.definition}". Petunjuk: ${term.example}`);
      onRecordTopic('terminology', false, 'unsure', {
        prompt: `Definisi ${term.term}`,
        userAnswer: picked.definition,
        correctAnswer: term.definition,
        explanation: `${term.term}: ${term.definition}`,
        misconceptionHint: term.example,
      });
    }
  };

  const verifyGenotypeLab = () => {
    let correctCount = 0;
    GENOTYPE_CARDS.forEach((card) => {
      if (labAnswers[card.code] === card.expected) correctCount++;
    });
    const gOk = conceptChoice.genotype_q === 'Susunan alel (MM, Mm, mm)';
    const pOk = conceptChoice.phenotype_q === 'Sifat tampak (bulat/lonjong)';
    if (gOk) correctCount++;
    if (pOk) correctCount++;

    if (correctCount === 8) {
      soundFX.success();
      setLabFeedback('Semua 8 klasifikasi genotipe dan fenotipe tepat! +35 XP');
      onRecordTopic('terminology', true, 'confident');
      onCompleteActivity('z1_lab', 35, 15);
    } else {
      soundFX.error();
      setLabFeedback(`Benar ${correctCount}/8. Periksa kembali perbedaan huruf besar/kecil (AA, Aa, aa) dan Genotipe vs Fenotipe.`);
      onRecordTopic('terminology', false, 'unsure', {
        prompt: 'Klasifikasi Homozigot Dominan, Resesif, Heterozigot, Genotipe & Fenotipe',
        userAnswer: `${correctCount}/8 benar`,
        correctAnswer: '8/8 benar',
        explanation: 'Homozigot dominan = dua huruf besar (AA/BB); Homozigot resesif = dua huruf kecil (aa/bb); Heterozigot = campuran (Aa/Bb).',
        misconceptionHint: 'Genotipe adalah susunan huruf alel, sedangkan fenotipe adalah sifat fisik yang tampak.',
      });
    }
  };

  const normalizedScanner =
    scannerAllele1 === 'a' && scannerAllele2 === 'A'
      ? 'Aa'
      : `${scannerAllele1}${scannerAllele2}`;
  const scannerClass = classifyMonohybridGenotype(normalizedScanner);

  const handleScannerUpdate = (a1: 'A' | 'a', a2: 'A' | 'a') => {
    soundFX.place();
    setScannerAllele1(a1);
    setScannerAllele2(a2);
    const combo = a1 === 'a' && a2 === 'A' ? 'Aa' : `${a1}${a2}`;
    if (!inspectedCombos.includes(combo)) {
      const next = [...inspectedCombos, combo];
      setInspectedCombos(next);
      if (next.length >= 3) {
        onCompleteActivity('z1_scanner', 30, 15);
      }
    }
  };

  const handleRapidChoice = (choice: string) => {
    const item = RAPID_ITEMS[rapidIdx];
    const ok = choice === item.answer;
    if (ok) {
      soundFX.success();
      setRapidScore((s) => s + 1);
      onRecordTopic('terminology', true, 'confident');
    } else {
      soundFX.error();
      onRecordTopic('terminology', false, 'guessing', {
        prompt: `Rapid Recognition: ${item.prompt}`,
        userAnswer: choice,
        correctAnswer: item.answer,
        explanation: `${item.prompt} -> ${item.answer}`,
        misconceptionHint: 'Pastikan membedakan P, G, F, Genotipe, Fenotipe, serta Homozigot vs Heterozigot.',
      });
    }
    if (rapidIdx + 1 >= RAPID_ITEMS.length) {
      setRapidDone(true);
      if (rapidScore + (ok ? 1 : 0) >= 6) {
        onCompleteActivity('z1_rapid', 40, 20);
      }
    } else {
      setRapidIdx((i) => i + 1);
      setRapidTimeLeft(8);
    }
  };

  const currentRapid = RAPID_ITEMS[rapidIdx];
  const rapidOptions = currentRapid.prompt.length === 2
    ? ['Homozigot Dominan', 'Homozigot Resesif', 'Heterozigot', 'Alel Tunggal']
    : ['Parental (P)', 'Filial (F)', 'Fenotipe', 'Genotipe', 'Persilangan dihibrid'];

  return (
    <ZoneShell
      zone={zone}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      completedActivities={completedActivities}
      onBackToHQ={onBackToHQ}
      bannerImage="/src/assets/images/wing_genetics_lab_1796545906084.jpg"
    >
      {/* ACTIVITY A: 11-Concept Genetics Sorting Game */}
      {activeTab === 'z1_sort' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                11 Mandatory Genetics Concepts — Interactive Pairing
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Click a genetic term on the left, then click its exact definition on the right ({matchedIds.length}/11 matched).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setMatchedIds([]);
                setSelectedTermId(null);
                setSortError('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Board
            </button>
          </div>

          {sortError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{sortError}</span>
            </div>
          )}

          {matchedIds.length === ZONE1_CONCEPTS.length && (
            <div className="flex items-center gap-2 rounded-lg border border-lime-500/40 bg-lime-500/10 p-4 text-sm text-lime-200">
              <CheckCircle2 className="h-5 w-5 text-lime-400" />
              <span>
                All 11 Grade 9 genetics terms matched! You unlocked the Lexicon Architect badge.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-cyan-400">1. Select Term</p>
              {ZONE1_CONCEPTS.map((c) => {
                const matched = matchedIds.includes(c.id);
                const selected = selectedTermId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={matched}
                    onClick={() => {
                      soundFX.click();
                      setSelectedTermId(c.id);
                      setSortError('');
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-xs transition-colors ${
                      matched
                        ? 'border-lime-500/40 bg-lime-500/10 text-lime-200 cursor-default'
                        : selected
                        ? 'border-cyan-400 bg-cyan-500/15 text-white cursor-pointer'
                        : 'border-slate-800 bg-[#090E1A] text-slate-200 hover:border-slate-600 cursor-pointer'
                    }`}
                  >
                    <span className="font-semibold">{c.term}</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {matched ? 'Paired' : c.symbol}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-violet-400">2. Match Definition</p>
              {shuffledDefs.map((c) => {
                const matched = matchedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={matched}
                    onClick={() => handleMatchDef(c.id)}
                    className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs transition-colors ${
                      matched
                        ? 'border-lime-500/40 bg-lime-500/10 text-lime-200 cursor-default'
                        : selectedTermId
                        ? 'border-slate-700 bg-[#0B1221] text-slate-200 hover:border-cyan-400 cursor-pointer'
                        : 'border-slate-800 bg-[#090E1A] text-slate-400 cursor-pointer'
                    }`}
                  >
                    {c.definition}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY B: Genotype Laboratory */}
      {activeTab === 'z1_lab' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-100">
              Genotype Classification Laboratory
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Classify each allele pair (AA, Aa, aa, BB, Bb, bb) and distinguish Genotype from Phenotype.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GENOTYPE_CARDS.map((card) => (
              <div key={card.code} className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="font-mono text-2xl font-bold text-cyan-300">{card.code}</p>
                <p className="mt-1 text-xs text-slate-400">Select zygosity classification:</p>
                <div className="mt-3 space-y-1.5">
                  {['Homozigot Dominan', 'Heterozigot', 'Homozigot Resesif'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setLabAnswers((prev) => ({ ...prev, [card.code]: opt }));
                      }}
                      className={`w-full rounded-md border px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        labAnswers[card.code] === opt
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 md:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-slate-200">
                Which represents GENOTIPE?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {['Susunan alel (MM, Mm, mm)', 'Sifat tampak (bulat/lonjong)'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setConceptChoice((p) => ({ ...p, genotype_q: opt }));
                    }}
                    className={`rounded-md border px-3 py-2 text-xs cursor-pointer ${
                      conceptChoice.genotype_q === opt
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 text-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-slate-200">
                Which represents FENOTIPE?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {['Susunan alel (MM, Mm, mm)', 'Sifat tampak (bulat/lonjong)'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setConceptChoice((p) => ({ ...p, phenotype_q: opt }));
                    }}
                    className={`rounded-md border px-3 py-2 text-xs cursor-pointer ${
                      conceptChoice.phenotype_q === opt
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 text-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={verifyGenotypeLab}
              className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Verify Classifications
            </button>
            {labFeedback && <p className="text-xs font-medium text-cyan-300">{labFeedback}</p>}
          </div>
        </div>
      )}

      {/* ACTIVITY C: DNA Research Scanner */}
      {activeTab === 'z1_scanner' && (
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <ScanSearch className="h-5 w-5 text-cyan-400" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                DNA Research Scanner
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Toggle the maternal and paternal alleles and switch inheritance mode to observe how dominant and recessive alleles interact. Inspect all 3 combinations (<span className="font-mono">AA, Aa, aa</span>) to calibrate the scanner.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs text-slate-400">Allele Locus 1 (Paternal)</p>
                <div className="mt-2 flex gap-2">
                  {(['A', 'a'] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => handleScannerUpdate(al, scannerAllele2)}
                      className={`flex-1 rounded-md border py-2 font-mono text-base font-bold cursor-pointer ${
                        scannerAllele1 === al
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                <p className="text-xs text-slate-400">Allele Locus 2 (Maternal)</p>
                <div className="mt-2 flex gap-2">
                  {(['A', 'a'] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => handleScannerUpdate(scannerAllele1, al)}
                      className={`flex-1 rounded-md border py-2 font-mono text-base font-bold cursor-pointer ${
                        scannerAllele2 === al
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400">Dominance Rule</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setScannerMode('complete');
                  }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                    scannerMode === 'complete'
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 text-slate-400'
                  }`}
                >
                  Monohibrid Dominan Penuh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setScannerMode('intermediate');
                  }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                    scannerMode === 'intermediate'
                      ? 'border-violet-400 bg-violet-500/15 text-violet-200'
                      : 'border-slate-800 text-slate-400'
                  }`}
                >
                  Monohibrid Intermediet
                </button>
              </div>
            </div>

            <p className="font-mono text-xs text-slate-400">
              Inspected combinations: {inspectedCombos.join(', ')} ({inspectedCombos.length}/3)
            </p>
          </div>

          {/* Interactive SVG Chromosome Readout */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090E1A] p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
                <Dna className="h-4 w-4" /> Homologous Chromosome Pair
              </span>
              <span className="font-mono text-xs text-slate-400">
                {scannerClass.category}
              </span>
            </div>

            <div className="my-6 flex items-center justify-center">
              <svg width="260" height="120" viewBox="0 0 260 120" aria-label="Chromosome allele diagram">
                <rect x="30" y="22" width="200" height="22" rx="11" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <rect x="30" y="74" width="200" height="22" rx="11" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
                <rect
                  x="110"
                  y="18"
                  width="40"
                  height="30"
                  rx="6"
                  fill={scannerAllele1 === 'A' ? '#06b6d4' : '#334155'}
                />
                <text x="130" y="38" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold" fontFamily="monospace">
                  {scannerAllele1}
                </text>
                <rect
                  x="110"
                  y="70"
                  width="40"
                  height="30"
                  rx="6"
                  fill={scannerAllele2 === 'A' ? '#06b6d4' : '#334155'}
                />
                <text x="130" y="90" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold" fontFamily="monospace">
                  {scannerAllele2}
                </text>
              </svg>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4">
              <p className="text-xs text-slate-400">Resulting Expression</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-100">
                Genotipe: {normalizedScanner} · {scannerClass.category}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {scannerClass.isDominant && 'Kedua alel dominan (A) menghasilkan fenotipe dominan penuh.'}
                {scannerClass.isRecessive && 'Tanpa alel dominan, pasangan alel resesif (aa) menampakkan fenotipe resesif.'}
                {scannerClass.isHeterozygous &&
                  (scannerMode === 'complete'
                    ? 'Pada dominansi penuh, alel dominan A menutupi alel resesif a sehingga fenotipe tampak sama dengan AA.'
                    : 'Pada intermediet (dominansi tidak sempurna), alel A dan a menghasilkan fenotipe perpaduan antara AA dan aa.')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY D: Rapid Recognition Challenge */}
      {activeTab === 'z1_rapid' && (
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-lg font-bold text-slate-100">
                Rapid Recognition Challenge
              </h2>
            </div>
            {rapidStarted && !rapidDone && (
              <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                {rapidTimeLeft}s · {rapidIdx + 1}/{RAPID_ITEMS.length}
              </span>
            )}
          </div>

          {!rapidStarted ? (
            <div className="py-8 text-center space-y-4">
              <p className="text-sm text-slate-300">
                Classify 8 genetics prompts within 8 seconds each. Score at least 6/8 to complete this laboratory!
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setRapidStarted(true);
                  setRapidIdx(0);
                  setRapidScore(0);
                  setRapidTimeLeft(8);
                  setRapidDone(false);
                }}
                className="rounded-lg bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Start Rapid Challenge
              </button>
            </div>
          ) : rapidDone ? (
            <div className="py-8 text-center space-y-4">
              <p className="font-mono text-3xl font-bold text-cyan-300 tabular-nums">
                {rapidScore} / {RAPID_ITEMS.length}
              </p>
              <p className="text-sm text-slate-300">
                {rapidScore >= 6
                  ? 'Challenge passed! Rapid genetics recognition verified. (+40 XP)'
                  : 'Try again to score at least 6/8 and master quick recognition.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setRapidIdx(0);
                  setRapidScore(0);
                  setRapidTimeLeft(8);
                  setRapidDone(false);
                }}
                className="rounded-lg border border-slate-700 px-5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Play Again
              </button>
            </div>
          ) : (
            <div className="py-6 space-y-6">
              <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-6 text-center">
                <p className="text-xs text-slate-400">Identify immediately:</p>
                <p className="mt-2 font-mono text-2xl font-bold text-slate-50">
                  {currentRapid.prompt}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {rapidOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleRapidChoice(opt)}
                    className="rounded-lg border border-slate-700 bg-[#090E1A] px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
