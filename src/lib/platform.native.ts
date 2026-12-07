import { Platform } from 'react-native';

/**
 * The phone app's version of platform.ts (the Expo app picks *.native.ts files; the website never
 * does). The app follows the store rules for children's apps: no Stripe, no third-party analytics.
 */
export const isApp = true;
export const appPlatform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

/** The website's address, for links in emails (confirm your email, reset your password). */
export function siteUrl(): string {
  return (process.env.EXPO_PUBLIC_SITE_URL || 'https://getmonty.io').replace(/\/$/, '');
}
