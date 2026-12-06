import { buildChoices, randInt, reverseDigits, shuffle } from './choices';
import { fractionCode as fc, fractionText, fractionWords, timeCode, timeWords } from './format';
import type { MistakeTag, Place, QuestionTemplate, Rng, Visual } from './types';
import { fillEmpties, frame, frames, startCountingEmpties } from './visualBuilders';

/**
 * The crew's games, from the island designs: Crab Hop, Lighthouse Bonds, Bun Bakery, Picnic
 * Share-Out, Igloo Builder and Beak Battle, Bridge Fixer, Cake Shop Orders, Launch Codes,
 * Castle Treasury, Ember's Lava Lab, River of Tenths, Jungle Builder and the ranger hut clocks.
 * Each is another way into a skill, so a child who keeps slipping meets it from a new side.
 * Same rules as templates.ts: fixed wording with numbers slotted in, drafts until a primary
 * teacher signs them off. Spoken lines use words for signs (add, take away, is the same as).
 */

const pick = <T,>(rng: Rng, items: readonly T[]) => items[Math.floor(rng() * items.length)];
const list = (ns: (number | string)[]) => (ns.length < 2 ? ns.join('') : `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`);
const run = (from: number, to: number, step = 1) => {
  const out: number[] = [];
  for (let n = from; step > 0 ? n <= to : n >= to; n += step) out.push(n);
  return out;
};

/** Four tiles from exactly these wrong answers (then spares), in a random order. */
function tiles(rng: Rng, answer: number, wrongs: [number, MistakeTag][], spare: number[] = []) {
  const picked = new Set<number>([answer]);
  const mistakeFor: Record<number, MistakeTag> = {};
  for (const [n, tag] of [...wrongs, ...shuffle(rng, spare).map((n) => [n, 'guess'] as [number, MistakeTag])]) {
    if (picked.size < 4 && !picked.has(n) && Number.isInteger(n) && n >= 0) {
      picked.add(n);
      mistakeFor[n] = tag;
    }
  }
  return { choices: shuffle(rng, [...picked]), mistakeFor };
}

/** Wrong answers of 1 or more (no tile says 0 buns each). */
const atLeast1 = (wrongs: [number, MistakeTag][]) => wrongs.filter(([n]) => n >= 1);

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 62 → "sixty-two", 347 → "three hundred and forty-seven". */
export function numberWords(n: number): string {
  if (n >= 100) {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return `${ONES[h]} hundred${rest ? ` and ${numberWords(rest)}` : ''}`;
  }
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ''}`;
}

// ───────────── Counting Cove: Crab Hop, with Coco ─────────────

/** Coco hops along stepping stones, forwards or back; one stone is missing. Some stones show words. */
function crabHop(id: string, difficulty: 1 | 2 | 3, mode: 'forwards' | 'backwards' | 'words'): QuestionTemplate {
  return {
    id,
    skillId: 'cc-count-100',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const back = mode === 'backwards';
      // Forwards anywhere to 100; backwards near and across 100; word stones in the 20s to 90s.
      const first = mode === 'forwards' ? randInt(rng, 5, 95) : back ? randInt(rng, 96, 110) : randInt(rng, 21, 90);
      const step = back ? -1 : 1;
      const nums = run(first, first + step * 5, step);
      const gap = randInt(rng, 2, 4);
      const ans = nums[gap];
      const prev = nums[gap - 1];
      const wordAt = mode === 'words' ? gap - 1 : -1;
      const stones = nums.map((n, i) => (i === gap ? null : i === wordAt ? numberWords(n) : n));
      const wrongs: [number, MistakeTag][] = [];
      // "Sixty-two" written as 602: the tens, a zero, then the ones.
      if (ans >= 21 && ans < 100 && ans % 10) wrongs.push([Math.floor(ans / 10) * 100 + (ans % 10), 'place-value-confusion']);
      if (ans % 10 && reverseDigits(ans) !== ans && ans < 100) wrongs.push([reverseDigits(ans), 'reversed-digits']);
      wrongs.push([ans - step, back ? 'added-instead-of-subtracted' : 'off-by-one'], [ans + step, 'off-by-one'], [ans + 10 * step, 'place-value-confusion']);
      const v: Visual = { kind: 'stones', stones, crabAt: gap - 1 };
      const way = back ? 'backwards' : 'forwards';
      const said = mode === 'words' ? `The stone before it says ${numberWords(prev)}.` : `The stone before it says ${prev}.`;
      return {
        prompt: `Hop ${way}! Which stone is missing?`,
        speech: `Coco is hopping ${way} along the stepping stones. Which number is on the missing stone?`,
        visual: v,
        ...tiles(rng, ans, wrongs),
        answer: ans,
        hints: [
          back ? 'Coco is counting back. Each stone is one less than the stone before.' : 'Each stone is one more than the stone before.',
          `${said} What is one ${back ? 'less' : 'more'} than ${prev}?`,
        ],
        hintVisuals: [
          { ...v, hops: back ? '−1' : '+1' },
          { ...v, crabAt: gap - 1, hops: back ? '−1' : '+1', caption: `${prev} ${back ? '−' : '+'} 1 = ?` },
          { ...v, fill: ans, crabAt: gap, caption: `${prev} ${back ? '−' : '+'} 1 = ${ans}` },
        ],
        walkthrough: `Count with Coco: ${list(nums.slice(0, gap + 1))}. The missing stone is ${ans}!`,
        numbersUsed: [first, ans],
      };
    },
  };
}

// ───────────── Bond Bay: Lighthouse Bonds ─────────────

/** Sail the boat that finishes the number sentence into the lighthouse beam. */
function lighthouse(id: string, skillId: string, difficulty: 1 | 2 | 3, total: 10 | 20, takeAway: boolean): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const a = total === 10 ? randInt(rng, 1, 9) : randInt(rng, 11, 19);
      const ans = total - a;
      // Add: a + ? = total. Take-away tides: total − ? = a.
      const parts = takeAway ? [String(total), '−', '?', '=', String(a)] : [String(a), '+', '?', '=', String(total)];
      const v: Visual = { kind: 'sentence', parts };
      const spoken = takeAway ? `${total} take away what leaves ${a}?` : `${a} add what makes ${total}?`;
      const tens = total === 20;
      const blue = tens ? a - 10 : a;
      const pics = (f: ReturnType<typeof frame>, caption?: string) =>
        tens ? frames([frame([{ colour: 'blue', count: 10 }], { label: '10' }), f], caption) : frames([f], caption);
      return {
        prompt: 'Sail the right boat into the beam!',
        speech: takeAway
          ? `The tide is going out. ${spoken} Sail the right boat into the lighthouse beam.`
          : `${spoken} Sail the right boat into the lighthouse beam.`,
        visual: v,
        ...buildChoices(rng, ans, [[a, 'bond-confusion'], [ans + 1, 'off-by-one'], [ans - 1, 'off-by-one'], [total + a, 'added-instead-of-subtracted']], { min: 0, max: total }),
        answer: ans,
        hints: [
          takeAway ? `Think of it the other way: ${a} add what makes ${total}?` : `How many more does ${a} need to make ${total}?`,
          tens ? `${a} is 10 and ${blue}. Count the empty spaces in the second frame.` : 'Count the empty spaces in the ten frame.',
        ],
        hintVisuals: [
          { ...v, then: takeAway ? [String(a), '+', '?', '=', String(total)] : undefined },
          pics(startCountingEmpties(frame([{ colour: 'blue', count: blue }]))),
          pics(fillEmpties(frame([{ colour: 'blue', count: blue }]), 'orange', 10, true), takeAway ? `${total} − ${ans} = ${a}` : `${a} + ${ans} = ${total}`),
        ],
        walkthrough: takeAway
          ? `${a} and ${ans} make ${total}, so ${total} take away ${ans} leaves ${a}. The boat is ${ans}!`
          : `${a} and ${ans} make ${total}. The boat is ${ans}!`,
        numbersUsed: [a, total],
      };
    },
  };
}

// ───────────── Times Town: Bun Bakery ─────────────

const bunTray: QuestionTemplate = {
  id: 'tt-groups.bun-tray',
  skillId: 'tt-groups',
  difficulty: 2,
  approvedBy: null,
  generate: (rng) => {
    const rows = randInt(rng, 2, 4);
    const cols = randInt(rng, 2, 5);
    const ans = rows * cols;
    const v: Visual = { kind: 'array', rows, cols };
    const counts = run(cols, ans, cols);
    return {
      prompt: 'How many buns are on the tray?',
      speech: `Fill the order! There are ${rows} rows of buns, with ${cols} in each row. How many buns are on the tray?`,
      visual: v,
      ...buildChoices(rng, ans, [[rows + cols, 'added-instead-of-multiplied'], [ans - cols, 'wrong-times-table-fact'], [ans + cols, 'wrong-times-table-fact'], [ans + 1, 'off-by-one']], { min: 1 }),
      answer: ans,
      hints: [`Each row has ${cols} buns. Count them a row at a time.`, `Count in ${cols}s, one row at a time.`],
      hintVisuals: [
        { ...v, countRows: 1 },
        { ...v, countRows: Math.max(1, rows - 1) },
        { ...v, countRows: rows, caption: `${rows} rows of ${cols} = ${ans}` },
      ],
      walkthrough: `Count in ${cols}s, one row at a time: ${list(counts)}. There are ${ans} buns!`,
      numbersUsed: [rows, cols],
    };
  },
};

/** Share things fairly between friends: buns between plates, or Ember's gems between nests. */
function shareOut(id: string, skillId: string, difficulty: 1 | 2 | 3, opts: { most: number; things: string; places: string; story: string }): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const k = randInt(rng, 2, opts.most);
      const each = randInt(rng, 2, k === 2 ? 6 : 4);
      const n = k * each;
      const deal = run(1, each).map((i) => i * k);
      return {
        prompt: `Share ${n} ${opts.things} between ${k} ${opts.places}. How many each?`,
        speech: `${opts.story} Share ${n} ${opts.things} fairly between ${k} ${opts.places}. How many ${opts.things} go on each?`,
        visual: { kind: 'counters', count: n },
        ...tiles(rng, each, atLeast1([[k, 'divided-by-wrong-number'], [each + 1, 'shared-unequally'], [each - 1, 'shared-unequally'], [n, 'gave-the-whole-amount']]), [each + 2, each + 3]),
        answer: each,
        hints: [`Give one to each of the ${k} ${opts.places}, then go round again.`, `Keep going round until all ${n} are shared. Then count one ${opts.places.replace(/s$/, '')}.`],
        hintVisuals: [
          { kind: 'groups', groups: k, size: 1, caption: `1 each: ${k} used` },
          { kind: 'array', rows: k, cols: each, plates: true, countRows: 0 },
          { kind: 'array', rows: k, cols: each, plates: true, caption: `${n} shared by ${k} = ${each} each` },
        ],
        walkthrough: `Go round giving one each: ${list(deal)}. That's all ${n}, and each one has ${each}!`,
        numbersUsed: [n, k],
      };
    },
  };
}

