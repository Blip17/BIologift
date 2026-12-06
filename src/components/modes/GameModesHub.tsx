import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Dna,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Swords,
  Timer,
} from 'lucide-react';
import { BankQuestion, getMixedQuestions } from '../../data/questionBank';
import { ConfidenceLevel, GameModeId, PlayerState, TopicKey } from '../../types/game';
import {
  TraitConfig,
  calculateExpectedOffspring,
  computeDihybridCross,
  computeMonohybridCross,
  generateGametes,
} from '../../utils/geneticsEngine';
import { soundFX } from '../../utils/audio';

interface GameModesHubProps {
  player: PlayerState;
  onAwardXp: (xp: number, coins: number, achievementId?: string) => void;
  onDefeatBoss: (bossId: string, xp: number, coins: number) => void;
  onRecordTopic: (
    topic: TopicKey,
    correct: boolean,
    confidence: ConfidenceLevel,
    mistake?: { prompt: string; userAnswer: string; correctAnswer: string; explanation: string; misconceptionHint: string }
  ) => void;
}

const ESCAPE_CHAMBERS = [
  {
    id: 'ch1',
    title: 'Chamber 1 · Vault of Alleles',
    puzzle: 'Decode the lock: An organism has genotype Aa. What is its zygosity, and what is the term for observable traits?',
    options: [
      'Heterozigot · Fenotipe',
      'Homozigot dominan · Genotipe',
      'Homozigot resesif · Alel',
      'Heterozigot · Gamet',
    ],
    answer: 'Heterozigot · Fenotipe',
    topic: 'terminology' as TopicKey,
    hint: 'Aa has two different alleles (Heterozigot), and observable traits are Fenotipe.',
  },
  {
    id: 'ch2',
    title: 'Chamber 2 · Punnett Laser Gate',
    puzzle: 'Round (M) dominates elongated (m). If Mm × Mm yields 80 watermelons, how many are elongated (mm)?',
    options: ['20', '40', '60', '15'],
    answer: '20',
    topic: 'monohybrid' as TopicKey,
    hint: 'mm probability is 1/4. 1/4 × 80 = 20.',
  },
  {
    id: 'ch3',
    title: 'Chamber 3 · Bioreactor Airlock',
    puzzle: 'To unlock the fermentation chamber, identify the bacterium that transforms coconut water into nata de coco:',
    options: [
      'Komagataeibacter xylinus (Acetobacter xylinum)',
      'Rhizopus oligosporus',
      'Aspergillus oryzae',
      'Saccharomyces cerevisiae',
    ],
    answer: 'Komagataeibacter xylinus (Acetobacter xylinum)',
    topic: 'biotech_products' as TopicKey,
    hint: 'Coconut water -> bacterial cellulose via Komagataeibacter xylinus.',
  },
  {
    id: 'ch4',
    title: 'Chamber 4 · Embryology Override',
    puzzle: 'In which procedure does fertilization occur OUTSIDE the body in a laboratory dish?',
    options: ['Bayi Tabung (IVF)', 'Inseminasi Buatan (IUI)', 'Kultur Jaringan', 'Backcross'],
    answer: 'Bayi Tabung (IVF)',
    topic: 'repro_iui_ivf' as TopicKey,
    hint: 'In Vitro Fertilization (IVF / Bayi Tabung) combines egg and sperm in a laboratory.',
  },
];

