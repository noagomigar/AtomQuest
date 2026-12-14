import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Check,
  Layers,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import { ChemicalElement } from '../types';
import { ELEMENTS } from '../data/elements';
import { ALL_CATEGORIES, CATEGORY_META } from '../data/categories';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { isElementMastered } from '../utils/srs';
import { playCelebrationSound, playCorrectSound, playFlipSound, playWrongSound } from '../utils/sound';

type StudyTab = 'blocks' | 'family' | 'difficulty';
type FlashcardMode = 'symbolToName' | 'nameToSymbol' | 'numberToName' | 'nameToNumber';

const BLOCKS = Array.from({ length: 12 }, (_, idx) => {
  const start = idx * 10 + 1;
  const end = Math.min(118, start + 9);
  return { start, end };
});

export const LearnView: React.FC = () => {
  const { progress, recordElementAnswer, completeGame } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const [tab, setTab] = useState<StudyTab>('blocks');
  const [flashMode, setFlashMode] = useState<FlashcardMode>('symbolToName');
  const [sessionElements, setSessionElements] = useState<ChemicalElement[] | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  const startSession = (list: ChemicalElement[]) => {
    if (list.length === 0) return;
    setSessionElements(list);
    setCardIndex(0);
    setFlipped(false);
    setKnownCount(0);
    setSessionFinished(false);
  };

  const handleFlip = () => {
    playFlipSound(progress.soundEnabled);
    setFlipped((f) => !f);
  };

  const handleAnswer = (knewIt: boolean) => {
    if (!sessionElements) return;
    const current = sessionElements[cardIndex];
    recordElementAnswer(current.number, knewIt);
    if (knewIt) {
      playCorrectSound(progress.soundEnabled);
    } else {
      playWrongSound(progress.soundEnabled);
    }
    const nextKnown = knewIt ? knownCount + 1 : knownCount;
    setKnownCount(nextKnown);

    if (cardIndex + 1 >= sessionElements.length) {
      setSessionFinished(true);
      playCelebrationSound(progress.soundEnabled);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      completeGame({
        mode: 'what-element',
        score: nextKnown * 10,
        correctCount: nextKnown,
        totalCount: sessionElements.length,
        xpEarned: nextKnown * 8 + 10,
        hintsUsed: 0,
        durationSeconds: 30,
        elementIds: sessionElements.map((e) => e.number),
      });
    } else {
      setFlipped(false);
      setCardIndex((i) => i + 1);
    }
  };

  if (sessionElements) {
    if (sessionFinished) {
      return (
        <div className="max-w-lg mx-auto rounded-3xl bg-white p-8 border border-slate-200 shadow-lg text-center space-y-5 animate-pop-in">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">{t.learn.sessionDone}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-200">
              <div className="text-2xl font-black text-emerald-700">
                {knownCount}/{sessionElements.length}
              </div>
              <div className="text-xs font-bold text-emerald-600">{t.games.results.correct}</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200">
              <div className="text-2xl font-black text-amber-700">+{knownCount * 8 + 10} XP</div>
              <div className="text-xs font-bold text-amber-600">{t.games.results.xpEarned}</div>
            </div>
          </div>
          <button
            onClick={() => setSessionElements(null)}
            className="btn-tactile w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3.5 shadow-[0_4px_0_0_#059669] cursor-pointer"
          >
            {t.learn.backToLearn}
          </button>
        </div>
      );
    }

    const current = sessionElements[cardIndex];
    const cat = CATEGORY_META[current.category];
    const pct = Math.round(((cardIndex + 1) / sessionElements.length) * 100);

    let frontMain = '';
    let frontSub = '';
    let backMain = '';
    let backSub = '';

    if (flashMode === 'symbolToName') {
      frontMain = current.symbol;
      frontSub = cat.name[lang];
      backMain = current.name[lang];
      backSub = `#${current.number} · ${current.atomicMass} u`;
    } else if (flashMode === 'nameToSymbol') {
      frontMain = current.name[lang];
      frontSub = cat.name[lang];
      backMain = current.symbol;
      backSub = `#${current.number} · ${current.atomicMass} u`;
    } else if (flashMode === 'numberToName') {
      frontMain = `#${current.number}`;
      frontSub = cat.name[lang];
      backMain = `${current.name[lang]} (${current.symbol})`;
      backSub = current.summary[lang];
    } else {
      frontMain = current.name[lang];
      frontSub = current.symbol;
      backMain = `#${current.number}`;
      backSub = `${current.atomicMass} u · ${cat.name[lang]}`;
    }

    return (
      <div className="max-w-xl mx-auto space-y-5 animate-pop-in">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setSessionElements(null)}
            className="flex items-center gap-1.5 text-sm font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.learn.backToLearn}
          </button>
          <span className="text-xs font-extrabold text-slate-500">
            {t.learn.cardProgress
              .replace('{current}', String(cardIndex + 1))
              .replace('{total}', String(sessionElements.length))}
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Flashcard 3D */}
        <div className="perspective-1000">
          <div
            onClick={handleFlip}
            className={`relative w-full h-72 sm:h-80 transition-transform duration-500 transform-style-3d cursor-pointer ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front */}
            <div className="absolute inset-0 backface-hidden rounded-3xl bg-white border-2 border-slate-200 shadow-lg p-6 flex flex-col items-center justify-center text-center">
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold text-white mb-4 ${cat.badgeBg}`}
              >
                {t.learn.flashcardModes[flashMode]}
              </span>
              <div className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {frontMain}
              </div>
              <div className="text-sm font-bold text-slate-500 mt-2">{frontSub}</div>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-slate-400">
                <RotateCw className="w-3.5 h-3.5" />
                {t.learn.tapToFlip}
              </div>
            </div>

            {/* Back */}
            <div
              className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border-2 shadow-lg p-6 flex flex-col items-center justify-center text-center ${cat.bg} ${cat.border}`}
            >
              <div className="text-3xl sm:text-4xl font-black text-slate-900">{backMain}</div>
              <p className="text-sm font-bold text-slate-700 mt-3 max-w-md">{backSub}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleAnswer(false)}
            className="btn-tactile rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black py-3.5 px-4 shadow-[0_4px_0_0_#e11d48] flex items-center justify-center gap-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
            {t.learn.needPractice}
          </button>
          <button
            onClick={() => handleAnswer(true)}
            className="btn-tactile rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3.5 px-4 shadow-[0_4px_0_0_#059669] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5" />
            {t.learn.knowIt}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-pop-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.learn.title}</h1>
        <p className="text-sm font-semibold text-slate-500 mt-0.5">{t.learn.subtitle}</p>
      </div>

      {/* Flashcard Mode Selector */}
      <div className="rounded-3xl bg-white p-4 border border-slate-200/80 shadow-xs space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Layers className="w-4 h-4" />
          {t.learn.startFlashcards}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['symbolToName', 'nameToSymbol', 'numberToName', 'nameToNumber'] as FlashcardMode[]).map(
            (m) => (
              <button
                key={m}
                onClick={() => setFlashMode(m)}
                className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                  flashMode === m
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {t.learn.flashcardModes[m]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'blocks', label: t.learn.byBlocks },
            { id: 'family', label: t.learn.byFamily },
            { id: 'difficulty', label: t.learn.byDifficulty },
          ] as Array<{ id: StudyTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-full text-sm font-extrabold transition-all cursor-pointer ${
              tab === item.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'blocks' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {BLOCKS.map((b) => {
            const list = ELEMENTS.filter((e) => e.number >= b.start && e.number <= b.end);
            const mastered = list.filter((e) => isElementMastered(progress.mastery[e.number])).length;
            const pct = Math.round((mastered / list.length) * 100);
            return (
              <div
                key={b.start}
                className="rounded-3xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-black text-lg text-slate-900">
                      {t.learn.elementsRange
                        .replace('{start}', String(b.start))
                        .replace('{end}', String(b.end))}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-600">
                      {mastered}/{list.length}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-400 mt-1 truncate">
                    {list.map((e) => e.symbol).join(' · ')}
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 mt-3 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => startSession(list)}
                  className="btn-tactile w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm py-2.5 shadow-[0_3px_0_0_#059669] cursor-pointer"
                >
                  {t.learn.startFlashcards}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'family' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ALL_CATEGORIES.map((catId) => {
            const meta = CATEGORY_META[catId];
            const list = ELEMENTS.filter((e) => e.category === catId);
            const mastered = list.filter((e) => isElementMastered(progress.mastery[e.number])).length;
            return (
              <div
                key={catId}
                className={`rounded-3xl p-5 border-2 ${meta.bg} ${meta.border} flex flex-col justify-between gap-4`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`font-black text-lg ${meta.text}`}>{meta.name[lang]}</span>
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/80 text-slate-700">
                      {mastered}/{list.length}
                    </span>
                  </div>
                  <div className="text-xs font-bold opacity-75 mt-1 truncate">
                    {list.slice(0, 8).map((e) => e.symbol).join(' · ')}
                    {list.length > 8 ? ' ...' : ''}
                  </div>
                </div>
                <button
                  onClick={() => startSession(list)}
                  className="btn-tactile w-full rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm py-2.5 shadow-xs cursor-pointer"
                >
                  {t.learn.startFlashcards}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'difficulty' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: t.learn.easy, min: 1, max: 30, badge: 'bg-emerald-500' },
            { label: t.learn.medium, min: 31, max: 70, badge: 'bg-amber-500' },
            { label: t.learn.hard, min: 71, max: 118, badge: 'bg-rose-500' },
          ].map((d) => {
            const list = ELEMENTS.filter((e) => e.number >= d.min && e.number <= d.max);
            const mastered = list.filter((e) => isElementMastered(progress.mastery[e.number])).length;
            return (
              <div
                key={d.label}
                className="rounded-3xl bg-white p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white mb-2 ${d.badge}`}
                  >
                    {list.length} elements
                  </span>
                  <h3 className="text-xl font-black text-slate-900">{d.label}</h3>
                  <p className="text-xs font-bold text-slate-500 mt-1">
                    {t.learn.masteredCount.replace('{count}', `${mastered}/${list.length}`)}
                  </p>
                </div>
                <button
                  onClick={() => startSession(list)}
                  className="btn-tactile w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm py-3 cursor-pointer"
                >
                  {t.learn.startFlashcards}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
