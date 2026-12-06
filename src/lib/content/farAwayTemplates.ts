import { buildChoices, randInt, shuffle } from './choices';
import { scoreCode } from './format';
import type { MistakeTag, PatternPiece, QuestionTemplate, Rng, ShapeName, Visual } from './types';
import { fadeFirst, frame, frames, numberCounters } from './visualBuilders';

/**
 * Questions for the Far Away Worlds: Minus Glacier, Measure Jungle, Tally Dunes, Pattern Reef,
 * Share Volcano, Candy Doubles, Compass Clouds and Shape Space. Same rules as templates.ts:
 * fixed wording with numbers slotted in, drafts until a primary teacher signs them off.
 */

const pick = <T,>(rng: Rng, items: readonly T[]) => items[Math.floor(rng() * items.length)];
const none = (caption?: string): Visual => ({ kind: 'none', caption });
const steps = (from: number, count: number, step: number) => Array.from({ length: count }, (_, i) => from + i * step);
const list = (ns: (number | string)[]) => (ns.length < 2 ? ns.join('') : `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`);
/** `count` different whole numbers from lo to hi. */
function distinct(rng: Rng, count: number, lo: number, hi: number) {
  return shuffle(rng, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, count);
}
const full = (n: number) => ({ answer: scoreCode(n, n), choices: [] as number[], mistakeFor: {} as Record<number, MistakeTag> });
/** Answer tiles for word answers: `answer` and the wrong ones are positions in the labels list. */
const labelChoices = (rng: Rng, answer: number, wrongs: [number, MistakeTag][], count: number) =>
  buildChoices(rng, answer, wrongs, { min: 0, max: count - 1, order: 'shuffled' });
/** A picture on each answer tile, for children who can't read the word yet. */
const iconTiles = (choices: number[], icons: readonly string[]) =>
  Object.fromEntries(choices.map((c) => [c, { kind: 'line-up', items: [icons[c]], bare: true } as Visual]));

// ───────────── Minus Glacier: take away ─────────────

function takeAway(id: string, difficulty: 1 | 2, keypad: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'mg-take-10',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const t = randInt(rng, 4, 10);
      const k = randInt(rng, 1, t - 1);
      const ans = t - k;
      const start = frame([{ colour: 'blue', count: t }]);
      return {
        prompt: keypad ? `${t} − ${k} = ? Type it in.` : `${t} − ${k} = ?`,
        speech: keypad
          ? `Monty made ${t} snowballs. He threw ${k}. How many are left? Type it in.`
          : `There are ${t} snowballs. Take away ${k}. How many are left?`,
        ...(keypad ? { interaction: { kind: 'keypad' as const } } : {}),
        visual: frames([start]),
        ...buildChoices(rng, ans, [[t + k, 'added-instead-of-subtracted'], [ans + 1, 'counted-back-wrong'], [k, 'guess']], { min: 0 }),
        answer: ans,
        hints: [`Start with ${t}. Cover up ${k} of them.`, 'Now count the ones that are left.'],
        hintVisuals: [
          frames([fadeFirst(start, 'blue', k)], `${t} take away ${k}`),
          frames([numberCounters(fadeFirst(start, 'blue', k), 'blue', 1)]),
          frames([numberCounters(fadeFirst(start, 'blue', k), 'blue', 1)], `${t} − ${k} = ${ans}`),
        ],
        walkthrough: `Start with ${t}. Take away ${k}. Count what is left: there are ${ans}. ${t} take away ${k} is ${ans}!`,
        numbersUsed: [t, k],
      };
    },
  };
}

function subtractCrossing(id: string, difficulty: 2 | 3, keypad: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'mg-sub-2digit',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const tens = randInt(rng, 2, 9);
      const ones = randInt(rng, 1, 7);
      const a = tens * 10 + ones;
      const k = randInt(rng, ones + 1, 9);
      const ans = a - k;
      const down = tens * 10;
      const line = { kind: 'numberLine' as const, from: ans - 1, to: a + 1, step: 1 };
      // The classic slip: taking the smaller ones digit from the bigger (43 − 6 → 43).
      const flipped = down + (k - ones);
      return {
        prompt: `${a} − ${k} = ?`,
        speech: keypad ? `What is ${a} take away ${k}? Type it in.` : `What is ${a} take away ${k}?`,
        ...(keypad ? { interaction: { kind: 'keypad' as const } } : {}),
        visual: none(),
        ...buildChoices(rng, ans, [[flipped, 'place-value-confusion'], [ans + 10, 'place-value-confusion'], [ans + 1, 'counted-back-wrong']], { min: 0 }),
        answer: ans,
        hints: [`First take away ${ones} to get back to ${down}.`, `You still need to take away ${k - ones} more.`],
        hintVisuals: [
          { ...line, marked: a, jumps: [{ from: a, to: down, label: `−${ones}` }], caption: `${a} − ${ones} = ${down}` },
          { ...line, marked: a, jumps: [{ from: a, to: down, label: `−${ones}` }, { from: down, to: ans, label: `−${k - ones}` }] },
          { ...line, marked: a, jumps: [{ from: a, to: down, label: `−${ones}` }, { from: down, to: ans, label: `−${k - ones}` }], landing: ans, caption: `${a} − ${k} = ${ans}` },
        ],
        walkthrough: `Take ${ones} from ${a} to get ${down}. Then take ${k - ones} more to land on ${ans}. So ${a} take away ${k} is ${ans}!`,
        numbersUsed: [a, k],
      };
    },
  };
}

