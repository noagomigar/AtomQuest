import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Flame,
  Gamepad2,
  Grid3X3,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { AppRoute, GameModeId } from '../types';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getDueElements } from '../utils/srs';

interface DashboardProps {
  onNavigate: (route: AppRoute) => void;
  onStartGame: (mode: GameModeId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onStartGame }) => {
  const { progress, masteredCount, levelInfo } = useAppStore();
  const t = getTranslations(progress.language);
  const dueElements = getDueElements(progress.mastery);
  const masteryPct = Math.round((masteredCount / 118) * 100);
  const displayName = progress.userName || t.dashboard.defaultName;

  const quickGames: Array<{ id: GameModeId; icon: string; color: string }> = [
    { id: 'what-element', icon: '🧪', color: 'from-emerald-400 to-teal-500' },
    { id: 'find-symbol', icon: '🔤', color: 'from-sky-400 to-blue-500' },
    { id: 'time-attack', icon: '⏱️', color: 'from-amber-400 to-orange-500' },
    { id: 'fill-table', icon: '🧩', color: 'from-violet-400 to-purple-500' },
  ];

  const dailyPct = Math.min(
    100,
    Math.round((progress.dailyChallenge.progress / progress.dailyChallenge.target) * 100)
  );
  const weeklyPct = Math.min(
    100,
    Math.round((progress.weeklyGoal.gamesPlayed / progress.weeklyGoal.targetGames) * 100)
  );

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 p-6 sm:p-8 text-white shadow-xl shadow-emerald-500/15 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t.dashboard.level} {levelInfo.level}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              {t.dashboard.greeting}, {displayName}!
            </h1>
            <p className="text-emerald-50 font-semibold text-sm sm:text-base">
              {masteredCount} {t.dashboard.masteredOf} ({masteryPct}%)
            </p>

            {/* Overall 118 Progress Bar */}
            <div className="pt-2">
              <div className="h-3.5 w-full rounded-full bg-black/20 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-white transition-all duration-700"
                  style={{ width: `${Math.max(masteryPct, 2)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onNavigate('learn')}
              className="btn-tactile rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 font-black px-6 py-3.5 shadow-[0_4px_0_0_rgba(0,0,0,0.15)] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <BookOpen className="w-5 h-5" />
              {t.dashboard.continueLearning}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('table')}
              className="btn-tactile rounded-2xl bg-emerald-700/40 hover:bg-emerald-700/60 border border-white/25 text-white font-bold px-5 py-3.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Grid3X3 className="w-5 h-5" />
              {t.nav.table}
            </button>
          </div>
        </div>
      </section>

      {/* Stat Cards Row */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{progress.streakDays}</div>
            <div className="text-xs font-bold text-slate-500">
              {t.dashboard.streak} ({progress.streakDays === 1 ? t.dashboard.day : t.dashboard.days})
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 fill-emerald-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{progress.xp}</div>
            <div className="text-xs font-bold text-slate-500">{t.dashboard.xp}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{masteredCount}/118</div>
            <div className="text-xs font-bold text-slate-500">{t.stats.mastered}</div>
          </div>
        </div>
      </section>

      {/* Daily Challenge + Weekly Goal + Pending Review */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Challenge */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
                <CalendarCheck className="w-4 h-4" />
                {t.dashboard.dailyChallengeTitle}
              </span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
                +{progress.dailyChallenge.xpReward} XP
              </span>
            </div>
            <p className="text-sm font-bold text-slate-700">
              {t.dashboard.dailyDesc.replace('{target}', String(progress.dailyChallenge.target))}
            </p>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs font-extrabold text-slate-500 mb-1.5">
              <span>
                {progress.dailyChallenge.progress}/{progress.dailyChallenge.target}
              </span>
              {progress.dailyChallenge.completed && (
                <span className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.dashboard.completed}
                </span>
              )}
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Weekly Goal */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600">
                <Target className="w-4 h-4" />
                {t.dashboard.weeklyGoal}
              </span>
              <span className="text-xs font-extrabold text-sky-600">{weeklyPct}%</span>
            </div>
            <p className="text-sm font-bold text-slate-700">
              {t.dashboard.weeklyGames
                .replace('{done}', String(progress.weeklyGoal.gamesPlayed))
                .replace('{target}', String(progress.weeklyGoal.targetGames))}
            </p>
          </div>

          <div className="mt-4">
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-500"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Pending Review */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600">
                <RotateCcw className="w-4 h-4" />
                {t.dashboard.pendingReview}
              </span>
              {dueElements.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-rose-100 text-rose-700">
                  {dueElements.length}
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-slate-700">
              {dueElements.length > 0
                ? dueElements
                    .slice(0, 4)
                    .map((e) => e.symbol)
                    .join(' · ') + (dueElements.length > 4 ? ' ...' : '')
                : t.dashboard.noErrorsYet}
            </p>
          </div>

          <button
            onClick={() => onNavigate('review')}
            className="btn-tactile mt-4 w-full rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-sm py-2.5 px-4 transition-colors cursor-pointer"
          >
            {t.dashboard.reviewNow}
          </button>
        </div>
      </section>

      {/* Quick Games */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-emerald-500" />
            {t.dashboard.quickGames}
          </h2>
          <button
            onClick={() => onNavigate('games')}
            className="text-sm font-extrabold text-emerald-600 hover:text-emerald-700 cursor-pointer"
          >
            {t.dashboard.seeAll} →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickGames.map((g) => {
            const modeMeta = t.games.modes[g.id];
            return (
              <button
                key={g.id}
                onClick={() => onStartGame(g.id)}
                className="btn-tactile text-left rounded-3xl bg-white p-4 border-2 border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all group cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${g.color} flex items-center justify-center text-2xl shadow-sm mb-3 group-hover:scale-105 transition-transform`}
                >
                  {g.icon}
                </div>
                <div className="font-black text-slate-900 text-base">{modeMeta.title}</div>
                <p className="text-xs font-semibold text-slate-500 mt-1 line-clamp-2">
                  {modeMeta.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
