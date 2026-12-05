// Monty's email look, shared by every email the functions send. Plain inline styles and
// tables, so it reads the same in Gmail, Outlook and Apple Mail.
import { escapeHtml } from './clients.ts';

const BLUE = '#4b57e3';
const INK = '#1f2340';
const MUTED = '#555b74';

/** A big blue button (a link). */
export const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:${BLUE};color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;padding:14px 24px;border-radius:999px">${escapeHtml(label)}</a></p>`;

/** Wraps the body of an email in Monty's frame: logo, white card, footer. `body` is HTML. */
export function layout(site: string, title: string, body: string, footer = '') {
  return `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#fff8ec">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff8ec"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 8px 16px"><a href="${site}" style="text-decoration:none;color:${INK}"><img src="${site}/icons/icon-192.png" width="44" height="44" alt="" style="vertical-align:middle;border-radius:12px;border:0"> <span style="font-family:Arial,sans-serif;font-size:22px;font-weight:700;vertical-align:middle">Monty</span></a></td></tr>
<tr><td style="background:#ffffff;border:2px solid ${INK};border-radius:20px;padding:28px 28px 20px;font-family:Arial,sans-serif;color:${INK};font-size:16px;line-height:1.5">
<h1 style="font-size:24px;line-height:1.25;margin:0 0 16px">${escapeHtml(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 8px;font-family:Arial,sans-serif;font-size:13px;line-height:1.5;color:${MUTED}">${footer}${footer ? '<br><br>' : ''}Monty, maths practice for 5 to 8 year olds. <a href="${site}/privacy" style="color:${MUTED}">Privacy</a></td></tr>
</table></td></tr></table>
</body></html>`;
}

/** The welcome email, sent once when a parent finishes setting up. */
export function welcomeEmail(site: string, nicknames: string[], pilot: boolean) {
  const names = nicknames.length
    ? nicknames.length === 1
      ? nicknames[0]
      : `${nicknames.slice(0, -1).join(', ')} and ${nicknames.at(-1)}`
    : 'your child';
  const n = escapeHtml(names);
  const subject = `Welcome to Monty, ${names} is ready to play`;
  const tips: [string, string][] = [
    ['A few minutes is plenty', 'Short games most days help more than a long one now and then. Monty never pushes for more.'],
    ['Every answer is a clue', 'When something is tricky, Monty shows how with pictures, then tries a similar question.'],
    ['Your Sunday email', `Each Sunday you'll get a short note on how ${n} got on, with a 2-minute activity to try at home.`],
    ['The grown-ups area', 'Reports, settings and your account sit behind your parent PIN, away from little fingers.'],
  ];
  const body = `<p style="margin:0 0 12px">Thanks for joining. ${n} can start straight away: open Monty, tap their name and pick an island.</p>
${button(`${site}/app/play`, "Let's play")}
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
${tips.map(([h, p]) => `<tr><td style="padding:0 0 14px"><strong>${escapeHtml(h)}</strong><br>${p}</td></tr>`).join('')}
</table>
${pilot ? `<p style="margin:0 0 12px">You're one of our pilot families, thank you. Each week there are 3 quick questions in the grown-ups area: your answers shape what we build next.</p>` : ''}`;
  const text = [
    subject,
    '',
    `Thanks for joining. ${names} can start straight away: open Monty, tap their name and pick an island.`,
    `${site}/app/play`,
    '',
    ...tips.map(([h, p]) => `${h}: ${p.replaceAll(n, names)}`),
    '',
    pilot ? "You're one of our pilot families, thank you. Each week there are 3 quick questions in the grown-ups area." : '',
  ].join('\n');
  return { subject, html: layout(site, `Welcome to Monty`, body), text };
}
