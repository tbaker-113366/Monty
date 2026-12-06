// Deletes a parent's whole account. Used when a parent asks (delete-account) and when an account
// has gone unused for two years (tidy-up). Cancels any Stripe subscription, removes the recordings
// of Monty saying the children's names, then deletes the sign-in, which deletes everything else with
// it (parents → children → sessions, answers, mastery, rewards, reports, tasks; check-ins; voice usage).
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { stripe } from './clients.ts';

export async function deleteFamily(db: SupabaseClient, parentId: string) {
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
}
