import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ElementMastery,
  GameResult,
  Language,
  UserProgress,
} from '../types';
import { ELEMENTS } from '../data/elements';
import { ACHIEVEMENTS } from '../data/achievements';
import { isElementMastered, updateElementMastery } from '../utils/srs';

const STORAGE_KEY = 'atomquest_progress_v1';

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function getWeekKey(): string {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

function createInitialProgress(): UserProgress {
  const today = getTodayStr();
  return {
    language: 'es',
    languageSelected: false,
    userName: '',
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    soundEnabled: true,
    mastery: {},
    unlockedAchievements: [],
    dailyChallenge: {
      date: today,
      completed: false,
      progress: 0,
      target: 10,
      xpReward: 50,
    },
    weeklyGoal: {
      weekKey: getWeekKey(),
      xpEarned: 0,
      targetXp: 300,
      gamesPlayed: 0,
      targetGames: 5,
    },
    totalGamesPlayed: 0,
    totalCorrect: 0,
    totalWrong: 0,
    recentHistory: [],
    completedBlocks: [],
  };
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    const today = getTodayStr();
    const weekKey = getWeekKey();

    // Reset daily challenge if new day
    if (parsed.dailyChallenge?.date !== today) {
      parsed.dailyChallenge = {
        date: today,
        completed: false,
        progress: 0,
        target: 10,
        xpReward: 50,
      };
    }

    // Reset weekly goal if new week
    if (parsed.weeklyGoal?.weekKey !== weekKey) {
      parsed.weeklyGoal = {
        weekKey,
        xpEarned: 0,
        targetXp: 300,
        gamesPlayed: 0,
        targetGames: 5,
      };
    }

    // Check if streak was broken (more than 1 day gap)
    if (
      parsed.lastActiveDate &&
      parsed.lastActiveDate !== today &&
      parsed.lastActiveDate !== getYesterdayStr()
    ) {
      parsed.streakDays = 0;
    }

    return parsed;
  } catch {
    return createInitialProgress();
  }
}

export function calculateLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const currentThreshold = Math.pow(level - 1, 2) * 50;
  const nextThreshold = Math.pow(level, 2) * 50;
  const span = Math.max(1, nextThreshold - currentThreshold);
  const progressPct = Math.min(100, Math.round(((xp - currentThreshold) / span) * 100));
  return {
    level,
    currentLevelXp: xp - currentThreshold,
    nextLevelXp: nextThreshold - currentThreshold,
    progressPct,
  };
}

interface AppContextValue {
  progress: UserProgress;
  setLanguage: (lang: Language) => void;
  completeOnboarding: (lang: Language, userName: string) => void;
  setUserName: (name: string) => void;
  toggleSound: () => void;
  recordElementAnswer: (elementNumber: number, isCorrect: boolean, confusedWithId?: number) => void;
  completeGame: (result: Omit<GameResult, 'timestamp'>) => string[]; // returns newly unlocked achievement IDs
  resetProgress: () => void;
  masteredCount: number;
  levelInfo: ReturnType<typeof calculateLevel>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const setLanguage = useCallback((lang: Language) => {
    setProgress((prev) => ({ ...prev, language: lang, languageSelected: true }));
  }, []);

  const completeOnboarding = useCallback((lang: Language, userName: string) => {
    setProgress((prev) => ({
      ...prev,
      language: lang,
      languageSelected: true,
      userName: userName.trim(),
    }));
  }, []);

