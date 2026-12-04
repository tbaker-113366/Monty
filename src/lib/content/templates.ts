import type { MistakeTag, QuestionTemplate, Rng } from './types';
import { fadeFirst, fillEmpties, frame, frames, numberCounters, startCountingEmpties } from './visualBuilders';

export const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

export function shuffle<T>(rng: Rng, items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const reverseDigits = (n: number) => Number(String(n).split('').reverse().join(''));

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

const countAlong = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).join(', ');

/**
 * Question templates for Counting Cove and Bond Bay.
 * Every spoken line here is fixed wording with numbers slotted in: nothing is
 * generated live. All are drafts until a primary teacher signs them off.
 */
export const TEMPLATES: QuestionTemplate[] = [
  // ───────────── Counting Cove ─────────────
  {
    id: 'cc-count-20.counters',
    skillId: 'cc-count-20',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const n = randInt(rng, 3, 10);
      return {
        prompt: 'How many counters?',
        speech: 'How many counters can you see? Count them with me.',
        visual: { kind: 'counters', count: n },
        ...buildChoices(rng, n, [[n + 1, 'off-by-one'], [n - 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: ['Touch each counter as you count it.', 'Count them one at a time. Start at 1.'],
        hintVisuals: [
          { kind: 'counters', count: n, countAlong: true },
          { kind: 'counters', count: n, numberedUpTo: Math.min(n - 1, 5) },
          { kind: 'counters', count: n, numberedUpTo: n, caption: `${n} counters` },
        ],
        walkthrough: `Let's count together. ${countAlong(1, n)}. There are ${n} counters!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'cc-count-20.ten-frame',
    skillId: 'cc-count-20',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const extra = randInt(rng, 1, 10);
      const n = 10 + extra;
      return {
        prompt: 'How many counters?',
        speech: 'How many counters are there altogether?',
        visual: frames([frame([{ colour: 'blue', count: 10 }]), frame([{ colour: 'orange', count: extra }])]),
        ...buildChoices(rng, n, [[n - 1, 'counted-on-from-wrong-number'], [extra, 'place-value-confusion'], [n + 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: ['The blue frame is full. A full frame is 10.', 'Start at 10, then count on the orange ones.'],
        hintVisuals: [
          frames([frame([{ colour: 'blue', count: 10 }], { label: '10' }), frame([{ colour: 'orange', count: extra }])]),
          frames([frame([{ colour: 'blue', count: 10 }], { label: '10' }), numberCounters(frame([{ colour: 'orange', count: extra }]), 'orange', 11, 1)]),
          frames(
            [frame([{ colour: 'blue', count: 10 }], { label: '10' }), numberCounters(frame([{ colour: 'orange', count: extra }]), 'orange', 11)],
            `10 + ${extra} = ${n}`,
          ),
        ],
        walkthrough: `The full frame is 10. Then count on: ${countAlong(11, n)}. That makes ${n}!`,
        numbersUsed: [10, extra],
      };
    },
  },
  {
    id: 'cc-one-more-less.to-20',
    skillId: 'cc-one-more-less',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const more = rng() < 0.5;
      const n = more ? randInt(rng, 2, 19) : randInt(rng, 2, 20);
      const answer = more ? n + 1 : n - 1;
      const wrongWay = more ? n - 1 : n + 1;
      const word = more ? 'more' : 'less';
      return {
        prompt: `What is one ${word} than ${n}?`,
        speech: `What is one ${word} than ${n}?`,
        visual: { kind: 'numberLine', from: Math.max(0, n - 5), to: Math.max(0, n - 5) + 10, step: 1, marked: n },
        ...buildChoices(rng, answer, [[wrongWay, 'added-instead-of-subtracted'], [n, 'off-by-one']], { min: 0 }),
        answer,
        hints: [
          `Find ${n} on the number line.`,
          more ? 'One more means one jump to the right.' : 'One less means one jump back to the left.',
        ],
        hintVisuals: [
          { kind: 'numberLine', from: Math.max(0, n - 5), to: Math.max(0, n - 5) + 10, step: 1, marked: n, caption: `Start at ${n}` },
          { kind: 'numberLine', from: Math.max(0, n - 5), to: Math.max(0, n - 5) + 10, step: 1, marked: n, jumps: [{ from: n, to: answer, label: more ? '+1' : '−1' }] },
          {
            kind: 'numberLine',
            from: Math.max(0, n - 5),
            to: Math.max(0, n - 5) + 10,
            step: 1,
            marked: n,
            jumps: [{ from: n, to: answer, label: more ? '+1' : '−1' }],
            landing: answer,
            caption: `${n} ${more ? '+' : '−'} 1 = ${answer}`,
          },
        ],
        walkthrough: `Start on ${n}. One jump ${more ? 'forward' : 'back'} lands on ${answer}. So one ${word} than ${n} is ${answer}!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'cc-one-more-less.to-100',
    skillId: 'cc-one-more-less',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const more = rng() < 0.5;
      // Bias towards the tricky crossings: 29 → 30, 40 → 39.
      const tens = randInt(rng, 2, 9);
      const n = more ? (rng() < 0.5 ? tens * 10 - 1 : randInt(rng, 21, 98)) : (rng() < 0.5 ? tens * 10 : randInt(rng, 21, 99));
      const answer = more ? n + 1 : n - 1;
      const word = more ? 'more' : 'less';
      return {
        prompt: `What is one ${word} than ${n}?`,
        speech: `What is one ${word} than ${n}?`,
        visual: { kind: 'numberLine', from: n - 3, to: n + 3, step: 1, marked: n },
        ...buildChoices(rng, answer, [
          [more ? n - 1 : n + 1, 'added-instead-of-subtracted'],
          [more ? n + 10 : n - 10, 'place-value-confusion'],
          [n, 'off-by-one'],
        ]),
        answer,
        hints: [
          `Find ${n} on the number line.`,
          more ? 'One more is one jump to the right.' : 'One less is one jump to the left.',
        ],
        hintVisuals: [
          { kind: 'numberLine', from: n - 3, to: n + 3, step: 1, marked: n, caption: `Start at ${n}` },
          { kind: 'numberLine', from: n - 3, to: n + 3, step: 1, marked: n, jumps: [{ from: n, to: answer, label: more ? '+1' : '−1' }] },
          {
            kind: 'numberLine',
            from: n - 3,
            to: n + 3,
            step: 1,
            marked: n,
            jumps: [{ from: n, to: answer, label: more ? '+1' : '−1' }],
            landing: answer,
            caption: `${n} ${more ? '+' : '−'} 1 = ${answer}`,
          },
        ],
        walkthrough: `Start on ${n}. One jump ${more ? 'forward' : 'back'} lands on ${answer}. So one ${word} than ${n} is ${answer}!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'cc-tens-ones.blocks',
    skillId: 'cc-tens-ones',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const tens = randInt(rng, 2, 9);
      const ones = randInt(rng, 1, 9);
      const n = tens * 10 + ones;
      return {
        prompt: 'What number is this?',
        speech: 'What number do these blocks make?',
        visual: { kind: 'baseTen', hundreds: 0, tens, ones },
        ...buildChoices(rng, n, [
          [reverseDigits(n), 'reversed-digits'],
          [tens + ones, 'place-value-confusion'],
          [n + 10, 'off-by-one'],
        ], { min: 1 }),
        answer: n,
        hints: ['Each long stick is a ten. Count the tens first.', `${tens} tens is ${tens * 10}. Now count the ones.`],
        hintVisuals: [
          { kind: 'baseTen', hundreds: 0, tens, ones, highlight: 'tens', countOn: ['tens'] },
          { kind: 'baseTen', hundreds: 0, tens, ones, highlight: 'ones', countOn: ['tens', 'ones'] },
          { kind: 'baseTen', hundreds: 0, tens, ones, countOn: ['tens', 'ones'], caption: `${tens * 10} + ${ones} = ${n}` },
        ],
        walkthrough: `${tens} tens make ${tens * 10}. ${ones} ones more makes ${n}!`,
        numbersUsed: [tens, ones],
      };
    },
  },
  {
    id: 'cc-compare.biggest',
    skillId: 'cc-compare',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const t = randInt(rng, 3, 9);
      const o = randInt(rng, 1, t - 1);
      const answer = t * 10 + o; // tens digit bigger than ones, so the reversed number is smaller
      const reversed = reverseDigits(answer);
      // A decoy with a big ones digit but fewer tens, e.g. 39 next to 41.
      const decoy = (t - 1) * 10 + 9;
      return {
        prompt: 'Which number is biggest?',
        speech: 'Which number is the biggest? Look at the tens first.',
        visual: { kind: 'none' },
        ...buildChoices(rng, answer, [
          [reversed, 'reversed-digits'],
          [decoy, 'place-value-confusion'],
          [answer - 10, 'guess'],
        ], { min: 10, max: answer - 1, order: 'shuffled' }),
        answer,
        hints: ['Look at the tens digit first. More tens means bigger.', 'If the tens are the same, look at the ones.'],
        hintVisuals: [
          { kind: 'placeValue', numbers: [], highlight: 'tens' },
          { kind: 'placeValue', numbers: [], highlight: 'both' },
          { kind: 'placeValue', numbers: [], highlight: 'tens', best: answer, caption: `${answer} has the most tens` },
        ],
        walkthrough: `${answer} has ${t} tens. That's more tens than the others, so ${answer} is the biggest!`,
        numbersUsed: [answer],
      };
    },
  },
  {
    id: 'cc-hto.blocks',
    skillId: 'cc-hto',
    difficulty: 4,
    approvedBy: null,
    generate: (rng) => {
      const h = randInt(rng, 1, 9);
      const t = randInt(rng, 0, 9);
      const o = randInt(rng, 1, 9);
      const n = h * 100 + t * 10 + o;
      return {
        prompt: 'What number is this?',
        speech: 'What number do these blocks make?',
        visual: { kind: 'baseTen', hundreds: h, tens: t, ones: o },
        ...buildChoices(rng, n, [
          [o * 100 + t * 10 + h, 'reversed-digits'],
          [h * 100 + o * 10 + t, 'place-value-confusion'],
          [n + 100, 'off-by-one'],
          [n - 10, 'off-by-one'],
        ], { min: 100, max: 999 }),
        answer: n,
        hints: ['Big squares are hundreds. Count those first.', 'Then the long sticks are tens, and the little cubes are ones.'],
        hintVisuals: [
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, highlight: 'hundreds', countOn: ['hundreds'] },
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, highlight: 'tens', countOn: ['hundreds', 'tens'] },
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, countOn: ['hundreds', 'tens', 'ones'], caption: `${h * 100} + ${t * 10} + ${o} = ${n}` },
        ],
        walkthrough: `${h} hundreds is ${h * 100}. ${t} tens is ${t * 10}. ${o} ones. Together that's ${n}!`,
        numbersUsed: [h, t, o],
      };
    },
  },

  {
    id: 'cc-10-100-more-less.blocks',
    skillId: 'cc-10-100-more-less',
    difficulty: 4,
    approvedBy: null,
    generate: (rng) => {
      const step = rng() < 0.5 ? 10 : 100;
      const more = rng() < 0.5;
      // Keep the changing digit between 0 and 9 so no exchange is needed
      // (e.g. no 493 + 10). Crossing a hundred gets its own template later.
      const hd = step === 100 ? (more ? randInt(rng, 1, 8) : randInt(rng, 2, 9)) : randInt(rng, 1, 9);
      const td = step === 10 ? (more ? randInt(rng, 0, 8) : randInt(rng, 1, 9)) : randInt(rng, 0, 9);
      const n = hd * 100 + td * 10 + randInt(rng, 0, 9);
      const answer = more ? n + step : n - step;
      const other = step === 10 ? 100 : 10;
      const word = more ? 'more' : 'less';
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const place = step === 10 ? ('tens' as const) : ('hundreds' as const);
      return {
        prompt: `What is ${step} ${word} than ${n}?`,
        speech: `What is ${step} ${word} than ${n}?`,
        visual: { kind: 'baseTen', hundreds: h, tens: t, ones: n % 10 },
        ...buildChoices(rng, answer, [
          [more ? n + other : n - other, 'place-value-confusion'],
          [more ? n - step : n + step, 'added-instead-of-subtracted'],
          [more ? n + 1 : n - 1, 'place-value-confusion'],
        ], { min: 0, max: 999 }),
        answer,
        hintVisuals: [
          { kind: 'baseTen', hundreds: h, tens: t, ones: n % 10, highlight: place },
          { kind: 'baseTen', hundreds: h, tens: t, ones: n % 10, highlight: place, change: { place, by: more ? 1 : -1 } },
          { kind: 'baseTen', hundreds: h, tens: t, ones: n % 10, change: { place, by: more ? 1 : -1 }, caption: `${n} ${more ? '+' : '−'} ${step} = ${answer}` },
        ],
        hints: [
          `${step} ${word} only changes the ${place} digit.`,
          `${n} has ${step === 10 ? t : h} ${place}. ${more ? 'Add' : 'Take away'} one ${step === 10 ? 'ten' : 'hundred'}.`,
        ],
        walkthrough: `The ${place} digit changes by one. ${step} ${word} than ${n} is ${answer}!`,
        numbersUsed: [n, step],
      };
    },
  },

  // ───────────── Bond Bay ─────────────
  {
    id: 'bb-bonds-10.frame',
    skillId: 'bb-bonds-10',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 1, 9);
      const answer = 10 - a;
      return {
        prompt: `${a} and what make 10?`,
        speech: `${a} and what make 10? Look at the empty spaces.`,
        visual: frames([frame([{ colour: 'blue', count: a }])]),
        ...buildChoices(rng, answer, [[a, 'bond-confusion'], [answer + 1, 'off-by-one'], [answer - 1, 'off-by-one']], { min: 0, max: 10 }),
        answer,
        hints: ['A full ten frame holds 10.', 'Count the empty spaces.'],
        hintVisuals: [
          frames([frame([{ colour: 'blue', count: a }], { emptyPulse: true, label: '10 spaces' })]),
          frames([startCountingEmpties(frame([{ colour: 'blue', count: a }]))]),
          frames([fillEmpties(frame([{ colour: 'blue', count: a }]), 'orange', 10, true)], `${a} + ${answer} = 10`),
        ],
        walkthrough: `There are ${a} counters. Count the empty spaces: ${countAlong(1, answer)}. So ${a} and ${answer} make 10!`,
        numbersUsed: [a],
      };
    },
  },
  {
    id: 'bb-bridge-10.two-frames',
    skillId: 'bb-bridge-10',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 6, 9);
      const b = randInt(rng, 11 - a, 9);
      const sum = a + b;
      const toTen = 10 - a;
      const rest = b - toTen;
      return {
        prompt: `What is ${a} + ${b}?`,
        speech: `What is ${a} add ${b}? You can count the counters.`,
        visual: frames([frame([{ colour: 'blue', count: a }]), frame([{ colour: 'orange', count: b }])]),
        ...buildChoices(rng, sum, [[sum - 1, 'counted-on-from-wrong-number'], [sum + 1, 'off-by-one']], { min: 1 }),
        answer: sum,
        hints: [`Fill up the blue frame first. ${a} and ${toTen} make 10.`, `Now you have 10, and ${rest} more.`],
        hintVisuals: [
          frames(
            [fillEmpties(frame([{ colour: 'blue', count: a }]), 'orange', toTen), fadeFirst(frame([{ colour: 'orange', count: b }]), 'orange', toTen)],
            `${a} + ${toTen} = 10`,
          ),
          frames([
            { ...fillEmpties(frame([{ colour: 'blue', count: a }]), 'orange', toTen), label: '10' },
            { ...fadeFirst(frame([{ colour: 'orange', count: b }]), 'orange', toTen), label: `${rest}` },
          ]),
          frames(
            [
              { ...fillEmpties(frame([{ colour: 'blue', count: a }]), 'orange', toTen), label: '10' },
              { ...fadeFirst(frame([{ colour: 'orange', count: b }]), 'orange', toTen), label: `${rest}` },
            ],
            `10 + ${rest} = ${sum}`,
          ),
        ],
        walkthrough: `${a} and ${toTen} make 10, then ${rest} more makes ${sum}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'bb-bonds-20.frames',
    skillId: 'bb-bonds-20',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 3, 17);
      const answer = 20 - a;
      return {
        prompt: `${a} and what make 20?`,
        speech: `${a} and what make 20? Count the empty spaces.`,
        visual: frames([frame([{ colour: 'blue', count: Math.min(a, 10) }]), frame([{ colour: 'blue', count: Math.max(0, a - 10) }])]),
        ...buildChoices(rng, answer, [[Math.abs(10 - a), 'bond-confusion'], [answer + 1, 'off-by-one'], [answer - 1, 'off-by-one']], { min: 0, max: 20 }),
        answer,
        hints: ['Two full frames make 20.', `Count the empty spaces in both frames.`],
        hintVisuals: [
          frames(
            [frame([{ colour: 'blue', count: Math.min(a, 10) }], { emptyPulse: true }), frame([{ colour: 'blue', count: Math.max(0, a - 10) }], { emptyPulse: true })],
            '2 full frames = 20',
          ),
          frames(
            a < 10
              ? [startCountingEmpties(frame([{ colour: 'blue', count: a }])), frame([], { emptyPulse: true })]
              : [frame([{ colour: 'blue', count: 10 }]), startCountingEmpties(frame([{ colour: 'blue', count: a - 10 }]))],
          ),
          frames(
            a < 10
              ? [fillEmpties(frame([{ colour: 'blue', count: a }]), 'orange', 10, true), fillEmpties(frame([]), 'orange', 10, true, 11 - a)]
              : [frame([{ colour: 'blue', count: 10 }]), fillEmpties(frame([{ colour: 'blue', count: a - 10 }]), 'orange', 10, true)],
            `${a} + ${answer} = 20`,
          ),
        ],
        walkthrough: `${a} counters, and ${answer} empty spaces. So ${a} and ${answer} make 20!`,
        numbersUsed: [a],
      };
    },
  },
  {
    id: 'bb-tens-100.line',
    skillId: 'bb-tens-100',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 1, 9) * 10;
      const answer = 100 - a;
      return {
        prompt: `${a} and what make 100?`,
        speech: `${a} and what make 100?`,
        visual: { kind: 'numberLine', from: 0, to: 100, step: 10, marked: a },
        ...buildChoices(rng, answer, [[answer / 10, 'place-value-confusion'], [answer + 10, 'off-by-one'], [answer - 10, 'off-by-one']], { min: 0, max: 100 }),
        answer,
        hints: [`${a / 10} and ${10 - a / 10} make 10.`, `So ${a / 10} tens and ${10 - a / 10} tens make 10 tens. That's 100.`],
        hintVisuals: [
          frames([fillEmpties(frame([{ colour: 'blue', count: a / 10 }]), 'orange')], `${a / 10} + ${10 - a / 10} = 10`),
          {
            kind: 'numberLine',
            from: 0,
            to: 100,
            step: 10,
            marked: a,
            jumps: Array.from({ length: 10 - a / 10 }, (_, i) => ({ from: a + i * 10, to: a + (i + 1) * 10, label: '+10' })),
          },
          { kind: 'numberLine', from: 0, to: 100, step: 10, marked: a, jumps: [{ from: a, to: 100, label: `+${answer}` }], landing: 100, caption: `${a} + ${answer} = 100` },
        ],
        walkthrough: `${a / 10} and ${10 - a / 10} make 10, so ${a} and ${answer} make 100!`,
        numbersUsed: [a],
      };
    },
  },
  {
    id: 'bb-bonds-100.line',
    skillId: 'bb-bonds-100',
    difficulty: 4,
    approvedBy: null,
    generate: (rng) => {
      let a = randInt(rng, 11, 89);
      if (a % 10 === 0) a += randInt(rng, 1, 9);
      const answer = 100 - a;
      const nextTen = Math.ceil(a / 10) * 10;
      return {
        prompt: `${a} and what make 100?`,
        speech: `${a} and what make 100?`,
        visual: { kind: 'numberLine', from: 0, to: 100, step: 10, marked: a },
        ...buildChoices(rng, answer, [
          // Making each digit up to 10 (37 → 73) is the classic slip.
          [answer + 10, 'bond-confusion'],
          [answer + 1, 'off-by-one'],
          [answer - 1, 'off-by-one'],
        ], { min: 1, max: 99 }),
        answer,
        hints: [`Jump from ${a} to the next ten, ${nextTen}.`, `That's ${nextTen - a}. Now jump from ${nextTen} to 100.`],
        hintVisuals: [
          { kind: 'numberLine', from: 0, to: 100, step: 10, marked: a, jumps: [{ from: a, to: nextTen, label: `+${nextTen - a}` }] },
          {
            kind: 'numberLine',
            from: 0,
            to: 100,
            step: 10,
            marked: a,
            jumps: [
              { from: a, to: nextTen, label: `+${nextTen - a}` },
              { from: nextTen, to: 100, label: `+${100 - nextTen}` },
            ],
          },
          {
            kind: 'numberLine',
            from: 0,
            to: 100,
            step: 10,
            marked: a,
            jumps: [
              { from: a, to: nextTen, label: `+${nextTen - a}` },
              { from: nextTen, to: 100, label: `+${100 - nextTen}` },
            ],
            landing: 100,
            caption: `${nextTen - a} + ${100 - nextTen} = ${answer}`,
          },
        ],
        walkthrough: `${a} to ${nextTen} is ${nextTen - a}. ${nextTen} to 100 is ${100 - nextTen}. ${nextTen - a} and ${100 - nextTen} make ${answer}!`,
        numbersUsed: [a],
      };
    },
  },
];

export const templatesForSkill = (skillId: string) => TEMPLATES.filter((t) => t.skillId === skillId);
