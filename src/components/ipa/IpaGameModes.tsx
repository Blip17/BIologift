import { useState } from 'react';
import {
  Atom,
  Bug,
  Calculator,
  CheckCircle2,
  KeyRound,
  Lock,
  Swords,
  Unlock,
} from 'lucide-react';
import { IpaGameModeId, IpaTopicKey } from '../../types/ipa';
import { doesNumericMatch } from '../../utils/ipaEngine';
import { soundFX } from '../../utils/audio';

interface IpaGameModesProps {
  onAwardXp: (xp: number, coins: number, achievementId?: string) => void;
  onDefeatBoss: (bossId: string, xp: number, coins: number) => void;
  onRecordTopic: (topic: IpaTopicKey, correct: boolean) => void;
}

const ESCAPE_CHAMBERS = [
  {
    id: 'esc_wire',
    title: 'Ruang 1 · Kunci Hambatan Kawat',
    clue: 'Kawat tembaga panjang 20 m, luas 0,5 mm², ρ = 1,7 × 10⁻⁸ Ωm. Masukkan nilai hambatannya dalam Ohm untuk membuka pintu ruang 1.',
    expected: 0.68,
    hint: 'A = 0,5 × 10⁻⁶ m². Hitung R = (1,7 × 10⁻⁸ × 20) / (0,5 × 10⁻⁶).',
    topic: 'resistance' as IpaTopicKey,
  },
  {
    id: 'esc_energy',
    title: 'Ruang 2 · Reaktor Energi & Daya',
    clue: 'Sebuah resistor 484 Ω dipasang pada 220 V. Masukkan nilai dayanya dalam Watt untuk menyalakan panel daya.',
    expected: 100,
    hint: 'Gunakan P = V² / R = 220² / 484.',
    topic: 'power_v2r' as IpaTopicKey,
  },
  {
    id: 'esc_ion',
    title: 'Ruang 3 · Brankas Muatan Ion',
    clue: 'Tentukan jumlah elektron pada ion O²⁻ jika nomor atom O adalah Z = 8.',
    expected: 10,
    hint: 'Ion bermuatan 2− menerima 2 elektron: e = 8 − (−2) = 10.',
    topic: 'ion_protons_electrons' as IpaTopicKey,
  },
  {
    id: 'esc_isotope',
    title: 'Ruang 4 · Gerbang Neutron Nuklida',
    clue: 'Atom Q memiliki nomor atom Z = 6 dan nomor massa A = 14. Berapa jumlah neutronnya?',
    expected: 8,
    hint: 'Jumlah neutron N = A − Z.',
    topic: 'isotop_isobar_isoton' as IpaTopicKey,
  },
];

const MISTAKE_CASES = [
  {
    id: 'mk1',
    title: 'Kesalahan Konversi Kawat',
    badWork:
      'Siswa menghitung R kawat L = 20 m, A = 0,5 mm², ρ = 1,7×10⁻⁸ Ωm sebagai: R = (1,7×10⁻⁸ × 20) / 0,5 = 6,8×10⁻⁷ Ω.',
    options: [
      'Siswa lupa mengonversi 0,5 mm² menjadi 0,5 × 10⁻⁶ m²',
      'Siswa salah membagi panjang dengan hambat jenis',
      'Seharusnya R = ρ × A / L',
    ],
    correctIdx: 0,
    fix: 'Satuan SI luas adalah m². Karena 1 mm² = 10⁻⁶ m², pembagi wajib 0,5 × 10⁻⁶ sehingga R = 0,68 Ω.',
    topic: 'resistance' as IpaTopicKey,
  },
  {
    id: 'mk2',
    title: 'Kesalahan Rumus Energi Resistor',
    badWork:
      'Resistor 20 Ω dialiri arus 3 A selama 2 menit (120 s). Siswa menulis W = 3 × 20 × 120 = 7.200 J.',
    options: [
      'Siswa lupa menguadratkan kuat arus (seharusnya 3² = 9, hasil 21.600 J)',
      'Waktu 2 menit seharusnya sama dengan 200 detik',
      'Hambatan harus dibagi dengan arus',
    ],
    correctIdx: 0,
    fix: 'Rumus energi pada resistor adalah W = I² × R × t = 9 × 20 × 120 = 21.600 J.',
    topic: 'energy_resistor' as IpaTopicKey,
  },
  {
    id: 'mk3',
    title: 'Kesalahan Elektron Ion Positif',
    badWork:
      'Aluminium memiliki nomor atom Z = 13. Siswa menyimpulkan ion Al³⁺ memiliki 13 proton dan 16 elektron karena tandanya +3.',
    options: [
      'Ion positif (+3) terjadi karena MELEPAS 3 elektron, jadi elektronnya 13 − 3 = 10',
      'Ion Al³⁺ memiliki 16 proton dan 13 elektron',
      'Atom netral aluminium memiliki 10 proton',
    ],
    correctIdx: 0,
    fix: 'Muatan +3 berarti kehilangan 3 elektron bermuatan negatif: e = 13 − (+3) = 10 elektron.',
    topic: 'ion_protons_electrons' as IpaTopicKey,
  },
];

