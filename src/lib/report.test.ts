import { describe, expect, it } from 'vitest';
import { buildReport, HOME_ACTIVITIES, templateSummary } from '../../supabase/functions/_shared/report.ts';
import { SKILLS } from './content/worlds';
import { TEMPLATES } from './content/templates';

const now = new Date('2026-12-06T08:00:00Z'); // a Sunday morning
const skills = SKILLS.map((s) => ({ id: s.id, name: s.name, year: s.year }));
const at = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86400000).toISOString();

describe('weekly report', () => {
  it('has an approved home activity for every skill', () => {
    for (const s of SKILLS) expect(HOME_ACTIVITIES[s.id]?.length, s.id).toBeGreaterThan(0);
    for (const t of TEMPLATES) expect(HOME_ACTIVITIES[t.skillId], t.id).toBeTruthy();
  });

  it('counts days, minutes and spots the skill to watch and the mistake pattern', () => {
    const f = buildReport({
      now,
      schoolYear: 1,
      skills,
      mastery: { 'cc-count-20': 90, 'bb-bridge-10': 30 },
      previouslyMastered: [],
      sessions: [
        { startedAt: at(1), endedAt: new Date(new Date(at(1)).getTime() + 6 * 60000).toISOString() },
        { startedAt: at(3), endedAt: new Date(new Date(at(3)).getTime() + 90 * 60000).toISOString() },
        { startedAt: at(9), endedAt: at(9) },
      ],
      attempts: [
        ...Array.from({ length: 4 }, () => ({ templateId: 'bb-bridge-10.two-frames', isCorrect: false, hintsUsed: 0, mistakeTag: 'counted-on-from-wrong-number', createdAt: at(1) })),
        { templateId: 'bb-bridge-10.two-frames', isCorrect: true, hintsUsed: 2, mistakeTag: null, createdAt: at(1) },
        ...Array.from({ length: 5 }, () => ({ templateId: 'cc-count-20.counters', isCorrect: true, hintsUsed: 0, mistakeTag: null, createdAt: at(2) })),
        { templateId: 'cc-count-20.counters', isCorrect: false, hintsUsed: 0, mistakeTag: 'off-by-one', createdAt: at(20) },
      ],
    });
    expect(f.daysPlayed).toBe(2);
    expect(f.minutes).toBe(36); // 6 + capped 30
    expect(f.questions).toBe(6);
    expect(f.skillsMastered).toEqual(['Count objects to 20']);
    expect(f.skillToWatch).toBe('Adding through 10');
    expect(f.mistakePattern?.tag).toBe('counted-on-from-wrong-number');
    expect(f.homeActivity?.skill).toBe('Adding through 10');
    expect(f.readyForNextYear).toBe(false);
    expect(templateSummary(f, 'Ella')).toContain('Ella played on 2 days');
  });

  it('says when a child is ready for the next year', () => {
    const mastery = Object.fromEntries(SKILLS.filter((s) => s.year === 1).map((s) => [s.id, 85]));
    const f = buildReport({ now, schoolYear: 1, skills, mastery, previouslyMastered: null, sessions: [], attempts: [] });
    expect(f.readyForNextYear).toBe(true);
    expect(f.firstReport).toBe(true);
    expect(f.skillsMastered).toHaveLength(SKILLS.filter((s) => s.year === 1).length);
    const gap = buildReport({ now, schoolYear: 2, skills, mastery: { ...mastery, 'bb-bridge-10': 40 }, previouslyMastered: null, sessions: [], attempts: [] });
    expect(gap.readyForNextYear).toBe(false);
    expect(f.daysPlayed).toBe(0);
    expect(templateSummary(f, 'Sam')).toContain("didn't play");
  });
});
