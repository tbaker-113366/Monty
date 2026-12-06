import { buildChoices, onlyFocus, randInt, shuffle } from './choices';
import { fractionCode as fc, fractionText, fractionWords, pence, timeCode as tc, timeWords } from './format';
import type { MistakeTag, QuestionTemplate, Rng, Visual } from './types';

/**
 * Question templates for Plus Peaks, Times Town, Fraction Falls, Coin Castle and
 * Clock Island. Same rules as templates.ts: fixed wording with numbers slotted in,
 * drafts until a primary teacher signs them off.
 */

const countAlong = (from: number, to: number, step = 1) => {
  const out: number[] = [];
  if (step > 0) for (let n = from; n <= to; n += step) out.push(n);
  else for (let n = from; n >= to; n += step) out.push(n);
  return out.join(', ');
};

const pick = <T,>(rng: Rng, items: T[]) => items[Math.floor(rng() * items.length)];

/** 1–12 on a clock face. */
const h12 = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;

/** Jumps of `size` from `from`, `count` times. */
const jumpsOf = (from: number, size: number, count: number, label?: string) =>
  Array.from({ length: count }, (_, i) => ({ from: from + i * size, to: from + (i + 1) * size, label }));

/**
 * Tiles for answers that aren't plain numbers (times, fractions), where "one more"
 * makes no sense: mistakes first, then spare answers of the right kind.
 */
function exactChoices(rng: Rng, answer: number, wrongs: [number, MistakeTag][], spare: number[]) {
  const picked = new Set<number>([answer]);
  const mistakeFor: Record<number, MistakeTag> = {};
  for (const [n, tag] of wrongs) {
    if (picked.size < 4 && !picked.has(n)) {
      picked.add(n);
      mistakeFor[n] = tag;
    }
  }
  for (const n of shuffle(rng, spare)) {
    if (picked.size < 4 && !picked.has(n)) {
      picked.add(n);
      mistakeFor[n] = 'guess';
    }
  }
  return { choices: shuffle(rng, [...picked]), mistakeFor };
}

// ───────────── Plus Peaks ─────────────

