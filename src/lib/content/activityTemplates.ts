import { buildChoices, onlyFocus, randInt, shuffle } from './choices';
import { fractionCode, fractionText, fractionWords, pence, scoreCode, timeCode as tc, timeWords } from './format';
import type { Card, Frame, MistakeTag, QuestionTemplate, Rng, Visual } from './types';

/**
 * Hands-on question types, so a session isn't only tapping one of four tiles:
 * typing on a keypad, sorting cards into two boxes, putting cards in order,
 * matching pairs, moving clock hands and shading parts of a shape.
 * Same rules as templates.ts: fixed wording with numbers slotted in, drafts until
 * a primary teacher signs them off.
 */

const pick = <T,>(rng: Rng, items: T[]) => items[Math.floor(rng() * items.length)];
/** 1–12 on a clock face. */
const h12 = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
/** `count` different whole numbers from lo to hi. */
function distinct(rng: Rng, count: number, lo: number, hi: number, ok: (n: number, picked: number[]) => boolean = () => true) {
  const picked: number[] = [];
  for (let tries = 0; picked.length < count && tries < 500; tries++) {
    const n = randInt(rng, lo, hi);
    if (!picked.includes(n) && ok(n, picked)) picked.push(n);
  }
  return picked;
}
const list = (ns: (number | string)[]) => (ns.length < 2 ? ns.join('') : `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`);
const full = (n: number) => ({ answer: scoreCode(n, n), choices: [] as number[], mistakeFor: {} as Record<number, MistakeTag> });
const caption = (text: string): Visual => ({ kind: 'none', caption: text });
const cell = (colour?: 'blue' | 'orange') => (colour ? { colour } : {});
const bondFrame = (a: number): Frame => ({ cells: Array.from({ length: 10 }, (_, i) => cell(i < a ? 'blue' : 'orange')), label: `${a} and ${10 - a}` });

// ───────────── Type it on the keypad ─────────────

