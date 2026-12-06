import { describe, expect, it } from 'vitest';
import { mulberry32, planTask, similarQuestion } from './engine';
import { SKILLS } from './content/worlds';
import { VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../supabase/functions/_shared/voiceText.ts';
import { LINES } from './voice/lines';
import type { Task } from './data/types';
import { aboveYear, allTaskTitles, taskHeading, taskTitle, tasksToShow, topMistakes } from './tasks';

const task = (over: Partial<Task>): Task => ({
  id: Math.random().toString(36),
  childId: 'c',
  setter: 'parent',
  skillId: 'bb-bonds-10',
  focus: null,
  questionCount: 10,
  times: 1,
  dueOn: null,
  createdAt: '2026-12-01T10:00:00Z',
  closedAt: null,
  playsDone: 0,
  finishedAt: null,
  results: [],
  ...over,
});

describe('task rounds', () => {
  it('ask only the chosen times table, as many questions as set', () => {
    for (const table of [2, 3, 4, 5, 8, 10]) {
      const skillId = [3, 4, 8].includes(table) ? 'tt-tables-3-4-8' : 'tt-tables-2-5-10';
      const round = planTask({ skillId, focus: [table], length: 15 }, 2, {}, mulberry32(table));
      expect(round).toHaveLength(15);
      for (const q of round) {
        expect(q.skillId).toBe(skillId);
        expect(q.numbersUsed).toContain(table);
        expect(q.focus).toEqual([table]);
      }
      // The similar question after a walkthrough keeps to the same table.
      expect(similarQuestion(round[0], mulberry32(99), round).numbersUsed).toContain(table);
    }
  });

  it('keep to the skill and vary the questions', () => {
    for (const s of SKILLS) {
      const round = planTask({ skillId: s.id, focus: null, length: 10 }, s.year, {}, mulberry32(7));
      expect(round.every((q) => q.skillId === s.id), s.id).toBe(true);
    }
    const round = planTask({ skillId: 'tt-tables-3-4-8', focus: [4], length: 10 }, 3, { 'tt-tables-3-4-8': 50 }, mulberry32(3));
    expect(new Set(round.map((q) => q.prompt)).size).toBeGreaterThanOrEqual(7);
  });
});

describe('task titles and lines', () => {
  it('read naturally', () => {
    expect(taskTitle('tt-tables-3-4-8', [4])).toBe('the 4 times table');
    expect(taskTitle('tt-tables-2-5-10', [2, 5])).toBe('the 2 and 5 times tables');
    expect(taskTitle('tt-tables-2-5-10', [2, 5, 10])).toBe('2, 5 and 10 times tables');
    expect(taskTitle('bb-bonds-10', null)).toBe('bonds to 10');
    expect(taskHeading('tt-tables-3-4-8', [8])).toBe('The 8 times table');
  });

  it('every task line Monty can say is a voice line', () => {
    const task = (LINES as Record<string, readonly string[]>);
    const texts = Object.values(task)
      .flat()
      .filter((t) => t.includes('{task}'))
      .flatMap((t) => allTaskTitles().map((title) => t.replace('{task}', title)));
    expect(texts.length).toBeGreaterThan(50);
    const bad = texts.filter((t) => t.length > VOICE_MAX_CHARS || !VOICE_ALLOWED.test(t));
    expect(bad).toEqual([]);
  });
});

describe('the tasks a child sees', () => {
  it('open ones only, teachers first, then soonest due, at most three', () => {
    const shown = tasksToShow([
      task({ id: 'done', playsDone: 1 }),
      task({ id: 'closed', closedAt: '2026-12-02T00:00:00Z' }),
      task({ id: 'later', dueOn: '2026-12-20' }),
      task({ id: 'soon', dueOn: '2026-12-08' }),
      task({ id: 'none' }),
      task({ id: 'teacher', setter: 'teacher' }),
      task({ id: 'again', times: 3, playsDone: 2 }),
    ]);
    expect(shown.map((t) => t.id)).toEqual(['teacher', 'soon', 'later']);
  });

  it('warns about work above the child year', () => {
    expect(aboveYear('tt-tables-3-4-8', 2)).toBe(3);
    expect(aboveYear('tt-tables-2-5-10', 2)).toBeNull();
  });

  it('counts mistakes, most frequent first, without guesses', () => {
    expect(topMistakes(['off-by-one', 'guess', 'wrong-times-table-fact', 'wrong-times-table-fact', null])).toEqual(['wrong-times-table-fact', 'off-by-one']);
  });
});
