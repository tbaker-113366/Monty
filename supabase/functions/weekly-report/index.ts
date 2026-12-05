// The Sunday report. Run once a week by pg_cron (see README). For each child it works out the
// week's facts, asks Claude for a short summary for the parent, saves the report and emails it.
//
// Privacy: Claude only ever sees numbers, the school year and skill names. No names, emails or ids;
// the summary uses {name} and the child's nickname is put in afterwards. If the AI is off,
// unavailable or declines, the plain template summary is used instead.
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { admin, env, escapeHtml, json, sendEmail } from '../_shared/clients.ts';
import { button, layout } from '../_shared/email.ts';
import { buildReport, templateSummary, tzDate, type ReportFacts } from '../_shared/report.ts';

const SYSTEM = `You write the opening of a weekly progress email to the parent of a 5 to 8 year old who plays a maths game called Monty.

You get the week's facts as JSON. Write 2 or 3 short sentences in warm, plain UK English for a busy parent:
- what went well this week, then the one thing to keep an eye on, if there is one.
- Refer to the child only as {name}. Never invent a name, numbers, skills or events that are not in the facts.
- No jargon, no exclamation marks, no lists, no advice beyond the facts, nothing about ability labels, special needs or comparisons with other children.
- If they didn't play, say so kindly with no guilt.
Reply with the sentences only.`;

/** What Claude sees: anonymised facts only. */
const forModel = (f: ReportFacts, year: number) => ({
  school_year: year,
  days_played_out_of_7: f.daysPlayed,
  minutes_played: f.minutes,
  questions_answered: f.questions,
  right_first_time_percent: f.firstTryRate,
  [f.firstReport ? 'skills_secure_so_far' : 'skills_mastered_this_week']: f.skillsMastered,
  skill_to_watch: f.skillToWatch,
  most_common_mistake: f.mistakePattern?.text ?? null,
  ready_for_next_year: f.readyForNextYear,
});

async function aiSummary(client: Anthropic, f: ReportFacts, year: number, nickname: string): Promise<string | null> {
  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      // If the model declines, the API retries on a fallback model inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify(forModel(f, year)) }],
    });
    if (response.stop_reason !== 'end_turn') return null; // refusal, max_tokens, ...
    const text = response.content
      .flatMap((b) => (b.type === 'text' ? [b.text] : []))
      .join(' ')
      .trim();
    // Keep it short, plain and about this child: anything else falls back to the template.
    if (!text || text.length > 600 || /[<>]|https?:|www\./i.test(text)) return null;
    return text.replaceAll('{name}', nickname);
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error('Claude API error', e.status, e.message);
    else console.error('Claude call failed', e);
    return null;
  }
}

function emailHtml(nickname: string, summary: string, f: ReportFacts, site: string, pilot: boolean) {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 12px 6px 0;font-weight:700;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`;
  const rows = [
    row('Days played', `${f.daysPlayed} of 7`),
    row('Minutes', String(f.minutes)),
    f.skillsMastered.length ? row(f.firstReport ? 'Secure so far' : 'Mastered this week', f.skillsMastered.join(', ')) : '',
    row('Skill to watch', f.skillToWatch ?? 'Nothing tricky this week'),
    f.mistakePattern ? row('Mistake pattern', f.mistakePattern.text) : '',
    f.homeActivity ? row('2-minute home activity', f.homeActivity.text) : '',
  ].join('');
  const ready = f.readyForNextYear
    ? `<p style="background:#d9f2e4;border-radius:12px;padding:12px">${escapeHtml(nickname)} has mastered every skill for their year so far: a sign they're ready for the next year's maths.</p>`
    : '';
  const body = `<p style="margin:0 0 16px">${escapeHtml(summary)}</p>
<table role="presentation" style="border-collapse:collapse;font-size:15px">${rows}</table>
${ready}
${button(`${site}/app/parent`, 'See the full report')}
${pilot ? `<p style="margin:0 0 12px"><a href="${site}/app/parent#check-in" style="color:#4b57e3;font-weight:700">Tell us how this week went</a> (3 quick questions for the pilot)</p>` : ''}`;
  const footer = `To stop these emails, turn off "Sunday email" in the grown-ups area of <a href="${site}/app/parent" style="color:#555b74">Monty</a>.`;
  return layout(site, `${nickname}'s week with Monty`, body, footer);
}

