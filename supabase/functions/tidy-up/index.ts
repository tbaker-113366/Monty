// The daily clean-up, run by pg_cron (see README). Keeps data only as long as it's needed:
//   - old school enquiries, gifts left at checkout and voice counters: tidy_old_data() in 0013;
//   - an account nobody has used for 23 months gets an email; if it is still unused 30 days later,
//     it is deleted, just as if the parent had asked. Using Monty again (signing in, or a child
//     playing) cancels the deletion.
// Send {"dryRun": true} to see what it would do without changing anything.
import { admin, env, json, sendEmail } from '../_shared/clients.ts';
import { deleteFamily } from '../_shared/deleteFamily.ts';
import { button, layout } from '../_shared/email.ts';

const WARN_AFTER_MONTHS = 23;
const DELETE_AFTER_DAYS = 30;
/** A safety limit: more than this in one day would mean something is wrong. */
const MAX_DELETES_PER_RUN = 25;

function warningEmail(site: string) {
  const subject = 'Your Monty account will be deleted in 30 days';
  const lines = [
    "Nobody has used your family's Monty account for nearly two years. We don't keep children's progress longer than we need to, so we'll delete the account and everything in it in 30 days.",
    'If you would like to keep it, just open Monty and sign in, or let your child play a game. That is all you need to do.',
    "If you're happy for it to go, you don't need to do anything. Thank you for playing with Monty.",
  ];
  const body = `${lines
    .slice(0, 2)
    .map((l) => `<p style="margin:0 0 12px">${l}</p>`)
    .join('')}${button(`${site}/app/parent`, 'Keep my account')}<p style="margin:0 0 12px">${lines[2]}</p>`;
  return { subject, html: layout(site, 'Your account will be deleted in 30 days', body), text: [...lines, `${site}/app/parent`].join('\n\n') };
}

Deno.serve(async (req) => {
  // Only the scheduler may run this. Deploy with --no-verify-jwt and set CRON_SECRET.
  if (req.headers.get('Authorization') !== `Bearer ${env('CRON_SECRET')}`) return json({ error: 'Not allowed' }, 401);
  const dryRun = Boolean((await req.json().catch(() => ({})))?.dryRun);
  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
  const db = admin();
  const out = { dryRun, removed: { logos: 0 }, warned: 0, kept: 0, deleted: 0, failed: 0 };

  try {
    // 1. Old records.
    if (!dryRun) {
      const { data: logos, error } = await db.rpc('tidy_old_data');
      if (error) throw error;
      const paths = ((logos ?? []) as (string | null)[]).filter((p): p is string => Boolean(p));
      if (paths.length) await db.storage.from('sponsor-logos').remove(paths);
      out.removed.logos = paths.length;
    }

    // 2. Unused accounts.
    const warnBefore = new Date();
    warnBefore.setMonth(warnBefore.getMonth() - WARN_AFTER_MONTHS);
    const deleteBefore = Date.now() - DELETE_AFTER_DAYS * 864e5;
    const { data: accounts, error } = await db.rpc('account_activity', { p_before: warnBefore.toISOString() });
    if (error) throw error;

    for (const a of (accounts ?? []) as { id: string; email: string; last_active: string; deletion_warned_at: string | null }[]) {
      const active = new Date(a.last_active).getTime();
      const warned = a.deletion_warned_at ? new Date(a.deletion_warned_at).getTime() : null;

      if (warned !== null && active > warned) {
        // Used again since the email: keep it.
        out.kept++;
        if (!dryRun) await db.from('parents').update({ deletion_warned_at: null }).eq('id', a.id);
      } else if (warned === null) {
        out.warned++;
        if (dryRun) continue;
        try {
          const m = warningEmail(site);
          // No email, no warning: an account is only ever deleted after its warning was sent.
          if (!(await sendEmail(a.email, m.subject, m.html, m.text))) throw new Error('Email not sent');
          await db.from('parents').update({ deletion_warned_at: new Date().toISOString() }).eq('id', a.id);
        } catch (e) {
          out.failed++;
          console.error('Warning email failed', e); // tried again tomorrow
        }
      } else if (warned < deleteBefore) {
        if (out.deleted >= MAX_DELETES_PER_RUN) continue; // the rest tomorrow
        out.deleted++;
        if (dryRun) continue;
        try {
          await deleteFamily(db, a.id);
        } catch (e) {
          out.failed++;
          console.error('Delete failed', e);
        }
      }
    }
    console.log(JSON.stringify(out));
    return json(out);
  } catch (e) {
    console.error(e);
    return json({ error: 'Tidy-up failed', ...out }, 500);
  }
});
