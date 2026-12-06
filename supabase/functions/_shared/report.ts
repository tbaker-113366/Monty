// The Sunday report, worked out from a week of play. Pure code with no imports, so the
// web app (parent dashboard) and the weekly-report edge function (Deno) share it.

export const MASTERED = 80;
export const REPORT_TZ = 'Europe/London';

/** What each mistake tag means, for parents. */
export const MISTAKE_TEXT = {
  'off-by-one': 'Counted one too many or one too few',
  'reversed-digits': 'Swapped the tens and ones (like 41 for 14)',
  'counted-on-from-wrong-number': 'Counted on from the wrong number (like 8 + 5 = 12)',
  'added-instead-of-subtracted': 'Went the wrong way: more instead of less, or less instead of more',
  'place-value-confusion': 'Mixed up tens and ones (or hundreds and tens)',
  'bond-confusion': 'Used the wrong number bond',
  'added-instead-of-multiplied': 'Added the numbers instead of multiplying (like 3 × 4 = 7)',
  'wrong-times-table-fact': 'Landed on a neighbouring times-table fact',
  'divided-by-wrong-number': 'Shared into the wrong number of groups',
  'bigger-denominator-bigger-part': 'Thought a bigger bottom number means a bigger part (like 1/4 bigger than 1/2)',
  'shaded-over-unshaded': 'Compared shaded parts with unshaded parts (like 1/3 for 1/4)',
  'gave-the-whole-amount': 'Gave the whole amount instead of the fraction of it',
  'unshaded-part': 'Named the part that is not shaded',
  'counted-coins-not-value': 'Counted the coins instead of adding up what they are worth',
  'hour-and-minute-hands-swapped': 'Mixed up the hour hand and the minute hand',
  'read-the-wrong-hour': 'Read the wrong hour when the short hand was between two numbers',
  'past-and-to-mixed-up': "Mixed up 'past' and 'to' (quarter past for quarter to)",
  'read-number-not-minutes': 'Read the number the long hand points at, not the minutes (4 instead of 20 past)',
  'counted-back-wrong': 'Counted the starting number when counting back (like 9 − 3 = 7)',
  'measured-from-one': 'Measured from 1 on the ruler instead of from 0',
  'taller-and-shorter-mixed-up': 'Mixed up tallest and shortest, or longest and shortest',
  'misread-the-chart': 'Read the wrong row or column of a chart',
  'missed-the-key': "Counted the pictures but forgot each one stands for 2",
  'wrong-step': 'Counted on in the wrong step (like 2s instead of 5s)',
  'odd-and-even-mixed-up': 'Mixed up odd and even numbers',
  'shared-unequally': 'Shared into groups that were not equal',
  'doubled-instead-of-halved': 'Doubled instead of halving, or the other way round',
  'left-and-right-mixed-up': 'Mixed up left and right',
  'turned-the-wrong-way': 'Turned the wrong way (anticlockwise instead of clockwise)',
  'shape-names-mixed-up': 'Mixed up the names of two shapes',
  'counted-wrong-feature': 'Counted the wrong thing (like corners instead of faces)',
  'added-the-denominators': 'Added the bottom numbers of fractions as well as the top (like 2/7 + 3/7 = 5/14)',
  'forgot-to-exchange': 'Forgot to exchange 10 ones for a ten (or a ten for 10 ones) in a column sum',
  'missed-a-side': 'Added only some of the sides when finding the perimeter',
  'split-but-not-multiplied': 'Split the number into tens and ones but only multiplied one part',
  guess: 'Possibly a guess',
} as const;
export type MistakeKey = keyof typeof MISTAKE_TEXT;

/**
 * The approved list of 2-minute home activities, one or more per skill. The AI never
 * writes an activity: it is only ever picked from here, by skill.
 */
