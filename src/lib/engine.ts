import { TEMPLATES, templatesForSkill } from './content/templates';
import type { MistakeTag, Question, QuestionTemplate, Rng, WorldId, Year } from './content/types';
import { SKILLS, WORLDS, skillById, skillsInWorld } from './content/worlds';

export type Mastery = Record<string, number>; // skill id → 0–100

export const MASTERED = 80;
export const SESSION_LENGTH = 8;
export const WARMUP_LENGTH = 10;
export const BREAK_AFTER_MS = 10 * 60 * 1000;

/** Small seeded generator so tests and replays are repeatable. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let questionCounter = 0;
export function makeQuestion(template: QuestionTemplate, rng: Rng = Math.random, focus?: readonly number[]): Question {
  questionCounter += 1;
  const narrowed = focus && template.focus ? focus : undefined;
  return {
    id: `${template.id}#${Date.now().toString(36)}${questionCounter}`,
    templateId: template.id,
    skillId: template.skillId,
    difficulty: template.difficulty,
    answerFormat: template.answerFormat,
    labels: template.labels,
    ...template.generate(rng, narrowed),
    ...(narrowed ? { focus: narrowed } : {}),
  };
}

/** What a child's recent answers say about one skill. */
export interface Weakness {
  wrong: number;
  total: number;
  /** Templates (ways of asking) answered wrong lately. */
  wrongTemplates: Set<string>;
  /** How often each mistake came up. */
  tags: Map<MistakeTag, number>;
}

/** An answer from the child's history, as the data layer keeps it. */
export type PastAnswer = { templateId: string; isCorrect: boolean; mistakeTag: MistakeTag | null };

/** Recent answers, by skill: where the child keeps slipping, and how. */
export function weakSpots(history: PastAnswer[]): Map<string, Weakness> {
  const out = new Map<string, Weakness>();
  for (const a of history) {
    const skillId = templateById(a.templateId)?.skillId ?? a.templateId.split('.')[0];
    const w = out.get(skillId) ?? { wrong: 0, total: 0, wrongTemplates: new Set<string>(), tags: new Map<MistakeTag, number>() };
    w.total += 1;
    if (!a.isCorrect) {
      w.wrong += 1;
      w.wrongTemplates.add(a.templateId);
      if (a.mistakeTag && a.mistakeTag !== 'guess') w.tags.set(a.mistakeTag, (w.tags.get(a.mistakeTag) ?? 0) + 1);
    }
    out.set(skillId, w);
  }
  return out;
}

/** The mistake a child has made at least twice lately in a skill, if any. */
const repeatedMistake = (w?: Weakness) => {
  let best: MistakeTag | undefined;
  let most = 1;
  for (const [tag, n] of w?.tags ?? []) if (n > most) [best, most] = [tag, n];
  return best;
};

const canShowCache = new Map<string, boolean>();
/** Whether a template's questions can offer this mistake as a wrong answer, so the child meets it again. */
function canShow(t: QuestionTemplate, tag: MistakeTag) {
  const key = `${t.id}|${tag}`;
  if (!canShowCache.has(key)) {
    let yes = false;
    for (let seed = 1; seed <= 6 && !yes; seed++) {
      const q = makeQuestion(t, mulberry32(seed));
      const i = q.interaction;
      yes = Object.values(q.mistakeFor).includes(tag) || (!!i && 'mistake' in i && i.mistake === tag);
    }
    canShowCache.set(key, yes);
  }
  return canShowCache.get(key)!;
}

/**
 * Picks a template for a skill, easier ones while the skill is new. Within a round each skill
 * is asked in different ways (`used`), and a skill the child keeps slipping on (`weak`) comes
 * in a way they haven't got wrong lately, with the mistake they keep making among the tiles.
 */