const plusPeaks: QuestionTemplate[] = [
  {
    id: 'pp-add-20.line',
    skillId: 'pp-add-20',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 8, 15);
      const b = randInt(rng, 2, Math.min(9, 20 - a));
      const ans = a + b;
      const line = { kind: 'numberLine' as const, from: a - 2, to: Math.min(20, a + 10), step: 1 };
      return {
        prompt: `What is ${a} + ${b}?`,
        speech: `What is ${a} + ${b}?`,
        visual: line,
        ...buildChoices(rng, ans, [[ans - 1, 'counted-on-from-wrong-number'], [ans + 1, 'off-by-one'], [a - b, 'added-instead-of-subtracted']], { min: 0 }),
        answer: ans,
        hints: [`Find ${a} on the number line. Start there.`, `Now count on ${b}, one jump at a time.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: jumpsOf(a, 1, 1, '+1'), caption: `Count on ${b}` },
          { ...line, marked: a, jumps: jumpsOf(a, 1, b), landing: ans, caption: `${a} + ${b} = ${ans}` },
        ],
        walkthrough: `Start at ${a} and count on ${b}: ${countAlong(a + 1, ans)}. ${a} + ${b} = ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'pp-sub-20.line',
    skillId: 'pp-sub-20',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 11, 20);
      const b = randInt(rng, 2, Math.min(9, a - 2));
      const ans = a - b;
      const from = Math.max(0, a - 10);
      const line = { kind: 'numberLine' as const, from, to: Math.min(a + 2, from + 12), step: 1 };
      const back = Array.from({ length: b }, (_, i) => ({ from: a - i, to: a - i - 1 }));
      return {
        prompt: `What is ${a} − ${b}?`,
        speech: `What is ${a} − ${b}?`,
        visual: line,
        ...buildChoices(rng, ans, [[ans + 1, 'counted-on-from-wrong-number'], [ans - 1, 'off-by-one'], [a + b, 'added-instead-of-subtracted']], { min: 0 }),
        answer: ans,
        hints: [`Find ${a} on the number line.`, `Take away means jump back. Jump back ${b}, one at a time.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: [{ ...back[0], label: '−1' }], caption: `Jump back ${b}` },
          { ...line, marked: a, jumps: back, landing: ans, caption: `${a} − ${b} = ${ans}` },
        ],
        walkthrough: `Start at ${a} and count back ${b}: ${countAlong(a - 1, ans, -1)}. ${a} − ${b} = ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'pp-add-tens.line',
    skillId: 'pp-add-tens',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      let a = randInt(rng, 12, 58);
      if (a % 10 === 0) a += 3;
      const tens = randInt(rng, 1, Math.floor((99 - a) / 10));
      const t = tens * 10;
      const ans = a + t;
      const line = { kind: 'numberLine' as const, from: 0, to: 100, step: 10 };
      return {
        prompt: `What is ${a} + ${t}?`,
        speech: `What is ${a} + ${t}?`,
        visual: { kind: 'baseTen', hundreds: 0, tens: Math.floor(a / 10), ones: a % 10 },
        ...buildChoices(rng, ans, [[a + tens, 'place-value-confusion'], [ans - 10, 'counted-on-from-wrong-number'], [ans + 10, 'off-by-one']], { min: 0 }),
        answer: ans,
        hints: [`${t} is ${tens} ${tens === 1 ? 'ten' : 'tens'}. Only the tens change.`, `Start at ${a} and jump on in tens.`],
        hintVisuals: [
          { kind: 'baseTen', hundreds: 0, tens: Math.floor(a / 10), ones: a % 10, highlight: 'tens', caption: `${t} = ${tens} ${tens === 1 ? 'ten' : 'tens'}` },
          { ...line, marked: a, jumps: jumpsOf(a, 10, 1, '+10'), caption: `Count on ${tens} ${tens === 1 ? 'ten' : 'tens'}` },
          { ...line, marked: a, jumps: jumpsOf(a, 10, tens, '+10'), landing: ans, caption: `${a} + ${t} = ${ans}` },
        ],
        walkthrough: `Count on in tens from ${a}: ${countAlong(a + 10, ans, 10)}. ${a} + ${t} = ${ans}!`,
        numbersUsed: [a, t],
      };
    },
  },
  {
    id: 'pp-add-ones-bridge.line',
    skillId: 'pp-add-ones',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const ones = randInt(rng, 4, 9);
      const tens = randInt(rng, 1, 8);
      const a = tens * 10 + ones;
      const b = randInt(rng, 11 - ones, 9);
      const ans = a + b;
      const nextTen = (tens + 1) * 10;
      const first = nextTen - a;
      const rest = b - first;
      const line = { kind: 'numberLine' as const, from: a - 1, to: ans + 1, step: 1 };
      return {
        prompt: `What is ${a} + ${b}?`,
        speech: `What is ${a} + ${b}?`,
        visual: line,
        ...buildChoices(rng, ans, [[ans - 10, 'place-value-confusion'], [ans - 1, 'counted-on-from-wrong-number'], [ans + 1, 'off-by-one']], { min: 0 }),
        answer: ans,
        hints: [`How many from ${a} to make ${nextTen}?`, `${a} + ${first} = ${nextTen}. Now add the ${rest} left over.`],
        hintVisuals: [
          { ...line, marked: a, caption: `${a} → ${nextTen}` },
          { ...line, marked: a, jumps: [{ from: a, to: nextTen, label: `+${first}` }], caption: `${a} + ${first} = ${nextTen}` },
          {
            ...line,
            marked: a,
            jumps: [
              { from: a, to: nextTen, label: `+${first}` },
              { from: nextTen, to: ans, label: `+${rest}` },
            ],
            landing: ans,
            caption: `${a} + ${b} = ${ans}`,
          },
        ],
        walkthrough: `Split ${b} into ${first} and ${rest}. ${a} + ${first} = ${nextTen}. Then ${nextTen} + ${rest} = ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'pp-sub-tens-3d.blocks',
    skillId: 'pp-sub-tens-3d',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const h = randInt(rng, 1, 9);
      const t = randInt(rng, 2, 9);
      const o = randInt(rng, 0, 9);
      const n = h * 100 + t * 10 + o;
      const s = randInt(rng, 1, t);
      const ans = n - s * 10;
      return {
        prompt: `What is ${n} − ${s * 10}?`,
        speech: `What is ${n} − ${s * 10}?`,
        visual: { kind: 'baseTen', hundreds: h, tens: t, ones: o },
        ...buildChoices(rng, ans, [[n - s, 'place-value-confusion'], [n - s * 100, 'place-value-confusion'], [n + s * 10, 'added-instead-of-subtracted']], { min: 0 }),
        answer: ans,
        hints: [`${s * 10} is ${s} ${s === 1 ? 'ten' : 'tens'}. Look at the tens.`, `Take ${s} ${s === 1 ? 'ten' : 'tens'} away. The hundreds and ones stay the same.`],
        hintVisuals: [
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, highlight: 'tens', caption: `${t} tens` },
          { kind: 'baseTen', hundreds: h, tens: t - s, ones: o, highlight: 'tens', caption: `${t} tens − ${s} = ${t - s} tens` },
          { kind: 'baseTen', hundreds: h, tens: t - s, ones: o, caption: `${n} − ${s * 10} = ${ans}` },
        ],
        walkthrough: `${n} has ${t} tens. Take away ${s} and there are ${t - s} tens left. ${n} − ${s * 10} = ${ans}!`,
        numbersUsed: [n, s * 10],
      };
    },
  },
];

// ───────────── Times Town ─────────────

function tablesTemplate(id: string, skillId: string, tables: number[], difficulty: 2 | 3): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    focus: tables,
    generate: (rng, focus) => {
      const table = pick(rng, onlyFocus(tables, focus));
      const m = randInt(rng, 2, 10);
      const ans = m * table;
      const line = { kind: 'numberLine' as const, from: 0, to: table * 10, step: table };
      return {
        prompt: `What is ${m} × ${table}?`,
        speech: `What is ${m} × ${table}?`,
        visual: { kind: 'none', caption: `${m} lots of ${table}` },
        ...buildChoices(rng, ans, [[m + table, 'added-instead-of-multiplied'], [ans - table, 'wrong-times-table-fact'], [ans + table, 'wrong-times-table-fact']], { min: 0 }),
        answer: ans,
        hints: [`Count in ${table}s. You need ${m} jumps.`, `Keep counting in ${table}s and count your jumps.`],
        hintVisuals: [
          { ...line, jumps: jumpsOf(0, table, 1, `+${table}`), caption: `Count in ${table}s` },
          { ...line, jumps: jumpsOf(0, table, m - 1), caption: `${m - 1} jumps so far` },
          { ...line, jumps: jumpsOf(0, table, m), landing: ans, caption: `${m} × ${table} = ${ans}` },
        ],
        walkthrough: `Count in ${table}s, ${m} times: ${countAlong(table, ans, table)}. ${m} × ${table} = ${ans}!`,
        numbersUsed: [m, table],
      };
    },
  };
}

const timesTown: QuestionTemplate[] = [
  {
    id: 'tt-groups.circles',
    skillId: 'tt-groups',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const size = pick(rng, [2, 5, 10]);
      const g = randInt(rng, 2, size === 10 ? 4 : 5);
      const ans = g * size;
      const v = { kind: 'groups' as const, groups: g, size };
      return {
        prompt: `${g} groups of ${size}. How many altogether?`,
        speech: `There are ${g} groups, with ${size} in each group. How many altogether?`,
        visual: v,
        ...buildChoices(rng, ans, [[g + size, 'added-instead-of-multiplied'], [ans - size, 'wrong-times-table-fact'], [ans + size, 'wrong-times-table-fact']], { min: 1 }),
        answer: ans,
        hints: [`Each group has ${size}. Count in ${size}s.`, `Count in ${size}s, one group at a time.`],
        hintVisuals: [
          { ...v, highlightGroup: 0, caption: `${size} in each group` },
          { ...v, countOn: g - 1, caption: `Keep counting in ${size}s` },
          { ...v, countOn: g, caption: `${g} groups of ${size} = ${ans}` },
        ],
        walkthrough: `Count in ${size}s: ${countAlong(size, ans, size)}. ${g} groups of ${size} make ${ans}!`,
        numbersUsed: [g, size],
      };
    },
  },
  tablesTemplate('tt-tables-2-5-10.line', 'tt-tables-2-5-10', [2, 5, 10], 2),
  {
    id: 'tt-share.groups',
    skillId: 'tt-share',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const d = pick(rng, [2, 5, 10]);
      const q = randInt(rng, 2, d === 10 ? 5 : 6);
      const total = d * q;
      const v = { kind: 'groups' as const, groups: d, size: q };
      return {
        prompt: `Share ${total} into ${d} equal groups. How many in each?`,
        speech: `Share ${total} counters into ${d} equal groups. How many go in each group?`,
        visual: { kind: 'counters', count: total },
        ...buildChoices(rng, q, [[d, 'divided-by-wrong-number'], [total, 'gave-the-whole-amount']], { min: 1 }),
        answer: q,
        hints: [`Make ${d} groups. Put one in each group, again and again.`, `Every group has the same. How many are in one group?`],
        hintVisuals: [
          { ...v, caption: `${d} equal groups` },
          { ...v, highlightGroup: 0, caption: 'How many in one group?' },
          { ...v, highlightGroup: 0, caption: `${total} ÷ ${d} = ${q}` },
        ],
        walkthrough: `${total} shared into ${d} equal groups gives ${q} in each group. ${d} groups of ${q} make ${total}!`,
        numbersUsed: [total, d],
      };
    },
  },
  tablesTemplate('tt-tables-3-4-8.line', 'tt-tables-3-4-8', [3, 4, 8], 3),
];

// ───────────── Fraction Falls ─────────────

function fractionOfTemplate(id: string, skillId: string, d: 2 | 4, difficulty: 1 | 2): QuestionTemplate {
  const name = d === 2 ? 'half' : 'a quarter';
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const q = randInt(rng, 1, d === 2 ? 10 : 5);
      const n = q * d;
      const v = { kind: 'groups' as const, groups: d, size: q };
      const wrongs: [number, MistakeTag][] = [[n, 'gave-the-whole-amount']];
      if (d === 4) wrongs.unshift([n / 2, 'divided-by-wrong-number']);
      return {
        prompt: `What is ${name} of ${n}?`,
        speech: `What is ${name} of ${n}?`,
        visual: { kind: 'counters', count: n },
        ...buildChoices(rng, q, wrongs, { min: 0 }),
        answer: q,
        hints: [`Share the ${n} counters into ${d} equal groups.`, `${name === 'half' ? 'Half' : 'A quarter'} is one of the ${d} groups. How many in one group?`],
        hintVisuals: [
          { ...v, caption: `${d} equal groups` },
          { ...v, highlightGroup: 0, caption: 'One group' },
          { ...v, highlightGroup: 0, caption: `${name === 'half' ? 'Half' : 'A quarter'} of ${n} = ${q}` },
        ],
        walkthrough: `${n} shared into ${d} equal groups is ${q} in each. So ${name} of ${n} is ${q}!`,
        numbersUsed: [n],
      };
    },
  };
}

const NAMED_FRACTIONS: [number, number][] = [
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [3, 4],
];

const fractionFalls: QuestionTemplate[] = [
  fractionOfTemplate('ff-half.groups', 'ff-half', 2, 1),
  fractionOfTemplate('ff-quarter.groups', 'ff-quarter', 4, 2),
  {
    id: 'ff-name.shape',
    skillId: 'ff-name',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'fraction',
    generate: (rng) => {
      const [n, d] = pick(rng, NAMED_FRACTIONS);
      const shape = rng() < 0.5 ? 'bar' : 'circle';
      const ans = fc(n, d);
      const same = (a: number, b: number) => a * d === n * b; // a/b equals n/d
      const wrongs: [number, MistakeTag][] = [];
      if (!same(d - n, d)) wrongs.push([fc(d - n, d), 'unshaded-part']);
      if (n < d - n) wrongs.push([fc(n, d - n), 'shaded-over-unshaded']);
      for (const other of shuffle(rng, [2, 3, 4].filter((x) => x !== d && !same(1, x)))) wrongs.push([fc(1, other), 'bigger-denominator-bigger-part']);
      const spare = [fc(1, 2), fc(1, 3), fc(1, 4), fc(3, 4), fc(2, 3), fc(1, 5)].filter((c) => !same(Math.floor(c / 100), c % 100));
      const v = { kind: 'fractionShape' as const, shape, parts: d, shaded: n } satisfies Visual;
      return {
        prompt: 'What fraction is shaded?',
        speech: 'What fraction of the shape is shaded?',
        visual: v,
        ...exactChoices(rng, ans, wrongs, spare),
        answer: ans,
        hints: ['Count all the equal parts. That is the bottom number.', 'Now count the shaded parts. That is the top number.'],
        hintVisuals: [
          { ...v, countParts: true, caption: `${d} equal parts` },
          { ...v, countParts: true, caption: `${n} shaded` },
          { ...v, countParts: true, caption: `${n} out of ${d} = ${n}/${d}` },
        ],
        walkthrough: `There are ${d} equal parts and ${n} ${n === 1 ? 'is' : 'are'} shaded. That's ${fractionWords(ans)}${n === 2 && d === 4 ? ', the same as one half' : ''}!`,
        numbersUsed: [n, d],
      };
    },
  },
  {
    id: 'ff-of-amount.groups',
    skillId: 'ff-of-amount',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const d = pick(rng, [3, 4, 5]);
      const num = d === 3 ? randInt(rng, 1, 2) : randInt(rng, 1, d - 1);
      const q = randInt(rng, 2, 6);
      const n = d * q;
      const ans = num * q;
      const frac = fractionText(fc(num, d));
      const v = { kind: 'groups' as const, groups: d, size: q };
      const wrongs: [number, MistakeTag][] = [];
      if (num > 1) wrongs.push([q, 'guess']);
      wrongs.push([d, 'divided-by-wrong-number'], [n, 'gave-the-whole-amount']);
      return {
        prompt: `What is ${frac} of ${n}?`,
        speech: `What is ${fractionWords(fc(num, d))} of ${n}?`,
        visual: { kind: 'counters', count: n },
        ...buildChoices(rng, ans, wrongs, { min: 1 }),
        answer: ans,
        hints: [
          `The bottom number is ${d}. Share ${n} into ${d} equal groups.`,
          num === 1 ? 'The top number is 1. How many in one group?' : `The top number is ${num}. How many in ${num} groups?`,
        ],
        hintVisuals: [
          { ...v, caption: `${n} ÷ ${d} = ${q}` },
          { ...v, highlightGroup: 0, caption: `${fractionText(fc(1, d))} of ${n} = ${q}` },
          { ...v, countOn: num, caption: `${frac} of ${n} = ${ans}` },
        ],
        walkthrough:
          num === 1
            ? `${n} shared into ${d} groups is ${q} in each. So ${fractionWords(fc(1, d))} of ${n} is ${q}!`
            : `${n} shared into ${d} groups is ${q} in each. ${num} groups of ${q} make ${ans}. So ${fractionWords(fc(num, d))} of ${n} is ${ans}!`,
        numbersUsed: [num, d, n],
      };
    },
  },
];