// ───────────── Fraction Falls: Picnic Share-Out, with Ember ─────────────

const SHARES = ['a whole', 'a half', 'a quarter', 'a third'] as const;

function picnic(id: string, skillId: string, friends: 2 | 4): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty: 2,
    approvedBy: null,
    answerFormat: 'label',
    labels: SHARES,
    generate: (rng) => {
      const food = pick(rng, ['pizza', 'pie', 'pancake', 'cheese', 'cake']);
      const ans = friends === 2 ? 1 : 2;
      const other = friends === 2 ? 2 : 1;
      const v: Visual = { kind: 'fractionShape', shape: 'circle', parts: friends, shaded: 0 };
      return {
        prompt: `${friends} friends share the ${food} fairly. How much does each get?`,
        speech: `Ember has packed a picnic. ${friends} friends share the ${food} fairly. How much does each friend get?`,
        visual: v,
        ...buildChoices(rng, ans, [[0, 'gave-the-whole-amount'], [other, 'bigger-denominator-bigger-part'], [3, 'guess']], { min: 0, max: 3, order: 'shuffled' }),
        answer: ans,
        hints: [`Count the equal pieces. There is one piece for each of the ${friends} friends.`, `When something is cut into ${friends} equal pieces, each piece is ${SHARES[ans]}.`],
        hintVisuals: [
          { ...v, countParts: true, caption: `${friends} equal pieces` },
          { ...v, shaded: 1, countParts: true, caption: `1 piece each` },
          { ...v, shaded: 1, caption: `1 of ${friends} equal pieces = ${friends === 2 ? '½' : '¼'}` },
        ],
        walkthrough: `The ${food} is cut into ${friends} equal pieces, one for each friend. So each friend gets ${SHARES[ans]}!`,
        numbersUsed: [friends],
      };
    },
  };
}

// ───────────── Tally Dunes, Year 1: Tilly sorts and counts ─────────────

const FINDS = [
  { label: 'shells', icon: '🐚' },
  { label: 'crabs', icon: '🦀' },
  { label: 'starfish', icon: '⭐' },
  { label: 'fish', icon: '🐟' },
  { label: 'cacti', icon: '🌵' },
] as const;
const FIND_NAMES = FINDS.map((f) => f.label);