const keypad: QuestionTemplate[] = [
  {
    id: 'cc-count-20.keypad',
    skillId: 'cc-count-20',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const n = randInt(rng, 6, 20);
      return {
        prompt: 'How many counters? Type the number.',
        speech: 'How many counters are there? Type the number.',
        interaction: { kind: 'keypad' },
        visual: { kind: 'counters', count: n },
        ...buildChoices(rng, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: ['Touch each counter as you count it.', 'Count along with me.'],
        hintVisuals: [
          { kind: 'counters', count: n, numberedUpTo: Math.min(5, n) },
          { kind: 'counters', count: n, countAlong: true },
          { kind: 'counters', count: n, countAlong: true, numberedUpTo: n, caption: `${n} counters` },
        ],
        walkthrough: `Count them one at a time. The last number you say is how many. There are ${n}!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'cc-hto.keypad',
    skillId: 'cc-hto',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const h = randInt(rng, 1, 9);
      const t = randInt(rng, 1, 9);
      const o = randInt(rng, 0, 9);
      const n = h * 100 + t * 10 + o;
      const blocks = { kind: 'baseTen' as const, hundreds: h, tens: t, ones: o };
      return {
        prompt: `What number is ${h} hundreds, ${t} tens and ${o} ones?`,
        speech: `What number is ${h} hundreds, ${t} tens and ${o} ones? Type it in.`,
        interaction: { kind: 'keypad' },
        visual: blocks,
        ...buildChoices(rng, n, [[h * 100 + o * 10 + t, 'place-value-confusion'], [o * 100 + t * 10 + h, 'reversed-digits'], [h + t + o, 'place-value-confusion']], { min: 0 }),
        answer: n,
        hints: [`The hundreds digit comes first: ${h}.`, `Then the tens, ${t}, then the ones, ${o}.`],
        hintVisuals: [
          { ...blocks, highlight: 'hundreds', caption: `${h} hundreds` },
          { ...blocks, highlight: 'tens', caption: `${h} hundreds, ${t} tens, ${o} ones` },
          { ...blocks, caption: `${n}` },
        ],
        walkthrough: `Write the hundreds, then the tens, then the ones: ${h}, ${t}, ${o}. That's ${n}!`,
        numbersUsed: [h, t, o],
      };
    },
  },
  {
    id: 'bb-bonds-100.keypad',
    skillId: 'bb-bonds-100',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const start = randInt(rng, 1, 9) * 10 + 5; // 15, 25 … 95
      const ans = 100 - start;
      const nextTen = start + 5;
      const line = { kind: 'numberLine' as const, from: 0, to: 100, step: 10 };
      return {
        prompt: `${start} + ? = 100`,
        speech: `What goes with ${start} to make 100? Type it in.`,
        interaction: { kind: 'keypad' },
        visual: { ...line, marked: start },
        ...buildChoices(rng, ans, [[ans + 10, 'bond-confusion'], [ans - 10, 'bond-confusion'], [100 - nextTen, 'bond-confusion']], { min: 0, max: 100 }),
        answer: ans,
        hints: [`First jump from ${start} to the next ten, ${nextTen}. That's 5.`, `Now jump in tens from ${nextTen} to 100.`],
        hintVisuals: [
          { ...line, marked: start, jumps: [{ from: start, to: nextTen, label: '+5' }], caption: `${start} → ${nextTen}` },
          { ...line, marked: start, jumps: [{ from: start, to: nextTen, label: '+5' }, { from: nextTen, to: 100, label: `+${100 - nextTen}` }], caption: `5 + ${100 - nextTen}` },
          { ...line, marked: start, jumps: [{ from: start, to: nextTen, label: '+5' }, { from: nextTen, to: 100, label: `+${100 - nextTen}` }], landing: 100, caption: `${start} + ${ans} = 100` },
        ],
        walkthrough: `From ${start}, jump 5 to ${nextTen}, then ${100 - nextTen} more to 100. 5 and ${100 - nextTen} make ${ans}!`,
        numbersUsed: [start],
      };
    },
  },
  {
    id: 'pp-add-20.keypad',
    skillId: 'pp-add-20',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 6, 14);
      const b = randInt(rng, 2, Math.min(9, 20 - a));
      const ans = a + b;
      const line = { kind: 'numberLine' as const, from: a - 2, to: Math.min(20, a + 10), step: 1 };
      return {
        prompt: `${a} + ${b} = ?`,
        speech: `What is ${a} + ${b}? Type the answer.`,
        interaction: { kind: 'keypad' },
        visual: { kind: 'none' },
        ...buildChoices(rng, ans, [[ans - 1, 'counted-on-from-wrong-number'], [ans + 1, 'off-by-one'], [a - b, 'added-instead-of-subtracted']], { min: 0 }),
        answer: ans,
        hints: [`Put ${a} in your head.`, `Now count on ${b} more.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: [{ from: a, to: a + 1, label: '+1' }], caption: `Count on ${b}` },
          { ...line, marked: a, jumps: Array.from({ length: b }, (_, i) => ({ from: a + i, to: a + i + 1 })), landing: ans, caption: `${a} + ${b} = ${ans}` },
        ],
        walkthrough: `Start at ${a} and count on ${b}. You land on ${ans}. ${a} + ${b} = ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'pp-sub-20.keypad',
    skillId: 'pp-sub-20',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 11, 20);
      const b = randInt(rng, 2, 9);
      const ans = a - b;
      const line = { kind: 'numberLine' as const, from: Math.max(0, ans - 2), to: a + 1, step: 1 };
      return {
        prompt: `${a} − ${b} = ?`,
        speech: `What is ${a} − ${b}? Type the answer.`,
        interaction: { kind: 'keypad' },
        visual: { kind: 'none' },
        ...buildChoices(rng, ans, [[ans + 1, 'counted-on-from-wrong-number'], [ans - 1, 'off-by-one'], [a + b, 'added-instead-of-subtracted']], { min: 0 }),
        answer: ans,
        hints: [`Start at ${a}.`, `Count back ${b}, one jump at a time.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: [{ from: a, to: a - 1, label: '−1' }], caption: `Count back ${b}` },
          { ...line, marked: a, jumps: Array.from({ length: b }, (_, i) => ({ from: a - i, to: a - i - 1 })), landing: ans, caption: `${a} − ${b} = ${ans}` },
        ],
        walkthrough: `Start at ${a} and count back ${b}. You land on ${ans}. ${a} − ${b} = ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  ...([
    ['tt-tables-2-5-10', [2, 5, 10], 1],
    ['tt-tables-3-4-8', [3, 4, 8], 2],
  ] as const).map(
    ([skillId, tables, difficulty]): QuestionTemplate => ({
      id: `${skillId}.keypad`,
      skillId,
      difficulty,
      approvedBy: null,
      focus: tables,
      generate: (rng, focus) => {
        const table = pick(rng, onlyFocus([...tables], focus));
        const m = randInt(rng, 2, Math.min(10, Math.floor(60 / table)));
        const ans = table * m;
        const groups = { kind: 'groups' as const, groups: m, size: table };
        return {
          prompt: `${m} × ${table} = ?`,
          speech: `What is ${m} × ${table}? Type the answer.`,
          interaction: { kind: 'keypad' },
          visual: caption(`${m} lots of ${table}`),
          ...buildChoices(rng, ans, [[ans + table, 'wrong-times-table-fact'], [ans - table, 'wrong-times-table-fact'], [m + table, 'added-instead-of-multiplied']], { min: 0 }),
          answer: ans,
          hints: [`That's ${m} groups of ${table}.`, `Count in ${table}s, once for each group.`],
          hintVisuals: [
            { ...groups, caption: `${m} groups of ${table}` },
            { ...groups, countOn: Math.min(2, m), caption: `Count in ${table}s` },
            { ...groups, countOn: m, caption: `${m} × ${table} = ${ans}` },
          ],
          walkthrough: `Count in ${table}s ${m} times: ${Array.from({ length: m }, (_, i) => table * (i + 1)).join(', ')}. ${m} × ${table} = ${ans}!`,
          numbersUsed: [m, table],
        };
      },
    }),
  ),
  {
    id: 'co-total.keypad',
    skillId: 'co-total',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'pence',
    generate: (rng) => {
      let coins: number[] = [];
      do coins = Array.from({ length: randInt(rng, 3, 4) }, () => pick(rng, [1, 2, 5, 10, 20, 50])).sort((a, b) => b - a);
      while (coins.reduce((a, b) => a + b, 0) >= 100);
      const total = coins.reduce((a, b) => a + b, 0);
      const visual = { kind: 'coins' as const, coins };
      return {
        prompt: 'How much money is here?',
        speech: 'How much money is here? Type the number of pence.',
        interaction: { kind: 'keypad', unit: 'p' },
        visual,
        ...buildChoices(rng, total, [[coins.length, 'counted-coins-not-value'], [total - coins[coins.length - 1], 'off-by-one']], { min: 1, max: 99 }),
        answer: total,
        hints: [`Start with the biggest coin, ${pence(coins[0])}.`, 'Count on the value of each coin, not how many coins.'],
        hintVisuals: [
          { ...visual, countOn: 1 },
          { ...visual, countOn: Math.min(2, coins.length) },
          { ...visual, countOn: coins.length, caption: pence(total) },
        ],
        walkthrough: `Count on from the biggest coin: ${coins.map((_, i) => coins.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(', ')}. That's ${total}p!`,
        numbersUsed: coins,
      };
    },
  },
];

// ───────────── Sort into two boxes ─────────────

const sorting: QuestionTemplate[] = [
  {
    id: 'tt-tables-2-5-10.odd-even',
    skillId: 'tt-tables-2-5-10',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const odds = distinct(rng, 3, 1, 49, (n) => n % 2 === 1);
      const evens = distinct(rng, 3, 2, 50, (n) => n % 2 === 0);
      const items = shuffle(rng, [...odds.map((n) => ({ label: String(n), bin: 0 as const })), ...evens.map((n) => ({ label: String(n), bin: 1 as const }))]);
      return {
        prompt: 'Sort the numbers into odd and even.',
        speech: 'Sort the numbers into odd and even. Tap a number, then tap its box.',
        interaction: { kind: 'sort', bins: ['Odd', 'Even'], items, mistake: 'guess' },
        visual: { kind: 'none' },
        ...full(items.length),
        hints: ['Look at the last digit of each number.', 'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.'],
        hintVisuals: [
          caption('Look at the ones digit'),
          caption('Even: 0 2 4 6 8 · Odd: 1 3 5 7 9'),
          caption(`Odd: ${odds.sort((a, b) => a - b).join(', ')} · Even: ${evens.sort((a, b) => a - b).join(', ')}`),
        ],
        walkthrough: `Even numbers end in 0, 2, 4, 6 or 8, so ${list(evens)} are even. ${list(odds)} are odd!`,
        numbersUsed: [...odds, ...evens],
      };
    },
  },
  {
    id: 'ci-oclock-half.sort',
    skillId: 'ci-oclock-half',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const hours = distinct(rng, 5, 1, 12);
      const halves = randInt(rng, 2, 3);
      const items = shuffle(
        rng,
        hours.map((h, i) => ({ visual: { kind: 'clock' as const, hour: h, minute: i < halves ? 30 : 0 }, bin: (i < halves ? 1 : 0) as 0 | 1 })),
      );
      return {
        prompt: "Sort the clocks into o'clock and half past.",
        speech: "Sort the clocks into o'clock and half past. Tap a clock, then tap its box.",
        interaction: { kind: 'sort', bins: ["o'clock", 'half past'], items, mistake: 'hour-and-minute-hands-swapped' },
        visual: { kind: 'none' },
        ...full(items.length),
        hints: ['Look at the long blue hand on each clock.', "When it points to 12, it's o'clock. When it points to 6, it's half past."],
        hintVisuals: [
          { kind: 'clock', hour: 3, minute: 0, highlight: 'minute', caption: "o'clock: the long hand points to 12" },
          { kind: 'clock', hour: 3, minute: 30, highlight: 'minute', sweep: true, caption: 'half past: the long hand points to 6' },
          caption("Long hand on 12: o'clock · Long hand on 6: half past"),
        ],
        walkthrough: "Check the long hand. On 12 means o'clock, on 6 means half past. Now they're all sorted!",
        numbersUsed: hours,
      };
    },
  },
];