const minusGlacier: QuestionTemplate[] = [
  takeAway('mg-take-10.frame', 1, false),
  takeAway('mg-take-10.keypad', 2, true),
  {
    id: 'mg-count-back.line',
    skillId: 'mg-count-back',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 11, 20);
      const b = randInt(rng, 2, 6);
      const ans = a - b;
      const line = { kind: 'numberLine' as const, from: a - 10, to: a, step: 1 };
      const back = Array.from({ length: b }, (_, i) => ({ from: a - i, to: a - i - 1 }));
      return {
        prompt: `${a} − ${b} = ?`,
        speech: `What is ${a} take away ${b}? Count back on the number line.`,
        visual: { ...line, marked: a },
        ...buildChoices(rng, ans, [[ans + 1, 'counted-back-wrong'], [a + b, 'added-instead-of-subtracted'], [ans - 1, 'off-by-one']], { min: 0 }),
        answer: ans,
        hints: [`Put your finger on ${a}.`, `Now jump back ${b} times, one jump for each.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: back.slice(0, 1), caption: 'Jump back 1' },
          { ...line, marked: a, jumps: back, landing: ans, caption: `${a} − ${b} = ${ans}` },
        ],
        walkthrough: `Start on ${a} and count back ${b}: ${list(steps(a - 1, b, -1))}. You land on ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'mg-difference.towers',
    skillId: 'mg-difference',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      // Pick the difference first, so every difference from 2 to 10 comes up as often.
      const d = randInt(rng, 2, 10);
      const a = randInt(rng, 2, Math.min(8, 12 - d));
      const b = a + d;
      const columns = [
        { label: 'Red', value: a },
        { label: 'Blue', value: b },
      ];
      return {
        prompt: 'What is the difference between the towers?',
        speech: `The red tower has ${a} bricks. The blue tower has ${b}. What is the difference?`,
        visual: { kind: 'blockGraph', columns },
        ...buildChoices(rng, d, [[a + b, 'added-instead-of-subtracted'], [b, 'gave-the-whole-amount'], [d + 1, 'off-by-one']], { min: 0 }),
        answer: d,
        hints: ['Look at the blue bricks that stick up above the red tower.', 'Count just those bricks.'],
        hintVisuals: [
          { kind: 'blockGraph', columns, extraAbove: { column: 1, from: a } },
          { kind: 'blockGraph', columns, extraAbove: { column: 1, from: a }, caption: `From ${a} up to ${b}` },
          { kind: 'blockGraph', columns, extraAbove: { column: 1, from: a }, caption: `${b} − ${a} = ${d}` },
        ],
        walkthrough: `The towers match up to ${a}. The blue tower has ${d} more bricks. The difference is ${d}!`,
        numbersUsed: [a, b],
      };
    },
  },
  {
    id: 'mg-difference.line',
    skillId: 'mg-difference',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 12, 40);
      const d = randInt(rng, 3, 9);
      const b = a + d;
      const line = { kind: 'numberLine' as const, from: a - 1, to: b + 1, step: 1 };
      return {
        prompt: `What is the difference between ${a} and ${b}?`,
        speech: `What is the difference between ${a} and ${b}? Type it in.`,
        interaction: { kind: 'keypad' },
        visual: { ...line, marked: a },
        ...buildChoices(rng, d, [[a + b, 'added-instead-of-subtracted'], [d + 1, 'off-by-one'], [b, 'gave-the-whole-amount']], { min: 0 }),
        answer: d,
        hints: [`Start at ${a}, the smaller number.`, `Count on until you reach ${b}.`],
        hintVisuals: [
          { ...line, marked: a, caption: `Start at ${a}` },
          { ...line, marked: a, jumps: [{ from: a, to: a + 1, label: '+1' }], caption: `Count on to ${b}` },
          { ...line, marked: a, jumps: [{ from: a, to: b, label: `+${d}` }], landing: b, caption: `${b} − ${a} = ${d}` },
        ],
        walkthrough: `Count on from ${a} to ${b}: ${list(steps(a + 1, d, 1))}. That's ${d} jumps, so the difference is ${d}!`,
        numbersUsed: [a, b],
      };
    },
  },
  subtractCrossing('mg-sub-2digit.tiles', 2, false),
  subtractCrossing('mg-sub-2digit.keypad', 3, true),
];

// ───────────── Measure Jungle: length and height ─────────────

const JUNGLE = ['giraffe', 'elephant', 'monkey', 'flamingo', 'penguin', 'lion'] as const;
const JUNGLE_ICONS = ['🦒', '🐘', '🐒', '🦩', '🐧', '🦁'];
const ITEMS = ['pencil', 'worm', 'crayon', 'ribbon'] as const;

function ruler(id: string, difficulty: 1 | 2, keypad: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'mj-ruler',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const length = randInt(rng, 2, 12);
      const item = pick(rng, ITEMS);
      const v = { kind: 'ruler' as const, length, item };
      return {
        prompt: `How long is the ${item}?`,
        speech: keypad ? `How long is the ${item}? Type the number of centimetres.` : `How long is the ${item}? Use the ruler.`,
        ...(keypad ? { interaction: { kind: 'keypad' as const, unit: 'cm' } } : {}),
        visual: v,
        ...buildChoices(rng, length, [[length + 1, 'measured-from-one'], [length - 1, 'off-by-one']], { min: 1 }),
        answer: length,
        hints: [`The ${item} starts at 0 on the ruler.`, `Look where the other end of the ${item} is.`],
        hintVisuals: [
          { ...v, caption: 'Start at 0' },
          { ...v, countAlong: true },
          { ...v, countAlong: true, caption: `${length} cm` },
        ],
        walkthrough: `The ${item} starts at 0 and ends at ${length}. It is ${length} centimetres long!`,
        numbersUsed: [length],
      };
    },
  };
}

const measureJungle: QuestionTemplate[] = [
  {
    id: 'mj-taller.tallest',
    skillId: 'mj-taller',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: JUNGLE,
    generate: (rng) => {
      const who = distinct(rng, 3, 0, JUNGLE.length - 1);
      const sizes = distinct(rng, 3, 3, 10);
      const tallest = rng() < 0.6;
      const best = sizes.indexOf(tallest ? Math.max(...sizes) : Math.min(...sizes));
      const worst = sizes.indexOf(tallest ? Math.min(...sizes) : Math.max(...sizes));
      const middle = [0, 1, 2].find((i) => i !== best && i !== worst)!;
      const word = tallest ? 'tallest' : 'shortest';
      const bars = who.map((w, i) => ({ icon: JUNGLE_ICONS[w], value: sizes[i] }));
      const ans = who[best];
      return {
        prompt: `Which animal is the ${word}?`,
        speech: `Which animal is the ${word}?`,
        visual: { kind: 'heights', bars },
        ...((c) => ({ ...c, tileVisuals: iconTiles(c.choices, JUNGLE_ICONS) }))(labelChoices(rng, ans, [[who[worst], 'taller-and-shorter-mixed-up'], [who[middle], 'guess']], JUNGLE.length)),
        answer: ans,
        hints: ['Look at the tops of their heads.', tallest ? 'The tallest one reaches up highest.' : 'The shortest one stays lowest.'],
        hintVisuals: [
          { kind: 'heights', bars, showValues: true },
          { kind: 'heights', bars, showValues: true, highlight: best },
          { kind: 'heights', bars, showValues: true, highlight: best, caption: `The ${JUNGLE[ans]}` },
        ],
        walkthrough: `Look at the tops. The ${JUNGLE[ans]} is the ${word}!`,
        numbersUsed: sizes,
      };
    },
  },
  ruler('mj-ruler.tiles', 1, false),
  ruler('mj-ruler.keypad', 2, true),
  {
    id: 'mj-order.lengths',
    skillId: 'mj-order',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const ns = distinct(rng, 4, 2, 40);
      const longestFirst = rng() < 0.4;
      const sorted = [...ns].sort((a, b) => (longestFirst ? b - a : a - b));
      return {
        prompt: longestFirst ? 'Put them in order, longest first.' : 'Put them in order, shortest first.',
        speech: longestFirst ? 'Put the ribbons in order. Longest first.' : 'Put the ribbons in order. Shortest first.',
        interaction: { kind: 'order', items: ns.map((n) => ({ label: `${n} cm`, value: n })), largestFirst: longestFirst, mistake: 'taller-and-shorter-mixed-up' },
        visual: none(),
        ...full(4),
        hints: [longestFirst ? 'Find the biggest number first.' : 'Find the smallest number first.', 'Look at the tens first, then the ones.'],
        hintVisuals: [none('Look at the tens first'), none(longestFirst ? 'Biggest first' : 'Smallest first'), none(sorted.map((n) => `${n} cm`).join(', '))],
        walkthrough: `In order: ${list(sorted.map((n) => `${n} centimetres`))}.`,
        numbersUsed: ns,
      };
    },
  },
  {
    id: 'mj-order.longest',
    skillId: 'mj-order',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const t = randInt(rng, 2, 8);
      const o = randInt(rng, t + 1, 9);
      // Two lengths with the same digits, so the tens really matter.
      const big = o * 10 + t;
      const small = t * 10 + o;
      const other = randInt(rng, 11, small - 1);
      const lengths = shuffle(rng, [big, small, other]);
      return {
        prompt: `Which is longest? ${lengths.map((n) => `${n} cm`).join(', ')}`,
        speech: `Which ribbon is the longest? ${list(lengths.map((n) => `${n} centimetres`))}.`,
        visual: none(lengths.map((n) => `${n} cm`).join('   ')),
        ...buildChoices(rng, big, [[small, 'reversed-digits'], [other, 'taller-and-shorter-mixed-up']], { min: 1 }),
        answer: big,
        hints: ['Look at the tens digit of each one first.', `${o} tens is more than ${t} tens.`],
        hintVisuals: [none('Tens first'), none(`${big} has ${o} tens`), none(`${big} cm is the longest`)],
        walkthrough: `${big} has ${o} tens. That's more tens than the others, so ${big} centimetres is the longest!`,
        numbersUsed: lengths,
      };
    },
  },
  {
    id: 'mj-metres.keypad',
    skillId: 'mj-metres',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const m = randInt(rng, 1, 3);
      const cm = randInt(rng, 1, 19) * 5;
      const total = m * 100 + cm;
      return {
        prompt: `${m} m ${cm} cm = ? cm`,
        speech: `How many centimetres is ${m} ${m === 1 ? 'metre' : 'metres'} and ${cm} centimetres? Type it in.`,
        interaction: { kind: 'keypad', unit: 'cm' },
        visual: none('1 m = 100 cm'),
        ...buildChoices(rng, total, [[m * 10 + cm, 'place-value-confusion'], [m + cm, 'place-value-confusion'], [total + 100, 'place-value-confusion']], { min: 0 }),
        answer: total,
        hints: ['1 metre is 100 centimetres.', `So ${m} ${m === 1 ? 'metre is' : 'metres are'} ${m * 100} centimetres. Add on ${cm}.`],
        hintVisuals: [none('1 m = 100 cm'), none(`${m} m = ${m * 100} cm`), none(`${m * 100} + ${cm} = ${total}`)],
        walkthrough: `${m} ${m === 1 ? 'metre is' : 'metres are'} ${m * 100} centimetres. Add ${cm} more to make ${total} centimetres!`,
        numbersUsed: [m, cm],
      };
    },
  },
];

