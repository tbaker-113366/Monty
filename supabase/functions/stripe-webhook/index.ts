// Stripe tells us about trials, payments and cancellations here. Deploy with --no-verify-jwt:
// Stripe can't send a Supabase token, so every event is checked against the signing secret instead.
import Stripe from 'npm:stripe@17';
import { admin, env, escapeHtml, sendEmail, stripe } from '../_shared/clients.ts';

const STATUS: Record<string, 'trialing' | 'active' | 'cancelled' | 'none'> = {
  trialing: 'trialing',
  active: 'active',
  past_due: 'active', // Stripe retries the card; keep access while it does
  canceled: 'cancelled',
  unpaid: 'cancelled',
  incomplete_expired: 'cancelled',
  incomplete: 'none',
  paused: 'cancelled',
};

Deno.serve(async (req) => {
  const signature = req.headers.get('Stripe-Signature');
  if (!signature) return new Response('No signature', { status: 400 });
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(
      body,
      signature,
      env('STRIPE_WEBHOOK_SECRET'),
      undefined,
      Stripe.createSubtleCryptoProvider(),
    );
  } catch (e) {
    console.error('Bad signature', e);
    return new Response('Bad signature', { status: 400 });
  }

  const db = admin();
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object;
        const parentId = s.client_reference_id ?? s.metadata?.parent_id;
        if (!parentId) break;
        const subId = typeof s.subscription === 'string' ? s.subscription : s.subscription?.id;
        const sub = subId ? await stripe().subscriptions.retrieve(subId) : null;
        const status = sub ? (STATUS[sub.status] ?? 'none') : 'trialing';
        const { data: before } = await db.from('parents').select('trial_started_at').eq('id', parentId).single();
        await db
          .from('parents')
          .update({
            stripe_customer_id: typeof s.customer === 'string' ? s.customer : s.customer?.id,
            plan: s.metadata?.plan === 'yearly' ? 'yearly' : 'monthly',
            trial_started_at: before?.trial_started_at ?? new Date(event.created * 1000).toISOString(),
            subscription_status: status,
          })
          .eq('id', parentId);
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
        const status = event.type === 'customer.subscription.deleted' ? 'cancelled' : (STATUS[sub.status] ?? 'none');
        const plan = sub.items.data[0]?.price.recurring?.interval === 'year' ? 'yearly' : 'monthly';
        await db.from('parents').update({ subscription_status: status, plan }).eq('stripe_customer_id', customer);
        break;
      }
      case 'customer.subscription.trial_will_end': {
        // Stripe sends this 3 days before the trial ends (day 11).
        const sub = event.data.object;
        const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
        const { data: parent } = await db.from('parents').select('email, plan').eq('stripe_customer_id', customer).maybeSingle();
        if (!parent || !sub.trial_end) break;
        const ends = new Date(sub.trial_end * 1000).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
        const price = parent.plan === 'yearly' ? '£59 for the year' : '£7.99 a month';
        const text = `Your Monty free trial ends on ${ends}. After that your plan starts at ${price}. Nothing to do if you'd like to carry on. To cancel, open Monty, go to the grown-ups area and choose "Manage or cancel".`;
        await sendEmail(parent.email, 'Your Monty trial ends in 3 days', `<p>${escapeHtml(text)}</p>`, text);
        break;
      }
    }
  } catch (e) {
    console.error('Webhook handling failed', event.type, e);
    return new Response('Failed', { status: 500 }); // Stripe will retry
  }
  return new Response(JSON.stringify({ received: true }), { headers: { 'Content-Type': 'application/json' } });
});