// ───────────── Put them in order ─────────────

const ordering: QuestionTemplate[] = [
  {
    id: 'cc-compare.order',
    skillId: 'cc-compare',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const tens = distinct(rng, 3, 1, 9);
      const nums = tens.map((t) => t * 10 + randInt(rng, 1, 9));
      // A tricky one: the first number with its digits swapped, when that's different.
      const swapped = (nums[0] % 10) * 10 + Math.floor(nums[0] / 10);
      nums.push(nums.includes(swapped) || swapped % 10 === 0 ? distinct(rng, 1, 11, 99, (n) => !nums.includes(n))[0] : swapped);
      const largestFirst = rng() < 0.4;
      const sorted = [...nums].sort((a, b) => (largestFirst ? b - a : a - b));
      const items = shuffle(rng, nums).map((n) => ({ label: String(n), value: n }));
      const way = largestFirst ? 'largest' : 'smallest';
      return {
        prompt: `Put the numbers in order, ${way} first.`,
        speech: `Put the numbers in order, ${way} first. Tap them in order.`,
        interaction: { kind: 'order', items, largestFirst, mistake: 'place-value-confusion' },
        visual: { kind: 'none' },
        ...full(items.length),
        hints: ['Look at the tens digit of each number first.', `The number with the ${largestFirst ? 'most' : 'fewest'} tens goes first. If the tens are the same, look at the ones.`],
        hintVisuals: [
          { kind: 'placeValue', numbers: nums, highlight: 'tens' },
          { kind: 'placeValue', numbers: nums, highlight: 'both', best: sorted[0] },
          caption(sorted.join(', ')),
        ],
        walkthrough: `Compare the tens first, then the ones. ${way === 'smallest' ? 'Smallest' : 'Largest'} first: ${list(sorted)}!`,
        numbersUsed: nums,
      };
    },
  },
  {
    id: 'cc-tens-ones.partitions',
    skillId: 'cc-tens-ones',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const tens = distinct(rng, 4, 1, 9);
      const nums = tens.map((t) => t * 10 + randInt(rng, 1, 9));
      const items = shuffle(rng, nums).map((n) => {
        const t = Math.floor(n / 10) * 10;
        const o = n % 10;
        return { label: rng() < 0.5 ? `${t} + ${o}` : `${o} + ${t}`, value: n };
      });
      const sorted = [...nums].sort((a, b) => a - b);
      const first = items[0];
      return {
        prompt: 'Put these in order, smallest first.',
        speech: 'Put these in order, smallest first. Tap them in order.',
        interaction: { kind: 'order', items, mistake: 'place-value-confusion' },
        visual: { kind: 'none' },
        ...full(items.length),
        hints: [`Work out each number first. ${first.label} makes ${first.value}.`, 'Now look at the tens. Fewer tens means a smaller number.'],
        hintVisuals: [
          caption(items.map((i) => `${i.label} = ${i.value}`).join(' · ')),
          { kind: 'placeValue', numbers: nums, highlight: 'tens', best: sorted[0] },
          caption(sorted.join(', ')),
        ],
        walkthrough: `The numbers are ${list(sorted)}. Fewest tens first, so the order is ${sorted.join(', ')}!`,
        numbersUsed: nums,
      };
    },
  },
];