const DISASTER_CASES = [
  {
    id: 'dis1',
    title: 'Incident #01 · Faulty Cat Gametes',
    report: 'Lab technician wrote gametes of HHbb cat as "HH" and "bb".',
    fixOptions: [
      'Replace with single unique gamete: Hb',
      'Replace with 4 gametes: HB, Hb, hB, hb',
      'Keep HH and bb because alleles stay paired',
    ],
    correct: 'Replace with single unique gamete: Hb',
    topic: 'dihybrid_backcross' as TopicKey,
  },
  {
    id: 'dis2',
    title: 'Incident #02 · Spoiled Agar Jars',
    report: 'All 24 Tissue Culture explants grew fuzzy mold within 48 hours of planting.',
    fixOptions: [
      'Enforce Stage 2 Sterilization of explants, tools, and medium before planting',
      'Move jars immediately to outdoor soil before planting in agar',
      'Add yeast Saccharomyces cerevisiae to the agar',
    ],
    correct: 'Enforce Stage 2 Sterilization of explants, tools, and medium before planting',
    topic: 'tissue_agriculture' as TopicKey,
  },
  {
    id: 'dis3',
    title: 'Incident #03 · Failed Soy Sauce Vat',
    report: 'Vat of soybeans fermented with Lactobacillus bulgaricus instead of mold.',
    fixOptions: [
      'Inoculate with Aspergillus oryzae for Kecap fermentation',
      'Inoculate with Komagataeibacter xylinus',
      'Inoculate with Bacillus thuringiensis',
    ],
    correct: 'Inoculate with Aspergillus oryzae for Kecap fermentation',
    topic: 'biotech_products' as TopicKey,
  },
  {
    id: 'dis4',
    title: 'Incident #04 · Rounded Guinea Pig Data',
    report: 'Report changed 8 × 1/16 = 0.5 white long-hair guinea pigs silently into "1 animal" without explanation.',
    fixOptions: [
      'Report 0.5 as the expected statistical value and note real litters must be whole numbers',
      'Multiply by 2 so it becomes 1',
      'Change the Punnett ratio from 9:3:3:1 to 8:4:3:1',
    ],
    correct: 'Report 0.5 as the expected statistical value and note real litters must be whole numbers',
    topic: 'dihybrid_advanced' as TopicKey,
  },
];

const BOSSES: {
  id: string;
  name: string;
  subtitle: string;
  topics: TopicKey[];
  rounds: number;
  xp: number;
  coins: number;
}[] = [
  {
    id: 'boss_genetics',
    name: 'Genetics Core Sentinel',
    subtitle: '5 progressively harder inheritance & terminology problems',
    topics: ['terminology', 'monohybrid'],
    rounds: 5,
    xp: 120,
    coins: 60,
  },
  {
    id: 'boss_monohybrid',
    name: 'Monohybrid Warden',
    subtitle: 'Complete P1-F2 watermelon dominance & offspring calculations',
    topics: ['monohybrid'],
    rounds: 4,
    xp: 130,
    coins: 65,
  },
  {
    id: 'boss_intermediate',
    name: 'Spectrum Chimera',
    subtitle: 'Intermediate 1:2:1 ratios & rabbit breeding mastery',
    topics: ['intermediate'],
    rounds: 4,
    xp: 130,
    coins: 65,
  },
  {
    id: 'boss_dihybrid',
    name: 'Dihybrid Hydra',
    subtitle: 'Gamete generation, cat backcross & 9:3:3:1 guinea pig cross',
    topics: ['dihybrid_backcross', 'dihybrid_advanced'],
    rounds: 5,
    xp: 160,
    coins: 80,
  },
  {
    id: 'boss_biotech',
    name: 'Bio-Reactor Overlord',
    subtitle: 'Microorganisms, Kultur Jaringan, Bt & IUI/IVF clinical checks',
    topics: ['biotech_intro', 'biotech_products', 'tissue_agriculture', 'repro_iui_ivf'],
    rounds: 5,
    xp: 160,
    coins: 80,
  },
  {
    id: 'boss_final',
    name: 'Omega Curriculum Boss',
    subtitle: 'Comprehensive 8-round battle across all 10 exam review topics',
    topics: [
      'terminology',
      'monohybrid',
      'intermediate',
      'dihybrid_backcross',
      'dihybrid_advanced',
      'biotech_intro',
      'biotech_products',
      'tissue_agriculture',
      'repro_iui_ivf',
    ],
    rounds: 8,
    xp: 200,
    coins: 120,
  },
];

