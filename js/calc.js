// Pure calculations. No DOM, no Date.now(): every function takes the time it needs.

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const clamp01 = x => Math.min(1, Math.max(0, x));

/** Split a duration into days / hours / minutes / seconds / milliseconds. */
export function splitDuration(ms) {
  const t = Math.max(0, Math.floor(ms));
  return {
    days: Math.floor(t / DAY),
    hours: Math.floor(t / HOUR) % 24,
    minutes: Math.floor(t / MINUTE) % 60,
    seconds: Math.floor(t / SECOND) % 60,
    millis: t % SECOND,
  };
}

/** Milliseconds left until the goal (never negative). */
export const remaining = (now, goal) => Math.max(0, goal - now);

/** Milliseconds since the start (never negative). */
export const elapsed = (now, start) => Math.max(0, now - start);

/** Share of the start → goal period that has passed, 0..1. */
export const progress = (now, start, goal) => clamp01((now - start) / Math.max(1, goal - start));

/** Whole days in the start → goal period (14 for 12/12 → 12/26). */
export const totalDays = (start, goal) => Math.max(1, Math.round((goal - start) / DAY));

/** Which day of the operation it is, 1..total. */
export const dayNumber = (now, start, days) => Math.max(1, Math.min(days, Math.floor((now - start) / DAY) + 1));

/** Fill ratio (0..1) of each gauge cell, one cell per day. */
export const gaugeFills = (p, cells) => Array.from({ length: cells }, (_, i) => clamp01(p * cells - i));

/**
 * What not smoking has saved so far.
 * @param {number} elapsedMs
 * @param {{perDay:number, price:number, perPack:number}} habit
 * @param {number} minutesPerCigarette
 */
export function savings(elapsedMs, habit, minutesPerCigarette) {
  const cigarettes = elapsedMs / DAY * habit.perDay;
  return {
    cigarettes,
    yen: cigarettes * habit.price / habit.perPack,
    lifeMinutes: Math.floor(cigarettes * minutesPerCigarette),
  };
}

/** The most expensive purchase the saved money already covers, or null. */
export const bestAffordable = (yen, purchases) => purchases.filter(p => yen >= p.yen).pop() ?? null;

/** Operation phase shown in the header tag. */
export function phaseOf(remainingMs, p) {
  if (remainingMs < DAY) return 'final';
  return p >= 0.5 ? 'second' : 'first';
}

/**
 * Status of each recovery milestone.
 * The first milestone not yet reached is "now"; later ones are "standby".
 */
export function recoveryStatus(elapsedMs, milestones) {
  const reached = milestones.filter(m => elapsedMs >= m.minutes * MINUTE).length;
  return {
    reached,
    items: milestones.map((m, i) => {
      const percent = Math.min(100, elapsedMs / (m.minutes * MINUTE) * 100);
      const status = percent >= 100 ? 'done' : i === reached ? 'now' : 'standby';
      return { ...m, percent, status };
    }),
  };
}