// ───────────── Tally Dunes: charts and tallies ─────────────

const FRUITS = ['apples', 'bananas', 'pears', 'oranges', 'grapes', 'cherries'] as const;
const SEA_ANIMALS = ['crabs', 'fish', 'shells', 'starfish', 'turtles'];

function tally(id: string, difficulty: 1 | 2, keypad: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'td-tally',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const n = randInt(rng, keypad ? 9 : 6, keypad ? 23 : 17);
      const gates = Math.floor(n / 5);
      const rest = n % 5;
      return {
        prompt: 'How many tally marks?',
        speech: keypad ? 'How many camels did Monty count? Type the number.' : 'How many camels did Monty count?',
        ...(keypad ? { interaction: { kind: 'keypad' as const } } : {}),
        visual: { kind: 'tally', count: n },
        ...buildChoices(rng, n, [[gates * 4 + rest, 'misread-the-chart'], [n + 1, 'off-by-one'], [n - 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: ['Each gate is 5: four lines and one across.', `Count the gates in fives, then count on the ${rest === 1 ? 'last line' : 'other lines'}.`],
        hintVisuals: [
          { kind: 'tally', count: n, caption: 'Each gate is 5' },
          { kind: 'tally', count: n, countOn: true },
          { kind: 'tally', count: n, countOn: true, caption: `${n}` },
        ],
        walkthrough: `${gates === 1 ? 'One gate is 5' : `Count the gates in fives: ${list(steps(5, gates, 5))}`}.${rest ? ` Then count on ${rest}.` : ''} There are ${n}!`,
        numbersUsed: [n],
      };
    },
  };
}

function fruitRows(rng: Rng, rows: number, lo: number, hi: number, per = 1) {
  const fruit = distinct(rng, rows, 0, FRUITS.length - 1);
  const counts = distinct(rng, rows, lo, hi).map((c) => c * per);
  return { fruit, counts, chart: fruit.map((f, i) => ({ label: FRUITS[f], count: counts[i] })) };
}

const tallyDunes: QuestionTemplate[] = [
  tally('td-tally.tiles', 1, false),
  tally('td-tally.keypad', 2, true),
  {
    id: 'td-pictogram.most',
    skillId: 'td-pictogram',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: FRUITS,
    generate: (rng) => {
      const { fruit, counts, chart } = fruitRows(rng, 3, 1, 8);
      const most = rng() < 0.6;
      const best = counts.indexOf(most ? Math.max(...counts) : Math.min(...counts));
      const worst = counts.indexOf(most ? Math.min(...counts) : Math.max(...counts));
      const ans = fruit[best];
      const word = most ? 'the most' : 'the fewest';
      return {
        prompt: `Which fruit got ${word} votes?`,
        speech: `Each smiley is one child's vote. Which fruit got ${word} votes?`,
        visual: { kind: 'pictogram', icon: '🙂', rows: chart },
        ...labelChoices(rng, ans, [[fruit[worst], 'misread-the-chart']], FRUITS.length),
        answer: ans,
        hints: ['Look at how long each row is.', most ? 'The row with the most smileys wins.' : 'Find the row with the fewest smileys.'],
        hintVisuals: [
          { kind: 'pictogram', icon: '🙂', rows: chart, countAlong: [0, 1, 2] },
          { kind: 'pictogram', icon: '🙂', rows: chart, countAlong: [0, 1, 2], highlight: [best] },
          { kind: 'pictogram', icon: '🙂', rows: chart, highlight: [best], caption: `${FRUITS[ans]}: ${counts[best]}` },
        ],
        walkthrough: `${FRUITS[ans]} has ${counts[best]} ${counts[best] === 1 ? 'smiley' : 'smileys'}. So ${FRUITS[ans]} got ${word} votes!`,
        numbersUsed: counts,
      };
    },
  },
  {
    id: 'td-pictogram.how-many',
    skillId: 'td-pictogram',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const { counts, chart } = fruitRows(rng, 4, 2, 9);
      const row = randInt(rng, 0, 3);
      const ans = counts[row];
      return {
        prompt: `How many children chose ${chart[row].label}?`,
        speech: `Each smiley is one child. How many children chose ${chart[row].label}?`,
        visual: { kind: 'pictogram', icon: '🙂', rows: chart },
        ...buildChoices(rng, ans, [...counts.filter((_, i) => i !== row).map((c) => [c, 'misread-the-chart'] as [number, MistakeTag]), [ans + 1, 'off-by-one']], { min: 1 }),
        answer: ans,
        hints: [`Find the ${chart[row].label} row.`, 'Count the smileys in that row.'],
        hintVisuals: [
          { kind: 'pictogram', icon: '🙂', rows: chart, highlight: [row] },
          { kind: 'pictogram', icon: '🙂', rows: chart, highlight: [row], countAlong: [row] },
          { kind: 'pictogram', icon: '🙂', rows: chart, highlight: [row], countAlong: [row], caption: `${ans}` },
        ],
        walkthrough: `The ${chart[row].label} row has ${ans} smileys, so ${ans} children chose ${chart[row].label}!`,
        numbersUsed: counts,
      };
    },
  },
  ...[false, true].map(
    (keypad): QuestionTemplate => ({
      id: keypad ? 'td-block-graph.keypad' : 'td-block-graph.more',
      skillId: 'td-block-graph',
      difficulty: keypad ? 3 : 2,
      approvedBy: null,
      generate: (rng) => {
        const names = distinct(rng, 3, 0, SEA_ANIMALS.length - 1).map((i) => SEA_ANIMALS[i]);
        const values = distinct(rng, 3, 2, 10);
        const [hi, lo] = shuffle(rng, [0, 1, 2]).slice(0, 2).sort((x, y) => values[y] - values[x]);
        const d = values[hi] - values[lo];
        const columns = names.map((label, i) => ({ label, value: values[i] }));
        return {
          prompt: `How many more ${names[hi]} than ${names[lo]}?`,
          speech: `Monty counted things on the beach. How many more ${names[hi]} than ${names[lo]} did he find?${keypad ? ' Type it in.' : ''}`,
          ...(keypad ? { interaction: { kind: 'keypad' as const } } : {}),
          visual: { kind: 'blockGraph', columns },
          ...buildChoices(rng, d, [[values[hi] + values[lo], 'added-instead-of-subtracted'], [values[hi], 'gave-the-whole-amount'], [d + 1, 'off-by-one']], { min: 0 }),
          answer: d,
          hints: [`There are ${values[hi]} ${names[hi]} and ${values[lo]} ${names[lo]}.`, `Count the ${names[hi]} blocks above the top of the ${names[lo]} column.`],
          hintVisuals: [
            { kind: 'blockGraph', columns, highlight: [hi, lo], countAlong: [hi, lo] },
            { kind: 'blockGraph', columns, highlight: [hi, lo], extraAbove: { column: hi, from: values[lo] } },
            { kind: 'blockGraph', columns, highlight: [hi, lo], extraAbove: { column: hi, from: values[lo] }, caption: `${values[hi]} − ${values[lo]} = ${d}` },
          ],
          walkthrough: `${values[hi]} take away ${values[lo]} is ${d}. There are ${d} more ${names[hi]}!`,
          numbersUsed: values,
        };
      },
    }),
  ),
  {
    id: 'td-key.pictogram',
    skillId: 'td-key',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const { counts, chart } = fruitRows(rng, 3, 1, 8, 2);
      const row = randInt(rng, 0, 2);
      const ans = counts[row];
      const pics = ans / 2;
      return {
        prompt: `How many children chose ${chart[row].label}?`,
        speech: `Look at the key: each smiley means 2 children. How many children chose ${chart[row].label}?`,
        visual: { kind: 'pictogram', icon: '🙂', rows: chart, per: 2 },
        ...buildChoices(rng, ans, [[pics, 'missed-the-key'], [ans + 2, 'off-by-one'], [ans - 2, 'off-by-one']], { min: 1 }),
        answer: ans,
        hints: [`Find the ${chart[row].label} row. Each smiley is 2.`, 'Count in twos along the row.'],
        hintVisuals: [
          { kind: 'pictogram', icon: '🙂', rows: chart, per: 2, highlight: [row] },
          { kind: 'pictogram', icon: '🙂', rows: chart, per: 2, highlight: [row], countAlong: [row] },
          { kind: 'pictogram', icon: '🙂', rows: chart, per: 2, highlight: [row], countAlong: [row], caption: `${pics} × 2 = ${ans}` },
        ],
        walkthrough: `There ${pics === 1 ? 'is 1 smiley' : `are ${pics} smileys`}, and each is 2. Count in twos: ${list(steps(2, pics, 2))}. That's ${ans} children!`,
        numbersUsed: counts,
      };
    },
  },
];

