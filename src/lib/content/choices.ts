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
  for (const [n, tag] of wrongs) {
    if (picked.size >= 4) break;
    if (ok(n)) {
      picked.add(n);
      mistakeFor[n] = tag;
    }
  }
  for (let d = 1; picked.size < 4 && d < 1000; d++) {
    for (const n of shuffle(rng, [answer + d, answer - d])) {
      if (picked.size < 4 && ok(n)) {
        picked.add(n);
        mistakeFor[n] = d === 1 ? 'off-by-one' : 'guess';
      }
    }
  }
  const all = [...picked];
  const choices = order === 'ascending' ? all.sort((a, b) => a - b) : shuffle(rng, all);
  return { choices, mistakeFor };
}