export const HOME_ACTIVITIES: Record<string, string[]> = {
  'cc-count-100': [
    'Count together from a number in the 90s up past 100, then back down again. Try starting at 97.',
    'Write a few numbers to 100 on sticky notes, with one missing from a run (like 46, 47, __, 49). Ask what goes in the gap.',
  ],
  'td-sort-count': [
    'Tip out some socks, toys or cutlery. Sort them into groups, count each group, and ask which has the most and which has the fewest.',
    'Count the red cars and the blue cars you pass on a short walk. Which colour had more?',
  ],
  'sv-share-out': [
    'Share 10 grapes (or pieces of pasta) fairly between two teddies, one at a time. Do they each get the same?',
    'Ask them to deal out 12 cards between 3 people, one each in turn. How many does each person get?',
  ],
  'co-column': [
    'Write a sum like 256 + 138 in columns. Ask for a guess first ("about 400?"), then add the ones, tens and hundreds together.',
    'Take away in columns, like 452 − 127. Then check by adding the answer back on: do you get 452 again?',
  ],
  'sv-split-multiply': [
    'Try 23 × 4 together: 20 × 4 is 80, and 3 × 4 is 12, so 80 + 12 = 92. Then try 34 × 3.',
    'Share 48 sweets (or counters) between 4: 40 shared by 4 is 10 each, and 8 shared by 4 is 2 more. That makes 12 each.',
  ],
  'ff-tenths': [
    'Draw a line from 0 to 1 and mark 10 equal steps. Count along together: one tenth, two tenths… up to ten tenths, one whole.',
    'Cut a strip of paper into 10 equal parts. Colour some in and ask how many tenths are coloured.',
  ],
  'ff-compare-add': [
    'Fold one strip of paper into thirds and another into fifths. Which is bigger, one third or one fifth? Why?',
    'Cut a cake (or a paper circle) into 7 slices. If you eat 2 and then 3 more, how many sevenths have gone?',
  ],
  'mj-perimeter': [
    'Measure the edges of a book or a table with a ruler or with hand-spans, then add all four sides together.',
    'Walk round the edge of a rug counting steps for each side. The total is the perimeter.',
  ],
  'ci-roman-24h': [
    'Find a clock with Roman numerals (or draw one). Which numeral is 4? Which is 9? Spot the pattern: IV is one before five.',
    'At teatime, say the time on the 24-hour clock together: 5 o\'clock in the afternoon is 17:00.',
  ],
  'cc-count-20': [
    'Tip out a handful of pasta (up to 20). Ask them to count it by moving each piece as they say the number.',
    'Count the stairs together on the way up to bed, touching each step.',
  ],
  'cc-one-more-less': [
    'Say a number under 20. They say one more and one less. Then swap so they quiz you.',
    'Line up some toys. Add one: "How many now?" Take one away: "And now?"',
  ],
  'cc-tens-ones': [
    'Make a two-digit number with bundles of 10 straws (or pencils) and single ones. Ask how many tens and how many ones.',
    'Spot a two-digit number on a bus or door. Ask: "How many tens? How many ones?"',
  ],
  'cc-compare': [
    'Each pick a two-digit number from a house number or receipt. Whose is bigger? How do they know?',
  ],
  'cc-hto': [
    'Write a three-digit number. Ask what each digit is worth, like "the 4 in 341 is 40".',
  ],
  'cc-10-100-more-less': [
    'Say a three-digit number. They say 10 more, then 100 more. Which digit changed each time?',
  ],
  'bb-bonds-10': [
    'Hold up some fingers (out of 10). Ask how many are folded down. Swap roles.',
    'Put 10 small things under a cup, take some out. They work out how many are still hiding.',
  ],
  'bb-bridge-10': [
    'For 8 + 5, ask "how many to make 10?" first (2), then "how many are left to add?" (3). Try a few more.',
  ],
  'bb-bonds-20': [
    'Use two hands and two feet as 20 fingers and toes. Hide some: how many are hiding?',
  ],
  'bb-tens-100': [
    'Count in tens to 100 together, then ask: "30 and what makes 100?" Try 60, 20, 90.',
  ],
  'bb-bonds-100': [
    'At the shop, pretend everything costs under £1. "It costs 45p. How much change from £1?"',
  ],
  'pp-add-20': [
    'Roll two dice (or pick two cards), then add 10 to one of them. Add the numbers by counting on from the bigger one.',
    'Say a number from 10 to 15. They add 3 by counting on out loud. Then try adding 4.',
  ],
  'pp-sub-20': [
    'Line up 15 toys. Take some away and ask how many are left. Count back together to check.',
  ],
  'pp-add-tens': [
    'Say a two-digit number like 34. Take turns adding 10 each time: 44, 54, 64… Which digit keeps changing?',
  ],
  'pp-add-ones': [
    'Try 38 + 5 together: "How many to get to 40?" (2), "and how many left?" (3), so 43. Try a few more.',
  ],
  'pp-sub-tens-3d': [
    'Say a three-digit number like 365. Take away 20, then 30. Which digit changes? Which stay the same?',
  ],
  'tt-groups': [
    'Put socks into pairs. Count the pairs in 2s: 2, 4, 6… How many socks altogether?',
  ],
  'tt-tables-2-5-10': [
    'Count in 5s on the way to school, one number per lamp post (or every 5 steps). Then try 2s and 10s.',
    'Ask "How many fingers on 4 hands?" Count in 5s to find out. Try 3 hands, 6 hands.',
  ],
  'tt-share': [
    'Share 12 grapes or pieces of pasta between 3 teddies, one at a time. How many does each get?',
  ],
  'tt-tables-3-4-8': [
    'Count in 4s while doing star jumps: 4, 8, 12… How far can they get? Then try 3s.',
  ],
  'ff-half': [
    'Cut a slice of toast or a sandwich into two equal halves. Are they really the same size? Then share 8 grapes in half.',
  ],
  'ff-quarter': [
    'Fold a piece of paper into 4 equal parts. Colour one quarter. Then share 12 raisins into quarters.',
  ],
  'ff-name': [
    'Cut a pizza or a paper circle into 4 equal parts. Take some away and ask: what fraction is left?',
  ],
  'ff-of-amount': [
    'Share 15 small things into 3 equal groups. What is one third? Two thirds?',
  ],
  'co-coins': [
    'Put out a few 1p, 2p and 5p coins. Ask them to count how much money there is, starting with the biggest coin.',
  ],
  'co-total': [
    'Play shop with real coins. Price a toy at 37p and let them choose coins to pay exactly.',
  ],
  'co-change': [
    'Play shop: things cost under £1 and they pay with a £1 coin. Count up to work out the change together.',
  ],
  'ci-oclock-half': [
    'At o\'clock or half past, ask them to look at a clock and tell you the time. Which hand is the hour?',
  ],
  'ci-quarter': [
    'When it is quarter past or quarter to, point at a clock and ask what time it is. Where is the long hand?',
  ],
  'ci-five-minutes': [
    'At any time, ask them to count in 5s round the clock to the long hand. How many minutes past is it?',
  ],
  'ci-duration': [
    'Time something real: "Teeth starts at 7:10 and ends at 7:15. How many minutes was that?"',
  ],
  'mg-take-10': ['Put 10 grapes on a plate. Eat some! Ask: "How many did I take away? How many are left?"'],
  'mg-count-back': ['Count back from 20 together while jumping down the stairs, one number per step.'],
  'mg-difference': ['Build two towers of bricks. Ask: "How many more does the tall one have?" Count on from the short one.'],
  'mg-sub-2digit': ['Ask a take-away you might meet in a shop: "I had 42p and spent 7p. What is left?"'],
  'mj-taller': ['Line up three toys or family members. Ask who is tallest and who is shortest.'],
  'mj-ruler': ['Measure a spoon, a pencil and a sock with a ruler. Remind them to start at 0.'],
  'mj-order': ['Measure three things in centimetres and put them in order, shortest first.'],
  'mj-metres': ['Measure their height with a tape measure: "1 metre and how many centimetres?"'],
  'td-tally': ['Keep a tally of red cars on a walk. Draw the fifth line across each gate of four.'],
  'td-pictogram': ['Draw a quick picture chart of the family\'s favourite fruit. Ask which has the most.'],
  'td-block-graph': ['Stack bricks into towers for each colour of sweets in a bag. Ask: "How many more red than green?"'],
  'td-key': ['Make a picture chart where one smiley face means 2 people. How many people do 3 faces show?'],
  'pr-shape-pattern': ['Make a pattern with spoons and forks (spoon, fork, spoon, fork). Ask what comes next.'],
  'pr-count-2-5-10': ['Count socks in pairs: 2, 4, 6… Then count 5p coins: 5, 10, 15…'],
  'pr-odd-even': ['Share some pasta between two plates. If one is left over, the number was odd!'],
  'pr-count-big-steps': ['Count in 50s together while doing star jumps: 50, 100, 150… up to 500.'],
  'sv-share': ['Share 12 raisins between 3 teddies, one at a time. Ask how many each teddy got.'],
  'sv-groups': ['Put 15 buttons into groups of 5. How many groups?'],
  'sv-divide-2-5-10': ['Ask: "20 biscuits shared by 5 people. How many each?" Use real biscuits if you can!'],
  'sv-divide-3-4-8': ['Deal a pack of cards to 4 players. Before you count, guess how many each player will get.'],
  'cd-doubles-10': ['Hold up fingers on one hand. They show the same on the other hand. How many altogether?'],
  'cd-doubles-20': ['Use dominoes with the same number on each half. Ask for the double straight away.'],
  'cd-halves': ['Cut a pizza or cake in half and share the toppings fairly between the halves.'],
  'cd-near-doubles': ['Ask "What is 6 + 6? So what is 6 + 7?" Show them one more than the double.'],
  'cp-left-right': ['Play "Monty says": "Touch your left ear! Hop on your right foot!"'],
  'cp-turns': ['Stand up and make quarter turns and half turns together. Which way are you facing now?'],
  'cp-compass': ['Find north with a phone compass. Then point to east, south and west.'],
  'ss-2d-names': ['Go on a shape hunt around the kitchen: a circle plate, a rectangle door, a square tile.'],
  'ss-3d-names': ['Find a cube (dice), a cylinder (tin) and a sphere (ball) at home.'],
  'ss-sides': ['Draw shapes and count the sides together, then the corners.'],
  'ss-faces': ['Hold a cereal box. Count its flat faces by touching each one.'],
  'ss-right-angles': ['Make a right-angle checker by folding paper twice. Find square corners around the house.'],
};

