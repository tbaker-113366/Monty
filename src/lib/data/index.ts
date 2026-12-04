import { DeviceStore } from './deviceStore';
import { SupabaseStore } from './supabaseStore';
import type { DataStore } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Uses Supabase when it is configured in .env, otherwise this device's storage. */
export const store: DataStore = url && key ? new SupabaseStore(url, key) : new DeviceStore();

export * from './types';