export function GameModesHub({
  player,
  onAwardXp,
  onDefeatBoss,
  onRecordTopic,
}: GameModesHubProps) {
  const [activeMode, setActiveMode] = useState<GameModeId>('escape_room');

  // Mode A: Escape Room
  const [chamberIdx, setChamberIdx] = useState(0);
  const [escapeFeedback, setEscapeFeedback] = useState('');
  const [escaped, setEscaped] = useState(false);

  // Mode B: Genetic Breeding Simulator
  const [simType, setSimType] = useState<'mono_complete' | 'mono_inter' | 'dihybrid'>('mono_complete');
  const [simP1, setSimP1] = useState('Mm');
  const [simP2, setSimP2] = useState('Mm');
  const [simN, setSimN] = useState(60);

  // Mode C: Lab Disaster
  const [disasterPicks, setDisasterPicks] = useState<Record<string, string>>({});
  const [disasterMsg, setDisasterMsg] = useState('');

  // Mode D: Boss Battles
  const [activeBossId, setActiveBossId] = useState<string | null>(null);
  const [bossQuestions, setBossQuestions] = useState<BankQuestion[]>([]);
  const [bossQIdx, setBossQIdx] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [playerHp, setPlayerHp] = useState(100);
  const [bossInput, setBossInput] = useState('');
  const [bossLog, setBossLog] = useState('');
  const [bossOutcome, setBossOutcome] = useState<'none' | 'win' | 'lose'>('none');

  // Mode E: Speed Research
  const [speedActive, setSpeedActive] = useState(false);
  const [speedTime, setSpeedTime] = useState(60);
  const [speedQuestions, setSpeedQuestions] = useState<BankQuestion[]>([]);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [speedScore, setSpeedScore] = useState(0);
  const [speedInput, setSpeedInput] = useState('');
  const [speedDone, setSpeedDone] = useState(false);

  useEffect(() => {
    if (!speedActive || speedDone) return;
    if (speedTime <= 0) {
      setSpeedDone(true);
      setSpeedActive(false);
      if (speedScore >= 3) {
        soundFX.success();
        onAwardXp(speedScore * 15, speedScore * 5);
      }
      return;
    }
    const id = window.setTimeout(() => setSpeedTime((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [speedActive, speedDone, speedTime, speedScore, onAwardXp]);

  // Breeding Sim computation
  const monoTrait: TraitConfig =
    simType === 'mono_inter'
      ? {
          dominantAllele: 'R',
          recessiveAllele: 'r',
          dominantLabel: 'Hitam',
          recessiveLabel: 'Putih',
          intermediateLabel: 'Intermediet (Abu-abu)',
        }
      : {
          dominantAllele: 'M',
          recessiveAllele: 'm',
          dominantLabel: 'Bulat',
          recessiveLabel: 'Lonjong',
        };

  const simResult =
    simType === 'dihybrid'
      ? computeDihybridCross(
          simP1.length === 4 ? simP1 : 'HhBb',
          simP2.length === 4 ? simP2 : 'HHbb',
          { dominantAllele: 'H', recessiveAllele: 'h', dominantLabel: 'Hitam', recessiveLabel: 'Putih' },
          { dominantAllele: 'B', recessiveAllele: 'b', dominantLabel: 'Besar', recessiveLabel: 'Kecil' }
        )
      : computeMonohybridCross(
          simP1.length === 2 ? simP1 : simType === 'mono_inter' ? 'Rr' : 'Mm',
          simP2.length === 2 ? simP2 : simType === 'mono_inter' ? 'Rr' : 'Mm',
          simType === 'mono_inter' ? 'incomplete' : 'complete',
          monoTrait
        );

  const handleEscapeChoice = (choice: string) => {
    const ch = ESCAPE_CHAMBERS[chamberIdx];
    if (choice === ch.answer) {
      soundFX.success();
      onRecordTopic(ch.topic, true, 'confident');
      if (chamberIdx + 1 >= ESCAPE_CHAMBERS.length) {
        setEscaped(true);
        setEscapeFeedback('All 4 containment chambers unlocked! Facility escape complete (+100 XP).');
        onAwardXp(100, 50, 'ach_escape_artist');
      } else {
        setChamberIdx((i) => i + 1);
        setEscapeFeedback(`Unlocked ${ch.title}! Advancing to next chamber.`);
      }
    } else {
      soundFX.error();
      onRecordTopic(ch.topic, false, 'guessing', {
        prompt: ch.puzzle,
        userAnswer: choice,
        correctAnswer: ch.answer,
        explanation: ch.hint,
        misconceptionHint: ch.hint,
      });
      setEscapeFeedback(`Security lock rejected "${choice}". Hint: ${ch.hint}`);
    }
  };

  const verifyDisasters = () => {
    let fixed = 0;
    DISASTER_CASES.forEach((d) => {
      const ok = disasterPicks[d.id] === d.correct;
      if (ok) fixed++;
      onRecordTopic(d.topic, ok, ok ? 'confident' : 'unsure');
    });
    if (fixed === DISASTER_CASES.length) {
      soundFX.success();
      setDisasterMsg('All 4 Laboratory Disasters resolved! Facility systems stabilized (+80 XP).');
      onAwardXp(80, 40);
    } else {
      soundFX.error();
      setDisasterMsg(`Resolved ${fixed}/${DISASTER_CASES.length} incidents. Re-check the remaining protocols.`);
    }
  };

  const startBoss = (bossId: string) => {
    const meta = BOSSES.find((b) => b.id === bossId)!;
    const qs = getMixedQuestions(meta.rounds, meta.topics);
    soundFX.click();
    setActiveBossId(bossId);
    setBossQuestions(qs);
    setBossQIdx(0);
    setBossHp(100);
    setPlayerHp(100);
    setBossInput('');
    setBossLog(`${meta.name} engaged! Answer accurately to strike.`);
    setBossOutcome('none');
  };

  const submitBossTurn = (answerRaw: string) => {
    const meta = BOSSES.find((b) => b.id === activeBossId)!;
    const q = bossQuestions[bossQIdx];
    const clean = answerRaw.trim().replace(',', '.');
    const isCorrect =
      q.format === 'numeric'
        ? Number(clean) === q.acceptedNumeric
        : clean === q.correctAnswer;

    onRecordTopic(
      q.topic,
      isCorrect,
      isCorrect ? 'confident' : 'unsure',
      isCorrect
        ? undefined
        : {
            prompt: q.prompt,
            userAnswer: answerRaw,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            misconceptionHint: q.misconceptionHint,
          }
    );

    const dmgToBoss = Math.ceil(100 / bossQuestions.length);
    const dmgToPlayer = 34;

    let nextBossHp = bossHp;
    let nextPlayerHp = playerHp;

    if (isCorrect) {
      soundFX.bossHit();
      nextBossHp = Math.max(0, bossHp - dmgToBoss);
      setBossHp(nextBossHp);
      setBossLog(`Direct hit! ${q.explanation}`);
    } else {
      soundFX.error();
      nextPlayerHp = Math.max(0, playerHp - dmgToPlayer);
      setPlayerHp(nextPlayerHp);
      setBossLog(`Counter-attack! Correct answer: ${q.correctAnswer}. ${q.explanation}`);
    }

    setBossInput('');

    if (nextBossHp <= 0 || (isCorrect && bossQIdx + 1 >= bossQuestions.length)) {
      soundFX.levelUp();
      setBossHp(0);
      setBossOutcome('win');
      onDefeatBoss(meta.id, meta.xp, meta.coins);
      return;
    }

    if (nextPlayerHp <= 0) {
      setBossOutcome('lose');
      return;
    }

    if (bossQIdx + 1 < bossQuestions.length) {
      setBossQIdx((i) => i + 1);
    } else {
      setBossOutcome(nextBossHp <= 40 ? 'win' : 'lose');
      if (nextBossHp <= 40) onDefeatBoss(meta.id, meta.xp, meta.coins);
    }
  };

  const startSpeedResearch = () => {
    soundFX.click();
    setSpeedQuestions(getMixedQuestions(10));
    setSpeedIdx(0);
    setSpeedScore(0);
    setSpeedTime(60);
    setSpeedInput('');
    setSpeedDone(false);
    setSpeedActive(true);
  };

  const answerSpeed = (ans: string) => {
    const q = speedQuestions[speedIdx];
    const clean = ans.trim().replace(',', '.');
    const ok =
      q.format === 'numeric'
        ? Number(clean) === q.acceptedNumeric
        : clean === q.correctAnswer;

    if (ok) {
      soundFX.success();
      setSpeedScore((s) => s + 1);
    } else {
      soundFX.error();
    }
    onRecordTopic(q.topic, ok, ok ? 'confident' : 'guessing');
    setSpeedInput('');

    if (speedIdx + 1 >= speedQuestions.length) {
      setSpeedDone(true);
      setSpeedActive(false);
      onAwardXp((speedScore + (ok ? 1 : 0)) * 15, (speedScore + (ok ? 1 : 0)) * 5);
    } else {
      setSpeedIdx((i) => i + 1);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-cyan-400">Interactive Simulation Challenges</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            5 Special Research Game Modes
          </h1>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-[#0D1322] p-1">
          {[
            { id: 'escape_room' as GameModeId, label: 'Escape Room', icon: KeyRound },
            { id: 'breeding_sim' as GameModeId, label: 'Breeding Sim', icon: Dna },
            { id: 'lab_disaster' as GameModeId, label: 'Lab Disaster', icon: AlertOctagon },
            { id: 'boss_battle' as GameModeId, label: 'Boss Battles', icon: Swords },
            { id: 'speed_research' as GameModeId, label: 'Speed Research', icon: Timer },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setActiveMode(m.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeMode === m.id
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE A: SCIENCE ESCAPE ROOM */}
      {activeMode === 'escape_room' && (
        <div className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-100">
              Mode A: Science Escape Room
            </h2>
            <span className="font-mono text-xs text-cyan-300 tabular-nums">
              Chamber {escaped ? 4 : chamberIdx + 1} / 4
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {ESCAPE_CHAMBERS.map((c, idx) => (
              <div
                key={c.id}
                className={`h-2 rounded-full ${
                  escaped || idx < chamberIdx
                    ? 'bg-lime-400'
                    : idx === chamberIdx
                    ? 'bg-cyan-400'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>

          {escaped ? (
            <div className="space-y-4 rounded-xl border border-lime-500/40 bg-lime-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-lime-400" />
              <p className="font-display text-lg font-bold text-slate-100">
                Containment Facility Escaped!
              </p>
              <p className="text-xs text-slate-300">{escapeFeedback}</p>
              <button
                type="button"
                onClick={() => {
                  setChamberIdx(0);
                  setEscaped(false);
                  setEscapeFeedback('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Replay Escape Room
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-5">
                <p className="text-xs font-semibold text-cyan-400">
                  {ESCAPE_CHAMBERS[chamberIdx].title}
                </p>
                <p className="mt-2 text-base font-medium text-slate-100">
                  {ESCAPE_CHAMBERS[chamberIdx].puzzle}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ESCAPE_CHAMBERS[chamberIdx].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleEscapeChoice(opt)}
                    className="rounded-lg border border-slate-700 bg-[#090E1A] p-3.5 text-left text-xs font-medium text-slate-200 hover:border-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {escapeFeedback && <p className="text-xs text-amber-300">{escapeFeedback}</p>}
            </div>
          )}
        </div>
      )}

      {/* MODE B: GENETIC BREEDING SIMULATOR */}
      {activeMode === 'breeding_sim' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-slate-100">
              Mode B: Genetic Breeding Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Freely combine parent genotypes and inspect dynamically computed gametes, Punnett squares, and ratios.
            </p>

            <div className="flex gap-2">
              {[
                { id: 'mono_complete' as const, label: 'Monohibrid Dominan' },
                { id: 'mono_inter' as const, label: 'Intermediet' },
                { id: 'dihybrid' as const, label: 'Dihibrid' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setSimType(t.id);
                    if (t.id === 'mono_complete') {
                      setSimP1('Mm');
                      setSimP2('Mm');
                    } else if (t.id === 'mono_inter') {
                      setSimP1('Rr');
                      setSimP2('Rr');
                    } else {
                      setSimP1('HhBb');
                      setSimP2('HHbb');
                    }
                  }}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                    simType === t.id
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {simType === 'dihybrid' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300">Parent 1</label>
                  <select
                    value={simP1}
                    onChange={(e) => setSimP1(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090E1A] p-2 font-mono text-xs text-slate-100"
                  >
                    {['HHBB', 'HHbb', 'hhBB', 'HhBb', 'hhbb'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300">Parent 2</label>
                  <select
                    value={simP2}
                    onChange={(e) => setSimP2(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090E1A] p-2 font-mono text-xs text-slate-100"
                  >
                    {['HHbb', 'HhBb', 'hhBB', 'HHBB', 'hhbb'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300">Parent 1</label>
                  <select
                    value={simP1}
                    onChange={(e) => setSimP1(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090E1A] p-2 font-mono text-xs text-slate-100"
                  >
                    {(simType === 'mono_inter' ? ['RR', 'Rr', 'rr'] : ['MM', 'Mm', 'mm']).map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300">Parent 2</label>
                  <select
                    value={simP2}
                    onChange={(e) => setSimP2(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090E1A] p-2 font-mono text-xs text-slate-100"
                  >
                    {(simType === 'mono_inter' ? ['RR', 'Rr', 'rr'] : ['MM', 'Mm', 'mm']).map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Offspring Sample Size (N)</span>
                <span className="font-mono font-bold text-cyan-300 tabular-nums">{simN}</span>
              </div>
              <input
                type="range"
                min={4}
                max={120}
                step={4}
                value={simN}
                onChange={(e) => setSimN(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-400"
              />
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3 font-mono text-xs text-slate-300">
              <div>P1 Gametes: {generateGametes(simResult.parent1).join(', ')}</div>
              <div className="mt-1">P2 Gametes: {generateGametes(simResult.parent2).join(', ')}</div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-xs">
                <thead>
                  <tr>
                    <th className="border border-slate-800 bg-[#090E1A] p-2 text-slate-500">
                      {simResult.parent1} × {simResult.parent2}
                    </th>
                    {simResult.gametes2.map((g, i) => (
                      <th key={i} className="border border-slate-800 bg-[#090E1A] p-2 text-violet-300">{g}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {simResult.grid.map((row, ri) => (
                    <tr key={ri}>
                      <th className="border border-slate-800 bg-[#090E1A] p-2 text-cyan-300">
                        {simResult.gametes1[ri]}
                      </th>
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-slate-800 p-2">
                          <div className="font-bold text-slate-100">{cell.genotype}</div>
                          <div className="font-sans text-[10px] text-slate-400">{cell.phenotype}</div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                <p className="text-xs font-semibold text-cyan-400">Genotype Ratios (N = {simN})</p>
                {simResult.genotypeRatios.map((r) => (
                  <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                    <span>{r.label} ({r.fraction})</span>
                    <strong>{calculateExpectedOffspring(simN, r.count, simResult.totalCells)}</strong>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                <p className="text-xs font-semibold text-lime-400">Phenotype Ratios (N = {simN})</p>
                {simResult.phenotypeRatios.map((r) => (
                  <div key={r.label} className="mt-1 flex justify-between font-mono text-xs tabular-nums">
                    <span className="truncate pr-2">{r.label} ({r.fraction})</span>
                    <strong>{calculateExpectedOffspring(simN, r.count, simResult.totalCells)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE C: LABORATORY DISASTER */}
      {activeMode === 'lab_disaster' && (
        <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center gap-2 text-amber-400">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Mode C: Laboratory Disaster Triage
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {DISASTER_CASES.map((d) => (
              <div key={d.id} className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 space-y-3">
                <p className="text-sm font-bold text-rose-300">{d.title}</p>
                <p className="text-xs text-slate-300">{d.report}</p>
                <div className="space-y-1.5">
                  {d.fixOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setDisasterPicks((p) => ({ ...p, [d.id]: opt }));
                      }}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs cursor-pointer ${
                        disasterPicks[d.id] === opt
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
            onClick={verifyDisasters}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Deploy All Fixes
          </button>
          {disasterMsg && <p className="text-xs text-cyan-300">{disasterMsg}</p>}
        </div>
      )}

      {/* MODE D: BOSS BATTLES */}
      {activeMode === 'boss_battle' && (
        <div className="space-y-6">
          {!activeBossId ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BOSSES.map((b) => {
                const defeated = player.bossesDefeated.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 ${
                      defeated
                        ? 'border-lime-500/40 bg-[#0E1826]'
                        : 'border-slate-800 bg-[#0D1322]'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>{b.rounds} Rounds</span>
                        <span className="font-mono text-amber-300">+{b.xp} XP</span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-slate-100">
                        {b.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">{b.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startBoss(b.id)}
                      className="mt-5 w-full rounded-lg bg-violet-600 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
                    >
                      {defeated ? 'Rematch Boss' : 'Challenge Boss'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-100">
                  {BOSSES.find((b) => b.id === activeBossId)?.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveBossId(null)}
                  className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Retreat
                </button>
              </div>

              {/* HP Bars */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-cyan-300">Researcher Integrity</span>
                    <span className="font-mono tabular-nums">{playerHp}%</span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full bg-cyan-400 transition-all" style={{ width: `${playerHp}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-rose-300">Boss Shield</span>
                    <span className="font-mono tabular-nums">{bossHp}%</span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full bg-rose-500 transition-all" style={{ width: `${bossHp}%` }} />
                  </div>
                </div>
              </div>

              {bossOutcome !== 'none' ? (
                <div className="rounded-xl border border-slate-700 bg-[#090E1A] p-6 text-center space-y-4">
                  <p className="font-display text-xl font-bold text-slate-100">
                    {bossOutcome === 'win' ? 'Boss Defeated!' : 'Shield Depleted — Try Again'}
                  </p>
                  <p className="text-xs text-slate-300">{bossLog}</p>
                  <button
                    type="button"
                    onClick={() => setActiveBossId(null)}
                    className="rounded-lg bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
                  >
                    Return to Boss Arena
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-5">
                    <p className="font-mono text-xs text-slate-400">
                      Turn {bossQIdx + 1} / {bossQuestions.length}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-100">
                      {bossQuestions[bossQIdx].prompt}
                    </p>
                  </div>

                  {bossQuestions[bossQIdx].format === 'numeric' ? (
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={bossInput}
                        onChange={(e) => setBossInput(e.target.value)}
                        placeholder="Enter numeric answer"
                        className="flex-1 rounded-lg border border-slate-700 bg-[#090E1A] px-3.5 py-2.5 font-mono text-sm text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => submitBossTurn(bossInput)}
                        className="rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
                      >
                        Strike
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5">
                      {bossQuestions[bossQIdx].options?.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => submitBossTurn(opt)}
                          className="rounded-lg border border-slate-700 bg-[#090E1A] px-4 py-3 text-left text-xs text-slate-200 hover:border-violet-400 hover:bg-violet-500/10 cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {bossLog && <p className="text-xs text-slate-300">{bossLog}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE E: SPEED RESEARCH */}
      {activeMode === 'speed_research' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-100">
              Mode E: Speed Research Sprint
            </h2>
            {speedActive && (
              <span className="font-mono text-base font-bold text-amber-300 tabular-nums">
                {speedTime}s · Score {speedScore}
              </span>
            )}
          </div>

          {!speedActive && !speedDone ? (
            <div className="py-6 text-center space-y-4">
              <p className="text-sm text-slate-300">
                Solve up to 10 mixed genetics &amp; biotechnology questions (MCQ and dynamic calculations) in 60 seconds.
              </p>
              <button
                type="button"
                onClick={startSpeedResearch}
                className="rounded-lg bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Start 60s Sprint
              </button>
            </div>
          ) : speedDone ? (
            <div className="py-6 text-center space-y-4">
              <p className="font-mono text-3xl font-bold text-lime-400 tabular-nums">
                {speedScore} / {speedQuestions.length}
              </p>
              <p className="text-xs text-slate-300">
                Sprint finished! Earned +{speedScore * 15} XP and +{speedScore * 5} Coins.
              </p>
              <button
                type="button"
                onClick={startSpeedResearch}
                className="rounded-lg bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                Run Another Sprint
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-mono text-xs text-slate-400">
                Question {speedIdx + 1} / {speedQuestions.length}
              </p>
              <p className="text-sm font-medium text-slate-100">
                {speedQuestions[speedIdx]?.prompt}
              </p>
              {speedQuestions[speedIdx]?.format === 'numeric' ? (
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={speedInput}
                    onChange={(e) => setSpeedInput(e.target.value)}
                    placeholder="Numeric answer"
                    className="flex-1 rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-sm text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => answerSpeed(speedInput)}
                    className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
                  >
                    Submit
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {speedQuestions[speedIdx]?.options?.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => answerSpeed(opt)}
                      className="rounded-lg border border-slate-700 bg-[#090E1A] px-4 py-2.5 text-left text-xs text-slate-200 hover:border-cyan-400 cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