const CLASSIFICATION_CARDS = [
  { id: 'c1', symbol: 'He', prompt: 'Gas mulia Helium (He)', answer: 'Atom', topic: 'atom_mol_ion' as IpaTopicKey },
  { id: 'c2', symbol: 'O₂', prompt: 'Gas oksigen (O₂)', answer: 'Molekul', topic: 'atom_mol_ion' as IpaTopicKey },
  { id: 'c3', symbol: 'H₂O', prompt: 'Molekul air (H₂O)', answer: 'Molekul', topic: 'atom_mol_ion' as IpaTopicKey },
  { id: 'c4', symbol: 'Na⁺', prompt: 'Kation Natrium (Na⁺)', answer: 'Ion', topic: 'atom_mol_ion' as IpaTopicKey },
  { id: 'c5', symbol: 'Cl⁻', prompt: 'Anion Klorida (Cl⁻)', answer: 'Ion', topic: 'atom_mol_ion' as IpaTopicKey },
];

const BOSS_BATTLES = [
  {
    id: 'boss_ohm',
    name: 'Dr. Resistivitas (Boss Hambatan & Daya)',
    topic: 'appliance_iron' as IpaTopicKey,
    question:
      'Setrika 440 W (220 V) dipakai 30 menit/hari selama 30 hari. Berapakah total energi listriknya dalam kWh?',
    expected: 6.6,
    hint: '0,44 kW × 0,5 jam × 30 hari = 6,6 kWh.',
  },
  {
    id: 'boss_joule',
    name: 'Joule Sentinel (Boss Energi Listrik)',
    topic: 'energy_vit' as IpaTopicKey,
    question:
      'Alat listrik 220 V menarik arus 2 A selama 5 menit. Berapa energi listrik yang digunakan dalam Joule?',
    expected: 132000,
    hint: '220 × 2 × (5 × 60) = 132.000 J.',
  },
  {
    id: 'boss_nuklida',
    name: 'Warden Nuklida (Boss Atom & Ion)',
    topic: 'ion_protons_electrons' as IpaTopicKey,
    question:
      'Berapakah selisih antara jumlah proton (13) dan elektron (10) pada ion Al³⁺ — atau berapa elektron pada Al³⁺?',
    expected: 10,
    hint: 'Masukkan jumlah elektron ion Al³⁺ (Z = 13): 13 − 3 = 10.',
  },
];

