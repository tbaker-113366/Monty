/**
 * Monty's voice. With ElevenLabs set up (see README), each sentence plays as a saved clip in the
 * Monty's voice (Tom). Otherwise, or if a clip is slow or fails, the device's built-in
 * text-to-speech says it instead. A sentence with a child's nickname in it is made and kept
 * privately for that family; every other sentence is shared by everyone.
 */
import { hasName, voiceSentences, VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../../supabase/functions/_shared/voiceText.ts';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { isApp } from '../platform';
import { MONTY_VOICE } from './voices';

/** Fetches a clip's URL for one sentence; null if there isn't one. Set by the data layer. */
export type ClipSource = (sentence: string, named: boolean) => Promise<string | null>;

let clipSource: ClipSource | null = null;
let clipFailures = 0;
const clips = new Map<string, Promise<string | null>>();
let privateWords: string[] = [];

let preferred: SpeechSynthesisVoice | null = null;
let muted = typeof localStorage !== 'undefined' && localStorage.getItem('monty.muted') === '1';
let player: HTMLAudioElement | null = null;
let turn = 0; // bumps on every say/stop, so an old line stops when a new one starts
let cancelClip: (() => void) | null = null;

// Phones and tablets only allow sound after a tap: unlock the clip player on the first one.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    () => {
      player ??= new Audio();
      player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      player.play().catch(() => {});
    },
    { once: true, capture: true },
  );
}

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function chooseVoice() {
  if (!supported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const gb = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en-gb'));
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = gb.length ? gb : en.length ? en : voices;
  // Prefer the higher-quality voices browsers ship, when present.
  return pool.find((v) => /natural|neural|enhanced|premium|google/i.test(v.name)) ?? pool[0];
}

if (supported()) {
  preferred = chooseVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    preferred = chooseVoice();
  });
}

export function setClipSource(source: ClipSource | null) {
  clipSource = source;
}

/** Children's nicknames, so sentences with a name are kept private to the family. */
export function setPrivateWords(words: string[]) {
  privateWords = words.filter(Boolean);
}

/** Maths symbols read badly aloud; say them the way a teacher would. */
export function speakable(text: string) {
  return text
    .replace(/(\d)\s*\+\s*(\d)/g, '$1 add $2')
    .replace(/(\d)\s*[-−]\s*(\d)/g, '$1 take away $2')
    .replace(/(\d)\s*×\s*(\d)/g, '$1 times $2')
    .replace(/(\d)\s*÷\s*(\d)/g, '$1 shared by $2')
    .replace(/\b1p\b/g, '1 penny')
    .replace(/(\d+)p\b/g, '$1 pence')
    .replace(/£1\b(?!\.)/g, 'one pound')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\?$/, '?');
}

export function stop() {
  turn += 1;
  if (isApp) TextToSpeech.stop().catch(() => {});
  else if (supported()) window.speechSynthesis.cancel();
  player?.pause();
  cancelClip?.(); // let anyone waiting on the old line carry on
}

function clip(sentence: string, named: boolean) {
  const key = sentence;
  let p = clips.get(key);
  if (!p) {
    p = clipSource!(sentence, named)
      .then((url) => {
        if (url) clipFailures = 0;
        return url;
      })
      .catch(() => {
        clipFailures += 1;
        clips.delete(key); // try again another time
        return null;
      });
    clips.set(key, p);
    // Named clips come back as links that expire after an hour: fetch a fresh one later.
    if (named) setTimeout(() => clips.delete(key), 45 * 60 * 1000);
  }
  return p;
}

// Making a brand-new clip takes ElevenLabs a few seconds, longer than a child should wait. So
// lines Monty is likely to say soon are made in the background first; each is made once, ever,
// and shared by every family (lines with a child's name are never made ahead).
const warmQueue: string[] = [];
let warming = false;

/** Get these lines ready in Monty's voice in the background. `soon` puts them first in the queue. */
export function warm(texts: string[], soon = false) {
  if (!clipSource || muted) return;
  const fresh: string[] = [];
  for (const t of texts)
    for (const s of voiceSentences(speakable(t)))
      if (s.length <= VOICE_MAX_CHARS && VOICE_ALLOWED.test(s) && !hasName(s, privateWords) && !clips.has(s) && !warmQueue.includes(s) && !fresh.includes(s))
        fresh.push(s);
  if (soon) warmQueue.unshift(...fresh);
  else warmQueue.push(...fresh);
  if (!warming) void pump();
}

async function pump() {
  warming = true;
  while (warmQueue.length && clipSource && clipFailures < 3) {
    const batch = warmQueue.splice(0, 3);
    await Promise.all(batch.map((s) => (clips.has(s) ? clips.get(s) : clip(s, false))));
  }
  warming = false;
}

const wait = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));

function playUrl(url: string, myTurn: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (myTurn !== turn) return resolve(false);
    // One element, reused: mobile browsers only let a page play audio after a tap.
    player ??= new Audio();
    const p = player;
    const done = (ok: boolean) => {
      p.onended = p.onerror = null;
      cancelClip = null;
      resolve(ok);
    };
    cancelClip = () => done(false);
    p.onended = () => done(true);
    p.onerror = () => done(false);
    p.src = url;
    p.play().catch(() => done(false));
  });
}

function deviceSay(text: string, myTurn: number): Promise<void> {
  if (myTurn !== turn) return Promise.resolve();
  const shape = MONTY_VOICE;
  // In the app, the phone's own text-to-speech (Android's web view has no speech of its own).
  if (isApp) {
    return TextToSpeech.speak({ text: speakable(text), lang: 'en-GB', rate: shape.rate, pitch: shape.pitch, volume: 1, category: 'playback' }).catch(() => {});
  }
  if (!supported()) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(speakable(text));
    if (preferred) u.voice = preferred;
    u.lang = preferred?.lang ?? 'en-GB';
    u.rate = shape.rate;
    u.pitch = shape.pitch;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
    // Some browsers never fire onend; don't leave the game waiting.
    setTimeout(resolve, 600 + text.length * 90);
  });
}

/** Says a line. Resolves when Monty has finished (or straight away when muted). */
export async function say(text: string, options: { names?: string[]; patience?: number } = {}): Promise<void> {
  stop();
  const myTurn = turn;
  if (muted || !text) return;

  const names = [...privateWords, ...(options.names ?? [])];
  const sentences = voiceSentences(speakable(text));
  const usable =
    clipSource && clipFailures < 3 && sentences.length > 0 && sentences.every((s) => s.length <= VOICE_MAX_CHARS && VOICE_ALLOWED.test(s));

  if (usable) {
    // Ask for every sentence at once; if they aren't all ready quickly, use the device voice.
    // (A brand-new sentence takes ElevenLabs a few seconds; after that it's instant.)
    const urls = await Promise.race([Promise.all(sentences.map((s) => clip(s, hasName(s, names)))), wait(options.patience ?? 4000)]);
    if (myTurn !== turn) return;
    if (urls && urls.every(Boolean)) {
      for (let i = 0; i < urls.length; i++) {
        const ok = await playUrl(urls[i]!, myTurn);
        if (myTurn !== turn) return;
        if (!ok) return deviceSay(sentences.slice(i).join(' '), myTurn);
      }
      return;
    }
  }
  return deviceSay(text, myTurn);
}

export const isMuted = () => muted;
export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem('monty.muted', value ? '1' : '0');
  if (value) stop();
}

export const voiceSupported = supported;
