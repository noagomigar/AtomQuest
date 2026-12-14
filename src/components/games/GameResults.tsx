import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, Clock, Home, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { GameResult } from '../../types';
import { ACHIEVEMENTS } from '../../data/achievements';
import { getTranslations } from '../../i18n/translations';
import { useAppStore } from '../../store/useAppStore';
import { playCelebrationSound } from '../../utils/sound';

interface GameResultsProps {
  result: Omit<GameResult, 'timestamp'>;
  unlockedIds: string[];
  onPlayAgain: () => void;
  onBackToGames: () => void;
  onBackHome: () => void;
}

export const GameResults: React.FC<GameResultsProps> = ({
  result,
  unlockedIds,
  onPlayAgain,
  onBackToGames,
  onBackHome,
}) => {
  const { progress } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const accuracy =
    result.totalCount > 0 ? Math.round((result.correctCount / result.totalCount) * 100) : 0;

  useEffect(() => {
    playCelebrationSound(progress.soundEnabled);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
  }, [progress.soundEnabled]);

  const newAchievements = ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id));

  return (
    <div className="max-w-lg mx-auto rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-6 animate-pop-in">
      <div>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-200 mb-3">
          <Sparkles className="w-9 h-9" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">{t.games.results.title}</h2>
        <p className="text-sm font-bold text-slate-500 mt-1">
          {accuracy >= 70 ? t.games.results.greatJob : t.games.results.keepGoing}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200">
          <div className="flex items-center justify-center gap-1.5 text-amber-600 text-xs font-extrabold uppercase">
            <Zap className="w-4 h-4 fill-amber-500" />
            {t.games.results.xpEarned}
          </div>
          <div className="text-2xl font-black text-amber-700 mt-1">+{result.xpEarned}</div>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-200">
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 text-xs font-extrabold uppercase">
            <CheckCircle2 className="w-4 h-4" />
            {t.games.results.accuracy}
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{accuracy}%</div>
        </div>

        <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div className="text-xs font-extrabold text-slate-400 uppercase">
            {t.games.results.correct}
          </div>
          <div className="text-xl font-black text-slate-800 mt-1">
            {result.correctCount}/{result.totalCount}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-slate-400 uppercase">
            <Clock className="w-3.5 h-3.5" />
            {t.games.results.time}
          </div>
          <div className="text-xl font-black text-slate-800 mt-1">{result.durationSeconds}s</div>
        </div>
      </div>

      {newAchievements.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 p-4 text-left space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            {t.games.results.newAchievement}
          </div>
          {newAchievements.map((ach) => (
            <div key={ach.id} className="flex items-center gap-3">
              <span className="text-2xl">{ach.icon}</span>
              <div>
                <div className="font-black text-sm text-slate-900">{ach.title[lang]}</div>
                <div className="text-xs font-semibold text-slate-600">
                  {ach.description[lang]} (+{ach.xpReward} XP)
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2.5 pt-2">
        <button
          onClick={onPlayAgain}
          className="btn-tactile w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3.5 shadow-[0_4px_0_0_#059669] flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          {t.games.results.playAgain}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onBackToGames}
            className="btn-tactile rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-3 text-sm cursor-pointer"
          >
            {t.games.results.backToGames}
          </button>
          <button
            onClick={onBackHome}
            className="btn-tactile rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-3 text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            {t.games.results.backHome}
          </button>
        </div>
      </div>
    </div>
  );
};