// ───────────── Match the pairs ─────────────

const matching: QuestionTemplate[] = [
  {
    id: 'bb-bonds-10.match',
    skillId: 'bb-bonds-10',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const tops = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4);
      const pairs: [Card, Card][] = tops.map((a) => [{ label: String(a) }, { label: String(10 - a) }]);
      const bottomOrder = shuffle(rng, [0, 1, 2, 3]);
      const ex = tops[0];
      return {
        prompt: 'Join the pairs that make 10.',
        speech: 'Join the pairs that make 10. Tap a number on top, then its partner underneath.',
        interaction: { kind: 'match', pairs, bottomOrder, mistake: 'bond-confusion' },
        visual: { kind: 'none' },
        ...full(4),
        hints: [`Start with ${ex}. How many more make 10?`, `${ex} and ${10 - ex} make 10. Use the ten frame for the others.`],
        hintVisuals: [
          { kind: 'tenFrames', frames: [{ cells: Array.from({ length: 10 }, (_, i) => cell(i < ex ? 'blue' : undefined)), label: `${ex}` }] },
          { kind: 'tenFrames', frames: [bondFrame(ex)] },
          caption(tops.map((a) => `${a} + ${10 - a}`).join(' · ')),
        ],
        walkthrough: `Each pair fills a ten frame: ${tops.map((a) => `${a} and ${10 - a}`).join(', ')}. They all make 10!`,
        numbersUsed: tops,
      };
    },
  },
  {
    id: 'ff-name.match',
    skillId: 'ff-name',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const fracs = shuffle(rng, [[1, 2], [1, 3], [1, 4], [3, 4], [2, 3]]).slice(0, 4);
      const pairs: [Card, Card][] = fracs.map(([n, d]) => [
        { visual: { kind: 'fractionShape', shape: rng() < 0.5 ? 'bar' : 'circle', parts: d, shaded: n } },
        { label: fractionText(fractionCode(n, d)) },
      ]);
      const [n, d] = fracs[0];
      return {
        prompt: 'Match each shape to its fraction.',
        speech: 'Match each shape to its fraction. Tap a shape, then its fraction.',
        interaction: { kind: 'match', pairs, bottomOrder: shuffle(rng, [0, 1, 2, 3]), mistake: 'bigger-denominator-bigger-part' },
        visual: { kind: 'none' },
        ...full(4),
        hints: ['Count all the equal parts. That is the bottom number.', 'Count the shaded parts. That is the top number.'],
        hintVisuals: [
          { kind: 'fractionShape', shape: 'bar', parts: d, shaded: n, countParts: true, caption: `${d} equal parts` },
          { kind: 'fractionShape', shape: 'bar', parts: d, shaded: n, countParts: true, caption: `${n} shaded: ${fractionText(fractionCode(n, d))}` },
          caption(fracs.map(([a, b]) => fractionText(fractionCode(a, b))).join(' · ')),
        ],
        walkthrough: `For each shape, count the shaded parts and all the equal parts. ${n} of ${d} shaded is ${fractionWords(fractionCode(n, d))}. They all match now!`,
        numbersUsed: fracs.flat(),
      };
    },
  },
  {
    id: 'ci-quarter.match',
    skillId: 'ci-quarter',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const hours = distinct(rng, 3, 1, 12);
      const mins = shuffle(rng, [0, 15, 30, 45]).slice(0, 3);
      const times = hours.map((h, i) => tc(h, mins[i]));
      const pairs: [Card, Card][] = times.map((t) => [{ visual: { kind: 'clock', hour: Math.floor(t / 100), minute: t % 100 } }, { label: timeWords(t) }]);
      return {
        prompt: 'Match each clock to its time.',
        speech: 'Match each clock to its time. Tap a clock, then its time.',
        interaction: { kind: 'match', pairs, bottomOrder: shuffle(rng, [0, 1, 2]), mistake: 'past-and-to-mixed-up' },
        visual: { kind: 'none' },
        ...full(3),
        hints: ['Look at the long blue hand first. It tells you the minutes.', 'On 3 is quarter past. On 9 is quarter to. On 6 is half past.'],
        hintVisuals: [
          { kind: 'clock', hour: 4, minute: 15, highlight: 'minute', sweep: true, caption: 'quarter past: long hand on 3' },
          { kind: 'clock', hour: 4, minute: 45, highlight: 'minute', sweep: true, caption: 'quarter to: long hand on 9' },
          caption(times.map((t) => timeWords(t)).join(' · ')),
        ],
        walkthrough: `Read the long hand for past or to, then the short hand for the hour: ${list(times.map((t) => timeWords(t)))}!`,
        numbersUsed: times,
      };
    },
  },
];

