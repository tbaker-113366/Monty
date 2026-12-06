// A school asks for Monty, from the public schools page (no sign-in, so deploy with --no-verify-jwt).
// Saves the enquiry, tells Monty's team (ADMIN_EMAIL) and sends the school a short reply.
import { admin, cors, escapeHtml, json, sendEmail, siteUrl } from '../_shared/clients.ts';
import { layout } from '../_shared/email.ts';
import { adminEmail } from '../_shared/giving.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const YEARS = ['Reception', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json();
    // A hidden field people never see: bots fill it in.
    if (text(body.company, 200)) return json({ ok: true });
    const row = {
      school_name: text(body.schoolName, 160),
      town: text(body.town, 120) || null,
      contact_name: text(body.contactName, 120),
      role: text(body.role, 80) || null,
      email: text(body.email, 254).toLowerCase(),
      pupils: Number.isFinite(Number(body.pupils)) && Number(body.pupils) > 0 ? Math.min(5000, Math.round(Number(body.pupils))) : null,
      year_groups: Array.isArray(body.yearGroups) ? body.yearGroups.filter((y: unknown) => typeof y === 'string' && YEARS.includes(y)) : [],
      message: text(body.message, 2000) || null,
    };
    if (!row.school_name) return json({ error: "Please add your school's name." }, 400);
    if (!row.contact_name) return json({ error: 'Please add your name.' }, 400);
    if (!EMAIL.test(row.email)) return json({ error: 'Please check your email address.' }, 400);

    const db = admin();
    // A few enquiries an hour from one address is plenty.
    const { count } = await db
      .from('school_enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('email', row.email)
      .gte('created_at', new Date(Date.now() - 3600_000).toISOString());
    if ((count ?? 0) >= 3) return json({ ok: true });
    const { error } = await db.from('school_enquiries').insert(row);
    if (error) throw error;

    const site = siteUrl(body.origin);
    const team = adminEmail();
    const lines: [string, string][] = [
      ['School', `${row.school_name}${row.town ? `, ${row.town}` : ''}`],
      ['Contact', `${row.contact_name}${row.role ? ` (${row.role})` : ''} <${row.email}>`],
      ['Pupils', row.pupils ? String(row.pupils) : 'Not given'],
      ['Year groups', row.year_groups.join(', ') || 'Not given'],
      ['Message', row.message ?? ''],
    ];
    if (team) {
      await sendEmail(
        team,
        `School enquiry: ${row.school_name}`,
        layout(site, 'A school would like Monty', `<table role="presentation" cellpadding="6">${lines.map(([k, v]) => `<tr><td style="color:#555b74;vertical-align:top">${k}</td><td>${escapeHtml(v)}</td></tr>`).join('')}</table><p>Reply to this email to answer them.</p>`),
        lines.map(([k, v]) => `${k}: ${v}`).join('\n'),
        row.email,
      );
    } else console.warn('ADMIN_EMAIL not set: school enquiry saved but no alert sent');

    const reply = `Thank you for asking about Monty for ${row.school_name}. Monty is free for schools. We'll be in touch soon to set it up with you.`;
    await sendEmail(
      row.email,
      'Monty for your school',
      layout(site, 'Thanks for getting in touch', `<p>Hi ${escapeHtml(row.contact_name)},</p><p>${escapeHtml(reply)}</p><p>From everyone at Monty</p>`),
      `Hi ${row.contact_name},\n\n${reply}\n\nFrom everyone at Monty`,
      team ?? undefined,
    );
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});
