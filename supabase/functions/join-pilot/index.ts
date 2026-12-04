// Pilot families join with a code instead of paying. The code lives in the PILOT_CODE secret,
// so it can be changed (or retired) without a new release.
import { admin, callerId, cors, env, json } from '../_shared/clients.ts';

/** Compare without leaking how much of the code matched. */
function same(a: string, b: string) {
  const x = new TextEncoder().encode(a.toUpperCase());
  const y = new TextEncoder().encode(b.toUpperCase());
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { code } = await req.json();
    if (typeof code !== 'string' || !same(code.trim(), env('PILOT_CODE'))) return json({ ok: false });

    const { error } = await admin()
      .from('parents')
      .update({ pilot: true, plan: 'monthly', trial_started_at: new Date().toISOString(), subscription_status: 'active' })
      .eq('id', parentId);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not join the pilot' }, 500);
  }
});