// ───────────── Coin Castle ─────────────

function coinTotalTemplate(id: string, skillId: string, kinds: number[], count: [number, number], max: number, difficulty: 1 | 2): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    answerFormat: 'pence',
    generate: (rng) => {
      let coins: number[] = [];
      do coins = Array.from({ length: randInt(rng, count[0], count[1]) }, () => pick(rng, kinds));
      while (coins.reduce((a, b) => a + b, 0) > max);
      const total = coins.reduce((a, b) => a + b, 0);
      const sorted = [...coins].sort((a, b) => b - a);
      const steps: number[] = [];
      let run = 0;
      for (const c of sorted) steps.push((run += c));
      return {
        prompt: 'How much money?',
        speech: 'How much money is there altogether?',
        visual: { kind: 'coins', coins },
        ...buildChoices(rng, total, [[coins.length, 'counted-coins-not-value'], [total - 1, 'off-by-one'], [total + 1, 'off-by-one']], { min: 1 }),
        answer: total,
        hints: ['Start with the coin worth the most.', 'Count on the value of each coin, not the number of coins.'],
        hintVisuals: [
          { kind: 'coins', coins: sorted, caption: `Start at ${pence(sorted[0])}` },
          { kind: 'coins', coins: sorted, countOn: sorted.length - 1, caption: 'Keep counting on' },
          { kind: 'coins', coins: sorted, countOn: sorted.length, caption: `${pence(total)} altogether` },
        ],
        walkthrough: `Start with ${pence(sorted[0])} and count on: ${steps.map(pence).join(', ')}. That's ${pence(total)}!`,
        numbersUsed: coins,
      };
    },
  };
}