// ───────────── Pattern Reef: patterns, steps, odd and even ─────────────

const PIECE_SHAPES = ['circle', 'square', 'triangle', 'star'] as const;
const PIECE_COLOURS = ['red', 'blue', 'yellow', 'green'] as const;
/** A pattern piece's number: colour × 4 + shape, so "red circle" is 0. */
const PIECES = PIECE_COLOURS.flatMap((c) => PIECE_SHAPES.map((s) => `${c} ${s}`));
const pieceOf = (n: number): PatternPiece => ({ colour: PIECE_COLOURS[Math.floor(n / 4)], shape: PIECE_SHAPES[n % 4] });

const patternReef: QuestionTemplate[] = [
  {
    id: 'pr-shape-pattern.next',
    skillId: 'pr-shape-pattern',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: PIECES,
    generate: (rng) => {
      const kinds = distinct(rng, 3, 0, PIECES.length - 1);
      // ABAB, ABCABC or AAB repeats.
      const unit = pick(rng, [[kinds[0], kinds[1]], [kinds[0], kinds[1], kinds[2]], [kinds[0], kinds[0], kinds[1]]]);
      const shown = unit.length === 2 ? 5 : 7;
      const seq = Array.from({ length: shown + 1 }, (_, i) => unit[i % unit.length]);
      const ans = seq[shown];
      const items = [...seq.slice(0, shown).map(pieceOf), null];
      const wrongs = [...new Set(unit.filter((u) => u !== ans))].map((u) => [u, 'wrong-step'] as [number, MistakeTag]);
      const choices = labelChoices(rng, ans, wrongs, PIECES.length);
      return {
        prompt: 'What comes next?',
        speech: 'Look at the pattern. What comes next?',
        visual: { kind: 'pattern', items },
        ...choices,
        tileVisuals: Object.fromEntries(choices.choices.map((c) => [c, { kind: 'pattern', items: [pieceOf(c)] } as Visual])),
        answer: ans,
        hints: ['Say the pattern out loud as you point.', `It repeats every ${unit.length}.`],
        hintVisuals: [
          { kind: 'pattern', items },
          { kind: 'pattern', items, groupEvery: unit.length },
          { kind: 'pattern', items: seq.map(pieceOf), groupEvery: unit.length },
        ],
        walkthrough: `The pattern goes ${list(unit.map((u) => PIECES[u]))}, then starts again. Next comes a ${PIECES[ans]}!`,
        numbersUsed: unit,
      };
    },
  },
  {
    id: 'pr-count-2-5-10.next',
    skillId: 'pr-count-2-5-10',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const step = pick(rng, [2, 5, 10]);
      const start = step * randInt(rng, 0, 5);
      const shown = steps(start, 4, step);
      const ans = start + 4 * step;
      const last = shown[3];
      const line = { kind: 'numberLine' as const, from: start, to: start + 5 * step, step };
      const other = step === 2 ? 5 : 2;
      return {
        prompt: `${shown.join(', ')}, ?`,
        speech: `Count in ${step}s: ${shown.join(', ')}. What comes next?`,
        visual: { ...line, hidden: ans },
        ...buildChoices(rng, ans, [[last + 1, 'wrong-step'], [last + other, 'wrong-step'], [ans + step, 'wrong-step']], { min: 0 }),
        answer: ans,
        hints: [`Each number is ${step} more than the one before.`, `What is ${step} more than ${last}?`],
        hintVisuals: [
          { ...line, hidden: ans, jumps: [{ from: start, to: start + step, label: `+${step}` }] },
          { ...line, hidden: ans, marked: last, jumps: [{ from: last, to: ans, label: `+${step}` }] },
          { ...line, marked: last, jumps: [{ from: last, to: ans, label: `+${step}` }], landing: ans },
        ],
        walkthrough: `We are counting in ${step}s. ${step} more than ${last} is ${ans}!`,
        numbersUsed: shown,
      };
    },
  },
  {
    id: 'pr-odd-even.which',
    skillId: 'pr-odd-even',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const even = rng() < 0.5;
      const want = (n: number) => (n % 2 === 0) === even;
      const pool = Array.from({ length: 49 }, (_, i) => i + 2);
      const ans = pick(rng, pool.filter(want));
      const others = shuffle(rng, pool.filter((n) => !want(n))).slice(0, 3);
      const word = even ? 'even' : 'odd';
      return {
        prompt: `Which number is ${word}?`,
        speech: `Which number is ${word}?`,
        visual: none(),
        ...buildChoices(rng, ans, others.map((n) => [n, 'odd-and-even-mixed-up'] as [number, MistakeTag])),
        answer: ans,
        hints: ['Look at the last digit of each number.', 'Even numbers end in 0, 2, 4, 6 or 8.'],
        hintVisuals: [none('Look at the ones digit'), none('Even: 0, 2, 4, 6, 8   Odd: 1, 3, 5, 7, 9'), none(`${ans} ends in ${ans % 10}, so it is ${word}`)],
        walkthrough: `${ans} ends in ${ans % 10}, so ${ans} is ${word}!`,
        numbersUsed: [ans, ...others],
      };
    },
  },
  {
    id: 'pr-odd-even.sort',
    skillId: 'pr-odd-even',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const odds = distinct(rng, 3, 0, 19).map((k) => 2 * k + 1);
      const evens = distinct(rng, 3, 1, 20).map((k) => 2 * k);
      const ns = shuffle(rng, [...odds, ...evens]);
      return {
        prompt: 'Sort the numbers: odd or even?',
        speech: 'Put each number in the odd box or the even box.',
        interaction: { kind: 'sort', bins: ['Odd', 'Even'], items: ns.map((n) => ({ label: String(n), bin: (n % 2 === 0 ? 1 : 0) as 0 | 1 })), mistake: 'odd-and-even-mixed-up' },
        visual: none(),
        ...full(6),
        hints: ['Look at the last digit of each number.', 'Even numbers end in 0, 2, 4, 6 or 8.'],
        hintVisuals: [none('Look at the ones digit'), none('Even: 0, 2, 4, 6, 8'), none('Odd: 1, 3, 5, 7, 9')],
        walkthrough: `The even numbers are ${list(ns.filter((n) => n % 2 === 0))}. The rest are odd.`,
        numbersUsed: ns,
      };
    },
  },
  {
    id: 'pr-count-big-steps.missing',
    skillId: 'pr-count-big-steps',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const step = pick(rng, [4, 8, 50, 100]);
      const start = step * randInt(rng, 0, step >= 50 ? 4 : 6);
      const seq = steps(start, 5, step);
      const gap = randInt(rng, 1, 3);
      const ans = seq[gap];
      const line = { kind: 'numberLine' as const, from: start, to: seq[4], step };
      return {
        prompt: seq.map((n, i) => (i === gap ? '?' : n)).join(', '),
        speech: `Count in ${step}s. Which number is missing? Type it in.`,
        interaction: { kind: 'keypad' },
        visual: { ...line, hidden: ans },
        ...buildChoices(rng, ans, [[seq[gap - 1] + 1, 'wrong-step'], [ans + step, 'wrong-step'], [ans - step / 2, 'wrong-step']], { min: 0 }),
        answer: ans,
        hints: [`Each number is ${step} more than the one before.`, `What is ${step} more than ${seq[gap - 1]}?`],
        hintVisuals: [
          { ...line, hidden: ans, jumps: [{ from: start, to: seq[1], label: `+${step}` }] },
          { ...line, hidden: ans, marked: seq[gap - 1], jumps: [{ from: seq[gap - 1], to: ans, label: `+${step}` }] },
          { ...line, marked: seq[gap - 1], jumps: [{ from: seq[gap - 1], to: ans, label: `+${step}` }], landing: ans },
        ],
        walkthrough: `We are counting in ${step}s. ${step} more than ${seq[gap - 1]} is ${ans}!`,
        numbersUsed: seq,
      };
    },
  },
];