export interface ReportSkill {
  id: string;
  name: string;
  year: number;
}

export interface ReportAttempt {
  templateId: string;
  isCorrect: boolean;
  hintsUsed: number;
  mistakeTag: string | null;
  createdAt: string;
}

export interface ReportInput {
  now: Date;
  schoolYear: number;
  /** Skills in the worlds that are live, with their curriculum year. */
  skills: ReportSkill[];
  mastery: Record<string, number>;
  /** Skills mastered at the time of last week's report, if there was one. */
  previouslyMastered: string[] | null;
  sessions: { startedAt: string; endedAt: string | null }[];
  attempts: ReportAttempt[];
}

export interface ReportFacts {
  /** First and last local dates covered (7 days ending yesterday's date, or today on the dashboard). */
  from: string;
  to: string;
  daysPlayed: number;
  minutes: number;
  questions: number;
  firstTryRate: number | null;
  /** Newly mastered since last week's report; on the first report, everything secure so far. */
  skillsMastered: string[];
  firstReport: boolean;
  skillToWatch: string | null;
  mistakePattern: { tag: MistakeKey; text: string; count: number } | null;
  homeActivity: { skill: string; text: string } | null;
  readyForNextYear: boolean;
  /** Snapshot stored with the report so next week can tell what is newly mastered. */
  masteredNow: string[];
}

