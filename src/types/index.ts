export type Language = 'ca' | 'es' | 'en';

export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type PhysicalState = 'solid' | 'liquid' | 'gas';

export interface LocalizedText {
  ca: string;
  es: string;
  en: string;
}

export interface ChemicalElement {
  number: number;
  symbol: string;
  name: LocalizedText;
  iupacName: LocalizedText;
  atomicMass: string;
  category: ElementCategory;
  state: PhysicalState;
  group: number;
  period: number;
  gridRow: number; // 1-10 (rows 1-7 main, 9 lanthanides, 10 actinides)
  gridCol: number; // 1-18
  summary: LocalizedText;
}

export interface ElementMastery {
  attempts: number;
  correct: number;
  wrong: number;
  streak: number;
  lastPracticed: number; // timestamp ms
  nextReview: number; // timestamp ms (spaced repetition)
  easeFactor: number; // SM-2 style factor
  confusedWith: number[]; // atomic numbers often confused with
}

export type GameModeId =
  | 'what-element'
  | 'find-symbol'
  | 'atomic-number'
  | 'fill-table'
  | 'time-attack'
  | 'memory'
  | 'final-exam';

export interface GameResult {
  mode: GameModeId;
  score: number;
  correctCount: number;
  totalCount: number;
  xpEarned: number;
  hintsUsed: number;
  durationSeconds: number;
  timestamp: number;
  elementIds: number[];
}

export interface DailyChallengeState {
  date: string; // YYYY-MM-DD
  completed: boolean;
  progress: number;
  target: number;
  xpReward: number;
}

export interface WeeklyGoalState {
  weekKey: string; // YYYY-Www
  xpEarned: number;
  targetXp: number;
  gamesPlayed: number;
  targetGames: number;
}

export interface AchievementDef {
  id: string;
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
  xpReward: number;
}

export interface UserProgress {
  language: Language;
  languageSelected: boolean;
  userName: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  soundEnabled: boolean;
  mastery: Record<number, ElementMastery>;
  unlockedAchievements: string[];
  dailyChallenge: DailyChallengeState;
  weeklyGoal: WeeklyGoalState;
  totalGamesPlayed: number;
  totalCorrect: number;
  totalWrong: number;
  recentHistory: GameResult[];
  completedBlocks: number[]; // block start numbers e.g. 1, 11, 21...
}

export type AppRoute =
  | 'dashboard'
  | 'table'
  | 'learn'
  | 'games'
  | 'review'
  | 'stats'
  | 'settings';
