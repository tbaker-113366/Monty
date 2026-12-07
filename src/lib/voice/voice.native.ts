/**
 * The phone app's version of voice.ts: the same rules, with the phone's own player and speech.
 * Each sentence plays as a saved clip in Monty's voice when one is ready; otherwise, or if a clip
 * is slow or fails, the phone's text-to-speech says it. A sentence with a child's nickname in it
 * is made and kept privately for that family; every other sentence is shared by everyone.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { hasName, voiceSentences, VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../../supabase/functions/_shared/voiceText.ts';
import { speakable } from './speakable';
import { MONTY_VOICE } from './voices';

export { speakable };

export type ClipSource = (sentence: string, named: boolean) => Promise<string | null>;

const MUTED_KEY = 'monty.muted';
let clipSource: ClipSource | null = null;
let clipFailures = 0;
const clips = new Map<string, Promise<string | null>>();
let privateWords: string[] = [];
let muted = false;
let player: AudioPlayer | null = null;
let turn = 0; // bumps on every say/stop, so an old line stops when a new one starts
let cancelClip: (() => void) | null = null;

AsyncStorage.getItem(MUTED_KEY)
  .then((v) => {
    muted = v === '1';
  })
  .catch(() => {});
// Play even with the iPhone's silent switch on: Monty's voice is the game, not a notification.
setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});

export function setClipSource(source: ClipSource | null) {
  clipSource = source;
}

export function setPrivateWords(words: string[]) {
  privateWords = words.filter(Boolean);
}

export function stop() {
  turn += 1;
  Speech.stop().catch(() => {});
  player?.pause();
  cancelClip?.();
}

function clip(sentence: string, named: boolean) {
  let p = clips.get(sentence);
  if (!p) {
    p = clipSource!(sentence, named)
      .then((url) => {
        if (url) clipFailures = 0;
        return url;
      })
      .catch(() => {
        clipFailures += 1;
        clips.delete(sentence);
        return null;
      });
    clips.set(sentence, p);
    // Named clips come back as links that expire after an hour.
    if (named) setTimeout(() => clips.delete(sentence), 45 * 60 * 1000);
  }
  return p;
}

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
    if (player) player.replace({ uri: url });
    else player = createAudioPlayer({ uri: url });
    const p = player;
    let settled = false;
    // A clip that never reports back shouldn't leave the game waiting.
    const timer = setTimeout(() => done(false), 20000);
    const sub = p.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) done(true);
    });
    function done(ok: boolean) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      sub.remove();
      cancelClip = null;
      resolve(ok);
    }
    cancelClip = () => done(false);
    try {
      p.play();
    } catch {
      done(false);
    }
  });
}

function deviceSay(text: string, myTurn: number): Promise<void> {
  if (myTurn !== turn) return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => resolve();
    Speech.speak(speakable(text), {
      language: 'en-GB',
      rate: MONTY_VOICE.rate,
      pitch: MONTY_VOICE.pitch,
      onDone: finish,
      onStopped: finish,
      onError: finish,
    });
    setTimeout(finish, 1500 + text.length * 90);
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
  AsyncStorage.setItem(MUTED_KEY, value ? '1' : '0').catch(() => {});
  if (value) stop();
}

export const voiceSupported = () => true;