// ───────────── Share Volcano: sharing and grouping ─────────────

function divide(id: string, skillId: string, difficulty: 2 | 3, divisors: number[]): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const d = pick(rng, divisors);
      const q = randInt(rng, 2, Math.min(12, Math.floor(60 / d)));
      const total = d * q;
      return {
        prompt: `${total} ÷ ${d} = ?`,
        speech: `What is ${total} shared by ${d}? Type it in.`,
        interaction: { kind: 'keypad' },
        visual: none(),
        ...buildChoices(rng, q, [[total - d, 'added-instead-of-subtracted'], [q + 1, 'wrong-times-table-fact'], [q - 1, 'wrong-times-table-fact']], { min: 1 }),
        answer: q,
        hints: [`How many ${d}s make ${total}?`, `Count in ${d}s until you get to ${total}.`],
        hintVisuals: [
          { kind: 'groups', groups: q, size: d, countOn: 1 },
          { kind: 'groups', groups: q, size: d, countOn: Math.ceil(q / 2) },
          { kind: 'groups', groups: q, size: d, countOn: q, caption: `${q} groups of ${d}` },
        ],
        walkthrough: `Count in ${d}s: ${list(steps(d, q, d))}. That's ${q} groups, so ${total} shared by ${d} is ${q}!`,
        numbersUsed: [total, d],
      };
    },
  };
}