export function IpaGameModes({
  onAwardXp,
  onDefeatBoss,
  onRecordTopic,
}: IpaGameModesProps) {
  const [mode, setMode] = useState<IpaGameModeId>('escape_room');
  const [unlockedChambers, setUnlockedChambers] = useState<string[]>([]);
  const [chamberInputs, setChamberInputs] = useState<Record<string, string>>({});
  const [chamberMsg, setChamberMsg] = useState('');

  const [mistakeChoices, setMistakeChoices] = useState<Record<string, number>>({});
  const [classChoices, setClassChoices] = useState<Record<string, string>>({});

  const [bossIdx, setBossIdx] = useState(0);
  const [bossInput, setBossInput] = useState('');
  const [bossMsg, setBossMsg] = useState('');

  // Calculation Challenge quick generator
  const [calcQIdx, setCalcQIdx] = useState(0);
  const [calcInput, setCalcInput] = useState('');
  const [calcFeedback, setCalcFeedback] = useState('');

  const QUICK_CALCS = [
    {
      prompt: 'Hitung daya alat yang melakukan usaha 36.000 J dalam 2 menit (Watt).',
      expected: 300,
      topic: 'power_wt' as IpaTopicKey,
    },
    {
      prompt: 'Hitung energi resistor 20 Ω dengan arus 3 A selama 2 menit (Joule).',
      expected: 21600,
      topic: 'energy_resistor' as IpaTopicKey,
    },
    {
      prompt: 'Setrika 440 W pada tegangan 220 V mengalirkan arus sebesar ... (Ampere).',
      expected: 2,
      topic: 'appliance_iron' as IpaTopicKey,
    },
  ];

  const handleSolveChamber = (ch: (typeof ESCAPE_CHAMBERS)[number]) => {
    const raw = chamberInputs[ch.id] || '';
    if (doesNumericMatch(raw, ch.expected)) {
      soundFX.success();
      const next = unlockedChambers.includes(ch.id)
        ? unlockedChambers
        : [...unlockedChambers, ch.id];
      setUnlockedChambers(next);
      onRecordTopic(ch.topic, true);
      onAwardXp(50, 30, next.length >= 4 ? 'ipa_escape_solver' : undefined);
      setChamberMsg(`${ch.title} terbuka! (+50 XP)`);
    } else {
      soundFX.error();
      onRecordTopic(ch.topic, false);
      setChamberMsg(`Kode belum tepat. Petunjuk: ${ch.hint}`);
    }
  };

  const activeBoss = BOSS_BATTLES[bossIdx];
  const handleFightBoss = () => {
    if (doesNumericMatch(bossInput, activeBoss.expected)) {
      soundFX.levelUp();
      onRecordTopic(activeBoss.topic, true);
      onDefeatBoss(activeBoss.id, 120, 60);
      setBossMsg(`${activeBoss.name} berhasil dikalahkan! (+120 XP)`);
    } else {
      soundFX.error();
      onRecordTopic(activeBoss.topic, false);
      setBossMsg(`Serangan gagal! Petunjuk: ${activeBoss.hint}`);
    }
  };

  const activeQuick = QUICK_CALCS[calcQIdx];
  const handleQuickCalc = () => {
    if (doesNumericMatch(calcInput, activeQuick.expected)) {
      soundFX.success();
      onRecordTopic(activeQuick.topic, true);
      onAwardXp(40, 25);
      setCalcFeedback('Tepat! (+40 XP)');
    } else {
      soundFX.error();
      onRecordTopic(activeQuick.topic, false);
      setCalcFeedback('Masih keliru, cek kembali satuan waktu (detik) atau kuadrat pada rumus.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-800 pb-5">
        <p className="text-xs font-medium text-cyan-400">Arena Gamifikasi IPA Kelas IX</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
          Mode Permainan Interaktif
        </h1>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'escape_room' as const, label: 'Science Escape Room', icon: KeyRound },
          { id: 'mistake_detector' as const, label: 'Mistake Detector', icon: Bug },
          { id: 'calculation_challenge' as const, label: 'Calculation Challenge', icon: Calculator },
          { id: 'atomic_classification' as const, label: 'Atomic Classification', icon: Atom },
          { id: 'boss_battle' as const, label: 'Boss Battles', icon: Swords },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundFX.click();
                setMode(item.id);
              }}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === item.id
                  ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                  : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: ESCAPE ROOM */}
      {mode === 'escape_room' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ESCAPE_CHAMBERS.map((ch) => {
              const opened = unlockedChambers.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`rounded-xl border p-5 space-y-3 ${
                    opened
                      ? 'border-lime-500/40 bg-lime-500/5'
                      : 'border-slate-800 bg-[#0D1322]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-100">{ch.title}</h2>
                    {opened ? (
                      <Unlock className="h-4 w-4 text-lime-400" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">{ch.clue}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chamberInputs[ch.id] || ''}
                      onChange={(e) =>
                        setChamberInputs({ ...chamberInputs, [ch.id]: e.target.value })
                      }
                      placeholder="Masukkan angka kunci..."
                      className="flex-1 rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => handleSolveChamber(ch)}
                      className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                    >
                      Buka
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {chamberMsg && <p className="text-xs font-medium text-cyan-300">{chamberMsg}</p>}
        </div>
      )}

      {/* MODE 2: MISTAKE DETECTOR */}
      {mode === 'mistake_detector' && (
        <div className="space-y-4">
          {MISTAKE_CASES.map((mc) => {
            const picked = mistakeChoices[mc.id];
            const isRight = picked === mc.correctIdx;
            return (
              <div key={mc.id} className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-amber-300">{mc.title}</h2>
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-100">
                  {mc.badWork}
                </p>
                <div className="space-y-2">
                  {mc.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setMistakeChoices({ ...mistakeChoices, [mc.id]: idx });
                        if (idx === mc.correctIdx) {
                          soundFX.success();
                          onRecordTopic(mc.topic, true);
                          onAwardXp(35, 20);
                        } else {
                          soundFX.error();
                          onRecordTopic(mc.topic, false);
                        }
                      }}
                      className={`block w-full rounded-lg border px-4 py-2.5 text-left text-xs cursor-pointer ${
                        picked === idx
                          ? idx === mc.correctIdx
                            ? 'border-lime-400 bg-lime-500/15 text-lime-200'
                            : 'border-rose-400 bg-rose-500/15 text-rose-200'
                          : 'border-slate-800 bg-[#090E1A] text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {picked !== undefined && (
                  <p className={`text-xs ${isRight ? 'text-lime-300' : 'text-amber-300'}`}>
                    {isRight ? `${mc.fix} (+35 XP)` : 'Analisis ulang konversi satuan atau pangkat pada rumus.'}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 3: CALCULATION CHALLENGE */}
      {mode === 'calculation_challenge' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-4">
          <div className="flex gap-2">
            {QUICK_CALCS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setCalcQIdx(idx);
                  setCalcInput('');
                  setCalcFeedback('');
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  calcQIdx === idx
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 text-slate-300'
                }`}
              >
                Tantangan {idx + 1}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-100">{activeQuick.prompt}</p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={calcInput}
              onChange={(e) => setCalcInput(e.target.value)}
              placeholder="Ketik angka jawaban..."
              className="w-60 rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100"
            />
            <button
              type="button"
              onClick={handleQuickCalc}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              Periksa (+40 XP)
            </button>
          </div>
          {calcFeedback && <p className="text-xs text-cyan-300">{calcFeedback}</p>}
        </div>
      )}

      {/* MODE 4: ATOMIC CLASSIFICATION */}
      {mode === 'atomic_classification' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLASSIFICATION_CARDS.map((card) => {
            const picked = classChoices[card.id];
            const ok = picked === card.answer;
            return (
              <div
                key={card.id}
                className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-bold text-cyan-300">{card.symbol}</span>
                  {ok && <CheckCircle2 className="h-4 w-4 text-lime-400" />}
                </div>
                <p className="text-xs text-slate-400">{card.prompt}</p>
                <div className="grid grid-cols-3 gap-2">
                  {['Atom', 'Molekul', 'Ion'].map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => {
                        setClassChoices({ ...classChoices, [card.id]: kind });
                        if (kind === card.answer) {
                          soundFX.success();
                          onRecordTopic(card.topic, true);
                          onAwardXp(20, 10);
                        } else {
                          soundFX.error();
                          onRecordTopic(card.topic, false);
                        }
                      }}
                      className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                        picked === kind
                          ? kind === card.answer
                            ? 'border-lime-400 bg-lime-500/20 text-lime-200'
                            : 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-slate-700 bg-[#090E1A] text-slate-200'
                      }`}
                    >
                      {kind}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 5: BOSS BATTLES */}
      {mode === 'boss_battle' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {BOSS_BATTLES.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setBossIdx(idx);
                  setBossInput('');
                  setBossMsg('');
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  bossIdx === idx
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 text-slate-300'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-amber-300">{activeBoss.name}</h2>
            <p className="text-sm text-slate-200">{activeBoss.question}</p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={bossInput}
                onChange={(e) => setBossInput(e.target.value)}
                placeholder="Jawaban numerik..."
                className="w-60 rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={handleFightBoss}
                className="rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                Serang Boss (+120 XP)
              </button>
            </div>
            {bossMsg && <p className="text-xs text-cyan-300">{bossMsg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
