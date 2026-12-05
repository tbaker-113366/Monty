// Monty's voice from ElevenLabs. The app sends one sentence of Monty's fixed, pre-written lines
// (never anything a child typed). Each sentence is turned into audio once and saved:
// - most sentences go in the public `voice` bucket and are reused by every family;
// - a sentence with a child's nickname ("named") goes in the private `voice-private` bucket,
//   in that parent's folder, and is played through a link that expires after an hour.
// { forget: true } deletes the parent's named clips (used by "Delete all data").
//
// Secrets: ELEVENLABS_API_KEY. Optional: ELEVENLABS_VOICES to swap the voices, as JSON like
// {"girl":"<voice id>","boy":"<voice id>"}; ELEVENLABS_MODEL (default eleven_multilingual_v2);
// VOICE_DAILY_LIMIT (new clips per parent per day, default 400).
import { admin, callerId, cors, env, json } from '../_shared/clients.ts';
import { VOICE_ALLOWED, VOICE_MAX_CHARS } from '../_shared/voiceText.ts';
// Change this to make fresh clips for every line (e.g. after changing voice settings).
const VERSION = 'v1';

/** The app's voices (src/lib/voice/voices.ts) to ElevenLabs voice ids: Rachel and Tom. */
const DEFAULT_VOICES: Record<string, string> = { girl: 'TYKLc7ViOIGE13dSZYlK', boy: 'DYkrAHD8iwork3YSUBbs' };

function voiceIdFor(name: unknown): string {
  const custom = Deno.env.get('ELEVENLABS_VOICES');
  const map: Record<string, string> = custom ? { ...DEFAULT_VOICES, ...JSON.parse(custom) } : DEFAULT_VOICES;
  return (typeof name === 'string' && map[name]) || map.girl;
}

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const parentId = await callerId(req);
    if (!parentId) return json({ error: 'Sign in first' }, 401);

    const { text: raw, voice, named, forget } = await req.json();
    const db = admin();

    if (forget === true) {
      const store = db.storage.from('voice-private');
      for (;;) {
        const { data: files } = await store.list(parentId, { limit: 100 });
        if (!files?.length) break;
        const { error } = await store.remove(files.map((f) => `${parentId}/${f.name}`));
        if (error) throw error;
      }
      return json({ ok: true });
    }

    const text = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : '';
    if (!text || text.length > VOICE_MAX_CHARS || !VOICE_ALLOWED.test(text)) return json({ error: 'Not a Monty line' }, 400);

    const voiceId = voiceIdFor(voice);
    const model = Deno.env.get('ELEVENLABS_MODEL') || 'eleven_multilingual_v2';
    const key = await sha256(`${VERSION}|${voiceId}|${model}|${text}`);
    const isNamed = named === true;
    const path = isNamed ? `${parentId}/${key}.mp3` : `${key.slice(0, 2)}/${key}.mp3`;
    const bucket = db.storage.from(isNamed ? 'voice-private' : 'voice');
    const link = async () => {
      if (!isNamed) return bucket.getPublicUrl(path).data.publicUrl;
      const { data, error } = await bucket.createSignedUrl(path, 3600);
      if (error) throw error;
      return data.signedUrl;
    };

    const { data: cached } = await bucket.exists(path);
    if (cached) return json({ url: await link() });

    // A new clip costs ElevenLabs characters, so cap new clips per family per day.
    const limit = Number(Deno.env.get('VOICE_DAILY_LIMIT') ?? 400);
    const { data: used, error: usageError } = await db.rpc('bump_voice_usage', { p_parent: parentId });
    if (usageError) throw usageError;
    if (Number(used) > limit) return json({ url: null, reason: `daily limit of ${limit} new clips reached` }, 429);

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': env('ELEVENLABS_API_KEY'), 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: model,
        // Same seed and settings each time, so Monty sounds the same from line to line.
        seed: 7,
        voice_settings: { stability: 0.6, similarity_boost: 0.8, style: 0.2, speed: 0.92, use_speaker_boost: true },
      }),
    });
    if (!res.ok) {
      const body = (await res.text()).slice(0, 500);
      console.error('ElevenLabs error', res.status, body);
      // ElevenLabs explains itself in detail.status / detail.message (e.g. voice_not_found, quota_exceeded).
      let why = body;
      try {
        const d = JSON.parse(body).detail;
        why = typeof d === 'string' ? d : [d?.status, d?.message].filter(Boolean).join(': ');
      } catch {
        // not JSON
      }
      return json({ url: null, reason: `ElevenLabs said ${res.status}: ${why}` }, 502);
    }

    const audio = new Uint8Array(await res.arrayBuffer());
    const { error: uploadError } = await bucket.upload(path, audio, { contentType: 'audio/mpeg', cacheControl: '31536000', upsert: true });
    if (uploadError) throw uploadError;
    return json({ url: await link() });
  } catch (e) {
    console.error(e);
    // e.g. "Missing secret ELEVENLABS_API_KEY", or a bucket that doesn't exist yet (run 0004 and 0005).
    return json({ url: null, reason: (e as Error).message ?? 'unknown error' }, 500);
  }
});