const coinCastle: QuestionTemplate[] = [
  coinTotalTemplate('co-coins.count', 'co-coins', [1, 2, 5, 10], [2, 4], 20, 1),
  coinTotalTemplate('co-total.count', 'co-total', [1, 2, 5, 10, 20, 50], [3, 5], 99, 2),
  {
    id: 'co-change.line',
    skillId: 'co-change',
    difficulty: 3,
    approvedBy: null,
    answerFormat: 'pence',
    generate: (rng) => {
      const price = 5 * randInt(rng, 1, 19);
      const ans = 100 - price;
      const nextTen = Math.ceil(price / 10) * 10;
      const line = { kind: 'numberLine' as const, from: 0, to: 100, step: 10 };
      const jumps =
        nextTen === price
          ? jumpsOf(price, 10, ans / 10, '+10')
          : [
              { from: price, to: nextTen, label: `+${nextTen - price}` },
              { from: nextTen, to: 100, label: `+${100 - nextTen}` },
            ];
      const wrongs: [number, MistakeTag][] = [];
      if (price % 10 !== 0) wrongs.push([ans + 10, 'bond-confusion']);
      wrongs.push([ans - 10, 'bond-confusion'], [price, 'guess']);
      return {
        prompt: `It costs ${price}p. How much change from £1?`,
        speech: `Something costs ${price}p. You pay with a £1 coin. How much change do you get?`,
        visual: { kind: 'coins', coins: [100], caption: '£1 = 100p' },
        ...buildChoices(rng, ans, wrongs, { min: 5, max: 99 }),
        answer: ans,
        hints: [`£1 is 100p. Count up from ${price}p to 100p.`, nextTen === price ? `How many tens from ${price} to 100?` : `First jump to ${nextTen}p, then on to 100p.`],
        hintVisuals: [
          { ...line, marked: price, caption: `${price}p → 100p` },
          { ...line, marked: price, jumps: jumps.slice(0, 1), caption: nextTen === price ? 'Count the tens' : `${price}p + ${nextTen - price}p = ${nextTen}p` },
          { ...line, marked: price, jumps, landing: 100, caption: `${price}p + ${ans}p = £1` },
        ],
        walkthrough:
          nextTen === price
            ? `Count on in tens from ${price}p: ${countAlong(price + 10, 100, 10)}. That's ${ans}p. Your change is ${ans}p!`
            : `${price}p to ${nextTen}p is ${nextTen - price}p. ${nextTen}p to 100p is ${100 - nextTen}p. ${nextTen - price} + ${100 - nextTen} = ${ans}, so your change is ${ans}p!`,
        numbersUsed: [price],
      };
    },
  },
];