const shareVolcano: QuestionTemplate[] = [
  {
    id: 'sv-share.friends',
    skillId: 'sv-share',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const p = randInt(rng, 2, 5);
      const each = randInt(rng, 2, 6);
      const total = p * each;
      return {
        prompt: `Share ${total} sweets between ${p} friends.`,
        speech: `Share ${total} sweets fairly between ${p} friends. How many does each friend get?`,
        visual: { kind: 'counters', count: total },
        ...buildChoices(rng, each, [[each + 1, 'shared-unequally'], [p, 'divided-by-wrong-number'], [total, 'gave-the-whole-amount']], { min: 1 }),
        answer: each,
        hints: [`Give one sweet to each of the ${p} friends, then go round again.`, 'Keep going until all the sweets are gone.'],
        hintVisuals: [
          { kind: 'groups', groups: p, size: each, highlightGroup: 0 },
          { kind: 'groups', groups: p, size: each },
          { kind: 'groups', groups: p, size: each, highlightGroup: 0, caption: `${each} each` },
        ],
        walkthrough: `Share them out one at a time. Each of the ${p} friends ends up with ${each}. ${total} shared between ${p} is ${each}!`,
        numbersUsed: [total, p],
      };
    },
  },
  {
    id: 'sv-groups.how-many',
    skillId: 'sv-groups',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const size = pick(rng, [2, 3, 5, 10]);
      const n = randInt(rng, 2, Math.min(8, Math.floor(40 / size)));
      const total = size * n;
      return {
        prompt: `How many groups of ${size} in ${total}?`,
        speech: `There are ${total} rocks. How many groups of ${size} can Monty make?`,
        visual: { kind: 'counters', count: total },
        ...buildChoices(rng, n, [[size, 'divided-by-wrong-number'], [n + 1, 'off-by-one'], [total - size, 'added-instead-of-subtracted']], { min: 1 }),
        answer: n,
        hints: [`Put the rocks into groups of ${size}.`, 'Now count the groups.'],
        hintVisuals: [
          { kind: 'groups', groups: n, size, countOn: 1 },
          { kind: 'groups', groups: n, size, countOn: n },
          { kind: 'groups', groups: n, size, countOn: n, caption: `${n} groups of ${size}` },
        ],
        walkthrough: `Make groups of ${size}: ${list(steps(size, n, size))}. That's ${n} groups!`,
        numbersUsed: [total, size],
      };
    },
  },
  divide('sv-divide-2-5-10.keypad', 'sv-divide-2-5-10', 2, [2, 5, 10]),
  divide('sv-divide-3-4-8.keypad', 'sv-divide-3-4-8', 3, [3, 4, 8]),
];

// ───────────── Candy Doubles: doubling and halving ─────────────

function doubles(id: string, skillId: string, difficulty: 1 | 2, lo: number, hi: number, keypad: boolean): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const n = randInt(rng, lo, hi);
      const ans = 2 * n;
      const pair = (blueLabel?: string, orangeLabel?: string) => [frame([{ colour: 'blue', count: n }], { label: blueLabel }), frame([{ colour: 'orange', count: n }], { label: orangeLabel })];
      return {
        prompt: `Double ${n} = ?`,
        speech: keypad ? `What is double ${n}? Type it in.` : `What is double ${n}?`,
        ...(keypad ? { interaction: { kind: 'keypad' as const } } : {}),
        visual: frames(pair()),
        ...buildChoices(rng, ans, [[n, 'gave-the-whole-amount'], [n + 2, 'added-instead-of-multiplied'], [ans + 1, 'off-by-one']], { min: 1 }),
        answer: ans,
        hints: ['Double means the same amount again.', `${n} and ${n} more.`],
        hintVisuals: [
          frames(pair(`${n}`, `${n}`)),
          frames([numberCounters(frame([{ colour: 'blue', count: n }]), 'blue', 1), frame([{ colour: 'orange', count: n }])], `${n} and ${n}`),
          frames([numberCounters(frame([{ colour: 'blue', count: n }]), 'blue', 1), numberCounters(frame([{ colour: 'orange', count: n }]), 'orange', n + 1)], `${n} + ${n} = ${ans}`),
        ],
        walkthrough: `Double ${n} is ${n} and ${n} more. ${n} add ${n} is ${ans}!`,
        numbersUsed: [n],
      };
    },
  };
}

const candyDoubles: QuestionTemplate[] = [
  doubles('cd-doubles-10.frames', 'cd-doubles-10', 1, 1, 5, false),
  doubles('cd-doubles-20.frames', 'cd-doubles-20', 1, 6, 10, false),
  doubles('cd-doubles-20.keypad', 'cd-doubles-20', 2, 6, 10, true),
  {
    id: 'cd-halves.sweets',
    skillId: 'cd-halves',
    difficulty: 1,
    approvedBy: null,
    generate: (rng) => {
      const half = randInt(rng, 1, 10);
      const t = half * 2;
      return {
        prompt: `Half of ${t} = ?`,
        speech: `Monty has ${t} sweets. He gives half to his friend. How many is half of ${t}?`,
        visual: { kind: 'counters', count: t },
        ...buildChoices(rng, half, [[t * 2, 'doubled-instead-of-halved'], [t, 'gave-the-whole-amount'], [half + 1, 'shared-unequally']], { min: 1 }),
        answer: half,
        hints: ['Half means 2 equal groups.', 'Share them into 2 groups, one at a time.'],
        hintVisuals: [
          { kind: 'groups', groups: 2, size: half, highlightGroup: 0 },
          { kind: 'groups', groups: 2, size: half },
          { kind: 'groups', groups: 2, size: half, highlightGroup: 0, caption: `Half of ${t} is ${half}` },
        ],
        walkthrough: `Share ${t} into 2 equal groups. Each group has ${half}. Half of ${t} is ${half}!`,
        numbersUsed: [t],
      };
    },
  },
  {
    id: 'cd-near-doubles.frames',
    skillId: 'cd-near-doubles',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const a = randInt(rng, 3, 9);
      const b = a + 1;
      const ans = a + b;
      const both = [frame([{ colour: 'blue', count: a }]), frame([{ colour: 'orange', count: b }])];
      return {
        prompt: `${a} + ${b} = ?`,
        speech: `What is ${a} add ${b}? Use a double to help. Type it in.`,
        interaction: { kind: 'keypad' },
        visual: frames(both),
        ...buildChoices(rng, ans, [[2 * a, 'off-by-one'], [2 * b, 'off-by-one'], [ans - 2, 'guess']], { min: 1 }),
        answer: ans,
        hints: [`${b} is just one more than ${a}.`, `Double ${a} is ${2 * a}. Now add 1 more.`],
        hintVisuals: [
          frames(both, `${b} = ${a} + 1`),
          frames(both, `Double ${a} = ${2 * a}`),
          frames(both, `${2 * a} + 1 = ${ans}`),
        ],
        walkthrough: `Double ${a} is ${2 * a}. ${b} is one more than ${a}, so add 1. ${a} add ${b} is ${ans}!`,
        numbersUsed: [a, b],
      };
    },
  },
];

// ───────────── Compass Clouds: position and direction ─────────────

const ANIMALS = ['cat', 'dog', 'rabbit', 'frog', 'duck', 'pig', 'bear', 'fox'] as const;
const ANIMAL_ICONS = ['🐱', '🐶', '🐰', '🐸', '🦆', '🐷', '🐻', '🦊'];
const ARROW_WAYS = ['up', 'right', 'down', 'left'] as const;
const COMPASS = ['north', 'east', 'south', 'west'] as const;
const TURNS = ['', 'quarter', 'half', 'three-quarter'] as const;
type Way = 0 | 1 | 2 | 3;
const turned = (dir: number, by: number, clockwise: boolean) => ((((dir + (clockwise ? by : -by)) % 4) + 4) % 4) as Way;