export function pickTemplate(
  skillId: string,
  mastery: number,
  rng: Rng = Math.random,
  opts: { used?: Map<string, number>; weak?: Weakness; focus?: readonly number[] } = {},
): QuestionTemplate {
  const all = templatesForSkill(skillId);
  // A task on part of a skill (just the 4 times table) uses only the ways of asking that can keep to it.
  const focused = opts.focus ? all.filter((t) => t.focus?.some((p) => opts.focus!.includes(p))) : [];
  const options = (focused.length ? focused : all).sort((a, b) => a.difficulty - b.difficulty);
  if (options.length === 0) throw new Error(`No templates for skill ${skillId}`);
  if (options.length === 1) return options[0];
  // New skill: the easiest kind; getting there: any; nearly mastered: the hardest. Ties are picked
  // at random, so a session mixes tiles, keypads, sorting, matching and the rest.
  const lo = options[0].difficulty;
  const hi = options[options.length - 1].difficulty;
  let pool = mastery < 40 ? options.filter((t) => t.difficulty === lo) : mastery < 70 ? options : options.filter((t) => t.difficulty === hi);
  const { used, weak } = opts;
  const struggling = !!weak && weak.wrong > 0;
  // A tricky skill with only one or two ways at this level: bring in the nearest other ways too.
  if (struggling && pool.length < 3) {
    const mid = pool[0].difficulty;
    pool = [...options].sort((a, b) => Math.abs(a.difficulty - mid) - Math.abs(b.difficulty - mid) || a.difficulty - b.difficulty).slice(0, 3);
  }
  const tag = repeatedMistake(weak);
  const score = (t: QuestionTemplate) =>
    (used?.get(t.id) ?? 0) * 10 + (struggling && weak!.wrongTemplates.has(t.id) ? 3 : 0) - (tag && canShow(t, tag) ? 4 : 0);
  const best = Math.min(...pool.map(score));
  const top = pool.filter((t) => score(t) === best);
  return top[Math.floor(rng() * top.length)];
}

export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id);

// ───────────── Stars and mastery ─────────────

/** 3 stars first try, 2 after a hint, 1 after a walkthrough. Stars only for correct answers. */
export function starsFor(outcome: { correct: boolean; hintsUsed: number; sawWalkthrough: boolean }) {
  if (!outcome.correct) return 0;
  if (outcome.sawWalkthrough) return 1;
  return outcome.hintsUsed === 0 ? 3 : 2;
}

export function updateMastery(current: number, outcome: { correct: boolean; hintsUsed: number; sawWalkthrough: boolean }) {
  let delta: number;
  if (!outcome.correct) delta = -6;
  else if (outcome.sawWalkthrough) delta = 0;
  else if (outcome.hintsUsed === 0) delta = 12;
  else delta = 4;
  return Math.max(0, Math.min(100, current + delta));
}

// ───────────── Worlds ─────────────

/**
 * Skills a child should be working on in a world: their year and below. A world that starts
 * above their year (charts begin in Year 2) gives them its first year's skills instead.
 */
export function skillsForChild(world: WorldId, year: Year) {
  const all = skillsInWorld(world);
  const mine = all.filter((s) => s.year <= year);
  if (mine.length || !all.length) return mine;
  const first = Math.min(...all.map((s) => s.year));
  return all.filter((s) => s.year === first);
}

/**
 * The skills a world's stars count for a child: those of their own school year (or, where the
 * world has none, the nearest year below). Earlier years' skills are the stepping stones.
 */
export function yearSkills(world: WorldId, year: Year) {
  const mine = skillsForChild(world, year);
  if (!mine.length) return mine;
  const top = Math.max(...mine.map((s) => s.year));
  return mine.filter((s) => s.year === top);
}

/** A skill from an earlier year is secure until the child's answers drop it below this. */
export const STEP_BACK_BELOW = 60;

/**
 * How well a child knows a skill. Skills from earlier school years count as learned until the
 * child shows otherwise, so a Year 3 child starts on Year 3 work rather than counting to 20.
 */
export function masteryOf(skillId: string, year: Year, mastery: Mastery) {
  const m = mastery[skillId];
  if (m !== undefined) return m;
  const s = skillById(skillId);
  return s && s.year < year ? MASTERED : 0;
}

/** Whether a skill still needs teaching: own-year skills until mastered, earlier ones only if they slipped. */
const needsWork = (skillId: string, year: Year, mastery: Mastery) =>
  masteryOf(skillId, year, mastery) < ((skillById(skillId)?.year ?? year) < year ? STEP_BACK_BELOW : MASTERED);

/** 0–3 stars on the map: how much of the child's year in this world is mastered. */
export function worldStars(world: WorldId, year: Year, mastery: Mastery) {
  const skills = yearSkills(world, year);
  if (skills.length === 0) return 0;
  const done = skills.filter((s) => masteryOf(s.id, year, mastery) >= MASTERED).length / skills.length;
  return done >= 1 ? 3 : done >= 2 / 3 ? 2 : done >= 1 / 3 ? 1 : 0;
}

/** Average mastery of the child's year in a world. */
export function worldProgress(world: WorldId, year: Year, mastery: Mastery) {
  const skills = yearSkills(world, year);
  if (skills.length === 0) return 0;
  return skills.reduce((sum, s) => sum + Math.min(MASTERED, masteryOf(s.id, year, mastery)), 0) / (skills.length * MASTERED);
}

/** How much of the world before must be done (up to the child's year) to open the next. */
export const UNLOCK_AT = 0.5;

/**
 * The islands open one after another, like a journey: each world opens when the one
 * before it is half done (up to the child's year), or once the child has made a start
 * on it.
 */