// ───────────── Move the clock hands ─────────────

const setClock = (id: string, skillId: string, difficulty: 1 | 2 | 3, minutes: (rng: Rng) => number): QuestionTemplate => ({
  id,
  skillId,
  difficulty,
  approvedBy: null,
  answerFormat: 'time',
  generate: (rng) => {
    const h = randInt(rng, 1, 11);
    const m = minutes(rng);
    const ans = tc(h, m);
    const words = timeWords(ans);
    const clock = { kind: 'clock' as const, hour: h, minute: m };
    // Hands swapped: the short hand where the long one should be, and the other way round.
    const swapped = tc(m === 0 ? 12 : m / 5, (h * 5) % 60);
    const minuteSpot = m === 0 ? 12 : m / 5;
    const mistakeFor: Record<number, MistakeTag> = { [swapped]: 'hour-and-minute-hands-swapped', [tc(h12(h + 1), m)]: 'read-the-wrong-hour', [tc(h12(h - 1), m)]: 'read-the-wrong-hour' };
    if (m % 15 === 0 && m % 30) mistakeFor[tc(h, 60 - m)] = 'past-and-to-mixed-up';
    delete mistakeFor[ans]; // e.g. half past 6: swapping the hands still says half past 6
    return {
      prompt: `Make the clock say ${words}.`,
      speech: `Move the hands to show ${words}. The long hand is for minutes, the short hand is for hours.`,
      interaction: { kind: 'setClock' },
      visual: { kind: 'none' },
      choices: [],
      mistakeFor,
      answer: ans,
      hints: [`Move the long blue hand first. For ${words} it points to ${minuteSpot}.`, m === 0 ? `Now move the short orange hand to ${h}.` : `Now move the short orange hand just past ${h}, a little way towards ${h12(h + 1)}.`],
      hintVisuals: [
        { ...clock, highlight: 'minute', sweep: m > 0, fiveMinuteLabels: m % 15 !== 0, caption: `Long hand on ${minuteSpot}` },
        { ...clock, highlight: 'hour', caption: m === 0 ? `Short hand on ${h}` : `Short hand just past ${h}` },
        { ...clock, sweep: m > 0, caption: words },
      ],
      walkthrough: `The long hand points to ${minuteSpot} and the short hand ${m === 0 ? 'points to' : 'is just past'} ${h}. That's ${words}!`,
      numbersUsed: [h, m],
    };
  },
});

