/**
 * Product analytics for the PARENT journey only: marketing site → sign-up → trial or pilot.
 *
 * Children's Code: nothing here runs on the child's screens (/app/play/...), and no event
 * carries a name, email, nickname or answer. Play data stays in our own database, where the
 * weekly report and the pilot views use it.
 *
 * Off unless a PostHog project key is set (VITE_POSTHOG_KEY, or NEXT_PUBLIC_POSTHOG_KEY from
 * the Vercel integration). No SDK, no cookies, no local storage: the anonymous id lives in
 * memory for this visit, and becomes the parent's account id (a random UUID) once signed in.
 * Events go to PostHog's plain capture API with person profiles turned off.
 */
import { isApp } from './platform';

const env = import.meta.env;
const KEY = (env.VITE_POSTHOG_KEY || env.NEXT_PUBLIC_POSTHOG_KEY) as string | undefined;
const HOST = ((env.VITE_POSTHOG_HOST || env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com') as string).replace(/\/$/, '');

export type ParentEvent =
  | 'signup_completed'
  | 'consent_given'
  | 'child_added'
  | 'checkout_started'
  | 'trial_started'
  | 'pilot_joined'
  | 'pilot_code_rejected'
  | 'setup_completed'
  | 'report_viewed'
  | 'check_in_sent'
  | 'plan_restart_started'
  | 'task_set';

/** Only short codes and numbers, never free text. */
type Props = Record<string, string | number | boolean | null>;

let distinctId = `anon-${crypto.randomUUID()}`;
const sent = new Set<string>();

// Never in the iPhone/Android app: store rules for children's apps forbid third-party analytics.
export const analyticsOn = Boolean(KEY) && !isApp;

/** Child screens are never tracked. */
const isChildScreen = (path: string) => path.startsWith('/app/play');

function send(event: string, properties: Props) {
  if (!analyticsOn) return;
  if (isChildScreen(window.location.pathname)) return;
  const body = JSON.stringify({
    api_key: KEY,
    event,
    distinct_id: distinctId,
    timestamp: new Date().toISOString(),
    properties: {
      ...properties,
      $process_person_profile: false,
      // Path only: no query string or hash (which can hold Stripe session ids).
      $current_url: window.location.origin + window.location.pathname,
      $pathname: window.location.pathname,
      $referring_domain: document.referrer ? new URL(document.referrer).hostname : '$direct',
    },
  });
  // keepalive lets the event finish while the page moves on to Stripe.
  fetch(`${HOST}/i/v0/e/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
}

export function track(event: ParentEvent, properties: Props = {}) {
  send(event, properties);
}

/** Like track, but at most once per visit (for events a re-render could repeat). */
export function trackOnce(event: ParentEvent, properties: Props = {}) {
  if (sent.has(event)) return;
  sent.add(event);
  send(event, properties);
}

export function pageview() {
  send('$pageview', {});
}

/** Called when the signed-in parent changes. The account id is a random UUID, not personal details. */
export function identify(parentId: string | null) {
  if (parentId) distinctId = `parent-${parentId}`;
  else if (distinctId.startsWith('parent-')) distinctId = `anon-${crypto.randomUUID()}`; // signed out
}