export const tzDate = (d: Date, tz = REPORT_TZ) => d.toLocaleDateString('en-CA', { timeZone: tz });

const skillOf = (templateId: string) => templateId.split('.')[0];

/** A stable pick, so the same week always gets the same activity. */
function pick<T>(items: T[], seed: string): T {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return items[h % items.length];
}

export function buildReport(input: ReportInput): ReportFacts {
  const to = tzDate(input.now);
  const fromDate = new Date(input.now.getTime() - 6 * 86400000);
  const from = tzDate(fromDate);
  const inWeek = (iso: string) => {
    const d = tzDate(new Date(iso));
    return d >= from && d <= to;
  };

  const sessions = input.sessions.filter((s) => s.endedAt && inWeek(s.endedAt));
  const days = new Set(sessions.map((s) => tzDate(new Date(s.endedAt!))));
  const minutes = Math.round(
    sessions.reduce(
      (n, s) => n + Math.min(30, Math.max(0, (new Date(s.endedAt!).getTime() - new Date(s.startedAt).getTime()) / 60000)),
      0,
    ),
  );

  const attempts = input.attempts.filter((a) => inWeek(a.createdAt));
  const name = new Map(input.skills.map((s) => [s.id, s.name]));
  const known = (id: string) => name.has(id);

  // Each correct row is one question answered; wrong rows are extra taps on the way.
  const questions = attempts.filter((a) => a.isCorrect).length;
  const firstTry = attempts.filter((a) => a.isCorrect && a.hintsUsed === 0).length;
  const firstTryRate = attempts.length ? Math.round((firstTry / attempts.length) * 100) : null;

  const masteredNow = input.skills.filter((s) => (input.mastery[s.id] ?? 0) >= MASTERED).map((s) => s.id);
  // With no earlier report there is nothing to compare with (the warm-up places a child),
  // so the first report lists what is secure so far rather than claiming it was learnt this week.
  const firstReport = input.previouslyMastered === null;
  const newly = firstReport ? masteredNow : masteredNow.filter((id) => !input.previouslyMastered!.includes(id));

  // Skill to watch: practised this week, not mastered, lowest share of right-first-time taps.
  const perSkill = new Map<string, { taps: number; good: number }>();
  for (const a of attempts) {
    const id = skillOf(a.templateId);
    if (!known(id)) continue;
    const p = perSkill.get(id) ?? { taps: 0, good: 0 };
    p.taps += 1;
    if (a.isCorrect && a.hintsUsed === 0) p.good += 1;
    perSkill.set(id, p);
  }
  const watch = [...perSkill.entries()]
    .filter(([id, p]) => p.taps >= 3 && (input.mastery[id] ?? 0) < MASTERED && p.good / p.taps < 0.7)
    .sort((a, b) => a[1].good / a[1].taps - b[1].good / b[1].taps)[0]?.[0] ?? null;

  const tags = new Map<MistakeKey, number>();
  for (const a of attempts) {
    if (a.mistakeTag && a.mistakeTag !== 'guess' && a.mistakeTag in MISTAKE_TEXT) {
      const t = a.mistakeTag as MistakeKey;
      tags.set(t, (tags.get(t) ?? 0) + 1);
    }
  }
  const top = [...tags.entries()].sort((a, b) => b[1] - a[1])[0];
  const mistakePattern = top && top[1] >= 2 ? { tag: top[0], text: MISTAKE_TEXT[top[0]], count: top[1] } : null;

  // Home activity: for the skill to watch, else the skill they're working on now.
  // Their own year's work first: earlier years' skills count as learned until they slip.
  const working =
    input.skills.find((s) => s.year === input.schoolYear && (input.mastery[s.id] ?? 0) < MASTERED) ??
    input.skills.find((s) => s.year <= input.schoolYear + 1 && (input.mastery[s.id] ?? 0) < MASTERED);
  const activitySkill = watch ?? working?.id ?? null;
  const options = activitySkill ? HOME_ACTIVITIES[activitySkill] : undefined;
  const homeActivity = activitySkill && options?.length ? { skill: name.get(activitySkill)!, text: pick(options, from + activitySkill) } : null;

  // Ready when every skill up to and including their year is mastered.
  const upToYear = input.skills.filter((s) => s.year <= input.schoolYear);
  const readyForNextYear = input.schoolYear < 3 && upToYear.length > 0 && upToYear.every((s) => masteredNow.includes(s.id));

  return {
    from,
    to,
    daysPlayed: days.size,
    minutes,
    questions,
    firstTryRate,
    skillsMastered: newly.map((id) => name.get(id)!),
    firstReport,
    skillToWatch: watch ? name.get(watch)! : null,
    mistakePattern,
    homeActivity,
    readyForNextYear,
    masteredNow,
  };
}

/** The summary used when the AI is off, unavailable or declines. Plain, warm, short. */
export function templateSummary(f: ReportFacts, nickname: string): string {
  if (f.daysPlayed === 0) return `${nickname} didn't play with Monty this week. A few minutes a day is plenty, whenever suits you.`;
  const time = f.minutes < 1 ? 'under a minute' : `about ${f.minutes} minute${f.minutes === 1 ? '' : 's'}`;
  const parts = [
    `${nickname} played on ${f.daysPlayed} day${f.daysPlayed === 1 ? '' : 's'} this week, for ${time} in all, and answered ${f.questions} question${f.questions === 1 ? '' : 's'}.`,
  ];
  if (f.skillsMastered.length && !f.firstReport) parts.push(`New this week: ${f.skillsMastered.join(', ')}.`);
  if (f.skillToWatch) parts.push(`${f.skillToWatch} is the one to keep an eye on.`);
  else parts.push('Nothing tricky stood out.');
  return parts.join(' ');
}
