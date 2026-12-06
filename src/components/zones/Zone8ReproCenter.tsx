import { useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Microscope } from 'lucide-react';
import { IVF_STAGES, IUI_STAGES, ZONES } from '../../data/curriculum';
import { ConfidenceLevel, TopicKey } from '../../types/game';
import { soundFX } from '../../utils/audio';
import { ZoneShell } from './ZoneShell';

interface Zone8Props {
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

export function Zone8ReproCenter({
  completedActivities,
  onCompleteActivity,
  onRecordTopic,
  onBackToHQ,
}: Zone8Props) {
  const zone = ZONES[7];
  const [activeTab, setActiveTab] = useState('z8_animator');

  // Visual Simulator Mode
  const [simMode, setSimMode] = useState<'iui' | 'ivf'>('iui');
  const [simStep, setSimStep] = useState(1);

  // Stage Ordering Challenge
  const [iuiOrder, setIuiOrder] = useState<string[]>([
    'Placement into the uterus',
    'Ovulation tracking / timing',
    'Fertilization inside the body',
    'Sperm preparation (washing)',
  ]);
  const [ivfOrder, setIvfOrder] = useState<string[]>([
    'Fertilization in the laboratory',
    'Ovarian stimulation',
    'Embryo transfer to the uterus',
    'Egg retrieval',
    'Embryo development',
  ]);
  const [orderMsg, setOrderMsg] = useState('');

  // Clinical Comparison Check
  const [compAnswers, setCompAnswers] = useState<Record<string, string>>({});
  const [compMsg, setCompMsg] = useState('');

  const moveItem = (
    list: string[],
    setter: (next: string[]) => void,
    idx: number,
    dir: -1 | 1
  ) => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    soundFX.click();
    const copy = [...list];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setter(copy);
  };

  const verifyOrdering = () => {
    const iuiOk = iuiOrder.every((item, idx) => item === IUI_STAGES[idx].label);
    const ivfOk = ivfOrder.every((item, idx) => item === IVF_STAGES[idx].label);

    if (iuiOk && ivfOk) {
      soundFX.success();
      setOrderMsg('Both IUI and IVF clinical sequences verified accurately! (+50 XP)');
      onRecordTopic('repro_iui_ivf', true, 'confident');
      onCompleteActivity('z8_sequencer', 50, 25);
    } else {
      soundFX.error();
      setOrderMsg(
        `Check sequence: ${!iuiOk ? 'IUI starts with ovulation timing & sperm prep -> uterus placement -> internal fertilization. ' : ''}${
          !ivfOk ? 'IVF starts with ovarian stimulation -> egg retrieval -> lab fertilization -> embryo development -> uterus transfer.' : ''
        }`
      );
      onRecordTopic('repro_iui_ivf', false, 'unsure', {
        prompt: 'Urutan tahapan IUI dan IVF',
        userAnswer: 'Urutan belum tepat',
        correctAnswer: 'IUI: Ovulation -> Sperm prep -> Uterus placement -> Internal fertilization | IVF: Stimulation -> Egg retrieval -> Lab fertilization -> Embryo dev -> Transfer',
        explanation: 'IUI memindahkan sperma ke rahim agar pembuahan terjadi di dalam tubuh, sedangkan IVF membuahi sel telur di laboratorium lalu mentransfer embrio.',
        misconceptionHint: 'Perhatikan tahap pengambilan sel telur hanya ada pada IVF, bukan IUI.',
      });
    }
  };

  const verifyComparison = () => {
    const ok =
      compAnswers.site_iui === 'inside' &&
      compAnswers.site_ivf === 'outside' &&
      compAnswers.placed === 'sperm_only' &&
      compAnswers.lab_step === 'ivf_only';

    if (ok) {
      soundFX.success();
      setCompMsg('Clinical comparison mastered! You can accurately contrast IUI vs IVF for the exam. (+45 XP)');
      onRecordTopic('repro_iui_ivf', true, 'confident');
      onCompleteActivity('z8_verify', 45, 30, 'ach_repro');
    } else {
      soundFX.error();
      setCompMsg('Review the IUI vs IVF comparison table carefully before re-submitting.');
    }
  };

