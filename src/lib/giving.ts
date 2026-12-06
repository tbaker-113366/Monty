/**
 * The public donate, sponsors and schools pages talk to Supabase directly (no sign-in): the
 * `donate` and `school-enquiry` functions, and the list_sponsors() database function.
 */
const env = import.meta.env;
const url = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
const key = (env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string | undefined;

/** False in demo mode (no Supabase): the pages say giving isn't set up on this copy of Monty. */
export const givingOnline = Boolean(url && key);

const headers = () => ({ apikey: key!, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' });

async function call<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  if (!givingOnline) throw new Error("Giving isn't set up on this copy of Monty.");
  const res = await fetch(`${url}/functions/v1/${fn}`, { method: 'POST', headers: headers(), body: JSON.stringify({ ...body, origin: window.location.origin }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.');
  return data as T;
}

export type Frequency = 'once' | 'monthly';

export interface GiftForm {
  frequency: Frequency;
  amountPence: number;
  donorType: 'company' | 'person';
  contactName: string;
  contactEmail: string;
  companyName?: string;
  website?: string;
  showPublicly: boolean;
  /** A data URL. */
  logo?: string;
  message?: string;
}

/** Saves the gift and returns the Stripe Checkout page to go to. */
export const startGift = (form: GiftForm) => call<{ url: string }>('donate', { action: 'start', ...form });

export interface GiftResult {
  paid: boolean;
  frequency?: Frequency;
  amountPence?: number;
  name?: string;
  showPublicly?: boolean;
}
export const confirmGift = (sessionId: string) => call<GiftResult>('donate', { action: 'confirm', sessionId });

export const decideSponsor = (id: string, decision: 'approve' | 'decline', sig: string) =>
  call<{ ok: true; decision: string; name: string }>('donate', { action: 'approve', id, decision, sig });

export interface Sponsor {
  name: string;
  website: string | null;
  logo_path: string | null;
  tier: 'champion' | 'partner' | 'friend';
  monthly: boolean;
  since: string;
}

export async function listSponsors(): Promise<Sponsor[]> {
  if (!givingOnline) return [];
  const res = await fetch(`${url}/rest/v1/rpc/list_sponsors`, { method: 'POST', headers: headers(), body: '{}' });
  if (!res.ok) throw new Error('Could not load sponsors');
  return res.json();
}

export const logoUrl = (path: string) => `${url}/storage/v1/object/public/sponsor-logos/${path}`;

export interface SchoolEnquiry {
  schoolName: string;
  town: string;
  contactName: string;
  role: string;
  email: string;
  pupils: string;
  yearGroups: string[];
  message: string;
  /** Hidden from people; bots fill it in. */
  company: string;
}
export const sendSchoolEnquiry = (form: SchoolEnquiry) => call<{ ok: true }>('school-enquiry', { ...form });

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: pence % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
