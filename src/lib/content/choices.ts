import type { MistakeTag, Rng } from './types';

export const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

export function shuffle<T>(rng: Rng, items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const reverseDigits = (n: number) => Number(String(n).split('').reverse().join(''));

/**
 * Builds four answer tiles: the answer, the wrong answers that match a known
 * mistake, then near numbers to fill up. Each wrong tile remembers its mistake
 * so Monty can spot patterns.
 *
 * Tiles in number order would put the answer in the same place most times (mistakes are
 * usually a little less), so a child could learn "it's the third one". Instead the answer's
 * place is picked at random first, and the wrong answers are chosen to fit around it.
 */
export function buildChoices(
  rng: Rng,
  answer: number,
  wrongs: [number, MistakeTag][],
  opts: { min?: number; max?: number; order?: 'ascending' | 'shuffled' } = {},
) {
  const { min = 0, max = Number.MAX_SAFE_INTEGER, order = 'ascending' } = opts;
  const picked = new Set<number>([answer]);
  const mistakeFor: Record<number, MistakeTag> = {};
  const ok = (n: number) => Number.isInteger(n) && n >= min && n <= max && !picked.has(n);
  const add = (n: number, tag: MistakeTag) => {
    picked.add(n);
    mistakeFor[n] = tag;
  };
  const count = (below: boolean) => [...picked].filter((n) => (below ? n < answer : n > answer)).length;

  // How many tiles go before the answer (in number order): 0 to 3, equally likely.
  const before = randInt(rng, 0, 3);
  // Mistakes join, most telling first, when they fit around the answer's place. A mistake
  // that's always smaller misses out when the answer goes first, and that's fine: it's
  // still there three times in four, plenty for Monty to spot a pattern.
  for (const [n, tag] of wrongs) {
    if (picked.size >= 4 || !ok(n)) continue;
    if (order === 'shuffled' || (n < answer ? count(true) < before : count(false) < 3 - before)) add(n, tag);
  }
  // Fill up with the nearest numbers on each side, as the place needs.
  for (let d = 1; picked.size < 4 && d < 1000; d++) {
    const below = answer - d;
    const above = answer + d;
    const wantBelow = order === 'shuffled' || count(true) < before;
    const wantAbove = order === 'shuffled' || count(false) < 3 - before;
    for (const n of shuffle(rng, [below, above])) {
      if (picked.size < 4 && ok(n) && (n < answer ? wantBelow : wantAbove)) add(n, d === 1 ? 'off-by-one' : 'guess');
    }
  }
  // Near the edges (no numbers below 0, say) the place can't always be kept: fill from either side.
  for (let d = 1; picked.size < 4 && d < 1000; d++) {
    for (const n of [answer + d, answer - d]) if (picked.size < 4 && ok(n)) add(n, d === 1 ? 'off-by-one' : 'guess');
  }
  const all = [...picked];
  const choices = order === 'ascending' ? all.sort((a, b) => a - b) : shuffle(rng, all);
  return { choices, mistakeFor };
}


/** The parts of a template a task's focus keeps (e.g. just the 4 times table), or all of them without one. */
export function onlyFocus<T extends number>(parts: T[], focus?: readonly number[]): T[] {
  const kept = focus ? parts.filter((p) => focus.includes(p)) : [];
  return kept.length ? kept : parts;
}