function tillyCounts(rng: Rng, rows: number) {
  const kinds = shuffle(rng, FINDS.map((_, i) => i)).slice(0, rows);
  const counts = shuffle(rng, run(1, 8)).slice(0, rows);
  return { kinds, counts, chart: kinds.map((k, i) => ({ label: FINDS[k].label, icon: FINDS[k].icon, count: counts[i] })) };
}

const tillySorts: QuestionTemplate[] = [
  {
    id: 'td-sort-count.fewest',
    skillId: 'td-sort-count',
    difficulty: 1,
    approvedBy: null,
    answerFormat: 'label',
    labels: FIND_NAMES,
    generate: (rng) => {
      const { kinds, counts, chart } = tillyCounts(rng, 3);
      const most = rng() < 0.5;
      const best = counts.indexOf(most ? Math.max(...counts) : Math.min(...counts));
      const worst = counts.indexOf(most ? Math.min(...counts) : Math.max(...counts));
      const word = most ? 'the most' : 'the fewest';
      const v: Visual = { kind: 'pictogram', icon: '', rows: chart, noKey: true };
      return {
        prompt: `Which did Tilly find ${word} of?`,
        speech: `Tilly sorted what she found on the dunes. Which did she find ${word} of?`,
        visual: v,
        ...buildChoices(rng, kinds[best], [[kinds[worst], 'taller-and-shorter-mixed-up'], ...kinds.filter((_, i) => i !== best && i !== worst).map((k) => [k, 'misread-the-chart'] as [number, MistakeTag])], { min: 0, max: FINDS.length - 1, order: 'shuffled' }),
        answer: kinds[best],
        hints: ['Count each row. Touch each picture as you count.', `${word === 'the most' ? 'The most is the biggest number.' : 'The fewest is the smallest number.'} Which row is ${most ? 'longest' : 'shortest'}?`],
        hintVisuals: [
          { ...v, countAlong: [0, 1, 2] },
          { ...v, countAlong: [0, 1, 2], highlight: [best] },
          { ...v, countAlong: [0, 1, 2], highlight: [best], caption: `${chart[best].label}: ${counts[best]}` },
        ],
        walkthrough: `${list(chart.map((r) => `${r.count} ${r.label}`))}. Tilly found ${word} ${chart[best].label}!`,
        numbersUsed: counts,
      };
    },
  },
  {
    id: 'td-sort-count.how-many-more',
    skillId: 'td-sort-count',
    difficulty: 2,
    approvedBy: null,
    generate: (rng) => {
      const { counts, chart } = tillyCounts(rng, 2);
      const [big, small] = counts[0] > counts[1] ? [0, 1] : [1, 0];
      const ans = counts[big] - counts[small];
      const v: Visual = { kind: 'pictogram', icon: '', rows: chart, noKey: true };
      return {
        prompt: `How many more ${chart[big].label} than ${chart[small].label}?`,
        speech: `Tilly counted what she found. How many more ${chart[big].label} than ${chart[small].label} did she find?`,
        visual: v,
        ...tiles(rng, ans, atLeast1([[counts[big], 'misread-the-chart'], [counts[big] + counts[small], 'added-instead-of-subtracted'], [ans + 1, 'off-by-one'], [ans - 1, 'off-by-one']]), [ans + 2, ans + 3]),
        answer: ans,
        hints: ['Count each row first.', `Match them up, one ${chart[small].label.replace(/s$/, '')} with each. How many are left over?`],
        hintVisuals: [
          { ...v, countAlong: [0, 1] },
          { ...v, countAlong: [0, 1], highlight: [big] },
          { ...v, countAlong: [0, 1], highlight: [big], caption: `${counts[big]} − ${counts[small]} = ${ans}` },
        ],
        walkthrough: `There are ${counts[big]} ${chart[big].label} and ${counts[small]} ${chart[small].label}. ${counts[big]} is ${ans} more than ${counts[small]}, so the answer is ${ans}!`,
        numbersUsed: counts,
      };
    },
  },
];

// ───────────── Counting Cove: Igloo Builder and Beak Battle, with Pip ─────────────

/** Build a number from pieces (Pip's ten bars and cubes), or turn Zip's launch dials. */
function build(
  id: string,
  skillId: string,
  difficulty: 1 | 2 | 3 | 4,
  make: (rng: Rng) => { target: number; start?: number; prompt: string; speech: string; hints: [string, string]; walkthrough: string; wrongs: [number, MistakeTag][]; used: number[] },
  style: 'blocks' | 'dials',
): QuestionTemplate {
  return {
    id,
    skillId,
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const m = make(rng);
      const places: Place[] = style === 'dials' ? ['hundreds', 'tens', 'ones'] : ['tens', 'ones'];
      const h = Math.floor(m.target / 100);
      const t = Math.floor(m.target / 10) % 10;
      const o = m.target % 10;
      const mistakeFor: Record<number, MistakeTag> = {};
      for (const [n, tag] of m.wrongs) if (n !== m.target && n >= 0) mistakeFor[n] = tag;
      return {
        prompt: m.prompt,
        speech: m.speech,
        visual: { kind: 'none' },
        interaction: { kind: 'build', style, places, start: m.start, done: style === 'dials' ? 'Launch!' : 'Done' },
        choices: [],
        mistakeFor,
        answer: m.target,
        hints: m.hints,
        hintVisuals: [
          { kind: 'baseTen', hundreds: h, tens: t, ones: 0, highlight: h ? 'hundreds' : 'tens', caption: h ? `${h} hundreds` : `${t} tens` },
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, highlight: h ? 'tens' : 'ones', caption: h ? `${t} tens` : `${o} ones` },
          { kind: 'baseTen', hundreds: h, tens: t, ones: o, caption: h ? `${h} hundreds, ${t} tens and ${o} ones = ${m.target}` : `${t} tens and ${o} ones = ${m.target}` },
        ],
        walkthrough: m.walkthrough,
        numbersUsed: m.used,
      };
    },
  };
}

const igloo = build(
  'cc-tens-ones.igloo',
  'cc-tens-ones',
  2,
  (rng) => {
    const t = randInt(rng, 1, 9);
    const o = randInt(rng, 1, 9);
    const n = t * 10 + o;
    return {
      target: n,
      prompt: `Build ${n} for Pip's igloo`,
      speech: `Build ${n} for Pip's igloo. Each ice bar is 10, and each cube is 1.`,
      hints: [`How many tens are in ${n}? Each ice bar is one ten.`, `${n} is ${t} tens and ${o} ones.`],
      walkthrough: `${n} is ${t} tens and ${o} ones: ${t} ice bars and ${o} cubes. That's ${n}!`,
      wrongs: [[o * 10 + t, 'reversed-digits'], [n + 10, 'place-value-confusion'], [n - 10, 'place-value-confusion'], [n + 1, 'off-by-one'], [n - 1, 'off-by-one'], [t + o, 'place-value-confusion']],
      used: [n],
    };
  },
  'blocks',
);

