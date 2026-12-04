import type { Year } from './content/types';
import { WORLDS } from './content/worlds';
import { worldStars, type Mastery } from './engine';

export type StickerId =
  | 'star'
  | 'rocket'
  | 'rainbow'
  | 'sun'
  | 'heart'
  | 'moon'
  | 'balloon'
  | 'flower'
  | 'fish'
  | 'cake'
  | 'planet'
  | 'shell';

/** Stickers in the order they are earned. Cosmetic only: none can be bought. */
export const STICKERS: { id: StickerId; name: string }[] = [
  { id: 'star', name: 'Shining star' },
  { id: 'rocket', name: 'Number rocket' },
  { id: 'rainbow', name: 'Rainbow' },
  { id: 'sun', name: 'Sunny day' },
  { id: 'heart', name: 'Kind heart' },
  { id: 'moon', name: 'Sleepy moon' },
  { id: 'balloon', name: 'Balloon' },
  { id: 'flower', name: 'Flower' },
  { id: 'fish', name: 'Counting fish' },
  { id: 'cake', name: 'Birthday cake' },
  { id: 'planet', name: 'Planet' },
  { id: 'shell', name: 'Sea shell' },
];

export type OutfitId = 'none' | 'grad-cap' | 'crown';

export const OUTFITS: { id: OutfitId; name: string; rule: string }[] = [
  { id: 'none', name: 'Starter', rule: 'Day one' },
  { id: 'grad-cap', name: 'Star student', rule: 'First world done' },
  { id: 'crown', name: 'Maths royalty', rule: 'Sticker book full' },
];

/** A sticker for the first game (the warm-up), then one every few games. */
export const SESSIONS_PER_STICKER = 3;

export interface Reward {
  type: 'sticker' | 'outfit';
  id: string;
}

/**
 * Which new rewards a child has earned, given their progress after a game.
 * Rewards come from playing and mastery only, never from buying.
 */
export function newRewards(p: { sessionsFinished: number; mastery: Mastery; year: Year; owned: Reward[] }): Reward[] {
  const has = (r: Reward) => p.owned.some((o) => o.type === r.type && o.id === r.id);
  const out: Reward[] = [];
  const stickersOwned = p.owned.filter((o) => o.type === 'sticker').length;
  const earned = Math.min(STICKERS.length, p.sessionsFinished === 0 ? 0 : 1 + Math.floor((p.sessionsFinished - 1) / SESSIONS_PER_STICKER));
  for (let i = stickersOwned; i < earned; i++) {
    const next = STICKERS.find((s) => !has({ type: 'sticker', id: s.id }) && !out.some((o) => o.id === s.id));
    if (next) out.push({ type: 'sticker', id: next.id });
  }
  const worldDone = WORLDS.some((w) => w.available && worldStars(w.id, p.year, p.mastery) === 3);
  if (worldDone && !has({ type: 'outfit', id: 'grad-cap' })) out.push({ type: 'outfit', id: 'grad-cap' });
  const allStickers = stickersOwned + out.filter((o) => o.type === 'sticker').length >= STICKERS.length;
  if (allStickers && !has({ type: 'outfit', id: 'crown' })) out.push({ type: 'outfit', id: 'crown' });
  return out;
}
