import { describe, expect, it } from 'vitest';
import { TEMPLATES } from './content/templates';
import { SKILLS } from './content/worlds';
import { formatAnswer, fractionCode, fractionWords, scoreCode, timeCode, timeWords } from './content/format';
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

  it('every template makes valid questions across many seeds', { timeout: 30000 }, () => {
    for (const template of TEMPLATES) {
      for (let seed = 1; seed <= 500; seed++) {
        const q = makeQuestion(template, mulberry32(seed));
        const where = `${template.id} seed ${seed}`;
        const i = q.interaction;
        if (!i || i.kind === 'keypad') {
          // Tiles, or a keypad whose four choices name the likely mistakes.
          expect(q.choices, where).toHaveLength(4);
          expect(new Set(q.choices).size, where).toBe(4);
          expect(q.choices, where).toContain(q.answer);
          expect(q.choices.every((c) => Number.isInteger(c) && c >= 0), where).toBe(true);
          for (const c of q.choices) {
            if (c !== q.answer) expect(q.mistakeFor[c], `${where} choice ${c}`).toBeDefined();
          }
        } else {
          expect(q.choices, where).toHaveLength(0);
          expect(q.mistakeFor[q.answer], where).toBeUndefined();
        }
        if (i?.kind === 'sort') {
          expect(q.answer, where).toBe(scoreCode(i.items.length, i.items.length));
          expect(new Set(i.items.map((it) => it.bin)).size, where).toBe(2);
        }
        if (i?.kind === 'order') {
          expect(q.answer, where).toBe(scoreCode(i.items.length, i.items.length));
          expect(new Set(i.items.map((it) => it.value)).size, where).toBe(i.items.length);
        }
        if (i?.kind === 'match') {
          expect(q.answer, where).toBe(scoreCode(i.pairs.length, i.pairs.length));
          expect([...i.bottomOrder].sort(), where).toEqual(i.pairs.map((_, k) => k));
          expect(new Set(i.pairs.map(([, b]) => b.label ?? JSON.stringify(b.visual))).size, where).toBe(i.pairs.length);
        }
        if (i?.kind === 'setClock') {
          expect(q.answerFormat, where).toBe('time');
          expect(q.answer % 100 % 5 === 0 && q.answer !== timeCode(12, 0), where).toBe(true);
        }
        if (i?.kind === 'shade') expect(q.answer > 0 && q.answer < i.parts, where).toBe(true);
        expect(q.hints.length, where).toBeGreaterThanOrEqual(2);
        if (q.answerFormat !== 'score') {
          const spoken =
            q.answerFormat === 'time'
              ? timeWords(q.answer)
              : q.answerFormat === 'fraction'
                ? fractionWords(q.answer)
                : q.answerFormat === 'label'
                  ? q.labels![q.answer]
                  : String(q.answer);
          if (q.answerFormat === 'label') expect(q.choices.every((c) => q.labels![c] !== undefined), where).toBe(true);
          expect(q.walkthrough, where).toContain(spoken);
        }
        expect(q.hintVisuals, where).toHaveLength(3);
        for (const v of [q.visual, ...q.hintVisuals]) {
          if (v.kind === 'tenFrames') for (const f of v.frames) expect(f.cells, where).toHaveLength(10);
          if (v.kind === 'numberLine') {
            for (const j of v.jumps ?? []) expect(j.to >= v.from && j.to <= v.to && j.from >= v.from && j.from <= v.to, where).toBe(true);
            if (v.marked !== undefined) expect(v.marked >= v.from && v.marked <= v.to, where).toBe(true);
            if (v.landing !== undefined) expect(v.landing >= v.from && v.landing <= v.to, where).toBe(true);
          }
          if (v.kind === 'groups') expect(v.groups * v.size, where).toBeLessThanOrEqual(60);
          if (v.kind === 'fractionShape') expect(v.shaded < v.parts, where).toBe(true);
          if (v.kind === 'clock') expect(v.minute % 5 === 0 && v.hour >= 1 && v.hour <= 12, where).toBe(true);
          if (v.kind === 'ruler') expect(v.length >= 1 && v.length <= 15, where).toBe(true);
          if (v.kind === 'blockGraph') expect(v.columns.every((c) => c.value >= 0 && c.value <= 12), where).toBe(true);
          if (v.kind === 'pictogram') expect(v.rows.every((r) => r.count % (v.per ?? 1) === 0 && r.count / (v.per ?? 1) <= 10), where).toBe(true);
          if (v.kind === 'tally') expect(v.count >= 1 && v.count <= 25, where).toBe(true);
          if (v.kind === 'line-up') expect(v.items.length <= 6, where).toBe(true);
        }
      }
    }
  });

  it('times and fractions read the way teachers say them', () => {
    expect(timeWords(timeCode(3, 0))).toBe("3 o'clock");
    expect(timeWords(timeCode(3, 30))).toBe('half past 3');
    expect(timeWords(timeCode(3, 45))).toBe('quarter to 4');
    expect(timeWords(timeCode(12, 45))).toBe('quarter to 1');
    expect(timeWords(timeCode(7, 40))).toBe('20 to 8');
    expect(formatAnswer(fractionCode(3, 4), 'fraction')).toBe('¾');
    expect(fractionWords(fractionCode(1, 3))).toBe('one third');
    expect(formatAnswer(45, 'pence')).toBe('45p');
    expect(formatAnswer(scoreCode(3, 5), 'score')).toBe('3 of 5 right');
  });

  it('time questions have the right answer for the clock', () => {
    for (const id of ['ci-oclock-half.clock', 'ci-quarter.clock', 'ci-five-minutes.clock']) {
      const t = TEMPLATES.find((x) => x.id === id)!;
      for (let seed = 1; seed <= 200; seed++) {
        const q = makeQuestion(t, mulberry32(seed));
        if (q.visual.kind !== 'clock') throw new Error('expected a clock');
        expect(q.answer).toBe(timeCode(q.visual.hour, q.visual.minute));
      }
    }
  });

  it('fraction tiles never offer an equal fraction as a wrong answer', () => {
    const t = TEMPLATES.find((x) => x.id === 'ff-name.shape')!;
    for (let seed = 1; seed <= 300; seed++) {
      const q = makeQuestion(t, mulberry32(seed));
      const value = (c: number) => Math.floor(c / 100) / (c % 100);
      for (const c of q.choices) if (c !== q.answer) expect(value(c)).not.toBeCloseTo(value(q.answer));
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

  it('opens the islands one after another', () => {
    const done = (world: string) => Object.fromEntries(SKILLS.filter((s) => s.world === world).map((s) => [s.id, MASTERED]));
    // Counting Cove and Bond Bay done: Plus Peaks opens, but not the islands after it.
    const m = { ...done('counting-cove'), ...done('bond-bay') };
    expect(isWorldUnlocked('plus-peaks', 2, m)).toBe(true);
    expect(isWorldUnlocked('times-town', 2, m)).toBe(false);
    expect(isWorldUnlocked('clock-island', 2, m)).toBe(false);
    // Everything up to Coin Castle done: Clock Island opens.
    const all = { ...m, ...done('plus-peaks'), ...done('times-town'), ...done('fraction-falls'), ...done('coin-castle') };
    expect(isWorldUnlocked('clock-island', 2, all)).toBe(true);
    // A world a child has already started stays open.
    expect(isWorldUnlocked('clock-island', 1, { 'ci-oclock-half': 20 })).toBe(true);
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

describe('no repeated questions', () => {
  it('a round only repeats a question once a skill has run out of different ones', async () => {
    const { planSession, sameKey, makeQuestion, pickTemplate } = await import('./engine');
    const { WORLDS } = await import('./content/worlds');
    // How many different questions each skill can make, roughly.
    const pool = new Map<string, number>();
    const poolOf = (skillId: string) => {
      if (!pool.has(skillId)) {
        const keys = new Set<string>();
        for (let i = 0; i < 400; i++) keys.add(sameKey(makeQuestion(pickTemplate(skillId, 0))));
        pool.set(skillId, keys.size);
      }
      return pool.get(skillId)!;
    };
    for (const world of WORLDS) {
      for (const year of [1, 2, 3] as const) {
        for (let n = 0; n < 5; n++) {
          const round = planSession(world.id, year, {});
          const keys = round.map(sameKey);
          if (new Set(keys).size === keys.length) continue;
          // A repeat is only allowed when that skill has fewer questions than the round needs,
          // and then every one of them is used first.
          for (const skillId of new Set(round.map((q) => q.skillId))) {
            const asked = round.filter((q) => q.skillId === skillId).length;
            const distinct = new Set(round.filter((q) => q.skillId === skillId).map(sameKey)).size;
            if (distinct < asked) expect(distinct, `${skillId} repeated before using all its questions`).toBe(poolOf(skillId));
          }
        }
      }
    }
  }, 30000);
});

describe('answer tiles', () => {
  it('the right answer is not usually in the same place', async () => {
    const { makeQuestion } = await import('./engine');
    for (const t of TEMPLATES) {
      const places = [0, 0, 0, 0];
      let n = 0;
      for (let i = 0; i < 300; i++) {
        const q = makeQuestion(t);
        if (q.choices.length !== 4) continue;
        places[q.choices.indexOf(q.answer)] += 1;
        n += 1;
      }
      if (n) expect(Math.max(...places) / n, `${t.id}: ${places.join('/')}`).toBeLessThan(0.5);
    }
  }, 30000);
});
