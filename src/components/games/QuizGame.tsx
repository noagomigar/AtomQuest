import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Lightbulb, XCircle } from 'lucide-react';
import { ChemicalElement, GameModeId, GameResult, Language } from '../../types';
import { ELEMENTS } from '../../data/elements';
import { getTranslations } from '../../i18n/translations';
import { useAppStore } from '../../store/useAppStore';
import { pickSmartElements } from '../../utils/srs';
import { playCorrectSound, playWrongSound } from '../../utils/sound';

interface QuizQuestion {
  element: ChemicalElement;
  prompt: string;
  options: Array<{ label: string; isCorrect: boolean; elementId?: number }>;
  correctLabel: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion(
  el: ChemicalElement,
  pool: ChemicalElement[],
  subMode: 'what-element' | 'find-symbol' | 'atomic-number',
  lang: Language
): QuizQuestion {
  const t = getTranslations(lang);
  const distractors = shuffle(pool.filter((x) => x.number !== el.number)).slice(0, 3);
  // Fallback if pool is tiny
  const extraPool = distractors.length < 3 ? shuffle(ELEMENTS.filter((x) => x.number !== el.number)) : [];
  while (distractors.length < 3 && extraPool.length > 0) {
    const cand = extraPool.pop()!;
    if (!distractors.some((d) => d.number === cand.number)) distractors.push(cand);
  }

  if (subMode === 'what-element') {
    const options = shuffle([
      { label: el.name[lang], isCorrect: true, elementId: el.number },
      ...distractors.map((d) => ({ label: d.name[lang], isCorrect: false, elementId: d.number })),
    ]);
    return {
      element: el,
      prompt: t.games.modes['what-element'].prompt.replace('{symbol}', el.symbol),
      options,
      correctLabel: el.name[lang],
    };
  }

  if (subMode === 'find-symbol') {
    const options = shuffle([
      { label: el.symbol, isCorrect: true, elementId: el.number },
      ...distractors.map((d) => ({ label: d.symbol, isCorrect: false, elementId: d.number })),
    ]);
    return {
      element: el,
      prompt: t.games.modes['find-symbol'].prompt.replace('{name}', el.name[lang]),
      options,
      correctLabel: el.symbol,
    };
  }

  const options = shuffle([
    { label: String(el.number), isCorrect: true, elementId: el.number },
    ...distractors.map((d) => ({ label: String(d.number), isCorrect: false, elementId: d.number })),
  ]);
  return {
    element: el,
    prompt: t.games.modes['atomic-number'].prompt
      .replace('{name}', el.name[lang])
      .replace('{symbol}', el.symbol),
    options,
    correctLabel: String(el.number),
  };
}

interface QuizGameProps {
  mode: 'what-element' | 'find-symbol' | 'atomic-number' | 'time-attack' | 'final-exam';
  pool: ChemicalElement[];
  onFinish: (result: Omit<GameResult, 'timestamp'>) => void;
  onExit: () => void;
}

export const QuizGame: React.FC<QuizGameProps> = ({ mode, pool, onFinish, onExit }) => {
  const { progress, recordElementAnswer } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const isTimeAttack = mode === 'time-attack';
  const totalQuestions = mode === 'final-exam' ? 15 : isTimeAttack ? 40 : 10;

  const questions = useMemo(() => {
    const chosen = pickSmartElements(
      pool.length >= 4 ? pool : ELEMENTS,
      progress.mastery,
      totalQuestions
    );
    // If pool has fewer items than totalQuestions (e.g. time attack), cycle smartly
    const expanded: ChemicalElement[] = [...chosen];
    while (expanded.length < totalQuestions) {
      expanded.push(...shuffle(pool.length >= 4 ? pool : ELEMENTS));
    }
    const subModes: Array<'what-element' | 'find-symbol' | 'atomic-number'> = [
      'what-element',
      'find-symbol',
      'atomic-number',
    ];
    return expanded.slice(0, totalQuestions).map((el, idx) => {
      const sub =
        mode === 'time-attack' || mode === 'final-exam' ? subModes[idx % 3] : mode;
      return buildQuestion(el, pool, sub, lang);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, pool]);

  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [eliminatedIdx, setEliminatedIdx] = useState<number[]>([]);
  const [hintUsedThisQ, setHintUsedThisQ] = useState(false);
  const [hintsTotal, setHintsTotal] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const startTimeRef = useRef(Date.now());
  const finishedRef = useRef(false);

  const finishNow = (finalCorrect: number, finalTotal: number, finalXp: number, finalHints: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onFinish({
      mode: mode as GameModeId,
      score: finalXp,
      correctCount: finalCorrect,
      totalCount: finalTotal,
      xpEarned: finalXp,
      hintsUsed: finalHints,
      durationSeconds: duration,
      elementIds: questions.slice(0, finalTotal).map((q) => q.element.number),
    });
  };

  useEffect(() => {
    if (!isTimeAttack) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimeAttack]);

  useEffect(() => {
    if (isTimeAttack && timeLeft === 0) {
      const answeredCount = Math.max(1, index + (selectedIdx !== null ? 1 : 0));
      finishNow(correctCount, answeredCount, xpEarned, hintsTotal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTimeAttack, timeLeft]);

  const currentQ = questions[index];

  const handleSelect = (optIdx: number) => {
    if (selectedIdx !== null || eliminatedIdx.includes(optIdx)) return;
    setSelectedIdx(optIdx);
    const chosen = currentQ.options[optIdx];
    const isCorrect = chosen.isCorrect;

    recordElementAnswer(
      currentQ.element.number,
      isCorrect,
      isCorrect ? undefined : chosen.elementId
    );

    if (isCorrect) {
      playCorrectSound(progress.soundEnabled);
      const gained = hintUsedThisQ ? 5 : 10;
      setCorrectCount((c) => c + 1);
      setXpEarned((x) => x + gained);
    } else {
      playWrongSound(progress.soundEnabled);
    }

    if (isTimeAttack) {
      setTimeout(() => {
        if (finishedRef.current) return;
        if (index + 1 >= questions.length) {
          finishNow(
            correctCount + (isCorrect ? 1 : 0),
            index + 1,
            xpEarned + (isCorrect ? (hintUsedThisQ ? 5 : 10) : 0),
            hintsTotal
          );
        } else {
          setIndex((i) => i + 1);
          setSelectedIdx(null);
          setEliminatedIdx([]);
          setHintUsedThisQ(false);
        }
      }, 450);
    }
  };

  const handleUseHint = () => {
    if (hintUsedThisQ || selectedIdx !== null) return;
    const wrongIndices = currentQ.options
      .map((o, idx) => (o.isCorrect ? -1 : idx))
      .filter((idx) => idx !== -1);
    setEliminatedIdx(shuffle(wrongIndices).slice(0, 2));
    setHintUsedThisQ(true);
    setHintsTotal((h) => h + 1);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      finishNow(correctCount, questions.length, xpEarned, hintsTotal);
    } else {
      setIndex((i) => i + 1);
      setSelectedIdx(null);
      setEliminatedIdx([]);
      setHintUsedThisQ(false);
    }
  };

  const pct = isTimeAttack
    ? Math.round((timeLeft / 45) * 100)
    : Math.round(((index + 1) / questions.length) * 100);

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-pop-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 text-sm font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.games.results.backToGames}
        </button>

        {isTimeAttack ? (
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-black text-sm ${
              timeLeft <= 10 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            {timeLeft}s
          </div>
        ) : (
          <span className="text-xs font-extrabold text-slate-500">
            {t.games.question} {index + 1}/{questions.length}
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isTimeAttack ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
            {currentQ.prompt}
          </h2>
          {!isTimeAttack && (
            <button
              onClick={handleUseHint}
              disabled={hintUsedThisQ || selectedIdx !== null}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 disabled:opacity-40 text-amber-700 font-extrabold text-xs border border-amber-200 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {hintUsedThisQ ? t.games.hintUsed : t.games.hint}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQ.options.map((opt, idx) => {
            const eliminated = eliminatedIdx.includes(idx);
            const isSelected = selectedIdx === idx;
            const revealed = selectedIdx !== null;

            let btnStyle =
              'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 text-slate-800';
            if (eliminated) {
              btnStyle = 'border-slate-100 bg-slate-50 text-slate-300 opacity-40 cursor-not-allowed';
            } else if (revealed) {
              if (opt.isCorrect) {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
              } else if (isSelected) {
                btnStyle = 'border-rose-500 bg-rose-50 text-rose-900 animate-shake';
              } else {
                btnStyle = 'border-slate-200 bg-white text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={revealed || eliminated}
                onClick={() => handleSelect(idx)}
                className={`btn-tactile rounded-2xl border-2 p-4 font-black text-base sm:text-lg transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
              >
                <span>{opt.label}</span>
                {revealed && opt.isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {revealed && isSelected && !opt.isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {!isTimeAttack && selectedIdx !== null && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div
              className={`font-extrabold text-sm ${
                currentQ.options[selectedIdx].isCorrect ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {currentQ.options[selectedIdx].isCorrect
                ? t.games.correctFeedback.replace('{xp}', hintUsedThisQ ? '5' : '10')
                : t.games.wrongFeedback.replace('{answer}', currentQ.correctLabel)}
            </div>
            <button
              onClick={handleNext}
              className="btn-tactile rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black px-6 py-2.5 shadow-[0_3px_0_0_#059669] cursor-pointer"
            >
              {index + 1 >= questions.length ? t.games.finish : t.games.next}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
