// Stripe's own billing page: change card, switch plan or cancel.
import { admin, callerId, cors, json, siteUrl, stripe } from '../_shared/clients.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { origin } = await req.json().catch(() => ({}));
    const { data: parent } = await admin().from('parents').select('stripe_customer_id').eq('id', parentId).single();
    if (!parent?.stripe_customer_id) return json({ error: 'No billing account yet' }, 404);
    const portal = await stripe().billingPortal.sessions.create({
      customer: parent.stripe_customer_id,
      return_url: `${siteUrl(origin)}/app/parent`,
    });
    return json({ url: portal.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not open billing' }, 500);
  }
});
