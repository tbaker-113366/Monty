import { DeviceStore } from './deviceStore';
import { SupabaseStore } from './supabaseStore';
import type { DataStore } from './types';

const env = import.meta.env;

// VITE_ names are set by hand. NEXT_PUBLIC_ names are what the Supabase
// integration on Vercel adds automatically. Both hold public (anon) keys only.
const url = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
const key = (env.VITE_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string | undefined;

/** Uses Supabase when it is configured, otherwise this device's storage. */
export const store: DataStore = url && key ? new SupabaseStore(url, key) : new DeviceStore();

export * from './types';