const clocks: QuestionTemplate[] = [
  setClock('ci-oclock-half.set', 'ci-oclock-half', 2, (rng) => (rng() < 0.5 ? 0 : 30)),
  setClock('ci-quarter.set', 'ci-quarter', 2, (rng) => (rng() < 0.5 ? 15 : 45)),
  setClock('ci-five-minutes.set', 'ci-five-minutes', 2, (rng) => pick(rng, [5, 10, 20, 25, 35, 40, 50, 55])),
];

// ───────────── Shade the shape ─────────────

const shade = (id: string, skillId: string, difficulty: 1 | 2, choose: (rng: Rng) => [number, number, number]): QuestionTemplate => ({
  id,
  skillId,
  difficulty,
  approvedBy: null,
  generate: (rng) => {
    // n/d of a shape cut into `parts` equal parts.
    const [n, d, parts] = choose(rng);
    const ans = (parts / d) * n;
    const shape = rng() < 0.5 ? ('bar' as const) : ('circle' as const);
    const words = fractionWords(fractionCode(n, d));
    const base = { kind: 'fractionShape' as const, shape, parts, shaded: 0 };
    const mistakeFor: Record<number, MistakeTag> = { [parts]: 'gave-the-whole-amount', [parts - ans]: 'unshaded-part', [n]: 'bigger-denominator-bigger-part', [d]: 'bigger-denominator-bigger-part' };
    delete mistakeFor[ans];
    return {
      prompt: `Shade ${fractionText(fractionCode(n, d))} of the ${shape}.`,
      speech: `Shade ${words} of the ${shape}. Tap the parts to colour them in.`,
      interaction: { kind: 'shade', shape, parts },
      visual: { kind: 'none' },
      choices: [],
      mistakeFor,
      answer: ans,
      hints: [
        `Count the equal parts. There are ${parts}.`,
        parts === d ? `${words[0].toUpperCase()}${words.slice(1)} means ${n} of the ${d} parts.` : `Split the ${parts} parts into ${d} equal groups. Shade ${n} of the groups.`,
      ],
      hintVisuals: [
        { ...base, countParts: true, caption: `${parts} equal parts` },
        { ...base, countParts: true, caption: parts === d ? `${n} of ${d}` : `${d} groups of ${parts / d}` },
        { ...base, shaded: ans, countParts: true, caption: `${ans} of ${parts} shaded` },
      ],
      walkthrough: `There are ${parts} equal parts. ${words[0].toUpperCase()}${words.slice(1)} of ${parts} is ${ans}, so shade ${ans} parts!`,
      numbersUsed: [n, d, parts],
    };
  },
});

const shading: QuestionTemplate[] = [
  shade('ff-half.shade', 'ff-half', 1, (rng) => [1, 2, pick(rng, [2, 4, 6, 8])]),
  shade('ff-quarter.shade', 'ff-quarter', 1, (rng) => [1, 4, pick(rng, [4, 8])]),
  shade('ff-name.shade', 'ff-name', 2, (rng) => pick(rng, [[1, 3, 3], [2, 3, 3], [1, 4, 4], [2, 4, 4], [3, 4, 4], [3, 4, 8]] as [number, number, number][])),
];

export const ACTIVITY_TEMPLATES: QuestionTemplate[] = [...keypad, ...sorting, ...ordering, ...matching, ...clocks, ...shading];
