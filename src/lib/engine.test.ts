import { describe, expect, it } from 'vitest';
import { TEMPLATES } from './content/templates';
import { SKILLS } from './content/worlds';
import {
  MASTERED,
  Warmup,
  frontierSkill,
  isWorldUnlocked,
  makeQuestion,
  mulberry32,
  planSession,
  starsFor,
  updateMastery,
  worldStars,
} from './engine';

describe('question templates', () => {
  it('every skill has at least one template', () => {
    for (const skill of SKILLS) {
      expect(TEMPLATES.some((t) => t.skillId === skill.id), skill.id).toBe(true);
    }
  });

  it('every template makes valid questions across many seeds', () => {
    for (const template of TEMPLATES) {
      for (let seed = 1; seed <= 500; seed++) {
        const q = makeQuestion(template, mulberry32(seed));
        const where = `${template.id} seed ${seed}`;
        expect(q.choices, where).toHaveLength(4);
        expect(new Set(q.choices).size, where).toBe(4);
        expect(q.choices, where).toContain(q.answer);
        expect(q.choices.every((c) => Number.isInteger(c) && c >= 0), where).toBe(true);
        for (const c of q.choices) {
          if (c !== q.answer) expect(q.mistakeFor[c], `${where} choice ${c}`).toBeDefined();
        }
        expect(q.hints.length, where).toBeGreaterThanOrEqual(2);
        expect(q.walkthrough, where).toContain(String(q.answer));
        expect(q.hintVisuals, where).toHaveLength(3);
        for (const v of [q.visual, ...q.hintVisuals]) {
          if (v.kind === 'tenFrames') for (const f of v.frames) expect(f.cells, where).toHaveLength(10);
          if (v.kind === 'numberLine') for (const j of v.jumps ?? []) expect(j.to >= v.from && j.to <= v.to, where).toBe(true);
        }
      }
    }
  });

  it('adding through 10 matches the walkthrough Monty speaks', () => {
    const t = TEMPLATES.find((x) => x.id === 'bb-bridge-10.two-frames')!;
    for (let seed = 1; seed <= 200; seed++) {
      const q = makeQuestion(t, mulberry32(seed));
      const [a, b] = q.numbersUsed;
      expect(q.answer).toBe(a + b);
      expect(q.answer).toBeGreaterThan(10);
      expect(q.walkthrough).toBe(`${a} and ${10 - a} make 10, then ${b - (10 - a)} more makes ${a + b}!`);
    }
  });

  it('10 or 100 more or less never needs an exchange', () => {
    const t = TEMPLATES.find((x) => x.id === 'cc-10-100-more-less.blocks')!;
    for (let seed = 1; seed <= 500; seed++) {
      const q = makeQuestion(t, mulberry32(seed));
      const [n, step] = q.numbersUsed;
      const digit = (x: number) => Math.floor(x / step) % 10;
      expect(Math.abs(digit(q.answer) - digit(n)), `${n} → ${q.answer}`).toBe(1);
      expect(Math.floor(q.answer / (step * 10)), `${n} → ${q.answer}`).toBe(Math.floor(n / (step * 10)));
    }
  });

  it('biggest-number answer really is the biggest', () => {
    const t = TEMPLATES.find((x) => x.id === 'cc-compare.biggest')!;
    for (let seed = 1; seed <= 200; seed++) {
      const q = makeQuestion(t, mulberry32(seed));
      expect(Math.max(...q.choices)).toBe(q.answer);
    }
  });
});

describe('stars and mastery', () => {
  it('gives 3 / 2 / 1 / 0 stars', () => {
    expect(starsFor({ correct: true, hintsUsed: 0, sawWalkthrough: false })).toBe(3);
    expect(starsFor({ correct: true, hintsUsed: 2, sawWalkthrough: false })).toBe(2);
    expect(starsFor({ correct: true, hintsUsed: 2, sawWalkthrough: true })).toBe(1);
    expect(starsFor({ correct: false, hintsUsed: 0, sawWalkthrough: false })).toBe(0);
  });

  it('keeps mastery between 0 and 100', () => {
    expect(updateMastery(95, { correct: true, hintsUsed: 0, sawWalkthrough: false })).toBe(100);
    expect(updateMastery(2, { correct: false, hintsUsed: 0, sawWalkthrough: false })).toBe(0);
  });
});

describe('worlds and sessions', () => {
  it('opens Counting Cove first and keeps Bond Bay shut until there is progress', () => {
    expect(isWorldUnlocked('counting-cove', 1, {})).toBe(true);
    expect(isWorldUnlocked('bond-bay', 1, {})).toBe(false);
    expect(isWorldUnlocked('bond-bay', 1, { 'cc-count-20': MASTERED, 'cc-one-more-less': 30 })).toBe(true);
    expect(isWorldUnlocked('plus-peaks', 3, {})).toBe(false);
  });

  it('only teaches skills up to the child’s year', () => {
    expect(frontierSkill('counting-cove', 1, { 'cc-count-20': 90, 'cc-one-more-less': 90 }).year).toBe(1);
    expect(worldStars('counting-cove', 1, { 'cc-count-20': 90, 'cc-one-more-less': 90 })).toBe(3);
  });

  it('plans a session of new work with some review', () => {
    const mastery = { 'bb-bonds-10': 85, 'bb-bridge-10': 30 };
    const qs = planSession('bond-bay', 1, mastery, mulberry32(7));
    expect(qs).toHaveLength(8);
    const counts = qs.reduce<Record<string, number>>((m, q) => ({ ...m, [q.skillId]: (m[q.skillId] ?? 0) + 1 }), {});
    expect(counts['bb-bridge-10']).toBe(6);
    expect(counts['bb-bonds-10']).toBe(2);
  });
});

describe('warm-up', () => {
  it('places a child who gets everything right high up both ladders', () => {
    const w = new Warmup(2, mulberry32(3));
    while (!w.done) {
      const q = w.next();
      w.record(q, true);
    }
    const m = w.result();
    expect(m['cc-count-20']).toBe(MASTERED);
    expect(m['bb-bonds-10']).toBe(MASTERED);
  });

  it('places a child who gets everything wrong at the start', () => {
    const w = new Warmup(1, mulberry32(3));
    while (!w.done) w.record(w.next(), false);
    const m = w.result();
    expect(Object.values(m).every((v) => v < MASTERED)).toBe(true);
    expect(frontierSkill('counting-cove', 1, m).id).toBe('cc-count-20');
  });
});