export function isWorldUnlocked(world: WorldId, year: Year, mastery: Mastery): boolean {
  const w = WORLDS.find((x) => x.id === world)!;
  if (!w.available) return false;
  if (!w.requires) return true;
  if (skillsInWorld(world).some((s) => (mastery[s.id] ?? 0) > 0)) return true;
  return isWorldUnlocked(w.requires, year, mastery) && worldProgress(w.requires, year, mastery) >= UNLOCK_AT;
}

/**
 * Which island Monty suggests today: an open world with the most left to learn,
 * rotating by day so a child with several open worlds gets a mix.
 */
export function suggestedWorld(year: Year, mastery: Mastery, day = Math.floor(Date.now() / 86400000)): WorldId {
  const open = WORLDS.filter((w) => isWorldUnlocked(w.id, year, mastery));
  const unfinished = open.filter((w) => worldStars(w.id, year, mastery) < 3);
  const pool = unfinished.length ? unfinished : open;
  // Newest open world most days, others in turn so earlier worlds get revisited.
  return day % 3 === 0 ? pool[day % pool.length].id : pool[pool.length - 1].id;
}

/**
 * The skill to teach next in a world: the first one that needs work. An earlier year's skill
 * comes back only when the child's answers show it has slipped: that's the step back.
 */
export function frontierSkill(world: WorldId, year: Year, mastery: Mastery) {
  const skills = skillsForChild(world, year);
  return skills.find((s) => needsWork(s.id, year, mastery)) ?? skills[skills.length - 1];
}

// ───────────── Daily session ─────────────

/**
 * A session mixes review with one new skill: mostly the frontier skill, plus a
 * few questions on skills already learned so they stick.
 */
/** What a child would call "the same question": the same words and answer (the tiles may differ), or the same things to sort. */
export function sameKey(q: Question) {
  return [q.templateId, q.prompt, q.answer, q.interaction ? JSON.stringify(q.interaction) : ''].join('|');
}

/** Questions asked so far, each with when it was last asked. */
type Asked = Map<string, number>;

/**
 * Makes a question unlike those already asked, and notes it. Some skills only have a handful
 * (six shapes, four compass points): once they're all used, the one asked longest ago comes back.
 */
function freshQuestion(make: () => Question, asked: Asked, tries = 25) {
  let best = make();
  for (let i = 1; i < tries && asked.has(sameKey(best)); i++) {
    const q = make();
    if ((asked.get(sameKey(q)) ?? -1) < asked.get(sameKey(best))!) best = q;
  }
  asked.delete(sameKey(best));
  asked.set(sameKey(best), asked.size ? Math.max(...asked.values()) + 1 : 0);
  return best;
}

const askedFrom = (questions: Question[]): Asked => new Map(questions.map((q, i) => [sameKey(q), i]));

export function planSession(
  world: WorldId,
  year: Year,
  mastery: Mastery,
  rng: Rng = Math.random,
  length = SESSION_LENGTH,
  history: PastAnswer[] = [],
) {
  const weak = weakSpots(history);
  const m = (id: string) => masteryOf(id, year, mastery);
  const frontier = frontierSkill(world, year, mastery);
  // Review: skills the child has played, and their own year's. An earlier year's skill they've
  // never played isn't reviewed, so the round stays at their level.
  const learned = skillsForChild(world, year).filter(
    (s) => s.id !== frontier.id && m(s.id) > 0 && (mastery[s.id] !== undefined || s.year >= year),
  );
  const reviewCount = learned.length ? Math.min(3, Math.floor(length / 3)) : 0;
  const skillIds: string[] = [];
  for (let i = 0; i < length - reviewCount; i++) skillIds.push(frontier.id);
  // Review goes where it's needed most: shaky skills and ones answered wrong lately come back first.
  const need = (id: string) => 5 + Math.max(0, 100 - m(id)) + 25 * (weak.get(id)?.wrong ?? 0);
  let pool = [...learned];
  for (let i = 0; i < reviewCount; i++) {
    if (!pool.length) pool = [...learned];
    const total = pool.reduce((sum, s) => sum + need(s.id), 0);
    let r = rng() * total;
    const k = Math.max(0, pool.findIndex((s) => (r -= need(s.id)) < 0));
    skillIds.push(pool[k].id);
    pool.splice(k, 1);
  }
  // Start with a review question as a warm success, then keep new and old mixed.
  const ordered = reviewCount ? [skillIds[skillIds.length - 1], ...interleave(skillIds.slice(0, -1), rng)] : skillIds;
  const asked: Asked = new Map();
  const used = new Map<string, number>();
  return ordered.map((id) => {
    // A new way first; if that way has run out of fresh questions, any way will do.
    let tries = 0;
    const q = freshQuestion(() => makeQuestion(pickTemplate(id, m(id), rng, { used: tries++ < 8 ? used : undefined, weak: weak.get(id) }), rng), asked, 40);
    used.set(q.templateId, (used.get(q.templateId) ?? 0) + 1);
    return q;
  });
}

