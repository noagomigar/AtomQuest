import React from 'react';
import { Award, CheckCircle2, Gamepad2, Lock, Target, Zap } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';

export const StatsView: React.FC = () => {
  const { progress, masteredCount } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const totalAnswers = progress.totalCorrect + progress.totalWrong;
  const accuracy = totalAnswers > 0 ? Math.round((progress.totalCorrect / totalAnswers) * 100) : 0;

  return (
    <div className="space-y-6 animate-pop-in">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.stats.title}</h1>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-600 uppercase">
            <Zap className="w-4 h-4" />
            {t.stats.totalXp}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{progress.xp}</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-sky-600 uppercase">
            <Gamepad2 className="w-4 h-4" />
            {t.stats.gamesPlayed}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{progress.totalGamesPlayed}</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-600 uppercase">
            <CheckCircle2 className="w-4 h-4" />
            {t.stats.accuracyRate}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{accuracy}%</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-purple-600 uppercase">
            <Target className="w-4 h-4" />
            {t.stats.mastered}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{masteredCount}/118</div>
        </div>
      </div>

      {/* Achievements */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          {t.stats.achievements}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl p-4 border-2 flex items-start gap-3.5 transition-all ${
                  unlocked
                    ? 'bg-white border-amber-300 shadow-xs'
                    : 'bg-slate-100/70 border-slate-200 opacity-65'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl shrink-0">
                  {unlocked ? ach.icon : <Lock className="w-5 h-5 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-sm truncate">{ach.title[lang]}</h3>
                    <span className="text-[11px] font-extrabold text-amber-600 shrink-0">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {ach.description[lang]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent History */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-slate-900">{t.stats.recentGames}</h2>
        {progress.recentHistory.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 border border-slate-200 text-center text-sm font-bold text-slate-400">
            {t.stats.noHistory}
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden divide-y divide-slate-100">
            {progress.recentHistory.slice(0, 8).map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-black text-sm text-slate-900">
                    {t.games.modes[item.mode].title}
                  </div>
                  <div className="text-xs font-bold text-slate-400">
                    {item.correctCount}/{item.totalCount} {t.games.results.correct} · {item.durationSeconds}s
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-black text-xs">
                  +{item.xpEarned} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
