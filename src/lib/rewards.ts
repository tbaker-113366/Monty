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

/** Anything Monty can wear, or a celebration dance. */
export type OutfitId = string;

export type Slot = 'hat' | 'top' | 'accessory' | 'friend' | 'celebration';

export interface Item {
  id: string;
  name: string;
  slot: Slot;
  /** Stars in the shop. 0: earned by playing, never sold. */
  price: number;
  /** How an earned item is won. */
  rule?: string;
}

/**
 * Everything for Monty. Children spend the stars they earn by playing; there is no real
 * money, nothing random, nothing that runs out and no countdowns (Children's Code: no nudges).
 */
export const ITEMS: Item[] = [
  // Hats
  { id: 'grad-cap', name: 'Star student', slot: 'hat', price: 0, rule: 'First world done' },
  { id: 'crown', name: 'Maths royalty', slot: 'hat', price: 0, rule: 'Sticker book full' },
  { id: 'party-hat', name: 'Party hat', slot: 'hat', price: 20 },
  { id: 'cap', name: 'Baseball cap', slot: 'hat', price: 25 },
  { id: 'beanie', name: 'Bobble hat', slot: 'hat', price: 30 },
  { id: 'flower-crown', name: 'Flower crown', slot: 'hat', price: 40 },
  { id: 'chef-hat', name: 'Chef hat', slot: 'hat', price: 45 },
  { id: 'pirate-hat', name: 'Pirate hat', slot: 'hat', price: 50 },
  { id: 'wizard-hat', name: 'Wizard hat', slot: 'hat', price: 70 },
  { id: 'top-hat', name: 'Top hat', slot: 'hat', price: 80 },
  // Tops
  { id: 'stripy-jumper', name: 'Stripy jumper', slot: 'top', price: 25 },
  { id: 'football-shirt', name: 'Football shirt', slot: 'top', price: 35 },
  { id: 'dungarees', name: 'Dungarees', slot: 'top', price: 40 },
  { id: 'rainbow-top', name: 'Rainbow top', slot: 'top', price: 45 },
  { id: 'space-suit', name: 'Space suit', slot: 'top', price: 60 },
  { id: 'superhero', name: 'Superhero cape', slot: 'top', price: 75 },
  // Accessories
  { id: 'sunglasses', name: 'Cool shades', slot: 'accessory', price: 30 },
  { id: 'bow-tie', name: 'Bow tie', slot: 'accessory', price: 30 },
  { id: 'scarf', name: 'Cosy scarf', slot: 'accessory', price: 35 },
  { id: 'medal', name: 'Gold medal', slot: 'accessory', price: 40 },
  { id: 'heart-glasses', name: 'Heart glasses', slot: 'accessory', price: 45 },
  { id: 'headphones', name: 'Headphones', slot: 'accessory', price: 60 },
  // Friends: stand next to Monty everywhere and join in the dances
  { id: 'puppy', name: 'Puppy', slot: 'friend', price: 40 },
  { id: 'kitten', name: 'Kitten', slot: 'friend', price: 40 },
  { id: 'bunny', name: 'Bunny', slot: 'friend', price: 45 },
  { id: 'penguin', name: 'Penguin', slot: 'friend', price: 50 },
  { id: 'owl', name: 'Owl', slot: 'friend', price: 55 },
  { id: 'robot', name: 'Robot', slot: 'friend', price: 65 },
  { id: 'unicorn', name: 'Unicorn', slot: 'friend', price: 80 },
  { id: 'dragon', name: 'Dragon', slot: 'friend', price: 90 },
  // Celebrations: Monty's dance for 3 right in a row
  { id: 'hop', name: 'Happy hop', slot: 'celebration', price: 0, rule: 'Monty knows this one' },
  { id: 'spin', name: 'Spin around', slot: 'celebration', price: 25 },
  { id: 'wiggle', name: 'Wiggle wiggle', slot: 'celebration', price: 30 },
  { id: 'star-jump', name: 'Star jump', slot: 'celebration', price: 40 },
  { id: 'moonwalk', name: 'Moonwalk', slot: 'celebration', price: 50 },
  { id: 'disco', name: 'Disco party', slot: 'celebration', price: 60 },
  { id: 'rocket', name: 'Rocket launch', slot: 'celebration', price: 80 },
];

export const SHOP = ITEMS.filter((i) => i.price > 0);
export const itemById = (id: string) => ITEMS.find((i) => i.id === id);
export const SLOTS: { slot: Slot; name: string }[] = [
  { slot: 'hat', name: 'Hats' },
  { slot: 'top', name: 'Tops' },
  { slot: 'accessory', name: 'Accessories' },
  { slot: 'friend', name: 'Friends' },
  { slot: 'celebration', name: 'Celebrations' },
];

/** The outfits won by playing (shown when they are earned). */
export const OUTFITS = ITEMS.filter((i) => i.slot === 'hat' && i.price === 0);

/**
 * Monty's look is saved as a list of item ids, one per slot: "party-hat,stripy-jumper,spin".
 * 'none' (or empty) is the everyday look.
 */
export function lookOf(outfit: string | null | undefined): Partial<Record<Slot, string>> {
  const look: Partial<Record<Slot, string>> = {};
  for (const id of (outfit ?? '').split(',')) {
    const item = itemById(id.trim());
    if (item) look[item.slot] = item.id;
  }
  return look;
}

/** The look with one slot changed: an item put on, or the slot emptied (id null). */
export function withItem(outfit: string, slot: Slot, id: string | null) {
  const look = { ...lookOf(outfit), [slot]: id ?? undefined };
  const ids = SLOTS.map((s) => look[s.slot]).filter(Boolean);
  return ids.length ? ids.join(',') : 'none';
}

export const celebrationOf = (outfit: string | null | undefined) => lookOf(outfit).celebration ?? 'hop';

/** Free things every child has. */
export const owns = (rewards: Reward[], id: string) => id === 'hop' || rewards.some((r) => r.type === 'outfit' && r.id === id);

/** Stars left to spend: everything earned, less what the shop items cost. */
export function starsToSpend(p: { totalStars: number; rewards: Reward[] }) {
  const spent = SHOP.filter((item) => p.rewards.some((r) => r.type === 'outfit' && r.id === item.id)).reduce((n, item) => n + item.price, 0);
  return Math.max(0, p.totalStars - spent);
}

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
