import type { MistakeTag, WorldId, Year } from './content/types';
import { SKILLS, WORLDS, skillById } from './content/worlds';
import type { Task } from './data/types';
import { line } from './voice/lines';

/** Questions in one task round. */
export const TASK_LENGTHS = [5, 10, 15] as const;
/** How many times a task can be set to be played. */
export const TASK_TIMES = [1, 2, 3, 5] as const;
/** The child's map shows at most this many tasks at once. */
export const MAX_TASKS_SHOWN = 3;

/** Skills a task can narrow to part of: which times tables. */
export const TASK_FOCUS: Record<string, readonly number[]> = {
  'tt-tables-2-5-10': [2, 5, 10],
  'tt-tables-3-4-8': [3, 4, 8],
};

/** "2, 5 and 10": a list read aloud. */
const listed = (xs: readonly (string | number)[]) =>
  xs.length <= 1 ? String(xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

/**
 * What the task is about, as Monty says it: "the 4 times table", "the 2 and 5 times tables",
 * or the skill's own name ("bonds to 10").
 */
export function taskTitle(skillId: string, focus: readonly number[] | null) {
  const skill = skillById(skillId);
  const parts = TASK_FOCUS[skillId];
  const chosen = focus?.filter((f) => parts?.includes(f)) ?? [];
  if (parts && chosen.length && chosen.length < parts.length) {
    return chosen.length === 1 ? `the ${chosen[0]} times table` : `the ${listed(chosen)} times tables`;
  }
  const name = skill?.name ?? skillId;
  // "Bonds to 10" reads as "a game on bonds to 10"; names that start with a proper word keep their capital.
  return /^(Roman|North)\b/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

/** What Monty says about a task: "Your teacher set you a game on the 4 times table. Ready?" */
export const taskLine = (t: Task) => line(t.setter === 'teacher' ? 'taskTeacher' : 'taskGrownUp', { task: taskTitle(t.skillId, t.focus) });

/** The title on a card or a game's header: "The 4 times table". */
export const taskHeading = (skillId: string, focus: readonly number[] | null) => {
  const t = taskTitle(skillId, focus);
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Every title a task can have, so Monty's lines about tasks can be checked and voiced ahead of time. */
export function allTaskTitles() {
  const out: string[] = [];
  for (const s of SKILLS) {
    out.push(taskTitle(s.id, null));
    for (const f of TASK_FOCUS[s.id] ?? []) out.push(taskTitle(s.id, [f]));
  }
  return out;
}

export const isOpen = (t: Task) => !t.closedAt && t.playsDone < t.times;

/** The tasks on a child's map: open ones, teachers' first, then the soonest due, then the oldest; at most three. */
export function tasksToShow(tasks: Task[]) {
  const due = (t: Task) => t.dueOn ?? '9999-12-31';
  return tasks
    .filter(isOpen)
    .sort(
      (a, b) =>
        Number(b.setter === 'teacher') - Number(a.setter === 'teacher') || due(a).localeCompare(due(b)) || a.createdAt.localeCompare(b.createdAt),
    )
    .slice(0, MAX_TASKS_SHOWN);
}

/** Skills grouped by island, in the map's order, for the task picker. */
export function skillsByIsland() {
  return [...WORLDS]
    .sort((a, b) => a.unlockOrder - b.unlockOrder)
    .map((w) => ({ world: w.id as WorldId, name: w.name, skills: SKILLS.filter((s) => s.world === w.id).sort((a, b) => a.unlockOrder - b.unlockOrder) }));
}

/** A grown-up's warning when a task is above the child's school year. Tasks can still stretch a child. */
export function aboveYear(skillId: string, year: Year) {
  const s = skillById(skillId);
  return s && s.year > year ? s.year : null;
}

/** The mistakes in a round, most frequent first. */
export function topMistakes(tags: (MistakeTag | null)[]) {
  const counts = new Map<MistakeTag, number>();
  for (const t of tags) if (t && t !== 'guess') counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}
