// The welcome email. The app calls this when a parent finishes setting up; it sends once per
// account, only to the parent's own email, and only after setup is complete (the PIN is set).
import { admin, callerId, cors, json, sendEmail } from '../_shared/clients.ts';
import { welcomeEmail } from '../_shared/email.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const db = admin();

    // Claim it first, so two calls at once can't send it twice.
    const { data: parent, error } = await db
      .from('parents')
      .update({ welcome_sent_at: new Date().toISOString() })
      .eq('id', parentId)
      .is('welcome_sent_at', null)
      .not('pin_hash', 'is', null)
      .select('email, pilot')
      .maybeSingle();
    if (error) throw error;
    if (!parent) return json({ sent: false });

    const { data: children } = await db.from('children').select('nickname').eq('parent_id', parentId).order('created_at');
    const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
    const email = welcomeEmail(site, (children ?? []).map((c) => c.nickname), Boolean(parent.pilot));
    const sent = await sendEmail(parent.email, email.subject, email.html, email.text);
    // Not sent (email not set up, or Resend failed): let the next call try again.
    if (!sent) await db.from('parents').update({ welcome_sent_at: null }).eq('id', parentId);
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not send the welcome email' }, 500);
  }
});
