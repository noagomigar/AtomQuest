import { ChemicalElement, ElementMastery } from '../types';
import { ELEMENTS } from '../data/elements';

const DAY_MS = 24 * 60 * 60 * 1000;

export function getElementMasteryPercent(m?: ElementMastery): number {
  if (!m || m.attempts === 0) return 0;
  const accuracy = m.correct / m.attempts;
  const streakBonus = Math.min(m.streak * 15, 45);
  return Math.min(100, Math.round(accuracy * 55 + streakBonus));
}

export function isElementMastered(m?: ElementMastery): boolean {
  if (!m) return false;
  return m.streak >= 2 && getElementMasteryPercent(m) >= 70;
}

export function isElementStruggling(m?: ElementMastery): boolean {
  if (!m || m.attempts === 0) return false;
  return m.wrong > 0 && (m.streak === 0 || m.wrong / m.attempts >= 0.35);
}

export function updateElementMastery(
  prev: ElementMastery | undefined,
  isCorrect: boolean,
  confusedWithId?: number
): ElementMastery {
  const now = Date.now();
  const base: ElementMastery = prev ?? {
    attempts: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    lastPracticed: now,
    nextReview: now,
    easeFactor: 2.5,
    confusedWith: [],
  };

  if (isCorrect) {
    const newStreak = base.streak + 1;
    const ease = Math.min(3.0, base.easeFactor + 0.1);
    const intervalDays =
      newStreak === 1 ? 0.5 : newStreak === 2 ? 2 : Math.round(Math.pow(ease, newStreak - 1));
    return {
      ...base,
      attempts: base.attempts + 1,
      correct: base.correct + 1,
      streak: newStreak,
      lastPracticed: now,
      nextReview: now + intervalDays * DAY_MS,
      easeFactor: ease,
    };
  } else {
    const confused = confusedWithId && !base.confusedWith.includes(confusedWithId)
      ? [...base.confusedWith.slice(-4), confusedWithId]
      : base.confusedWith;
    return {
      ...base,
      attempts: base.attempts + 1,
      wrong: base.wrong + 1,
      streak: 0,
      lastPracticed: now,
      nextReview: now + 5 * 60 * 1000, // Review again soon (5 mins)
      easeFactor: Math.max(1.3, base.easeFactor - 0.25),
      confusedWith: confused,
    };
  }
}

/**
 * Selects `count` elements from `pool`, weighting due-for-review and struggling elements higher.
 */
export function pickSmartElements(
  pool: ChemicalElement[],
  mastery: Record<number, ElementMastery>,
  count: number
): ChemicalElement[] {
  const now = Date.now();
  const scored = pool.map((el) => {
    const m = mastery[el.number];
    let weight = 10;
    if (!m) {
      weight = 18; // unseen elements get slight boost
    } else {
      if (m.nextReview <= now) weight += 30;
      if (isElementStruggling(m)) weight += 35;
      if (isElementMastered(m)) weight = 4;
    }
    // Add randomness so sessions stay fresh
    const randScore = Math.random() * weight;
    return { el, randScore };
  });

  scored.sort((a, b) => b.randScore - a.randScore);
  return scored.slice(0, Math.min(count, scored.length)).map((s) => s.el);
}

export function getDueElements(mastery: Record<number, ElementMastery>): ChemicalElement[] {
  const now = Date.now();
  return ELEMENTS.filter((el) => {
    const m = mastery[el.number];
    if (!m) return false;
    return m.nextReview <= now || isElementStruggling(m);
  });
}

export function getStrugglingElements(mastery: Record<number, ElementMastery>): ChemicalElement[] {
  return ELEMENTS.filter((el) => isElementStruggling(mastery[el.number]));
}
