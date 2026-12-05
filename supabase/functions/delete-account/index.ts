// Deletes a parent's whole account: required by the App Store and Google Play, and a UK GDPR right.
// Cancels any Stripe subscription, removes the recordings of Monty saying the children's names,
// then deletes the sign-in, which deletes everything else with it (parents → children →
// sessions, answers, mastery, rewards, reports; check-ins; voice usage).
import { admin, callerId, cors, json, stripe } from '../_shared/clients.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { confirm } = await req.json();
    if (confirm !== 'DELETE') return json({ error: 'Not confirmed' }, 400);

    const db = admin();

    // 1. Stop any payments.
    const { data: parent } = await db.from('parents').select('stripe_customer_id').eq('id', parentId).maybeSingle();
    if (parent?.stripe_customer_id && Deno.env.get('STRIPE_SECRET_KEY')) {
      try {
        await stripe().customers.del(parent.stripe_customer_id); // also cancels its subscriptions
      } catch (e) {
        console.error('Stripe customer delete failed', e); // e.g. already deleted: carry on
      }
    }

    // 2. Named voice clips (files aren't deleted by the database cascade).
    const clips = db.storage.from('voice-private');
    for (;;) {
      const { data: files, error } = await clips.list(parentId, { limit: 100 });
      if (error || !files?.length) break;
      await clips.remove(files.map((f) => `${parentId}/${f.name}`));
    }

    // 3. The sign-in, and with it every row that belongs to the family.
    const { error } = await db.auth.admin.deleteUser(parentId);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not delete the account' }, 500);
  }
});
