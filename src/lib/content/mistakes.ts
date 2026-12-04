import type { MistakeTag } from './types';

/** What each mistake tag means, for parents. */
export const MISTAKE_TEXT: Record<MistakeTag, string> = {
  'off-by-one': 'Counted one too many or one too few',
  'reversed-digits': 'Swapped the tens and ones (like 41 for 14)',
  'counted-on-from-wrong-number': 'Counted on from the wrong number (like 8 + 5 = 12)',
  'added-instead-of-subtracted': 'Went the wrong way: more instead of less, or less instead of more',
  'place-value-confusion': 'Mixed up tens and ones (or hundreds and tens)',
  'bond-confusion': 'Used the wrong number bond',
  guess: 'Possibly a guess',
};