const beakBattle: QuestionTemplate = {
  id: 'cc-compare.beak-battle',
  skillId: 'cc-compare',
  difficulty: 3,
  approvedBy: null,
  generate: (rng) => {
    // Pip's beak opens towards the bigger number. a > ? needs a smaller number; a < ? a bigger one.
    const bigger = rng() < 0.5; // the gap must hold a bigger number
    const a = bigger ? randInt(rng, 21, 80) : randInt(rng, 31, 85);
    const ans = bigger ? a + randInt(rng, 3, 15) : a - randInt(rng, 3, 15);
    const sign = bigger ? '<' : '>';
    const wrongs: [number, MistakeTag][] = [];
    const wrongSide = (n: number) => (bigger ? n <= a : n >= a) && n >= 10 && n <= 99 && n !== a;
    // Numbers on the wrong side: the reverse of the answer, the mirror of the jump, one ten off.
    for (const [n, tag] of [
      [reverseDigits(ans), 'reversed-digits'],
      [a - (ans - a), 'taller-and-shorter-mixed-up'],
      [bigger ? a - 10 : a + 10, 'place-value-confusion'],
      [bigger ? a - 1 : a + 1, 'off-by-one'],
      [bigger ? a - 2 : a + 2, 'guess'],
      [bigger ? a - 5 : a + 5, 'guess'],
    ] as [number, MistakeTag][])
      if (wrongSide(n)) wrongs.push([n, tag]);
    const v: Visual = { kind: 'compare', left: a, right: null, sign };
    return {
      prompt: `${a} ${sign} ?  Which number makes it true?`,
      speech: `Pip's beak always opens towards the bigger number. Which number can go on the empty iceberg?`,
      visual: v,
      ...tiles(rng, ans, wrongs),
      answer: ans,
      hints: [
        bigger ? `The beak opens towards the empty iceberg, so that number must be bigger than ${a}.` : `The beak opens towards ${a}, so the empty iceberg needs a number smaller than ${a}.`,
        'Look at the tens first. More tens means a bigger number.',
      ],
      hintVisuals: [v, { kind: 'placeValue', numbers: [a, ans], highlight: 'tens' }, { kind: 'compare', left: a, right: ans, sign, caption: `${a} ${sign} ${ans}` }],
      walkthrough: bigger ? `${ans} is bigger than ${a}, so Pip's beak opens towards ${ans}. The answer is ${ans}!` : `${ans} is smaller than ${a}, so Pip's beak still opens towards ${a}. The answer is ${ans}!`,
      numbersUsed: [a, ans],
    };
  },
};

// ───────────── Plus Peaks: Bridge Fixer ─────────────

const bridgeFixer: QuestionTemplate = {
  id: 'pp-add-tens.bridge',
  skillId: 'pp-add-tens',
  difficulty: 3,
  approvedBy: null,
  generate: (rng) => {
    const a = randInt(rng, 11, 59);
    const k = randInt(rng, 1, Math.min(4, Math.floor((99 - a) / 10)));
    const ans = k * 10;
    const b = a + ans;
    const v: Visual = { kind: 'sentence', parts: [String(a), '+', '?', '=', String(b)] };
    const jumps = run(0, k - 1).map((i) => ({ from: a + i * 10, to: a + (i + 1) * 10, label: '+10' }));
    return {
      prompt: 'Fix the bridge! Which plank is missing?',
      speech: `Fix the bridge! ${a} add what makes ${b}? Then we can cross back to check.`,
      visual: v,
      ...buildChoices(rng, ans, [[b - a + 1, 'off-by-one'], [k, 'place-value-confusion'], [ans + 10, 'place-value-confusion'], [a + b, 'added-instead-of-subtracted']], { min: 1 }),
      answer: ans,
      hints: [`Look at the ones: ${a} and ${b} both end in ${a % 10}. So the missing plank is made of tens.`, `Jump in tens from ${a} until you land on ${b}.`],
      hintVisuals: [
        v,
        { kind: 'numberLine', from: a, to: b, step: 10, jumps: jumps.slice(0, 1), landing: a + 10 },
        { kind: 'numberLine', from: a, to: b, step: 10, jumps, landing: b, caption: `${a} + ${ans} = ${b}` },
      ],
      walkthrough: `Jump in tens from ${a}: ${list(run(a + 10, b, 10))}. That's ${k} ${k === 1 ? 'jump' : 'jumps'} of 10, so the plank is ${ans}. Cross back: ${b} take away ${ans} is ${a}.`,
      numbersUsed: [a, b],
    };
  },
};

// ───────────── Fraction Falls, Year 2: Cake Shop scales ─────────────

const cakeScales: QuestionTemplate = {
  id: 'ff-name.cake-scales',
  skillId: 'ff-name',
  difficulty: 3,
  approvedBy: null,
  answerFormat: 'fraction',
  generate: (rng) => {
    const fromHalf = rng() < 0.5;
    const [n, d] = fromHalf ? [1, 2] : [2, 4];
    const ans = fromHalf ? fc(2, 4) : fc(1, 2);
    const wrongs: [number, MistakeTag][] = [
      [fc(1, 4), 'bigger-denominator-bigger-part'],
      [fc(3, 4), 'shaded-over-unshaded'],
      [fc(1, 3), 'bigger-denominator-bigger-part'],
    ];
    const v: Visual = { kind: 'fractionShape', shape: 'bar', parts: d, shaded: n };
    return {
      prompt: `Which cake balances ${fractionText(fc(n, d))} on the scales?`,
      speech: `Cake shop scales! Which piece of cake weighs the same as ${fractionWords(fc(n, d))}?`,
      visual: v,
      ...tiles(rng, ans, wrongs),
      answer: ans,
      hints: [
        fromHalf ? 'Cut each half into two equal pieces. How many quarters is that?' : 'Put the two quarters together. What part of the cake do they make?',
        'Equal fractions cover the same amount of the cake.',
      ],
      hintVisuals: [
        { kind: 'fractionShape', shape: 'bar', parts: 4, shaded: 2, countParts: true, caption: '2/4' },
        { kind: 'fractionShape', shape: 'bar', parts: 2, shaded: 1, caption: '1/2' },
        { kind: 'fractionShape', shape: 'bar', parts: 4, shaded: 2, caption: '2/4 = 1/2' },
      ],
      walkthrough: `Two quarters cover the same as one half, so the scales balance. The answer is ${fractionWords(ans)}!`,
      numbersUsed: [n, d],
    };
  },
};

// ───────────── Counting Cove, Year 3: Launch Codes, with Zip ─────────────

