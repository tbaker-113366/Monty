// Gifts to Monty, from the public donate page (no sign-in, so deploy with --no-verify-jwt).
//   start:   checks the form, saves the gift as pending (with any logo) and opens Stripe Checkout
//   confirm: the thank-you page asks Stripe whether the payment went through
//   approve: the links in Monty's team's email show or hide a company on the sponsors page
import { admin, cors, json, siteUrl, stripe } from '../_shared/clients.ts';
import { recordPaid, same, sponsorSig } from '../_shared/giving.ts';

const MIN = 500; // £5
const MAX = 2_500_000; // £25,000
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** https:// only, tidied; null if it isn't a plain web address. */
function website(v: unknown): string | null {
  const raw = text(v, 200);
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!u.hostname.includes('.')) return null;
    u.protocol = 'https:';
    return u.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

/** A logo sent as a data URL: PNG, JPEG or WebP, checked by its first bytes, at most 400 KB. */
function logo(v: unknown): { bytes: Uint8Array; type: string; ext: string } | null | 'bad' {
  if (v == null || v === '') return null;
  if (typeof v !== 'string') return 'bad';
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(v);
  if (!m) return 'bad';
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
  if (bytes.length > 400_000) return 'bad';
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const jpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (png) return { bytes, type: 'image/png', ext: 'png' };
  if (jpg) return { bytes, type: 'image/jpeg', ext: 'jpg' };
  if (webp) return { bytes, type: 'image/webp', ext: 'webp' };
  return 'bad';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json();
    const db = admin();
    const site = siteUrl(body.origin);

    if (body.action === 'start') {
      const frequency = body.frequency === 'monthly' ? 'monthly' : 'once';
      const amount = Math.round(Number(body.amountPence));
      if (!Number.isFinite(amount) || amount < MIN || amount > MAX) return json({ error: 'Choose an amount between £5 and £25,000.' }, 400);
      const donorType = body.donorType === 'company' ? 'company' : 'person';
      const contactName = text(body.contactName, 120);
      const contactEmail = text(body.contactEmail, 254).toLowerCase();
      if (!contactName) return json({ error: 'Please add your name.' }, 400);
      if (!EMAIL.test(contactEmail)) return json({ error: 'Please check your email address.' }, 400);
      const companyName = donorType === 'company' ? text(body.companyName, 120) : '';
      if (donorType === 'company' && !companyName) return json({ error: "Please add your company's name." }, 400);
      const showPublicly = donorType === 'company' && body.showPublicly === true;
      const site_ = donorType === 'company' ? website(body.website) : null;
      if (donorType === 'company' && text(body.website, 200) && !site_) return json({ error: "That website address doesn't look right." }, 400);
      const image = showPublicly ? logo(body.logo) : null;
      if (image === 'bad') return json({ error: 'The logo needs to be a PNG, JPG or WebP picture under 400 KB.' }, 400);

      const id = crypto.randomUUID();
      let logoPath: string | null = null;
      if (image) {
        logoPath = `${id}.${image.ext}`;
        const { error } = await db.storage.from('sponsor-logos').upload(logoPath, image.bytes, { contentType: image.type, upsert: false });
        if (error) throw error;
      }
      const { error } = await db.from('donations').insert({
        id,
        frequency,
        amount_pence: amount,
        donor_type: donorType,
        show_publicly: showPublicly,
        contact_name: contactName,
        contact_email: contactEmail,
        company_name: companyName || null,
        website: site_,
        logo_path: logoPath,
        message: text(body.message, 1000) || null,
      });
      if (error) throw error;

      const product = { name: frequency === 'monthly' ? 'Monthly gift to Monty' : 'Gift to Monty', description: 'Helps keep Monty free for every child.' };
      const metadata = { donation_id: id };
      const session = await stripe().checkout.sessions.create({
        mode: frequency === 'monthly' ? 'subscription' : 'payment',
        customer_email: contactEmail,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'gbp',
              unit_amount: amount,
              product_data: product,
              ...(frequency === 'monthly' ? { recurring: { interval: 'month' as const } } : {}),
            },
          },
        ],
        ...(frequency === 'monthly'
          ? { subscription_data: { metadata, description: product.name } }
          : { submit_type: 'donate' as const, payment_intent_data: { metadata, description: product.name } }),
        metadata,
        success_url: `${site}/donate/thanks?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/donate?cancelled=1`,
      });
      await db.from('donations').update({ stripe_session_id: session.id }).eq('id', id);
      return json({ url: session.url });
    }

    if (body.action === 'confirm') {
      const sessionId = text(body.sessionId, 200);
      if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return json({ error: 'Unknown gift' }, 400);
      const session = await stripe().checkout.sessions.retrieve(sessionId);
      const gift = await recordPaid(db, session, site);
      if (!gift || gift.status !== 'paid') return json({ paid: false });
      // Only what the thank-you page shows: nothing private.
      return json({
        paid: true,
        frequency: gift.frequency,
        amountPence: gift.amount_pence,
        name: gift.donor_type === 'company' ? gift.company_name : gift.contact_name.split(' ')[0],
        showPublicly: gift.show_publicly,
      });
    }

    if (body.action === 'approve') {
      const id = text(body.id, 40);
      const action = body.decision === 'decline' ? 'decline' : 'approve';
      if (!/^[0-9a-f-]{36}$/.test(id) || !same(text(body.sig, 64), await sponsorSig(id, action))) return json({ error: 'This link has expired or is not right.' }, 403);
      const now = new Date().toISOString();
      const patch = action === 'approve' ? { approved_at: now, declined_at: null } : { declined_at: now, approved_at: null };
      const { data, error } = await db.from('donations').update(patch).eq('id', id).select('company_name').maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: 'That gift was not found.' }, 404);
      return json({ ok: true, decision: action, name: data.company_name });
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});