  return (
    <ZoneShell
      zone={zone}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      completedActivities={completedActivities}
      onBackToHQ={onBackToHQ}
      bannerImage="/src/assets/images/wing_repro_center_1796545906492.jpg"
    >
      {/* TAB 1: IUI vs IVF Visual Animator & Comparison Table */}
      {activeTab === 'z8_animator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Microscope className="h-5 w-5" />
                  <h2 className="font-display text-lg font-bold text-slate-100">
                    Reproductive Process Simulator
                  </h2>
                </div>
                <div className="flex gap-1 rounded-lg border border-slate-800 bg-[#090E1A] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setSimMode('iui');
                      setSimStep(1);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      simMode === 'iui' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Inseminasi Buatan (IUI)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setSimMode('ivf');
                      setSimStep(1);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      simMode === 'ivf' ? 'bg-violet-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Bayi Tabung (IVF)
                  </button>
                </div>
              </div>

              {/* Educational SVG Diagram */}
              <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-5">
                {simMode === 'iui' ? (
                  <svg viewBox="0 0 420 200" className="w-full max-h-56" aria-label="IUI educational diagram">
                    {/* Uterus & Fallopian Tubes outline */}
                    <path
                      d="M150 60 Q210 35 270 60 L250 130 Q210 155 170 130 Z"
                      fill="#1e1b4b"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                    <path d="M150 60 Q100 40 70 75" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                    <path d="M270 60 Q320 40 350 75" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                    {/* Ovulated Egg inside Fallopian Tube */}
                    <circle cx="330" cy="68" r="10" fill={simStep >= 1 ? '#f472b6' : '#475569'} />
                    {/* Catheter placing prepared sperm */}
                    {simStep >= 3 && (
                      <line x1="210" y1="185" x2="210" y2="105" stroke="#84cc16" strokeWidth="3" strokeDasharray="4 2" />
                    )}
                    {/* Sperm traveling inside body to fertilize */}
                    {simStep >= 3 && (
                      <g fill="#22d3ee">
                        <circle cx="215" cy="90" r="3" />
                        <circle cx="235" cy="78" r="3" />
                        <circle cx={simStep === 4 ? 320 : 265} cy="68" r="4" />
                      </g>
                    )}
                    <text x="210" y="195" textAnchor="middle" fill="#94a3b8" fontSize="11">
                      {simStep === 4
                        ? 'Fertilization occurs INSIDE the body (fallopian tube)'
                        : 'Prepared sperm placed in uterus around ovulation'}
                    </text>
                  </svg>
                ) : (
                  <svg viewBox="0 0 420 200" className="w-full max-h-56" aria-label="IVF educational diagram">
                    {/* Laboratory Petri Dish */}
                    <ellipse cx="145" cy="105" rx="75" ry="40" fill="#0f172a" stroke="#a855f7" strokeWidth="2.5" />
                    <ellipse cx="145" cy="105" rx="64" ry="30" fill="#1e1b4b" fillOpacity="0.6" />
                    {/* Egg & Sperm in Laboratory */}
                    {simStep >= 2 && <circle cx="145" cy="105" r="13" fill="#f472b6" />}
                    {simStep >= 3 && (
                      <g fill="#22d3ee">
                        <circle cx="128" cy="102" r="3.5" />
                        <circle cx="160" cy="108" r="3.5" />
                      </g>
                    )}
                    {simStep >= 4 && (
                      <g stroke="#84cc16" strokeWidth="1.5" fill="none">
                        <circle cx="145" cy="105" r="18" />
                        <line x1="145" y1="92" x2="145" y2="118" />
                      </g>
                    )}
                    {/* Transfer arrow to Uterus */}
                    <path
                      d="M285 65 Q335 45 385 65 L368 125 Q335 145 302 125 Z"
                      fill="#1e1b4b"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                    {simStep === 5 && (
                      <>
                        <path d="M225 100 L285 100" stroke="#84cc16" strokeWidth="2.5" strokeDasharray="4 2" />
                        <circle cx="335" cy="95" r="8" fill="#84cc16" />
                      </>
                    )}
                    <text x="210" y="190" textAnchor="middle" fill="#94a3b8" fontSize="11">
                      {simStep >= 3
                        ? 'Fertilization occurs OUTSIDE the body in a laboratory dish'
                        : 'Ovarian stimulation & egg retrieval before lab fertilization'}
                    </text>
                  </svg>
                )}
              </div>

              {/* Interactive Stage Selector */}
              <div className="space-y-2">
                {(simMode === 'iui' ? IUI_STAGES : IVF_STAGES).map((st) => (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setSimStep(st.step);
                    }}
                    className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      simStep === st.step
                        ? 'border-cyan-400 bg-cyan-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#090E1A] text-slate-400'
                    }`}
                  >
                    <span className="font-mono font-bold text-cyan-300 mr-2">Step {st.step}:</span>
                    <strong className="text-slate-100">{st.label}</strong> — {st.detail}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.success();
                  onCompleteActivity('z8_animator', 35, 15);
                }}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Mark Simulation Explored
              </button>
            </div>

            {/* Mandatory Comparison Table */}
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0D1322] p-6 lg:col-span-5">
              <h3 className="font-display text-base font-bold text-slate-100">
                IUI vs IVF Clinical Comparison
              </h3>
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3">Inseminasi Buatan (IUI)</th>
                    <th className="py-2">Bayi Tabung (IVF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200">
                  <tr>
                    <td className="py-3 pr-3">Prepared sperm is placed in the uterus</td>
                    <td className="py-3">Egg and sperm are combined in a laboratory</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-cyan-300">
                      Fertilization occurs inside the body
                    </td>
                    <td className="py-3 font-semibold text-violet-300">
                      Fertilization occurs outside the body
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3">No laboratory fertilization step</td>
                    <td className="py-3">Laboratory fertilization is required</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Stage Ordering Challenge */}
      {activeTab === 'z8_sequencer' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-100">
              Arrange the Stages of IUI and IVF in Correct Order
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Use the up/down controls to place each clinical step in accurate chronological order.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-cyan-400">Inseminasi Buatan (IUI) Sequence</p>
              {iuiOrder.map((label, idx) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0D1322] px-3 py-2.5 text-xs"
                >
                  <span>
                    <strong className="font-mono text-cyan-400 mr-2">{idx + 1}.</strong>
                    {label}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(iuiOrder, setIuiOrder, idx, -1)}
                      aria-label="Move step up"
                      className="rounded border border-slate-700 p-1 hover:border-cyan-400 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(iuiOrder, setIuiOrder, idx, 1)}
                      aria-label="Move step down"
                      className="rounded border border-slate-700 p-1 hover:border-cyan-400 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-violet-400">Bayi Tabung (IVF) Sequence</p>
              {ivfOrder.map((label, idx) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0D1322] px-3 py-2.5 text-xs"
                >
                  <span>
                    <strong className="font-mono text-violet-400 mr-2">{idx + 1}.</strong>
                    {label}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(ivfOrder, setIvfOrder, idx, -1)}
                      aria-label="Move step up"
                      className="rounded border border-slate-700 p-1 hover:border-violet-400 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(ivfOrder, setIvfOrder, idx, 1)}
                      aria-label="Move step down"
                      className="rounded border border-slate-700 p-1 hover:border-violet-400 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={verifyOrdering}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Verify Clinical Sequences
          </button>
          {orderMsg && <p className="text-xs text-cyan-300">{orderMsg}</p>}
        </div>
      )}

      {/* TAB 3: Clinical Comparison Verification */}
      {activeTab === 'z8_verify' && (
        <div className="mx-auto max-w-2xl space-y-5 rounded-xl border border-slate-800 bg-[#0D1322] p-6">
          <h2 className="font-display text-lg font-bold text-slate-100">
            IUI vs IVF Clinical Decision Check
          </h2>

          <div className="space-y-4">
            {[
              {
                key: 'site_iui',
                q: '1. Where does fertilization occur in IUI?',
                opts: [
                  { id: 'inside', label: 'Inside the body' },
                  { id: 'outside', label: 'Outside the body in a petri dish' },
                ],
              },
              {
                key: 'site_ivf',
                q: '2. Where does fertilization occur in IVF (Bayi Tabung)?',
                opts: [
                  { id: 'inside', label: 'Inside the body' },
                  { id: 'outside', label: 'Outside the body in a laboratory' },
                ],
              },
              {
                key: 'placed',
                q: '3. What is placed into the uterus during IUI?',
                opts: [
                  { id: 'sperm_only', label: 'Prepared sperm around ovulation' },
                  { id: 'embryo', label: '5-day laboratory embryo' },
                ],
              },
              {
                key: 'lab_step',
                q: '4. Which procedure requires a laboratory fertilization step?',
                opts: [
                  { id: 'both', label: 'Both IUI and IVF' },
                  { id: 'ivf_only', label: 'IVF only (IUI has no lab fertilization step)' },
                ],
              },
            ].map((item) => (
              <div key={item.key} className="rounded-lg border border-slate-800 bg-[#090E1A] p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-200">{item.q}</p>
                <div className="flex flex-wrap gap-2">
                  {item.opts.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setCompAnswers((p) => ({ ...p, [item.key]: o.id }));
                      }}
                      className={`rounded-md border px-3 py-2 text-xs cursor-pointer ${
                        compAnswers[item.key] === o.id
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-[#0D1322] text-slate-300'
                      }`}
                    >
                      {o.label}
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
            Submit Clinical Assessment
          </button>

          {compMsg && (
            <p className="inline-flex items-center gap-2 text-xs text-lime-300">
              <CheckCircle2 className="h-4 w-4" />
              {compMsg}
            </p>
          )}
        </div>
      )}
    </ZoneShell>
  );
}
