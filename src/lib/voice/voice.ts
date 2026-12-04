/**
 * Monty's voice v1: the device's built-in text-to-speech, tuned to sound
 * friendly. The spec allows pre-recorded audio later: drop files into
 * public/audio and register them in RECORDED, and they win over speech.
 */

const RECORDED: Record<string, string> = {
  // "Nearly! Let's count them together.": '/audio/nearly.mp3',
};

let preferred: SpeechSynthesisVoice | null = null;
let muted = typeof localStorage !== 'undefined' && localStorage.getItem('monty.muted') === '1';
let currentAudio: HTMLAudioElement | null = null;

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
  if (supported()) window.speechSynthesis.cancel();
  currentAudio?.pause();
  currentAudio = null;
}

/** Says a line. Resolves when Monty has finished (or straight away when muted). */
export function say(text: string): Promise<void> {
  stop();
  if (muted || !text) return Promise.resolve();
  const recorded = RECORDED[text];
  if (recorded) {
    return new Promise((resolve) => {
      currentAudio = new Audio(recorded);
      currentAudio.onended = () => resolve();
      currentAudio.onerror = () => resolve();
      currentAudio.play().catch(() => resolve());
    });
  }
  if (!supported()) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(speakable(text));
    if (preferred) u.voice = preferred;
    u.lang = preferred?.lang ?? 'en-GB';
    u.rate = 0.92;
    u.pitch = 1.25;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
    // Some browsers never fire onend; don't leave the game waiting.
    setTimeout(resolve, 600 + text.length * 90);
  });
}

export const isMuted = () => muted;
export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem('monty.muted', value ? '1' : '0');
  if (value) stop();
}

export const voiceSupported = supported;
