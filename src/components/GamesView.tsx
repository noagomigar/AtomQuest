import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { GameModeId, GameResult } from '../types';
import { ELEMENTS } from '../data/elements';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getStrugglingElements } from '../utils/srs';
import { QuizGame } from './games/QuizGame';
import { MemoryGame } from './games/MemoryGame';
import { FillTableGame } from './games/FillTableGame';
import { GameResults } from './games/GameResults';

type Scope = 'all' | 'basic' | 'intermediate' | 'errors';

interface GamesViewProps {
  initialMode?: GameModeId | null;
  initialScope?: Scope;
  onClearInitial: () => void;
  onBackHome: () => void;
}

const GAME_CARDS: Array<{ id: GameModeId; icon: string; gradient: string }> = [
  { id: 'what-element', icon: '🧪', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'find-symbol', icon: '🔤', gradient: 'from-sky-400 to-blue-500' },
  { id: 'atomic-number', icon: '🔢', gradient: 'from-indigo-400 to-violet-500' },
  { id: 'fill-table', icon: '🧩', gradient: 'from-purple-400 to-fuchsia-500' },
  { id: 'time-attack', icon: '⏱️', gradient: 'from-amber-400 to-orange-500' },
  { id: 'memory', icon: '🧠', gradient: 'from-pink-400 to-rose-500' },
  { id: 'final-exam', icon: '🎓', gradient: 'from-slate-700 to-slate-900' },
];

export const GamesView: React.FC<GamesViewProps> = ({
  initialMode,
  initialScope = 'all',
  onClearInitial,
  onBackHome,
}) => {
  const { progress, completeGame } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const [scope, setScope] = useState<Scope>(initialScope);
  const [activeMode, setActiveMode] = useState<GameModeId | null>(initialMode ?? null);
  const [gameKey, setGameKey] = useState(0);
  const [lastResult, setLastResult] = useState<{
    result: Omit<GameResult, 'timestamp'>;
    unlocked: string[];
  } | null>(null);

  const struggling = useMemo(() => getStrugglingElements(progress.mastery), [progress.mastery]);

  const pool = useMemo(() => {
    if (scope === 'basic') return ELEMENTS.filter((e) => e.number <= 30);
    if (scope === 'intermediate') return ELEMENTS.filter((e) => e.number <= 60);
    if (scope === 'errors') return struggling.length >= 4 ? struggling : ELEMENTS;
    return ELEMENTS;
  }, [scope, struggling]);

  const startMode = (mode: GameModeId) => {
    setLastResult(null);
    setActiveMode(mode);
    setGameKey((k) => k + 1);
  };

  const handleFinish = (res: Omit<GameResult, 'timestamp'>) => {
    const unlocked = completeGame(res);
    setLastResult({ result: res, unlocked });
  };

  const handleExit = () => {
    setActiveMode(null);
    setLastResult(null);
    onClearInitial();
  };

  if (activeMode && lastResult) {
    return (
      <GameResults
        result={lastResult.result}
        unlockedIds={lastResult.unlocked}
        onPlayAgain={() => startMode(activeMode)}
        onBackToGames={handleExit}
        onBackHome={() => {
          handleExit();
          onBackHome();
        }}
      />
    );
  }

  if (activeMode) {
    if (activeMode === 'memory') {
      return <MemoryGame key={gameKey} pool={pool} onFinish={handleFinish} onExit={handleExit} />;
    }
    if (activeMode === 'fill-table') {
      return <FillTableGame key={gameKey} onFinish={handleFinish} onExit={handleExit} />;
    }
    return (
      <QuizGame
        key={gameKey}
        mode={activeMode}
        pool={activeMode === 'final-exam' ? ELEMENTS : pool}
        onFinish={handleFinish}
        onExit={handleExit}
      />
    );
  }

  return (
    <div className="space-y-6 animate-pop-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.games.title}</h1>
        <p className="text-sm font-semibold text-slate-500 mt-0.5">{t.games.subtitle}</p>
      </div>

      {/* Scope Selector */}
      <div className="rounded-3xl bg-white p-4 border border-slate-200/80 shadow-xs space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          {t.games.scopeLabel}
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: t.games.scopeAll },
              { id: 'basic', label: t.games.scopeBasic },
              { id: 'intermediate', label: t.games.scopeIntermediate },
              {
                id: 'errors',
                label: `${t.games.scopeErrors} (${struggling.length})`,
                disabled: struggling.length === 0,
              },
            ] as Array<{ id: Scope; label: string; disabled?: boolean }>
          ).map((item) => (
            <button
              key={item.id}
              disabled={item.disabled}
              onClick={() => setScope(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                scope === item.id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7 Game Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {GAME_CARDS.map((card) => {
          const meta = t.games.modes[card.id];
          return (
            <div
              key={card.id}
              className="rounded-3xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors"
            >
              <div>
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-3xl shadow-sm mb-3`}
                >
                  {card.icon}
                </div>
                <h3 className="text-lg font-black text-slate-900">{meta.title}</h3>
                <p className="text-sm font-semibold text-slate-500 mt-1">{meta.desc}</p>
              </div>

              <button
                onClick={() => startMode(card.id)}
                className="btn-tactile w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3 shadow-[0_4px_0_0_#059669] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                {t.games.play}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
