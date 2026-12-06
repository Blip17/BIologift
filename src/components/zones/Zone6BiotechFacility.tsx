import { useState } from 'react';
import { CheckCircle2, Factory, FlaskConical, Microscope, ScanLine } from 'lucide-react';
import {
  CONVENTIONAL_BIOTECH_TABLE,
  MODERN_BIOTECH_TABLE,
  ZONES,
} from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import { soundFX } from '../../utils/audio';
import { ZoneShell } from './ZoneShell';

interface Zone6Props {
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

const FACTORY_ORDERS = [
  {
    id: 'ord_tempe',
    material: 'Soybeans (Kedelai)',
    process: 'Solid-state fungal fermentation',
    targetProduct: 'Tempe',
    correctMicrobe: 'Rhizopus oligosporus',
    choices: ['Rhizopus oligosporus', 'Aspergillus oryzae', 'Saccharomyces cerevisiae', 'Lactobacillus bulgaricus'],
  },
  {
    id: 'ord_nata',
    material: 'Coconut water (Air kelapa)',
    process: 'Bacterial cellulose fermentation',
    targetProduct: 'Nata de coco',
    correctMicrobe: 'Komagataeibacter xylinus (Acetobacter xylinum)',
    choices: [
      'Komagataeibacter xylinus (Acetobacter xylinum)',
      'Neurospora intermedia',
      'Lactobacillus casei strain Shirota',
      'Penicillium species',
    ],
  },
  {
    id: 'ord_bread',
    material: 'Wheat flour (Tepung terigu)',
    process: 'Anaerobic yeast respiration (CO₂ rising)',
    targetProduct: 'Bread (Roti)',
    correctMicrobe: 'Saccharomyces cerevisiae',
    choices: ['Saccharomyces cerevisiae', 'Aspergillus oryzae', 'Streptococcus thermophilus', 'Rhizopus oligosporus'],
  },
  {
    id: 'ord_kecap',
    material: 'Soybeans (Kedelai) + Brine',
    process: 'Koji mold enzymatic fermentation',
    targetProduct: 'Kecap (Soy Sauce)',
    correctMicrobe: 'Aspergillus oryzae',
    choices: ['Aspergillus oryzae', 'Rhizopus oligosporus', 'Lactococcus lactis', 'Escherichia coli'],
  },
];

const SCANNER_SPECIMENS = [
  {
    id: 'sc_insulin',
    organism: 'Genetically engineered Escherichia coli or yeast',
    clue: 'Carries human recombinant gene inserted into plasmid.',
    correctFunction: 'Produces human insulin for medical treatment',
    options: [
      'Produces human insulin for medical treatment',
      'Ferments coconut water into nata de coco',
      'Produces hepatitis B surface antigen',
      'Ferments milk into Yakult',
    ],
  },
  {
    id: 'sc_hepb',
    organism: 'Recombinant yeast (Saccharomyces cerevisiae)',
    clue: 'Engineered yeast expressing viral surface protein safely.',
    correctFunction: 'Produces hepatitis B surface antigen used in vaccines',
    options: [
      'Produces hepatitis B surface antigen used in vaccines',
      'Produces antibiotics that kill bacteria',
      'Ferments peanut press cake into red oncom',
      'Produces human insulin only',
    ],
  },
  {
    id: 'sc_antibiotic',
    organism: 'Penicillium and Streptomyces species',
    clue: 'Produces secondary metabolites during controlled fermentation.',
    correctFunction: 'Produce antibiotics that inhibit or kill susceptible bacteria',
    options: [
      'Produce antibiotics that inhibit or kill susceptible bacteria',
      'Turns milk into yogurt',
      'Turns soybeans into tempe',
      'Controls agricultural larvae via gut crystal protein',
    ],
  },
];

export function Zone6BiotechFacility({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone6Props) {
  const zone = ZONES[5];
  const [activeTab, setActiveTab] = useState('z6_factory');

  // Factory Simulator
  const [orderIdx, setOrderIdx] = useState(0);
  const [pickedMicrobe, setPickedMicrobe] = useState('');
  const [factoryLog, setFactoryLog] = useState('');
  const [batchesDone, setBatchesDone] = useState<string[]>([]);

  // Matching Game
  const [matchAnswers, setMatchAnswers] = useState<Record<string, string>>({});
  const [matchFeedback, setMatchFeedback] = useState('');

  // Conventional vs Modern Classifier
  const [classAnswers, setClassAnswers] = useState<Record<string, 'conventional' | 'modern' | 'agri'>>({});
  const [compareFeedback, setCompareFeedback] = useState('');

  // Mystery Organism Scanner
  const [scanAnswers, setScanAnswers] = useState<Record<string, string>>({});
  const [scanFeedback, setScanFeedback] = useState('');

  const activeOrder = FACTORY_ORDERS[orderIdx];

  const runBioreactorBatch = () => {
    if (!pickedMicrobe) return;
    if (pickedMicrobe === activeOrder.correctMicrobe) {
      soundFX.success();
      const nextDone = batchesDone.includes(activeOrder.id)
        ? batchesDone
        : [...batchesDone, activeOrder.id];
      setBatchesDone(nextDone);
      setFactoryLog(
        `Batch complete: ${activeOrder.material} + ${pickedMicrobe} successfully produced ${activeOrder.targetProduct}!`
      );
      onRecordTopic('biotech_products', true, 'confident');
      if (nextDone.length === FACTORY_ORDERS.length) {
        onCompleteActivity('z6_factory', 45, 25);
      }
    } else {
      soundFX.error();
      setFactoryLog(
        `Contaminated / Failed batch: ${pickedMicrobe} cannot transform ${activeOrder.material} into ${activeOrder.targetProduct}.`
      );
      onRecordTopic('biotech_products', false, 'unsure', {
        prompt: `Produksi ${activeOrder.targetProduct} dari ${activeOrder.material}`,
        userAnswer: pickedMicrobe,
        correctAnswer: activeOrder.correctMicrobe,
        explanation: `${activeOrder.targetProduct} diproduksi menggunakan ${activeOrder.correctMicrobe}.`,
        misconceptionHint: 'Periksa kembali tabel bahan baku dan mikroorganisme bioteknologi pangan.',
      });
    }
  };

  const verifyMatching = () => {
    const targets = ['tempe', 'oncom', 'yogurt', 'cheese', 'yakult', 'nata'];
    let okCount = 0;
    targets.forEach((id) => {
      const entry = CONVENTIONAL_BIOTECH_TABLE.find((e) => e.id === id)!;
      if (matchAnswers[id] === entry.microorganism) okCount++;
    });

    if (okCount === targets.length) {
      soundFX.success();
      setMatchFeedback('All 6 conventional food microorganism pairs verified! (+45 XP)');
      onRecordTopic('biotech_products', true, 'confident');
      onCompleteActivity('z6_match', 45, 25, 'ach_bioreactor');
    } else {
      soundFX.error();
      setMatchFeedback(`Matched ${okCount}/${targets.length}. Remember: microorganisms may differ between production methods/manufacturers (e.g., red vs black oncom).`);
      onRecordTopic('biotech_products', false, 'unsure', {
        prompt: 'Pencocokan produk bioteknologi pangan dengan mikroorganisme',
        userAnswer: `${okCount}/${targets.length} benar`,
        correctAnswer: '6/6 cocok',
        explanation: 'Tempe=Rhizopus oligosporus, Oncom merah=Neurospora intermedia, Yogurt=Lactobacillus bulgaricus & S. thermophilus, Yakult=Lactobacillus casei strain Shirota.',
        misconceptionHint: 'Bedakan bakteri susu (Yogurt, Keju, Yakult) dengan kapang kedelai (Tempe, Kecap).',
      });
    }
  };

  const verifyComparison = () => {
    const expected: Record<string, 'conventional' | 'modern' | 'agri'> = {
      tempe_item: 'conventional',
      insulin_item: 'modern',
      tissue_item: 'agri',
      hepb_item: 'modern',
      yogurt_item: 'conventional',
    };
    const allCorrect = Object.entries(expected).every(([k, v]) => classAnswers[k] === v);
    if (allCorrect) {
      soundFX.success();
      setCompareFeedback('Verified! You clearly distinguish Conventional Food, Modern Genetic Engineering, and Agricultural Biotechnology. (+35 XP)');
      onRecordTopic('biotech_intro', true, 'confident');
      onCompleteActivity('z6_compare', 35, 20);
    } else {
      soundFX.error();
      setCompareFeedback('Review definitions: Food Biotech uses fermentation (tempe, yogurt); Modern uses recombinant DNA (insulin, Hep B); Agri includes tissue culture & pest-resistant crops.');
    }
  };

  const verifyScanner = () => {
    const allOk = SCANNER_SPECIMENS.every((s) => scanAnswers[s.id] === s.correctFunction);
    if (allOk) {
      soundFX.success();
      setScanFeedback('All 3 Modern Biotechnology systems verified! (+40 XP)');
      onRecordTopic('biotech_products', true, 'confident');
      onCompleteActivity('z6_scanner', 40, 20);
    } else {
      soundFX.error();
      setScanFeedback('Check which engineered organism produces Insulin, Hepatitis B vaccine, and Antibiotics.');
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
      {/* TAB 1: Biotechnology Production Factory + Full Reference Tables */}
      {activeTab === 'z6_factory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-cyan-400">
                <Factory className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-slate-100">
                  Bioreactor Production Line ({batchesDone.length}/{FACTORY_ORDERS.length})
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                <strong>Bioteknologi</strong> is the use of living organisms, cells, or biological processes to produce useful products or services. Select an order and pick the exact microorganism.
              </p>

              <div className="flex flex-wrap gap-2">
                {FACTORY_ORDERS.map((o, idx) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setOrderIdx(idx);
                      setPickedMicrobe('');
                      setFactoryLog('');
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      orderIdx === idx
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : batchesDone.includes(o.id)
                        ? 'border-lime-500/40 bg-lime-500/10 text-lime-300'
                        : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    {o.targetProduct}
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4 space-y-2">
                <p className="text-xs text-slate-400">Raw Material Input</p>
                <p className="text-sm font-bold text-slate-100">{activeOrder.material}</p>
                <p className="text-xs text-cyan-400">Process: {activeOrder.process}</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-200">Select Microorganism Inoculum:</p>
                {activeOrder.choices.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setPickedMicrobe(m);
                    }}
                    className={`w-full rounded-lg border px-3.5 py-2 text-left text-xs italic cursor-pointer ${
                      pickedMicrobe === m
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-[#090E1A] text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={runBioreactorBatch}
                className="w-full rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Run Fermentation Batch
              </button>

              {factoryLog && (
                <p className="rounded-lg border border-slate-700 bg-[#090E1A] p-3 text-xs text-slate-200">
                  {factoryLog}
                </p>
              )}
            </div>

            {/* Interactive Reference Database Tables */}
            <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
              <div>
                <h3 className="font-display text-base font-bold text-slate-100">
                  Conventional Biotechnology Database
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Note: Microorganisms may differ between production methods and manufacturers.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Main Material</th>
                      <th className="py-2">Microorganism</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {CONVENTIONAL_BIOTECH_TABLE.map((row) => (
                      <tr key={row.id} className="text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold text-cyan-300">{row.product}</td>
                        <td className="py-2.5 pr-3">{row.mainMaterial}</td>
                        <td className="py-2.5 italic text-slate-300">{row.microorganism}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <h3 className="font-display text-base font-bold text-slate-100">
                  Modern Biotechnology Database
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3">Product</th>
                        <th className="py-2 pr-3">Organism / System</th>
                        <th className="py-2">Function</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {MODERN_BIOTECH_TABLE.map((row) => (
                        <tr key={row.id} className="text-slate-200">
                          <td className="py-2.5 pr-3 font-semibold text-violet-300">{row.product}</td>
                          <td className="py-2.5 pr-3">{row.organismOrSystem}</td>
                          <td className="py-2.5 text-slate-300">{row.functionDesc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Microorganism Matching Game */}
      {activeTab === 'z6_match' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center gap-2">
            <Microscope className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Microorganism Matching Challenge
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {['tempe', 'oncom', 'yogurt', 'cheese', 'yakult', 'nata'].map((id) => {
              const entry = CONVENTIONAL_BIOTECH_TABLE.find((e) => e.id === id)!;
              return (
                <div key={id} className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
                  <p className="text-sm font-bold text-slate-100">{entry.product}</p>
                  <p className="text-xs text-slate-400">Material: {entry.mainMaterial}</p>
                  <select
                    value={matchAnswers[id] || ''}
                    onChange={(e) => {
                      soundFX.click();
                      setMatchAnswers((p) => ({ ...p, [id]: e.target.value }));
                    }}
                    className="mt-2.5 w-full rounded-lg border border-slate-700 bg-[#0D1322] px-3 py-2 text-xs text-slate-100"
                  >
                    <option value="">Select microorganism...</option>
                    {CONVENTIONAL_BIOTECH_TABLE.map((opt) => (
                      <option key={opt.id} value={opt.microorganism}>
                        {opt.microorganism}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={verifyMatching}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify All Matches
          </button>
          {matchFeedback && <p className="text-xs text-cyan-300">{matchFeedback}</p>}
        </div>
      )}

      {/* TAB 3: Conventional vs Modern vs Agricultural Biotech */}
      {activeTab === 'z6_compare' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-lime-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Bioteknologi Pangan, Pertanian &amp; Modern Comparison
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-cyan-400">Bioteknologi Pangan</p>
              <p className="mt-1 text-xs text-slate-300">
                Food production &amp; processing via microorganisms: Tempe, Yogurt, Cheese, Bread, Soy sauce (Kecap).
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-lime-400">Bioteknologi Pertanian</p>
              <p className="mt-1 text-xs text-slate-300">
                Agricultural applications: Tissue culture, improved crop varieties, pest-resistant crops (Bt).
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-violet-400">Bioteknologi Modern</p>
              <p className="mt-1 text-xs text-slate-300">
                Genetic engineering / recombinant DNA: Human insulin, Hepatitis B vaccine, targeted antibiotics.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { id: 'tempe_item', label: 'Tempe (Kedelai difermentasi Rhizopus oligosporus)' },
              { id: 'insulin_item', label: 'Produksi Insulin Manusia oleh Escherichia coli rekayasa' },
              { id: 'tissue_item', label: 'Kultur Jaringan & Tanaman Tahan Hama' },
              { id: 'hepb_item', label: 'Vaksin Hepatitis B oleh ragi rekombinan' },
              { id: 'yogurt_item', label: 'Yogurt & Keju dari fermentasi susu' },
            ].map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5"
              >
                <span className="text-xs font-medium text-slate-200">{item.label}</span>
                <div className="flex gap-2">
                  {[
                    { k: 'conventional' as const, label: 'Pangan Konvensional' },
                    { k: 'agri' as const, label: 'Pertanian' },
                    { k: 'modern' as const, label: 'Modern (Rekayasa)' },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setClassAnswers((p) => ({ ...p, [item.id]: opt.k }));
                      }}
                      className={`rounded border px-2.5 py-1 text-[11px] cursor-pointer ${
                        classAnswers[item.id] === opt.k
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={verifyComparison}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Classification
          </button>
          {compareFeedback && <p className="text-xs text-cyan-300">{compareFeedback}</p>}
        </div>
      )}

      {/* TAB 4: Mystery Organism Scanner */}
      {activeTab === 'z6_scanner' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center gap-2">
            <ScanLine className="h-5 w-5 text-violet-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Mystery Organism Scanner (Modern Biotech)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {SCANNER_SPECIMENS.map((spec) => (
              <div key={spec.id} className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 space-y-3">
                <p className="text-xs font-semibold text-violet-300">{spec.organism}</p>
                <p className="text-xs text-slate-400">{spec.clue}</p>
                <div className="space-y-1.5">
                  {spec.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setScanAnswers((p) => ({ ...p, [spec.id]: opt }));
                      }}
                      className={`w-full rounded border px-3 py-2 text-left text-[11px] cursor-pointer ${
                        scanAnswers[spec.id] === opt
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
            onClick={verifyScanner}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Organism Functions
          </button>
          {scanFeedback && (
            <p className="inline-flex items-center gap-2 text-xs text-lime-300">
              <CheckCircle2 className="h-4 w-4" />
              {scanFeedback}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