const launchRead = build(
  'cc-hto.launch-codes',
  'cc-hto',
  3,
  (rng) => {
    const h = randInt(rng, 1, 9);
    const t = randInt(rng, 0, 9);
    const o = randInt(rng, 1, 9);
    const n = h * 100 + t * 10 + o;
    return {
      target: n,
      start: 0,
      prompt: `Launch code: ${numberWords(n)}`,
      speech: `Zip's rocket needs a launch code. Set the dials to ${numberWords(n)}.`,
      hints: [`How many hundreds are in ${numberWords(n)}? Turn the hundreds dial to ${h}.`, `Now the tens and the ones. ${t === 0 ? 'There are no tens, so the tens dial stays on 0.' : `There are ${t} tens.`}`],
      walkthrough: `${numberWords(n)} is ${h} hundreds, ${t} tens and ${o} ones. The code is ${n}!`,
      wrongs: [[h * 100 + o * 10 + t, 'reversed-digits'], [h * 10 + o, 'place-value-confusion'], [h * 100 + o, 'place-value-confusion'], [n + 10, 'off-by-one'], [n - 10, 'off-by-one']],
      used: [n],
    };
  },
  'dials',
);

const launchMore = build(
  'cc-10-100-more-less.launch-codes',
  'cc-10-100-more-less',
  3,
  (rng) => {
    const step = rng() < 0.5 ? 10 : 100;
    const more = rng() < 0.5;
    // No exchange: the digit that changes stays between 0 and 9.
    let h = randInt(rng, 1, 9);
    let t = randInt(rng, 0, 9);
    const o = randInt(rng, 0, 9);
    if (step === 100) h = more ? randInt(rng, 1, 8) : randInt(rng, 2, 9);
    else t = more ? randInt(rng, 0, 8) : randInt(rng, 1, 9);
    const n = h * 100 + t * 10 + o;
    const ans = more ? n + step : n - step;
    const other = step === 100 ? 10 : 100;
    const way = more ? 'more' : 'less';
    return {
      target: ans,
      start: n,
      prompt: `Set the dials to ${step} ${way} than ${n}`,
      speech: `Launch code: set the dials to ${step} ${way} than ${n}.`,
      hints: [`${step} ${way} only changes the ${step === 100 ? 'hundreds' : 'tens'} dial.`, `Turn the ${step === 100 ? 'hundreds' : 'tens'} dial ${more ? 'up' : 'down'} by one.`],
      walkthrough: `${step} ${way} than ${n} is ${ans}. Only the ${step === 100 ? 'hundreds' : 'tens'} changed. Launch!`,
      wrongs: [[more ? n + other : n - other, 'place-value-confusion'], [more ? n - step : n + step, 'added-instead-of-subtracted'], [n, 'guess']],
      used: [n, step],
    };
  },
  'dials',
);

// ───────────── Coin Castle, Year 3: Castle Treasury ─────────────

/** Column sums with up to one exchange. Estimate first; the gate opens after the inverse check. */
function treasury(id: string, difficulty: 3 | 4, op: '+' | '-'): QuestionTemplate {
  return {
    id,
    skillId: 'co-column',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const digits = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
      let a: number;
      let b: number;
      // One exchange in the ones or the tens (or none), so each step stays clear.
      const where = pick(rng, ['ones', 'tens', 'none'] as const);
      for (;;) {
        a = randInt(rng, 120, op === '+' ? 680 : 980);
        b = randInt(rng, 110, op === '+' ? 999 - a : a - 10);
        if (b < 100) continue;
        const [, at, ao] = digits(a);
        const [, bt, bo] = digits(b);
        const onesSwap = op === '+' ? ao + bo >= 10 : ao < bo;
        const tensSwap = op === '+' ? at + bt + (onesSwap ? 1 : 0) >= 10 : at - (onesSwap ? 1 : 0) < bt;
        if (where === 'ones' && onesSwap && !tensSwap) break;
        if (where === 'tens' && tensSwap && !onesSwap) break;
        if (where === 'none' && !onesSwap && !tensSwap) break;
      }
      const ans = op === '+' ? a + b : a - b;
      const [ah, at, ao] = digits(a);
      const [bh, bt, bo] = digits(b);
      // Forgot to exchange: each column on its own, keeping only the last digit (or the smaller from the bigger).
      const noSwap =
        op === '+'
          ? ((ah + bh) % 10) * 100 + ((at + bt) % 10) * 10 + ((ao + bo) % 10)
          : Math.abs(ah - bh) * 100 + Math.abs(at - bt) * 10 + Math.abs(ao - bo);
      const est = Math.round(a / 100) * 100 + (op === '+' ? 1 : -1) * Math.round(b / 100) * 100;
      const word = op === '+' ? 'add' : 'take away';
      const v: Visual = { kind: 'column', top: a, bottom: b, op, shown: 0 };
      const os = op === '+' ? ao + bo : ao - bo;
      const swap = where === 'ones' ? (op === '+' ? '10 ones → 1 ten' : '1 ten → 10 ones') : where === 'tens' ? (op === '+' ? '10 tens → 1 hundred' : '1 hundred → 10 tens') : undefined;
      const onesLine =
        op === '+'
          ? `Ones: ${ao} add ${bo} is ${os}.${os >= 10 ? ' That is 10 or more, so swap 10 ones for a ten bag.' : ''}`
          : ao < bo
            ? `Ones: ${ao} take away ${bo} won't go, so swap a ten for 10 ones. ${ao + 10} take away ${bo} is ${ao + 10 - bo}.`
            : `Ones: ${ao} take away ${bo} is ${ao - bo}.`;
      return {
        prompt: `${op === '+' ? 'Add the treasure!' : 'Spend from the vault!'} ${a} ${op === '+' ? '+' : '−'} ${b} = ?`,
        speech: `${op === '+' ? 'Add the treasure!' : 'Spend from the vault!'} ${a} ${word} ${b}. Estimate first, then work through the ones, tens and hundreds.`,
        visual: v,
        ...tiles(rng, ans, [
          [noSwap, 'forgot-to-exchange'],
          [ans + 10, 'place-value-confusion'],
          [ans - 10, 'place-value-confusion'],
          [ans + 100, 'place-value-confusion'],
          [op === '+' ? a - b : a + b, 'added-instead-of-subtracted'],
        ]),
        answer: ans,
        hints: [`Estimate first: about ${Math.round(a / 100) * 100} ${word} ${Math.round(b / 100) * 100} is about ${est}.`, onesLine],
        hintVisuals: [
          { ...v, note: `Estimate: about ${est}` },
          { ...v, shown: 1, highlight: 'ones', note: swap },
          { ...v, shown: 3, note: `Check: ${ans} ${op === '+' ? '−' : '+'} ${b} = ${a}` },
        ],
        walkthrough: `Work from the ones, then the tens, then the hundreds, swapping where you need to. ${a} ${word} ${b} is ${ans}. Check with the inverse: ${ans} ${op === '+' ? 'take away' : 'add'} ${b} is ${a}. The gate opens!`,
        numbersUsed: [a, b],
      };
    },
  };
}