const compassClouds: QuestionTemplate[] = [
  {
    id: 'cp-left-right.next-to',
    skillId: 'cp-left-right',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: ANIMALS,
    generate: (rng) => {
      const row = distinct(rng, 5, 0, ANIMALS.length - 1);
      const i = randInt(rng, 1, 3);
      const side = rng() < 0.5 ? 'left' : 'right';
      const ans = row[side === 'left' ? i - 1 : i + 1];
      const wrong = row[side === 'left' ? i + 1 : i - 1];
      const items = row.map((a) => ANIMAL_ICONS[a]);
      const name = ANIMALS[row[i]];
      return {
        prompt: `Which animal is just to the ${side} of the ${name}?`,
        speech: `Which animal is just to the ${side} of the ${name}?`,
        visual: { kind: 'line-up', items },
        ...((c) => ({ ...c, tileVisuals: iconTiles(c.choices, ANIMAL_ICONS) }))(labelChoices(rng, ans, [[wrong, 'left-and-right-mixed-up'], [row[i], 'guess']], ANIMALS.length)),
        answer: ans,
        hints: [`Find the ${name} first.`, `Now look to the ${side}. Your ${side} hand is on that side.`],
        hintVisuals: [
          { kind: 'line-up', items, highlight: i },
          { kind: 'line-up', items, highlight: i, pointer: { from: i, side } },
          { kind: 'line-up', items, highlight: side === 'left' ? i - 1 : i + 1, pointer: { from: i, side }, caption: `The ${ANIMALS[ans]}` },
        ],
        walkthrough: `Find the ${name}. Just to the ${side} is the ${ANIMALS[ans]}!`,
        numbersUsed: [i],
      };
    },
  },
  {
    id: 'cp-turns.arrow',
    skillId: 'cp-turns',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: ARROW_WAYS,
    generate: (rng) => {
      const from = randInt(rng, 0, 3) as Way;
      const by = rng() < 0.6 ? 1 : 2;
      const ans = turned(from, by, true);
      const wrongWay = turned(from, by, false);
      const turn = `a ${TURNS[by]} turn`;
      return {
        prompt: `The arrow makes ${turn} clockwise. Which way does it point now?`,
        speech: `The arrow points ${ARROW_WAYS[from]}. It makes ${turn} clockwise, the way a clock's hands go. Which way does it point now?`,
        visual: { kind: 'arrow', dir: from },
        ...labelChoices(rng, ans, [...(wrongWay !== ans ? [[wrongWay, 'turned-the-wrong-way'] as [number, MistakeTag]] : []), [from, 'guess']], ARROW_WAYS.length),
        answer: ans,
        hints: [`Clockwise is the way a clock's hands go round.`, by === 1 ? 'A quarter turn moves the arrow round one step.' : 'A half turn makes the arrow point the opposite way.'],
        hintVisuals: [
          { kind: 'arrow', dir: from, caption: 'Clockwise ↻' },
          { kind: 'arrow', dir: turned(from, 1, true), from, clockwise: true },
          { kind: 'arrow', dir: ans, from, clockwise: true, caption: ARROW_WAYS[ans] },
        ],
        walkthrough: `It started pointing ${ARROW_WAYS[from]}. After ${turn} clockwise it points ${ARROW_WAYS[ans]}!`,
        numbersUsed: [from, by],
      };
    },
  },
  {
    id: 'cp-compass.turn',
    skillId: 'cp-compass',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'label',
    labels: COMPASS,
    generate: (rng) => {
      const from = randInt(rng, 0, 3) as Way;
      const by = randInt(rng, 1, 3);
      const clockwise = rng() < 0.6;
      const ans = turned(from, by, clockwise);
      const wrongWay = turned(from, by, !clockwise);
      const way = clockwise ? 'clockwise' : 'anticlockwise';
      const turn = `a ${TURNS[by]} turn`;
      return {
        prompt: `Monty faces ${COMPASS[from]}. He makes ${turn} ${way}. Which way is he facing now?`,
        speech: `Monty faces ${COMPASS[from]}. He makes ${turn} ${way}. Which way is he facing now?`,
        visual: { kind: 'arrow', dir: from, compass: true },
        ...labelChoices(rng, ans, [...(wrongWay !== ans ? [[wrongWay, 'turned-the-wrong-way'] as [number, MistakeTag]] : []), [from, 'guess']], COMPASS.length),
        answer: ans,
        hints: [clockwise ? 'Clockwise goes north, east, south, west.' : 'Anticlockwise goes north, west, south, east.', `${turn.charAt(0).toUpperCase()}${turn.slice(1)} is ${by} ${by === 1 ? 'step' : 'steps'} round.`],
        hintVisuals: [
          { kind: 'arrow', dir: from, compass: true, caption: clockwise ? 'Clockwise ↻' : 'Anticlockwise ↺' },
          { kind: 'arrow', dir: turned(from, 1, clockwise), from, clockwise, compass: true },
          { kind: 'arrow', dir: ans, from, clockwise, compass: true, caption: COMPASS[ans] },
        ],
        walkthrough: `Start facing ${COMPASS[from]} and turn ${by} ${by === 1 ? 'step' : 'steps'} ${way}. Monty is facing ${COMPASS[ans]}!`,
        numbersUsed: [from, by],
      };
    },
  },
];

// ───────────── Shape Space: 2D and 3D shapes ─────────────

const SHAPES_2D = ['circle', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon'] as const;
const SIDES: Partial<Record<ShapeName, number>> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
const LOOK_ALIKE_2D: Record<string, string> = { square: 'rectangle', rectangle: 'square', pentagon: 'hexagon', hexagon: 'pentagon', circle: 'square', triangle: 'square' };
const SHAPES_3D = ['cube', 'cuboid', 'sphere', 'cylinder', 'cone', 'pyramid'] as const;
const LOOK_ALIKE_3D: Record<string, string> = { cube: 'cuboid', cuboid: 'cube', sphere: 'cylinder', cylinder: 'cone', cone: 'pyramid', pyramid: 'cone' };
const SOLIDS: Record<string, { faces: number; corners: number; edges: number }> = {
  cube: { faces: 6, corners: 8, edges: 12 },
  cuboid: { faces: 6, corners: 8, edges: 12 },
  pyramid: { faces: 5, corners: 5, edges: 8 },
  prism: { faces: 5, corners: 6, edges: 9 },
};
const SOLID_NAMES: Record<string, string> = { cube: 'cube', cuboid: 'cuboid', pyramid: 'square-based pyramid', prism: 'triangular prism' };

function nameShape(id: string, skillId: string, names: readonly string[], lookAlike: Record<string, string>, describe: (s: string) => string): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: names,
    generate: (rng) => {
      const ans = randInt(rng, 0, names.length - 1);
      const shape = names[ans] as ShapeName;
      const twin = names.indexOf(lookAlike[shape]);
      return {
        prompt: 'What is this shape called?',
        speech: 'What is this shape called?',
        visual: { kind: 'shape', shape },
        ...labelChoices(rng, ans, [[twin, 'shape-names-mixed-up']], names.length),
        answer: ans,
        hints: ['Look at its sides and corners.', describe(shape)],
        hintVisuals: [
          { kind: 'shape', shape, marks: SIDES[shape] ? 'corners' : undefined },
          { kind: 'shape', shape, marks: SIDES[shape] ? 'sides' : SOLIDS[shape] ? 'faces' : undefined },
          { kind: 'shape', shape, caption: shape },
        ],
        walkthrough: `${describe(shape)} It's a ${shape}!`,
        numbersUsed: [ans],
      };
    },
  };
}

