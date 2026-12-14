import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ChemicalElement, GameResult } from '../../types';
import { ELEMENTS } from '../../data/elements';
import { CATEGORY_META } from '../../data/categories';
import { getTranslations } from '../../i18n/translations';
import { useAppStore } from '../../store/useAppStore';
import { playCorrectSound, playWrongSound } from '../../utils/sound';

interface FillTableGameProps {
  onFinish: (result: Omit<GameResult, 'timestamp'>) => void;
  onExit: () => void;
}

export const FillTableGame: React.FC<FillTableGameProps> = ({ onFinish, onExit }) => {
  const { progress, recordElementAnswer } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);
  const startTimeRef = useRef(Date.now());

  // Use Periods 1-3 (elements 1..18) so the grid fits cleanly and is super playable
  const gridElements = useMemo(() => ELEMENTS.filter((e) => e.period <= 3), []);

  const targetIds = useMemo(() => {
    const copy = [...gridElements];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return new Set(copy.slice(0, 6).map((e) => e.number));
  }, [gridElements]);

  const [placedIds, setPlacedIds] = useState<Set<number>>(new Set());
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null);
  const [wrongCellId, setWrongCellId] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  const remainingTiles: ChemicalElement[] = useMemo(
    () =>
      gridElements
        .filter((e) => targetIds.has(e.number) && !placedIds.has(e.number))
        .sort((a, b) => a.symbol.localeCompare(b.symbol)),
    [gridElements, targetIds, placedIds]
  );

  const tryPlace = (tileId: number, cellTargetId: number) => {
    setAttempts((a) => a + 1);
    if (tileId === cellTargetId) {
      playCorrectSound(progress.soundEnabled);
      recordElementAnswer(cellTargetId, true);
      const nextPlaced = new Set(placedIds);
      nextPlaced.add(cellTargetId);
      setPlacedIds(nextPlaced);
      setSelectedTileId(null);

      if (nextPlaced.size === targetIds.size) {
        const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        const totalTries = attempts + 1;
        const xp = Math.max(30, 90 - (totalTries - targetIds.size) * 8);
        setTimeout(() => {
          onFinish({
            mode: 'fill-table',
            score: xp,
            correctCount: targetIds.size,
            totalCount: totalTries,
            xpEarned: xp,
            hintsUsed: 0,
            durationSeconds: duration,
            elementIds: Array.from(targetIds),
          });
        }, 400);
      }
    } else {
      playWrongSound(progress.soundEnabled);
      recordElementAnswer(cellTargetId, false, tileId);
      setWrongCellId(cellTargetId);
      setTimeout(() => setWrongCellId(null), 450);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-pop-in">
      <div className="flex items-center justify-between">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 text-sm font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.games.results.backToGames}
        </button>
        <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          {placedIds.size}/{targetIds.size}
        </span>
      </div>

      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          {t.games.modes['fill-table'].prompt}
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-slate-500">
          {t.games.modes['fill-table'].tapHint}
        </p>
      </div>

      {/* Draggable / Tappable Tray */}
      <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-center gap-2.5 min-h-[72px]">
        {remainingTiles.map((tile) => {
          const isSelected = selectedTileId === tile.number;
          return (
            <button
              key={tile.number}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(tile.number));
                setSelectedTileId(tile.number);
              }}
              onClick={() => setSelectedTileId(isSelected ? null : tile.number)}
              className={`btn-tactile px-4 py-2.5 rounded-2xl border-2 font-black text-sm flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md scale-105'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-emerald-400'
              }`}
            >
              <span className="text-base">{tile.symbol}</span>
              <span className="text-xs font-bold text-slate-500">{tile.name[lang]}</span>
            </button>
          );
        })}
      </div>

      {/* Mini Periodic Table Grid (Periods 1–3) */}
      <div className="rounded-3xl bg-white border border-slate-200 p-3 sm:p-5 shadow-xs overflow-x-auto table-scroll">
        <div
          className="grid gap-1.5 min-w-[680px]"
          style={{
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(3, auto)',
          }}
        >
          {gridElements.map((el) => {
            const isTarget = targetIds.has(el.number);
            const isPlaced = placedIds.has(el.number);
            const meta = CATEGORY_META[el.category];

            if (isTarget && !isPlaced) {
              const isWrong = wrongCellId === el.number;
              return (
                <button
                  key={el.number}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId = Number(e.dataTransfer.getData('text/plain'));
                    if (droppedId) tryPlace(droppedId, el.number);
                  }}
                  onClick={() => {
                    if (selectedTileId !== null) tryPlace(selectedTileId, el.number);
                  }}
                  style={{ gridColumn: el.gridCol, gridRow: el.gridRow }}
                  className={`h-14 sm:h-16 rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isWrong
                      ? 'border-rose-500 bg-rose-50 animate-shake'
                      : selectedTileId !== null
                      ? 'border-emerald-400 bg-emerald-50/60 hover:bg-emerald-100'
                      : 'border-slate-300 bg-slate-100'
                  }`}
                >
                  <span className="text-[10px] font-black text-slate-400">{el.number}</span>
                  <span className="text-xs font-black text-slate-400">?</span>
                </button>
              );
            }

            return (
              <div
                key={el.number}
                style={{ gridColumn: el.gridCol, gridRow: el.gridRow }}
                className={`h-14 sm:h-16 rounded-xl border p-1 flex flex-col items-center justify-center text-center relative ${meta.bg} ${meta.border} ${meta.text}`}
              >
                {isPlaced && (
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 absolute top-1 right-1" />
                )}
                <span className="text-[9px] font-bold opacity-70 leading-none">{el.number}</span>
                <span className="text-sm font-black leading-tight">{el.symbol}</span>
                <span className="text-[8px] font-bold truncate w-full opacity-80">
                  {el.name[lang]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