  const setUserName = useCallback((userName: string) => {
    setProgress((prev) => ({ ...prev, userName: userName.trim() }));
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const recordElementAnswer = useCallback(
    (elementNumber: number, isCorrect: boolean, confusedWithId?: number) => {
      setProgress((prev) => {
        const updatedMastery: Record<number, ElementMastery> = {
          ...prev.mastery,
          [elementNumber]: updateElementMastery(prev.mastery[elementNumber], isCorrect, confusedWithId),
        };
        return {
          ...prev,
          mastery: updatedMastery,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          totalWrong: prev.totalWrong + (isCorrect ? 0 : 1),
        };
      });
    },
    []
  );

  const completeGame = useCallback((result: Omit<GameResult, 'timestamp'>): string[] => {
    let newlyUnlocked: string[] = [];

    setProgress((prev) => {
      const today = getTodayStr();
      const yesterday = getYesterdayStr();

      let newStreak = prev.streakDays;
      if (prev.lastActiveDate !== today) {
        newStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
      }

      // Daily challenge progress
      let daily = { ...prev.dailyChallenge };
      if (daily.date !== today) {
        daily = { date: today, completed: false, progress: 0, target: 10, xpReward: 50 };
      }
      let bonusXp = 0;
      if (!daily.completed) {
        daily.progress = Math.min(daily.target, daily.progress + result.correctCount);
        if (daily.progress >= daily.target) {
          daily.completed = true;
          bonusXp += daily.xpReward;
        }
      }

      // Weekly goal
      const weekKey = getWeekKey();
      const weekly =
        prev.weeklyGoal.weekKey === weekKey
          ? { ...prev.weeklyGoal }
          : { weekKey, xpEarned: 0, targetXp: 300, gamesPlayed: 0, targetGames: 5 };

      const totalGamesPlayed = prev.totalGamesPlayed + 1;
      const masteredTotal = ELEMENTS.filter((e) => isElementMastered(prev.mastery[e.number])).length;
      const prospectiveXp = prev.xp + result.xpEarned + bonusXp;

      // Check achievements
      const candidates: Array<{ id: string; condition: boolean }> = [
        { id: 'first-game', condition: totalGamesPlayed >= 1 },
        { id: 'streak-3', condition: newStreak >= 3 },
        { id: 'streak-7', condition: newStreak >= 7 },
        { id: 'master-10', condition: masteredTotal >= 10 },
        { id: 'master-50', condition: masteredTotal >= 50 },
        { id: 'master-118', condition: masteredTotal >= 118 },
        {
          id: 'perfect-round',
          condition: result.totalCount > 0 && result.correctCount === result.totalCount,
        },
        { id: 'xp-500', condition: prospectiveXp >= 500 },
        { id: 'daily-hero', condition: daily.completed },
      ];

      const unlocked = [...prev.unlockedAchievements];
      let achievementXp = 0;
      const fresh: string[] = [];

      for (const c of candidates) {
        if (c.condition && !unlocked.includes(c.id)) {
          unlocked.push(c.id);
          fresh.push(c.id);
          const def = ACHIEVEMENTS.find((a) => a.id === c.id);
          if (def) achievementXp += def.xpReward;
        }
      }

      newlyUnlocked = fresh;
      const gainedXp = result.xpEarned + bonusXp + achievementXp;
      weekly.xpEarned += gainedXp;
      weekly.gamesPlayed += 1;

      const fullResult: GameResult = {
        ...result,
        timestamp: Date.now(),
      };

      return {
        ...prev,
        xp: prev.xp + gainedXp,
        streakDays: newStreak,
        lastActiveDate: today,
        dailyChallenge: daily,
        weeklyGoal: weekly,
        totalGamesPlayed,
        unlockedAchievements: unlocked,
        recentHistory: [fullResult, ...prev.recentHistory].slice(0, 20),
      };
    });

    return newlyUnlocked;
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    fresh.language = progress.language;
    fresh.languageSelected = true;
    setProgress(fresh);
  }, [progress.language]);

  const masteredCount = ELEMENTS.filter((e) => isElementMastered(progress.mastery[e.number])).length;
  const levelInfo = calculateLevel(progress.xp);

  return (
    <AppContext.Provider
      value={{
        progress,
        setLanguage,
        completeOnboarding,
        setUserName,
        toggleSound,
        recordElementAnswer,
        completeGame,
        resetProgress,
        masteredCount,
        levelInfo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
