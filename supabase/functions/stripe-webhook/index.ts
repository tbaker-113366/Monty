// Stripe tells us about gifts here. Deploy with --no-verify-jwt: Stripe can't send a Supabase token.
// Every event is checked: against the STRIPE_WEBHOOK_SECRET signing secret when it is set,
// otherwise by fetching the event back from Stripe with our own key (so a forged one is ignored).
import Stripe from 'npm:stripe@17';
import { admin, siteUrl, stripe } from '../_shared/clients.ts';
import { recordPaid } from '../_shared/giving.ts';

async function verified(req: Request): Promise<Stripe.Event | null> {
  const body = await req.text();
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (secret) {
    const signature = req.headers.get('Stripe-Signature');
    if (!signature) return null;
    try {
      return await stripe().webhooks.constructEventAsync(body, signature, secret, undefined, Stripe.createSubtleCryptoProvider());
    } catch (e) {
      console.error('Bad signature', e);
      return null;
    }
  }
  try {
    const id = JSON.parse(body)?.id;
    if (typeof id !== 'string' || !id.startsWith('evt_')) return null;
    return await stripe().events.retrieve(id);
  } catch (e) {
    console.error('Could not check the event with Stripe', e);
    return null;
  }
}

Deno.serve(async (req) => {
  const event = await verified(req);
  if (!event) return new Response('Not a Stripe event', { status: 400 });

  const db = admin();
  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await recordPaid(db, event.data.object, siteUrl(null));
        break;
      case 'checkout.session.expired': {
        const id = event.data.object.metadata?.donation_id;
        if (id) await db.from('donations').update({ status: 'abandoned' }).eq('id', id).eq('status', 'pending');
        break;
      }
      case 'customer.subscription.deleted': {
        // A monthly gift stopped: it drops off the sponsors page.
        await db.from('donations').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('stripe_subscription_id', event.data.object.id);
        break;
      }
    }
  } catch (e) {
    console.error('Webhook handling failed', event.type, e);
    return new Response('Failed', { status: 500 }); // Stripe will retry
  }
  return new Response(JSON.stringify({ received: true }), { headers: { 'Content-Type': 'application/json' } });
});
