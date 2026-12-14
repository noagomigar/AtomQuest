import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ChemicalElement, GameResult } from '../../types';
import { ELEMENTS } from '../../data/elements';
import { getTranslations } from '../../i18n/translations';
import { useAppStore } from '../../store/useAppStore';
import { pickSmartElements } from '../../utils/srs';
import { playCorrectSound, playFlipSound, playWrongSound } from '../../utils/sound';

interface MemoryCard {
  uid: string;
  elementNumber: number;
  label: string;
  subLabel: string;
  matched: boolean;
}

interface MemoryGameProps {
  pool: ChemicalElement[];
  onFinish: (result: Omit<GameResult, 'timestamp'>) => void;
  onExit: () => void;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ pool, onFinish, onExit }) => {
  const { progress, recordElementAnswer } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);
  const startTimeRef = useRef(Date.now());

  const initialCards = useMemo(() => {
    const selected = pickSmartElements(pool.length >= 6 ? pool : ELEMENTS, progress.mastery, 6);
    const list: MemoryCard[] = [];
    selected.forEach((el, idx) => {
      list.push({
        uid: `${el.number}-a`,
        elementNumber: el.number,
        label: el.symbol,
        subLabel: `#${el.number}`,
        matched: false,
      });
      list.push({
        uid: `${el.number}-b`,
        elementNumber: el.number,
        label: el.name[lang],
        subLabel: idx % 2 === 0 ? `#${el.number}` : el.atomicMass,
        matched: false,
      });
    });
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, lang]);

  const [cards, setCards] = useState<MemoryCard[]>(initialCards);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  const handleCardClick = (card: MemoryCard) => {
    if (locked || card.matched || flippedUids.includes(card.uid)) return;
    playFlipSound(progress.soundEnabled);

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [firstUid, secondUid] = nextFlipped;
      const first = cards.find((c) => c.uid === firstUid)!;
      const second = cards.find((c) => c.uid === secondUid)!;

      if (first.elementNumber === second.elementNumber) {
        playCorrectSound(progress.soundEnabled);
        recordElementAnswer(first.elementNumber, true);
        const updated = cards.map((c) =>
          c.elementNumber === first.elementNumber ? { ...c, matched: true } : c
        );
        setCards(updated);
        setFlippedUids([]);
        setLocked(false);

        if (updated.every((c) => c.matched)) {
          const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
          const xp = Math.max(25, 80 - mistakes * 5);
          setTimeout(() => {
            onFinish({
              mode: 'memory',
              score: xp,
              correctCount: 6,
              totalCount: 6 + mistakes,
              xpEarned: xp,
              hintsUsed: 0,
              durationSeconds: duration,
              elementIds: Array.from(new Set(updated.map((u) => u.elementNumber))),
            });
          }, 400);
        }
      } else {
        playWrongSound(progress.soundEnabled);
        recordElementAnswer(first.elementNumber, false, second.elementNumber);
        setMistakes((m) => m + 1);
        setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-pop-in">
      <div className="flex items-center justify-between">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 text-sm font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.games.results.backToGames}
        </button>
        <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          {matchedPairs}/6
        </span>
      </div>

      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">{t.games.modes.memory.title}</h2>
        <p className="text-sm font-semibold text-slate-500">{t.games.modes.memory.prompt}</p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {cards.map((card) => {
          const isOpen = card.matched || flippedUids.includes(card.uid);
          return (
            <button
              key={card.uid}
              onClick={() => handleCardClick(card)}
              className={`h-24 sm:h-28 rounded-2xl border-2 p-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                card.matched
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 scale-95 opacity-80'
                  : isOpen
                  ? 'bg-white border-sky-400 text-slate-900 shadow-md'
                  : 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 text-white hover:scale-[1.02]'
              }`}
            >
              {isOpen ? (
                <>
                  <span className="text-base sm:text-lg font-black leading-tight break-words">
                    {card.label}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 mt-1">{card.subLabel}</span>
                </>
              ) : (
                <span className="text-2xl font-black opacity-40">⚛️</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
