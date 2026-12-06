import type { Child } from './data/types';

/**
 * The grown-up's screen timer. Play time is the time spent in games, counted from the start of
 * the current window: the later of today's midnight and the end of the last rest (or the moment
 * a grown-up unlocked). When it reaches the limit the games rest, either for a set time or until
 * tomorrow, and Monty shows a countdown to the next unlock.
 */

/** Choices in the parent area. */
export const LIMIT_CHOICES = [10, 15, 20, 30, 45, 60, 90] as const;
/** 0 = until tomorrow. */
export const REST_CHOICES = [0, 30, 60, 120, 180] as const;

/** A game that is over the limit finishes its question; this long over, it stops anyway. */
export const GRACE_MS = 2 * 60 * 1000;

export function startOfDay(now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function nextMidnight(now: Date): Date {
  const d = startOfDay(now);
  d.setDate(d.getDate() + 1);
  return d;
}

/** The moment the games unlock again, or null if they aren't resting. */
export function lockedUntil(child: Pick<Child, 'screenLockedUntil'>, now = new Date()): Date | null {
  if (!child.screenLockedUntil) return null;
  const until = new Date(child.screenLockedUntil);
  return until.getTime() > now.getTime() ? until : null;
}

/** Where today's play time starts counting. */
export function windowStart(child: Pick<Child, 'screenWindowStart'>, now = new Date()): Date {
  const day = startOfDay(now);
  const start = child.screenWindowStart ? new Date(child.screenWindowStart) : null;
  return start && start.getTime() > day.getTime() ? start : day;
}

/** When a rest that starts now would end. */
export function restEnd(child: Pick<Child, 'screenRestMinutes'>, now = new Date()): Date {
  return child.screenRestMinutes > 0 ? new Date(now.getTime() + child.screenRestMinutes * 60_000) : nextMidnight(now);
}

export function limitSeconds(child: Pick<Child, 'screenLimitMinutes'>): number | null {
  return child.screenLimitMinutes ? child.screenLimitMinutes * 60 : null;
}

/** "1:05:09" or "4:07" for a countdown. */
export function countdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** For grown-ups: "20 minutes", "1 hour", "1 hour 30 minutes". */
export function minutesText(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const hours = h ? `${h} hour${h > 1 ? 's' : ''}` : '';
  const mins = m ? `${m} minute${m > 1 ? 's' : ''}` : '';
  return [hours, mins].filter(Boolean).join(' ');
}

export function restText(min: number): string {
  return min === 0 ? 'until tomorrow' : `for ${minutesText(min)}`;
}

/** The time the games unlock, for grown-ups: "at 4:30pm" or "tomorrow". */
export function unlockText(until: Date, now = new Date()): string {
  if (until.getTime() === nextMidnight(now).getTime()) return 'tomorrow';
  const time = until.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '');
  return startOfDay(until).getTime() === startOfDay(now).getTime() ? `at ${time}` : `tomorrow at ${time}`;
}
