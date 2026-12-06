import { describe, expect, it } from 'vitest';
import { MASTERED } from './engine';
import { SHOP, STICKERS, celebrationOf, lookOf, newRewards, starsToSpend, withItem, type Reward } from './rewards';

describe('rewards', () => {
  it('gives the first sticker after the first game, then one every 3 games', () => {
    expect(newRewards({ sessionsFinished: 0, mastery: {}, year: 1, owned: [] })).toEqual([]);
    expect(newRewards({ sessionsFinished: 1, mastery: {}, year: 1, owned: [] })).toEqual([{ type: 'sticker', id: 'star' }]);
    const owned: Reward[] = [{ type: 'sticker', id: 'star' }];
    expect(newRewards({ sessionsFinished: 3, mastery: {}, year: 1, owned })).toEqual([]);
    expect(newRewards({ sessionsFinished: 4, mastery: {}, year: 1, owned })).toEqual([{ type: 'sticker', id: 'rocket' }]);
  });

  it('never gives the same reward twice', () => {
    const owned: Reward[] = STICKERS.map((s) => ({ type: 'sticker', id: s.id }));
    owned.push({ type: 'outfit', id: 'crown' });
    expect(newRewards({ sessionsFinished: 200, mastery: {}, year: 1, owned })).toEqual([]);
  });

  it('gives the graduation cap when a world is finished', () => {
    const mastery = { 'cc-count-20': MASTERED, 'cc-one-more-less': MASTERED, 'cc-count-100': MASTERED };
    const r = newRewards({ sessionsFinished: 1, mastery, year: 1, owned: [{ type: 'sticker', id: 'star' }] });
    expect(r).toEqual([{ type: 'outfit', id: 'grad-cap' }]);
  });

  it('gives the crown when the sticker book fills', () => {
    const owned: Reward[] = STICKERS.slice(0, -1).map((s) => ({ type: 'sticker', id: s.id }));
    const r = newRewards({ sessionsFinished: 100, mastery: {}, year: 1, owned });
    expect(r).toEqual([
      { type: 'sticker', id: STICKERS[STICKERS.length - 1].id },
      { type: 'outfit', id: 'crown' },
    ]);
  });
});

describe("Monty's shop", () => {
  it('spends earned stars on shop items only', () => {
    expect(starsToSpend({ totalStars: 100, rewards: [] })).toBe(100);
    expect(starsToSpend({ totalStars: 100, rewards: [{ type: 'outfit', id: 'party-hat' }, { type: 'outfit', id: 'grad-cap' }, { type: 'sticker', id: 'star' }] })).toBe(80);
    expect(starsToSpend({ totalStars: 10, rewards: [{ type: 'outfit', id: 'top-hat' }] })).toBe(0);
  });

  it('sells each thing once, at a fair price', () => {
    expect(new Set(SHOP.map((s) => s.id)).size).toBe(SHOP.length);
    expect(SHOP.every((s) => s.price > 0 && s.price <= 100)).toBe(true);
  });

  it('keeps one hat, one top, one accessory and one dance', () => {
    let look = withItem('none', 'hat', 'party-hat');
    look = withItem(look, 'top', 'stripy-jumper');
    look = withItem(look, 'hat', 'top-hat');
    look = withItem(look, 'celebration', 'rocket');
    expect(lookOf(look)).toEqual({ hat: 'top-hat', top: 'stripy-jumper', celebration: 'rocket' });
    expect(celebrationOf(look)).toBe('rocket');
    expect(celebrationOf('crown')).toBe('hop');
    expect(withItem(withItem('none', 'hat', 'crown'), 'hat', null)).toBe('none');
    expect(look).toMatch(/^[a-z,-]{1,200}$/); // what the database allows (0006_shop.sql)
  });
});
