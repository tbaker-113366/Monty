import AsyncStorage from '@react-native-async-storage/async-storage';
import { setClipSource } from '../voice/voice';
import { DeviceStore } from './deviceStore';
import { SupabaseStore } from './supabaseStore';
import type { DataStore } from './types';

/**
 * The phone app's data layer. EXPO_PUBLIC_ values are built into the app; they hold the public
 * (anon) key only. The sign-in is kept in the app's own storage and refreshed while it's open.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const online = url && key ? new SupabaseStore(url, key, { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }) : null;

// Demo mode (no Supabase settings) keeps everything on this device. The device store expects
// localStorage, which the web preview has; on a phone a memory copy stands in (lost on restart).
if (!online && typeof (globalThis as { localStorage?: unknown }).localStorage === 'undefined') {
  const mem = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  };
}

export const store: DataStore = online ?? new DeviceStore();

if (online) setClipSource((sentence, named) => online.voiceClip(sentence, named));

export * from './types';