// ───────────── Share Volcano, Year 3: Ember's Lava Lab ─────────────

const lavaSplit: QuestionTemplate = {
  id: 'sv-split-multiply.lava-split',
  skillId: 'sv-split-multiply',
  difficulty: 3,
  approvedBy: null,
  generate: (rng) => {
    const by = pick(rng, [2, 3, 4, 5, 8]);
    const t = randInt(rng, 1, by >= 5 ? 2 : 4);
    const o = randInt(rng, 1, 9);
    const n = t * 10 + o;
    const ans = n * by;
    const v: Visual = { kind: 'splitBar', tens: t, ones: o, by };
    return {
      prompt: `Split the lava rocks! ${n} × ${by} = ?`,
      speech: `Ember splits the lava rocks into tens and ones. What is ${n} times ${by}?`,
      visual: v,
      ...tiles(rng, ans, [
        [t * 10 * by + o, 'split-but-not-multiplied'],
        [Number(`${t * by}${o * by}`), 'place-value-confusion'],
        [ans + by, 'wrong-times-table-fact'],
        [ans - by, 'wrong-times-table-fact'],
        [n + by, 'added-instead-of-multiplied'],
      ]),
      answer: ans,
      hints: [`Split ${n} into ${t * 10} and ${o}. Multiply each part by ${by}.`, `${t * 10} times ${by} is ${t * 10 * by}, and ${o} times ${by} is ${o * by}. Now add them.`],
      hintVisuals: [
        { ...v, caption: `${n} = ${t * 10} + ${o}` },
        { ...v, showParts: true },
        { ...v, showParts: true, caption: `${t * 10 * by} + ${o * by} = ${ans}` },
      ],
      walkthrough: `${t * 10} times ${by} is ${t * 10 * by}. ${o} times ${by} is ${o * by}. ${t * 10 * by} add ${o * by} is ${ans}!`,
      numbersUsed: [n, by],
    };
  },
};

const lavaShare: QuestionTemplate = {
  id: 'sv-split-multiply.gem-share',
  skillId: 'sv-split-multiply',
  difficulty: 4,
  approvedBy: null,
  generate: (rng) => {
    const by = pick(rng, [2, 3, 4]);
    const t = randInt(rng, 1, Math.floor(9 / by));
    const o = randInt(rng, 1, Math.floor(9 / by));
    const ans = t * 10 + o;
    const n = ans * by;
    const tens = t * 10 * by;
    const ones = o * by;
    const v: Visual = { kind: 'splitBar', tens: t, ones: o, by };
    return {
      prompt: `Share ${n} gems between ${by} nests. How many in each?`,
      speech: `Ember shares ${n} gems fairly between ${by} dragon nests. How many gems go in each nest?`,
      visual: { kind: 'sentence', parts: [String(n), '÷', String(by), '=', '?'] },
      ...tiles(rng, ans, [
        [t, 'split-but-not-multiplied'],
        [ans + 1, 'off-by-one'],
        [ans - 1, 'off-by-one'],
        [n - by, 'added-instead-of-multiplied'],
        [ans + 10, 'place-value-confusion'],
      ]),
      answer: ans,
      hints: [`Split ${n} into ${tens} and ${ones}. Share each part between ${by} nests.`, `${tens} shared by ${by} is ${t * 10}. ${ones} shared by ${by} is ${o}. Now add them.`],
      hintVisuals: [
        { kind: 'sentence', parts: [String(n), '=', String(tens), '+', String(ones)] },
        { ...v, showParts: true, caption: `${tens} ÷ ${by} = ${t * 10}   ${ones} ÷ ${by} = ${o}` },
        { ...v, showParts: true, caption: `${n} ÷ ${by} = ${ans}` },
      ],
      walkthrough: `${tens} shared by ${by} is ${t * 10}. ${ones} shared by ${by} is ${o}. ${t * 10} add ${o} is ${ans} gems in each nest!`,
      numbersUsed: [n, by],
    };
  },
};

// ───────────── Fraction Falls, Year 3: River of Tenths, with Coco ─────────────

/** A fraction between 0 and 1, like 3/10 (not 0/10, 10/10 or 4/0). */
const proper = (c: number) => c % 100 > 0 && Math.floor(c / 100) > 0 && Math.floor(c / 100) < c % 100;

function raft(id: string, difficulty: 3 | 4, move: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'ff-tenths',
    difficulty,
    approvedBy: null,
    answerFormat: 'fraction',
    generate: (rng) => {
      const start = move ? randInt(rng, 1, 8) : 0;
      const forward = !move || start < 3 || rng() < 0.5;
      const by = move ? randInt(rng, 1, forward ? 9 - start : start - 1) : 0;
      const k = move ? (forward ? start + by : start - by) : randInt(rng, 2, 9);
      const ans = fc(k, 10);
      const wrongs: [number, MistakeTag][] = move
        ? [
            [fc(forward ? start - by : start + by, 10), 'added-instead-of-subtracted'],
            [fc(k + 1, 10), 'off-by-one'],
            [fc(k - 1, 10), 'off-by-one'],
            [fc(by, 10), 'guess'],
          ]
        : [
            [fc(10 - k, 10), 'unshaded-part'],
            [fc(1, k), 'bigger-denominator-bigger-part'],
            [fc(k + 1, 10), 'off-by-one'],
            [fc(k - 1, 10), 'off-by-one'],
          ];
      const v: Visual = { kind: 'fractionLine', parts: 10, at: move ? start : k };
      return {
        prompt: move ? `Coco's raft is at ${start}/10. She paddles ${forward ? 'on' : 'back'} ${by}/10. Where does it stop?` : "Where has Coco's raft stopped?",
        speech: move
          ? `Coco's raft is at ${fractionWords(fc(start, 10))}. She paddles ${forward ? 'on' : 'back'} ${fractionWords(fc(by, 10))}. Where does the raft stop?`
          : "The river from 0 to 1 is marked in tenths. Where has Coco's raft stopped?",
        visual: v,
        ...tiles(rng, ans, wrongs.filter(([c]) => proper(c)), run(1, 9).map((j) => fc(j, 10))),
        answer: ans,
        hints: move
          ? [`Start at ${fractionWords(fc(start, 10))}. Each mark is one tenth.`, `Count ${forward ? 'on' : 'back'} ${by} ${by === 1 ? 'mark' : 'marks'}.`]
          : ['The river is cut into 10 equal parts. Each mark is one tenth.', 'Count the marks from 0 to the raft.'],
        hintVisuals: [
          { ...v, countTo: move ? start : 0 },
          { ...v, countTo: move ? Math.max(start, k) : k },
          { kind: 'fractionLine', parts: 10, at: k, countTo: k, caption: `${k}/10` },
        ],
        walkthrough: move
          ? `From ${fractionWords(fc(start, 10))}, count ${forward ? 'on' : 'back'} ${by}. The raft stops at ${fractionWords(ans)}!`
          : `Count the tenths from 0: ${list(run(1, k))}. The raft has stopped at ${fractionWords(ans)}!`,
        numbersUsed: move ? [start, by] : [k],
      };
    },
  };
}

