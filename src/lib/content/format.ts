import type { AnswerFormat } from './types';

const FRACTION_GLYPH: Record<string, string> = {
  '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘',
  '1/6': '⅙', '5/6': '⅚', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞', '1/10': '⅒',
};
const ORDINAL: Record<number, [string, string]> = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'],
};
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Times are hour × 100 + minutes: 345 is quarter to 4. */
export const timeCode = (hour: number, minute: number) => hour * 100 + minute;
/** Fractions are numerator × 100 + denominator: 304 is three quarters. */
export const fractionCode = (num: number, den: number) => num * 100 + den;

const nextHour = (h: number) => (h % 12) + 1;

/** "half past 3", "quarter to 4", "20 past 7", "3 o'clock". */
export function timeWords(code: number) {
  const h = Math.floor(code / 100);
  const m = code % 100;
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nextHour(h)}`;
  return m < 30 ? `${m} past ${h}` : `${60 - m} to ${nextHour(h)}`;
}

export const pence = (p: number) => (p < 100 ? `${p}p` : `£${(p / 100).toFixed(2)}`);

export function fractionText(code: number) {
  const n = Math.floor(code / 100);
  const d = code % 100;
  return FRACTION_GLYPH[`${n}/${d}`] ?? `${n}/${d}`;
}

/** "one half", "three quarters", for Monty to say. */
export function fractionWords(code: number) {
  const n = Math.floor(code / 100);
  const d = code % 100;
  const [one, many] = ORDINAL[d] ?? [`${d}th`, `${d}ths`];
  return `${WORDS[n] ?? n} ${n === 1 ? one : many}`;
}

/** Sorting, ordering and matching are marked as right × 100 + total. */
export const scoreCode = (right: number, total: number) => right * 100 + total;

/** What an answer tile shows. Word answers need the template's `labels`. */
export function formatAnswer(value: number, format?: AnswerFormat, labels?: readonly string[]) {
  switch (format) {
    case 'label': {
      const word = labels?.[value] ?? String(value);
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    case 'pence':
      return pence(value);
    case 'time':
      return timeWords(value);
    case 'fraction':
      return fractionText(value);
    case 'score':
      return `${Math.floor(value / 100)} of ${value % 100} right`;
    default:
      return String(value);
  }
}
