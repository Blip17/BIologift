import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Atom,
  CheckCircle2,
  Flame,
  Gauge,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { IpaModuleId } from '../../types/ipa';
import { soundFX } from '../../utils/audio';

interface SimulationProps {
  moduleId: IpaModuleId;
  onCompleteLab: (activityId: string, xp: number, coins: number) => void;
}

const MATERIALS = [
  { id: 'copper', name: 'Tembaga (Cu)', rhoMantissa: 1.7, rhoExp: -8, rho: 1.7e-8 },
  { id: 'silver', name: 'Perak (Ag)', rhoMantissa: 1.59, rhoExp: -8, rho: 1.59e-8 },
  { id: 'aluminum', name: 'Aluminium (Al)', rhoMantissa: 2.8, rhoExp: -8, rho: 2.8e-8 },
  { id: 'nichrome', name: 'Nikrom (Ni-Cr)', rhoMantissa: 1.1, rhoExp: -6, rho: 1.1e-6 },
];

/* -------------------- MODULE 1: WIRE RESISTANCE LAB -------------------- */
function WireResistanceLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [matId, setMatId] = useState('copper');
  const [lengthM, setLengthM] = useState(20);
  const [areaMm2, setAreaMm2] = useState(0.5);
  const [savedTrial, setSavedTrial] = useState<{
    mat: string;
    L: number;
    A: number;
    R: number;
  } | null>(null);
  const [labVerified, setLabVerified] = useState(false);

  const mat = MATERIALS.find((m) => m.id === matId) || MATERIALS[0];
  const areaM2 = areaMm2 * 1e-6;
  const resistance = (mat.rho * lengthM) / areaM2;

  const wireThicknessPx = Math.max(8, Math.min(44, Math.round(areaMm2 * 18)));
  const wireWidthPct = Math.max(24, Math.min(100, Math.round((lengthM / 50) * 100)));

  const handleVerifyLab = () => {
    soundFX.success();
    setLabVerified(true);
    onCompleteLab();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Parameter Kawat Penghantar
            </h3>
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setMatId('copper');
                setLengthM(20);
                setAreaMm2(0.5);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              Preset Soal 1
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Bahan Konduktor (Hambat Jenis ρ)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MATERIALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setMatId(m.id);
                  }}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    matId === m.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold">{m.name}</div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {m.rhoMantissa} × 10^{m.rhoExp} Ωm
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Panjang Kawat (L)</span>
              <span className="font-mono tabular-nums text-cyan-300">{lengthM} m</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Luas Penampang (A)</span>
              <span className="font-mono tabular-nums text-lime-300">
                {areaMm2.toFixed(1)} mm² = {(areaMm2 * 1).toFixed(1)} × 10⁻⁶ m²
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.4}
              step={0.1}
              value={areaMm2}
              onChange={(e) => setAreaMm2(Number(e.target.value))}
              className="w-full accent-lime-400 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                soundFX.click();
                setSavedTrial({ mat: mat.name, L: lengthM, A: areaMm2, R: resistance });
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer"
            >
              Simpan Data Pembanding
            </button>
            <button
              type="button"
              onClick={handleVerifyLab}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              {labVerified ? 'Eksperimen Tercatat (+30 XP)' : 'Catat Hasil Lab (+30 XP)'}
            </button>
          </div>
        </div>

        {/* Visual Lab & Readout */}
        <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <p className="text-xs text-slate-400">Hambatan Terukur (R = ρ × L / A)</p>
              <p className="font-mono text-3xl font-bold text-cyan-300 tabular-nums">
                {resistance >= 10 ? resistance.toFixed(2) : resistance.toFixed(3).replace(/0$/, '')}{' '}
                <span className="text-sm font-normal text-slate-400">Ω</span>
              </p>
            </div>
            <div className="font-mono text-xs text-slate-400 text-right tabular-nums">
              <div>L = {lengthM} m</div>
              <div>A = {areaMm2.toFixed(1)} × 10⁻⁶ m²</div>
            </div>
          </div>

          {/* Interactive SVG Wire Cross-section */}
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4">
            <p className="text-xs font-medium text-slate-300 mb-3">
              Visualisasi Jalur Elektron dalam Kawat ({mat.name})
            </p>
            <div className="flex items-center gap-3">
              <div
                className="relative flex items-center overflow-hidden rounded-full border border-cyan-500/40 bg-gradient-to-r from-cyan-950/60 via-slate-800 to-cyan-950/60 transition-all duration-200"
                style={{ width: `${wireWidthPct}%`, height: `${wireThicknessPx}px` }}
              >
                <div className="flex w-full justify-around px-2">
                  {[1, 2, 3, 4, 5].map((dot) => (
                    <span
                      key={dot}
                      className="h-2 w-2 rounded-full bg-cyan-300 opacity-85"
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {lengthM > 25
                ? 'Kawat lebih panjang membuat elektron bertumbukan dengan lebih banyak ion logam sehingga hambatan meningkat.'
                : areaMm2 >= 1.2
                ? 'Penampang kawat lebih lebar memberi ruang lebih luas bagi elektron bergerak sehingga hambatan turun.'
                : 'Penampang sempit membatasi jalur aliran elektron sehingga hambatan lebih besar dibanding kawat tebal.'}
            </p>
          </div>

          {/* Formula Step Substitution */}
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5 font-mono text-xs text-slate-300 space-y-1">
            <div>1. Konversi: A = {areaMm2.toFixed(1)} mm² = {areaMm2.toFixed(1)} × 10⁻⁶ m²</div>
            <div>
              2. Hitung: R = ({mat.rhoMantissa} × 10^{mat.rhoExp} × {lengthM}) / ({areaMm2.toFixed(1)} × 10⁻⁶)
            </div>
            <div className="text-lime-300 font-semibold">
              3. Hasil: R = {resistance >= 10 ? resistance.toFixed(2) : Number(resistance.toFixed(4))} Ω
            </div>
          </div>

          {savedTrial && (
            <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                Pembanding tersimpan: <strong>{savedTrial.mat}</strong> · L={savedTrial.L} m · A={savedTrial.A} mm² →{' '}
                <strong className="font-mono text-violet-300">{savedTrial.R.toFixed(3)} Ω</strong>
              </span>
              <span className="font-mono text-cyan-300">
                Rasio saat ini: {(resistance / savedTrial.R).toFixed(2)}×
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 2: ELECTRICAL ENERGY (V*I*t) -------------------- */
function EnergyVitLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [voltage, setVoltage] = useState(220);
  const [current, setCurrent] = useState(2);
  const [minutes, setMinutes] = useState(5);
  const [done, setDone] = useState(false);

  const seconds = minutes * 60;
  const energyJ = voltage * current * seconds;
  const meterPct = Math.min(100, Math.round((energyJ / 300000) * 100));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Pengatur Tegangan, Arus &amp; Waktu
          </h3>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setVoltage(220);
              setCurrent(2);
              setMinutes(5);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Preset Soal 2
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Tegangan (V)</span>
            <span className="font-mono tabular-nums text-cyan-300">{voltage} V</span>
          </div>
          <input
            type="range"
            min={50}
            max={240}
            step={10}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Kuat Arus (I)</span>
            <span className="font-mono tabular-nums text-lime-300">{current} A</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={current}
            onChange={(e) => setCurrent(Number(e.target.value))}
            className="w-full accent-lime-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Waktu Operasi (t)</span>
            <span className="font-mono tabular-nums text-amber-300">
              {minutes} menit ({seconds} detik)
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.success();
            setDone(true);
            onCompleteLab();
          }}
          className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          {done ? 'Simulasi Tercatat (+30 XP)' : 'Catat Pengukuran Energi (+30 XP)'}
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs text-slate-400">Energi Listrik Total (W = V × I × t)</p>
            <p className="font-mono text-3xl font-bold text-lime-300 tabular-nums">
              {energyJ.toLocaleString('id-ID')} <span className="text-sm font-normal text-slate-400">J</span>
            </p>
          </div>
          <div className="text-right font-mono text-xs text-slate-400 tabular-nums">
            <div>Daya sesaat: {(voltage * current).toLocaleString('id-ID')} W</div>
            <div>{(energyJ / 1000).toFixed(1)} kJ</div>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-800 bg-[#070B14] p-4">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-cyan-400" />
              Meteran Konsumsi Energi
            </span>
            <span className="font-mono tabular-nums">{meterPct}% skala lab</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-lime-400 transition-all duration-200"
              style={{ width: `${meterPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 font-mono text-xs text-slate-300 space-y-1.5">
          <div>1. Konversi waktu: t = {minutes} menit × 60 = {seconds} s</div>
          <div>2. Substitusi: W = {voltage} V × {current} A × {seconds} s</div>
          <div className="text-cyan-300 font-semibold">
            3. Hasil: W = {energyJ.toLocaleString('id-ID')} J
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 3: RESISTOR ENERGY (I²*R*t) -------------------- */
function ResistorJouleLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [current, setCurrent] = useState(3);
  const [resistance, setResistance] = useState(20);
  const [minutes, setMinutes] = useState(2);
  const [done, setDone] = useState(false);

  const seconds = minutes * 60;
  const energyJ = current * current * resistance * seconds;
  const doubledEnergyJ = (current * 2) ** 2 * resistance * seconds;
  const heatRatio = Math.min(100, Math.round((energyJ / 120000) * 100));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Eksperimen Pemanasan Resistor
          </h3>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setCurrent(3);
              setResistance(20);
              setMinutes(2);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Preset Soal 3
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Kuat Arus (I) — Dikuadratkan!</span>
            <span className="font-mono tabular-nums text-amber-300">
              {current} A (I² = {current * current})
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={current}
            onChange={(e) => setCurrent(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Hambatan Resistor (R)</span>
            <span className="font-mono tabular-nums text-cyan-300">{resistance} Ω</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Waktu (t)</span>
            <span className="font-mono tabular-nums text-lime-300">
              {minutes} menit ({seconds} s)
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-full accent-lime-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.success();
            setDone(true);
            onCompleteLab();
          }}
          className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          {done ? 'Eksperimen Tercatat (+30 XP)' : 'Catat Eksperimen Resistor (+30 XP)'}
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs text-slate-400">Energi Panas Joule (W = I² × R × t)</p>
            <p className="font-mono text-3xl font-bold text-amber-300 tabular-nums">
              {energyJ.toLocaleString('id-ID')} <span className="text-sm font-normal text-slate-400">J</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
            <Flame className="h-4 w-4" />
            Intensitas Kalor {heatRatio}%
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
            <p className="text-xs text-slate-400">Arus Saat Ini ({current} A)</p>
            <p className="mt-1 font-mono text-lg font-bold text-cyan-300 tabular-nums">
              {energyJ.toLocaleString('id-ID')} J
            </p>
            <div className="mt-2 h-2 w-full rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-cyan-400" style={{ width: '25%' }} />
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
            <p className="text-xs text-amber-200">Jika Arus 2× ({current * 2} A) → Energi 4×!</p>
            <p className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
              {doubledEnergyJ.toLocaleString('id-ID')} J
            </p>
            <div className="mt-2 h-2 w-full rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-amber-400" style={{ width: '100%' }} />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5 font-mono text-xs text-slate-300 space-y-1">
          <div>1. Waktu: t = {minutes} × 60 = {seconds} s</div>
          <div>2. Kuadrat arus: I² = {current}² = {current * current}</div>
          <div className="text-lime-300 font-semibold">
            3. W = {current * current} × {resistance} × {seconds} = {energyJ.toLocaleString('id-ID')} J
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 4: POWER FROM W/t -------------------- */
function PowerComparisonLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [workJ, setWorkJ] = useState(36000);
  const [minutesA, setMinutesA] = useState(2);
  const [minutesB, setMinutesB] = useState(4);
  const [done, setDone] = useState(false);

  const powerA = workJ / (minutesA * 60);
  const powerB = workJ / (minutesB * 60);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Lab Perbandingan Laju Daya (P = W / t)
          </h3>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setWorkJ(36000);
              setMinutesA(2);
              setMinutesB(4);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Preset Soal 4
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Usaha / Energi Sama (W)</span>
            <span className="font-mono tabular-nums text-cyan-300">{workJ.toLocaleString('id-ID')} J</span>
          </div>
          <input
            type="range"
            min={12000}
            max={72000}
            step={6000}
            value={workJ}
            onChange={(e) => setWorkJ(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Waktu Alat A (t₁)</span>
            <span className="font-mono tabular-nums text-lime-300">{minutesA} menit ({minutesA * 60} s)</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={minutesA}
            onChange={(e) => setMinutesA(Number(e.target.value))}
            className="w-full accent-lime-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Waktu Alat B (t₂)</span>
            <span className="font-mono tabular-nums text-violet-300">{minutesB} menit ({minutesB * 60} s)</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={minutesB}
            onChange={(e) => setMinutesB(Number(e.target.value))}
            className="w-full accent-violet-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.success();
            setDone(true);
            onCompleteLab();
          }}
          className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          {done ? 'Pengukuran Tercatat (+30 XP)' : 'Catat Perbandingan Daya (+30 XP)'}
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-cyan-500/30 bg-[#0D1322] p-4">
            <p className="text-xs text-slate-400">Perangkat A ({minutesA} menit)</p>
            <p className="mt-1 font-mono text-3xl font-bold text-cyan-300 tabular-nums">
              {powerA.toFixed(0)} <span className="text-sm font-normal text-slate-400">W</span>
            </p>
            <p className="mt-2 font-mono text-[11px] text-slate-400">
              P = {workJ.toLocaleString('id-ID')} / {minutesA * 60} s
            </p>
          </div>
          <div className="rounded-lg border border-violet-500/30 bg-[#0D1322] p-4">
            <p className="text-xs text-slate-400">Perangkat B ({minutesB} menit)</p>
            <p className="mt-1 font-mono text-3xl font-bold text-violet-300 tabular-nums">
              {powerB.toFixed(0)} <span className="text-sm font-normal text-slate-400">W</span>
            </p>
            <p className="mt-2 font-mono text-[11px] text-slate-400">
              P = {workJ.toLocaleString('id-ID')} / {minutesB * 60} s
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 text-xs leading-relaxed text-slate-300">
          <strong className="text-lime-300">Kesimpulan Konsep:</strong>{' '}
          {minutesA < minutesB
            ? `Kedua alat melakukan usaha yang sama (${workJ.toLocaleString('id-ID')} J), tetapi Alat A selesai lebih cepat sehingga memiliki daya lebih besar (${powerA.toFixed(0)} W vs ${powerB.toFixed(0)} W).`
            : minutesA > minutesB
            ? `Alat B bekerja lebih cepat sehingga dayanya lebih besar (${powerB.toFixed(0)} W vs ${powerA.toFixed(0)} W).`
            : 'Karena usaha dan waktunya sama, daya kedua alat identik.'}
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 5: POWER FROM V² / R -------------------- */
function PowerV2RLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [voltage, setVoltage] = useState(220);
  const [resistance, setResistance] = useState(484);
  const [done, setDone] = useState(false);

  const power = (voltage * voltage) / resistance;
  const current = voltage / resistance;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Eksperimen Tegangan &amp; Hambatan
          </h3>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setVoltage(220);
              setResistance(484);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Preset Soal 5
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Tegangan Sumber (V)</span>
            <span className="font-mono tabular-nums text-cyan-300">{voltage} V</span>
          </div>
          <input
            type="range"
            min={110}
            max={240}
            step={10}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Hambatan Resistor (R)</span>
            <span className="font-mono tabular-nums text-amber-300">{resistance} Ω</span>
          </div>
          <input
            type="range"
            min={121}
            max={968}
            step={121}
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.success();
            setDone(true);
            onCompleteLab();
          }}
          className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          {done ? 'Eksperimen Tercatat (+30 XP)' : 'Catat Eksperimen Daya (+30 XP)'}
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs text-slate-400">Daya Listrik (P = V² / R)</p>
            <p className="font-mono text-3xl font-bold text-lime-300 tabular-nums">
              {power.toFixed(1).replace(/\.0$/, '')}{' '}
              <span className="text-sm font-normal text-slate-400">W</span>
            </p>
          </div>
          <div className="text-right font-mono text-xs text-slate-400 tabular-nums">
            <div>Arus I = V/R = {current.toFixed(2)} A</div>
            <div>V² = {(voltage * voltage).toLocaleString('id-ID')}</div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 font-mono text-xs text-slate-300 space-y-1">
          <div>1. Kuadratkan tegangan: V² = {voltage}² = {(voltage * voltage).toLocaleString('id-ID')}</div>
          <div>2. Bagi dengan hambatan: P = {(voltage * voltage).toLocaleString('id-ID')} / {resistance}</div>
          <div className="text-cyan-300 font-semibold">
            3. Daya terukur: P = {power.toFixed(1).replace(/\.0$/, '')} W
          </div>
        </div>

        <p className="text-xs text-slate-300">
          Jika tegangan digandakan menjadi 2× lipat pada resistor yang sama, daya melonjak menjadi 4× lipat karena P sebanding dengan V². Sebaliknya, memperbesar hambatan R justru menurunkan daya.
        </p>
      </div>
    </div>
  );
}

/* -------------------- MODULE 6: APPLIANCE MANAGER (SETRIKA & kWh) -------------------- */
const APPLIANCES = [
  { id: 'iron', name: 'Setrika Listrik (Soal 6)', watts: 440, volts: 220, mins: 30 },
  { id: 'rice', name: 'Penanak Nasi (Rice Cooker)', watts: 350, volts: 220, mins: 60 },
  { id: 'ac', name: 'Pendingin Ruangan (AC)', watts: 770, volts: 220, mins: 240 },
  { id: 'led', name: 'Lampu LED Belajar', watts: 22, volts: 220, mins: 300 },
];

function ApplianceManagerLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [selectedId, setSelectedId] = useState('iron');
  const [watts, setWatts] = useState(440);
  const [volts, setVolts] = useState(220);
  const [minutesPerDay, setMinutesPerDay] = useState(30);
  const [days, setDays] = useState(30);
  const [done, setDone] = useState(false);

  const currentA = watts / volts;
  const dailySeconds = minutesPerDay * 60;
  const dailyJoules = watts * dailySeconds;
  const dailyKwh = (watts / 1000) * (minutesPerDay / 60);
  const periodKwh = dailyKwh * days;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-5">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Manajemen Daya Peralatan Rumah Tangga
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {APPLIANCES.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                soundFX.click();
                setSelectedId(app.id);
                setWatts(app.watts);
                setVolts(app.volts);
                setMinutesPerDay(app.mins);
                setDays(30);
              }}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer ${
                selectedId === app.id
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
              }`}
            >
              <span className="font-medium">{app.name}</span>
              <span className="font-mono text-slate-400">{app.watts} W</span>
            </button>
          ))}
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Daya Alat (P)</span>
            <span className="font-mono tabular-nums text-cyan-300">
              {watts} W ({(watts / 1000).toFixed(2)} kW)
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={1100}
            step={20}
            value={watts}
            onChange={(e) => setWatts(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Lama Pakai Harian</span>
            <span className="font-mono tabular-nums text-lime-300">
              {minutesPerDay} menit ({(minutesPerDay / 60).toFixed(2)} jam)
            </span>
          </div>
          <input
            type="range"
            min={15}
            max={360}
            step={15}
            value={minutesPerDay}
            onChange={(e) => setMinutesPerDay(Number(e.target.value))}
            className="w-full accent-lime-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.success();
            setDone(true);
            onCompleteLab();
          }}
          className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          {done ? 'Audit Listrik Tercatat (+35 XP)' : 'Catat Audit Listrik kWh (+35 XP)'}
        </button>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-7">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5">
            <p className="text-[11px] text-slate-400">a. Kuat Arus (I = P/V)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
              {currentA.toFixed(2).replace(/\.00$/, '')} A
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5">
            <p className="text-[11px] text-slate-400">b. Energi / Hari (J)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-lime-300 tabular-nums">
              {dailyJoules.toLocaleString('id-ID')} J
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
            <p className="text-[11px] text-amber-200">c. Energi {days} Hari (kWh)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {periodKwh.toFixed(2).replace(/0$/, '')} kWh
            </p>
          </div>
        </div>

        {/* Visual kWh Meter */}
        <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2">
          <div className="flex justify-between text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-300" />
              Meteran kWh ({days} hari)
            </span>
            <span className="font-mono tabular-nums text-amber-300">
              Harian: {dailyKwh.toFixed(3).replace(/0$/, '')} kWh
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-400 transition-all duration-200"
              style={{ width: `${Math.min(100, Math.round((periodKwh / 50) * 100))}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 font-mono text-xs text-slate-300 space-y-1">
          <div>a. I = {watts} / {volts} = {currentA.toFixed(2).replace(/\.00$/, '')} A</div>
          <div>b. t = {minutesPerDay} × 60 = {dailySeconds.toLocaleString('id-ID')} s → W = {watts} × {dailySeconds.toLocaleString('id-ID')} = {dailyJoules.toLocaleString('id-ID')} J</div>
          <div className="text-amber-300">
            c. {(watts / 1000).toFixed(2)} kW × {(minutesPerDay / 60).toFixed(2)} jam × {days} hari = {periodKwh.toFixed(2).replace(/0$/, '')} kWh
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 7: ATOM, MOLEKUL, DAN ION -------------------- */
const PARTICLE_ITEMS = [
  { symbol: 'He', name: 'Helium', kind: 'atom' as const, p: 2, n: 2, e: 2, reason: 'Satu atom tunggal netral (2 proton = 2 elektron).' },
  { symbol: 'O₂', name: 'Gas Oksigen', kind: 'molekul' as const, p: 16, n: 16, e: 16, reason: 'Dua atom oksigen berikatan membentuk molekul unsur.' },
  { symbol: 'H₂O', name: 'Air', kind: 'molekul' as const, p: 10, n: 8, e: 10, reason: 'Gabungan atom H dan O yang berikatan membentuk molekul senyawa.' },
  { symbol: 'Na⁺', name: 'Ion Natrium', kind: 'ion' as const, p: 11, n: 12, e: 10, reason: 'Melepas 1 elektron sehingga bermuatan positif (+1) — kation.' },
  { symbol: 'Cl⁻', name: 'Ion Klorida', kind: 'ion' as const, p: 17, n: 18, e: 18, reason: 'Menerima 1 elektron sehingga bermuatan negatif (−1) — anion.' },
];

function AtomClassificationLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [selectedSymbol, setSelectedSymbol] = useState('He');
  const [guesses, setGuesses] = useState<Record<string, 'atom' | 'molekul' | 'ion'>>({});
  const [done, setDone] = useState(false);

  const active = PARTICLE_ITEMS.find((p) => p.symbol === selectedSymbol) || PARTICLE_ITEMS[0];
  const allCorrect = PARTICLE_ITEMS.every((item) => guesses[item.symbol] === item.kind);

  const handleClassify = (kind: 'atom' | 'molekul' | 'ion') => {
    const next = { ...guesses, [active.symbol]: kind };
    setGuesses(next);
    if (kind === active.kind) {
      soundFX.success();
    } else {
      soundFX.error();
    }
    if (PARTICLE_ITEMS.every((item) => next[item.symbol] === item.kind) && !done) {
      setDone(true);
      onCompleteLab();
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-6">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Klasifikasikan 5 Simbol Kimia (Soal 7)
        </h3>
        <div className="flex flex-wrap gap-2">
          {PARTICLE_ITEMS.map((item) => {
            const g = guesses[item.symbol];
            const isCorrect = g === item.kind;
            return (
              <button
                key={item.symbol}
                type="button"
                onClick={() => {
                  soundFX.click();
                  setSelectedSymbol(item.symbol);
                }}
                className={`rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                  selectedSymbol === item.symbol
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : isCorrect
                    ? 'border-lime-500/40 bg-lime-500/10 text-lime-300'
                    : 'border-slate-800 bg-[#0D1322] text-slate-300 hover:border-slate-600'
                }`}
              >
                {item.symbol}
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-100">
              {active.symbol} <span className="text-xs font-normal text-slate-400">({active.name})</span>
            </span>
            {guesses[active.symbol] && (
              <span
                className={`text-xs font-semibold ${
                  guesses[active.symbol] === active.kind ? 'text-lime-400' : 'text-rose-400'
                }`}
              >
                {guesses[active.symbol] === active.kind ? 'Tepat!' : 'Coba lagi'}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['atom', 'molekul', 'ion'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleClassify(k)}
                className={`rounded-lg border py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  guesses[active.symbol] === k
                    ? guesses[active.symbol] === active.kind
                      ? 'border-lime-400 bg-lime-500/20 text-lime-200'
                      : 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-[#070B14] text-slate-200 hover:border-cyan-400'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          {guesses[active.symbol] === active.kind && (
            <p className="text-xs text-lime-300">{active.reason}</p>
          )}
        </div>

        {allCorrect && (
          <div className="rounded-lg border border-lime-500/40 bg-lime-500/10 p-3 text-xs text-lime-200">
            Semua 5 partikel berhasil diklasifikasikan dengan tepat! (+30 XP tercatat)
          </div>
        )}
      </div>

      {/* Interactive Atomic Model Inspector */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-6">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Inspektor Model Partikel: {active.symbol}
        </h3>
        <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#070B14] py-6">
          <svg viewBox="0 0 200 160" className="h-40 w-48" aria-label={`Model partikel ${active.symbol}`}>
            <circle cx="100" cy="80" r="58" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="100" cy="80" r="38" fill="none" stroke="#334155" strokeWidth="1.5" />
            <circle cx="100" cy="80" r="18" fill="#0F172A" stroke="#06B6D4" strokeWidth="2" />
            <text x="100" y="84" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">
              {active.symbol}
            </text>
            <circle cx="100" cy="22" r="4.5" fill="#22D3EE" />
            <circle cx="158" cy="80" r="4.5" fill="#22D3EE" />
            <circle cx="62" cy="80" r="4.5" fill="#A3E635" />
          </svg>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center font-mono">
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
            <div className="text-[11px] text-slate-400">Proton (+)</div>
            <div className="mt-1 text-xl font-bold text-cyan-300">{active.p}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
            <div className="text-[11px] text-slate-400">Neutron (0)</div>
            <div className="mt-1 text-xl font-bold text-slate-200">{active.n}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
            <div className="text-[11px] text-slate-400">Elektron (−)</div>
            <div className="mt-1 text-xl font-bold text-lime-300">{active.e}</div>
          </div>
        </div>
        <p className="text-xs text-slate-300">
          {active.p === active.e
            ? 'Jumlah proton sama dengan elektron sehingga muatan total = 0 (netral).'
            : active.p > active.e
            ? `Proton (${active.p}) lebih banyak daripada elektron (${active.e}), sehingga ion bermuatan positif (+${active.p - active.e}).`
            : `Elektron (${active.e}) lebih banyak daripada proton (${active.p}), sehingga ion bermuatan negatif (−${active.e - active.p}).`}
        </p>
      </div>
    </div>
  );
}

/* -------------------- MODULE 8: ION TRANSFORMATION SIMULATOR -------------------- */
const ION_ELEMENTS = [
  { symbol: 'Al', name: 'Aluminium', z: 13, targetCharge: 3, targetLabel: 'Al³⁺' },
  { symbol: 'O', name: 'Oksigen', z: 8, targetCharge: -2, targetLabel: 'O²⁻' },
  { symbol: 'Na', name: 'Natrium', z: 11, targetCharge: 1, targetLabel: 'Na⁺' },
  { symbol: 'Cl', name: 'Klorin', z: 17, targetCharge: -1, targetLabel: 'Cl⁻' },
];

function IonTransformLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [elemSym, setElemSym] = useState('Al');
  const elem = ION_ELEMENTS.find((e) => e.symbol === elemSym) || ION_ELEMENTS[0];
  const [electrons, setElectrons] = useState(13);
  const [solvedTargets, setSolvedTargets] = useState<string[]>([]);

  const charge = elem.z - electrons;
  const chargeDisplay =
    charge === 0 ? 'Netral (0)' : charge > 0 ? `+${charge} (Kation)` : `−${Math.abs(charge)} (Anion)`;

  const handleSelectElement = (sym: string) => {
    soundFX.click();
    const found = ION_ELEMENTS.find((e) => e.symbol === sym) || ION_ELEMENTS[0];
    setElemSym(sym);
    setElectrons(found.z);
  };

  const adjustElectrons = (delta: number) => {
    soundFX.click();
    const nextE = Math.max(1, Math.min(elem.z + 4, electrons + delta));
    setElectrons(nextE);
    const nextCharge = elem.z - nextE;
    if (nextCharge === elem.targetCharge && !solvedTargets.includes(elem.symbol)) {
      const updated = [...solvedTargets, elem.symbol];
      setSolvedTargets(updated);
      soundFX.success();
      if (updated.includes('Al') && updated.includes('O')) {
        onCompleteLab();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-6">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Simulator Transformasi Ion (Bentuk Al³⁺ &amp; O²⁻)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {ION_ELEMENTS.map((item) => (
            <button
              key={item.symbol}
              type="button"
              onClick={() => handleSelectElement(item.symbol)}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                elemSym === item.symbol
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-[#0D1322] text-slate-300'
              }`}
            >
              <div className="font-semibold">
                {item.name} ({item.symbol}) · Z = {item.z}
              </div>
              <div className="text-[11px] text-slate-400">Target: {item.targetLabel}</div>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <Lock className="h-3.5 w-3.5" />
              Proton di Inti (TETAP): <strong>{elem.z}</strong>
            </span>
            <span className="font-mono text-slate-400">Z = {elem.z}</span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#070B14] p-3">
            <div>
              <p className="text-xs text-slate-400">Jumlah Elektron</p>
              <p className="font-mono text-2xl font-bold text-lime-300 tabular-nums">{electrons}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustElectrons(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-cyan-400 cursor-pointer"
                aria-label="Lepas 1 elektron"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => adjustElectrons(1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-lime-400 cursor-pointer"
                aria-label="Tambah 1 elektron"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-300">
          Target tercapai: <strong>{solvedTargets.length}/4</strong> (Selesaikan minimal{' '}
          <strong className="text-cyan-300">Al³⁺</strong> dan{' '}
          <strong className="text-cyan-300">O²⁻</strong> untuk mencatat lab!)
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs text-slate-400">Status Spesies Kimia Saat Ini</p>
            <p className="font-display text-2xl font-bold text-slate-50">
              {elem.symbol} · Muatan {chargeDisplay}
            </p>
          </div>
          {charge === elem.targetCharge && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400">
              <CheckCircle2 className="h-4 w-4" />
              {elem.targetLabel} Terbentuk!
            </span>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-4 font-mono text-xs text-slate-300 space-y-1.5">
          <div>Proton (p) = Nomor atom (Z) = {elem.z} (tidak pernah berubah saat menjadi ion)</div>
          <div>Muatan ion = p − e = {elem.z} − {electrons} = {charge >= 0 ? `+${charge}` : charge}</div>
          <div className="text-cyan-300">
            Rumus balik: e = Z − muatan = {elem.z} − ({charge}) = {electrons} elektron
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- MODULE 9: ISOTOP, ISOBAR, ISOTON DETECTOR -------------------- */
const NUCLIDES_EXAM = [
  { label: 'P', z: 6, a: 12, n: 6 },
  { label: 'Q', z: 6, a: 14, n: 8 },
  { label: 'R', z: 7, a: 14, n: 7 },
  { label: 'S', z: 8, a: 16, n: 8 },
];

function IsotopDetectorLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [nGuesses, setNGuesses] = useState<Record<string, string>>({});
  const [isotopPair, setIsotopPair] = useState('');
  const [isobarPair, setIsobarPair] = useState('');
  const [isotonPair, setIsotonPair] = useState('');
  const [feedback, setFeedback] = useState('');

  const checkAll = () => {
    const nOk = NUCLIDES_EXAM.every((nu) => Number(nGuesses[nu.label]) === nu.n);
    const isoOk = isotopPair === 'P-Q' && isobarPair === 'Q-R' && isotonPair === 'Q-S';
    if (!nOk) {
      soundFX.error();
      setFeedback('Periksa kembali jumlah neutron (N = A − Z) untuk P, Q, R, dan S.');
      return;
    }
    if (!isoOk) {
      soundFX.error();
      setFeedback(
        'Angka neutron sudah benar! Ingat: Isotop = Z sama, Isobar = A sama, Isoton = N sama.'
      );
      return;
    }
    soundFX.success();
    setFeedback('Tepat sekali! Isotop = P & Q (Z=6), Isobar = Q & R (A=14), Isoton = Q & S (N=8). (+30 XP)');
    onCompleteLab();
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {NUCLIDES_EXAM.map((nu) => {
          const val = nGuesses[nu.label] || '';
          const correctN = Number(val) === nu.n;
          return (
            <div
              key={nu.label}
              className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-cyan-300">Atom {nu.label}</span>
                <Atom className="h-4 w-4 text-slate-500" />
              </div>
              <div className="font-mono text-xs text-slate-300">
                <div>Z (Proton) = {nu.z}</div>
                <div>A (Massa) = {nu.a}</div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Hitung N = A − Z:
                </label>
                <input
                  type="number"
                  value={val}
                  onChange={(e) => setNGuesses({ ...nGuesses, [nu.label]: e.target.value })}
                  placeholder="N = ?"
                  className={`w-full rounded-lg border bg-[#070B14] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:outline-none ${
                    val && correctN
                      ? 'border-lime-500/60'
                      : 'border-slate-700 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#090E1A] p-5 sm:grid-cols-3">
        {[
          {
            label: 'Pasangan ISOTOP (Z sama, A beda)',
            val: isotopPair,
            setVal: setIsotopPair,
          },
          {
            label: 'Pasangan ISOBAR (A sama, Z beda)',
            val: isobarPair,
            setVal: setIsobarPair,
          },
          {
            label: 'Pasangan ISOTON (N sama, Z beda)',
            val: isotonPair,
            setVal: setIsotonPair,
          },
        ].map((item) => (
          <div key={item.label}>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">{item.label}</label>
            <select
              value={item.val}
              onChange={(e) => item.setVal(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              <option value="">-- Pilih Pasangan --</option>
              <option value="P-Q">P dan Q</option>
              <option value="P-R">P dan R</option>
              <option value="Q-R">Q dan R</option>
              <option value="Q-S">Q dan S</option>
              <option value="R-S">R dan S</option>
            </select>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={checkAll}
          className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
        >
          Deteksi Hubungan Nuklida (+30 XP)
        </button>
        {feedback && (
          <p className="text-xs font-medium text-cyan-200">{feedback}</p>
        )}
      </div>
    </div>
  );
}

/* -------------------- MODULE 10: HEALTH AWARENESS MISSION -------------------- */
const HEALTH_SCENARIOS = [
  {
    id: 'h1',
    title: 'Kasus 1: Membedakan Konsep Dasar',
    scenario:
      'Siswa membaca dua istilah: zat yang memicu ketergantungan (adiksi) versus zat yang secara khusus memengaruhi sistem saraf pusat dan mengubah aktivitas mental serta perilaku.',
    question: 'Manakah pernyataan yang paling tepat membedakan keduanya?',
    options: [
      'Zat adiktif menimbulkan ketergantungan; psikotropika memengaruhi sistem saraf pusat dan aktivitas mental/perilaku.',
      'Zat adiktif selalu aman dikonsumsi bebas, sedangkan psikotropika hanya berupa vitamin.',
      'Keduanya tidak berhubungan dengan kesehatan saraf maupun perilaku manusia.',
    ],
    correctIdx: 0,
    explanation:
      'Zat adiktif berfokus pada sifat menimbulkan ketergantungan, sedangkan psikotropika memengaruhi sistem saraf pusat dan aktivitas mental/perilaku.',
  },
  {
    id: 'h2',
    title: 'Kasus 2: Alasan Pengawasan Medis & Hukum',
    scenario:
      'Beberapa obat psikotropika hanya boleh diberikan oleh dokter dengan resep resmi di fasilitas kesehatan.',
    question: 'Mengapa penggunaan zat adiktif dan psikotropika wajib diawasi secara ketat?',
    options: [
      'Agar tidak disalahgunakan tanpa indikasi medis yang bisa memicu kecanduan dan kerusakan saraf.',
      'Supaya harganya semakin mahal di pasaran.',
      'Karena obat tersebut tidak pernah digunakan dalam dunia kedokteran.',
    ],
    correctIdx: 0,
    explanation:
      'Pengawasan medis dan hukum melindungi masyarakat dari penyalahgunaan, ketergantungan, serta gangguan fisik dan mental yang berbahaya.',
  },
  {
    id: 'h3',
    title: 'Kasus 3: Langkah Pencegahan di Sekolah',
    scenario:
      'Seorang pelajar diajak mencoba produk yang tidak jelas kandungannya untuk menghilangkan stres ujian.',
    question: 'Tindakan pencegahan manakah yang paling aman dan tepat?',
    options: [
      'Menolak tegas, memilih lingkungan pergaulan sehat, dan berdiskusi dengan guru BK atau orang tua bila tertekan.',
      'Mencoba sedikit agar tidak dijauhi teman sebaya.',
      'Menyimpan masalah sendiri tanpa memberi tahu orang dewasa tepercaya.',
    ],
    correctIdx: 0,
    explanation:
      'Edukasi yang tepat, berani menolak, menjaga lingkungan sehat, serta mencari dukungan orang dewasa/profesional adalah kunci pencegahan.',
  },
];

function HealthAwarenessLab({ onCompleteLab }: { onCompleteLab: () => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  const choose = (id: string, idx: number, correctIdx: number) => {
    const next = { ...answers, [id]: idx };
    setAnswers(next);
    if (idx === correctIdx) soundFX.success();
    else soundFX.error();

    const allRight = HEALTH_SCENARIOS.every((s) => next[s.id] === s.correctIdx);
    if (allRight && !completed) {
      setCompleted(true);
      onCompleteLab();
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-4 text-xs text-slate-300 flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
        <span>
          Misi Kesadaran Kesehatan: analisis ketiga skenario aman berikut untuk memahami perbedaan zat adiktif &amp; psikotropika, urgensi pengawasan, serta langkah pencegahan.
        </span>
      </div>

      {HEALTH_SCENARIOS.map((sc) => {
        const picked = answers[sc.id];
        const isCorrect = picked === sc.correctIdx;
        return (
          <div key={sc.id} className="rounded-xl border border-slate-800 bg-[#090E1A] p-5 space-y-3">
            <h4 className="font-display text-sm font-bold text-cyan-300">{sc.title}</h4>
            <p className="text-xs leading-relaxed text-slate-300">{sc.scenario}</p>
            <p className="text-xs font-semibold text-slate-100">{sc.question}</p>
            <div className="space-y-2">
              {sc.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(sc.id, idx, sc.correctIdx)}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    picked === idx
                      ? idx === sc.correctIdx
                        ? 'border-lime-500/60 bg-lime-500/15 text-lime-100'
                        : 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                      : 'border-slate-800 bg-[#0D1322] text-slate-200 hover:border-cyan-500/40'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {picked !== undefined && (
              <p className={`text-xs ${isCorrect ? 'text-lime-300' : 'text-amber-300'}`}>
                {isCorrect ? sc.explanation : 'Belum tepat — perhatikan prinsip keselamatan kesehatan dan pencegahan.'}
              </p>
            )}
          </div>
        );
      })}

      {completed && (
        <div className="rounded-xl border border-lime-500/40 bg-lime-500/10 p-4 text-xs font-medium text-lime-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-lime-400" />
          Seluruh misi kesadaran kesehatan selesai! (+30 XP tercatat)
        </div>
      )}
    </div>
  );
}

export function IpaSimulations({ moduleId, onCompleteLab }: SimulationProps) {
  const triggerComplete = (suffix = 'lab') => {
    onCompleteLab(`m${moduleId}_${suffix}`, 30, 20);
  };

  switch (moduleId) {
    case 1:
      return <WireResistanceLab onCompleteLab={() => triggerComplete('lab')} />;
    case 2:
      return <EnergyVitLab onCompleteLab={() => triggerComplete('lab')} />;
    case 3:
      return <ResistorJouleLab onCompleteLab={() => triggerComplete('lab')} />;
    case 4:
      return <PowerComparisonLab onCompleteLab={() => triggerComplete('lab')} />;
    case 5:
      return <PowerV2RLab onCompleteLab={() => triggerComplete('lab')} />;
    case 6:
      return <ApplianceManagerLab onCompleteLab={() => triggerComplete('lab')} />;
    case 7:
      return <AtomClassificationLab onCompleteLab={() => triggerComplete('lab')} />;
    case 8:
      return <IonTransformLab onCompleteLab={() => triggerComplete('lab')} />;
    case 9:
      return <IsotopDetectorLab onCompleteLab={() => triggerComplete('lab')} />;
    case 10:
    default:
      return <HealthAwarenessLab onCompleteLab={() => triggerComplete('lab')} />;
  }
}

export { Activity, AlertTriangle, RefreshCw };