const UNIT_DENS = [2, 3, 4, 5, 6, 8, 10];

const riverRace: QuestionTemplate = {
  id: 'ff-compare-add.river-race',
  skillId: 'ff-compare-add',
  difficulty: 3,
  approvedBy: null,
  answerFormat: 'fraction',
  generate: (rng) => {
    const dens = shuffle(rng, UNIT_DENS).slice(0, 4);
    const lo = Math.min(...dens);
    const hi = Math.max(...dens);
    const ans = fc(1, lo);
    const mistakeFor: Record<number, MistakeTag> = {};
    for (const d of dens) if (d !== lo) mistakeFor[fc(1, d)] = d === hi ? 'bigger-denominator-bigger-part' : 'guess';
    return {
      prompt: 'Which goes furthest down the river?',
      speech: 'Each raft goes a unit fraction of the way down the river. Which one goes furthest?',
      visual: { kind: 'none', caption: 'Which is the biggest?' },
      choices: shuffle(rng, dens.map((d) => fc(1, d))),
      mistakeFor,
      answer: ans,
      hints: ['The bottom number says how many equal parts the river is cut into.', 'Fewer parts means each part is bigger.'],
      hintVisuals: [
        { kind: 'fractionShape', shape: 'bar', parts: hi, shaded: 1, countParts: true, caption: `1/${hi}: ${hi} parts` },
        { kind: 'fractionShape', shape: 'bar', parts: lo, shaded: 1, countParts: true, caption: `1/${lo}: ${lo} parts` },
        { kind: 'fractionShape', shape: 'bar', parts: lo, shaded: 1, caption: `1/${lo} is the biggest` },
      ],
      walkthrough: `${fractionWords(ans)} cuts the river into only ${lo} parts, the fewest, so each part is the biggest. The answer is ${fractionWords(ans)}!`,
      numbersUsed: dens,
    };
  },
};

const fishingLine: QuestionTemplate = {
  id: 'ff-compare-add.fishing-line',
  skillId: 'ff-compare-add',
  difficulty: 4,
  approvedBy: null,
  answerFormat: 'fraction',
  generate: (rng) => {
    const d = pick(rng, [5, 6, 7, 8, 9, 10]);
    const add = rng() < 0.6;
    let a: number;
    let b: number;
    if (add) {
      a = randInt(rng, 1, d - 2);
      b = randInt(rng, 1, d - 1 - a);
    } else {
      a = randInt(rng, 2, d - 1);
      b = randInt(rng, 1, a - 1);
    }
    const top = add ? a + b : a - b;
    const ans = fc(top, d);
    const word = add ? 'add' : 'take away';
    const v: Visual = { kind: 'fractionShape', shape: 'bar', parts: d, shaded: a };
    const wrongs: [number, MistakeTag][] = [
      [add ? fc(top, d * 2) : fc(top, 0), 'added-the-denominators'],
      [fc(top + 1, d), 'off-by-one'],
      [fc(top - 1, d), 'off-by-one'],
      [fc(add ? a - b : a + b, d), 'added-instead-of-subtracted'],
    ];
    return {
      prompt: `${a}/${d} ${add ? '+' : '−'} ${b}/${d} = ?`,
      speech: `Coco's fishing line! What is ${fractionWords(fc(a, d))} ${word} ${fractionWords(fc(b, d))}?`,
      visual: v,
      ...tiles(rng, ans, wrongs.filter(([c]) => proper(c)), run(1, d - 1).map((j) => fc(j, d))),
      answer: ans,
      hints: [`The bottom numbers are the same: they are all ${fractionWords(fc(2, d)).split(' ')[1]}. That stays the same.`, `Just ${word} the top numbers: ${a} ${word} ${b}.`],
      hintVisuals: [
        { ...v, countParts: true },
        { ...v, shaded: top, countParts: true, caption: `${a} ${add ? '+' : '−'} ${b} = ${top}` },
        { ...v, shaded: top, caption: `${a}/${d} ${add ? '+' : '−'} ${b}/${d} = ${top}/${d}` },
      ],
      walkthrough: `The parts are the same size, so only the top numbers change. ${a} ${word} ${b} is ${top}, so the answer is ${fractionWords(ans)}!`,
      numbersUsed: [a, b, d],
    };
  },
};

// ───────────── Measure Jungle, Year 3: Jungle Builder, with Tilly ─────────────

function pen(id: string, difficulty: 2 | 3, square: boolean): QuestionTemplate {
  return {
    id,
    skillId: 'mj-perimeter',
    difficulty,
    approvedBy: null,
    generate: (rng) => {
      const animal = pick(rng, ['giraffe', 'zebra', 'elephant', 'tiger', 'hippo']);
      const w = square ? randInt(rng, 2, 9) : randInt(rng, 4, 12);
      let h = square ? w : randInt(rng, 2, 9);
      if (!square && h === w) h = w - 1;
      const ans = 2 * (w + h);
      const v: Visual = { kind: 'pen', width: w, height: h, unit: 'm' };
      const sides = [w, h, w, h];
      const running = sides.map((_, i) => sides.slice(0, i + 1).reduce((s, x) => s + x, 0));
      return {
        prompt: `How much fence for the ${animal} pen? (m)`,
        speech: `Tilly is building a ${animal} pen. The fence goes all the way round. How many metres of fence does she need?`,
        visual: v,
        ...buildChoices(rng, ans, [[w + h, 'missed-a-side'], [ans - h, 'missed-a-side'], [w * h, 'counted-wrong-feature'], [ans + 1, 'off-by-one']], { min: 1 }),
        answer: ans,
        hints: [
          square ? 'A square has 4 sides, all the same length.' : 'The fence goes along all 4 sides. Opposite sides are the same length.',
          `Add all 4 sides: ${list(sides)}.`,
        ],
        hintVisuals: [
          { ...v, walked: 1 },
          { ...v, walked: 2 },
          { ...v, walked: 4, caption: `${sides.join(' + ')} = ${ans} m` },
        ],
        walkthrough: `Walk round the pen: ${list(running)}. Tilly needs ${ans} metres of fence!`,
        numbersUsed: [w, h],
      };
    },
  };
}

