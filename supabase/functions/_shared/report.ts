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
  guess: 'Possibly a guess',
} as const;
export type MistakeKey = keyof typeof MISTAKE_TEXT;

/**
 * The approved list of 2-minute home activities, one or more per skill. The AI never
 * writes an activity: it is only ever picked from here, by skill.
 */
export const HOME_ACTIVITIES: Record<string, string[]> = {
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
  const working = input.skills.find((s) => s.year <= input.schoolYear + 1 && (input.mastery[s.id] ?? 0) < MASTERED);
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