const describe2d = (s: string) => (s === 'circle' ? 'It is perfectly round, with no corners.' : s === 'square' ? 'It has 4 sides, all the same length.' : s === 'rectangle' ? 'It has 4 sides: 2 long and 2 short.' : `It has ${SIDES[s as ShapeName]} straight sides.`);
const describe3d = (s: string) =>
  ({
    cube: 'Every face is a square.',
    cuboid: 'It looks like a box, with some rectangle faces.',
    sphere: 'It is round all over, like a ball.',
    cylinder: 'It has two circle faces and a curved side, like a tin.',
    cone: 'It has one circle face and a point, like an ice cream cone.',
    pyramid: 'It has a square at the bottom and triangles meeting at a point.',
  })[s] ?? '';

const shapeSpace: QuestionTemplate[] = [
  nameShape('ss-2d-names.which', 'ss-2d-names', SHAPES_2D, LOOK_ALIKE_2D, describe2d),
  {
    id: 'ss-2d-names.match',
    skillId: 'ss-2d-names',
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'score',
    generate: (rng) => {
      const picked = distinct(rng, 3, 0, SHAPES_2D.length - 1).map((i) => SHAPES_2D[i]);
      const order = shuffle(rng, [0, 1, 2]);
      return {
        prompt: 'Match each shape to its name.',
        speech: 'Join each shape to its name.',
        interaction: {
          kind: 'match',
          pairs: picked.map((s) => [{ visual: { kind: 'shape', shape: s } }, { label: s }]),
          bottomOrder: order,
          mistake: 'shape-names-mixed-up',
        },
        visual: none(),
        ...full(3),
        hints: ['Count the sides of each shape.', 'A shape with no corners is a circle.'],
        hintVisuals: [none('Count the sides'), none(picked.map((s) => `${s}: ${SIDES[s] ?? 0} sides`).join(', ')), none(picked.join(', '))],
        walkthrough: `${picked.map((s) => describe2d(s).replace('It ', `The ${s} `)).join(' ')}`,
        numbersUsed: [],
      };
    },
  },
  nameShape('ss-3d-names.which', 'ss-3d-names', SHAPES_3D, LOOK_ALIKE_3D, describe3d),
  {
    id: 'ss-sides.count',
    skillId: 'ss-sides',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const shape = pick(rng, ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'octagon'] as const);
      const n = SIDES[shape]!;
      const corners = rng() < 0.5;
      const what = corners ? 'corners' : 'sides';
      return {
        prompt: `How many ${what} does a ${shape} have?`,
        speech: `How many ${what} does this ${shape} have?`,
        visual: { kind: 'shape', shape },
        ...buildChoices(rng, n, [[n + 1, 'off-by-one'], [n - 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: [`Put your finger on one ${corners ? 'corner' : 'side'} and count round.`, 'Stop when you get back to where you started.'],
        hintVisuals: [
          { kind: 'shape', shape, marks: what },
          { kind: 'shape', shape, marks: what, caption: 'Count round' },
          { kind: 'shape', shape, marks: what, caption: `${n} ${what}` },
        ],
        walkthrough: `Count round the ${shape}: ${list(steps(1, n, 1))}. A ${shape} has ${n} ${what}!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'ss-faces.count',
    skillId: 'ss-faces',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const shape = pick(rng, ['cube', 'cuboid', 'pyramid', 'prism'] as const);
      const facts = SOLIDS[shape];
      const ask = pick(rng, ['faces', 'corners', 'edges'] as const);
      const n = facts[ask];
      const others = (['faces', 'corners', 'edges'] as const).filter((k) => k !== ask).map((k) => [facts[k], 'counted-wrong-feature'] as [number, MistakeTag]);
      const name = SOLID_NAMES[shape];
      const what = ask === 'faces' ? 'flat faces' : ask;
      return {
        prompt: `How many ${what} does a ${name} have?`,
        speech: `How many ${what} does a ${name} have?`,
        visual: { kind: 'shape', shape },
        ...buildChoices(rng, n, [...others, [n - 1, 'off-by-one']], { min: 1 }),
        answer: n,
        hints: ['Some are hidden round the back!', ask === 'faces' ? 'Count the faces you can see, then the ones behind.' : ask === 'corners' ? 'Count the pointy corners on top, then the ones at the bottom.' : 'Edges are where two faces meet. Count the top, the sides, then the bottom.'],
        hintVisuals: [
          { kind: 'shape', shape, marks: ask === 'faces' ? 'faces' : 'corners' },
          { kind: 'shape', shape, marks: ask === 'faces' ? 'faces' : 'corners', caption: 'Some are at the back' },
          { kind: 'shape', shape, caption: `${n} ${what}` },
        ],
        walkthrough: `A ${name} has ${facts.faces} faces, ${facts.corners} corners and ${facts.edges} edges. So it has ${n} ${what}!`,
        numbersUsed: [n],
      };
    },
  },
  {
    id: 'ss-right-angles.count',
    skillId: 'ss-right-angles',
    difficulty: 3,
    approvedBy: null,
    generate: (rng) => {
      const [shape, n, corners, name] = pick(rng, [
        ['square', 4, 4, 'square'],
        ['rectangle', 4, 4, 'rectangle'],
        ['right-triangle', 1, 3, 'triangle'],
        ['house', 2, 5, 'pentagon'],
        ['hexagon', 0, 6, 'hexagon'],
      ] as const);
      return {
        prompt: `How many right angles does this ${name} have?`,
        speech: `A right angle is a square corner. How many right angles does this ${name} have?`,
        visual: { kind: 'shape', shape },
        ...buildChoices(rng, n, [[corners, 'counted-wrong-feature'], [n + 1, 'off-by-one']], { min: 0 }),
        answer: n,
        hints: ['A right angle looks like the corner of a book.', 'Check each corner. Is it square?'],
        hintVisuals: [
          { kind: 'shape', shape, marks: 'corners' },
          { kind: 'shape', shape, marks: 'right-angles' },
          { kind: 'shape', shape, marks: 'right-angles', caption: `${n} right ${n === 1 ? 'angle' : 'angles'}` },
        ],
        walkthrough: `Check every corner. ${n === 0 ? 'None of them are' : n === 1 ? 'Only 1 is' : `${n} are`} square corners, so the ${name} has ${n} right ${n === 1 ? 'angle' : 'angles'}!`,
        numbersUsed: [n],
      };
    },
  },
];

export const FAR_AWAY_TEMPLATES: QuestionTemplate[] = [
  ...minusGlacier,
  ...measureJungle,
  ...tallyDunes,
  ...patternReef,
  ...shareVolcano,
  ...candyDoubles,
  ...compassClouds,
  ...shapeSpace,
];
