import React from 'react';
import {
  Atom,
  BookOpen,
  Flame,
  Gamepad2,
  Grid3X3,
  Home,
  RotateCcw,
  Settings,
  Trophy,
  Zap,
} from 'lucide-react';
import { AppRoute } from '../types';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getDueElements } from '../utils/srs';

interface LayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentRoute, onNavigate, children }) => {
  const { progress, levelInfo } = useAppStore();
  const t = getTranslations(progress.language);
  const dueCount = getDueElements(progress.mastery).length;

  const navItems: Array<{
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Home },
    { id: 'table', label: t.nav.table, icon: Grid3X3 },
    { id: 'learn', label: t.nav.learn, icon: BookOpen },
    { id: 'games', label: t.nav.games, icon: Gamepad2 },
    { id: 'review', label: t.nav.review, icon: RotateCcw, badge: dueCount > 0 ? dueCount : undefined },
    { id: 'stats', label: t.nav.stats, icon: Trophy },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  // Mobile bottom bar shows top 5 primary items, others accessible via top header or dashboard
  const mobileNavIds: AppRoute[] = ['dashboard', 'table', 'learn', 'games', 'review'];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="p-5 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
            <Atom className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-lg text-slate-900 leading-tight">{t.appName}</div>
            <div className="text-xs font-semibold text-slate-400">{t.tagline}</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 border-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${active ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-rose-500 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/70">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-600 mb-1.5">
              <span>{t.dashboard.level} {levelInfo.level}</span>
              <span className="text-emerald-600">{progress.xp} XP</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-6">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white">
                <Atom className="w-5 h-5" />
              </div>
              <span className="font-black text-base text-slate-900">{t.appName}</span>
            </div>

            <div className="hidden md:block" />

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Streak Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-extrabold text-xs sm:text-sm">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{progress.streakDays}</span>
              </div>

              {/* XP Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-xs sm:text-sm">
                <Zap className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                <span>{progress.xp} XP</span>
              </div>

              {/* Mobile quick links for Stats & Settings */}
              <button
                onClick={() => onNavigate('stats')}
                aria-label={t.nav.stats}
                className={`md:hidden p-2 rounded-xl border cursor-pointer ${
                  currentRoute === 'stats'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Trophy className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('settings')}
                aria-label={t.nav.settings}
                className={`md:hidden p-2 rounded-xl border cursor-pointer ${
                  currentRoute === 'settings'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-5 sm:py-7 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
        {navItems
          .filter((i) => mobileNavIds.includes(i.id))
          .map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-bold mt-0.5">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="absolute top-0.5 right-1 min-w-[16px] h-4 px-1 text-[10px] font-extrabold rounded-full bg-rose-500 text-white flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
      </nav>
    </div>
  );
};
