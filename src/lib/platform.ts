import { Capacitor } from '@capacitor/core';

/**
 * Where Monty is running: the website, or the iPhone/iPad/Android app.
 *
 * The app follows the store rules for children's apps:
 * - no subscriptions sold through Stripe (Apple and Google require their own in-app purchase),
 *   so the app offers pilot codes and signing in to an existing account;
 * - no third-party analytics;
 * - no Google/Apple sign-in buttons yet (they need native set-up); email sign-in works.
 */
export const isApp = Capacitor.isNativePlatform();
export const appPlatform = Capacitor.getPlatform() as 'ios' | 'android' | 'web';

/**
 * The website's address, for links in emails (confirm your email, reset your password).
 * In the app the page's own address is the app's internal one, so the app build needs
 * VITE_SITE_URL (or NEXT_PUBLIC_SITE_URL) set to the real website.
 */
export function siteUrl(): string {
  const env = import.meta.env;
  const configured = (env.VITE_SITE_URL || env.NEXT_PUBLIC_SITE_URL) as string | undefined;
  return (configured || window.location.origin).replace(/\/$/, '');
}