// ───────────── Clock Island, Year 3: the ranger hut clocks ─────────────

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const ROMAN_SAID: Record<number, string> = {
  4: 'I before V means one less than five',
  9: 'I before X means one less than ten',
  6: 'V then I means five and one more',
  11: 'X then I means ten and one more',
  3: 'Three I letters make 1, 2, 3',
  7: 'V then two I letters means five and two more',
  8: 'V then three I letters means five and three more',
  12: 'X then two I letters means ten and two more',
};

const roman: QuestionTemplate = {
  id: 'ci-roman-24h.roman',
  skillId: 'ci-roman-24h',
  difficulty: 3,
  approvedBy: null,
  generate: (rng) => {
    const n = pick(rng, [3, 4, 6, 7, 8, 9, 11, 12]);
    const text = ROMAN[n];
    // Reading backwards: IV as 6, IX as 11 (and the other way round).
    const flip: Record<number, number> = { 4: 6, 6: 4, 9: 11, 11: 9 };
    const wrongs: [number, MistakeTag][] = [];
    if (flip[n]) wrongs.push([flip[n], 'reversed-digits']);
    wrongs.push([n + 1, 'off-by-one'], [n - 1, 'off-by-one'], [text.length, 'counted-wrong-feature']);
    const parts = text.split('');
    return {
      prompt: `The ranger hut clock says ${text}. Which number is it?`,
      speech: 'The ranger hut clock uses Roman numerals. Which number is this one?',
      visual: { kind: 'sign', text, style: 'roman' },
      ...buildChoices(rng, n, wrongs, { min: 1, max: 12 }),
      answer: n,
      hints: ['I is 1, V is 5 and X is 10.', 'A smaller letter before a bigger one means take it away. After it means add it on.'],
      hintVisuals: [
        { kind: 'sign', text: 'I = 1   V = 5   X = 10', style: 'roman' },
        { kind: 'sign', text: parts.join(' · '), style: 'roman' },
        { kind: 'clock', hour: n, minute: 0, caption: `${text} = ${n}` },
      ],
      walkthrough: `${ROMAN_SAID[n]}. It's ${n}!`,
      numbersUsed: [n],
    };
  },
};

const HOUR_WORDS: Record<number, string> = { 13: 'thirteen', 14: 'fourteen', 15: 'fifteen', 16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty', 21: 'twenty-one', 22: 'twenty-two', 23: 'twenty-three' };

const twentyFour: QuestionTemplate = {
  id: 'ci-roman-24h.24-hour',
  skillId: 'ci-roman-24h',
  difficulty: 4,
  approvedBy: null,
  answerFormat: 'time',
  generate: (rng) => {
    const h24 = randInt(rng, 13, 23);
    const m = pick(rng, [0, 30]);
    const h = h24 - 12;
    const ans = timeCode(h, m);
    const dropTen = h24 % 10;
    const wrongs: [number, MistakeTag][] = [];
    if (dropTen >= 1 && dropTen <= 12 && dropTen !== h) wrongs.push([timeCode(dropTen, m), 'place-value-confusion']);
    if (h24 - 10 <= 12 && h24 - 10 !== h) wrongs.push([timeCode(h24 - 10, m), 'place-value-confusion']);
    wrongs.push([timeCode(h === 12 ? 1 : h + 1, m), 'off-by-one'], [timeCode(h === 1 ? 12 : h - 1, m), 'off-by-one'], [timeCode(h, m === 0 ? 30 : 0), 'guess']);
    const digital = `${h24}:${m === 0 ? '00' : '30'}`;
    const said = `${HOUR_WORDS[h24]} ${m === 0 ? 'hundred' : 'thirty'}`;
    return {
      prompt: `The ranger hut clock says ${digital}. What time is that?`,
      speech: `The ranger hut clock uses the 24-hour clock. It says ${said}. What time is that in the afternoon or evening?`,
      visual: { kind: 'sign', text: digital, style: 'digital' },
      ...tiles(rng, ans, wrongs),
      answer: ans,
      hints: ['After 12 midday, the 24-hour clock keeps counting on: 13, 14, 15 and so on.', `Take away 12 from the hours: ${h24} take away 12.`],
      hintVisuals: [
        { kind: 'sign', text: '12:00 → 13:00 → 14:00', style: 'digital' },
        { kind: 'sign', text: `${h24} − 12 = ${h}`, style: 'digital' },
        { kind: 'clock', hour: h, minute: m, caption: `${digital} = ${timeWords(ans)}` },
      ],
      walkthrough: `${h24} take away 12 is ${h}, so ${said} is ${timeWords(ans)} in the ${h24 < 17 ? 'afternoon' : 'evening'}!`,
      numbersUsed: [h24, m],
    };
  },
};

export const CREW_TEMPLATES: QuestionTemplate[] = [
  // Year 1
  crabHop('cc-count-100.crab-hop', 1, 'forwards'),
  crabHop('cc-count-100.crab-back', 2, 'backwards'),
  crabHop('cc-count-100.crab-words', 3, 'words'),
  lighthouse('bb-bonds-10.lighthouse', 'bb-bonds-10', 2, 10, false),
  lighthouse('bb-bonds-20.lighthouse', 'bb-bonds-20', 2, 20, false),
  lighthouse('bb-bonds-20.tides', 'bb-bonds-20', 3, 20, true),
  bunTray,
  shareOut('tt-groups.bun-share', 'tt-groups', 3, { most: 4, things: 'buns', places: 'plates', story: 'Monty is serving buns at the bakery.' }),
  picnic('ff-half.picnic', 'ff-half', 2),
  picnic('ff-quarter.picnic', 'ff-quarter', 4),
  ...tillySorts,
  shareOut('sv-share-out.nests', 'sv-share-out', 1, { most: 2, things: 'gems', places: 'nests', story: 'Ember has found some shiny gems.' }),
  shareOut('sv-share-out.three-nests', 'sv-share-out', 2, { most: 3, things: 'gems', places: 'nests', story: 'Ember has found some shiny gems.' }),
  // Year 2
  igloo,
  beakBattle,
  bridgeFixer,
  cakeScales,
  // Year 3
  launchRead,
  launchMore,
  treasury('co-column.add', 3, '+'),
  treasury('co-column.take-away', 4, '-'),
  lavaSplit,
  lavaShare,
  raft('ff-tenths.raft', 3, false),
  raft('ff-tenths.paddle', 4, true),
  riverRace,
  fishingLine,
  pen('mj-perimeter.square-pen', 2, true),
  pen('mj-perimeter.pen', 3, false),
  roman,
  twentyFour,
];
