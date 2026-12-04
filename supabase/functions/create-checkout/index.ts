// Starts the 14-day free trial: a Stripe Checkout page for the chosen plan.
import { admin, callerId, cors, env, json, siteUrl, stripe } from '../_shared/clients.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { plan, origin, restart } = await req.json();
    if (plan !== 'monthly' && plan !== 'yearly') return json({ error: 'Unknown plan' }, 400);

    const db = admin();
    const { data: parent, error } = await db.from('parents').select('email, stripe_customer_id, trial_started_at').eq('id', parentId).single();
    if (error) throw error;

    const s = stripe();
    let customer = parent.stripe_customer_id as string | null;
    if (!customer) {
      customer = (await s.customers.create({ email: parent.email, metadata: { parent_id: parentId } })).id;
      await db.from('parents').update({ stripe_customer_id: customer }).eq('id', parentId);
    }

    const site = siteUrl(origin);
    const session = await s.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: parentId,
      line_items: [{ price: env(plan === 'yearly' ? 'STRIPE_PRICE_YEARLY' : 'STRIPE_PRICE_MONTHLY'), quantity: 1 }],
      // One free trial per family: restarting after cancelling goes straight to the paid plan.
      subscription_data: { ...(parent.trial_started_at ? {} : { trial_period_days: 14 }), metadata: { parent_id: parentId, plan } },
      metadata: { parent_id: parentId, plan },
      success_url: restart ? `${site}/app/parent?checkout=done` : `${site}/app/setup?checkout=done`,
      cancel_url: restart ? `${site}/app/parent` : `${site}/app/setup`,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not start checkout' }, 500);
  }
});
