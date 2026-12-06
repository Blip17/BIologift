import { useState } from 'react';
import { Brain, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { TOPIC_LABELS } from '../data/achievements';
import { BankQuestion, getQuestionsForTopic } from '../data/questionBank';
import { ConfidenceLevel, PlayerState, TopicKey } from '../types/game';
import { soundFX } from '../utils/audio';

interface AdaptiveTrainerProps {
  player: PlayerState;
  onRecordTopic: (
    topic: TopicKey,
    correct: boolean,
    confidence: ConfidenceLevel,
    mistake?: { prompt: string; userAnswer: string; correctAnswer: string; explanation: string; misconceptionHint: string }
  ) => void;
  onResolveMistake: (mistakeId: string) => void;
  onAwardXp: (xp: number, coins: number) => void;
}

export function AdaptiveTrainer({
  player,
  onRecordTopic,
  onResolveMistake,
  onAwardXp,
}: AdaptiveTrainerProps) {
  const sortedTopics = (Object.keys(TOPIC_LABELS) as TopicKey[]).sort(
    (a, b) => (player.topicStats[a]?.mastery ?? 0) - (player.topicStats[b]?.mastery ?? 0)
  );

  const [selectedTopic, setSelectedTopic] = useState<TopicKey>(sortedTopics[0] || 'terminology');
  const [question, setQuestion] = useState<BankQuestion>(() => getQuestionsForTopic(sortedTopics[0] || 'terminology', 1)[0]);
  const [answer, setAnswer] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('confident');
  const [resultFeedback, setResultFeedback] = useState<{
    ok: boolean;
    message: string;
    hint?: string;
  } | null>(null);

  const unresolvedMistakes = player.mistakeQueue.filter((m) => !m.resolved);

  const loadNewVariation = (topic: TopicKey) => {
    soundFX.click();
    const candidates = getQuestionsForTopic(topic, 4);
    const different = candidates.find((c) => c.id !== question.id) || candidates[0];
    setSelectedTopic(topic);
    setQuestion(different);
    setAnswer('');
    setResultFeedback(null);
  };

  const handleSubmit = () => {
    if (!answer.trim()) return;
    const clean = answer.trim().replace(',', '.');
    const isCorrect =
      question.format === 'numeric'
        ? Number(clean) === question.acceptedNumeric
        : clean === question.correctAnswer;

    onRecordTopic(
      selectedTopic,
      isCorrect,
      confidence,
      isCorrect
        ? undefined
        : {
            prompt: question.prompt,
            userAnswer: answer,
            correctAnswer: question.correctAnswer,
            explanation: question.explanation,
            misconceptionHint: question.misconceptionHint,
          }
    );

    if (isCorrect) {
      soundFX.success();
      const xpEarned = confidence === 'confident' ? 35 : confidence === 'unsure' ? 25 : 15;
      onAwardXp(xpEarned, 15);
      // Resolve matching topic mistakes once demonstrated
      const matchingMistake = unresolvedMistakes.find((m) => m.topic === selectedTopic);
      if (matchingMistake && confidence !== 'guessing') {
        onResolveMistake(matchingMistake.id);
      }
      setResultFeedback({
        ok: true,
        message:
          confidence === 'guessing'
            ? `Correct, but marked as a lucky guess (+${xpEarned} XP). We will revisit this topic later to confirm mastery.`
            : `Verified understanding! Mastery increased (+${xpEarned} XP). ${question.explanation}`,
      });
    } else {
      soundFX.error();
      setResultFeedback({
        ok: false,
        message: `Not quite. Correct answer: ${question.correctAnswer}. ${question.explanation}`,
        hint: question.misconceptionHint,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-800 pb-5">
        <p className="text-xs font-medium text-violet-400">
          Spaced Repetition &amp; Misconception Engine
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
          Adaptive Genetics &amp; Biotechnology Trainer
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Prioritizes weak topics, calibrates answer confidence vs lucky guesses, and generates fresh variations for unresolved mistakes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Topic Priority Sidebar */}
        <aside className="space-y-2 rounded-xl border border-slate-800 bg-[#0D1322] p-5 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Brain className="h-4 w-4 text-violet-400" />
            <h2>Topic Mastery Priority</h2>
          </div>
          <p className="text-xs text-slate-400">Lowest mastery topics appear first.</p>

          <div className="mt-3 space-y-2">
            {sortedTopics.map((topic) => {
              const stat = player.topicStats[topic];
              const m = stat?.mastery ?? 0;
              const isSelected = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => loadNewVariation(topic)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-slate-800 bg-[#090E1A] hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-100">{TOPIC_LABELS[topic]}</span>
                    <span className="font-mono tabular-nums text-cyan-300">{m}%</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Lucky guesses: {stat.luckyGuesses}</span>
                    <span>Overconfident errors: {stat.overconfidentErrors}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Adaptive Drill + Misconception Queue */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-cyan-400">
                  Targeted Practice · {TOPIC_LABELS[selectedTopic]}
                </p>
                <p className="font-mono text-xs text-slate-400">
                  Difficulty Tier {question.difficulty}/5
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadNewVariation(selectedTopic)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Different Variation
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090E1A] p-5">
              <p className="text-sm font-medium leading-relaxed text-slate-100">
                {question.prompt}
              </p>
            </div>

            {question.format === 'numeric' ? (
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type exact numeric answer (e.g. 15 or 0.5)"
                className="w-full rounded-lg border border-slate-700 bg-[#090E1A] px-4 py-2.5 font-mono text-sm text-slate-100"
              />
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {question.options?.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setAnswer(opt);
                    }}
                    className={`rounded-lg border px-4 py-3 text-left text-xs transition-colors cursor-pointer ${
                      answer === opt
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                        : 'border-slate-800 bg-[#090E1A] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Confidence Calibration Selector */}
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <p className="text-xs font-semibold text-slate-300">
                How confident are you in this answer?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  { id: 'guessing' as ConfidenceLevel, label: 'Just Guessing' },
                  { id: 'unsure' as ConfidenceLevel, label: 'Somewhat Unsure' },
                  { id: 'confident' as ConfidenceLevel, label: 'Confident' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setConfidence(c.id);
                    }}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      confidence === c.id
                        ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                        : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Verify Understanding
              </button>
              {resultFeedback && (
                <button
                  type="button"
                  onClick={() => loadNewVariation(sortedTopics[0])}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Next Adaptive Item
                </button>
              )}
            </div>

            {resultFeedback && (
              <div
                className={`rounded-xl border p-4 text-xs space-y-1.5 ${
                  resultFeedback.ok
                    ? 'border-lime-500/40 bg-lime-500/10 text-lime-200'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                <p className="font-semibold">{resultFeedback.message}</p>
                {resultFeedback.hint && (
                  <p className="text-amber-200">Misconception Hint: {resultFeedback.hint}</p>
                )}
              </div>
            )}
          </div>

          {/* Unresolved Mistake Spaced-Repetition Queue */}
          <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-base font-bold text-slate-100">
                Spaced Repetition Revision Queue ({unresolvedMistakes.length})
              </h2>
            </div>

            {unresolvedMistakes.length === 0 ? (
              <p className="inline-flex items-center gap-2 text-xs text-lime-300">
                <CheckCircle2 className="h-4 w-4" /> No unresolved misconceptions in queue!
              </p>
            ) : (
              <div className="space-y-3">
                {unresolvedMistakes.slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5"
                  >
                    <div className="max-w-xl">
                      <p className="text-xs font-semibold text-amber-300">
                        {TOPIC_LABELS[m.topic]}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-200">{m.prompt}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{m.misconceptionHint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadNewVariation(m.topic)}
                      className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                    >
                      Practice New Example
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