// ───────────── Clock Island ─────────────

const clockIsland: QuestionTemplate[] = [
  {
    id: 'ci-oclock-half.clock',
    skillId: 'ci-oclock-half',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'time',
    generate: (rng) => {
      const h = randInt(rng, 1, 12);
      const half = rng() < 0.5;
      const m = half ? 30 : 0;
      const ans = tc(h, m);
      const clock = { kind: 'clock' as const, hour: h, minute: m };
      const wrongs: [number, MistakeTag][] = half
        ? [[tc(h12(h + 1), 30), 'read-the-wrong-hour'], [tc(6, 30), 'hour-and-minute-hands-swapped'], [tc(h, 0), 'guess']]
        : [[tc(12, 0), 'hour-and-minute-hands-swapped'], [tc(h, 30), 'guess'], [tc(h12(h + 1), 0), 'off-by-one']];
      const spare = Array.from({ length: 12 }, (_, i) => tc(i + 1, m));
      return {
        prompt: 'What time is it?',
        speech: 'What time does the clock say?',
        visual: clock,
        ...exactChoices(rng, ans, wrongs, spare),
        answer: ans,
        hints: [
          half ? "The long blue hand points to 6. That means half past." : "The long blue hand points to 12. That means o'clock.",
          half ? `The short orange hand has gone past ${h}.` : `The short orange hand points to ${h}.`,
        ],
        hintVisuals: [
          { ...clock, highlight: 'minute', sweep: half, caption: half ? 'half past' : "o'clock" },
          { ...clock, highlight: 'hour', caption: half ? `just past ${h}` : `${h}` },
          { ...clock, sweep: half, caption: timeWords(ans) },
        ],
        walkthrough: half
          ? `The long hand is on 6, so it's half past. The short hand has gone past ${h}. It's half past ${h}!`
          : `The long hand is on 12, so it's o'clock. The short hand points to ${h}. It's ${h} o'clock!`,
        numbersUsed: [h, m],
      };
    },
  },
  {
    id: 'ci-quarter.clock',
    skillId: 'ci-quarter',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'time',
    generate: (rng) => {
      const h = randInt(rng, 1, 12);
      const to = rng() < 0.5;
      const m = to ? 45 : 15;
      const ans = tc(h, m);
      const next = h12(h + 1);
      const clock = { kind: 'clock' as const, hour: h, minute: m };
      const wrongs: [number, MistakeTag][] = [
        [tc(h, 60 - m), 'past-and-to-mixed-up'],
        to ? [tc(h12(h - 1), 45), 'read-the-wrong-hour'] : [tc(next, 15), 'read-the-wrong-hour'],
        [tc(h, 30), 'guess'],
      ];
      return {
        prompt: 'What time is it?',
        speech: 'What time does the clock say?',
        visual: clock,
        ...exactChoices(rng, ans, wrongs, [tc(h, 0), tc(next, 0)]),
        answer: ans,
        hints: [
          to
            ? 'The long hand points to 9. It has gone three quarters of the way round, so there is a quarter left: quarter to.'
            : 'The long hand points to 3. It has gone a quarter of the way round: quarter past.',
          to ? `The short hand is nearly at ${next}.` : `The short hand has just gone past ${h}.`,
        ],
        hintVisuals: [
          { ...clock, highlight: 'minute', sweep: true, caption: to ? 'quarter to' : 'quarter past' },
          { ...clock, highlight: 'hour', caption: to ? `nearly ${next}` : `just past ${h}` },
          { ...clock, sweep: true, caption: timeWords(ans) },
        ],
        walkthrough: to
          ? `The long hand is on 9, so it's quarter to. The short hand is nearly at ${next}. It's quarter to ${next}!`
          : `The long hand is on 3, so it's quarter past. The short hand has just gone past ${h}. It's quarter past ${h}!`,
        numbersUsed: [h, m],
      };
    },
  },
  {
    id: 'ci-five-minutes.clock',
    skillId: 'ci-five-minutes',
    difficulty: 3,
    approvedBy: null,
    answerFormat: 'time',
    generate: (rng) => {
      const h = randInt(rng, 1, 12);
      const m = pick(rng, [5, 10, 20, 25, 35, 40, 50, 55]);
      const ans = tc(h, m);
      const past = m < 30;
      const clock = { kind: 'clock' as const, hour: h, minute: m };
      const wrongs: [number, MistakeTag][] = [
        [tc(h, 60 - m), 'past-and-to-mixed-up'],
        [past ? tc(h12(h + 1), m) : tc(h12(h - 1), m), 'read-the-wrong-hour'],
        [tc(h, m + (m === 55 ? -5 : 5)), 'off-by-one'],
      ];
      return {
        prompt: 'What time is it?',
        speech: 'What time does the clock say?',
        visual: clock,
        ...exactChoices(rng, ans, wrongs, [tc(h, m === 5 ? 10 : 5), tc(h, 30)]),
        answer: ans,
        hints: [
          'Count in 5s round from the 12 to the long hand.',
          past ? `That's ${m} minutes past. Which hour has the short hand just passed?` : `There are ${60 - m} minutes left before the hour, so it's ${60 - m} to. Which hour is the short hand nearly at?`,
        ],
        hintVisuals: [
          { ...clock, highlight: 'minute', fiveMinuteLabels: true, caption: 'Count in 5s' },
          { ...clock, fiveMinuteLabels: true, sweep: true, caption: past ? `${m} past` : `${60 - m} to` },
          { ...clock, fiveMinuteLabels: true, sweep: true, caption: timeWords(ans) },
        ],
        walkthrough: past
          ? `Count in 5s to the long hand: ${countAlong(5, m, 5)}. That's ${m} past. The short hand has passed ${h}. It's ${m} past ${h}!`
          : `The long hand is ${60 - m} minutes before the 12, so it's ${60 - m} to. The short hand is nearly at ${h12(h + 1)}. It's ${60 - m} to ${h12(h + 1)}!`,
        numbersUsed: [h, m],
      };
    },
  },
  {
    id: 'ci-duration.line',
    skillId: 'ci-duration',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const h = randInt(rng, 1, 11);
      const start = 5 * randInt(rng, 0, 8);
      const dur = 5 * randInt(rng, 1, (55 - start) / 5);
      const end = start + dur;
      const digital = (min: number) => `${h}:${String(min).padStart(2, '0')}`;
      const line = { kind: 'numberLine' as const, from: 0, to: 60, step: 5 };
      return {
        prompt: `How many minutes from ${digital(start)} to ${digital(end)}?`,
        speech: `How many minutes is it from ${start === 0 ? `${h} o'clock` : `${start} minutes past ${h}`} to ${end} minutes past ${h}?`,
        visual: { kind: 'clock', hour: h, minute: start },
        ...buildChoices(rng, dur, [[end, 'guess'], [dur + 5, 'off-by-one'], [dur - 5, 'off-by-one']], { min: 5, max: 60 }),
        answer: dur,
        hints: [`Start at ${start} minutes past and count on in 5s to ${end}.`, 'Count your jumps of 5.'],
        hintVisuals: [
          { ...line, marked: start, caption: `${start} → ${end} minutes past` },
          { ...line, marked: start, jumps: jumpsOf(start, 5, 1, '+5'), caption: 'Count in 5s' },
          { ...line, marked: start, jumps: jumpsOf(start, 5, dur / 5), landing: end, caption: `${end} − ${start} = ${dur} minutes` },
        ],
        walkthrough: `From ${start} minutes past to ${end} minutes past: count in 5s, ${countAlong(5, dur, 5)}. That's ${dur} minutes!`,
        numbersUsed: [start, end],
      };
    },
  },
];

export const MORE_TEMPLATES: QuestionTemplate[] = [...plusPeaks, ...timesTown, ...fractionFalls, ...coinCastle, ...clockIsland];