const emailText = (nickname: string, summary: string, f: ReportFacts) =>
  [
    `${nickname}'s week with Monty`,
    '',
    summary,
    '',
    `Days played: ${f.daysPlayed} of 7`,
    `Minutes: ${f.minutes}`,
    f.skillsMastered.length ? `${f.firstReport ? 'Secure so far' : 'Mastered this week'}: ${f.skillsMastered.join(', ')}` : '',
    `Skill to watch: ${f.skillToWatch ?? 'Nothing tricky this week'}`,
    f.mistakePattern ? `Mistake pattern: ${f.mistakePattern.text}` : '',
    f.homeActivity ? `2-minute home activity: ${f.homeActivity.text}` : '',
  ]
    .filter((l, i) => l || i < 3)
    .join('\n');

Deno.serve(async (req) => {
  // Only the scheduler may run this. Deploy with --no-verify-jwt and set CRON_SECRET.
  if (req.headers.get('Authorization') !== `Bearer ${env('CRON_SECRET')}`) return json({ error: 'Not allowed' }, 401);

  const db = admin();
  const now = new Date();
  const since = new Date(now.getTime() - 8 * 86400000).toISOString();
  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
  const ai = Deno.env.get('ANTHROPIC_API_KEY') ? new Anthropic() : null;

  const { data: skills, error: skillsError } = await db.from('skills').select('id, name, year');
  if (skillsError) throw skillsError;

  // Paying and trialling families only.
  const { data: children, error } = await db
    .from('children')
    .select('id, nickname, school_year, placed_at, parents!inner(email, report_emails, subscription_status, pilot)')
    .in('parents.subscription_status', ['trialing', 'active'])
    .not('placed_at', 'is', null);
  if (error) throw error;

  let made = 0;
  let emailed = 0;
  for (const child of children ?? []) {
    try {
      // supabase-js types a to-one join as an array; take the row either way.
      const parent = Array.isArray(child.parents) ? child.parents[0] : child.parents;
      const [mastery, sessions, attempts, previous] = await Promise.all([
        db.from('skill_mastery').select('skill_id, mastery_pct').eq('child_id', child.id),
        db.from('sessions').select('started_at, ended_at').eq('child_id', child.id).gte('started_at', since),
        db.from('attempts').select('template_id, is_correct, hints_used, mistake_tag, created_at').eq('child_id', child.id).gte('created_at', since).limit(2000),
        db.from('reports').select('facts, week_start').eq('child_id', child.id).lt('week_start', tzDate(new Date(now.getTime() - 6 * 86400000))).order('week_start', { ascending: false }).limit(1).maybeSingle(),
      ]);

      const facts = buildReport({
        now,
        schoolYear: child.school_year,
        skills: skills ?? [],
        mastery: Object.fromEntries((mastery.data ?? []).map((m) => [m.skill_id, m.mastery_pct])),
        previouslyMastered: previous.data?.facts?.masteredNow ?? null,
        sessions: (sessions.data ?? []).map((s) => ({ startedAt: s.started_at, endedAt: s.ended_at })),
        attempts: (attempts.data ?? []).map((a) => ({
          templateId: a.template_id,
          isCorrect: a.is_correct,
          hintsUsed: a.hints_used,
          mistakeTag: a.mistake_tag,
          createdAt: a.created_at,
        })),
      });

      const aiText = ai ? await aiSummary(ai, facts, child.school_year, child.nickname) : null;
      const summary = aiText ?? templateSummary(facts, child.nickname);

      const { data: saved, error: saveError } = await db
        .from('reports')
        .upsert(
          { child_id: child.id, week_start: facts.from, facts, summary, summary_source: aiText ? 'ai' : 'template' },
          { onConflict: 'child_id,week_start' },
        )
        .select('id, emailed_at')
        .single();
      if (saveError) throw saveError;
      made += 1;

      if (parent?.report_emails && !saved.emailed_at) {
        const sent = await sendEmail(
          parent.email,
          `${child.nickname}'s week with Monty`,
          emailHtml(child.nickname, summary, facts, site, Boolean(parent.pilot)),
          emailText(child.nickname, summary, facts),
        );
        if (sent) {
          await db.from('reports').update({ emailed_at: new Date().toISOString() }).eq('id', saved.id);
          emailed += 1;
        }
      }
    } catch (e) {
      console.error('Report failed for a child', e); // carry on with the others
    }
  }
  return json({ reports: made, emailed });
});
