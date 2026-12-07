/** The phone app sends no analytics: store rules for children's apps forbid third-party analytics. */
/** Event names, as on the website; nothing is sent from the app. */
export type ParentEvent = string;
export const analyticsOn = false;
export function track(..._args: unknown[]) {}
export function trackOnce(..._args: unknown[]) {}
export function pageview() {}
export function identify(_parentId: string | null) {}
