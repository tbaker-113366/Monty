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

/**
 * Monty's dance tune: a bouncy two-bar jingle (about 2.5 seconds) for 3 right in a row.
 * A plucky tune on top and a soft bass underneath, all made in the browser.
 */
export function danceTune() {
  if (isMuted() || typeof window === 'undefined' || !('AudioContext' in window)) return;
  ctx ??= new AudioContext();
  const c = ctx;
  const beat = 0.16;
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
  // C E G E | F A G . | E G C' (hold)
  const C5 = 523.25, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880, C6 = 1046.5;
  const tune: [number, number, number][] = [
    [C5, 0, 1], [E5, 1, 1], [G5, 2, 1], [E5, 3, 1],
    [F5, 4, 1], [A5, 5, 1], [G5, 6, 2],
    [E5, 8, 1], [G5, 9, 1], [C6, 10, 4],
  ];
  tune.forEach(([f, at, len]) => note(f, at, len, 'triangle', 0.14));
  // Bass on the beat: C, F, C, G, C
  ([[130.81, 0], [174.61, 4], [130.81, 6], [196, 8], [130.81, 10]] as const).forEach(([f, at]) => note(f, at, 2, 'sine', 0.12));
}
