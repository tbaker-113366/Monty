// Gifts to Monty and school enquiries: shared by the donate, stripe-webhook and school-enquiry
// functions. Monty's team hears about each one at the ADMIN_EMAIL secret.
import type Stripe from 'npm:stripe@17';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { env, escapeHtml, sendEmail } from './clients.ts';
import { button, layout } from './email.ts';

export const adminEmail = () => Deno.env.get('ADMIN_EMAIL') ?? null;

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: pence % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** A signature for the approve and decline links in the sponsor email, so only Monty's team can use them. */
export async function sponsorSig(id: string, action: 'approve' | 'decline') {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env('SUPABASE_SERVICE_ROLE_KEY')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`monty-sponsor:${id}:${action}`));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compare without leaking how much matched. */
export function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const p = (t: string) => `<p>${t}</p>`;

/**
 * A Checkout session finished: mark its gift paid (once), then thank the giver and tell Monty's
 * team. Safe to call more than once for the same session (the webhook and the thank-you page both do).
 */
export async function recordPaid(db: SupabaseClient, session: Stripe.Checkout.Session, site: string) {
  const id = session.metadata?.donation_id;
  if (!id || session.status !== 'complete') return null;
  if (session.mode === 'payment' && session.payment_status !== 'paid') return null;
  const subscription = typeof session.subscription === 'string' ? session.subscription : (session.subscription?.id ?? null);
  const { data: rows, error } = await db
    .from('donations')
    .update({ status: 'paid', paid_at: new Date().toISOString(), stripe_session_id: session.id, stripe_subscription_id: subscription })
    .eq('id', id)
    .eq('status', 'pending')
    .select();
  if (error) throw error;
  const gift = rows?.[0];
  if (gift) await announce(gift, site);
  const { data } = await db.from('donations').select('*').eq('id', id).maybeSingle();
  return data;
}

// deno-lint-ignore no-explicit-any
async function announce(gift: any, site: string) {
  const amount = `${pounds(gift.amount_pence)}${gift.frequency === 'monthly' ? ' a month' : ''}`;
  const who = gift.donor_type === 'company' && gift.company_name ? gift.company_name : gift.contact_name;
  const admin = adminEmail();

  // Thank you, to the giver.
  const monthly =
    gift.frequency === 'monthly'
      ? 'Your gift will be taken each month until you stop it. To change or stop it, just reply to this email.'
      : '';
  const shown =
    gift.show_publicly && gift.donor_type === 'company'
      ? `We'll add ${escapeHtml(gift.company_name)} to our sponsors page once we've had a quick look, usually within a few days.`
      : '';
  const thanksText = [
    `Hi ${gift.contact_name},`,
    `Thank you for your gift of ${amount} to Monty. It helps keep Monty free for every child, at home and at school.`,
    monthly,
    gift.show_publicly && gift.donor_type === 'company' ? `We'll add ${gift.company_name} to our sponsors page once we've had a quick look, usually within a few days.` : '',
    'Stripe sends your payment receipt separately. Monty is not a registered charity yet, so this gift is not eligible for Gift Aid.',
    'With thanks from everyone at Monty',
  ]
    .filter(Boolean)
    .join('\n\n');
  const thanksHtml = layout(
    site,
    'Thank you for supporting Monty',
    [
      p(`Hi ${escapeHtml(gift.contact_name)},`),
      p(`Thank you for your gift of <b>${escapeHtml(amount)}</b> to Monty. It helps keep Monty free for every child, at home and at school.`),
      monthly ? p(escapeHtml(monthly)) : '',
      shown ? p(shown) : '',
      p('Stripe sends your payment receipt separately. Monty is not a registered charity yet, so this gift is not eligible for Gift Aid.'),
      p('With thanks from everyone at Monty'),
    ].join(''),
  );
  await sendEmail(gift.contact_email, 'Thank you for supporting Monty', thanksHtml, thanksText, admin ?? undefined);

  // A heads-up to Monty's team, with approve and decline links for the sponsors page.
  if (!admin) return console.warn('ADMIN_EMAIL not set: no gift alert sent');
  const lines: [string, string][] = [
    ['Amount', amount],
    ['From', gift.donor_type === 'company' ? `${gift.company_name} (company)` : `${gift.contact_name} (person)`],
    ['Contact', `${gift.contact_name} <${gift.contact_email}>`],
    ...(gift.website ? [['Website', gift.website] as [string, string]] : []),
    ['Sponsors page', gift.show_publicly ? 'Wants to be shown' : 'Anonymous'],
    ...(gift.message ? [['Message', gift.message] as [string, string]] : []),
  ];
  const table = `<table role="presentation" cellpadding="6" style="border-collapse:collapse">${lines
    .map(([k, v]) => `<tr><td style="color:#555b74;vertical-align:top">${k}</td><td>${escapeHtml(v)}</td></tr>`)
    .join('')}</table>`;
  let approval = '';
  let approvalText = '';
  if (gift.show_publicly && gift.donor_type === 'company') {
    const link = async (action: 'approve' | 'decline') => `${site}/sponsors/approve?id=${gift.id}&action=${action}&sig=${await sponsorSig(gift.id, action)}`;
    const logo = gift.logo_path ? `<p><img src="${env('SUPABASE_URL')}/storage/v1/object/public/sponsor-logos/${gift.logo_path}" alt="Logo" style="max-width:220px;max-height:100px"></p>` : '';
    approval = `${logo}${p('They asked to be shown on the sponsors page. Check the name, website and logo are right for a children\'s maths app.')}${button(await link('approve'), 'Show on the sponsors page')}${p(`<a href="${await link('decline')}">Don't show them</a>`)}`;
    approvalText = `\n\nShow on the sponsors page: ${await link('approve')}\nDon't show them: ${await link('decline')}`;
  }
  await sendEmail(
    admin,
    `New gift: ${amount} from ${who}`,
    layout(site, `New gift: ${amount}`, `${table}${approval}`),
    `${lines.map(([k, v]) => `${k}: ${v}`).join('\n')}${approvalText}`,
    gift.contact_email,
  );
}
