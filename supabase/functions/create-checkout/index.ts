// Starts the 14-day free trial: a Stripe Checkout page for the chosen plan.
import { admin, callerId, cors, env, json, siteUrl, stripe } from '../_shared/clients.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { plan, origin } = await req.json();
    if (plan !== 'monthly' && plan !== 'yearly') return json({ error: 'Unknown plan' }, 400);

    const db = admin();
    const { data: parent, error } = await db.from('parents').select('email, stripe_customer_id').eq('id', parentId).single();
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
      subscription_data: { trial_period_days: 14, metadata: { parent_id: parentId, plan } },
      metadata: { parent_id: parentId, plan },
      success_url: `${site}/app/setup?checkout=done`,
      cancel_url: `${site}/app/setup`,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not start checkout' }, 500);
  }
});