function interleave(ids: string[], rng: Rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** After a walkthrough the child gets a similar question: same template, new numbers, and not one already in the round. */
export const similarQuestion = (q: Question, rng: Rng = Math.random, round: Question[] = []) =>
  freshQuestion(() => makeQuestion(templateById(q.templateId)!, rng, q.focus), askedFrom([...round.filter((x) => x !== q), q]));

// ───────────── Tasks ─────────────

/** What a grown-up asks for when they set a task: one skill, maybe narrowed (the 4 times table), and how long. */
export interface TaskPlan {
  skillId: string;
  focus: readonly number[] | null;
  length: number;
}

/**
 * A task's round: every question from the task's skill (and focus), pitched by the child's mastery,
 * and coming at their weak spots a new way, just as an island's round does. No review from other skills.
 */
export function planTask(task: TaskPlan, year: Year, mastery: Mastery, rng: Rng = Math.random, history: PastAnswer[] = []) {
  const weak = weakSpots(history).get(task.skillId);
  const m = masteryOf(task.skillId, year, mastery);
  const focus = task.focus?.length ? task.focus : undefined;
  const asked: Asked = new Map();
  const used = new Map<string, number>();
  return Array.from({ length: task.length }, () => {
    let tries = 0;
    const q = freshQuestion(
      () => makeQuestion(pickTemplate(task.skillId, m, rng, { used: tries++ < 8 ? used : undefined, weak, focus }), rng, focus),
      asked,
      40,
    );
    used.set(q.templateId, (used.get(q.templateId) ?? 0) + 1);
    return q;
  });
}

// ───────────── Warm-up placement ─────────────

/**
 * The first-session warm-up. It alternates between the two worlds and walks up
 * or down each world's skill ladder: right answers climb, wrong answers step
 * back. No "test" language is ever shown to the child.
 */
export class Warmup {
  private ladders: Record<string, { skills: string[]; index: number; results: Record<string, boolean[]> }> = {};
  private order: WorldId[];
  private asked = 0;
  private seen: Asked = new Map();
  private readonly rng: Rng;
  readonly length: number;

  constructor(year: Year, rng: Rng = Math.random, length = WARMUP_LENGTH) {
    this.rng = rng;
    this.length = length;
    // Place on the two number worlds everything else builds on; later worlds start at the bottom.
    this.order = WORLDS.filter((w) => w.available && w.unlockOrder <= 2).map((w) => w.id);
    for (const world of this.order) {
      // Climb as far as the next year up, so a strong child is placed fairly.
      const skills = skillsInWorld(world).filter((s) => s.year <= Math.min(3, year + 1)).map((s) => s.id);
      // Start at the first skill of the child's year, or one below it.
      const start = Math.max(0, skills.findIndex((id) => skillById(id)!.year >= year) - 1);
      this.ladders[world] = { skills, index: start, results: {} };
    }
  }

  get done() {
    return this.asked >= this.length;
  }

  get number() {
    return this.asked + 1;
  }

  next(): Question {
    const world = this.order[this.asked % this.order.length];
    const ladder = this.ladders[world];
    const skillId = ladder.skills[ladder.index];
    return freshQuestion(() => makeQuestion(pickTemplate(skillId, 0, this.rng), this.rng), this.seen);
  }

  record(question: Question, correctFirstTry: boolean) {
    this.asked += 1;
    const world = skillById(question.skillId)!.world;
    const ladder = this.ladders[world];
    (ladder.results[question.skillId] ??= []).push(correctFirstTry);
    if (correctFirstTry) ladder.index = Math.min(ladder.skills.length - 1, ladder.index + 1);
    else ladder.index = Math.max(0, ladder.index - 1);
  }

  /** Starting mastery: skills below the highest one answered right count as learned. */
  result(): Mastery {
    const mastery: Mastery = {};
    for (const world of this.order) {
      const { skills, results } = this.ladders[world];
      let highestRight = -1;
      skills.forEach((id, i) => {
        if (results[id]?.some(Boolean)) highestRight = i;
      });
      skills.forEach((id, i) => {
        const r = results[id];
        if (i < highestRight) mastery[id] = MASTERED;
        else if (i === highestRight) mastery[id] = r!.every(Boolean) ? 60 : 45;
        else if (r) mastery[id] = 15;
      });
    }
    return mastery;
  }
}

export const allSkillIds = () => SKILLS.map((s) => s.id);
