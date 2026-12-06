// Deletes a parent's whole account when they ask: required by the App Store and Google Play, and a
// UK GDPR right. The steps are in _shared/deleteFamily.ts.
import { admin, callerId, cors, json } from '../_shared/clients.ts';
import { deleteFamily } from '../_shared/deleteFamily.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);
    const { confirm } = await req.json();
    if (confirm !== 'DELETE') return json({ error: 'Not confirmed' }, 400);
    await deleteFamily(admin(), parentId);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not delete the account' }, 500);
  }
});
