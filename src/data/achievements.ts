import { AchievementDef } from '../types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-game',
    icon: '🧪',
    title: {
      ca: 'Primer experiment',
      es: 'Primer experimento',
      en: 'First Experiment',
    },
    description: {
      ca: 'Completa la teva primera partida.',
      es: 'Completa tu primera partida.',
      en: 'Complete your first game.',
    },
    xpReward: 25,
  },
  {
    id: 'streak-3',
    icon: '🔥',
    title: {
      ca: 'Ratxa de 3 dies',
      es: 'Racha de 3 días',
      en: '3-Day Streak',
    },
    description: {
      ca: 'Estudia 3 dies seguits.',
      es: 'Estudia 3 días seguidos.',
      en: 'Study for 3 consecutive days.',
    },
    xpReward: 50,
  },
  {
    id: 'streak-7',
    icon: '⚡',
    title: {
      ca: 'Setmana imparable',
      es: 'Semana imparable',
      en: 'Unstoppable Week',
    },
    description: {
      ca: 'Mantén una ratxa de 7 dies seguits.',
      es: 'Mantén una racha de 7 días seguidos.',
      en: 'Maintain a 7-day study streak.',
    },
    xpReward: 120,
  },
  {
    id: 'master-10',
    icon: '🌟',
    title: {
      ca: 'Deu primers',
      es: 'Diez primeros',
      en: 'First Ten',
    },
    description: {
      ca: 'Domina 10 elements químics.',
      es: 'Domina 10 elementos químicos.',
      en: 'Master 10 chemical elements.',
    },
    xpReward: 60,
  },
  {
    id: 'master-50',
    icon: '🔬',
    title: {
      ca: 'Químic avançat',
      es: 'Químico avanzado',
      en: 'Advanced Chemist',
    },
    description: {
      ca: 'Domina 50 elements químics.',
      es: 'Domina 50 elementos químicos.',
      en: 'Master 50 chemical elements.',
    },
    xpReward: 200,
  },
  {
    id: 'master-118',
    icon: '👑',
    title: {
      ca: 'Mestre de Mendeléiev',
      es: 'Maestro de Mendeléyev',
      en: 'Mendeleev Master',
    },
    description: {
      ca: 'Domina tots els 118 elements de la taula.',
      es: 'Domina los 118 elementos de la tabla.',
      en: 'Master all 118 elements of the periodic table.',
    },
    xpReward: 500,
  },
  {
    id: 'perfect-round',
    icon: '🎯',
    title: {
      ca: 'Precisió atòmica',
      es: 'Precisión atómica',
      en: 'Atomic Precision',
    },
    description: {
      ca: 'Aconsegueix un 100% d’encerts en una partida.',
      es: 'Consigue un 100% de aciertos en una partida.',
      en: 'Achieve 100% accuracy in a game.',
    },
    xpReward: 40,
  },
  {
    id: 'xp-500',
    icon: '💎',
    title: {
      ca: 'Col·leccionista d’XP',
      es: 'Coleccionista de XP',
      en: 'XP Collector',
    },
    description: {
      ca: 'Acumula 500 punts XP en total.',
      es: 'Acumula 500 puntos XP en total.',
      en: 'Earn 500 total XP.',
    },
    xpReward: 75,
  },
  {
    id: 'daily-hero',
    icon: '📅',
    title: {
      ca: 'Repte diari superat',
      es: 'Reto diario superado',
      en: 'Daily Challenger',
    },
    description: {
      ca: 'Completa el repte diari d’avui.',
      es: 'Completa el reto diario de hoy.',
      en: 'Complete today’s daily challenge.',
    },
    xpReward: 45,
  },
];
