import { isMuted } from './voice';

let ctx: AudioContext | null = null;

/**
 * A short, soft rising chime for a correct answer, made in the browser so there
 * is no audio file to load. There is deliberately no sound for a wrong answer.
 */
export function chime() {
  if (isMuted() || typeof window === 'undefined' || !('AudioContext' in window)) return;
  ctx ??= new AudioContext();
  const start = ctx.currentTime + 0.01;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t = start + i * 0.09;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  });
}

const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392, A4 = 440;
const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880, B5 = 987.77, C6 = 1046.5, E6 = 1318.5, G6 = 1568;

type Note = [freq: number, at: number, length: number];
/** Each celebration's tune: about 2.5 seconds, a tune on top and a bass underneath. */
const TUNES: Record<string, { top: Note[]; bass: Note[]; wave?: OscillatorType; beat?: number }> = {
  hop: {
    top: [[C5, 0, 1], [E5, 1, 1], [G5, 2, 1], [E5, 3, 1], [F5, 4, 1], [A5, 5, 1], [G5, 6, 2], [E5, 8, 1], [G5, 9, 1], [C6, 10, 4]],
    bass: [[130.81, 0, 2], [174.61, 4, 2], [130.81, 6, 2], [196, 8, 2], [130.81, 10, 2]],
  },
  spin: {
    top: [[C5, 0, 1], [E5, 1, 1], [G5, 2, 1], [C6, 3, 1], [D5, 4, 1], [F5, 5, 1], [A5, 6, 1], [D5 * 2, 7, 1], [E5, 8, 1], [G5, 9, 1], [B5, 10, 1], [C6, 11, 3]],
    bass: [[C4 / 2, 0, 3], [D4 / 2, 4, 3], [G4 / 2, 8, 2], [C4 / 2, 11, 3]],
  },
  wiggle: {
    top: [[G5, 0, 1], [E5, 1, 1], [G5, 2, 1], [E5, 3, 1], [A5, 4, 1], [G5, 5, 1], [E5, 6, 2], [D5, 8, 1], [E5, 9, 1], [G5, 10, 1], [C6, 11, 3]],
    bass: [[C4 / 2, 0, 1], [G4 / 2, 2, 1], [C4 / 2, 4, 1], [G4 / 2, 6, 1], [F4 / 2, 8, 1], [G4 / 2, 10, 1], [C4 / 2, 11, 3]],
    wave: 'square',
  },
  'star-jump': {
    top: [[G4, 0, 1], [C5, 1, 1], [E5, 2, 1], [G5, 3, 3], [E5, 6, 1], [G5, 7, 5]],
    bass: [[C4 / 2, 0, 3], [G4 / 2, 3, 3], [C4 / 2, 6, 6]],
    beat: 0.2,
  },
  moonwalk: {
    top: [[E5, 1, 1], [G5, 3, 1], [A5, 5, 1], [G5, 6, 1], [E5, 9, 1], [D5, 10, 1], [C5, 11, 3]],
    bass: [[C4 / 2, 0, 1], [C4 / 2, 2, 1], [E4 / 2, 3, 1], [G4 / 2, 4, 1], [A4 / 2, 6, 1], [G4 / 2, 8, 1], [E4 / 2, 9, 1], [C4 / 2, 10, 4]],
    wave: 'sawtooth',
  },
  disco: {
    top: [[C6, 1, 1], [C6, 3, 1], [B5, 5, 1], [G5, 7, 1], [A5, 9, 1], [C6, 11, 1], [E6, 12, 2]],
    bass: [[C4 / 2, 0, 1], [C4, 1, 1], [C4 / 2, 2, 1], [C4, 3, 1], [A4 / 4, 4, 1], [A4 / 2, 5, 1], [F4 / 2, 6, 1], [F4, 7, 1], [G4 / 2, 8, 1], [G4, 9, 1], [C4 / 2, 10, 1], [C4, 11, 3]],
    wave: 'square',
  },
  rocket: {
    top: [[C5, 0, 1], [D5, 1, 1], [E5, 2, 1], [F5, 3, 1], [G5, 4, 1], [A5, 5, 1], [B5, 6, 1], [C6, 7, 1], [E6, 8, 1], [G6, 9, 5]],
    bass: [[C4 / 2, 0, 4], [G4 / 2, 4, 4], [C4 / 2, 8, 6]],
    beat: 0.15,
  },
};

/**
 * Monty's dance tune for 3 right in a row: a different jingle for each celebration
 * in the shop (about 2.5 seconds), all made in the browser.
 */
export function danceTune(kind = 'hop') {
  if (isMuted() || typeof window === 'undefined' || !('AudioContext' in window)) return;
  ctx ??= new AudioContext();
  const c = ctx;
  const tune = TUNES[kind] ?? TUNES.hop;
  const beat = tune.beat ?? 0.16;
  const start = c.currentTime + 0.02;
  const note = (freq: number, at: number, length: number, type: OscillatorType, volume: number) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = start + at * beat;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length * beat + 0.12);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + length * beat + 0.15);
  };
  // Square and sawtooth waves sound louder, so play them more softly.
  const loud = tune.wave === 'square' || tune.wave === 'sawtooth';
  tune.top.forEach(([f, at, len]) => note(f, at, len, tune.wave ?? 'triangle', loud ? 0.05 : 0.14));
  tune.bass.forEach(([f, at, len]) => note(f, at, len, 'sine', 0.12));
}
