import { describe, expect, it } from 'vitest';
import { countdown, lockedUntil, minutesText, nextMidnight, restEnd, restText, unlockText, windowStart } from './screenTime';

const at = (h: number, m = 0) => new Date(2026, 11, 6, h, m);

describe('screen timer', () => {
  it('rests until midnight for a daily limit, or for the chosen time', () => {
    expect(restEnd({ screenRestMinutes: 0 }, at(16, 20)).getTime()).toBe(new Date(2026, 11, 7).getTime());
    expect(restEnd({ screenRestMinutes: 60 }, at(16, 20)).getTime()).toBe(at(17, 20).getTime());
  });

  it('is only locked while the unlock time is in the future', () => {
    expect(lockedUntil({ screenLockedUntil: null }, at(10))).toBeNull();
    expect(lockedUntil({ screenLockedUntil: at(11).toISOString() }, at(10))?.getTime()).toBe(at(11).getTime());
    expect(lockedUntil({ screenLockedUntil: at(9).toISOString() }, at(10))).toBeNull();
  });

  it('counts play time from today or the end of the last rest, whichever is later', () => {
    expect(windowStart({ screenWindowStart: null }, at(10)).getTime()).toBe(at(0).getTime());
    expect(windowStart({ screenWindowStart: new Date(2026, 11, 5, 18).toISOString() }, at(10)).getTime()).toBe(at(0).getTime());
    expect(windowStart({ screenWindowStart: at(9, 30).toISOString() }, at(10)).getTime()).toBe(at(9, 30).getTime());
  });

  it('shows a countdown in minutes and seconds, with hours when needed', () => {
    expect(countdown(65_000)).toBe('1:05');
    expect(countdown(3_909_000)).toBe('1:05:09');
    expect(countdown(400)).toBe('0:01');
    expect(countdown(-5)).toBe('0:00');
  });

  it('describes times for grown-ups', () => {
    expect(minutesText(90)).toBe('1 hour 30 minutes');
    expect(minutesText(120)).toBe('2 hours');
    expect(restText(0)).toBe('until tomorrow');
    expect(restText(30)).toBe('for 30 minutes');
    expect(unlockText(nextMidnight(at(15)), at(15))).toBe('tomorrow');
    expect(unlockText(at(16, 30), at(15))).toBe('at 4:30pm');
  });
});
