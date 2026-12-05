import { setClipSource } from '../voice/voice';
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
const online = url && key ? new SupabaseStore(url, key) : null;
export const store: DataStore = online ?? new DeviceStore();

// ElevenLabs clips need the online account (the `voice` function). Demo mode uses the device voice.
if (online) setClipSource((sentence, voice, named) => online.voiceClip(sentence, voice, named));

export * from './types';
